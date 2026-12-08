<?php
declare(strict_types=1);

function memberStore(): array {
    global $privateDir;
    $path=$privateDir.'/users.json';
    if(is_link($path)) throw new RuntimeException('Invalid users store');
    $db=readJson($path,['version'=>1,'users'=>[]]);
    if(($db['version']??0)!==1 || !is_array($db['users']??null)) throw new RuntimeException('Invalid users store');
    return $db;
}
function safeUser(array $user): array {
    return array_intersect_key($user,array_flip(['id','username','displayName','role','disabled','createdAt','updatedAt']));
}
function ownerUser(): array {
    global $username;
    return ['id'=>'owner','username'=>$username,'displayName'=>$username,'role'=>'owner','disabled'=>false];
}
function activeUsers(): array {
    global $configured;
    $users=$configured?[ownerUser()]:[];
    foreach(memberStore()['users'] as $user) if(empty($user['disabled'])) $users[]=safeUser($user);
    return $users;
}
function currentAtlasUser(): ?array {
    global $configured,$username,$passwordHash;
    if(session_status()!==PHP_SESSION_ACTIVE || ($_SESSION['expires']??0)<time()) return null;
    $stamp=(string)($_SESSION['credential']??'');
    if($configured && !empty($_SESSION['editor']) && hash_equals(hash('sha256',$username.$passwordHash),$stamp)) return ownerUser();
    $id=$_SESSION['userId']??'';
    foreach(memberStore()['users'] as $user) {
        if($user['id']===$id && empty($user['disabled']) && hash_equals(hash('sha256',$user['id'].$user['passwordHash']),$stamp)) return safeUser($user);
    }
    return null;
}
function authenticateAtlasUser(string $login,string $password): ?array {
    global $configured,$username,$passwordHash;
    if($configured && hash_equals($username,$login) && password_verify($password,$passwordHash)) return [...ownerUser(),'credential'=>hash('sha256',$username.$passwordHash)];
    foreach(memberStore()['users'] as $user) {
        if(empty($user['disabled']) && strtolower($user['username'])===strtolower($login) && password_verify($password,$user['passwordHash'])) return [...safeUser($user),'credential'=>hash('sha256',$user['id'].$user['passwordHash'])];
    }
    return null;
}
function userSessionPayload(bool $editor): array {
    $user=currentAtlasUser();
    return ['editor'=>$editor,'authenticated'=>$user!==null,'user'=>$user,'csrf'=>$_SESSION['csrf']];
}
function requireTrackerUser(): array {
    atlasSession();$user=currentAtlasUser();
    if(!$user) fail(401,'Для баг-трекера войдите в аккаунт');
    return $user;
}
function requireOwnerUser(): array {
    $user=requireTrackerUser();if($user['role']!=='owner') fail(403,'Управлять пользователями может только владелец');
    return $user;
}
function checkSessionCsrf(): void {
    if(!hash_equals($_SESSION['csrf'],(string)($_SERVER['HTTP_X_CSRF_TOKEN']??''))) fail(403,'Обновите страницу и повторите действие');
}
function memberText(array $input,string $field,int $limit,bool $required=true): string {
    $value=$input[$field]??'';
    if(!is_string($value)) fail(422,'Неверное поле: '.$field);
    $value=trim($value);
    if(($required && $value==='') || strlen((string)preg_replace('/[\x80-\xBF]/','',$value))>$limit || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F]/',$value)) fail(422,'Проверьте поле '.$field.' (до '.$limit.' символов)');
    return $value;
}
function saveMember(array $input,?string $id=null): array {
    global $privateDir,$username;
    $lock=fopen($privateDir.'/users.lock','c');if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('Cannot lock users');
    try {
        $db=memberStore();$index=null;
        foreach($db['users'] as $i=>$row) if($row['id']===$id) $index=$i;
        if($id!==null && $index===null) fail(404,'Пользователь не найден');
        if(isset($input['role']) && $input['role']!=='member') fail(403,'Создать второго владельца через этот раздел нельзя');
        if($id===null) {
            if(count($db['users'])>=50) fail(422,'Лимит: 50 участников');
            $login=memberText($input,'username',32);
            if(!preg_match('/^[A-Za-z0-9][A-Za-z0-9_.-]{2,31}$/D',$login)) fail(422,'Логин: 3–32 латинских символа, цифры, точка, дефис или подчёркивание');
            if(strtolower($login)===strtolower($username)) fail(409,'Этот логин занят');
            foreach($db['users'] as $row) if(strtolower($row['username'])===strtolower($login)) fail(409,'Этот логин занят');
            $user=['id'=>'user-'.bin2hex(random_bytes(12)),'username'=>$login,'displayName'=>memberText($input,'displayName',80,false)?:$login,'role'=>'member','disabled'=>false,'createdAt'=>gmdate('c')];
        } else {
            $user=$db['users'][$index];
            if(array_key_exists('displayName',$input)) $user['displayName']=memberText($input,'displayName',80)?:$user['username'];
            if(array_key_exists('disabled',$input)) {if(!is_bool($input['disabled']))fail(422,'Неверное состояние аккаунта');$user['disabled']=$input['disabled'];}
        }
        if($id===null || (isset($input['password']) && $input['password']!=='')) {
            $password=$input['password']??null;
            if(!is_string($password) || str_contains($password,"\0") || strlen($password)>72 || strlen((string)preg_replace('/[\x80-\xBF]/','',$password))<8) fail(422,'Пароль участника: от 8 символов, до 72 байт');
            $user['passwordHash']=password_hash($password,PASSWORD_DEFAULT);
        }
        $user['updatedAt']=gmdate('c');
        if($index===null)$db['users'][]=$user;else$db['users'][$index]=$user;
        atomicWrite($privateDir.'/users.json',$db);
        return safeUser($user);
    } finally {flock($lock,LOCK_UN);fclose($lock);}
}
