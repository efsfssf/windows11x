<?php
declare(strict_types=1);

function contentSchema(): array {
    static $schema=null;
    if ($schema!==null) return $schema;
    $raw=(string)file_get_contents(__DIR__.'/../content-schema.js');
    if (!preg_match('/window\.WCOS_CONTENT_SCHEMA\s*=\s*(.+);\s*$/s',$raw,$match)) throw new RuntimeException('Content limits unavailable');
    return $schema=json_decode($match[1],true,128,JSON_THROW_ON_ERROR);
}
function validateContentRule(mixed $node,array $parts,int $index,array $rule,string $pointer=''): void {
    if ($index<count($parts)) {
        $part=$parts[$index];
        if (!is_array($node)) fail(422,'Неверная структура поля '.$pointer);
        if ($part==='*') {
            foreach($node as $key=>$child) validateContentRule($child,$parts,$index+1,$rule,$pointer.'/'.$key);
        } elseif (array_key_exists($part,$node)) validateContentRule($node[$part],$parts,$index+1,$rule,$pointer.'/'.$part);
        return;
    }
    if (isset($rule['maxChars'])) {
        if (!is_string($node)) fail(422,'Нужен текст: '.$pointer);
        $length=strlen((string)preg_replace('/[\x80-\xBF]/','',$node));
        if ($length>$rule['maxChars']) fail(422,'Лимит '.$pointer.': '.$rule['maxChars'].' символов; получено '.$length);
        if (($rule['singleLine']??false) && preg_match('/[\r\n]/',$node)) fail(422,'Нужна одна строка: '.$pointer);
    }
    if (isset($rule['maxItems']) && (!is_array($node)||count($node)>$rule['maxItems'])) fail(422,'Лимит списка '.$pointer.': '.$rule['maxItems']);
}
function validateContentLimits(array $payload): void {
    foreach(contentSchema()['rules'] as $rule) validateContentRule($payload,explode('/',substr($rule['path'],1)),0,$rule);
}
