import { localizer } from "./language.js";
import { sampleCulture } from "./sample-culture.js";
import { calendar, dimensions, reviews, score, plotGrowth, periodDates } from "./calendar-growth.js";

const modules = [
 ['home','🏠','首页工作台','Home'],['study','📚','学习中心','Learning'],['work','💻','工作管理','Work'],['finance','💰','财务管理','Finance'],
 ['growth','🌱','成长与人生','Growth & Life'],['life','☕','生活记录','Daily Life'],['culture','🎞️','书影音与剧场','Arts & Culture'],['travel','✈️','旅居计划','Travel'],['ideas','💡','灵感收纳箱','Ideas'],
 ['gpt','🤖','GPT 助手','GPT Assistants'],['time','⏱️','时间记录','Time Log'],['data','📊','数据中心','Data Center'],['custom','🧩','自定义首页','Customize Home']
];
const views = {
 study:['学习记录','学习安排','学习报告','学习计划','科目管理','能力进度','学习成果'],work:['工作记录','工作安排','工作收入','课程日历','备课记录','工作时长'],finance:['收入','支出','账户','转账','月度预算','储蓄目标','旅居基金'],
 life:['生活日志','睡眠','运动','健身记录','健身安排','阅读记录','阅读安排','饮食','心情','习惯'],culture:['作品','Repo'],travel:['城市收藏','旅居灵感','行程','旅行预算','远程工作准备'],ideas:['待整理','已整理'],
 time:['有效学习','设备使用','工作时间','其他时间'],review:['每日复盘','五日周期','周复盘','月复盘','自定义周期'],goals:['长期愿景','阶段目标','里程碑'],archive:['个人成果','人生足迹','作品 Repo'],gpt:['AI 角色']
};
const tabs=['成长总览','周期复盘','目标路线','成长档案'],routes=['growth','review','goals','archive'];
const colors=['#E4EDFF','#E3F3E8','#FFF0D9','#EDE5FA','#FBE6EC','#E3F1F3'];
const cards=['学习中心','工作管理','财务管理','个人成长','人生目标路线图','书影音与剧场','个人成果展厅','旅居计划','GPT 助手'];
const targets=['study','work','finance','growth','goals','culture','archive','travel','gpt'];
const today=()=>new Date().toLocaleDateString('sv-SE');
function initial(demo){
 const records=[];
 function add(page,kind,title,extra={}){records.push({id:crypto.randomUUID(),page,kind,title,date:today(),...extra})}
 if(demo){
  records.push(...sampleCulture());
  ['📖 雅思阅读精读','👩‍🏫 英语教培备课','🏃‍♀️ 运动与放松'].forEach((s,i)=>add('home','任务',s,{done:i===0}));
  ['📚 雅思 7.5','👩‍🏫 建立稳定的远程收入','💰 积累旅居资金'].forEach((s,i)=>add('goals','阶段目标',s,{value:[40,25,27][i]}));
  ['Better Me Studio','英语写作练习','关于人物与命运'].forEach((s,i)=>add('archive','个人成果',s,{date:['2026-12-19','2026-12-10','2026-11-26'][i]}));
  ['学习伙伴','复盘教练','旅居规划师','Repo 编辑'].forEach(s=>add('gpt','AI 角色',s,{url:'https://chatgpt.com/'}));
 }
 return {version:1,cultureSample:demo,records,order:cards.map((_,i)=>i),hidden:[],layout:'2',gpt:'https://chatgpt.com/'};
}
function validURL(value){try{return ['http:','https:'].includes(new URL(value).protocol)}catch{return false}}
function validate(s){
 if(!s||s.version!==1||!Array.isArray(s.records)||!Array.isArray(s.order)||s.order.length!==cards.length||new Set(s.order).size!==cards.length||!s.order.every(i=>Number.isInteger(i)&&i>=0&&i<cards.length)||!Array.isArray(s.hidden)||!s.hidden.every(i=>s.order.includes(i))||!['1','2'].includes(s.layout)||!validURL(s.gpt))throw Error('备份格式不正确');
 const ids=new Set();
 for(const r of s.records){
  if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||!(r.page==='home'?r.kind==='任务':views[r.page]?.includes(r.kind))||typeof r.title!=='string'||!r.title.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(r.date))throw Error('记录格式不正确');
  ids.add(r.id);
  dimensions.forEach(([,max],i)=>{const v=r['dim'+i];if(v!=null&&(!Number.isFinite(v)||v<0||v>max))throw Error('五维分值超出范围')});
  for(const k of ['note','tag','category','status','parent','end','url','image'])if(r[k]!=null&&typeof r[k]!=='string')throw Error('字段格式不正确');
  if(r.url&&!validURL(r.url)||r.image&&!/^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(r.image)||r.value!=null&&(!Number.isFinite(r.value)||r.value<0))throw Error('记录内容不正确');
 }
 return s;
}


