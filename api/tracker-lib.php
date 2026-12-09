<?php
declare(strict_types=1);
const BUG_PROJECTS=['launcher'=>'Лаунчер','system'=>'Система · State Separation'];
const BUG_STATUSES=['new'=>'Новая','triage'=>'Разбор','in_progress'=>'В работе','blocked'=>'Заблокирована','testing'=>'Проверка','done'=>'Готово'];
const BUG_PRIORITIES=['critical'=>'Критический','high'=>'Высокий','normal'=>'Обычный','low'=>'Низкий'];
const BUG_TYPES=['bug'=>'Баг','task'=>'Задача','improvement'=>'Улучшение'];
function trackerDir(): string {
    global $privateDir;$dir=$privateDir.'/tracker';
    foreach([$dir,$dir.'/files',$dir.'/backups'] as $path) {
        if(is_link($path))throw new RuntimeException('Invalid tracker directory');
        if(!is_dir($path)&&(file_exists($path)||(!@mkdir($path,0700,true)&&!is_dir($path))))throw new RuntimeException('Tracker unavailable');
    }
    return $dir;
}
function trackerRead(): array {
    $db=readJson(trackerDir().'/tracker.json',['version'=>1,'revision'=>0,'nextNumber'=>1,'issues'=>[],'releases'=>[]]);
    if(($db['version']??0)!==1||!is_array($db['issues']??null)||!is_array($db['releases']??null))throw new RuntimeException('Invalid tracker store');
    return $db;
}
function trackerMutate(callable $change): array {
    $dir=trackerDir();$lock=fopen($dir.'/tracker.lock','c');
    if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('Tracker lock unavailable');
    try {
        $db=trackerRead();$before=$db;$result=$change($db);
        if($db===$before)return $result;
        if(strlen(json_encode($db,JSON_THROW_ON_ERROR))>16000000)fail(422,'Хранилище задач заполнено');
        // A failed snapshot must prevent the mutation, including deletion and restoration.
        atomicWrite($dir.'/backups/'.sprintf('%010d',$before['revision']).'-'.bin2hex(random_bytes(6)).'.json',['savedAt'=>time(),'data'=>$before]);
        $db['revision']=$before['revision']+1;atomicWrite($dir.'/tracker.json',$db);
        try{trackerPrune($db);}catch(Throwable $e){error_log('Tracker cleanup: '.$e->getMessage());}return $result;
    } finally {flock($lock,LOCK_UN);fclose($lock);}
}
function trackerPrune(array $db): void {
    $dir=trackerDir();$refs=[];
    $collect=function(array $data)use(&$refs):void{foreach($data['issues'] as $issue)foreach($issue['attachments'] as $file)$refs[$file['blob']]=true;};
    $collect($db);
    foreach(glob($dir.'/backups/*.json')?:[] as $path) {
        if(filemtime($path)<time()-604800){unlink($path);continue;}
        $snapshot=readJson($path,[]);if(isset($snapshot['data']))$collect($snapshot['data']);
    }
    foreach(glob($dir.'/files/*')?:[] as $path)if(!isset($refs[basename($path)])&&filemtime($path)<time()-604800)unlink($path);
}
function bugIndex(array $db,string $id): int {foreach($db['issues'] as $i=>$issue)if($issue['id']===$id)return $i;fail(404,'Задача не найдена');}
function bugChoice(array $input,string $field,array $choices): string {
    $value=$input[$field]??null;if(!is_string($value)||!array_key_exists($value,$choices))fail(422,'Проверьте поле '.$field);return $value;
}
function bugFields(array $input,array $issue,array $db): array {
    $out=[];
    foreach(['title'=>160,'description'=>20000,'steps'=>12000,'expected'=>12000,'actual'=>12000,'environment'=>12000] as $field=>$limit)
        if(array_key_exists($field,$input))$out[$field]=memberText($input,$field,$limit,$field==='title');
    foreach(['project'=>BUG_PROJECTS,'status'=>BUG_STATUSES,'priority'=>BUG_PRIORITIES,'type'=>BUG_TYPES] as $field=>$choices)
        if(array_key_exists($field,$input))$out[$field]=bugChoice($input,$field,$choices);
    if(array_key_exists('labels',$input)) {
        if(!is_array($input['labels'])||!array_is_list($input['labels'])||count($input['labels'])>12)fail(422,'До 12 меток');
        $out['labels']=[];foreach($input['labels'] as $label)$out['labels'][]=memberText(['label'=>$label],'label',32);
        $out['labels']=array_values(array_unique($out['labels']));
    }
    if(array_key_exists('artifactIds',$input)) {
        $ids=$input['artifactIds'];
        if(!is_array($ids)||!array_is_list($ids)||count($ids)>20)fail(422,'Можно прикрепить до 20 файлов');
        require_once __DIR__.'/atlas.php';
        $available=array_column(atlasData()['content']['artifacts']??[],'id');
        foreach($ids as $id)if(!is_string($id)||(!in_array($id,$available,true)&&!in_array($id,$issue['artifactIds']??[],true)))fail(422,'Файл не найден в загруженных файлах проекта');
        $out['artifactIds']=array_values(array_unique($ids));
    }
    if(array_key_exists('assigneeId',$input)) {
        $id=$input['assigneeId'];if($id!==null&&!in_array($id,array_column(activeUsers(),'id'),true))fail(422,'Исполнитель недоступен');$out['assigneeId']=$id;
    }
    foreach(['affectedVersionIds','fixVersionId'] as $field)if(array_key_exists($field,$input)) {
        $ids=$field==='affectedVersionIds'?$input[$field]:($input[$field]===null?[]:[$input[$field]]);
        if(!is_array($ids)||!array_is_list($ids)||count($ids)>10)fail(422,'До 10 версий');
        foreach($ids as $id){$found=false;foreach($db['releases'] as $release)if($release['id']===$id&&$release['project']===($out['project']??$issue['project']))$found=true;if(!$found)fail(422,'Версия относится к другому проекту или не существует');}
        $out[$field]=$field==='affectedVersionIds'?array_values(array_unique($ids)):$input[$field];
    }
    $merged=[...$issue,...$out];
    foreach([...($merged['affectedVersionIds']??[]),...(!empty($merged['fixVersionId'])?[$merged['fixVersionId']]:[])] as $id)
        foreach($db['releases'] as $release)if($release['id']===$id&&$release['project']!==$merged['project'])fail(422,'При смене проекта сбросьте версии');
    return $out;
}
function bugTouch(array &$issue,array $user,string $text):void {
    $issue['version']++;$issue['updatedAt']=gmdate('c');
    $issue['history'][]=['id'=>bin2hex(random_bytes(8)),'at'=>$issue['updatedAt'],'userId'=>$user['id'],'author'=>$user['displayName'],'text'=>$text];
    $issue['history']=array_slice($issue['history'],-500);
}
function bugExpectedVersion(array $issue,array $input):void {if(($input['version']??null)!==$issue['version'])fail(409,'Задача уже изменена. Обновите её перед сохранением. Ваш текст оставлен в форме.');}
function bugCanRemove(array $issue,array $user):bool{return $user['role']==='owner'||$issue['reporterId']===$user['id'];}
function bugVisible(array $issue):array {
    $issue['artifactIds']=$issue['artifactIds']??[];
    $issue['comments']=array_values(array_filter($issue['comments'],fn($c)=>empty($c['deletedAt'])));
    $issue['attachments']=array_values(array_map(function($file){unset($file['blob']);return $file;},$issue['attachments']));return $issue;
}
function trackerMeta(array $db):array {
    return ['projects'=>BUG_PROJECTS,'statuses'=>BUG_STATUSES,'priorities'=>BUG_PRIORITIES,'types'=>BUG_TYPES,'releases'=>$db['releases'],'users'=>array_map(fn($u)=>array_intersect_key($u,array_flip(['id','displayName','role'])),activeUsers())];
}
