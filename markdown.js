/* Safe Markdown for descriptions. Raw HTML and remote image loading stay disabled. */
function descriptionMarkdown(value){
 return renderMarkdown(String(value||'')).replace(/<li>\[([ xX])\]\s*/g,(_,mark)=>`<li class="md-check-item"><input type="checkbox" disabled ${mark.toLowerCase()==='x'?'checked':''} aria-label="${mark===' '?'Не выполнено':'Выполнено'}"> `);
}
function markdownEditor(name,label,value='',max=20000,rows=6){
 const id='md-'+name;
 return `<section class="md-editor" data-md-editor><label for="${id}">${esc(label)} <span class="md-format-label">Markdown</span></label><div class="md-editor-shell"><div class="md-toolbar"><div class="md-tabs" role="group" aria-label="Режим описания"><button type="button" data-md-mode="write" aria-pressed="true">Текст</button><button type="button" data-md-mode="preview" aria-pressed="false">Предпросмотр</button></div><div class="md-tools" role="group" aria-label="Форматирование"><button type="button" data-md-insert="bold" title="Жирный текст" aria-label="Жирный текст"><b>B</b></button><button type="button" data-md-insert="code" title="Код" aria-label="Код">&lt;/&gt;</button><button type="button" data-md-insert="list" title="Список" aria-label="Список">☷</button><button type="button" data-md-insert="check" title="Список проверок" aria-label="Список проверок">☑</button><button type="button" data-md-insert="link" title="Ссылка" aria-label="Ссылка">↗</button></div></div><textarea id="${id}" name="${name}" maxlength="${max}" rows="${rows}" placeholder="Опишите проблему. Поддерживаются **выделение**, списки, ссылки и блоки кода.">${esc(value)}</textarea><div class="md-preview markdown-body" data-md-preview hidden></div><div class="md-editor-help"><span>**жирный** · &#96;код&#96; · - [ ] проверка</span><span data-md-count>${String(value||'').length} / ${max}</span></div></div></section>`;
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-md-mode],[data-md-insert]');if(!button)return;
 const editor=button.closest('[data-md-editor]'),input=editor.querySelector('textarea'),preview=editor.querySelector('[data-md-preview]');if(input.disabled)return;
 if(button.dataset.mdMode){const view=button.dataset.mdMode==='preview';preview.innerHTML=view?(descriptionMarkdown(input.value)||'<p class="md-placeholder">Здесь появится описание.</p>'):'';preview.hidden=!view;input.hidden=view;editor.querySelectorAll('[data-md-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));editor.querySelector('.md-tools').hidden=view;if(!view)input.focus();return;}
 const a=input.selectionStart,b=input.selectionEnd,selected=input.value.slice(a,b),styles={bold:['**','**','важный текст'],code:['`','`','код'],list:['- ','','пункт списка'],check:['- [ ] ','','проверка'],link:['[','](https://example.com)','текст ссылки']},[before,after,placeholder]=styles[button.dataset.mdInsert];
 const text=before+(selected||placeholder)+after;
 if(input.value.length-(b-a)+text.length>input.maxLength)return;
 input.setRangeText(text,a,b,'select');input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));
});
document.addEventListener('input',event=>{const input=event.target;if(input.matches?.('[data-md-editor] textarea')){input.closest('[data-md-editor]').querySelector('[data-md-count]').textContent=input.value.length+' / '+input.maxLength;}});
