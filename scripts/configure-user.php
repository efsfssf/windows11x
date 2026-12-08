<?php
/* Optional SSH helper. Credentials are read from hidden stdin, never arguments. */
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
require dirname(__DIR__).'/api/bootstrap.php';
echo "Логин участника: ";$login=trim((string)fgets(STDIN));
echo "Отображаемое имя (Enter = логин): ";$name=trim((string)fgets(STDIN));
$hidden=function_exists('shell_exec')&&stream_isatty(STDIN);if($hidden)shell_exec('stty -echo');
try{echo "Пароль (от 8 символов): ";$password=rtrim((string)fgets(STDIN),"\r\n");echo "\nПовторите пароль: ";$again=rtrim((string)fgets(STDIN),"\r\n");}
finally{if($hidden)shell_exec('stty echo');echo "\n";}
if($password!==$again)exit("Пароли не совпали. Пользователь не создан.\n");
$user=saveMember(['username'=>$login,'displayName'=>$name,'password'=>$password]);
echo 'Создан участник '.$user['username'].". Доступ: закрытый баг-трекер.\n";
