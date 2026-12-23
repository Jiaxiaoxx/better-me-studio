
const bridge=parent.dailyPlanner, ms=86400000,base=Date.parse(bridge.today()),compact=document.documentElement.classList.contains('compact'),step=compact?24:48;
let start=bridge.start||base,shown=new Date(start),filter='未完成',selected=base,editing;
const rows=()=>bridge.rows(), iso=t=>new Date(t).toISOString().slice(0,10);
const getDate=r=>r.unscheduled?null:Date.parse(r.date);
const category=r=>r.planCategory||(r.page==='study'?'学习':r.page==='work'?'工作':r.category||'其他');
const color=r=>category(r)==='学习'?'study':category(r)==='阅读'?'admin':category(r)==='健身'?'fitness':'work';
const categoryFilter = document.getElementById('categoryFilter');
function matchesCategory(record) {
 if (moduleCategory) {
  if (record.page === 'home') return category(record) === moduleCategory;
  return record.page === moduleId && (moduleId === 'study'
    ? ['学习安排','学习计划'].includes(record.kind)
    : ['工作安排','课程日历'].includes(record.kind));
 }
 return !categoryFilter.value || category(record) === categoryFilter.value;
}
function refreshCategories() {
 if (moduleCategory) return;
 const previous = categoryFilter.value;
 const categories = new Set([...bridge.categories(), ...rows().map(category)]);
 categoryFilter.replaceChildren(new Option('全部分类', ''), ...Array.from(categories, c => new Option(c, c)));
 if (categories.has(previous)) categoryFilter.value = previous;
}
categoryFilter.onchange = render;
if (moduleCategory) {
 categoryFilter.hidden = manageCats.hidden = true;
 editor.elements.category.disabled = true;
}
function store(id,patch){bridge.write(id,patch);render()}
function occurrence(r,t){const d=getDate(r);return !r.unscheduled&&(d===t||r.weekly&&t>=d&&(t-d)%(7*ms)===0)}
function renderPool(){
 filters.replaceChildren();items.replaceChildren();
 document.querySelector('#pool h3').textContent='任务池 · '+iso(selected).slice(5);
 const all=rows().filter(matchesCategory), daily=all.filter(r=>occurrence(r,selected)).map(r=>({...r,...r.planOverrides?.[iso(selected)],occ:r.weekly&&r.date!==iso(selected)?iso(selected):null}));
 for(const [status,list] of [['未完成',daily.filter(r=>!r.done)],['未计划',all.filter(r=>r.unscheduled&&!r.done)],['已完成',daily.filter(r=>r.done)]]){
 const button=document.createElement('button');button.textContent=status+' '+list.length;button.setAttribute('aria-pressed',status===filter);button.onclick=()=>{filter=status;renderPool()};filters.append(button);
 if(status===filter){if(!list.length)items.textContent='暂无事项';for(const r of list)items.append(taskRow(r))}
 }}
