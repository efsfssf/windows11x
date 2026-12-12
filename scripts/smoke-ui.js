// Headless logic smoke test. It checks rendering and state paths without a browser.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    id, innerHTML: '', textContent: '', value: '', hidden: false,
    style: {}, classList: {add() {}, remove() {}, toggle() {}},
    addEventListener() {}, remove() {}, focus() {}, click() {}, dataset: {}, attributes: {},
    setAttribute(key,value) {this.attributes[key]=value;}, getAttribute(key) {return this.attributes[key]??null;},
  });
  return elements.get(id);
}
const sandbox = {
  document: {
    body: {style: {},classList:{toggle() {},add() {},remove() {}}},
    getElementById: element,
    querySelectorAll() { return []; },
    querySelector() { return element('dummy'); },
    addEventListener() {},
    createElement() {return {click() {}, remove() {}, select() {}, value: ''};},
  },
  location: {hash: '',href:'https://dandomi.tech/'},
  localStorage: {getItem() {return null;}, setItem() {}},
  sessionStorage: {getItem() {return null;}, setItem() {}, removeItem() {}},
  setTimeout() {return 1;}, clearTimeout() {}, setInterval() {return 1;},
  confirm() {return true;},
  scrollTo() {}, addEventListener() {},
  structuredClone, URLSearchParams,
  fetch() {return Promise.reject(new Error("Test offline"));},
  Blob,
  URL: class extends URL {static createObjectURL(blob) {sandbox.exportedBlob = blob; return 'blob:smoke';} static revokeObjectURL() {}},
  navigator: {clipboard: {writeText(text) {sandbox.copiedText = text; return Promise.resolve();}}},
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'research-data.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'content-defaults.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'content-schema.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'ui-copy.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'editor.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'comments.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'markdown.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'artifacts.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'progress.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'dashboard.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'tracker.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'glossary.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'solutions.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'ai.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'backups.js'), 'utf8'), sandbox);
function check(ok, message) { if (!ok) throw new Error(message); }
const views = {
  overview: 'Настоящая Core OS', plan: 'Большой маршрут проекта',
  separation: 'State Separation', architecture: 'Как устроена система', timeline: 'Хронология исследований',
  library: 'Исследования по датам', glossary: 'Словарь проекта', files:'Файлы проекта', bugs:'Баг-трекер', solutions:'Проблемы и решения',
};
for (const [route, text] of Object.entries(views)) {
  sandbox.location.hash = '#' + route;
  vm.runInContext('render()', sandbox);
  check(element('view').innerHTML.includes(text), route + ' did not render');
}
sandbox.solutionFixture={id:'driver-inf',title:'Драйвер <img src=x onerror=alert(1)>',category:'drivers',status:'workaround',environment:'NT26100 SS1',symptoms:'Code 28',solution:'**Добавить пакет** <script>alert(1)</script>',verification:'Проверить устройство',limitations:'Не подтверждено для всех пакетов',date:'2026-12-12',commands:[{shell:'cmd',code:'pnputil /add-driver "<package>.inf"',note:'Шаблон'}],sourceIds:[]};
check(vm.runInContext("solutionMatches(solutionFixture,'pnputil','workaround','drivers')&&!solutionMatches(solutionFixture,'','confirmed','all')&&!solutionMatches(solutionFixture,'','all','network')",sandbox),'Solution command search/status/category filter');
vm.runInContext('content.solutions=[solutionFixture];auth.editor=false',sandbox);
const solutionHtml=vm.runInContext('renderSolutions()',sandbox);
check(solutionHtml.includes('&lt;img')&&!solutionHtml.includes('<img')&&!solutionHtml.includes('<script>')&&solutionHtml.includes('&lt;package&gt;')&&solutionHtml.includes('data-solution-copy')&&!solutionHtml.includes('data-solution-edit'),'Solution escaping/copy/guest permissions');
vm.runInContext('auth.editor=true',sandbox);
check(vm.runInContext('renderSolutions()',sandbox).includes('data-solution-edit'),'Owner solution editing missing');
check(vm.runInContext("newItem(['solutions']).status==='investigating'&&newItem(['solutions',0,'commands']).shell==='cmd'&&editorField('workaround',['solutions',0,'status'],'Статус').includes('value=\"workaround\" selected')",sandbox),'Solution editor record/command/status choices missing');
vm.runInContext('content.solutions=[];auth.editor=false',sandbox);
check(vm.runInContext('renderBugs().includes("Задачи, обсуждения и снимки экрана доступны после входа")',sandbox),'Guest tracker not locked');
vm.runInContext("auth={authenticated:true,editor:false,user:{id:'qa-member',displayName:'QA'}};updateChrome()",sandbox);
check(!element('bugsNav').hidden&&element('editButton').hidden&&element('aiButton').hidden,'Member chrome exposed owner tools');
check(vm.runInContext("renderBugs().includes('Создать задачу')&&!renderBugs().includes('data-bug-users')&&!renderBugs().includes('data-bug-backups')",sandbox),'Member tracker exposed owner actions');
vm.runInContext("bugData={issues:[{id:'bug-qa',key:'W11X-1',title:'<script>private</script>',project:'launcher',type:'bug',status:'new',priority:'high',labels:['<unsafe>'],affectedVersionIds:['release-qa'],fixVersionId:null,assigneeId:'qa-member',commentCount:2,attachmentCount:1}],meta:{users:[{id:'qa-member',displayName:'<QA>'}],releases:[]}};bugProject='launcher';bugVersion='release-qa'",sandbox);
check(vm.runInContext("bugFiltered().length===1&&bugCard(bugData.issues[0]).includes('&lt;script&gt;')&&!bugCard(bugData.issues[0]).includes('<script>')",sandbox),'Tracker filter/HTML escaping failed');
vm.runInContext("bugProject='system'",sandbox);check(vm.runInContext('bugFiltered().length===0',sandbox),'Tracker project filter ignored');
vm.runInContext("resetTracker();bugProject='';bugVersion='';auth={authenticated:false,editor:false,csrf:'',configured:false}",sandbox);
check(vm.runInContext('bugData===null&&bugIssue===null&&bugFiles.length===0',sandbox),'Private tracker not cleared on logout');


