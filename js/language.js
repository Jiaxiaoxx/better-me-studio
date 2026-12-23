// UI vocabulary only. Stored record fields and option values stay in their original language.
const pairs=`
本地数据读取失败，请先保留原始备份|Could not read local data. Keep the original backup.
其他窗口已修改数据，请刷新后重试|Another window changed this data. Refresh and try again.
本地存储已满，请缩小图片或导出备份|Local storage is full. Reduce image sizes or export a backup.
删除这条记录？|Delete this record?
请先调整关联记录|Update the linked records first.
请输入名称|Enter a name.
请输入 HTTP 或 HTTPS 链接|Enter an HTTP or HTTPS link.
请输入有效的 HTTP 或 HTTPS 地址|Enter a valid HTTP or HTTPS address.
观看日期请使用 YYYY-MM-DD|Use YYYY-MM-DD for viewing dates.
请选择所属作品|Choose the related work.
周期结束日期应晚于或等于开始日期|End date must be on or after the start date.
请选择 1.5 MB 以内的 PNG、WebP 或 JPEG|Choose a PNG, WebP or JPEG under 1.5 MB.
读取图片失败|Could not read the image.
CSV 引号不完整|Unclosed CSV quotation mark.
数据空间已切换，请重新选择文件|Workspace changed. Choose the file again.
Markdown 文件为空|The Markdown file is empty.
请选择 UTF-8 Markdown 文本|Choose a UTF-8 Markdown file.
CSV 缺少必需列|The CSV is missing required columns.
CSV 列数不一致|Inconsistent CSV column count.
请填写标题并选择关联作品|Enter a title and choose a related work.
记录格式不正确|Invalid record format.
五维分值超出范围|A dimension score is out of range.
备份格式不正确|Invalid backup format.
字段格式不正确|Invalid field format.
记录内容不正确|Invalid record content.
Excel 解析器加载失败|Could not load the Excel reader.
PDF 没有可提取的文字（扫描件需要 OCR）|No extractable text in this PDF. Scans require OCR.
工作簿没有可导入的数据|The workbook has no data to import.
记录配图|Record image
电影场景|Film scene
湖畔暮色|Lake at dusk
封面|cover
数据空间|Workspace
演示空间|Demo space
我的空间|My space
语言|Language
中文|Chinese
双语|Bilingual
模块导航|Module navigation
全局搜索|Global search
搜索作品、Repo、目标、笔记、任务…|Search works, Repos, goals, notes and tasks…
目标进度|Goal progress
工作安排|Work schedule
本地保存|Saved locally
示例数据|Sample data
示例|Example
本周学习趋势|Weekly learning trend
添加新任务|Add a new task
添加任务|Add task
学习记录|Study log
学习计划|Study plan
科目管理|Subjects
能力进度|Skill progress
学习成果|Learning achievements
有效学习投入|Effective learning time
有效学习|Effective learning
课程日历|Class calendar
备课记录|Lesson preparation
工作时长|Working time
工作收入|Work income
旅居基金|Travel fund
储蓄目标|Savings goal
月度预算|Monthly budget
待设目标|Set a goal
待评估|Awaiting assessment
本周习惯|Habits this week
本月收支|Monthly cash flow
收入|Income
支出|Expenses
本地数据|Local data
行动热力图|Activity heatmap
成长趋势|Growth trend
五维成长|Five growth dimensions
周期成长|Cycle growth
进行中目标|Active goals
个人成果|Achievements
人生足迹|Life milestones
最近五日|Last five days
最近 12 周|Last 12 weeks
本周期|This cycle
上一周期|Previous cycle
正在靠近的目标|Goals in progress
最近的成长印记|Recent milestones
查看全部目标|View all goals
查看成长档案|View archive
时间分布|Time breakdown
添加时长记录后显示|Add time entries to see a breakdown
尚未记录目标|No goals recorded yet
生活日志|Journal
睡眠|Sleep
运动|Exercise
饮食|Meals
心情|Mood
习惯|Habits
城市收藏|Saved cities
旅居灵感|Travel ideas
行程|Itinerary
旅行预算|Trip budget
远程工作准备|Remote work preparation
已整理|Organized
待整理|Inbox
工作时间|Work time
其他时间|Other time
设备使用|Device time
五日周期|Five-day cycle
周复盘|Weekly review
月复盘|Monthly review
自定义周期|Custom period
长期愿景|Long-term vision
阶段目标|Stage goal
里程碑|Milestone
AI 角色|AI role
作品 Repo|Work Repo
学习投入|Learning effort
能力进步|Skill growth
行动力与自律|Action & discipline
成果积累|Achievements
生活质量|Quality of life
周期自评|Cycle self-assessment
尚无周期自评|No cycle assessments yet
待补全五维评分|Incomplete assessment
完成周期自评后显示趋势|Complete a cycle assessment to see trends
来源 Repo|Source Repo
所属作品|Related work
观看记录|Viewing history
打开链接|Open link
写 Repo|Write Repo
收录至成长档案|Add to growth archive
管理储蓄|Manage savings
复制数据分析提示词|Copy analysis prompt
打开 ChatGPT|Open ChatGPT
显示全部日期|Show all dates
切换时间线|Timeline view
切换收藏墙|Gallery view
自动记录|Auto tracking
尚未连接|Not connected
还没有|No
，可用右上角「＋ 添加」开始。| yet. Select ＋ Add to begin.
外观与布局|Appearance and layout
主题|Theme
Apple 极简|Apple Minimal
奶油暖色|Warm Cream
清透海洋|Clear Ocean
首页卡片列数|Home card columns
GPT 快捷入口|GPT shortcut
保存 GPT 链接|Save GPT link
首页数据卡片|Home cards
上移|Move up
下移|Move down
完整 JSON 备份|Full JSON backup
导出 CSV|Export CSV
导出 Markdown|Export Markdown
导入 Excel、PDF、JSON、CSV 或 Markdown|Import Excel, PDF, JSON, CSV or Markdown
JSON 恢复会替换当前空间；CSV 按记录 ID 合并。Markdown 打开为待整理笔记，保存后可在灵感收纳箱查看。|Restoring JSON replaces this space. CSV merges by record ID. Markdown opens as a note you can save to Ideas.
Excel 按工作表、PDF 按文字页存入灵感收纳箱。扫描件需先 OCR。|Excel sheets and PDF pages with text are saved to Ideas. Scans require OCR first.
Obsidian、ChatGPT 数据同步、Codex、日历、ActivityWatch|Obsidian, ChatGPT sync, Codex, Calendar, ActivityWatch
本地数据无法读取，已暂停写入以保留数据。|Local data could not be read. Writes are paused to preserve your records.
编辑记录|Edit record
添加记录|Add record
分类|Category
名称|Name
周期开始|Period start
日期|Date
标签|Tags
备注|Notes
链接|Link
图片|Image
保存|Save
取消|Cancel
删除|Delete
观看日期（多次用逗号分隔）|Viewing dates (comma-separated)
书籍|Books
电影|Movies
纪录片|Documentaries
电视剧|TV series
音乐剧|Musicals
话剧|Plays
展览|Exhibitions
播客|Podcasts
作品类别|Genre
观看状态|Viewing status
想看|Wishlist
进行中|In progress
已完成|Completed
选择作品|Choose a work
创作状态|Writing status
草稿|Draft
周期结束|Period end
满分|Max
未知留空|Leave blank if unknown
没有匹配记录|No matching records
打开|Open
已保存|Saved
保存失败|Save failed
文件已导入|File already imported
导入完成|Import complete
已收录至成长档案|Added to growth archive
已收录|Already archived
提示词已复制|Prompt copied
任务|Task
上个月|Previous month
下个月|Next month
作品收藏|Collection
我的 Repo|My Repos
文化报告|Culture report
用书籍、电影、剧场与展览，丰富我的精神世界|Enrich my life through books, film, theatre and exhibitions
记录阅读、观影与观演的思考，让喜欢的作品留下更深的痕迹|Keep reflections on the works that stay with me
用数据回顾这一年的阅读、观影与观演，看看我的精神世界都去了哪里|A year in reading, film and performance
搜索作品、笔记、标签…|Search works, notes and tags…
搜索作品|Search works
状态：全部|All statuses
评分：全部|All ratings
标签：全部|All tags
评分|Rating
状态|Status
五星|Five stars
四星及以上|Four stars and up
添加作品|Add work
我的收藏|My collection
最近添加|Recently added
评分优先|Highest rated
作品名称|Title
暂无匹配作品|No matching works
返回作品收藏|Back to collection
编辑作品|Edit work
作品链接|Work link
已发布|Published
已收藏|Favorited
收藏|Favorites
新建 Repo|New Repo
编辑 Repo|Edit Repo
资料|Details
收录成长档案|Add to growth archive
关联作品|Related work
选择或新建一篇 Repo|Choose or create a Repo
暂无记录|No records yet
年度报告|Annual report
导出报告|Export report
阅读|Reading
观影|Watching
观演|Performances
收听|Listening
类型分布（共|Genre breakdown (
我的五星收藏|My five-star favorites
今年的关键词|Keywords of the year
创作统计|Writing statistics
存草稿|Save draft
发布|Publish
Repo 标题|Repo title
添加标签，以逗号分隔|Add tags, separated by commas
引用|Quote
列表|List
Repo 正文|Repo text
写下你的思考…|Write your thoughts…
预览|Preview
我的备注|My notes
暂无作品备注|No notes yet
请先添加关联作品|Add a related work first
继续编辑|Continue editing
已存为草稿|Draft saved
已发布到本地作品库|Published to the local library
自定义|Custom
排序|Sort order
年份|Year
作品|Work
项目成果|Project achievement
思想与创作|Thoughts and writing
阅读、观影、剧场与思想|Reading, film, theatre and ideas
自由工作|Independent work
城市旅居|City living
探索世界|Explore the world
私人文化档案|Personal cultural archive
旅居储蓄进度|Travel savings progress
篇待续 Repo|Repos in progress
部收藏|saved works
篇 Repo|Repos
位助手|assistants
个目标|goals
部作品|works
条记录|records
次记录|entries
年度文化报告|Annual culture report
时长分布|Time breakdown
记录|records
节课|classes
节|classes
条|entries
项|items
篇|articles
字|characters
星|stars
分|points
元|yuan
至|to
添加|Add
`.trim().split('\n').map(line=>line.split('|'));
const weekdays={一:'Mon',二:'Tue',三:'Wed',四:'Thu',五:'Fri',六:'Sat',日:'Sun'};
function localizer(base,getLang){
 const lex=new Map([...pairs,...base]);
 const pattern=new RegExp([...lex.keys()].sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
 const memo=new WeakMap(),attributes=new WeakMap();
 function message(s){
  const lang=getLang();if(lang==='zh'||!/[\u3400-\u9fff]/u.test(s))return s;
  const en=weekdays[s]||s.replace(pattern,k=>lex.get(k)).replace(/（/g,' (').replace(/）/g,')').replace(/，/g,', ');
  return en===s?s:lang==='both'?s+' · '+en:en;
 }
 function update(node){
  if(node.nodeType===Node.TEXT_NODE){
   const el=node.parentElement;
   if(!el||el.closest('script,style,template,textarea,[translate=no],#sidebar,#mobileNav'))return;
   const old=memo.get(node),source=old&&old.out===node.data?old.source:node.data;
   if(el.matches('option')&&!el.hasAttribute('value'))el.value=source;
   const out=message(source);
   if(node.data!==out)node.data=out;
   memo.set(node,{source,out});return;
  }
  if(node.nodeType!==Node.ELEMENT_NODE||node.matches('script,style,template,[translate=no],#sidebar,#mobileNav'))return;
  const attr=attributes.get(node)||{};
  for(const key of ['placeholder','aria-label','title','alt']){
   if(!node.hasAttribute(key))continue;
   const v=node.getAttribute(key),source=attr[key]?.out===v?attr[key].source:v,out=message(source);
   if(v!==out)node.setAttribute(key,out);attr[key]={source,out};
  }
  attributes.set(node,attr);for(const child of node.childNodes)update(child);
 }
 new MutationObserver(records=>{if(getLang()==='zh')return;for(const r of records){
  if(r.type==='characterData')update(r.target);else for(const n of r.addedNodes)update(n);
 }}).observe(document.body,{subtree:true,childList:true,characterData:true});
 return {update,message};
}

export { localizer };
