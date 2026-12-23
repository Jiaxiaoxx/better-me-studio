const titles=['悉达多','奥本海默','蛤蟆先生去看心理医生','海上钢琴师','长安三万里','我的阿勒泰'];
function sampleCulture(){
 const works=titles.map((title,i)=>({id:'example-work-'+i,page:'culture',kind:'作品',title,date:'2025-01-'+String(18-i).padStart(2,'0'),category:['书籍','电影','书籍','电影','电影','电视剧'][i],status:'已完成',value:[5,4.5,5,5,4.5,5][i],tag:['成长','科学与伦理','心理','音乐','诗歌','生活'][i]}));
 const repos=[
 [1,'《奥本海默》观后记：科学、选择与人之责任','一部关于天才、理想与责任的电影，也是一场关于人性与时代的深刻拷问。\n\n## 01 科学的光与影\n当发现改变世界，科学家如何面对选择的后果？'],
 [0,'重读《悉达多》：在流动中寻找自我','重读《悉达多》，依然会被它简洁而深刻的文字打动。\n\n## 一、放下“必须成为谁”的执念\n在河流和倾听之间，悉达多慢慢走出了自己的道路。'],
 [5,'《我的阿勒泰》：生活的广阔与温柔','辽阔的草原，让人重新留意生活的节奏。'],
 [4,'从《长安三万里》看诗与人生','诗里藏着山河，也藏着人一生的相逢与离别。']
 ].map(([i,title,note],j)=>({id:'example-repo-'+j,page:'culture',kind:'Repo',parent:works[i].id,title,note,date:works[i].date,status:j===3?'草稿':'已完成',tag:works[i].tag}));
 return [...works,...repos];
}

export { sampleCulture };
