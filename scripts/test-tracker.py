"""Private tracker access, collaboration, images, conflict and recovery integration tests."""
import base64
import http.cookiejar
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import tempfile
import time
import urllib.error
import urllib.request

ROOT=Path(__file__).resolve().parents[1]
PHP=os.environ.get('PHP_BIN','php')
def check(value,message):
    if not value: raise AssertionError(message)
class Client:
    def __init__(self,base):
        self.base=base;self.csrf=''
        self.opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def call(self,path,body=None,token=None):
        data=body if isinstance(body,bytes) else (json.dumps(body).encode() if body is not None else None)
        headers={'X-CSRF-Token':self.csrf if token is None else token,'Content-Type':'application/octet-stream' if isinstance(body,bytes) else 'application/json'}
        try: response=self.opener.open(urllib.request.Request(self.base+path,data=data,headers=headers))
        except urllib.error.HTTPError as error: response=error
        raw=response.read();self.headers=response.headers
        return response.status,json.loads(raw) if 'json' in response.headers.get('Content-Type','') else raw
    def login(self,name,password):
        status,data=self.call('index.php?action=session');check(status==200,'session failed');self.csrf=data['csrf']
        status,data=self.call('index.php?action=login',{'username':name,'password':password});check(status==200,str(data));self.csrf=data['csrf'];return data
    def bug(self,action,body=None):return self.call('tracker.php?action='+action,body)