const genres=['全部','书籍','电影','纪录片','电视剧','音乐剧','话剧','展览','播客','自定义'];
const icons=['🗃️','📖','🎥','📹','📺','🎵','🎭','🖼️','🎙️','🧩'];
const base='assets/culture/';
const href=(view,id='')=>'#culture/'+view+(id?'/'+encodeURIComponent(id):'');
function imageFor(r){if(r?.image)return r.image;const match=/^example-work-([0-5])$/.exec(r?.id);return match?base+match[1]+'.png':''}
function culturePage({page,rows,space,esc,edit,change,notify,run}){
 const [,view='wall',key='']=location.hash.split('/');let id;try{id=decodeURIComponent(key)}catch{id=''}
 const works=rows.filter(r=>r.kind==='作品'),repos=rows.filter(r=>r.kind==='Repo');
 const workBy=id=>works.find(w=>w.id===id);
 const root=document.createElement('div');root.className='culture-studio';page.append(root);
 const $=s=>root.querySelector(s);
 const labels={wall:'作品收藏',repos:'我的 Repo',report:'文化报告'};
 const active=view==='work'?'wall':view==='edit'?'repos':view;
 const description={wall:'用书籍、电影、剧场与展览，丰富我的精神世界 ✨',repos:'记录阅读、观影与观演的思考，让喜欢的作品留下更深的痕迹 ✍️',report:'用数据回顾这一年的阅读、观影与观演，看看我的精神世界都去了哪里 ✨'};
 const btn=(action,label)=>'<button type="button" data-action="'+action+'">'+label+'</button>';
 function cover(r){const src=imageFor(r);return src?'<img class="jacket" src="'+esc(src)+'" alt="'+esc(r.title)+'封面">':'<span class="jacket blank">'+(icons[genres.indexOf(r?.category)]||'📚')+'</span>'}
 function tags(s){return String(s||'').split(/[，,、]/).filter(Boolean).map(t=>'<span class="pill" translate="no">'+esc(t)+'</span>').join(' ')}
 function card(w){return '<a class="work-card" href="'+href('work',w.id)+'">'+cover(w)+'<strong translate="no">'+esc(w.title)+'</strong><small>'+esc(w.status||w.category||'作品')+'</small>'+(w.value!=null?'<span class="stars">★'.concat('★'.repeat(Math.max(0,Math.min(4,Math.floor(w.value)-1))),' <small>',esc(w.value.toFixed(1)),'</small></span>'):'')+'</a>'}
 function section(content){root.insertAdjacentHTML('beforeend',content)}
 if(view!=='edit')section('<div class="c-hero '+active+'"><h2>🎬 书影音与剧场 · '+(labels[active]||'作品收藏')+'</h2><p>'+description[active]+'</p><nav>'+Object.entries(labels).map(([v,l])=>'<a href="'+href(v)+'" '+(v===active?'aria-current="page"':'')+'>'+l+'</a>').join('')+'</nav></div>');
 function select(name,choices){return '<select aria-label="'+name+'" data-select="'+name+'">'+choices.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('')+'</select>'}
 const findSelect=n=>$('[data-select="'+n+'"]');
 if(view==='wall'){
  let genre='全部';const classify=w=>genres.slice(1,-1).includes(w.category)?w.category:'自定义';
  section('<section class="c-panel"><div class="genre-strip">'+genres.map((g,i)=>'<button data-genre="'+g+'" aria-pressed="'+(!i)+'">'+icons[i]+'<b>'+g+'</b><small>'+(i?works.filter(w=>classify(w)===g).length:works.length)+'</small></button>').join('')+'</div><div class="c-tools"><input type="search" aria-label="搜索作品" placeholder="⌕ 搜索作品、笔记、标签…">'+select('状态',[['','状态：全部'],...['想看','进行中','已完成'].map(v=>[v,v])])+select('评分',[['','评分：全部'],['5','五星'],['4','四星及以上']])+select('标签',[['','标签：全部'],...[...new Set(works.flatMap(w=>(w.tag||'').split(/[，,、]/)).filter(Boolean))].map(v=>[v,v])])+btn('add','＋ 添加作品')+'</div><div class="row"><h3>我的收藏 <small id="matchCount"></small></h3>'+select('排序',[['recent','最近添加'],['rating','评分优先'],['title','作品名称']])+'</div><div class="collection"></div></section>');
  function refresh(){let q=$('[type=search]').value.trim().toLowerCase();let list=works.filter(w=>(genre==='全部'||genre===classify(w))&&(!findSelect('状态').value||w.status===findSelect('状态').value)&&(!findSelect('评分').value||w.value>=Number(findSelect('评分').value))&&(!findSelect('标签').value||(w.tag||'').split(/[，,、]/).includes(findSelect('标签').value))&&[w.title,w.note,w.tag].some(v=>String(v||'').toLowerCase().includes(q)));
   const sort=findSelect('排序').value;list.sort((a,b)=>sort==='rating'?(b.value??-1)-(a.value??-1):sort==='title'?a.title.localeCompare(b.title):b.date.localeCompare(a.date));$('#matchCount').textContent='（'+list.length+'）';$('.collection').innerHTML=list.map(card).join('')||'<small>暂无匹配作品</small>'}
  root.oninput=refresh;root.onchange=refresh;root.querySelectorAll('[data-genre]').forEach(b=>b.onclick=()=>{genre=b.dataset.genre;root.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');b.setAttribute('aria-pressed','true');refresh()});
  $('[data-action=add]').onclick=()=>edit({page:'culture',kind:'作品'});refresh();return;
 }
 if(view==='work'){
  const w=workBy(id);if(!w){section('<a href="#culture">返回作品收藏</a>');return}
  const linked=repos.filter(r=>r.parent===id);
  section('<section class="c-panel"><a href="#culture">← 作品收藏</a><div class="work-info">'+cover(w)+'<div><small>'+esc(w.category)+'</small><h2 translate="no">'+esc(w.title)+'</h2>'+tags(w.tag)+'<p>'+esc([w.status,w.date,w.value!=null?w.value+' 星':''].filter(Boolean).join(' · '))+'</p>'+btn('edit','编辑作品')+'</div></div><p translate="no">'+esc(w.note||'')+'</p>'+(w.visits?'<p>观看记录 · '+esc(w.visits)+'</p>':'')+(w.url?'<a href="'+esc(w.url)+'" target="_blank" rel="noopener">作品链接 ↗</a>':'')+'<div class="row"><h3>我的 Repo（'+linked.length+'）</h3><a class="primary" href="'+href('edit','new')+'?work='+encodeURIComponent(id)+'">＋ 写 Repo</a></div>'+linked.map(r=>'<a class="repo-line" href="'+href('repos',r.id)+'">'+'<span translate="no">'+esc(r.title)+'</span><small>'+esc(r.date)+'</small></a>').join('')+'</section>');
  $('[data-action=edit]').onclick=()=>edit(w);return;
 }
 function article(r){
  const inline=line=>esc(line).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
  return String(r?.note||'').split(/\n+/).filter(Boolean).map(line=>{
   const heading=/^(#{1,3})\s+(.+)/.exec(line);if(heading){const h=heading[1].length+1;return '<h'+h+' translate="no">'+inline(heading[2])+'</h'+h+'>'}
   if(line.startsWith('> '))return '<blockquote translate="no">'+inline(line.slice(2))+'</blockquote>';
   return '<p translate="no">'+inline(line.replace(/^- /,'• '))+'</p>';
  }).join('');
 }
 if(view==='repos'){
  const selected=repos.find(r=>r.id===id)||repos[0];const w=workBy(selected?.parent);
  section('<section class="c-panel"><div class="row"><div class="repo-filters">'+['全部 Repo','已发布','草稿','收藏'].map((s,i)=>'<button data-mode="'+i+'">'+s+' '+[repos.length,repos.filter(r=>r.status==='已完成').length,repos.filter(r=>r.status==='草稿').length,repos.filter(r=>r.starred).length][i]+'</button>').join('')+'</div><a class="primary" href="'+href('edit','new')+'">＋ 新建 Repo</a></div><div class="repo-split"><div class="repo-list"></div><article class="repo-preview">'+(selected?'<div class="row"><a href="'+href('edit',selected.id)+'">编辑</a><div>'+btn('meta','资料')+' '+btn('star',selected.starred?'★ 已收藏':'☆ 收藏')+' <button data-collect="'+esc(selected.id)+'">收录成长档案</button></div></div><h2 translate="no">'+esc(selected.title)+'</h2>'+tags(selected.tag)+(selected.id==='example-repo-0'?'<img class="article-art" src="'+base+'film.png" alt="电影场景">':'')+article(selected)+(w?'<a href="'+href('work',w.id)+'">关联作品 · <span translate="no">'+esc(w.title)+'</span></a>':''):'<small>选择或新建一篇 Repo</small>')+'</article></div></section>');
  function list(mode){const visible=repos.filter(r=>[true,r.status==='已完成',r.status==='草稿',r.starred][mode]);$('.repo-list').innerHTML=visible.map(r=>'<a class="repo-line '+(r===selected?'selected':'')+'" href="'+href('repos',r.id)+'">'+(workBy(r.parent)?cover(workBy(r.parent)):'')+'<span><b translate="no">'+esc(r.title)+'</b><small>'+esc(r.date)+' · '+(r.note||'').length+' 字</small></span></a>').join('')||'<small>暂无记录</small>'}
  root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>list(Number(b.dataset.mode)));list(0);
  if(selected)$('[data-action=meta]').onclick=()=>edit(selected);
  if(selected)$('[data-action=star]').onclick=()=>run(()=>change(s=>s.records.find(r=>r.id===selected.id).starred=!selected.starred));return;
 }
 if(view==='report'){
  const years=[...new Set([today().slice(0,4),...rows.map(r=>r.date.slice(0,4))])].sort().reverse();
  section('<div class="row">'+select('年份',years.map(y=>[y,y+' 年度报告']))+btn('print','导出报告')+'</div><div class="annual"></div>');
  if(space==='demo'&&years.includes('2025'))findSelect('年份').value='2025';
  function yearReport(){const y=findSelect('年份').value,ws=works.filter(w=>w.date.startsWith(y)),rs=repos.filter(r=>r.date.startsWith(y));const counts=genres.slice(1).map(g=>ws.filter(w=>(genres.includes(w.category)?w.category:'自定义')===g).length);
   const palette=['#aaadf4','#ffb9a9','#ffc7be','#c3e1df','#e5c8ee','#f5dca7','#b0d7e6','#eeb0c9','#dcdef0'];let angle=0;const slices=counts.flatMap((v,i)=>{if(!v)return [];const start=angle;angle+=360*v/ws.length;return palette[i]+' '+start+'deg '+angle+'deg'});
   $('.annual').innerHTML='<div class="metric-grid">'+[['📖','阅读','书籍'],['🎬','观影','电影'],['🎭','观演','话剧'],['🎧','收听','播客']].map(([icon,label,g])=>'<div class="c-panel">'+icon+' <small>'+label+'</small><strong>'+ws.filter(w=>g==='话剧'?['话剧','音乐剧','展览'].includes(w.category):g==='电影'?['电影','纪录片','电视剧'].includes(w.category):w.category===g).length+'</strong></div>').join('')+'</div><div class="report-grid"><section class="c-panel"><h3>📊 类型分布（共 '+ws.length+' 项）</h3><div class="chart-key"><div class="donut" style="background:'+(slices.length?'conic-gradient('+slices.join(',')+')':'#eee')+'"></div><div>'+counts.map((v,i)=>v?'<small>'+genres[i+1]+'　'+Math.round(100*v/ws.length)+'%</small>':'').join('')+'</div></div></section><section class="c-panel"><h3>我的五星收藏 ⭐</h3><div class="favorites">'+ws.filter(w=>w.value===5).map(card).join('')+'</div></section></div><div class="report-grid"><section class="c-panel"><h3>今年的关键词</h3>'+tags(ws.map(w=>w.tag).filter(Boolean).join(','))+'</section><section class="c-panel"><h3>✍️ 创作统计</h3>'+rs.length+' 篇 Repo · '+rs.reduce((n,r)=>n+(r.note||'').length,0)+' 字</section></div>'}
  findSelect('年份').onchange=yearReport;$('[data-action=print]').onclick=()=>window.print();yearReport();return;
 }
 if(view==='edit'){
  const existing=repos.find(r=>r.id===id);const parent=existing?.parent||new URLSearchParams(location.hash.split('?')[1]).get('work')||works[0]?.id;
  section('<section class="c-panel"><a href="'+href('repos',existing?.id)+'">← 我的 Repo</a><form class="repo-editor"><div class="row"><h2>'+(existing?'编辑 Repo':'新建 Repo')+'</h2><div><button value="草稿">存草稿</button> <button class="primary" value="已完成">发布</button></div></div><input name="title" aria-label="Repo 标题" required placeholder="Repo 标题" value="'+esc(existing?.title)+'"><input name="tag" aria-label="标签" placeholder="添加标签，以逗号分隔" value="'+esc(existing?.tag)+'"><div class="editor-split"><div><div class="format">'+['H1','H2','H3','B','I','引用','列表'].map((s,i)=>'<button type="button" data-format="'+i+'">'+s+'</button>').join('')+'</div><textarea name="note" aria-label="Repo 正文" placeholder="写下你的思考…">'+esc(existing?.note)+'</textarea><div class="draft-preview" hidden></div>'+btn('preview','预览')+(existing?.id==='example-repo-1'?'<img class="article-art" src="'+base+'lake.png" alt="湖畔暮色">':'')+'</div><div class="c-panel"><h3>关联作品</h3><select name="parent" required>'+works.map(w=>'<option translate="no" value="'+esc(w.id)+'" '+(w.id===parent?'selected':'')+'>'+esc(w.title)+'</option>').join('')+'</select><div id="work-notes"></div></div></div></form></section>');
  const f=$('form'),note=f.elements.note;function notes(){const w=workBy(f.elements.parent.value);$('#work-notes').innerHTML=w?cover(w)+'<h3>我的备注</h3><p translate="no">'+esc(w.note||'暂无作品备注')+'</p>':'请先添加关联作品'}
  notes();f.elements.parent.onchange=notes;
  $('[data-action=preview]').onclick=()=>{const preview=$('.draft-preview');preview.hidden=!preview.hidden;note.hidden=!preview.hidden;preview.innerHTML=article({note:note.value});$('[data-action=preview]').textContent=preview.hidden?'预览':'继续编辑'};root.querySelectorAll('[data-format]').forEach(b=>b.onclick=()=>{const [a,z]=[['# ',''],['## ',''],['### ',''],['**','**'],['*','*'],['> ',''],['- ','']][Number(b.dataset.format)];const start=note.selectionStart,end=note.selectionEnd;note.setRangeText(a+note.value.slice(start,end)+z,start,end,'end');note.focus()});
  f.onsubmit=e=>{e.preventDefault();const status=e.submitter?.value||'草稿';run(()=>{const values=Object.fromEntries(new FormData(f));if(!values.title.trim()||!workBy(values.parent))throw Error('请填写标题并选择关联作品');const r={...existing,...values,page:'culture',kind:'Repo',status,date:existing?.date||today(),id:existing?.id||crypto.randomUUID()};change(s=>{const i=s.records.findIndex(v=>v.id===r.id);if(i<0)s.records.push(r);else s.records[i]=r});location.hash=href('repos',r.id);notify(status==='草稿'?'已存为草稿':'已发布到本地作品库')})};
 }
}







const $=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>[...root.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const page=$('#page'),dialog=$('#dialog'),form=$('#editor');
let space='mine', lang=localStorage.bmPreviewLanguage||'zh',theme=localStorage.bmPreviewTheme||'apple';
let current,filter='',wall=false,storageBlocked=false,storedSnapshot=null,monthOffset=0,dayFilter='',genre='',favorite=false;
const key=()=> 'better-me.preview.v07.'+space;
function load(){storageBlocked=false;try{const raw=localStorage.getItem(key());storedSnapshot=raw;const data=raw?validate(JSON.parse(raw)):initial(space==='demo');if(space==='demo'&&!data.cultureSample){if(!data.records.some(r=>r.page==='culture'))data.records.push(...sampleCulture());data.cultureSample=true}return data}catch{storageBlocked=true;return initial(false)}}
let state=initial(false);
const tr=(zh,en)=>lang==='en'?en:lang==='both'?zh+' · '+en:zh;
const info=id=>modules.find(m=>m[0]===id);
const rows=p=>state.records.filter(r=>r.page===p);
const sum=rs=>rs.reduce((a,r)=>a+(r.value||0),0);
const progress=v=>'<div class="progress"><span style="background:#92B3EF;width:'+Math.min(100,Math.max(0,v||0))+'%"></span></div>';
function notify(msg){$('#notice').textContent=msg;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('#notice').textContent='',3500)}
function save(next){if(space==='mine'){if(!cloudUser||!cloudReady||cloudFailed)throw Error('云端未就绪，请先登录或重新同步');validate(next);state=next;saveRecovery(cloudUser.id,next);enqueueCloud(structuredClone(next));return;}if(storageBlocked)throw Error('本地数据读取失败，请先保留原始备份');if(localStorage.getItem(key())!==storedSnapshot)throw Error('其他窗口已修改数据，请刷新后重试');validate(next);const raw=JSON.stringify(next);localStorage.setItem(key(),raw);storedSnapshot=raw;state=next}
function change(fn){const next=structuredClone(state);fn(next);save(next);render()}
function run(fn){Promise.resolve().then(fn).catch(e=>{notify(e.name==='QuotaExceededError'?'本地存储已满，请缩小图片或导出备份':e.message)})}
function route(){let id=location.hash.slice(1);if(id==='daily-plan')return id;if(id==='time')return 'home';if(id.startsWith('culture/'))return 'culture';return info(id)||routes.includes(id)?id:'home'}
const link=(id,label)=>'<a href="#'+id+'">'+esc(label)+'</a>';
function nav(){
 let html='',opts='';
 modules.forEach(([id,icon,zh,en],i)=>{
  if([0,4,9].includes(i)){let g=({0:['日常工作台','Daily workspace'],4:['我的人生','My life'],9:['工具与设置','Tools & settings']})[i];html+='<h3>'+tr(...g)+'</h3>'}
  if(id==='time')return;const label=icon+' '+tr(zh,en),active=id===(routes.includes(current)?'growth':current);
  html+='<a href="#'+id+'" '+(active?'aria-current="page"':'')+'>'+esc(label)+'</a>';opts+='<option value="'+id+'" '+(active?'selected':'')+'>'+esc(label)+'</option>';
  if(id==='home'){html+='<a href="#daily-plan" '+(current==='daily-plan'?'aria-current="page"':'')+'>🗓️ 每日计划</a>';opts+='<option value="daily-plan" '+(current==='daily-plan'?'selected':'')+'>🗓️ 每日计划</option>'}

 });
 $('#sidebar').innerHTML=html;$('#mobileNav').innerHTML=opts;$('#space').value=space;$('#language').value=lang;$('#gpt').href=state.gpt;document.body.dataset.theme=theme;
}
function actionable(el,to){el.dataset.to=to;el.tabIndex=0;el.setAttribute('role','link')}
function goalList(){return rows('goals').map(r=>'<div class="goal"><div class="row"><span translate="no">'+esc(r.title)+'</span><small>'+(r.value??'—')+(r.value!=null?'%':'')+'</small></div>'+progress(r.value)+'</div>').join('')||'<small>尚未记录目标</small>'}
function tasks(el){
 const rs=state.records.filter(r=>r.date===today()&&(r.page==='home'||['学习安排','学习计划','工作安排','课程日历'].includes(r.kind))),done=rs.filter(r=>r.done).length;
 el.innerHTML='<div class="row"><h3>🗓️ 今日安排</h3><small>'+done+'/'+rs.length+'</small></div>'+rs.map(r=>'<div class="row"><label><input type="checkbox" data-task="'+esc(r.id)+'" '+(r.done?'checked':'')+'><span translate="no" style="'+(r.done?'text-decoration:line-through':'')+'">'+esc(r.title)+'</span></label><button class="linklike" data-edit="'+esc(r.id)+'">编辑</button></div>').join('')+'<form class="add" id="addTask"><input name="title" required placeholder="添加新任务" aria-label="添加新任务"><button aria-label="添加任务">＋</button></form>'+progress(rs.length?100*done/rs.length:0);
}
function dailyStudy(){let mon=new Date();mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
 return Array.from({length:7},(_,i)=>{const d=new Date(mon);d.setDate(d.getDate()+i);return sum(state.records.filter(r=>r.date===d.toLocaleDateString('sv-SE')&&['学习记录','有效学习'].includes(r.kind)))/60})}
const rating=()=>{const n=score(reviews(state.records).at(-1));return n==null?'待评估':n+' 分'};
function home(){
 page.replaceChildren($('#homeTemplate').content.cloneNode(true));let tiles=all('.tile',page),grid=$('.grid',page);
 grid.style.gridTemplateColumns='repeat('+state.layout+',minmax(0,1fr))';
 const study=dailyStudy(),fund=sum(rows('finance').filter(r=>r.kind==='旅居基金')),target=sum(rows('finance').filter(r=>r.kind==='储蓄目标'));
 const stats=[Number(study.reduce((a,b)=>a+b,0).toFixed(1))+' h',rows('work').filter(r=>r.kind==='课程日历'&&r.date.startsWith(today().slice(0,7))).length+' 节','¥'+fund,rating(),rows('goals').length+' 个目标',rows('culture').filter(r=>r.kind==='作品').length+' 部作品',rows('archive').length+' 项',target?Math.round(100*fund/target)+'%':'待设目标',rows('gpt').length+' 位助手'];
 state.order.forEach(i=>{const tile=tiles[i];grid.append(tile);tile.hidden=state.hidden.includes(i);actionable(tile,targets[i]);if(space==='mine'){$('strong',tile).textContent=stats[i];if(i===5)$('small',tile).textContent=rows('culture').filter(r=>r.kind==='Repo').length+' 篇 Repo · 私人文化档案'}});
 $('#count',page).closest('section').remove();const culture=$('.culture',page),travel=$('.travel',page);actionable(culture,'culture');actionable(travel,'travel');
 if(space==='mine'){
  $('small:last-child',travel).textContent='旅居储蓄进度 '+stats[7];$('.progress span',travel).style.width=(target?Math.min(100,100*fund/target):0)+'%';
  const count=all('small',culture).at(-1);if(count)count.textContent=stats[5]+' · '+rows('culture').filter(r=>r.kind==='Repo').length+' 篇 Repo';
  const svg=$('.chart',page);const max=Math.max(1,...study);
  all('rect',svg).forEach((b,i)=>{let h=65*study[i]/max;b.setAttribute('height',h);b.setAttribute('y',96-h);let t=b.nextElementSibling;t.textContent=Number(study[i].toFixed(1));t.setAttribute('y',89-h)});
 }
 travel.insertAdjacentHTML('beforebegin','<section class="card"><h3>🎯 目标进度</h3>'+goalList()+'</section>');
}
function growth(){
 page.replaceChildren($('#growthTemplate').content.cloneNode(true));
 const bar=$('.tabs',page);bar.innerHTML=tabs.map((s,i)=>'<a href="#'+routes[i]+'" class="'+(routes[i]===current?'active':'')+'">'+s+'</a>').join('');
 if(current!=='growth'){while(bar.nextElementSibling)bar.nextElementSibling.remove();recordsPage(current);enhanceModule(current);return}
 all('.tile',page).forEach((el,i)=>{actionable(el,['review','goals','archive','archive'][i]);if(space==='mine')$('strong',el).textContent=[rating(),rows('goals').length+' 项',rows('archive').filter(r=>r.kind==='个人成果').length+' 项',rows('archive').filter(r=>r.kind==='人生足迹').length+' 条'][i]});
 const sections=all('.card',page);
 if(space==='mine')plotGrowth(sections,state.records);
 if(space==='mine')sections[3].innerHTML='<h3>🎯 正在靠近的目标</h3>'+goalList()+link('goals','查看全部目标 →');else actionable($('.linklike',sections[3]),'goals');
 if(space==='mine')sections[4].innerHTML='<h3>✨ 最近的成长印记</h3>'+rows('archive').slice(-3).reverse().map(record).join('')+link('archive','查看成长档案 →');
 else actionable($('.linklike',sections[4]),'archive');
 
}
function timeBars(rs){if(!rs.length)return '<small>添加时长记录后显示</small>';let grouped={};for(const r of rs)grouped[r.kind]=(grouped[r.kind]||0)+(r.value||0);return Object.entries(grouped).map(([k,v])=>'<div>'+esc(k)+' · '+v+' min'+progress(100*v/(sum(rs)||1))+'</div>').join('')}
function record(r){
 const parent=state.records.find(p=>p.id===r.parent);
 return '<article class="record" id="r-'+esc(r.id)+'"><header><div><strong translate="no">'+esc(r.title)+'</strong><br><small>'+esc([r.page==='review'&&r.end?r.date+' 至 '+r.end:r.date,r.kind,r.category,r.status].filter(Boolean).join(' · '))+''+'</small></div><button data-edit="'+esc(r.id)+'">编辑</button></header>'+(parent?'<small>'+(r.page==='archive'?'来源 Repo':'所属作品')+' · <span translate="no">'+esc(parent.title)+'</span>'+'</small>':'')+(r.value!=null?'<div>'+(unit(r.page,r.kind)==='min'?fmtDuration(r.value):r.value+' '+esc(unit(r.page,r.kind)))+'</div>':'')+(r.note||r.page==='archive'&&parent?.note?'<p translate="no">'+esc(r.note||parent.note)+'</p>':'')+(r.visits?'<small>观看记录 · '+esc(r.visits)+'</small>':'')+(r.image?'<img alt="记录配图" src="'+esc(r.image)+'">':'')+(r.url?'<a target="_blank" rel="noopener" href="'+esc(r.url)+'">打开链接 ↗</a>':'')+(r.kind==='作品'?'<button data-repo="'+esc(r.id)+'">写 Repo</button>':'')+(r.kind==='Repo'?'<button data-collect="'+esc(r.id)+'">收录至成长档案</button>':'')+'</article>';
}
function unit(p,k){if(p==='finance'||['工作收入','旅行预算'].includes(k))return '元';if(p==='goals'||k==='能力进度')return '%';if(p==='time'||['学习记录','工作记录','工作时长','睡眠','运动','健身记录','阅读记录'].includes(k))return 'min';if(k==='作品')return '星';return ''}
function heading(id){let m=info(id);if(!m)return '';return '<section class="hero" style="background:'+colors[({study:0,work:1,finance:2,life:4,culture:3,travel:1,ideas:2,gpt:3,time:5,data:0,custom:4})[id]]+'"><small>'+esc(m[3].toUpperCase())+'</small><h2>'+m[1]+' '+esc(m[2])+'</h2></section>'}
function recordsPage(id){
 const hasPlanner=id==='study'||id==='work';
 const rs=rows(id).filter(r=>!hasPlanner||!plannedKinds.includes(r.kind));
 const types=visibleTypes(id).filter(kind=>!hasPlanner||!plannedKinds.includes(kind));
 if(!routes.includes(id))page.insertAdjacentHTML('beforeend',heading(id));
 if(id==='culture'){const art=$('.culture',$('#homeTemplate').content).cloneNode(true);$('small:last-child',art)?.remove();page.append(art)}
 let extra='';
 if(false&&id==='life')extra='<section class="card"><h3>本周习惯</h3><p>'+rs.filter(r=>r.kind==='习惯'&&r.date<=today()&&new Date(today())-new Date(r.date)<7*86400000).length+' 次记录</p></section>';
 if(false&&id==='finance')extra='<section class="card"><h3>本月收支</h3><div>收入 ¥'+sum(rs.filter(r=>r.kind==='收入'&&r.date.startsWith(today().slice(0,7))).concat(rows('work').filter(r=>r.kind==='工作收入'&&r.status!=='待结算'&&r.date.startsWith(today().slice(0,7)))))+'　支出 ¥'+sum(rs.filter(r=>r.kind==='支出'&&r.date.startsWith(today().slice(0,7))))+'</div></section>';
 if(id==='travel')extra='<section class="card"><h3>✈️ 2027 旅居基金</h3><strong>¥'+sum(rows('finance').filter(r=>r.kind==='旅居基金'))+'</strong>'+link('finance','管理储蓄 →')+'</section>';
 if(id==='time')extra='<section class="card"><h3>时长分布</h3>'+timeBars(id==='time'?rs:rs.filter(r=>r.kind==='学习记录').concat(rows('time').filter(r=>r.kind==='有效学习')))+'</section>';
 if(id==='gpt'||id==='review')extra='<section class="card"><div class="toolbar"><button id="prompt">复制数据分析提示词</button><a href="'+esc(state.gpt)+'" target="_blank" rel="noopener">打开 ChatGPT ↗</a></div></section>';
 if(id==='culture'){
 const books=rs.filter(r=>r.kind==='作品'),year=today().slice(0,4),yearRows=rs.filter(r=>r.date.startsWith(year));extra+='<section class="card"><h3>'+year+' 年度文化报告</h3><p>'+yearRows.filter(r=>r.kind==='作品').length+' 部作品 · '+yearRows.filter(r=>r.kind==='Repo').length+' 篇 Repo</p><div class="toolbar"><select id="genre" aria-label="作品类别"><option value="">全部类别</option>'+[...new Set(books.map(r=>r.category).filter(Boolean))].map(g=>'<option '+(g===genre?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select><button id="favorite" aria-pressed="'+favorite+'">'+(favorite?'显示全部':'⭐ 五星收藏')+'</button></div></section>';
 }
 if(dayFilter&&id==='work')extra+='<button id="clearDay">'+dayFilter+' · 显示全部日期</button>';
 const list=rs.filter(r=>!(id==='life'&&r.kind==='饮食')).filter(r=>(!filter||r.kind===filter||filter==='工作记录'&&['备课记录','工作时长'].includes(r.kind)||filter==='工作安排'&&r.kind==='课程日历'||filter==='学习安排'&&r.kind==='学习计划')&&(!dayFilter||id!=='work'||r.date===dayFilter)&&(id!=='culture'||(!genre||r.category===genre)&&(!favorite||r.kind==='作品'&&r.value===5))).sort((a,b)=>b.date.localeCompare(a.date));
 page.insertAdjacentHTML('beforeend',extra+'<section class="card"><div class="row"><h3>'+esc(tabs[routes.indexOf(id)]||info(id)?.[2]||'记录')+'</h3><button id="newRecord">＋ 添加</button></div><div class="chips">'+['',...types].map(t=>'<button data-filter="'+esc(t)+'" aria-pressed="'+(t===filter)+'">'+esc(t||'全部')+'</button>').join('')+'</div>'+(['culture','archive'].includes(id)?'<button id="wall">'+(wall?'切换时间线':'切换收藏墙')+'</button>':'')+'<div class="'+(wall&&['culture','archive'].includes(id)?'wall':'stack')+'">'+(list.map(record).join('')||'<p class="empty">还没有'+esc(filter||'记录')+'，可用右上角「＋ 添加」开始。</p>')+'</div></section>');
 if(id==='time')page.insertAdjacentHTML('beforeend','<small>ActivityWatch 自动记录 · 尚未连接</small>');
}
function settings(){
 page.innerHTML=heading('custom')+'<section class="card"><h3>外观与布局</h3><label>主题<select id="theme"><option value="apple">Apple 极简</option><option value="cream">奶油暖色</option><option value="ocean">清透海洋</option></select></label><label>首页卡片列数<select id="layout"><option>2</option><option>1</option></select></label><label>GPT 快捷入口<input type="url" id="gptUrl" value="'+esc(state.gpt)+'"></label><button id="saveGPT">保存 GPT 链接</button></section><section class="card"><h3>首页数据卡片</h3>'+state.order.map((i,pos)=>'<div class="row"><label><input type="checkbox" data-visible="'+i+'" '+(!state.hidden.includes(i)?'checked':'')+'>'+cards[i]+'</label><div><button data-move="'+i+'" data-dir="-1" '+(!pos?'disabled':'')+' aria-label="上移">↑</button> <button data-move="'+i+'" data-dir="1" '+(pos===8?'disabled':'')+' aria-label="下移">↓</button></div></div>').join('')+'</section>';
 $('#theme').value=theme;$('#layout').value=state.layout;
}
function dataPage(){page.innerHTML=heading('data')+'<section class="card"><h3>本地数据</h3><p>'+state.records.length+' 条记录 · '+(space==='demo'?'演示空间':'我的空间')+'</p><div class="toolbar"><button data-export="json">完整 JSON 备份</button><button data-export="csv">导出 CSV</button><button data-export="md">导出 Markdown</button></div><label>导入 Excel、PDF、JSON、CSV 或 Markdown<input id="importFile" type="file" accept=".xls,.xlsx,.pdf,.json,.csv,.md,.markdown"></label><small>JSON 恢复会替换当前空间；CSV 按记录 ID 合并。Markdown 打开为待整理笔记，保存后可在灵感收纳箱查看。</small></section><section class="card"><h3>外部连接</h3><p>Obsidian、ChatGPT 数据同步、Codex、日历、ActivityWatch · 尚未连接</p><small>Excel 按工作表、PDF 按文字页存入灵感收纳箱。扫描件需先 OCR。</small></section>'}
function render(){
 current=route();document.body.classList.toggle('cultural',current==='culture');nav();page.replaceChildren();
 if(current==='daily-plan'){page.append(planFrame(false));}else if(current==='home'){home();enhanceHome();}else if(routes.includes(current))growth();else if(current==='custom')settings();else if(current==='data')dataPage();else if(current==='culture')culturePage({page,rows:rows('culture'),space,esc,edit,change,notify,run});else {recordsPage(current);enhanceModule(current);}
 page.insertAdjacentHTML('beforeend','<div class="stamp">Better Me Studio V3.1 · '+(space==='demo'?'演示空间 · 示例数据':'我的空间 · 云端同步')+'</div>');
 if(storageBlocked)page.insertAdjacentHTML('afterbegin','<p role="alert">本地数据无法读取，已暂停写入以保留数据。</p>');
 document.documentElement.lang=lang==='en'?'en':'zh-CN';enhance30();if(current==='home'){
 page.querySelector('.decorbanner30')?.remove();
 const intro=page.querySelector('.intro'),overview=[...page.querySelectorAll('section.card')].find(x=>x.querySelector('h3')?.textContent==='今日概览');
 if(intro)page.prepend(intro);
 if(overview)overview.append(planFrame(false,"home"));
 }locale.update(document.body);search();addRecordFilters();
 if(['study','work'].includes(current)){for(const el of page.querySelectorAll('.record')){const r=state.records.find(x=>'r-'+x.id===el.id);if(!r||!['学习记录','学习安排','学习计划','工作记录','工作安排','课程日历','备课记录','工作时长'].includes(r.kind))continue;const b=document.createElement('button');b.textContent='删除';b.onclick=()=>{if(confirm('删除此事项？'))change(n=>n.records=n.records.filter(x=>x.id!==r.id))};el.querySelector('header')?.append(b);if(Number.isFinite(r.a)&&Number.isFinite(r.b)){const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');const t=document.createElement('small');t.textContent=fmt(r.a)+'–'+fmt(r.b);el.append(t)}}}
}
function field(name,label,value='',type='text',attrs=''){return '<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>'}
function options(name,label,choices,val){return '<label>'+label+'<select name="'+name+'">'+choices.map(c=>{let [v,t]=Array.isArray(c)?c:[c,c];return '<option value="'+esc(v)+'" '+(v===val?'selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select></label>'}
function categoryEditor(sel,mode,values,commit){sel.parentElement.querySelector('.inline-category-editor')?.remove();const wrap=document.createElement('div');wrap.className='inline-category-editor';wrap.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:6px 0';const input=document.createElement(mode==='new'?'input':'textarea');input.placeholder=mode==='new'?'输入新分类名称':'每行一个分类';input.value=mode==='new'?'':values.join('\n');input.style.flex='1 1 100%';const ok=document.createElement('button'),cancel=document.createElement('button'),msg=document.createElement('small');ok.type=cancel.type='button';ok.textContent='保存分类';cancel.textContent='取消';ok.onclick=()=>{try{const a=mode==='new'?[...new Set([...values,input.value.trim()].filter(Boolean))]:[...new Set(input.value.split('\n').map(x=>x.trim()).filter(Boolean))];if(mode==='new'&&!input.value.trim())throw Error('请输入分类名称');commit(a,mode==='new'?input.value.trim():null);wrap.remove()}catch(e){msg.textContent=e.message}};cancel.onclick=()=>wrap.remove();wrap.append(input,ok,cancel,msg);sel.after(wrap);input.focus()}
function edit(r){
 const id=r.page,types=visibleTypes(id,r.kind);
 form.innerHTML='<h3>'+esc(r.id?'编辑记录':'添加记录')+'</h3>'+options('kind','分类',types,r.kind)+field('title','名称',r.title,'text','required maxlength="240"')+field('date',id==='review'?'周期开始':'日期',r.date||today(),'date','required')+'<div class="stack" id="specific"></div>'+'<label>备注<textarea name="note">'+esc(r.note)+'</textarea></label>'+field('url','链接',r.url,'url')+'<label>图片<input name="photo" type="file" accept="image/png,image/jpeg,image/webp"></label><div class="toolbar"><button type="submit">保存</button><button type="button" id="cancel">取消</button>'+(r.id?'<button type="button" id="remove">删除</button>':'')+'</div>';
 function specifics(){
  const k=form.elements.kind.value,u=unit(id,k);
  let content=u?field('value',u,r.value,'number','min="0" step="any" '+(u==='%'?'max="100"':u==='星'?'max="5"':'')):'';
  if(k==='作品')content+=field('visits','观看日期（多次用逗号分隔）',r.visits)+field('category','作品类别',r.category,'text','list="genres"')+'<datalist id="genres">'+['书籍','电影','纪录片','电视剧','音乐剧','话剧','展览','播客'].map(s=>'<option>'+s+'</option>').join('')+'</datalist>'+options('status','观看状态',['想看','进行中','已完成'],r.status);
  if(k==='Repo')content+=options('parent','所属作品',[['','选择作品'],...rows('culture').filter(p=>p.kind==='作品').map(p=>[p.id,p.title])],r.parent)+options('status','创作状态',['草稿','已完成'],r.status);
  if(['学习安排','工作安排','学习计划','课程日历'].includes(k))content+=field('status','时间或备注',r.status); if(k==='工作收入')content+=options('status','结算状态',['已到账','待结算'],r.status||'已到账'); if(['study','work','life'].includes(id))content+=options('category','小分类',['',...new Set([...cats31(id),...(r.category?[r.category]:[])])],r.category||''); if(id==='finance'&&['收入','支出','账户','转账'].includes(k))content+=field('category','账户 / 分类',r.category); if(id==='review'){content+=field('end','周期结束',r.end||r.date||today(),'date');dimensions.forEach(([name,max],i)=>{content+=field('dim'+i,name+'（满分 '+max+'，未知留空）',r['dim'+i],'number','min="0" max="'+max+'"')})}
  if(plannerKind(k)){const clock=v=>Number.isFinite(v)?String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0'):'';content+=options('planDone','完成状态',[['false','待完成'],['true','已完成']],String(r.id&&r.kind===k?((completedKinds.includes(k)&&!r.planDoneExplicit?true:r.done===true)):completedKinds.includes(k)))+field('planBegin','开始时间（选填）',clock(r.a),'time')+field('planFinish','结束时间（选填）',clock(r.b),'time');}$('#specific').innerHTML=content;
  if(['study','work','life'].includes(id)){const sel=form.elements.category;const add=()=>{sel.add(new Option('＋ 新建分类','__new_category__'));sel.add(new Option('⚙ 管理分类','__manage_category__'));sel.dataset.previous=sel.value};add();sel.onchange=()=>{const v=sel.value,old=sel.dataset.previous||'';if(!v.startsWith('__')){sel.dataset.previous=v;return}sel.value=old;categoryEditor(sel,v==='__new_category__'?'new':'manage',cats31(id),(a,n)=>{const next=structuredClone(state);next.categories31={...next.categories31,[id]:a};save(next);const chosen=n||old;sel.replaceChildren(...['',...new Set([...a,chosen].filter(Boolean))].map(c=>new Option(c,c)));sel.value=chosen;add()})}}
  if(u==='min') durationFields($('#specific'),r.value);
 }
 function applyPeriod() {
  const range=periodDates(form.elements.kind.value,form.elements.date.value);
  form.elements.end.readOnly=!!range;
  if(range){form.elements.date.value=range[0];form.elements.end.value=range[1]}
 }
 specifics();
 form.elements.date.onchange=id==='review'?applyPeriod:null;
 if(id==='review'){
  if(!r.id)applyPeriod();
  form.elements.kind.onchange=applyPeriod;
 }else form.elements.kind.onchange=specifics;
 $('#cancel').onclick=()=>dialog.close();
 if(r.id)$('#remove').onclick=()=>{if(confirm(locale.message('删除这条记录？')))run(()=>{if(state.records.some(p=>p.parent===r.id))throw Error('请先调整关联记录');change(s=>{s.trash=[...(s.trash||[]),{record:structuredClone(r),deletedAt:new Date().toISOString()}];s.records=s.records.filter(p=>p.id!==r.id)});dialog.close()})};
 form.onsubmit=e=>{e.preventDefault();run(async()=>{
  const d=Object.fromEntries(new FormData(form)),{photo,...values}=d;
  if((values.planBegin||values.planFinish)&&(!values.planBegin||!values.planFinish||values.planBegin>=values.planFinish))throw Error('请填写有效起止时间，或两项均留空');if(!values.title.trim())throw Error('请输入名称');if(values.url&&!validURL(values.url))throw Error('请输入 HTTP 或 HTTPS 链接');
  if(values.visits&&!values.visits.split(/[,，]/).every(v=>/^\d{4}-\d{2}-\d{2}$/.test(v.trim())))throw Error('观看日期请使用 YYYY-MM-DD');if(values.kind==='Repo'&&!values.parent)throw Error('请选择所属作品');if(values.end&&values.end<values.date)throw Error('周期结束日期应晚于或等于开始日期');
  const entry={...r,...values,...(r.tag?{tag:r.tag}:{}),...(r.focusCount!=null?{focusCount:r.focusCount}:{}),...(id==='archive'&&r.parent?{parent:r.parent}:{}),id:r.id||crypto.randomUUID(),page:id,title:values.title.trim(),done:values.planDone!==undefined?values.planDone==='true':(r.id&&r.kind===values.kind?(r.done??completedKinds.includes(values.kind)):completedKinds.includes(values.kind)),...(plannerKind(values.kind)?{a:values.planBegin&&values.planFinish?Number(values.planBegin.slice(0,2))*60+Number(values.planBegin.slice(3)):null,b:values.planBegin&&values.planFinish?Number(values.planFinish.slice(0,2))*60+Number(values.planFinish.slice(3)):null,unscheduled:false}: {})};delete entry.planDone;delete entry.planBegin;delete entry.planFinish;if(values.planDone!==undefined)entry.planDoneExplicit=true;delete entry.planDone;delete entry.planBegin;delete entry.planFinish;delete entry.hours;delete entry.minutes; if(values.value!==undefined&&values.value!=='')entry.value=Number(values.value);else delete entry.value;
  dimensions.forEach((_,i)=>{let k='dim'+i;if(values[k])entry[k]=Number(values[k]);else delete entry[k]});
  if(r.image)entry.image=r.image;
  if(photo.size){if(photo.size>1500000||!['image/png','image/webp','image/jpeg'].includes(photo.type))throw Error('请选择 1.5 MB 以内的 PNG、WebP 或 JPEG');entry.image=await new Promise((ok,fail)=>{let fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=()=>fail(Error('读取图片失败'));fr.readAsDataURL(photo)})}
  change(s=>{const i=s.records.findIndex(p=>p.id===entry.id);if(i<0)s.records.push(entry);else s.records[i]=entry});dialog.close();notify(space==='mine'?'已提交，等待云端确认':'已保存');
 })};
 dialog.showModal();form.elements.title.focus();
}
const csvFields=['id','page','kind','title','date','value','note','tag','category','status','parent','url','end','done','visits',...dimensions.map((_,i)=>'dim'+i)];
function exportFile(fmt){
 const q=s=>'"'+String(s??'').replaceAll('"','""')+'"';
 let data=fmt==='json'?JSON.stringify(state,null,2):fmt==='csv'?'\uFEFF'+[csvFields,...state.records.map(r=>csvFields.map(k=>r[k]))].map(row=>row.map(q).join(',')).join('\r\n'):state.records.map(r=>'## '+r.title+'\n\n'+r.date+' · '+r.kind+'\n\n'+(r.note||'')).join('\n\n');
 let url=URL.createObjectURL(new Blob([data],{type:fmt==='json'?'application/json':'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='Better-Me-'+space+'-'+today()+'.'+fmt;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function csvRows(text){const out=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted}else if(!quoted&&c===','){row.push(cell);cell=''}else if(!quoted&&c==='\n'){row.push(cell.replace(/\r$/,''));out.push(row);row=[];cell=''}else cell+=c}
 if(quoted)throw Error('CSV 引号不完整');if(cell||row.length){row.push(cell.replace(/\r$/,''));out.push(row)}return out;
}
function importQuestion(n){return tr('将 '+n+' 条记录导入当前空间的灵感收纳箱？','Import '+n+' records into Ideas in the current space?')}
async function importFile(file){
 if(!file)return;
 if(/\.(xlsx?|pdf)$/i.test(file.name)){
  const sourceSpace=space;
  throw Error('独立预览暂不支持 Excel/PDF 导入；完整版保留此功能');
  const records=await documentRecords(file,today());
  if(space!==sourceSpace)throw Error('数据空间已切换，请重新选择文件');
  const known=new Set(state.records.map(r=>r.id)),fresh=records.filter(r=>!known.has(r.id));
  if(!fresh.length){notify('文件已导入');return}
  if(confirm(importQuestion(fresh.length))){change(s=>s.records.push(...fresh));notify('导入完成')}
  return;
 }
 const text=(await file.text()).replace(/^\uFEFF/,'');let next;
 if(/\.(md|markdown)$/i.test(file.name)){
  if(!text.trim())throw Error('Markdown 文件为空');
  if(text.includes('\0'))throw Error('请选择 UTF-8 Markdown 文本');
  const title=text.match(/^#\s+(.+?)\s*$/m)?.[1]||file.name.replace(/\.[^.]+$/,'');
  edit({page:'ideas',kind:'待整理',title:title.slice(0,240),note:text});
  return;
 }
 if(file.name.toLowerCase().endsWith('.json'))next=validate(JSON.parse(text));
 else{const [header,...records]=csvRows(text);if(!header||!['id','page','kind','title','date'].every(k=>header.includes(k)))throw Error('CSV 缺少必需列');
  next=structuredClone(state);for(const cells of records){if(cells.length!==header.length)throw Error('CSV 列数不一致');let r={};header.forEach((k,i)=>{if(csvFields.includes(k)&&cells[i]!=='')r[k]=k==='value'||k.startsWith('dim')?Number(cells[i]):k==='done'?cells[i]==='true':cells[i]});const i=next.records.findIndex(p=>p.id===r.id);if(i>=0)next.records[i]={...next.records[i],...r};else next.records.push(r)}validate(next)}
 if(confirm(tr('导入后当前空间共有 '+next.records.length+' 条记录。继续？','The current space will contain '+next.records.length+' records. Continue?'))){save(next);render();notify('导入完成')}
}
function search(){let q=$('#query').value.trim().toLowerCase(),box=$('#results');box.hidden=!q;if(!q)return;
 let matches=state.records.filter(r=>[r.title,r.kind,locale.message(r.kind),r.note,r.tag,r.category,r.date].some(v=>String(v||'').toLowerCase().includes(q)));box.innerHTML=modules.filter(m=>m.join(' ').toLowerCase().includes(q)).map(m=>link(m[0],m[1]+' '+m[2])).join('')+matches.map(r=>'<a href="#'+r.page+'" data-find="'+esc(r.id)+'">'+'<span translate="no">'+esc(r.title)+'</span> · '+esc(r.kind)+'</a>').join('')||'<small>没有匹配记录</small>'}
$('#query').oninput=search;$('#results').onclick=e=>{if(!e.target.closest('a'))return;$('#query').value='';search();const r=state.records.find(r=>r.id===e.target.dataset.find);if(r){e.preventDefault();if(r.page==='culture'){location.hash='culture/'+(r.kind==='作品'?'work/':'repos/')+encodeURIComponent(r.id);return}location.hash=r.page;filter='';edit(r)}};
$('#mobileNav').onchange=e=>e.target.value==='daily-plan'?location.assign('#daily-plan'):location.hash=e.target.value;
$('#space').onchange=()=>openMine();
$('#language').onchange=e=>{lang=e.target.value;localStorage.bmPreviewLanguage=lang;render()};
window.onhashchange=()=>{filter='';dayFilter='';genre='';favorite=false;monthOffset=0;wall=false;render();window.scrollTo(0,0)};
page.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&e.target.dataset.to){e.preventDefault();location.hash=e.target.dataset.to}};
page.onsubmit=e=>{if(e.target.id==='addTask'){e.preventDefault();let title=e.target.elements.title.value.trim();if(title)run(()=>change(s=>s.records.push({id:crypto.randomUUID(),page:'home',kind:'任务',title,date:today(),done:false})))}};
page.onchange=e=>run(async()=>{const el=e.target,d=el.dataset;
 if(d.task)change(s=>s.records.find(r=>r.id===d.task).done=el.checked);
 if('visible'in d)change(s=>{const i=Number(d.visible);s.hidden=el.checked?s.hidden.filter(x=>x!==i):[...s.hidden,i]});
 if(el.id==='genre'){genre=el.value;render()}
 if(el.id==='theme'){theme=el.value;localStorage.bmPreviewTheme=theme;render()}
 if(el.id==='layout')change(s=>s.layout=el.value);
 if(el.id==='importFile'){try{await importFile(el.files[0])}finally{el.value=''}}
});
page.onclick=e=>run(async()=>{const el=e.target.closest('button,[data-to]');if(!el)return;const d=el.dataset;
 if(d.quick){const [p,k]=d.quick.split('|');edit({page:p,kind:k,date:today()});return} if(el.id==='studyReport'){openReport();return} if(d.to){location.hash=d.to;return}if(d.edit)edit(state.records.find(r=>r.id===d.edit));
 if('filter'in d){filter=d.filter;render()}if(el.id==='wall'){wall=!wall;render()}
 if(el.id==='favorite'){favorite=!favorite;render()}
 if('month'in d){monthOffset+=Number(d.month);dayFilter='';render()}
 if(d.day){dayFilter=d.day;filter='课程日历';render()}if(el.id==='clearDay'){dayFilter='';render()}
 if(el.id==='newRecord')edit({page:current,kind:filter||views[current][0],date:dayFilter||today()});
 if(d.repo)edit({page:'culture',kind:'Repo',parent:d.repo});
 if(d.collect){let r=state.records.find(r=>r.id===d.collect);if(rows('archive').some(p=>p.parent===r.id))throw Error('已收录');change(s=>s.records.push({page:'archive',id:crypto.randomUUID(),kind:'作品 Repo',parent:r.id,title:r.title,date:r.date}));notify('已收录至成长档案')}
 if(el.id==='prompt'){await navigator.clipboard.writeText(tr('请基于以下'+(space==='demo'?'演示':'个人')+'数据复盘，仅引用已有记录，并列出缺失数据。','Review the following '+(space==='demo'?'sample':'personal')+' data. Cite only existing records and identify missing information.')+'\n'+JSON.stringify(state.records.map(({image,...r})=>r)));notify('提示词已复制')}
 if(el.id==='saveGPT'){let url=$('#gptUrl').value.trim();if(!validURL(url))throw Error('请输入有效的 HTTP 或 HTTPS 地址');change(s=>s.gpt=url);notify('已保存')}
 if('move'in d)change(s=>{let i=s.order.indexOf(+d.move),j=i+(+d.dir);[s.order[i],s.order[j]]=[s.order[j],s.order[i]]});
 if(d.export)exportFile(d.export);
});
const dictionary=new Map([...modules.map(m=>[m[2],m[3]]),...Object.entries({'成长总览':'Overview','周期复盘':'Reflections','目标路线':'Goals','成长档案':'Archive','把想要的生活，一点一点变成现实。':'Build the life you want, little by little.','不必急着成为谁，享受正在成为自己的过程。':'Enjoy the person you are becoming.','本周学习':'Learning this week','本月课程':'Classes this month','当前储蓄':'Savings','个人成长':'Personal growth','周期成长评分':'Growth score','查看我的记录':'View records','人生目标路线图':'Life goals','个人成果展厅':'Achievements','旅居基金进度':'Travel fund progress','🗓️ 今日安排':'🗓️ Today','📈 本周学习趋势':'📈 Weekly learning','🎯 目标进度':'🎯 Goal progress','🎞️ 我的精神世界':'🎞️ My cultural world','世界那么大，我想去看看。':'A world waiting to be explored.','编辑':'Edit','全部':'All','＋ 添加':'＋ Add','时长分布':'Time distribution','外部连接':'Integrations','本地数据':'Local data','外观与布局':'Appearance & layout','首页数据卡片':'Home cards'})]);
const locale=localizer(dictionary,()=>lang);

const cloudDB=window.supabase?.createClient('https://wiootirwkxzklxyalwet.supabase.co','sb_publishable_68u9_lQ_hTPg4b_qM3oScg_nPty_4uV');
let cloudUser=null,cloudReady=false,cloudFailed=false,cloudVersion=null,cloudQueue=Promise.resolve(),pending=0;
const cloudBar=document.createElement('div');cloudBar.style.cssText='position:sticky;top:0;z-index:30;background:#fff;padding:8px 14px;border-bottom:1px solid #ddd;display:flex;gap:10px;align-items:center;flex-wrap:wrap';
cloudBar.innerHTML='<span id="cloudStatus" role="status">个人空间 · 未登录</span><button id="cloudLogin">登录 / 我的空间</button><button id="cloudRefresh">重新同步</button><button id="cloudBackup">备份当前数据</button><button id="cloudLogout">退出登录</button>';
document.body.prepend(cloudBar);
const cloudStatus=t=>{ $('#cloudStatus').textContent=t;const w=$('#syncWarning23');if(w){w.textContent=/失败|请先备份/.test(t)?t:'';w.hidden=!w.textContent} };
function enqueueCloud(snapshot){const uid=cloudUser.id;pending++;cloudStatus('正在保存云端…');cloudQueue=cloudQueue.then(async()=>{try{if(cloudFailed)return;const updated_at=new Date().toISOString();let result;if(cloudVersion===null){result=await cloudDB.from('better_me_studio_data').insert({user_id:uid,data:snapshot,updated_at}).select('updated_at').single()}else{result=await cloudDB.from('better_me_studio_data').update({data:snapshot,updated_at}).eq('user_id',uid).eq('updated_at',cloudVersion).select('updated_at').maybeSingle()}if(result.error||!result.data)throw Error(result.error?.message||'另一设备已修改数据');cloudVersion=result.data.updated_at;rememberSnapshot(uid,snapshot,cloudVersion); }catch(e){cloudFailed=true;cloudStatus('云端保存失败：'+e.message+'。请先备份当前数据，再重新同步。');}finally{pending--;if(!cloudFailed&&!pending)cloudStatus('已保存到云端 · '+new Date().toLocaleTimeString()+' · '+cloudUser.email)}})}
async function openMine(interactive=true){try{if(!cloudDB)throw Error('无法加载云端服务');await cloudQueue;if(cloudFailed&&!confirm('重新同步会替换未上传的数据。已备份并继续？')){render();return}let {data:{session}}=await cloudDB.auth.getSession();if(!session){if(!interactive){cloudStatus('个人空间 · 请在设置中登录');return}const email=prompt('请输入登录邮箱');if(!email){render();return}const password=await askPassword();if(!password){render();return}const r=await cloudDB.auth.signInWithPassword({email,password});if(r.error)throw r.error;session=r.data.session}cloudUser=session.user;cloudReady=false;cloudStatus('正在读取云端…');const r=await cloudDB.from('better_me_studio_data').select('data,updated_at').eq('user_id',cloudUser.id).maybeSingle();if(r.error)throw r.error;const next=r.data?validate(r.data.data):initial(false);cloudVersion=r.data?.updated_at??null;if(r.data)rememberSnapshot(cloudUser.id,next,cloudVersion);cloudFailed=false;pending=0;cloudReady=true;space='mine';state=next;storageBlocked=false;filter='';render();cloudStatus('云端已连接 · '+cloudUser.email)}catch(e){cloudReady=false;cloudStatus('连接失败：'+e.message);render()}}
$('#cloudLogin').onclick=openMine;$('#cloudRefresh').onclick=openMine;$('#cloudBackup').onclick=()=>exportFile('json');$('#cloudLogout').onclick=async()=>{await cloudQueue;if(cloudFailed){cloudStatus('请先备份未同步的数据');return}if(cloudDB)await cloudDB.auth.signOut();cloudUser=null;cloudReady=false;space='mine';state=initial(false);render();cloudStatus('个人空间 · 已退出')};window.addEventListener('beforeunload',e=>{if(pending||cloudFailed){e.preventDefault();e.returnValue=''}});

function askPassword(){return new Promise(resolve=>{const d=document.createElement('dialog');d.innerHTML='<form method="dialog"><label>登录密码<input type="password" autocomplete="current-password" required></label><button value="ok">登录</button><button value="cancel" formnovalidate>取消</button></form>';document.body.append(d);d.onclose=()=>{const v=d.returnValue==='ok'?d.querySelector('input').value:null;d.remove();resolve(v)};d.showModal()})}


function visibleTypes(id,old){const groups={study:['学习记录','学习安排','学习报告'],work:['工作记录','工作安排','工作收入']};let a=[...(groups[id]||views[id]||['任务'])];if(id==='life')a=a.filter(x=>x!=='饮食');if(old&&!a.includes(old))a.push(old);return a}
function quick(p,k){return '<button data-quick="'+p+'|'+k+'">＋ '+k+'</button>'}
function periodRows(p,k){return rows(p).filter(r=>k.includes(r.kind)&&r.date.startsWith(today().slice(0,7)))}
function moneyRows(){return rows('finance').filter(r=>r.kind==='收入').concat(rows('work').filter(r=>r.kind==='工作收入'&&r.status!=='待结算'))}
function enhanceHome(){const d=today(),rs=state.records.filter(r=>r.date===d);page.insertAdjacentHTML('afterbegin','<section class="card"><h3>今日概览</h3><p>学习 '+sum(rs.filter(r=>['学习记录','有效学习'].includes(r.kind)))+' 分钟 · 工作 '+sum(rs.filter(r=>['工作记录','工作时长','工作时间'].includes(r.kind)))+' 分钟 · 收入 ¥'+sum(moneyRows().filter(r=>r.date===d))+'</p><div class="toolbar">'+quick('study','学习记录')+quick('work','工作记录')+quick('finance','收入')+quick('finance','支出')+quick('life','生活日志')+'</div></section>')}
function enhanceModule(id){if(id==='study'||id==='work'){panel31(id);return}if(id==='life'){life31();return}let html='';if(id==='study'){const reports=rows('study').filter(r=>r.kind==='学习报告');const days=dailyStudy();html='<h3>学习安排与报告</h3><div class="toolbar">'+quick('study','学习安排')+quick('study','学习记录')+'<button id="studyReport">导入 / 粘贴学习报告</button></div><p>本周已记录 '+Math.round(days.reduce((a,b)=>a+b,0)*60)+' 分钟 · '+reports.length+' 份报告</p>'+days.map((v,i)=>'<small>'+['周一','周二','周三','周四','周五','周六','周日'][i]+' · '+Math.round(v*60)+' 分钟</small>'+progress(v/Math.max(1,...days)*100)).join('')+'<p>报告分析：按明确字段提取，未记录不推断；AI 分析尚未连接。</p>'+reports.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3).map(r=>'<details><summary>'+esc(r.title)+'</summary><pre style="white-space:pre-wrap">'+esc(reportSummary(r.note||''))+'</pre></details>').join('');}if(id==='work'){html='<h3>本月工作概览</h3><p>工作 '+sum(periodRows('work',['工作记录','工作时长']))+' 分钟 · 已到账 ¥'+sum(periodRows('work',['工作收入']).filter(r=>r.status!=='待结算'))+' · 待结算 ¥'+sum(periodRows('work',['工作收入']).filter(r=>r.status==='待结算'))+'</p><div class="toolbar">'+quick('work','工作记录')+quick('work','工作安排')+quick('work','工作收入')+'</div>'}if(id==='finance'){let m=today().slice(0,7),inc=sum(moneyRows().filter(r=>r.date.startsWith(m))),out=sum(periodRows('finance',['支出']));html='<h3>财务概览</h3><p>本月收入 ¥'+inc+' · 支出 ¥'+out+' · 净收支 ¥'+(inc-out)+'</p><p>账户登记余额 ¥'+sum(rows('finance').filter(r=>r.kind==='账户'))+'（手动登记，非实时资产）</p><p>月度预算 ¥'+sum(periodRows('finance',['月度预算']))+'</p>'+rows('finance').filter(r=>r.kind==='储蓄目标').map(r=>'<p>'+esc(r.title)+' · 目标 ¥'+(r.value||0)+'</p>').join('')+'<div class="toolbar">'+['收入','支出','账户','转账','月度预算','储蓄目标'].map(k=>quick('finance',k)).join('')+'</div>'}if(id==='review'){html='<h3>复盘与行动</h3><div class="toolbar">'+quick('review','每日复盘')+quick('review','五日周期')+quick('review','月复盘')+'</div><p>客观数据请参考首页及各模块；主观评价由本人填写。</p>'}if(html)page.insertAdjacentHTML('afterbegin','<section class="card">'+html+'</section>');if(id==='finance')finance23()}
function reportSummary(t){const lines=t.split(/\r?\n/);const matches=lines.filter(l=>/累计|日均|平均|未学习|学习时长|学习成果|薄弱|复习重点|后续行动|能力进步|统计周期/.test(l)&&!/^\s*[-| :]+$/.test(l));return matches.slice(0,14).join('\n')||'未识别明确统计字段，请查看报告原文。'}
function parseStudyReport(text){
 const year=text.match(/\b(20\d{2})-\d{2}-\d{2}/)?.[1]||today().slice(0,4), out=new Map();
 function duration(t){if(/未计时|未记录|未知/.test(t))return '';let h=t.match(/(\d+(?:\.\d+)?)\s*(?:小时|h)/i),m=t.match(/(\d+(?:\.\d+)?)\s*(?:分钟|分|min)/i);return h||m?Math.round(Number(h?.[1]||0)*60+Number(m?.[1]||0)):''}
 for(const line of text.split(/\r?\n/)){if(!line.trim().startsWith('|'))continue;const c=line.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());if(c.length<3)continue;let d=c[0].match(/^(?:(20\d{2})[-/])?(\d{1,2})\s*(?:月|\/|-)\s*(\d{1,2})(?:\s*日)?/);if(!d)continue;let date=(d[1]||year)+'-'+d[2].padStart(2,'0')+'-'+d[3].padStart(2,'0');if(!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)continue;let v=duration(c[1]),note=c.slice(2).join(' | ');if(v===''&&!/未计时|未记录|未知/.test(c[1])){v=duration(c[2]);note='';if(v==='')continue}if(!out.has(date)||note)out.set(date,{date,value:v,note,title:note||'学习报告记录'});}
 return [...out.values()].sort((a,b)=>a.date.localeCompare(b.date));
}
function openReport(){const d=document.createElement('dialog');d.style.maxWidth='min(94vw,900px)';d.innerHTML='<form method="dialog"><h3>导入学习报告</h3><label>Markdown / TXT 文件<input type="file" accept=".md,.markdown,.txt"></label><label>或粘贴报告<textarea rows="10"></textarea></label><button type="button" id="parseReport">提取并预览</button><div id="reportRows"></div><button type="button" id="addReportRow">＋ 手动添加一行</button><button type="button" id="commitReport">确认导入并更新统计</button><button value="cancel">取消</button></form>';document.body.append(d);const f=d.querySelector('input'),t=d.querySelector('textarea'),box=d.querySelector('#reportRows');let source='',spaceAtOpen=space;
 const existing=date=>rows('study').filter(r=>r.date===date&&['学习记录','有效学习'].includes(r.kind));
 function add(r){const el=document.createElement('div');el.className='card';el.innerHTML='<label><input type="checkbox" class="take" '+(!existing(r.date).length?'checked':'')+'> 导入此条</label><label>日期<input class="rd" type="date" value="'+esc(r.date)+'"></label><label>学习分钟（未知留空）<input class="rv" type="number" min="0" step="1" value="'+esc(r.value)+'"></label><label>学习内容<textarea class="rn" rows="2">'+esc(r.note||r.title||'')+'</textarea></label><small class="duplicate"></small>';box.append(el);durationFields(el,r.value,el.querySelector('.rv'));const check=()=>{let hits=existing(el.querySelector('.rd').value);el.querySelector('.duplicate').textContent=hits.length?'已有 '+hits.length+' 条同日学习记录，默认跳过；仅在确认是额外活动时勾选。':'';if(hits.length)el.querySelector('.take').checked=false};el.querySelector('.rd').onchange=check;check()}
 f.onchange=async()=>{if(f.files[0])t.value=await f.files[0].text()};d.querySelector('#parseReport').onclick=()=>{source=t.value.trim();box.replaceChildren();parseStudyReport(source).forEach(add);if(!box.children.length)notify('未识别逐日表，请手动添加或调整报告格式')};d.querySelector('#addReportRow').onclick=()=>add({date:today(),value:'',note:''});
 d.querySelector('#commitReport').onclick=()=>run(()=>{if(space!==spaceAtOpen)throw Error('空间已切换，请重新导入');const text=t.value.trim();if(!text)throw Error('请输入报告');if(source&&source!==text)throw Error('报告已修改，请重新提取');if(rows('study').some(r=>r.kind==='学习报告'&&r.note===text))throw Error('此报告已导入');let entries=[],seen=new Set();for(const el of box.children){if(!el.querySelector('.take').checked)continue;let date=el.querySelector('.rd').value,v=el.querySelector('.rv').value,note=el.querySelector('.rn').value.trim();if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)||v!==''&&(!Number.isFinite(+v)||+v<0))throw Error('请检查日期和时长');let key=JSON.stringify([date,v,note]);if(seen.has(key)||existing(date).some(r=>(r.value??'')===(v===''?'':+v)&&r.note===note))continue;seen.add(key);entries.push({id:crypto.randomUUID(),page:'study',kind:'学习记录',date,title:(note||'学习报告记录').slice(0,240),note,...(v===''?{}:{value:+v}),tag:'报告导入'})}if(!box.children.length)throw Error('请先提取并预览');if(!confirm('确认导入 '+entries.length+' 条学习记录及报告原文？'))return;change(s=>s.records.push(...entries,{id:crypto.randomUUID(),page:'study',kind:'学习报告',title:(text.split('\n')[0].replace(/^#+\s*/, '')||'学习报告').slice(0,240),date:today(),note:text}));d.close();notify('已导入 '+entries.length+' 条学习记录，统计已更新')});d.onclose=()=>d.remove();d.showModal()}


function fmtDuration(v){let n=Math.round(v||0);return (Math.floor(n/60)?Math.floor(n/60)+' 小时 ':'')+(n%60||n===0?n%60+' 分钟':'').trim()}
function durationFields(root,value,original=root.querySelector('[name="value"]')){if(!original)return;original.type='hidden';const label=original.closest('label');if(label)label.hidden=true;const wrap=document.createElement('div');wrap.className='duration22';wrap.innerHTML='<label>时长（小时＋分钟）</label><div class="toolbar"><label>小时<input type="number" min="0" step="1" class="dh"></label><label>分钟<input type="number" min="0" max="59" step="1" class="dm"></label></div><div class="toolbar">'+[15,30,45,60,90,120,180].map(n=>'<button type="button" data-min="'+n+'">'+fmtDuration(n)+'</button>').join('')+'</div><label><input type="checkbox" class="du"> 未计时</label>';root.append(wrap);let h=wrap.querySelector('.dh'),m=wrap.querySelector('.dm'),u=wrap.querySelector('.du');function sync(){h.disabled=m.disabled=u.checked;original.value=u.checked?'':String((+h.value||0)*60+(+m.value||0))}function set(v){u.checked=v==null||v==='';h.value=Math.floor((+v||0)/60);m.value=Math.round((+v||0)%60);sync()}h.oninput=m.oninput=u.onchange=sync;wrap.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>set(+b.dataset.min));set(value)}
function recoveryKey(uid){return 'bm.studio.recovery.'+uid}
function saveRecovery(uid,snapshot){try{localStorage.setItem(recoveryKey(uid),JSON.stringify({date:new Date().toISOString(),data:snapshot}))}catch(e){notify('本机恢复副本写入失败，请手动导出备份')}}
function rememberSnapshot(uid,snapshot,version){try{const k='bm.studio.history.'+uid;let a=JSON.parse(localStorage.getItem(k)||'[]');if(!a.some(x=>x.version===version)){a.push({version,data:snapshot});localStorage.setItem(k,JSON.stringify(a.slice(-3)))}}catch(e){notify('本机历史快照空间不足，请手动备份')}}
function recoveryDialog(){run(()=>{if(space!=='mine'||!cloudUser)throw Error('请先登录个人空间');const d=document.createElement('dialog');d.innerHTML='<h3>数据恢复 · 当前设备</h3><p>本机副本不是云端历史备份。恢复将替换当前数据，请先导出。</p><div class="stack"></div><button>关闭</button>';const box=d.querySelector('.stack');let a=JSON.parse(localStorage.getItem('bm.studio.history.'+cloudUser.id)||'[]').reverse();const latest=JSON.parse(localStorage.getItem(recoveryKey(cloudUser.id))||'null');if(latest)a.unshift({version:latest.date+' · 最近本机编辑',data:latest.data});for(const x of a){let b=document.createElement('button');b.textContent=x.version+' · '+x.data.records.length+' 条';b.onclick=()=>run(()=>{if(!confirm('恢复此副本并覆盖当前数据？'))return;exportFile('json');save(validate(structuredClone(x.data)));render();d.close()});box.append(b)}d.querySelector(':scope > button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal()})}
function trashDialog(){const d=document.createElement('dialog');d.innerHTML='<h3>回收站</h3><div class="stack"></div><button>关闭</button>';const box=d.querySelector('.stack');for(const x of state.trash||[]){const b=document.createElement('button');b.textContent=x.record.title+' · 恢复';b.onclick=()=>run(()=>{change(s=>{if(s.records.some(r=>r.id===x.record.id))throw Error('记录已存在');s.records.push(x.record);s.trash=s.trash.filter(y=>y.record.id!==x.record.id)});d.close();notify('已恢复')});box.append(b)}if(!box.children.length)box.textContent='暂无删除记录';d.querySelector(':scope > button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
function quickDialog(){const d=document.createElement('dialog');d.innerHTML='<h3>快速记录</h3><div class="toolbar"></div><button>取消</button>';for(const [p,k] of [['study','学习记录'],['work','工作记录'],['finance','收入'],['finance','支出'],['study','学习安排'],['work','工作安排'],['life','生活日志']]){const b=document.createElement('button');b.textContent=k;b.onclick=()=>{d.close();d.remove();edit({page:p,kind:k,date:today()})};d.querySelector('.toolbar').append(b)}d.querySelector(':scope > button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
function addRecordFilters(){const list=[...page.querySelectorAll('.record')];if(!list.length)return;const parent=list[0].parentElement;const bar=document.createElement('div');bar.className='toolbar';bar.innerHTML='<label>搜索记录<input type="search" placeholder="名称、内容"></label><label>起始日期<input type="date"></label><label>结束日期<input type="date"></label>';parent.before(bar);const [q,a,b]=bar.querySelectorAll('input');bar.oninput=()=>{for(const el of list){const r=state.records.find(r=>'r-'+r.id===el.id);if(r)el.hidden=!(el.textContent.toLowerCase().includes(q.value.toLowerCase())&&(!a.value||r.date>=a.value)&&(!b.value||r.date<=b.value))}}}
for(const [label,fn] of [['＋ 快速记录',quickDialog],['回收站',trashDialog],['本机恢复',recoveryDialog]]){const b=document.createElement('button');b.textContent=label;b.onclick=fn;cloudBar.append(b)}


const palette23=['#83a68b','#e0b68a','#a6b5d0','#c4a9c6','#b8c6a0','#d8a6a0'];
let studyDate23=today(),studyMonth23=today().slice(0,7),studyWeek23=today(),lifeWeek23=today(),financeMonth23=today().slice(0,7);
function shift23(d,n){let x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toLocaleDateString('sv-SE')}
function week23(d){let x=new Date(d+'T12:00:00');return shift23(d,-(x.getDay()+6)%7)}
function group23(rs,key){let m=new Map;for(let r of rs)if(Number(r.value)>0){let k=key(r);m.set(k,(m.get(k)||0)+Number(r.value))}return [...m]}
function pie23(a,fmt){let total=a.reduce((n,x)=>n+x[1],0),off=0;if(!total)return '<p class="empty">暂无可统计数据</p>';let circles=a.map(([k,v],i)=>{let f=v/total*100,o=off;off+=f;return `<circle cx="70" cy="70" r="50" pathLength="100" fill="none" stroke="${palette23[i%6]}" stroke-width="25" stroke-dasharray="${f} ${100-f}" stroke-dashoffset="${-o}" transform="rotate(-90 70 70)"/>`}).join('');return `<div class="vizpie23"><svg viewBox="0 0 140 140" role="img" aria-label="分类占比">${circles}</svg><div><strong>${esc(fmt(total))}</strong>${a.map(([k,v],i)=>`<p><span style="color:${palette23[i%6]}">●</span> ${esc(k)} · ${esc(fmt(v))} · ${Math.round(v/total*100)}%</p>`).join('')}</div></div>`}
function bars23(a,fmt){let max=Math.max(1,...a.flatMap(x=>x.slice(1).filter(v=>v!==null)));return `<div class="vizbars23">${a.map(([k,...vs])=>`<div><div class="bararea23">${vs.map((v,i)=>`<div class="bar23" title="${esc(v===null?'未记录':fmt(v))}" style="height:${v===null?0:Math.max(v===0?1:3,v/max*100)}%;background:${palette23[i%6]}"></div>`).join('')}</div><small>${esc(k)}</small><small>${vs.map(v=>v===null?'—':esc(fmt(v))).join(' / ')}</small></div>`).join('')}</div>`}
function study23(){let rs=state.records.filter(r=>['学习记录','有效学习'].includes(r.kind)),plans=rows('study').filter(r=>['学习安排','学习计划'].includes(r.kind)).sort((a,b)=>a.date.localeCompare(b.date)),reports=rows('study').filter(r=>r.kind==='学习报告');let d=rs.filter(r=>r.date===studyDate23),w=week23(studyWeek23),days=Array.from({length:7},(_,i)=>shift23(w,i)),m=rs.filter(r=>r.date.startsWith(studyMonth23)),weeks=group23(m,r=>week23(r.date));let html=`<section class="card"><h3>学习安排</h3>${quick('study','学习安排')}${plans.map(r=>`<div class="row"><span>${esc(r.date)} · ${esc(r.title)} · ${esc(r.status||'')}</span><button data-edit="${esc(r.id)}">编辑</button></div>`).join('')||'<p>暂无安排</p>'}</section><section class="card"><h3>学习统计</h3><h4>每日学习</h4><input id="studyDate23" type="date" value="${studyDate23}">${pie23(group23(d,r=>r.category||'未分类'),fmtDuration)}<small>未计时 ${d.filter(r=>r.value==null).length} 条</small><h4>每周学习</h4><input id="studyWeek23" type="date" value="${studyWeek23}"><p>${w} 至 ${days[6]} · ${fmtDuration(sum(rs.filter(r=>days.includes(r.date))))}</p>${bars23(days.map((x,i)=>{let a=rs.filter(r=>r.date===x&&r.value!=null);return [['一','二','三','四','五','六','日'][i],a.length?sum(a):null]}),fmtDuration)}<h4>每月统计</h4><input id="studyMonth23" type="month" value="${studyMonth23}"><p>累计 ${fmtDuration(sum(m))} · 学习记录天数 ${new Set(m.map(r=>r.date)).size} · 日均（自然月） ${fmtDuration(Math.round(sum(m)/new Date(+studyMonth23.slice(0,4),+studyMonth23.slice(5),0).getDate()))}</p>${bars23(weeks.map(([k,v])=>[k.slice(5),v]),fmtDuration)}${pie23(group23(m,r=>r.category||'未分类'),fmtDuration)}</section>`;let list=page.querySelector('#newRecord').closest('section');list.insertAdjacentHTML('beforebegin',html);list.insertAdjacentHTML('afterend',`<section class="card"><h3>报告导入与分析</h3><button id="studyReport">导入 / 粘贴学习报告</button>${reports.map(r=>`<details><summary>${esc(r.title)}</summary><pre style="white-space:pre-wrap">${esc(reportSummary(r.note||''))}</pre></details>`).join('')}</section>`);for(let [id,set] of [['studyDate23',v=>studyDate23=v],['studyWeek23',v=>studyWeek23=v],['studyMonth23',v=>studyMonth23=v]])$('#'+id).onchange=e=>{if(e.target.value){set(e.target.value);render()}}}
function life23(){let w=week23(lifeWeek23),days=Array.from({length:7},(_,i)=>shift23(w,i)),rs=rows('life').filter(r=>days.includes(r.date));let html=`<section class="card"><h3>生活概览</h3><input id="lifeWeek23" type="date" value="${lifeWeek23}"><p>${w} 至 ${days[6]}</p>${quick('life','生活日志')}<h4>睡眠与运动</h4>${bars23(days.map((d,i)=>[['一','二','三','四','五','六','日'][i],...['睡眠','运动'].map(k=>{let a=rs.filter(r=>r.date===d&&r.kind===k&&r.value!=null);return a.length?sum(a):null})]),fmtDuration)}<small>绿色：睡眠 · 橙色：运动 · —：未记录</small><h4>生活记录构成</h4>${pie23([...new Set(rs.map(r=>r.kind))].map(k=>[k,rs.filter(r=>r.kind===k).length]),v=>v+' 条')}<h4>习惯日历</h4>${[...new Set(rs.filter(r=>r.kind==='习惯').map(r=>r.title))].map(k=>`<p>${esc(k)} · ${days.map(d=>rs.some(r=>r.kind==='习惯'&&r.title===k&&r.date===d)?'●':'—').join('　')}</p>`).join('')||'<p>暂无习惯记录</p>'}</section>`;page.querySelector('#newRecord').closest('section').insertAdjacentHTML('beforebegin',html);$('#lifeWeek23').onchange=e=>{if(e.target.value){lifeWeek23=e.target.value;render()}}}
function finance23(){let m=financeMonth23,inc=moneyRows(),out=rows('finance').filter(r=>r.kind==='支出'),a=sum(inc.filter(r=>r.date.startsWith(m))),b=sum(out.filter(r=>r.date.startsWith(m))),months=Array.from({length:6},(_,i)=>{let d=new Date(+m.slice(0,4),+m.slice(5)-6+i,1);return d.toLocaleDateString('sv-SE').slice(0,7)}),money=v=>'¥'+Number(v).toFixed(2);page.querySelector('#newRecord').closest('section').insertAdjacentHTML('beforebegin',`<section class="card"><h3>财务统计</h3><input id="financeMonth23" type="month" value="${m}"><p>收入 ${money(a)} · 支出 ${money(b)} · 结余 ${money(a-b)}</p><h4>近六个月收支</h4>${bars23(months.map(k=>[k.slice(5)+'月',sum(inc.filter(r=>r.date.startsWith(k))),sum(out.filter(r=>r.date.startsWith(k)))]),money)}<small>绿色：收入 · 橙色：支出</small><h4>消费构成</h4>${pie23(group23(out.filter(r=>r.date.startsWith(m)),r=>r.category||'未分类'),money)}<h4>储蓄目标</h4>${rows('finance').filter(r=>r.kind==='储蓄目标').map(r=>`<p>${esc(r.title)} · 目标 ${money(r.value||0)}</p>`).join('')||'<p>暂无储蓄目标</p>'}<small>未明确登记目标已存金额，不推算进度。</small></section>`);$('#financeMonth23').onchange=e=>{if(e.target.value){financeMonth23=e.target.value;render()}}}
const panel23=document.createElement('div');panel23.hidden=true;panel23.className='settings23';for(const el of [...cloudBar.children])if(el.textContent!=='＋ 快速记录')panel23.append(el);const gear23=document.createElement('button');gear23.textContent='⚙ 设置';gear23.setAttribute('aria-expanded','false');gear23.onclick=()=>{panel23.hidden=!panel23.hidden;gear23.setAttribute('aria-expanded',String(!panel23.hidden))};cloudBar.append(gear23,panel23);const warn23=document.createElement('div');warn23.id='syncWarning23';warn23.hidden=true;warn23.setAttribute('role','alert');cloudBar.append(warn23);

const themes30={apple:'Apple 极简',cream:'奶油暖色',ocean:'清透海洋',forest:'森系花园',rose:'可爱手账',studyroom:'复古书房',night:'星空夜晚',travel:'旅行日记'};
const stickers30=['🌿','✨','🌷','🐈','🎀','🌙','🦋','📚','☕','🍓'];
function decor30(){return state.decor30||{}}
function apply30(){let d=decor30();document.body.dataset.theme=Object.hasOwn(themes30,d.theme)?d.theme:theme;document.body.dataset.pattern=['dots','grid'].includes(d.pattern)?d.pattern:'';document.body.dataset.font=d.font==='serif'?'serif':'';document.body.style.setProperty('--custom-accent',/^#[0-9a-f]{6}$/i.test(d.color||'')?d.color:'var(--accent)')}
function settings30(){let d=decor30();page.insertAdjacentHTML('afterbegin',`<section class="card"><h3>装饰我的工作台</h3><form id="decor30"><label>主题<select name="theme">${Object.entries(themes30).map(([k,v])=>`<option value="${k}" ${k===(d.theme||theme)?'selected':''}>${v}</option>`).join('')}</select></label><label>背景<select name="pattern"><option value="">纯色</option><option value="dots" ${d.pattern==='dots'?'selected':''}>点阵</option><option value="grid" ${d.pattern==='grid'?'selected':''}>方格</option></select></label><label>字体<select name="font"><option value="">默认</option><option value="serif" ${d.font==='serif'?'selected':''}>书卷风</option></select></label><label>自定义强调色（选填）<input name="color" placeholder="#83a68b" value="${esc(d.color||'')}"></label><label>首页寄语<input name="quote" maxlength="160" value="${esc(d.quote||'')}"></label><div class="toolbar">${stickers30.map(x=>`<label><input type="checkbox" name="sticker" value="${x}" ${(d.stickers||[]).includes(x)?'checked':''}>${x}</label>`).join('')}</div><button>保存装饰</button></form><p>下方可调整首页卡片顺序、显示及列数。</p></section>`);let f=$('#decor30');f.onsubmit=e=>{e.preventDefault();run(()=>{let x=new FormData(f),color=String(x.get('color')).trim();if(color&&!/^#[0-9a-f]{6}$/i.test(color))throw Error('颜色请输入 # 加六位十六进制数字');change(s=>s.decor30={theme:x.get('theme'),pattern:x.get('pattern'),font:x.get('font'),color,quote:x.get('quote'),stickers:x.getAll('sticker')})})};let old=$('#theme');if(old)old.closest('label').hidden=true}
function heat30(){let end=today(),start=shift23(end,-83),map=new Map();for(let r of state.records)if(['学习记录','有效学习'].includes(r.kind)&&r.date>=start&&r.date<=end){let x=map.get(r.date)||{n:0,known:0};if(r.value!=null&&r.value!==''){x.n+=Number(r.value);x.known++}map.set(r.date,x)}return `<section class="card"><h3>学习热力图 · 最近84天</h3><div class="heat30">${Array.from({length:84},(_,i)=>{let day=shift23(start,i),x=map.get(day),level=!x?0:!x.known?1:x.n===0?2:x.n<60?3:x.n<180?4:5;return `<button type="button" class="heatcell30 l${level}" title="${day} · ${!x?'未记录':!x.known?'未计时':fmtDuration(x.n)}" aria-label="${day} ${!x?'未记录':!x.known?'未计时':fmtDuration(x.n)}" data-heat30="${day}"></button>`}).join('')}</div><small>灰：未记录 · 空心：未计时 · 浅灰绿：0分钟 · 绿色越深投入越多</small></section>`}
function wall30(){let rs=rows('archive').slice().sort((a,b)=>b.date.localeCompare(a.date));return `<section class="card"><h3>成长成果墙</h3>${quick('archive','个人成果')} <a href="#archive">管理全部成果 →</a><div class="wall30">${rs.map(r=>`<article>${r.image?`<img loading="lazy" src="${esc(r.image)}" alt="">`:''}<small>${esc(r.date)} · ${esc(r.kind)}</small><strong>${esc(r.title)}</strong><p>${esc((r.note||'').slice(0,180))}</p><button data-edit="${esc(r.id)}">查看 / 编辑</button></article>`).join('')||'<p>暂无成果，记录一个值得纪念的时刻吧。</p>'}</div></section>`}
function ai30(){let d=document.createElement('dialog');d.innerHTML=`<h3>AI 分析材料</h3><form><label>开始日期<input name="start" type="date" value="${shift23(today(),-4)}" required></label><label>结束日期<input name="end" type="date" value="${today()}" required></label><div class="toolbar">${[['study','学习'],['work','工作'],['life','生活'],['finance','财务'],['archive','成果'],['review','复盘']].map(([k,v])=>`<label><input name="scope" type="checkbox" value="${k}" ${['study','work','life'].includes(k)?'checked':''}>${v}</label>`).join('')}</div><label>分析目的<select name="purpose"><option>五日成长考核</option><option>学习复盘</option><option>工作复盘</option><option>月度复盘</option><option>下一阶段计划</option></select></label><button>生成预览</button></form><textarea rows="12" readonly></textarea><div class="toolbar"><button id="copy30">复制材料</button><button id="download30">下载 Markdown</button><button id="close30">关闭</button></div><small>不含图片、账号、链接；财务默认不选。复制前请检查内容。</small>`;document.body.append(d);let t=d.querySelector('textarea');d.querySelector('form').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),a=f.get('start'),b=f.get('end'),scope=f.getAll('scope');if(a>b||!scope.length){notify('请选择有效日期与范围');return}let rs=state.records.filter(r=>scope.includes(r.page)&&r.date>=a&&r.date<=b);let lines=[`# ${f.get('purpose')}｜${a} 至 ${b}`,`空间：${space==='demo'?'演示':'个人'}；未记录不等于零。`,'请基于以下记录分析，不推断未知事实。五日考核满分：学习投入30、能力进步20、行动力20、成果15、生活质量15。','## 记录'];for(let r of rs.sort((x,y)=>x.date.localeCompare(y.date)))lines.push(`- ${r.date}｜${r.kind}｜${r.title}${r.value==null?'':`｜${r.value} ${unit(r.page,r.kind)}`} ${String(r.note||'').slice(0,500)}`);t.value=lines.join('\n')};d.querySelector('#copy30').onclick=()=>run(async()=>{if(!t.value)throw Error('请先生成材料');await navigator.clipboard.writeText(t.value);notify('已复制')});d.querySelector('#download30').onclick=()=>{if(!t.value)return;let u=URL.createObjectURL(new Blob([t.value],{type:'text/markdown;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='Better-Me-AI-'+today()+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)};d.querySelector('#close30').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()}
function enhance30(){apply30();if(current==='custom')settings30();if(current==='growth'){page.insertAdjacentHTML('beforeend',heat30()+wall30());}if(current==='home'){let d=decor30();if(d.quote||(d.stickers||[]).length)page.insertAdjacentHTML('afterbegin',`<section class="card decorbanner30"><strong>${esc((d.stickers||[]).filter(x=>stickers30.includes(x)).join(' '))}</strong><p>${esc(d.quote||'')}</p></section>`)}if(['growth','review','gpt','data'].includes(current)){let b=document.createElement('button');b.textContent='生成 AI 分析材料';b.onclick=ai30;page.prepend(b)}for(let b of page.querySelectorAll('[data-heat30]'))b.onclick=()=>{studyDate23=b.dataset.heat30;location.hash='study'}}


const defaults31={study:['雅思','语文','AI','其他'],work:['备课','授课','面试','其他'],life:['睡眠','运动','阅读','护肤','娱乐','其他']};
function cats31(p){return [...new Set(state.categories31?.[p]||[...(defaults31[p]||[]),...rows(p).map(r=>r.category).filter(Boolean)])]}
function manage31(p){let d=document.createElement('dialog');d.innerHTML='<h3>管理小分类</h3><p>每行一个分类；历史分类仍可查看。</p><textarea rows="8"></textarea><button>保存</button><button>取消</button>';d.querySelector('textarea').value=cats31(p).join('\n');d.querySelector('button').onclick=()=>run(()=>{let a=[...new Set(d.querySelector('textarea').value.split('\n').map(x=>x.trim()).filter(Boolean))];change(s=>{s.categories31={...s.categories31,[p]:a}});d.close()});d.querySelectorAll('button')[1].onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
let filters31={},period31={},date31={};
const known31=r=>r.value!==undefined&&r.value!==null&&r.value!=='';
function line31(a,fmt){let max=Math.max(1,...a.map(x=>x[1]??0)),w=320,h=130,pts=a.map((x,i)=>[12+i*296/Math.max(1,a.length-1),112-(x[1]??0)/max*95]);return `<svg class="chart31" viewBox="0 0 ${w} ${h}" role="img"><path d="M12 112H308" stroke="currentColor" opacity=".2"/>${a.map((x,i)=>x[1]==null?'':`<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="3" fill="${palette23[0]}"><title>${esc(x[0]+' '+fmt(x[1]))}</title></circle>${i&&a[i-1][1]!=null?`<path d="M${pts[i-1].join(' ')} L${pts[i].join(' ')}" stroke="${palette23[0]}" stroke-width="2" fill="none"/>`:''}`).join('')}${a.map((x,i)=>i===0||i===a.length-1||a.length<=7?`<text x="${pts[i][0]}" y="127" text-anchor="middle" font-size="9" fill="currentColor">${esc(x[0])}</text>`:'').join('')}</svg>`}
function panel31(p){let date=date31[p]||today(),mode=period31[p]||'月',cat=filters31[p]||'',start=date,end=date;if(mode==='周'){start=week23(date);end=shift23(start,6)}if(mode==='月'){start=date.slice(0,7)+'-01';end=shift23(new Date(+date.slice(0,4),+date.slice(5,7),1).toLocaleDateString('sv-SE'),-1)}if(mode==='年'){start=date.slice(0,4)+'-01-01';end=date.slice(0,4)+'-12-31'}if(mode==='总'){start='0000-01-01';end='9999-12-31'}let all=p==='study'?state.records.filter(r=>['学习记录','有效学习'].includes(r.kind)):rows(p).filter(r=>['工作记录','工作时长','备课记录'].includes(r.kind)),rs=all.filter(r=>r.date>=start&&r.date<=end&&(!cat||r.category===cat)),known=rs.filter(known31),total=sum(known),days=new Set(known.filter(r=>r.value>0).map(r=>r.date)).size,group=group23(known,r=>r.category||'未分类'),dates=mode==='日'?[date]:mode==='周'||mode==='月'?Array.from({length:Math.round((Date.parse(end)-Date.parse(start))/86400000)+1},(_,i)=>shift23(start,i)):Array.from({length:12},(_,i)=>date.slice(0,4)+'-'+String(i+1).padStart(2,'0')), series=dates.map(d=>{let a=known.filter(r=>r.date.startsWith(d));return [d.slice(mode==='年'||mode==='总'?5:8),a.length?sum(a):null]});if(mode==='总'){let ys=[...new Set(rs.map(r=>r.date.slice(0,4)))].sort();series=ys.map(y=>[y,sum(known.filter(r=>r.date.startsWith(y)))])}let html=`<section class="card stats31"><h3>${p==='study'?'学习':'工作'}统计</h3><div class="toolbar"><select id="cat31"><option value="">全部分类</option>${cats31(p).map(c=>`<option ${cat===c?'selected':''}>${esc(c)}</option>`).join('')}</select><button id="manage31">管理分类</button></div><div class="toolbar">${['日','周','月','年','总'].map(x=>`<button data-period31="${x}" aria-pressed="${mode===x}">${x}</button>`).join('')}</div><input id="date31" type="date" value="${date}"><p>${mode==='总'?'全部记录':start+' 至 '+end}</p><div class="metrics31"><div>累计时长<strong>${fmtDuration(total)}</strong></div><div>有时长天数<strong>${days}</strong></div><div>记录条数<strong>${rs.length}</strong></div><div>未计时<strong>${rs.length-known.length}</strong></div></div><h4>分类分布</h4>${pie23(group,fmtDuration)}${mode!=='日'?'<h4>趋势</h4>'+(mode==='周'?bars23(series,fmtDuration):line31(series,fmtDuration)):''}`;if(p==='study'&&mode==='月'){let offset=new Date(start+'T12:00:00').getDay();html+=`<h4>学习热力日历</h4><div class="calendar31">${['日','一','二','三','四','五','六'].map(x=>`<small>${x}</small>`).join('')}${'<span></span>'.repeat(offset)}${dates.map((d,i)=>{let v=series[i][1];return `<button data-day31="${d}" style="background:${v==null?'transparent':v===0?'#ddd':palette23[0]};opacity:${v>0?Math.min(1,.35+v/480):1}">${d.slice(8)}<small>${v==null?'—':Math.floor(v/60)+'h'+v%60+'m'}</small></button>`}).join('')}</div>`}if(p==='work'){let income=rows('work').filter(r=>r.kind==='工作收入'&&r.status!=='待结算'&&r.date>=start&&r.date<=end&&(!cat||r.category===cat));html+=`<h4>实际工作收入 ¥${sum(income)}</h4>${line31(dates.map(d=>[d.slice(5),sum(income.filter(r=>r.date.startsWith(d)))]),v=>'¥'+v)}`}else{html+=`<h4>科目档案 · 近期学习内容</h4>${rs.filter(r=>r.note||r.title).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8).map(r=>`<p>${esc(r.date)} · ${esc(r.category||'未分类')} · ${esc(r.title)} ${esc(r.note||'')}</p>`).join('')}<button id="report31">导入学习报告</button>`}html+='</section>';let anchor=page.querySelector('#newRecord').closest('section');const schedule=document.createElement('section');
 schedule.className='card';
 const heading=document.createElement('h3');
 heading.textContent=p==='study'?'学习安排':'工作安排';
 schedule.append(heading,planFrame(false,p));
 anchor.before(schedule);
 anchor.insertAdjacentHTML('beforebegin',html);
 page.querySelector('#cat31').onchange=e=>{filters31[p]=e.target.value;render()};page.querySelector('#manage31').onclick=()=>manage31(p);page.querySelector('#date31').onchange=e=>{date31[p]=e.target.value;render()};page.querySelectorAll('[data-period31]').forEach(b=>b.onclick=()=>{period31[p]=b.dataset.period31;render()});page.querySelectorAll('[data-day31]').forEach(b=>b.onclick=()=>{date31[p]=b.dataset.day31;period31[p]='日';render()});if(p==='study')page.querySelector('#report31').onclick=openReport31}
function life31(){let anchor=page.querySelector('#newRecord').closest('section'),rs=rows('life').filter(r=>r.kind!=='饮食'),m=(date31.life||today()).slice(0,7),a=rs.filter(r=>r.date.startsWith(m)),groups=[...new Set([...cats31('life'),...a.map(r=>r.category||r.kind)])];anchor.insertAdjacentHTML('beforebegin',`<section class="card"><h3>生活分类档案</h3><input id="lifeDate31" type="month" value="${m}"><button id="lifeCats31">管理分类</button>${groups.map(k=>{let x=a.filter(r=>(r.category||r.kind)===k),v=x.filter(known31),ds=[...new Set(x.map(r=>r.date))].sort();if(!x.length)return '';return `<section class="card"><h4>${esc(k)}</h4><p>${x.length} 条记录 · ${ds.length} 天${v.length&&['睡眠','运动','阅读'].includes(k)?' · '+fmtDuration(sum(v)):''}</p>${['睡眠','运动','阅读'].includes(k)&&v.length?line31(ds.map(d=>[d.slice(8),sum(v.filter(r=>r.date===d))]),fmtDuration):k==='护肤'?`<div class="calendar31">${Array.from({length:new Date(+m.slice(0,4),+m.slice(5),0).getDate()},(_,i)=>`<span>${i+1}${ds.includes(m+'-'+String(i+1).padStart(2,'0'))?' ✓':''}</span>`).join('')}</div>`:''}${x.slice(0,5).map(r=>`<p>${esc(r.date)} · ${esc(r.title)}</p>`).join('')}</section>`}).join('')}</section>`);page.querySelector('#lifeDate31').onchange=e=>{date31.life=e.target.value+'-01';render()};page.querySelector('#lifeCats31').onclick=()=>manage31('life')}
function parse31(t){let year=t.match(/20\d{2}/)?.[0]||today().slice(0,4),out=[];for(let l of t.split(/\r?\n/)){if(!l.trim().startsWith('|'))continue;let c=l.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim()),d=c[0]?.match(/^(?:(20\d{2})[-/])?(\d{1,2})[月./-](\d{1,2})/);if(!d||c.length<3)continue;let date=(d[1]||year)+'-'+d[2].padStart(2,'0')+'-'+d[3].padStart(2,'0');if(!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)continue;let duration=x=>{if(/未知|未计时|未记录/.test(x))return null;let h=x.match(/(\d+(?:\.\d+)?)\s*(?:小时|h)/i),m=x.match(/(\d+(?:\.\d+)?)\s*(?:分钟|分|min|m)/i);return h||m?Math.round(60*+(h?.[1]||0)+ +(m?.[1]||0)):undefined};let v=duration(c[2]),category=c[1],note=c.slice(4).join(' | '),count=/^\d+$/.test(c[3]||'')?+c[3]:null;if(v===undefined){v=duration(c[1]);category='';note=c.slice(2).join(' | ');count=null}if(v===undefined)continue;out.push({date,category,value:v,note,count})}return out}
function openReport31(){let d=document.createElement('dialog');d.innerHTML='<h3>导入学习报告</h3><input type="file" accept=".md,.txt"><textarea rows="8" placeholder="日期 | 科目 | 时长 | 次数 | 内容"></textarea><button id="extract31">提取预览</button><div id="preview31"></div><button id="commit31">确认导入</button><button id="cancel31">取消</button>';document.body.append(d);let t=d.querySelector('textarea'),box=d.querySelector('#preview31'),source='',entries=[],sp=space;d.querySelector('input').onchange=async e=>{t.value=await e.target.files[0].text()};let hits=r=>state.records.filter(x=>['学习记录','有效学习'].includes(x.kind)&&x.date===r.date&&(x.category||'')===r.category);d.querySelector('#extract31').onclick=()=>{source=t.value;entries=parse31(source);box.innerHTML=entries.map((r,i)=>`<section class="card"><label><input type="checkbox" data-take31="${i}" ${hits(r).length?'':'checked'}> ${esc(r.date)} · ${esc(r.category||'未分类')}</label><p>${r.value===null?'未知':fmtDuration(r.value)} · 次数 ${r.count??'未知'}</p><p>${hits(r).length?'已有同日同科目记录，默认跳过；仅确认额外活动才勾选。':''}</p></section>`).join('')||'未识别记录'};d.querySelector('#commit31').onclick=()=>run(()=>{if(sp!==space||source!==t.value||!entries.length)throw Error('请重新提取');let selected=[...box.querySelectorAll('[data-take31]:checked')].map(b=>entries[+b.dataset.take31]),seen=new Set(),add=[];for(let r of selected){let key=JSON.stringify([r.date,r.category,r.value]);if(seen.has(key)||hits(r).some(x=>(x.value??null)===r.value))continue;seen.add(key);add.push({id:crypto.randomUUID(),page:'study',kind:'学习记录',date:r.date,category:r.category,title:r.note||r.category||'学习记录',note:r.note,...(r.value===null?{}:{value:r.value}),...(r.count===null?{}:{focusCount:r.count})})}if(!add.length)throw Error('没有新的记录');change(s=>s.records.push(...add,{id:crypto.randomUUID(),page:'study',kind:'学习报告',date:today(),title:'导入学习报告',note:source}));d.close();notify('已导入 '+add.length+' 条')});d.querySelector('#cancel31').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()}


const completedKinds=['学习记录','工作记录','备课记录','工作时长','运动','健身记录','阅读记录'];
const plannedKinds=['学习安排','学习计划','工作安排','课程日历','健身安排','阅读安排'];
const plannerKind=k=>completedKinds.includes(k)||plannedKinds.includes(k);
window.dailyPlanner={
 categories:()=>state.planCategories||['学习','工作','健身','阅读'],
 manage(a){const n=structuredClone(state);n.planCategories=a;save(n)},
 subcats:c=>cats31(c==='学习'?'study':c==='工作'?'work':'life'),
 manageSubs(c,a){const n=structuredClone(state),p=c==='学习'?'study':c==='工作'?'work':'life';n.categories31={...n.categories31,[p]:a};save(n)},
 remove(id){const n=structuredClone(state);const r=n.records.find(r=>r.id===id);if(!r)return;if(n.records.some(x=>x.parent===id))throw Error("请先调整关联记录");n.trash=[...(n.trash||[]),{record:r,deletedAt:new Date().toISOString()}];n.records=n.records.filter(r=>r.id!==id);save(n)},
 today, rows:()=>state.records.filter(r=>r.page==='home'&&r.kind==='任务'||plannerKind(r.kind)).map(r=>({...r,done:plannedKinds.includes(r.kind)?r.done===true:completedKinds.includes(r.kind)&&!r.planDoneExplicit?true:r.done===true,planCategory:r.planCategory||(r.page==='life'?(r.kind.startsWith('阅读')?'阅读':'健身'):undefined)})),
 write(id,patch){
  const next=structuredClone(state);
  let row=next.records.find(r=>r.id===id);
  if(!id){const study=patch.planCategory==='学习',work=patch.planCategory==='工作';row={id:crypto.randomUUID(),page:study?'study':work?'work':'home',kind:study?'学习安排':work?'工作安排':'任务'};next.records.push(row)}
  if(!row)throw Error('事项已删除。');
  Object.assign(row,patch);if(Object.hasOwn(patch,"done"))row.planDoneExplicit=true;save(next);
 }
};
function planFrame(compact,module){
 const frame=document.createElement('iframe');frame.title=module==='study'?'学习安排':module==='work'?'工作安排':'每日计划';frame.style='width:100%;height:'+(compact?'450px':'82vh')+';border:0';
 frame.src='./planner/index.html'+(module?'?module='+module:'');return frame
}


render();



if (document.documentElement.hasAttribute('data-local-preview')) {
  space = 'demo';
  state = load();
  render();
  cloudStatus('本地演示 · 修改仅保存在此浏览器');
  for (const id of ['cloudLogin', 'cloudLogout', 'cloudRefresh', 'space']) document.getElementById(id).disabled = true;
} else {
  openMine(false);
}
