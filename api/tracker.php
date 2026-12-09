<?php
declare(strict_types=1);
require __DIR__.'/bootstrap.php';require __DIR__.'/tracker-lib.php';
$user=requireTrackerUser();header('Cache-Control: private, no-store');header('Vary: Cookie');header('X-Robots-Tag: noindex, nofollow');
$method=$_SERVER['REQUEST_METHOD'];$action=$_GET['action']??'list';
if($method!=='GET'&&$method!=='POST')fail(405,'Метод не поддерживается');
if($method==='POST')checkSessionCsrf();session_write_close();
if($method==='GET') {
    $db=trackerRead();
    if($action==='list') {
        $trash=($_GET['trash']??'')==='1';$issues=[];
        foreach($db['issues'] as $issue) {
            if((!empty($issue['deletedAt']))!==$trash)continue;
            if($trash&&(!bugCanRemove($issue,$user)||strtotime($issue['deletedAt'])<time()-604800))continue;
            $row=bugVisible($issue);$row['commentCount']=count($row['comments']);$row['attachmentCount']=count($row['attachments']);
            unset($row['comments'],$row['attachments'],$row['history'],$row['description'],$row['steps'],$row['expected'],$row['actual'],$row['environment']);$issues[]=$row;
        }
        usort($issues,fn($a,$b)=>strcmp($b['updatedAt'],$a['updatedAt'])?:strcmp($b['id'],$a['id']));
        reply(200,['revision'=>$db['revision'],'issues'=>$issues,'meta'=>trackerMeta($db)]);
    }
    if($action==='issue') {
        $issue=$db['issues'][bugIndex($db,(string)($_GET['id']??''))];if(!empty($issue['deletedAt']))fail(404,'Задача удалена');
        reply(200,['issue'=>bugVisible($issue),'meta'=>trackerMeta($db)]);
    }
    if($action==='attachment') {
        $file=null;foreach($db['issues'] as $issue)if(empty($issue['deletedAt']))foreach($issue['attachments'] as $candidate)if($candidate['id']===($_GET['id']??''))$file=$candidate;
        if(!$file)fail(404,'Снимок не найден');$path=trackerDir().'/files/'.$file['blob'];if(!is_file($path))fail(404,'Снимок недоступен');
        header('Content-Type: '.$file['mime']);header('Content-Length: '.filesize($path));header('Content-Disposition: inline; filename="screenshot"; filename*=UTF-8\'\''.rawurlencode($file['name']));
        header("Content-Security-Policy: default-src 'none'; sandbox");header('Cross-Origin-Resource-Policy: same-origin');readfile($path);exit;
    }
    if($action==='backups') {
        if($user['role']!=='owner')fail(403,'Только владелец');$rows=[];
        foreach(glob(trackerDir().'/backups/*.json')?:[] as $path)if(filemtime($path)>=time()-604800)$rows[]=['id'=>basename($path),'createdAt'=>gmdate('c',filemtime($path))];
        usort($rows,fn($a,$b)=>strcmp($b['id'],$a['id']));reply(200,['revision'=>$db['revision'],'backups'=>$rows]);
    }
    fail(404,'Действие не найдено');
}
$image=null;
$binary=$action==='attachment';
if($binary) {
    if((int)($_SERVER['CONTENT_LENGTH']??0)>8388608)fail(413,'Снимок: до 8 МБ');
    $raw=file_get_contents('php://input',false,null,0,8388609);if($raw===false||strlen($raw)>8388608)fail(413,'Снимок: до 8 МБ');
    $image=@getimagesizefromstring($raw);if(!$image||!in_array($image['mime']??'',['image/png','image/jpeg','image/webp'],true)||$image[0]*$image[1]>40000000)fail(422,'Нужен PNG, JPEG или WebP до 40 мегапикселей');
    $input=['id'=>$_GET['id']??'','name'=>$_GET['name']??'Скриншот'];
} else {
    $raw=file_get_contents('php://input',false,null,0,131073);if(strlen($raw)>131072)fail(413,'Слишком большой запрос');
    try{$input=json_decode($raw,true,32,JSON_THROW_ON_ERROR);}catch(JsonException){fail(400,'Некорректный JSON');}
    if(!is_array($input)||array_is_list($input))fail(400,'Нужен объект');
}
$result=trackerMutate(function(array &$db)use($action,$input,$user,$binary,$raw,$image):array {
    if($action==='create') {
        $clientId=memberText($input,'clientId',80);foreach($db['issues'] as $issue)if($issue['clientId']===$clientId&&$issue['reporterId']===$user['id'])return ['issue'=>bugVisible($issue)];
        if(count($db['issues'])>=2000)fail(422,'Лимит: 2000 задач');
        $issue=['id'=>'bug-'.bin2hex(random_bytes(12)),'key'=>'W11X-'.$db['nextNumber']++,'clientId'=>$clientId,'project'=>'launcher','title'=>'','description'=>'','steps'=>'','expected'=>'','actual'=>'','environment'=>'','status'=>'new','priority'=>'normal','type'=>'bug','labels'=>[],'artifactIds'=>[],'affectedVersionIds'=>[],'fixVersionId'=>null,'assigneeId'=>null,'reporterId'=>$user['id'],'reporter'=>$user['displayName'],'createdAt'=>gmdate('c'),'updatedAt'=>gmdate('c'),'version'=>0,'comments'=>[],'attachments'=>[],'history'=>[]];
        $issue=[...$issue,...bugFields($input,$issue,$db)];if(!$issue['title'])fail(422,'Укажите название');bugTouch($issue,$user,'Создана задача');$db['issues'][]=$issue;return ['issue'=>bugVisible($issue)];
    }
    if($action==='release-create'||$action==='release-update') {
        if($action==='release-create') {
            if(count($db['releases'])>=200)fail(422,'До 200 версий');$project=bugChoice($input,'project',BUG_PROJECTS);$name=memberText($input,'name',60);
            foreach($db['releases'] as $release)if($release['project']===$project&&$release['name']===$name)return ['release'=>$release];
            $release=['id'=>'release-'.bin2hex(random_bytes(10)),'project'=>$project,'name'=>$name,'archived'=>false];$db['releases'][]=$release;return ['release'=>$release];
        }
        if($user['role']!=='owner')fail(403,'Только владелец');foreach($db['releases'] as &$release)if($release['id']===($input['id']??'')){$release['name']=memberText($input,'name',60);if(!is_bool($input['archived']??null))fail(422,'Неверный архив');$release['archived']=$input['archived'];return ['release'=>$release];}fail(404,'Версия не найдена');
    }
    if($action==='restore-backup') {
        if($user['role']!=='owner')fail(403,'Только владелец');if(($input['revision']??null)!==$db['revision'])fail(409,'Список копий устарел');
        $id=$input['id']??'';if(!is_string($id)||!preg_match('/^\d{10}-[a-f0-9]{12}\.json$/D',$id))fail(422,'Неверная копия');
        $path=trackerDir().'/backups/'.$id;if(!is_file($path)||filemtime($path)<time()-604800)fail(404,'Копия устарела');
        $old=readJson($path,[])['data']??null;if(!is_array($old)||($old['version']??null)!==1)fail(422,'Копия повреждена');
        // Keep identifiers monotonic and versions above all current values, preventing stale writes after restore.
        $old['nextNumber']=max($db['nextNumber'],$old['nextNumber']);
        foreach($old['issues'] as &$restored){$current=0;foreach($db['issues'] as $row)if($row['id']===$restored['id'])$current=$row['version'];$restored['version']=max($current,$restored['version']);foreach($restored['comments'] as &$comment){$latest=$comment['version'];foreach($db['issues'] as $row)if($row['id']===$restored['id'])foreach($row['comments'] as $prior)if($prior['id']===$comment['id'])$latest=max($latest,$prior['version']);$comment['version']=$latest+1;}unset($comment);bugTouch($restored,$user,'Восстановлено из резервной копии');}
        unset($restored);$old['revision']=$db['revision'];$db=$old;return ['ok'=>true];
    }
    $index=bugIndex($db,(string)($input['id']??''));$issue=&$db['issues'][$index];
    if($action==='restore') {
        if(!bugCanRemove($issue,$user))fail(403,'Восстановить может автор или владелец');bugExpectedVersion($issue,$input);
        if(empty($issue['deletedAt'])||strtotime($issue['deletedAt'])<time()-604800)fail(410,'Срок восстановления истёк');unset($issue['deletedAt']);bugTouch($issue,$user,'Задача восстановлена');return ['issue'=>bugVisible($issue)];
    }
    if(!empty($issue['deletedAt']))fail(404,'Задача удалена');
    if($action==='update') {
        bugExpectedVersion($issue,$input);$fields=bugFields($input,$issue,$db);$changed=[];
        foreach($fields as $key=>$value)if(($issue[$key]??null)!==$value){$labels=['artifactIds'=>'связанные файлы','title'=>'название','description'=>'описание','steps'=>'шаги','expected'=>'ожидание','actual'=>'результат','environment'=>'окружение','project'=>'проект','priority'=>'приоритет','type'=>'тип','labels'=>'метки','assigneeId'=>'исполнитель','affectedVersionIds'=>'версии с ошибкой','fixVersionId'=>'версия исправления'];$changed[]=$key==='status'?'статус → '.BUG_STATUSES[$value]:($labels[$key]??$key);$issue[$key]=$value;}
        if($changed)bugTouch($issue,$user,'Изменено: '.implode(', ',$changed));return ['issue'=>bugVisible($issue)];
    }
    if($action==='delete') {
        if(!bugCanRemove($issue,$user))fail(403,'Удалить может автор или владелец');bugExpectedVersion($issue,$input);$issue['deletedAt']=gmdate('c');bugTouch($issue,$user,'Задача удалена · восстановление 7 дней');return ['ok'=>true];
    }
    if(in_array($action,['comment','comment-update','comment-delete'],true)) {
        if($action==='comment') {
            $clientId=memberText($input,'clientId',80);foreach($issue['comments'] as $comment)if($comment['clientId']===$clientId&&$comment['userId']===$user['id'])return ['issue'=>bugVisible($issue)];
            if(count($issue['comments'])>=200)fail(422,'До 200 комментариев на задачу');
            $issue['comments'][]=['id'=>'comment-'.bin2hex(random_bytes(10)),'clientId'=>$clientId,'userId'=>$user['id'],'author'=>$user['displayName'],'text'=>memberText($input,'text',10000),'createdAt'=>gmdate('c'),'version'=>1];
        } else {
            $found=false;foreach($issue['comments'] as &$comment)if($comment['id']===($input['commentId']??'')&&empty($comment['deletedAt'])) {
                if($comment['userId']!==$user['id']&&$user['role']!=='owner')fail(403,'Изменить может автор или владелец');
                if(($input['commentVersion']??null)!==$comment['version'])fail(409,'Комментарий уже изменён');
                if($action==='comment-delete'){$comment['deletedAt']=gmdate('c');$comment['text']='';}else{$comment['text']=memberText($input,'text',10000);$comment['updatedAt']=gmdate('c');}
                $comment['version']++;$found=true;break;
            }unset($comment);if(!$found)fail(404,'Комментарий не найден');
        }
        bugTouch($issue,$user,['comment'=>'Добавлен комментарий','comment-update'=>'Изменён комментарий','comment-delete'=>'Удалён комментарий'][$action]);return ['issue'=>bugVisible($issue)];
    }
    if($binary) {
        $blob=hash('sha256',$raw);foreach($issue['attachments'] as $file)if($file['blob']===$blob)return ['issue'=>bugVisible($issue)];
        if(count($issue['attachments'])>=20)fail(422,'До 20 снимков на задачу');$size=0;foreach(glob(trackerDir().'/files/*')?:[] as $path)$size+=filesize($path);if($size+strlen($raw)>536870912)fail(422,'Хранилище снимков заполнено');
        $name=memberText($input,'name',120);$name=str_replace(['/',"\\"],'_',$name);$path=trackerDir().'/files/'.$blob;
        if(!is_file($path)){if(file_put_contents($path,$raw,LOCK_EX)!==strlen($raw))throw new RuntimeException('Image write failed');chmod($path,0600);}
        $issue['attachments'][]=['id'=>'image-'.bin2hex(random_bytes(12)),'blob'=>$blob,'name'=>$name,'mime'=>$image['mime'],'size'=>strlen($raw),'userId'=>$user['id'],'createdAt'=>gmdate('c')];bugTouch($issue,$user,'Прикреплён снимок: '.$name);return ['issue'=>bugVisible($issue)];
    }
    if($action==='attachment-delete') {
        bugExpectedVersion($issue,$input);$found=false;foreach($issue['attachments'] as $i=>$file)if($file['id']===($input['attachmentId']??'')){if($file['userId']!==$user['id']&&$user['role']!=='owner')fail(403,'Удалить может автор или владелец');array_splice($issue['attachments'],$i,1);$found=true;break;}if(!$found)fail(404,'Снимок не найден');bugTouch($issue,$user,'Удалён снимок');return ['issue'=>bugVisible($issue)];
    }
    fail(404,'Действие не найдено');
});
reply(200,$result);