with tempfile.TemporaryDirectory(prefix='w11x-bugs-') as tmp:
    private=Path(tmp)/'private';private.mkdir();password=secrets.token_urlsafe(20)
    password_hash=subprocess.check_output([PHP,'-r','echo password_hash(stream_get_contents(STDIN),PASSWORD_DEFAULT);'],input=password.encode()).decode()
    env={**os.environ,'ATLAS_PRIVATE_DIR':str(private),'ATLAS_ADMIN_PASSWORD_HASH':password_hash}
    with socket.socket() as sock:sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
    log=open(Path(tmp)/'php.log','w+')
    process=subprocess.Popen([PHP,'-d','post_max_size=16M','-d','display_errors=0','-S',f'127.0.0.1:{port}','-t',str(ROOT)],env=env,stdout=log,stderr=log)
    base=f'http://127.0.0.1:{port}/api/'
    try:
        guest=Client(base)
        for _ in range(60):
            try:guest.call('index.php?action=session');break
            except urllib.error.URLError:time.sleep(.1)
        for path in ['tracker.php?action=list','tracker.php?action=issue&id=unknown','tracker.php?action=attachment&id=unknown','tracker.php?action=backups','users.php']:
            check(guest.call(path)[0]==401,'private endpoint leaked: '+path)
        owner=Client(base);check(owner.login('admin',password)['editor'],'owner auth regression')
        check(owner.call('users.php?action=create',{'username':'andrew','password':'short'})[0]==422,'short member password accepted')
        check(owner.call('users.php?action=create',{'username':'long-password','password':'x'*73})[0]==422,'bcrypt password truncation accepted')
        member_password=secrets.token_urlsafe(16)
        status,data=owner.call('users.php?action=create',{'username':'andrew','displayName':'Andrew','password':member_password});check(status==200,str(data));member_id=data['user']['id']
        check('password' not in json.dumps(data).lower(),'credential leaked in response')
        check(owner.call('users.php?action=create',{'username':'ANDREW','password':member_password})[0]==409,'duplicate login')
        check(owner.call('users.php?action=create',{'username':'second-owner','password':member_password,'role':'owner'})[0]==403,'owner escalation')
        check(owner.call('users.php?action=create',{'username':'no-csrf','password':member_password},token='bad')[0]==403,'CSRF bypass')
        member=Client(base);session=member.login('andrew',member_password)
        check(session['authenticated'] and not session['editor'] and session['user']['role']=='member','member owner privilege')
        for path,body in [('users.php',None),('index.php?action=backups',None),('index.php?action=save',{}),('index.php?action=ai-connections',{})]:
            check(member.call(path,body)[0] in [401,403],'member got owner action: '+path)
        check(member.bug('create',{'title':'bad-csrf','clientId':'x'})[0]==200,'member cannot create')
        check(member.call('tracker.php?action=create',{'title':'bad','clientId':'x2'},token='bad')[0]==403,'tracker CSRF bypass')
        (private/'atlas.json').write_text(json.dumps({'revision':0,'content':{'research':[],'artifacts':[{'id':'artifact-qa','title':'QA build','filename':'qa.dll'}]},'state':{}}))
        release=member.bug('release-create',{'project':'launcher','name':'v1.8 QA'})[1]['release']
        system_release=owner.bug('release-create',{'project':'system','name':'26100 QA'})[1]['release']
        payload={'clientId':'create-once','title':'QA PRIVATE <script>','description':'PRIVATE_BODY','steps':'1. Start\n2. Reproduce','expected':'Works','actual':'Crash','environment':'SS1 / Hyper-V','project':'launcher','priority':'high','labels':['launch','ss'],'affectedVersionIds':[release['id']],'assigneeId':member_id}
        status,data=member.bug('create',payload);check(status==200,str(data));issue=data['issue'];id=issue['id']
        check(member.bug('create',payload)[1]['issue']['id']==id,'retry duplicated issue')
        check(member.bug('update',{'id':id,'version':issue['version'],'artifactIds':['missing']})[0]==422,'unknown file link accepted')
        check(member.bug('update',{'id':id,'version':issue['version'],'artifactIds':['artifact-qa']*21})[0]==422,'file link limit ignored')
        status,data=member.bug('update',{'id':id,'version':issue['version'],'artifactIds':['artifact-qa'],'description':'## Markdown QA\n\n**bold** and `code`\n- [ ] check'});check(status==200,str(data));issue=data['issue']
        check(issue['artifactIds']==['artifact-qa'] and issue['description'].startswith('## Markdown QA'),'linked file/Markdown not persisted')
        (private/'atlas.json').write_text(json.dumps({'revision':1,'content':{'research':[],'artifacts':[]},'state':{}}))
        check(member.bug('update',{'id':id,'version':issue['version'],'artifactIds':['artifact-qa']})[0]==200,'existing link to deleted file could not be retained')

        check(member.bug('update',{'id':id,'version':issue['version'],'affectedVersionIds':[system_release['id']]})[0]==422,'cross project version')
        check(member.bug('update',{'id':id,'version':issue['version'],'title':'x'*161})[0]==422,'title limit')
        check(member.bug('update',{'id':id,'version':issue['version'],'labels':['a']*13})[0]==422,'labels limit')
        status,data=owner.bug('update',{'id':id,'version':issue['version'],'status':'in_progress'});check(status==200,str(data));issue=data['issue']
        check(member.bug('update',{'id':id,'version':1,'title':'STALE'})[0]==409,'stale overwrite')
        check(member.bug('issue&id='+id)[1]['issue']['title']==payload['title'],'stale changed title')
        status,data=member.bug('comment',{'id':id,'clientId':'comment-once','text':'PRIVATE_COMMENT'});check(status==200,str(data));issue=data['issue'];comment=issue['comments'][0]
        check(len(member.bug('comment',{'id':id,'clientId':'comment-once','text':'retry'})[1]['issue']['comments'])==1,'comment retry duplicate')
        owner_comment=owner.bug('comment',{'id':id,'clientId':'owner-comment','text':'OWNER_COMMENT'})[1]['issue']['comments'][-1]
        check(member.bug('comment-delete',{'id':id,'commentId':owner_comment['id'],'commentVersion':1})[0]==403,'member deleted another comment')
        status,data=member.bug('comment-update',{'id':id,'commentId':comment['id'],'commentVersion':1,'text':'UPDATED_PRIVATE'});check(status==200,str(data))
        check(member.bug('comment-update',{'id':id,'commentId':comment['id'],'commentVersion':1,'text':'stale'})[0]==409,'comment stale overwrite')
        png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2dUwAAAAASUVORK5CYII=')
        status,data=member.bug('attachment&id='+id+'&name=qa.png',png);check(status==200,str(data));issue=data['issue'];image_id=issue['attachments'][0]['id']
        check('blob' not in issue['attachments'][0],'disk storage leaked')
        check(len(member.bug('attachment&id='+id+'&name=qa.png',png)[1]['issue']['attachments'])==1,'image retry duplicate')
        check(member.bug('attachment&id='+id+'&name=bad.png',b'<svg onload="alert(1)"></svg>')[0]==422,'SVG accepted')
        oversized=member.bug('attachment&id='+id+'&name=bad.png',b'x'*8388609);check(oversized[0]==413,'oversize accepted: '+str(oversized))
        check(member.bug('attachment&id='+image_id)[1]==png,'private image unavailable')
        check('no-store' in member.headers['Cache-Control'],'image cached')
        check(guest.bug('attachment&id='+image_id)[0]==401,'guest image leaked')
        check(member.bug('backups')[0]==403,'member backup access')
        copies=owner.bug('backups')[1];check(len(copies['backups'])>=6,'missing pre-mutation backups')
        target=copies['backups'][0]['id'];snapshot=json.loads((private/'tracker/backups'/target).read_text())
        check(time.time()-snapshot['savedAt']<60,'snapshot time')
        issue=member.bug('issue&id='+id)[1]['issue']
        status,_=member.bug('delete',{'id':id,'version':issue['version']});check(status==200,'delete failed')
        check(member.bug('issue&id='+id)[0]==404,'deleted task visible')
        check(member.bug('attachment&id='+image_id)[0]==404,'deleted image visible')
        trash=member.bug('list&trash=1')[1]['issues'];deleted=next(i for i in trash if i['id']==id)
        check(member.bug('restore',{'id':id,'version':deleted['version']})[0]==200,'restore task failed')
        check(member.bug('attachment&id='+image_id)[1]==png,'restore lost image')
        check(owner.bug('restore-backup',{'id':target,'revision':-1})[0]==409,'stale backup restore')
        revision=owner.bug('list')[1]['revision']
        check(owner.bug('restore-backup',{'id':target,'revision':revision})[0]==200,'restore backup failed')
        check(owner.bug('list')[1]['revision']==revision+1,'restore revision rolled back')
        fresh=owner.bug('issue&id='+id)[1]['issue'];check(fresh['version']>deleted['version'],'restore issue version not monotonic')
        check(owner.bug('update',{'id':id,'version':issue['version'],'title':'stale after restore'})[0]==409,'restore accepted stale edit')
        public=guest.call('index.php?action=data')[1]
        for value in ['PRIVATE_BODY','PRIVATE_COMMENT','UPDATED_PRIVATE',member_password,'QA PRIVATE']:
            check(value not in json.dumps(public),'private tracker data exported')

        owned=owner.bug('create',{'clientId':'owner-only-issue','title':'Owner task'})[1]['issue']
        check(member.bug('delete',{'id':owned['id'],'version':owned['version']})[0]==403,'member deleted another author task')
        owner.bug('delete',{'id':owned['id'],'version':owned['version']})
        check(not any(row['id']==owned['id'] for row in member.bug('list&trash=1')[1]['issues']),'another author trash exposed')
        db_path=private/'tracker/tracker.json';db=json.loads(db_path.read_text())
        for row in db['issues']:
            if row['id']==owned['id']:row['deletedAt']='2000-01-01T00:00:00Z';expired_version=row['version']
        db_path.write_text(json.dumps(db))
        check(owner.bug('restore',{'id':owned['id'],'version':expired_version})[0]==410,'expired trash restored')
        oldest=private/'tracker/backups/0000000000-000000000000.json';oldest.write_text(json.dumps({'savedAt':0,'data':db}));os.utime(oldest,(1,1))
        check(owner.bug('restore-backup',{'id':oldest.name,'revision':db['revision']})[0]==404,'expired backup restored')
        backups=private/'tracker/backups';saved_backups=private/'tracker/backups.saved';backups.rename(saved_backups);backups.write_text('blocked')
        before=db_path.read_bytes()
        try:check(owner.bug('create',{'clientId':'must-not-write','title':'FAIL CLOSED'})[0]==503,'backup failure accepted mutation')
        finally:backups.unlink();saved_backups.rename(backups)
        check(db_path.read_bytes()==before,'backup failure changed tracker')

        check(member_password not in (private/'users.json').read_text(),'plaintext credential persisted')
        check(owner.call('users.php?action=update',{'id':member_id,'disabled':True})[0]==200,'disable failed')
        check(member.bug('list')[0]==401,'disabled session still valid')
        owner.call('users.php?action=update',{'id':member_id,'disabled':False})
        member.login('andrew',member_password)
        owner.call('users.php?action=update',{'id':member_id,'password':secrets.token_urlsafe(18)})
        check(member.bug('list')[0]==401,'password rotation did not revoke')
        check(owner.call('index.php?action=session')[1]['editor'],'member operation broke owner')
        owner.call('index.php?action=logout',{});check(owner.bug('list')[0]==401,'logout private access')
        log.flush();log.seek(0);logs=log.read();check('Warning:' not in logs and 'Fatal error:' not in logs,logs)
        print('PASS: private tracker, member isolation, CSRF, versions, idempotency, conflicts, comments, image validation/access, seven-day recovery, owner backup restore, account revocation')
    finally:process.terminate();process.wait(timeout=5);log.close()