check(vm.runInContext("descriptionMarkdown('## Heading\\n\\n**bold** and `code`\\n- [ ] pending\\n- [x] done').includes('md-check-item')&&descriptionMarkdown('**bold**').includes('<strong>bold</strong>')",sandbox),'Description Markdown/checklist missing');
check(vm.runInContext("!descriptionMarkdown('[click](javascript:alert(1)) <script>bad</script> ![remote](https://example.com/img.png)').includes('href=\"javascript:')&&!descriptionMarkdown('<script>bad</script>').includes('<script>')&&!descriptionMarkdown('![remote](https://example.com/img.png)').includes('<img')",sandbox),'Description Markdown permits active HTML/remote images');
check(vm.runInContext("markdownEditor('description','Description','<unsafe>').includes('&lt;unsafe&gt;')&&markdownEditor('description','Description','').includes('data-md-mode=\"preview\"')",sandbox),'Markdown editor escaping/preview missing');
check(vm.runInContext("glossaryCategory(['State Separation',''])==='storage'&&glossaryCategory(['Secure Boot',''])==='security'&&glossaryMatches(['ApiSet','Определение'], 'определение','all','A')&&!glossaryMatches(['ApiSet','Определение'],'','all','B')",sandbox),'Dictionary taxonomy/search/alphabet filtering failed');
check(vm.runInContext("renderGlossary().includes('data-glossary-topic')&&renderGlossary().includes('data-glossary-copy')&&renderGlossary().includes('data-glossary-research')",sandbox),'Dictionary navigation/actions missing');
check(vm.runInContext("renderAppModel().includes('VAIL')&&directionRows().some(r=>r.gateId==='G8')",sandbox),'VAIL goal missing');
check(vm.runInContext("GATES.find(g=>g.id==='G8').tasks.some(t=>t.id==='g7-win32')&&!GATES.find(g=>g.id==='G7').tasks.some(t=>t.id==='g7-win32')",sandbox),'Existing Win32 task duplicated or lost during move');
const methodCopy=vm.runInContext("content.texts['dashboard.method']",sandbox);
vm.runInContext("content.texts['dashboard.method']='Обновлённая подпись'",sandbox);
check(vm.runInContext("renderProjectDashboard().includes('Обновлённая подпись')",sandbox),'UI copy is hard-coded');
sandbox.methodCopy=methodCopy;vm.runInContext("content.texts['dashboard.method']=methodCopy",sandbox);
check(vm.runInContext("contentFieldLimit(['overviewBlocks','dashboard','directions',0,'shortLabel']).maxChars===12",sandbox),'Editor limit lookup ignores array paths');
check(vm.runInContext("editorField('Goal',['overviewBlocks','dashboard','appModel','status'],'Status')",sandbox).includes('data-max-chars="80"'),'Goal status is not editable as bounded text');
check(!fs.readFileSync(path.join(root,'index.html'),'utf8').includes('data-nav="separation"'),'State Separation is still in sidebar');
check(vm.runInContext('renderDirectionCards()',sandbox).includes('State Separation'),'Main overview lost State Separation');
const readiness=vm.runInContext('projectReadiness()',sandbox);
check(readiness.percent===Math.round(readiness.done/readiness.total*100),'Readiness formula is inconsistent');
check(vm.runInContext('renderProjectDashboard()',sandbox).includes('Как считается процент?'),'Readiness methodology missing');
check(vm.runInContext('directionRows().length===GATES.length',sandbox),'Overview omits stages');
const initialCharts=vm.runInContext('renderRadarChart()',sandbox);
vm.runInContext("state.done['g6-mainos']=true",sandbox);
check(vm.runInContext('renderRadarChart()',sandbox)!==initialCharts,'Radar ignored current task state');
vm.runInContext("delete state.done['g6-mainos']",sandbox);
const savedResearch=vm.runInContext('RESEARCH',sandbox);
sandbox.activityFixture=[{date:'2026-11-27'},{date:'2026-11-27'},{date:'2026-11-25'}];
vm.runInContext('RESEARCH=activityFixture',sandbox);
check(vm.runInContext('researchActivity().length===14&&researchActivity().at(-1).count===2&&researchActivity().at(-2).count===0',sandbox),'Activity invents data or omits zero days');
sandbox.savedResearch=savedResearch;vm.runInContext('RESEARCH=savedResearch',sandbox);
const directionTitle=vm.runInContext('content.overviewBlocks.dashboard.directions[0].label',sandbox);
vm.runInContext("content.overviewBlocks.dashboard.directions[0].label='<script>unsafe</script>'",sandbox);
check(vm.runInContext('renderDirectionCards()',sandbox).includes('&lt;script&gt;'),'Direction data permits HTML injection');
sandbox.savedDirectionTitle=directionTitle;vm.runInContext('content.overviewBlocks.dashboard.directions[0].label=savedDirectionTitle',sandbox);
check(vm.runInContext('renderSeparation()',sandbox).includes('9') || vm.runInContext('renderSeparation()',sandbox).includes('Appinfo Running'),'Evidence view missing current milestone');
check(vm.runInContext('progressData().milestones.length===9&&progressData().acceptance.length===7',sandbox),'Progress map is incomplete');
const progressBefore=vm.runInContext('taskProgressChart()',sandbox);
vm.runInContext("state.done['g6-mainos']=true",sandbox);
check(vm.runInContext('taskProgressChart()',sandbox)!==progressBefore,'Progress bars ignored live task state');
vm.runInContext("delete state.done['g6-mainos']",sandbox);
const milestoneTitle=vm.runInContext('content.overviewBlocks.progress.milestones[0].title',sandbox);
vm.runInContext("content.overviewBlocks.progress.milestones[0].title='<script>unsafe</script>'",sandbox);
check(vm.runInContext('renderSeparation()',sandbox).includes('&lt;script&gt;')&&!vm.runInContext('renderSeparation()',sandbox).includes('<script>'),'Evidence map allows raw HTML');
sandbox.originalMilestoneTitle=milestoneTitle;
vm.runInContext('content.overviewBlocks.progress.milestones[0].title=originalMilestoneTitle',sandbox);
check(vm.runInContext("editorField('partial',['gates',0,'status'],'Статус')",sandbox).includes('value="partial"'),'Status selector loses stored enum');
check(sandbox.WCOS_RESEARCH.length === 86, 'Research document count changed');
check(sandbox.WCOS_RESEARCH.filter(x => x.group === 'JSON_Results_From_AI').length === 28, 'AI archive count changed');
const first = sandbox.WCOS_RESEARCH[0];
check(sandbox.WCOS_RESEARCH.every(x => fs.existsSync(path.join(root, x.path))), 'A copied source document is missing');
const safe = vm.runInContext("renderMarkdown('# Test\\n<script>alert(1)</script>')", sandbox);
check(safe.includes('&lt;script&gt;') && !safe.includes('<script>'), 'Markdown escaping failed');
const before = vm.runInContext('counts()', sandbox);
vm.runInContext("toggleTask('g2-dual')", sandbox);
check(vm.runInContext('counts().done', sandbox)===before.done,'Guest changed the plan');
check(vm.runInContext('renderPlan()',sandbox).includes('disabled'),'Guest checkboxes are enabled');
check(before.total >= 35 && before.done > 0 && before.done < before.total, 'Initial plan state invalid');
sandbox.location.hash = '#library';
vm.runInContext('render()', sandbox);
check(element('libraryGrid').innerHTML.includes('study-card'), 'Library cards did not render');
vm.runInContext(`openReader(${JSON.stringify(first.id)})`, sandbox);
check(element('readerContent').innerHTML.length > 100, 'Research reader is empty');
sandbox.location.hash = '#plan';
vm.runInContext('render()', sandbox);
vm.runInContext("auth.editor=true;serverReady=true;toggleTask('g2-dual')", sandbox);
const after = vm.runInContext('counts()', sandbox);
check(after.done === before.done - 1, 'Unchecking a completed plan step failed');
vm.runInContext("toggleTask('g2-dual')", sandbox);
check(vm.runInContext('counts().done', sandbox) === before.done, 'Rechecking a plan step failed');
vm.runInContext('exportState()', sandbox);
Promise.all([sandbox.exportedBlob.text(), vm.runInContext('copyForAI()', sandbox)]).then(async ([json]) => {
  const exported = JSON.parse(json);
  check(exported.tasks.length === before.total, 'Export is missing task descriptions');
  check(exported.latestArtifact.sha256.length === 64, 'Export is missing artifact identity');
  check(sandbox.copiedText.includes('Галочки — мой журнал'), 'AI summary was not copied');
  vm.runInContext("state.done['g2-dual'] = false", sandbox);
  sandbox.testFile = {text() {return Promise.resolve(json);}};
  vm.runInContext("pendingSave=false;saving=false;api=async()=>({revision:1})",sandbox);
  await vm.runInContext('importState(testFile)', sandbox);
  check(vm.runInContext("isDone(findTask('g2-dual').task)", sandbox), 'Import did not restore plan state');
  vm.runInContext("state=normalizePlan({version:1,notes:{'g2-dual':'Old note'},done:[],custom:[]});state=normalizePlan(state);",sandbox);
  check(vm.runInContext("taskComments('g2-dual').length===1 && taskComments('g2-dual')[0].researchDate===null",sandbox),'Legacy note duplicated or given a fabricated date');
  vm.runInContext("state=normalizePlan({version:1,notes:[],done:[],comments:[],custom:[]});currentTaskId='g2-dual';renderTaskComments();",sandbox);
  element('commentText').value='<script>unsafe</script> Research result';element('commentDate').value='2026-11-08';
  await vm.runInContext("submitTaskComment({preventDefault(){}})",sandbox);
  check(vm.runInContext("taskComments('g2-dual')[0].researchDate==='2026-11-08'",sandbox),'Research date was replaced by posting date');
  check(element('commentList').innerHTML.includes('&lt;script&gt;')&&!element('commentList').innerHTML.includes('<script>'),'Comment HTML escaping failed');
  check(vm.runInContext("JSON.stringify(state).includes('Research result')",sandbox),'Empty PHP array caused comment data loss');
  element('commentForm').dataset.editId=vm.runInContext("taskComments('g2-dual')[0].id",sandbox);
  element('commentText').value='Updated research';element('commentDate').value='2026-11-09';
  await vm.runInContext("submitTaskComment({preventDefault(){}})",sandbox);
  check(vm.runInContext("taskComments('g2-dual').length===1 && taskComments('g2-dual')[0].text==='Updated research'",sandbox),'Editing duplicated the comment');
  await vm.runInContext('copyForAI()',sandbox);
  check(sandbox.copiedText.includes('09.11.2026: Updated research'),'AI summary omitted dated comments');
  vm.runInContext('exportState()',sandbox);
  const withComments=JSON.parse(await sandbox.exportedBlob.text());
  check(withComments.state.comments['g2-dual'][0].researchDate==='2026-11-09','Export omitted comment dates');
  element('commentForm').dataset.editId='';element('commentText').value='Keep failed draft';element('commentDate').value='2026-11-10';
  vm.runInContext("api=async()=>{throw new Error('Network failure')}",sandbox);
  await vm.runInContext("submitTaskComment({preventDefault(){}})",sandbox);
  check(vm.runInContext("taskComments('g2-dual').length===1 && commentDrafts.get('g2-dual').text==='Keep failed draft'",sandbox),'Failed save lost the draft or changed the discussion');
  vm.runInContext("api=async()=>({revision:1});auth.editor=false;renderTaskComments()",sandbox);
  check(element('commentForm').hidden&&!element('commentList').innerHTML.includes('data-edit-comment'),'Guest can edit comments');
  await vm.runInContext("submitTaskComment({preventDefault(){}})",sandbox);
  check(vm.runInContext("taskComments('g2-dual').length===1",sandbox),'Guest comment submission accepted');
  vm.runInContext("auth.editor=false;updateChrome()",sandbox);
  check(element('aiButton').hidden,'Guest sees AI connection button');
  element('aiOverlay').hidden=true;
  await vm.runInContext('openAiPanel()',sandbox);
  check(element('aiOverlay').hidden,'Guest can open AI connection panel');
  vm.runInContext("auth.editor=true;updateChrome()",sandbox);
  check(!element('aiButton').hidden,'Owner cannot see AI connection button');
  await vm.runInContext('openAiPanel()',sandbox);
  check(!element('aiOverlay').hidden,'Owner cannot open AI connection panel');
  vm.runInContext("auth.editor=false;updateChrome()",sandbox);
  check(element('aiOverlay').hidden&&element('aiButton').hidden,'Logout left AI connection panel open');
  vm.runInContext("auth.editor=true",sandbox);
  vm.runInContext("content.texts['overview.1']='<img src=x onerror=alert(1)>';content.gates.push({id:'new',title:'New',subtitle:'',status:'wait',statusText:'',context:'',tasks:[]});",sandbox);
  check(vm.runInContext('renderOverview()',sandbox).includes('&lt;img'),'Editable prose allows raw HTML');
  check(vm.runInContext('renderPlan()',sandbox).includes('gate-new'),'A new stage was not rendered');
  vm.runInContext("state.custom=[{id:'custom-test',gate:'G0',title:'Editable custom task',description:'',proof:'',done:false,custom:true}];openEditor();",sandbox);
  check(vm.runInContext("editorDraft.gates[0].tasks.some(t=>t.id==='custom-test')",sandbox),'Custom task is missing from editor');
  vm.runInContext("editorDraft=null;commentDrafts.clear();pendingSave=false;saving=false;commentBusy=false;saveBlocked=false;serverRevision=4;",sandbox);
  const liveContent=structuredClone(sandbox.WCOS_DEFAULTS);liveContent.research=sandbox.WCOS_RESEARCH;liveContent.site.name='Обновлено ИИ';
  sandbox.liveResponse={revision:5,content:liveContent,state:{version:1,done:{},notes:{},comments:{},custom:[]}};
  vm.runInContext("api=async(action)=>action==='version'?{revision:5}:liveResponse",sandbox);
  vm.runInContext("bugDraft={description:'Unsaved private bug'}",sandbox);
  await vm.runInContext('refreshAtlasIfChanged()',sandbox);
  check(vm.runInContext("serverRevision===4&&bugDraft.description==='Unsaved private bug'",sandbox),'Background atlas refresh discarded a tracker draft');
  vm.runInContext('bugDraft=null',sandbox);
  await vm.runInContext('refreshAtlasIfChanged()',sandbox);
  check(vm.runInContext("serverRevision===5&&content.site.name==='Обновлено ИИ'",sandbox),'AI update did not refresh the open page');
  vm.runInContext("pendingSave=true;api=async()=>({revision:6})",sandbox);
  await vm.runInContext('refreshAtlasIfChanged()',sandbox);
  check(vm.runInContext('saveBlocked&&pendingSave&&serverRevision===5',sandbox),'Live refresh lost an unsaved draft');
  check(!element('reloadData').hidden,'Conflict did not offer loading current data');
  sandbox.testBackupRows=[{id:'b-1794680000-1-aaaaaaaaaaaaaaaa',revision:1,createdAt:'2026-11-14T12:00:00Z',expiresAt:'2026-11-21T12:00:00Z',beforeAction:{action:'delete_comment',actor:'<script>unsafe</script>',reason:'<img src=x>'}}];
  const backupHtml=vm.runInContext('renderBackupRows(testBackupRows)',sandbox);
  check(backupHtml.includes('&lt;script&gt;')&&!backupHtml.includes('<script>'),'Backup history allows HTML injection');
  vm.runInContext("pendingSave=false;saving=false;saveBlocked=false;api=async()=>({backups:testBackupRows,total:1,nextOffset:null});",sandbox);
  await vm.runInContext('loadServerBackups()',sandbox);
  check(element('backupsList').innerHTML.includes('Восстановить весь сайт')&&element('moreBackups').hidden,'Backup list controls missing');
  vm.runInContext("pendingSave=true",sandbox);
  await vm.runInContext("restoreServerSnapshot('b-1794680000-1-aaaaaaaaaaaaaaaa',1)",sandbox);
  check(vm.runInContext('pendingSave&&!backupsBusy',sandbox),'Restore bypassed unsaved draft guard');
  vm.runInContext('setMobileMenu(true)',sandbox);
  check(!element('mobileMenuBackdrop').hidden&&element('menuButton').getAttribute('aria-expanded')==='true','Mobile menu did not open');
  vm.runInContext('setMobileMenu(false)',sandbox);
  check(element('mobileMenuBackdrop').hidden&&element('menuButton').getAttribute('aria-expanded')==='false','Mobile menu did not close');
  check(vm.runInContext("researchFolderFor({path:'library/ai/nested/file.md'})==='library/ai/nested'&&researchFolderFor({path:'new.md'})==='library'",sandbox),'Research folder defaults');
  sandbox.folderFiles=[{id:'server-new',path:'library/ai/new.md',content:'# New',format:'md',title:'New',date:'2026-11-14'},{id:'server-other',path:first.path,content:'Updated from server',format:first.format,title:'File title',date:'2026-11-14'}];
  vm.runInContext("saveBlocked=false;pendingSave=false;editorSection='research';openEditor();researchFolderDraft='library/ai';api=async(action)=>{if(action!=='scan-research&folder=library%2Fai')throw new Error('Wrong folder request');return {files:folderFiles,count:2,folder:'library/ai',warnings:[]}}",sandbox);
  const originalTitle=vm.runInContext('editorDraft.research[0].title',sandbox);
  await vm.runInContext('loadResearchFolder()',sandbox);
  check(vm.runInContext('editorDraft.research.length===87&&content.research.length===86',sandbox),'Folder loading did not remain a draft');
  check(vm.runInContext('editorDraft.research[0].title',sandbox)===originalTitle&&vm.runInContext("editorDraft.research[0].content==='Updated from server'",sandbox),'Folder loading lost owner metadata or stale text');
  await vm.runInContext('loadResearchFolder()',sandbox);
  check(vm.runInContext('editorDraft.research.length===87',sandbox),'Folder reloading duplicated documents');
  const folderDraft=vm.runInContext('JSON.stringify(editorDraft)',sandbox);
  vm.runInContext("api=async()=>{throw new Error('Folder unavailable')}",sandbox);
  await vm.runInContext('loadResearchFolder()',sandbox);
  check(vm.runInContext('JSON.stringify(editorDraft)',sandbox)===folderDraft&&element('editorResearchStatus').textContent==='Folder unavailable','Failed folder request lost the draft');
  sandbox.artifactFixture={id:'file-test',familyId:'file-test',filename:'build.dll',title:'<script>Unsafe title</script>',description:'A build',version:'exp01',status:'offline_pass',issues:'Boot not tested',testedOn:'VM fixture',verification:'Static only',sha256:'b'.repeat(64),size:1024,taskIds:['g2-dual'],createdAt:'2026-11-15T00:00:00Z',updatedAt:'2026-11-15T00:00:00Z'};
  vm.runInContext("content.artifacts=[artifactFixture];auth.editor=false;artifactQuery='';artifactStatus='';artifactTask='';",sandbox);
  const guestFiles=vm.runInContext('renderArtifacts()',sandbox);
  check(guestFiles.includes('&lt;script&gt;')&&!guestFiles.includes('<script>')&&!guestFiles.includes('data-new-artifact'),'Guest file view permits HTML or upload');
  vm.runInContext("auth.editor=true",sandbox);
  check(vm.runInContext('renderArtifacts()',sandbox).includes('data-new-artifact'),'Owner file upload missing');
  vm.runInContext("artifactQuery='Boot';artifactStatus='offline_pass';artifactTask='g2-dual'",sandbox);
  check(vm.runInContext('artifactFilterRows().length===1',sandbox),'File search/status/task filter');
  vm.runInContext("artifactStatus='runtime_pass'",sandbox);
  check(vm.runInContext('artifactFilterRows().length===0',sandbox),'File status filter ignored');
  vm.runInContext("artifactStatus='';openArtifact('file-test');renderTaskArtifacts('g2-dual')",sandbox);
  check(element('artifactBody').innerHTML.includes('Офлайн-проверка пройдена')&&!element('artifactBody').innerHTML.includes('<script>'),'File details/evidence escaping');
  check(element('artifactBody').innerHTML.indexOf('Скачать файл')<element('artifactBody').innerHTML.indexOf('Скопировать ссылку'),'Download is not the primary first action');
  check(element('taskArtifacts').innerHTML.includes('file-test'),'Task view omitted related file');
  vm.runInContext("content.artifacts=[{...artifactFixture,id:'archived',status:'archived',createdAt:'2026-11-20T12:00:00Z'},{...artifactFixture,id:'tested-old',status:'runtime_pass',createdAt:'2026-11-18T12:00:00Z'},{...artifactFixture,id:'middle',status:'failed',createdAt:'2026-11-19T12:00:00Z'},{...artifactFixture,id:'tested-new',status:'runtime_pass',createdAt:'2026-11-19T12:00:00Z'}];artifactQuery='';artifactStatus='';artifactTask='';",sandbox);
  check(vm.runInContext("artifactFilterRows().map(r=>r.id).join(',')",sandbox)==='tested-new,tested-old,middle,archived','Artifact status priority/newest ordering');
  sandbox.location.hash='#files?file=tested-old';
  vm.runInContext('serverReady=false;openLinkedArtifact()',sandbox);
  vm.runInContext('serverReady=true;openLinkedArtifact()',sandbox);
  check(element('artifactBody').innerHTML.includes('id=tested-old'),'Direct artifact link did not open the requested file after loading');
  check(vm.runInContext("artifactLink('tested-old')",sandbox)==='https://dandomi.tech/#files?file=tested-old','Artifact share URL contains stale route/task query');
  check(vm.runInContext("artifactCard(content.artifacts[1])",sandbox).includes('href="https://dandomi.tech/#files?file=tested-old"'),'Artifact title is not a real shareable link');
  sandbox.location.hash='#library';vm.runInContext('openLinkedArtifact()',sandbox);
  check(element('artifactOverlay').hidden,'Navigating back to another section left the file dialog open');
  sandbox.location.hash='#files?file=missing-file';vm.runInContext('openLinkedArtifact()',sandbox);
  check(element('artifactOverlay').hidden&&element('toast').innerHTML.includes('Файл удалён'),'Missing artifact link silently opens another file');
  sandbox.timedResearch=[{id:'later',date:'2026-11-18',title:'A',createdAt:'2026-11-19T12:00:02Z'},{id:'earlier',date:'2026-11-18',title:'Z',createdAt:'2026-11-19T12:00:01Z'},{id:'older',date:'2026-11-17',createdAt:'2026-11-20T12:00:02Z'}];
  vm.runInContext('RESEARCH=timedResearch',sandbox);
  check(vm.runInContext("sortedResearch([...timedResearch].reverse()).map(r=>r.id).join(',')",sandbox)==='later,earlier,older','Research seconds ignored or research date changed by upload date');
  check(vm.runInContext("researchTimestamp({sourceModifiedAt:'2026-11-19T12:00:03Z',createdAt:'2026-11-20T12:00:00Z'})",sandbox)===Date.parse('2026-11-19T12:00:03Z'),'Source file time replaced by import time');
  check(vm.runInContext("researchTimestamp({createdAt:'invalid'})===0&&researchClock({date:'2026-11-19'})==='';",sandbox),'Unknown research time was fabricated');
  vm.runInContext("RESEARCH=[{id:'first',date:'2026-11-18'},{id:'second',date:'2026-11-18'}]",sandbox);
  check(vm.runInContext("sortedResearch(RESEARCH).map(r=>r.id).join(',')",sandbox)==='second,first','Legacy entries lost insertion order fallback');
  vm.runInContext("TERMS=[];ARCH.nt=[];DAYS=[];GATES=[];RESEARCH=[];renderProjectDashboard();renderRadarChart();renderActivityChart();renderDirectionCards();renderArchitecture();renderTimeline();renderGlossary();renderPlan();renderLibrary();",sandbox);
  console.log('PASS: 10 views and editable solution handbook, private tracker roles/escaping/filters/logout, readiness/donut/radar/daily activity/all directions, live task chart and evidence map, download priority, artifact filters/task links/safe downloads, 86 sources (28 AI archive), reader, safe Markdown, plan toggle, export/import and AI summary');
}).catch(error => {console.error(error); process.exitCode = 1;});
