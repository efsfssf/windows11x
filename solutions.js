/* The public troubleshooting handbook is stored with the shared site content. */
const SOLUTION_STATUSES = {confirmed:'Решение проверено',workaround:'Временный обход',investigating:'Исследуется',resolved:'Исправлено'};
const SOLUTION_CATEGORIES = {drivers:'Драйверы',network:'Сеть',enhanced:'Расширенный сеанс',system:'Система',launcher:'Лаунчер'};
function solutionRows(){return content.solutions||[];}
function solutionMatches(row,query='',status='all',category='all'){
  const text=[row.title,row.environment,row.symptoms,row.solution,row.verification,row.limitations,...(row.commands||[]).map(c=>c.code+' '+c.note)].join(' ').toLocaleLowerCase('ru');
  return (status==='all'||row.status===status)&&(category==='all'||row.category===category)&&(!query||text.includes(query.trim().toLocaleLowerCase('ru')));
}
function solutionCard(row){
  const sources=(row.sourceIds||[]).map(id=>RESEARCH.find(r=>r.id===id)).filter(Boolean);
  return `<article class="solution-card" id="solution-${esc(row.id)}" data-solution-id="${esc(row.id)}">
    <div class="solution-card-top"><span class="solution-category">${icon('wrench')}${esc(SOLUTION_CATEGORIES[row.category])}</span><span class="solution-status ${esc(row.status)}">${esc(SOLUTION_STATUSES[row.status])}</span></div>
    <h2>${esc(row.title)}</h2><p class="solution-environment">${icon('layers')}${esc(row.environment)}</p>
    <div class="solution-symptoms"><span class="solution-caption">Как проявляется</span><p>${esc(row.symptoms)}</p></div>
    <details class="solution-details"><summary><span>${icon('note')} Решение и проверка</span>${icon('chevron')}</summary><div class="solution-body">
      <section><h3>Что сделать</h3><div class="markdown-body">${descriptionMarkdown(row.solution)}</div></section>
      ${(row.commands||[]).map(c=>`<section class="solution-command"><div><span>${esc(c.shell==='powershell'?'PowerShell':'CMD')}</span><button type="button" data-solution-copy>${icon('copy')} Скопировать</button></div><pre><code>${esc(c.code)}</code></pre>${c.note?`<p>${esc(c.note)}</p>`:''}</section>`).join('')}
      <section class="solution-check"><h3>${icon('list')} Как проверить результат</h3><p>${esc(row.verification)}</p></section>
      ${row.limitations?`<section class="solution-limits"><h3>Границы решения</h3><p>${esc(row.limitations)}</p></section>`:''}
      ${sources.length?`<section class="solution-sources"><h3>Исследования по проблеме</h3>${sources.map(r=>`<button type="button" data-open-study="${esc(r.id)}">${icon('book')}<span>${esc(r.title)}</span></button>`).join('')}</section>`:''}
    </div></details><footer class="solution-footer"><span>Обновлено ${esc(formatDate(row.date))}</span><div><button type="button" data-solution-link="${esc(row.id)}">${icon('copy')} Ссылка</button>${auth.editor?`<button type="button" data-solution-edit="${esc(row.id)}">Редактировать</button>`:''}</div></footer>
  </article>`;
}
function renderSolutions(){
  const rows=solutionRows(),confirmed=rows.filter(r=>r.status==='confirmed'||r.status==='resolved').length;
  return `<div class="page solutions-page"><div class="page-head"><div><p class="eyebrow">ПРАКТИЧЕСКИЙ СПРАВОЧНИК</p><h1>Проблемы и решения</h1><p>Симптомы, рабочие обходы и команды для Windows11X. У каждой записи — условия применения, проверка результата и то, что ещё не решено.</p></div>${auth.editor?'<button type="button" class="button button-primary" data-solution-new>Добавить проблему</button>':''}</div>
    <div class="solutions-stats"><div>${icon('wrench')}<span><strong>${rows.length}</strong> записей в справочнике</span></div><div>${icon('list')}<span><strong>${confirmed}</strong> проверенных решений</span></div><div>${icon('search')}<span><strong>${rows.length-confirmed}</strong> обходов и исследований</span></div></div>
    <div class="solutions-toolbar"><label class="search-field">${icon('search')}<input id="solutionSearch" type="search" aria-label="Поиск проблем и решений" placeholder="Симптом, драйвер, ошибка или команда…"></label><select class="select-filter" id="solutionStatus" aria-label="Статус решения"><option value="all">Все статусы</option>${Object.entries(SOLUTION_STATUSES).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}</select><select class="select-filter" id="solutionCategory" aria-label="Категория проблемы"><option value="all">Все категории</option>${Object.entries(SOLUTION_CATEGORIES).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}</select></div>
    <p class="solutions-count" id="solutionCount" aria-live="polite"></p><div class="solutions-list" id="solutionList">${rows.map(solutionCard).join('')}</div><div id="solutionEmpty" class="dictionary-empty" hidden>${icon('search')}<h3>${rows.length?'Совпадений нет':'Здесь появятся проблемы и решения'}</h3><p>${rows.length?'Измените запрос или снимите фильтры.':'Добавляйте наблюдения, способы исправления и результат проверки.'}</p>${rows.length?'<button type="button" class="button button-light" data-solution-reset>Сбросить фильтры</button>':''}</div></div>`;
}
function filterSolutions(){
  const query=document.getElementById('solutionSearch').value,status=document.getElementById('solutionStatus').value,category=document.getElementById('solutionCategory').value;
  let count=0;document.querySelectorAll('[data-solution-id]').forEach(el=>{const row=solutionRows().find(r=>r.id===el.dataset.solutionId);el.hidden=!row||!solutionMatches(row,query,status,category);if(!el.hidden)count++;});
  document.getElementById('solutionCount').textContent=`Показано ${count} из ${solutionRows().length}`;document.getElementById('solutionEmpty').hidden=count>0;
}
function openLinkedSolution(){
  const id=new URLSearchParams(location.hash.split('?')[1]||'').get('solution');if(!id)return;
  const el=[...document.querySelectorAll('[data-solution-id]')].find(el=>el.dataset.solutionId===id);if(el){el.querySelector('details').open=true;el.scrollIntoView({block:'start'});}
}
function editSolution(id){
  if(!canEdit())return;openEditor();editorSection='solutions';editorSelection=Math.max(0,solutionRows().findIndex(r=>r.id===id));renderEditor();
}
document.addEventListener('input',e=>{if(e.target.id==='solutionSearch')filterSolutions();});
document.addEventListener('change',e=>{if(['solutionStatus','solutionCategory'].includes(e.target.id))filterSolutions();});
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-solution-copy')){await copyText(b.closest('.solution-command').querySelector('code').textContent);toast('Команда скопирована');}
  if(b.hasAttribute('data-solution-link')){await copyText(location.href.split('#')[0].split('?')[0]+'#solutions?solution='+encodeURIComponent(b.dataset.solutionLink));toast('Ссылка на проблему скопирована');}
  if(b.hasAttribute('data-solution-edit'))editSolution(b.dataset.solutionEdit);
  if(b.hasAttribute('data-solution-new')){if(!canEdit())return;editSolution('');editorDraft.solutions.push(newItem(['solutions']));editorSelection=editorDraft.solutions.length-1;renderEditor();}
  if(b.hasAttribute('data-solution-reset')){document.getElementById('solutionSearch').value='';document.getElementById('solutionStatus').value='all';document.getElementById('solutionCategory').value='all';filterSolutions();}
});
