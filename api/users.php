<?php
declare(strict_types=1);
require __DIR__.'/bootstrap.php';
try {
    requireOwnerUser();header('Cache-Control: private, no-store');header('Vary: Cookie');
    if($_SERVER['REQUEST_METHOD']==='GET') reply(200,['users'=>[ownerUser(),...array_map('safeUser',memberStore()['users'])]]);
    if($_SERVER['REQUEST_METHOD']!=='POST')fail(405,'Метод не поддерживается');
    checkSessionCsrf();
    $raw=file_get_contents('php://input',false,null,0,12001);if($raw===false||strlen($raw)>12000)fail(413,'Слишком большой запрос');
    try{$input=json_decode($raw,true,32,JSON_THROW_ON_ERROR);}catch(JsonException $e){fail(400,'Неверный JSON');}
    if(!is_array($input))fail(400,'Нужен объект');
    $action=$_GET['action']??'create';
    if(!in_array($action,['create','update'],true))fail(404,'Действие не найдено');
    $id=null;if($action==='update'){$id=memberText($input,'id',100);}
    reply(200,['user'=>saveMember($input,$id)]);
}catch(AtlasError $e){reply($e->status,['error'=>$e->getMessage()]);}
