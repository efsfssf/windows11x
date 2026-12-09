/* Client conflict handling and native drag lifecycle, without browser internals. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const handlers={},messages=[];
const context={document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:(name,fn)=>(handlers[name]??=[]).push(fn),body:{classList:{add(){},remove(){}},style:{}}},window:{addEventListener(){}},auth:{authenticated:true,editor:true},toast:m=>messages.push(m),console};
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../tracker.js'),'utf8'),context);
function check(ok,message){if(!ok)throw Error(message);}
(async()=>{
 vm.runInContext("bugData={issues:[{id:'qa',status:'new',version:7,title:'Keep title',commentCount:0,attachmentCount:0}]};loadBugs=async()=>{refreshed=true};let refreshed=false;let sent=null;bugApi=async(action,body)=>{sent=body;return{issue:{...bugData.issues[0],status:body.status,version:8,comments:[],attachments:[]}}}",context);
 await vm.runInContext("moveBugToStatus('qa','triage')",context);
 check(vm.runInContext("sent.version===7&&Object.keys(sent).length===3&&bugData.issues[0].status==='triage'&&bugData.issues[0].title==='Keep title'&&!bugBusy",context),'Move did not send current version/minimal status update');
 vm.runInContext("bugApi=async()=>{const error=new Error('Conflict');error.status=409;throw error}",context);
 await vm.runInContext("moveBugToStatus('qa','testing')",context);
 check(vm.runInContext("refreshed&&bugData.issues[0].status==='triage'&&!bugBusy",context),'Conflict optimistically overwrote task or failed to refresh');
 check(messages.some(m=>m.includes('уже изменили')),'Conflict explanation missing');
 vm.runInContext("bugDrag='qa';bugPointerDrag=null",context);
 for(const handler of handlers.pointercancel)handler({});
 check(vm.runInContext("bugDrag==='qa'",context),'Native pointercancel incorrectly cancelled HTML drag');
 vm.runInContext("bugPointerDrag={id:'qa'}",context);
 for(const handler of handlers.pointercancel)handler({});
 check(vm.runInContext("bugDrag===null&&bugPointerDrag===null",context),'Cancelled touch drag left state behind');
 vm.runInContext("bugBusy=false;bugData={issues:[{id:'qa',status:'new',version:1}]};bugApi=async()=>{bugEpoch++;return{issue:{id:'qa',status:'done',version:2,comments:[],attachments:[]}}}",context);
 await vm.runInContext("moveBugToStatus('qa','done')",context);
 check(vm.runInContext("bugData.issues[0].status==='new'",context),'Late drag response changed a different session');
 context.commentInput={value:'Unsaved comment'};context.document.querySelector=()=>context.commentInput;
 vm.runInContext("showBugDetail=()=>{commentInput.value=''};bugRefreshDetailKeepingComment()",context);check(context.commentInput.value==='Unsaved comment','Quick status update discarded comment draft');
 console.log('PASS: status move version/minimal update, conflict recovery, native/touch drag cancellation, stale-session response');
})().catch(e=>{console.error(e);process.exitCode=1;});