function clock(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function minutes(str){const [h,m]=str.split(':').map(Number);return h*60+m}
function taskRow(r){
 const row=document.createElement('div'),box=document.createElement('input'),btn=document.createElement('button'),tag=document.createElement('em');
 row.className='task '+color(r);box.type='checkbox';box.checked=!!r.done;box.setAttribute('aria-label','完成 '+r.title);
 box.onchange=()=>{try{writeOccurrence(r.id,r.occ,{done:box.checked});render()}catch(e){alert(e.message);render()}};
 btn.type='button';btn.textContent=r.title;btn.onclick=()=>showDetail(r.id,r,r.occ?Date.parse(r.occ):undefined);tag.textContent=category(r)+(r.done?' · 已完成':'');const del=document.createElement("button");del.textContent="删除";del.onclick=()=>{if(confirm("删除此事项？")){bridge.remove(r.id);render()}};row.append(box,btn,tag,del);return row;
}
const fields=editor.elements;
function previewImage(src){pic.hidden=!src;removePic.hidden=!src;if(src)pic.src=src;else pic.removeAttribute('src')}
function updateLink(){let url;try{url=new URL(fields.url.value)}catch{}visit.hidden=!url||!['https:','http:'].includes(url.protocol);if(!visit.hidden)visit.href=url.href;else visit.removeAttribute('href')}
function showDetail(id,v,date){
 editor.reset();editing={id,v,image:v.image||'',occ:date&&v.weekly&&iso(date)!==(v.origin||v.date)?iso(date):null};
 editor.querySelector('h3').textContent=Number.isFinite(v.a)?'时段详情':'事项详情';which.textContent=editing.occ?'仅编辑本次安排':'';
 fields.planDate.value=editing.occ||(v.unscheduled?'':v.date);fields.weekly.checked=!!v.weekly;fields.weekly.disabled=!!editing.occ;fields.planDate.disabled=!!editing.occ;
 const cat=category(v);fields.category.replaceChildren(...bridge.categories().map(c=>new Option(c,c)));if(!Array.from(fields.category.options).some(o=>o.value===cat))fields.category.add(new Option(cat,cat));fields.category.value=cat;actions(fields.category);fillSubs(v.category===cat?"":v.category);deletePlan.hidden=!id;
 for(const [key,val] of [['begin',v.a],['finish',v.b]]){fields[key].required=false;fields[key].value=Number.isFinite(val)?clock(val):''}
 fields.done.value=String(!!v.done);fields.title.value=v.title;fields.note.value=v.note||'';fields.url.value=v.url||'';updateLink();previewImage(editing.image);err.textContent='';detail.showModal();
}
function fillSubs(old=''){fields.subcat.replaceChildren(...['',...new Set([...bridge.subcats(fields.category.value),...(old?[old]:[])])].map(c=>new Option(c||'不分类',c)));fields.subcat.value=old;actions(fields.subcat)}
const NEW='__new_category__',MANAGE='__manage_category__';
function actions(sel){sel.add(new Option('＋ 新建分类',NEW));sel.add(new Option('⚙ 管理分类',MANAGE));sel.dataset.previous=sel.value}
function categoryEditor(sel,mode,values,commit){sel.parentElement.querySelector('.inline-category-editor')?.remove();const wrap=document.createElement('div');wrap.className='inline-category-editor';wrap.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:6px 0';const input=document.createElement(mode==='new'?'input':'textarea');input.placeholder=mode==='new'?'输入新分类名称':'每行一个分类';input.value=mode==='new'?'':values.join('\n');input.style.flex='1 1 100%';const ok=document.createElement('button'),cancel=document.createElement('button'),msg=document.createElement('small');ok.type=cancel.type='button';ok.textContent='保存分类';cancel.textContent='取消';ok.onclick=()=>{try{const a=mode==='new'?[...new Set([...values,input.value.trim()].filter(Boolean))]:[...new Set(input.value.split('\n').map(x=>x.trim()).filter(Boolean))];if(mode==='new'&&!input.value.trim())throw Error('请输入分类名称');commit(a,mode==='new'?input.value.trim():null);wrap.remove()}catch(e){msg.textContent=e.message}};cancel.onclick=()=>wrap.remove();wrap.append(input,ok,cancel,msg);sel.after(wrap);input.focus()}
function choose(sel,values,save,refresh){const v=sel.value;if(v!==NEW&&v!==MANAGE){sel.dataset.previous=v;return false}const old=sel.dataset.previous||'';sel.value=old;categoryEditor(sel,v===NEW?'new':'manage',values(),(a,n)=>{save(a);refresh(n||old)});return true}
function fillMain(old){fields.category.replaceChildren(...[...new Set([...bridge.categories(),old].filter(Boolean))].map(c=>new Option(c,c)));fields.category.value=old;actions(fields.category)}
fields.category.onchange=()=>{if(!choose(fields.category,bridge.categories,bridge.manage,n=>{fillMain(n);fillSubs()}))fillSubs()};
fields.subcat.onchange=()=>choose(fields.subcat,()=>bridge.subcats(fields.category.value),a=>bridge.manageSubs(fields.category.value,a),fillSubs);
manageCats.onclick=()=>{const a=prompt('每行一个分类（删除分类不会删除事项）',bridge.categories().join('\n'));if(a!==null){const cats=[...new Set(a.split(/\n|,|，/).map(x=>x.trim()).filter(Boolean))];if(cats.length){bridge.manage(cats);render()}}};
deletePlan.onclick=()=>{if(editing.id&&confirm('删除整个事项（包括重复安排）？')){bridge.remove(editing.id);detail.close();render()}};
fields.url.oninput=updateLink;
fields.picture.onchange=()=>{const file=fields.picture.files[0];if(!file)return;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)){fields.picture.value='';err.textContent='请选择 JPG、PNG 或 WebP 图片。';return}
 const reader=new FileReader(),session=editing;session.pending=true;
 reader.onload=()=>{if(session===editing){editing.image=reader.result;previewImage(reader.result);err.textContent=''}session.pending=false};
 reader.onerror=()=>{session.pending=false;err.textContent='读取图片失败，请重新选择。'};reader.readAsDataURL(file);
};
removePic.onclick=()=>{editing.image='';fields.picture.value='';previewImage('')};
cancel.onclick=()=>detail.close();editor.onsubmit=e=>{e.preventDefault();
 const title=fields.title.value.trim(),url=fields.url.value.trim();if(editing.pending){err.textContent='正在读取图片。';return}
 if(!title||url&&visit.hidden){err.textContent='请填写事项名称，链接须以 http 或 https 开头。';return}
 const timed=!!fields.begin.value||!!fields.finish.value,a=minutes(fields.begin.value),b=minutes(fields.finish.value);
 if(timed&&(!fields.planDate.value||!Number.isFinite(a)||!Number.isFinite(b)||a>=b)){err.textContent='请选择日期，并填写有效的起止时间。';return}
 if(fields.weekly.checked&&!timed){err.textContent='每周重复需要起止时间。';return}
 const patch={title,done:fields.done.value==='true',note:fields.note.value,url,image:editing.image,planCategory:fields.category.value,category:fields.subcat.value,date:fields.planDate.value||iso(base),unscheduled:!fields.planDate.value,weekly:fields.weekly.checked,a:timed?a:null,b:timed?b:null};
 try{writeOccurrence(editing.id,editing.occ,patch);detail.close();render()}catch(e){err.textContent=e.message}
};
function writeOccurrence(id,occ,patch){if(occ){const r=rows().find(r=>r.id===id);if(!r)throw Error('事项已删除');patch={planOverrides:{...r.planOverrides,[occ]:{...r.planOverrides?.[occ],...patch}}}}bridge.write(id,patch)}
addPlan.onclick=()=>showDetail(null,{title:'',date:iso(selected),planCategory:moduleCategory||categoryFilter.value||bridge.categories()[0]||'学习'});
function pick(t){selected=t;filter="未完成";start=t;shown=new Date(t);render()}
function cell(cls,txt){const el=document.createElement('div');el.className=cls;el.innerHTML=txt;grid.append(el);return el}
function render(){
 refreshCategories();renderPool();const y=shown.getUTCFullYear(),m=shown.getUTCMonth(),first=new Date(Date.UTC(y,m,1));
 monthTitle.textContent=y+' 年 '+(m+1)+' 月';month.replaceChildren();
 for(const w of '一二三四五六日')month.insertAdjacentHTML('beforeend','<small>'+w+'</small>');
 for(let i=0;i<(first.getUTCDay()+6)%7;i++)month.append(document.createElement('i'));
 for(let d=1;d<=new Date(Date.UTC(y,m+1,0)).getUTCDate();d++){const b=document.createElement('button'),t=Date.UTC(y,m,d);b.textContent=d;b.className=t===selected?'on':'';b.onclick=()=>pick(t);month.append(b)}
 const dates=[0,1,2].map(i=>new Date(start+i*ms)),label=d=>(d.getUTCMonth()+1)+'/'+d.getUTCDate();
 range.textContent=label(dates[0])+' – '+label(dates[2]);grid.replaceChildren();cell('day axislabel','日期');
 for(const d of dates){const el=cell('day cell '+(+d===selected?'today':''),'');const b=document.createElement('button');b.textContent='周'+'日一二三四五六'[d.getUTCDay()]+' '+label(d);b.setAttribute('aria-pressed',String(+d===selected));b.onclick=()=>{selected=+d;filter='未完成';render()};el.append(b)}
 cell('cell axislabel','全天事项');for(const d of dates){const col=cell('cell todos','');for(const r of rows().filter(r=>matchesCategory(r)&&getDate(r)===+d&&!Number.isFinite(r.a)))col.append(taskRow(r))}
 const groups=dates.map(d=>rows().filter(r=>!r.unscheduled&&(getDate(r)===+d||r.weekly&&+d>=getDate(r)&&(+d-getDate(r))%(7*ms)===0)).map(r=>({...r,...r.planOverrides?.[iso(d)],cat:color(r),origin:r.date})).filter(v=>matchesCategory(v)&&Number.isFinite(v.a)&&Number.isFinite(v.b)));
 const low=0, high=24;
 cell('day axislabel','已排时长');for(const group of groups)cell('day cell',group.reduce((n,v)=>n+v.b-v.a,0)+' 分钟');
 const axis=cell('hours','');axis.style.height=(high-low)*step+'px';for(let h=low;h<=high;h++)axis.insertAdjacentHTML('beforeend','<span style="top:'+((h-low)*step)+'px">'+clock(h*60)+'</span>');
 groups.forEach((group,i)=>{const col=cell('track cell','');col.style.height=axis.style.height;for(const v of group){
 const block=document.createElement('button'),text=document.createElement('span'),handle=document.createElement('span');block.className='event '+v.cat; if(v.done){block.style.opacity='.65';text.style.textDecoration='line-through';}block.style.top=(v.a/60-low)*step+'px';function paint(end){block.style.height=(end-v.a)*step/60+'px';text.textContent=clock(v.a)+'–'+clock(end)+' '+(v.done?'✓ ':'')+v.title}paint(v.b);
 handle.className='handle';handle.title='拖动调整结束时间（15 分钟一格）';block.append(text,handle);col.append(block);block.onclick=e=>{if(e.target!==handle)showDetail(v.id,v,dates[i])};
 handle.onpointerdown=e=>{e.preventDefault();handle.setPointerCapture(e.pointerId);const origin=e.clientY;let end=v.b;handle.onpointermove=m=>{end=Math.min(1439,Math.max(v.a+1,v.b+15*Math.round((m.clientY-origin)/step*4)));paint(end)};handle.onpointerup=()=>{try{writeOccurrence(v.id,v.weekly&&iso(dates[i])!==v.origin?iso(dates[i]):null,{b:end})}catch(e){alert(e.message)}render()};handle.onpointercancel=()=>render()};
 }});
 bridge.start=start;full.href=parent.location.href.split('#')[0]+'#daily-plan';document.querySelector('.back').href=parent.location.href.split('#')[0]+'#home';
}
if(!compact && !moduleCategory)full.hidden=true;
if(/^#\d{13}$/.test(location.hash))start=Number(location.hash.slice(1));shown=new Date(start);
prev.onclick=()=>pick(start-3*ms);next.onclick=()=>pick(start+3*ms);today.onclick=()=>pick(base);
function shiftMonth(n){shown=new Date(Date.UTC(shown.getUTCFullYear(),shown.getUTCMonth()+n,1));render()}
pm.onclick=()=>shiftMonth(-1);nm.onclick=()=>shiftMonth(1);render();
