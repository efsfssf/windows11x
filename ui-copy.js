/* Mutable copy uses named placeholders; values are escaped only at rendering. */
function uiValue(key,values={}){
 const template=content.texts[key]??window.WCOS_DEFAULTS.texts[key]??key;
 return String(template).replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g,(match,name)=>Object.hasOwn(values,name)?String(values[name]):match);
}
function uiText(key,values={}){return esc(uiValue(key,values));}
function contentFieldLimit(path){
 const pointer='/content/'+path.join('/');
 return (window.WCOS_CONTENT_SCHEMA?.rules||[]).find(rule=>{
  const a=rule.path.split('/'),b=pointer.split('/');
  return a.length===b.length&&a.every((part,i)=>part==='*'||part===b[i]);
 });
}
function renderAppModel(){
 const model=dashboardData().appModel;if(!model)return '';
 return `<section class="card app-model section-space" aria-labelledby="appModelTitle"><div class="app-model-heading"><h2 id="appModelTitle">${esc(model.title)}</h2><span class="chip">${esc(model.status)}</span></div><div class="app-model-grid"><article><span class="icon-disc">${icon('layers')}</span><h3>${esc(model.hostTitle)}</h3><p>${esc(model.hostText)}</p></article><article><span class="icon-disc">${icon('grid')}</span><h3>${esc(model.containerTitle)}</h3><p>${esc(model.containerText)}</p></article></div><p class="dashboard-caption">${esc(model.note)}</p>${/^https:\/\//.test(model.sourceUrl||'')?`<a class="inline-link" href="${esc(model.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(model.sourceLabel)}</a>`:''}</section>`;
}
