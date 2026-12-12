<?php
declare(strict_types=1);

function validateSolutions(array $content): void {
    $ids=[];
    foreach (collection($content+['solutions'=>[]],'solutions',100) as $row) {
        if (!is_array($row)) fail(422,'Неверная запись проблемы');
        validId($row,$ids);
        foreach (['title'=>640,'environment'=>960,'symptoms'=>8000,'solution'=>48000,'verification'=>12000,'limitations'=>12000,'date'=>40] as $key=>$bytes) textField($row,$key,$bytes);
        if (!trim($row['title']) || !trim($row['symptoms']) || !trim($row['solution']) || !trim($row['verification'])) fail(422,'Укажите название, симптомы, решение и проверку результата');
        if (!validDate($row['date'])) fail(422,'Неверная дата обновления проблемы');
        if (!in_array($row['status']??'', ['confirmed','workaround','investigating','resolved'],true)) fail(422,'Неверный статус решения');
        if (!in_array($row['category']??'', ['drivers','network','enhanced','system','launcher'],true)) fail(422,'Неверная категория проблемы');
        foreach (collection($row,'commands',8) as $command) {
            if (!is_array($command) || !in_array($command['shell']??'', ['cmd','powershell'],true)) fail(422,'Неверный тип команды');
            textField($command,'code',16000);textField($command,'note',4000);
            if (!trim($command['code'])) fail(422,'Пустая команда');
        }
        foreach (collection($row,'sourceIds',12) as $id) if (!is_string($id) || !preg_match('/^[A-Za-z0-9_-]{1,100}$/D',$id)) fail(422,'Неверный ID источника проблемы');
    }
}
