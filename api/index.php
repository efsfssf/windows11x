<?php
declare(strict_types=1);
require __DIR__.'/bootstrap.php';
require __DIR__.'/atlas.php';
try {
    $action = $_GET['action']??'data';
    $method = $_SERVER['REQUEST_METHOD'];
    if ($method==='GET' && $action==='data') reply(200,atlasData());
    if ($method==='GET' && $action==='version') { $data=atlasData();reply(200,['revision'=>$data['revision'],'updatedAt'=>$data['updatedAt']??null]); }
    $editor=atlasSession();
    if ($method==='GET' && $action==='scan-research') {
        if(!$editor) fail(401,'Нужен вход владельца');
        if(!is_string($_GET['folder']??null)) fail(422,'Нужна папка исследований');
        require __DIR__.'/research-files.php';
        reply(200,scanResearchFolder($_GET['folder']));
    }
    if ($method==='GET' && $action==='session') reply(200,[...userSessionPayload($editor),'configured'=>$configured]);
    if ($method==='GET' && in_array($action,['backups','backup','backup-info'],true)) {
        if(!$editor) fail(401,'Нужен вход владельца');
        if($action==='backups') reply(200,listAtlasBackups(max(0,(int)($_GET['offset']??0)),50));
        if(!is_string($_GET['id']??null)) fail(422,'Нужен ID копии');
        $backup=readAtlasBackup($_GET['id']);
        if($action==='backup-info') reply(200,['metadata'=>$backup['metadata'],'gates'=>count($backup['snapshot']['content']['gates']),'tasks'=>count(allAtlasTasks($backup['snapshot'])),'research'=>count($backup['snapshot']['content']['research']),'artifacts'=>artifactRows($backup['snapshot']),'comments'=>array_sum(array_map(fn($t)=>count($t['comments']),allAtlasTasks($backup['snapshot'])))]);
        reply(200,$backup);
    }
    if ($method!=='POST') fail(405,'Метод не поддерживается');
    if (!hash_equals($_SESSION['csrf'],(string)($_SERVER['HTTP_X_CSRF_TOKEN']??''))) fail(403,'Обновите страницу и повторите действие');
    if (in_array($action,['ai-connections','ai-revoke'],true)) { require __DIR__.'/oauth-lib.php'; manageConnections($action,$editor); }
    if (!in_array($action,['login','logout','save','restore-backup'],true)) fail(404,'Действие не найдено');
    if (in_array($action,['save','restore-backup'],true) && !$editor) fail(401,'Для изменения нужен вход владельца');
    if ((int)($_SERVER['CONTENT_LENGTH']??0)>12582912) fail(413,'Данные больше 12 МБ');
    $raw=file_get_contents('php://input',false,null,0,12582913);
    if ($raw===false || strlen($raw)>12582912) fail(413,'Данные больше 12 МБ');
    try { $input=json_decode($raw,true,128,JSON_THROW_ON_ERROR); } catch (JsonException $e) { fail(400,'Неверный JSON'); }
    if (!is_array($input)) fail(400,'Неверные данные');
    if ($action==='login') {
        if (!$configured && !memberStore()['users']) fail(503,'Владелец ещё не настроил пароль на сервере');
        // Shared, locked counters cannot be bypassed by changing session cookies.
        $lock=fopen($privateDir.'/login.lock','c'); if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException('Lock failed');
        $attempts=readJson($privateDir.'/attempts.json',[]); $now=time();
        $attempts=array_filter($attempts,fn($x)=>($x['since']??0)>$now-900);
        $key=hash('sha256',(string)($_SERVER['REMOTE_ADDR']??''));
        $entry=$attempts[$key]??['since'=>$now,'count'=>0];
        if ($entry['count']>=10) fail(429,'Слишком много попыток. Повторите через 15 минут');
        $user=is_string($input['username']??null) && is_string($input['password']??null) && strlen($input['password'])<=1024 ? authenticateAtlasUser($input['username'],$input['password']) : null;
        $ok=$user!==null;
        if (!$ok) { $entry['count']++; $attempts[$key]=$entry; atomicWrite($privateDir.'/attempts.json',$attempts); fail(401,'Неверный логин или пароль'); }
        unset($attempts[$key]); atomicWrite($privateDir.'/attempts.json',$attempts); flock($lock,LOCK_UN); fclose($lock);
        session_regenerate_id(true); $_SESSION['editor']=$user['role']==='owner'; $_SESSION['userId']=$user['id']; $_SESSION['expires']=$now+28800; $_SESSION['credential']=$user['credential']; $_SESSION['csrf']=bin2hex(random_bytes(32));
        reply(200,userSessionPayload($_SESSION['editor']));
    }
    if ($action==='logout') { $_SESSION=[]; session_regenerate_id(true); $_SESSION['csrf']=bin2hex(random_bytes(32)); reply(200,userSessionPayload(false)); }
    if($action==='restore-backup') {
        if(!is_string($input['backupId']??null)) fail(422,'Нужен ID копии');
        $result=restoreAtlasBackup($input['revision']??null,$input['backupId'],['actor'=>'owner','reason'=>'Восстановление из панели резервных копий']);
        reply(200,['revision'=>$result['revision'],'updatedAt'=>$result['updatedAt'],'backupId'=>$result['backupId'],'backupExpiresAt'=>$result['backupExpiresAt']]);
    }
    $result=atlasMutate($input['revision']??null, fn($previous)=>['content'=>$input['content']??null,'state'=>$input['state']??null], ['actor'=>'owner','action'=>'site_save']);
    reply(200,['revision'=>$result['revision'],'updatedAt'=>$result['updatedAt'],'backupId'=>$result['backupId'],'backupExpiresAt'=>$result['backupExpiresAt']]);
} catch (AtlasError $e) { reply($e->status,['error'=>$e->getMessage()]); } catch (Throwable $e) { error_log('Windows11X API: '.$e->getMessage()); fail(503,'Серверное сохранение недоступно. Проверьте настройку PHP и закрытой папки данных'); }
