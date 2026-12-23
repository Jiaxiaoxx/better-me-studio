function calendar(records,offset){
 const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+offset);const month=d.toLocaleDateString('sv-SE').slice(0,7),pad=(d.getDay()+6)%7;
 let days='<span></span>'.repeat(pad);while(d.toLocaleDateString('sv-SE').startsWith(month)){
  const date=d.toLocaleDateString('sv-SE'),courses=records.filter(r=>r.date===date&&r.kind==='课程日历');
  days+='<button data-day="'+date+'" aria-label="'+date+'，'+courses.length+' 节课">'+d.getDate()+(courses.length?'<small>'+courses.length+' 节</small>':'')+'</button>';d.setDate(d.getDate()+1);
 }
 return '<section class="card"><div class="row"><h3>🗓️ '+month+'</h3><div><button data-month="-1" aria-label="上个月">‹</button> <button data-month="1" aria-label="下个月">›</button></div></div><div class="calendar">'+['一','二','三','四','五','六','日'].map(s=>'<small>'+s+'</small>').join('')+days+'</div></section>';
}

const dimensions=[['学习投入',30],['能力进步',20],['行动力与自律',20],['成果积累',15],['生活质量',15]];
function reviews(records){return records.filter(r=>r.page==='review').sort((a,b)=>(a.end||a.date).localeCompare(b.end||b.date))}
function score(r){return dimensions.every((_,i)=>Number.isFinite(r?.['dim'+i]))?dimensions.reduce((n,_,i)=>n+r['dim'+i],0):null}
function plotGrowth(cards,records){
 const periods=reviews(records),latest=periods.at(-1),previous=periods.at(-2);
 const layer=cards[0].querySelectorAll('polygon');
 [previous,latest].forEach((r,i)=>{
  const poly=layer[4+i];if(score(r)==null){poly.remove();return}
  poly.setAttribute('points',dimensions.map((d,j)=>{let angle=2*Math.PI*j/5-Math.PI/2,dist=75*r['dim'+j]/d[1];return [160+dist*Math.cos(angle),105+dist*Math.sin(angle)].join(',')}).join(' '));
 });
 cards[0].querySelector('small').textContent=latest?(latest.end||latest.date)+' · 周期自评':'尚无周期自评';
 if(score(latest)==null)cards[0].querySelector('.legend').textContent='待补全五维评分 · '+dimensions.map(([name,max],i)=>name+' '+(latest?.['dim'+i]??'—')+'/'+max).join(' · ');
 const recent=periods.filter(r=>score(r)!=null).slice(-6),svg=cards[1].querySelector('svg');
 svg.querySelectorAll('path,polyline,circle,text').forEach(n=>n.remove());
 const coords=recent.map((r,i)=>[30+(recent.length===1?0:260*i/(recent.length-1)),100-score(r)*0.8]);
 if(recent.length){svg.insertAdjacentHTML('beforeend','<polyline points="'+coords.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#9C86CF" stroke-width="2.5"/>'+coords.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#9C86CF"/><text x="'+x+'" y="'+(y-9)+'" font-size="10" text-anchor="middle">'+score(recent[i])+'</text><text x="'+x+'" y="119" font-size="9" text-anchor="middle">'+recent[i].date.slice(5)+'</text>').join(''))}else svg.replaceWith(Object.assign(document.createElement('small'),{textContent:'完成周期自评后显示趋势'}));
 const end=new Date(),start=new Date(end);start.setDate(end.getDate()-(end.getDay()+6)%7-77);
 cards[2].querySelectorAll('rect').forEach((el,i)=>{let d=new Date(start);d.setDate(d.getDate()+i);let date=d.toLocaleDateString('sv-SE'),minutes=records.filter(r=>r.date===date&&['学习记录','有效学习'].includes(r.kind)).reduce((n,r)=>n+(r.value||0),0);el.setAttribute('fill',minutes>=120?'#4D9874':minutes>=60?'#82BD9D':minutes?'#B6D9C4':'#F0F1F3');const title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=date+' · '+minutes+' min';el.append(title)});
}

function periodDates(kind, date) {
 const start = new Date(date + 'T12:00:00');
 if (!Number.isFinite(start.getTime()) || kind === '自定义周期') return null;
 if (kind === '周复盘') start.setDate(start.getDate() - (start.getDay() + 6) % 7);
 if (kind === '月复盘') start.setDate(1);
 const end = new Date(start);
 if (kind === '月复盘') end.setMonth(end.getMonth() + 1, 0);
 else end.setDate(end.getDate() + (kind === '周复盘' ? 6 : 4));
 return [start, end].map(d => d.toLocaleDateString('sv-SE'));
}

export { calendar, dimensions, reviews, score, plotGrowth, periodDates };
