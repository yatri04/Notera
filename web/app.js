
const $=id=>document.getElementById(id);
const symbols={
 Explore:'<circle cx="12" cy="12" r="9"/><path d="M16 8L13.5 13.5L8 16L10.5 10.5Z"/>',
 Practice:'<path d="M4 16L16 4Q18 2 20 4T20 8L8 20L3 21ZM14 6L18 10M13 21H21"/>',
 'My library':'<path d="M4 4V20M9 4V20M14 5L20 19"/>',
 moon:'<path d="M20 14A9 9 0 0 1 10 3A9 9 0 1 0 20 14Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16L21 21"/>',
 arrow:'<path d="M4 12H20M13 5L20 12L13 19"/>',diag:'<path d="M5 19L19 5M6 5H19V18"/>',
 next:'<path d="M9 6L15 12L9 18"/>',down:'<path d="M6 9L12 15L18 9"/>',
 save:'<path d="M5 5Q5 3 7 3H17Q19 3 19 5V21L12 16L5 21Z"/>',
 book:'<path d="M12 6Q6 3 2 5V19Q6 17 12 20Q18 17 22 19V5Q18 3 12 6V20"/>'
};
function icon(name,n=20,fill=false){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+symbols[name]+'</svg>'}
function art(i,n=60){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 60 60" fill="'+paths[i][3]+'" stroke="#263d34" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+paths[i][4]+'</svg>'}
function colors(i){return 'style="--bg:'+paths[i][2]+';--accent:'+paths[i][3]+'"'}
symbols.close='<path d="M6 6L18 18M6 18L18 6"/>';
const pages={explore:'Explore',practice:'Practice',library:'My library'};
const freshData=()=>({saved:[],done:[],reviews:{},finishes:{},plan:[],minutes:15,focus:null,last:null,lang:'Python',dark:false});
let data=freshData();
let timer;
function say(text){$('status').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('status').textContent='',2200)}
function theme(){
 document.documentElement.classList.toggle('dark',data.dark);
 $('theme').innerHTML=icon(data.dark?'sun':'moon');
 $('theme').setAttribute('aria-label',data.dark?'Use light mode':'Use dark mode')
}
$('theme').onclick=()=>{data.dark=!data.dark;persist();theme()};
theme();
const all=c=>c.chapters.flatMap((ch,j)=>ch.topics.map((topic,k)=>({topic,j,k,id:[c.id,j,k].join('-')})));
const topics=catalog.flatMap(c=>all(c).map(t=>({...t,c})));
const find=id=>topics.find(t=>t.id===id);
const crumb=(...parts)=>'<div class="crumb"><a href="#explore">Explore</a>'+parts.map(([label,url])=>icon('next',15)+(url?'<a href="#'+url+'">'+label+'</a>':label)).join('')+'</div>';
const heading=(name,right='')=>'<div class="heading"><h2>'+name+'</h2>'+right+'</div>';
const link=(label,url)=>'<a class="link" href="#'+url+'">'+label+'</a>';
const title=(name,desc)=>'<h1 class="page">'+name+'</h1><p class="lead">'+desc+'</p>';
function bookmark(id,label){
 const on=data.saved.includes(id);
 return '<button class="icon" data-save="'+id+'" aria-label="'+(on?'Unsave ':'Save ')+label+'" aria-pressed="'+on+'">'+icon('save',21,on)+'</button>'
}
function item(c,t){
 let id=t?t.id:String(c.id),name=t?t.topic:c.title;
 return '<div class="item"><a href="#'+(t?'topic/':'course/')+id+'"><span class="block" '+colors(c.goal)+'>'+art(c.goal,34)+'</span><span><b>'+name+'</b><span class="faded">'+(t?c.title:paths[c.goal][0]+' · '+all(c).length+' topics')+'</span></span></a>'+bookmark(id,name)+'</div>'
}
function list(arr){return '<div class="list">'+arr.map(c=>item(c)).join('')+'</div>'}
function home(){
 return '<div class="hero"><div><h1>Your studies,<br><em>in one place.<svg viewBox="0 0 360 18" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14Q129 -6 348 9Q366 11 353 15Q166 5 5 18Z" fill="#f2bd51"/></svg></em></h1><p>Pick a topic, set aside a few minutes and know exactly what to revise next.</p><div class="search">'+icon('search',23)+'<input id="query" type="search" placeholder="Search a topic, subject or exam" aria-label="Search a topic, subject or exam" autocomplete="off" aria-controls="matches"><kbd>/</kbd><div id="matches" hidden></div></div></div>'+$('art').innerHTML+'</div>'+resume()+'<section>'+heading('Choose your path')+'<div class="grid">'+paths.map(([name,desc],i)=>'<a class="card" href="#paths/'+i+'" '+colors(i)+'><div class="cardtop">'+art(i)+'<small>'+catalog.filter(c=>c.goal===i).length+' subjects</small></div><h3>'+name+'</h3><p>'+desc+'</p></a>').join('')+'</div></section><section>'+heading('Explore subjects',link('View all','paths'))+list([0,3,6,10].map(i=>catalog[i]))+'</section>'
}
function tabs(arr,active,base){
 return '<div class="tabs">'+arr.map((x,i)=>'<a class="pill" href="#'+base+'/'+i+'" aria-current="'+(i===active)+'">'+x+'</a>').join('')+'</div>'
}
function browse(g){
 let i=Number.isInteger(+g)&&paths[g]?Number(g):-1;
 return crumb([i===-1?'All paths':paths[i][0]])+title(i===-1?'All study paths':paths[i][0],i===-1?'Choose a subject to see the topics in order.':paths[i][1])+tabs(paths.map(p=>p[0]).concat('All'),i===-1?4:i,'paths')+list(catalog.filter(c=>i===-1||c.goal===i))
}
function language(){return '<label for="lang">Practice language</label><select id="lang" aria-label="Language for code examples">'+['Python','C++','Java'].map(l=>'<option '+(data.lang===l?'selected':'')+'>'+l+'</option>').join('')+'</select>'}
function empty(iconName,h,p,btn=''){return '<div class="empty">'+icon(iconName,36)+'<h3>'+h+'</h3><p>'+p+'</p>'+btn+'</div>'}
function progress(c){
 let ids=all(c),n=ids.filter(t=>data.done.includes(t.id)).length;
 return '<progress aria-label="Revision progress" value="'+n+'" max="'+ids.length+'"></progress><span class="faded">'+n+' of '+ids.length+' topics revised</span>'
}
function course(c){
 return crumb([paths[c.goal][0],'paths/'+c.goal],[c.title])+'<div class="heading"><h1 class="page">'+c.title+'</h1>'+bookmark(String(c.id),c.title)+'</div><p class="lead">Start at the top or jump to a topic. Tick off what you’ve revised.</p><div class="layout"><div>'+c.chapters.map((ch,j)=>'<details '+(!j?'open':'')+'><summary><span class="num">0'+(j+1)+'</span>'+ch.name+icon('down')+'</summary>'+all(c).filter(t=>t.j===j).map(t=>'<div class="topic"><input type="checkbox" data-check="'+t.id+'" aria-label="Revised '+t.topic+'" '+(data.done.includes(t.id)?'checked':'')+'><a href="#topic/'+t.id+'">'+t.topic+'</a>'+bookmark(t.id,t.topic)+'</div>').join('')+'</details>').join('')+'</div><aside class="panel"><h3>Your revision</h3><div id="progress">'+progress(c)+'</div>'+(c.id===0?language():'')+'<p>Open any topic to start a timed session or add it to your plan.</p>'+link('Open practice plan','practice/'+c.id)+'</aside></div>'
}

// Each topic has a stable course, chapter and topic key.
const day=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
function displayDate(){return new Date().toLocaleDateString('en-IN',{weekday:'long',month:'long',day:'numeric'})}
function due(t){return data.reviews[t.id] && data.reviews[t.id]<=Date.now()}
function planned(){return data.plan.map(find).filter(Boolean)}
function upNext(){return planned()[0]||topics.find(due)||find(data.last)}
function action(label,url){return '<a class="action" href="#'+url+'">'+label+'</a>'}
function planButton(t){
 const added=data.plan.includes(t.id);
 return '<button class="outline" data-plan="'+t.id+'" aria-pressed="'+added+'">'+(added?'Remove from plan':'Add to plan')+'</button>'
}
function resume(){
 const t=find(data.focus?.id)||upNext();
 if(!t)return '';
 const intro=data.focus?'Focus session':data.plan.length?'Next in your plan':due(t)?'Ready for another look':'Last opened';
 return '<div class="callout"><div><span class="faded">'+intro+' · '+t.c.title+'</span><strong>'+t.topic+'</strong></div><div class="actions">'+link('My plan','practice')+action(data.focus?'Resume session':'Open topic','topic/'+t.id)+'</div></div>'
}
function planRow(t,remove=false){
 return '<div class="item"><a href="#topic/'+t.id+'"><span class="block" '+colors(t.c.goal)+'>'+art(t.c.goal,31)+'</span><span><b>'+t.topic+'</b><span class="faded">'+t.c.title+(due(t)?' · Review due':'')+'</span></span></a>'+(remove?'<button class="icon" data-plan="'+t.id+'" aria-label="Remove '+t.topic+' from plan">'+icon('close')+'</button>':planButton(t))+'</div>'
}
function mark(id,on){
 data.done=data.done.filter(x=>x!==id);
 if(on)data.done.unshift(id);
 if(!on)delete data.reviews[id];
 persist();
}
function remaining(f){return f.until?Math.max(0,Math.ceil((f.until-Date.now())/1000)):f.left}
function timeStr(s){return Math.floor(s/60).toString().padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function focusCard(t){
 const f=data.focus;
 if(f&&f.id!==t.id){
  const running=find(f.id);
  return '<div class="session focushero"><h2>One session at a time</h2><p>You have a session open for '+running.topic+'. Finish it before starting a new one.</p>'+action('Return to session','topic/'+f.id)+'</div>'
 }
 const secs=f?remaining(f):data.minutes*60;
 const running=f&&f.until&&secs;
 return '<div class="session focushero"><div class="meta" id="clock-label">'+(!f?'Focus timer':!secs?'Time’s up':running?'In progress':'Paused')+'</div><div class="clockbar"><div id="clock" class="clock" role="timer">'+timeStr(secs)+'</div>'+(!f?'<div class="actions">'+[5,15,25].map(n=>'<button class="outline" data-minutes="'+n+'" aria-pressed="'+(n===data.minutes)+'">'+n+' min</button>').join('')+'</div>':'')+'</div><progress id="clock-progress" aria-label="Time elapsed" value="'+((f?.total||secs)-secs)+'" max="'+(f?.total||secs)+'"></progress><div class="actions">'+(!f?'<button class="action" id="start">Start focus</button>':(secs?'<button class="action" id="pause">'+(running?'Pause':'Resume')+'</button>':'')+'<button class="outline" id="reset">Reset timer</button>')+'</div></div>'
}
function tick(){
 const f=data.focus;
 if(!f?.until||!$('clock')||!$('pause'))return;
 const left=remaining(f);
 $('clock').textContent=timeStr(left);
 $('clock-progress').value=f.total-left;
 if(!left){refresh();say('Time’s up. Choose when to review this topic.')}
}
setInterval(tick,500);
function topicPage(t){
 const c=t.c,group=all(c),next=group[group.findIndex(x=>x.id===t.id)+1];
 data.last=t.id;persist();
 const code=c.id===0;
 const checks=code?['Identify what makes this pattern useful.','Trace one example by hand.','Write a solution in '+data.lang+' and test an edge case.']:['Explain the idea in your own words.','Work through an example without looking it up.','Check your work and revisit the part you missed.'];
 const review=data.reviews[t.id];
 return crumb([c.title,'course/'+c.id],[c.chapters[t.j].name])+'<div class="heading"><h1 class="page">'+t.topic+'</h1>'+bookmark(t.id,t.topic)+'</div><div class="layout"><div class="content">'+focusCard(t)+'<div class="session"><h2>When should you revisit this?</h2><p>'+(review?(due(t)?'This topic is ready for review.':'Next review on '+new Date(review).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})+'.'):'Finish your session and set your next review.')+'</p><div class="actions">'+[[1,'Tomorrow'],[3,'In 3 days'],[7,'In a week']].map(([n,label])=>'<button class="outline" data-review="'+n+'">'+label+'</button>').join('')+'</div><div class="schedule"><button class="textbtn" data-review="0">Finish without scheduling a review</button></div></div></div><aside class="panel"><h3>Study checklist</h3><div class="session" style="border:0;padding:0"><ol>'+checks.map(x=>'<li>'+x+'</li>').join('')+'</ol></div>'+(code?language():'')+'<div class="schedule">'+planButton(t)+'<label class="check"><input type="checkbox" data-check="'+t.id+'" '+(data.done.includes(t.id)?'checked':'')+'> Mark as revised</label></div><div class="stats">'+(next?link('Next topic · '+next.topic,'topic/'+next.id):link('See all topics','course/'+c.id))+'</div>'+link('View practice plan','practice/'+c.id)+'</aside></div>'
}
function practice(id){
 const c=catalog[id]||find(data.last)?.c||catalog[0],queue=planned(),dueNow=topics.filter(due).filter(t=>!data.plan.includes(t.id));
 const first=find(data.focus?.id)||queue[0]||dueNow[0];
 const options=all(c).filter(t=>!data.plan.includes(t.id)).sort((a,b)=>Number(data.saved.includes(b.id))-Number(data.saved.includes(a.id)));
 const finishCount=Object.values(data.finishes).filter(x=>x===day()).length;
 return crumb(['Practice'])+title('Your study plan',displayDate()+' · '+finishCount+' '+(finishCount===1?'topic':'topics')+' revised today')+
 '<div class="layout"><div class="content">'+(first?'<div class="session focushero"><div class="meta">'+(data.focus?'Current session':'Up next')+'</div><h2 style="margin-top:10px">'+first.topic+'</h2><p>'+first.c.title+' · '+first.c.chapters[first.j].name+'</p>'+action(data.focus?'Return to timer':'Open session','topic/'+first.id)+'</div>':'')+
 (queue.length?'<div class="planlist">'+heading('In your plan · '+queue.length)+queue.map(t=>planRow(t,true)).join('')+'</div>':!first?'<div class="session focushero"><h2>Start with one topic.</h2><p>Pick a subject and add a topic. You can study for 5, 15 or 25 minutes and choose when to revisit it.</p>'+link('Browse study paths','paths')+'</div>':'')+
 (dueNow.length?'<div class="planlist">'+heading('Due for review')+dueNow.map(t=>planRow(t)).join('')+'</div>':'')+'</div>'+
 '<aside class="panel"><h3>Add a topic</h3><label for="subject">Subject</label><select id="subject">'+catalog.map(a=>'<option value="'+a.id+'" '+(c===a?'selected':'')+'>'+a.title+'</option>').join('')+'</select>'+
 (options.length?'<label for="pick">Topic</label><select id="pick">'+options.map(t=>'<option value="'+t.id+'">'+t.topic+(data.saved.includes(t.id)?' · Saved':'')+'</option>').join('')+'</select><div class="actions"><button class="action wide" id="addpick">Add to plan</button></div>':'<p>All topics in this subject are in your plan.</p>')+
 '<div class="schedule">'+link('Browse '+c.title,'course/'+c.id)+'</div></aside></div>'
}
function library(v){
 const i=[1,2].includes(+v)?+v:0;
 const reviews=Object.keys(data.reviews).filter(find).sort((a,b)=>data.reviews[a]-data.reviews[b]);
 const ids=[data.saved,data.done,reviews][i];
 const blank=[['Save your first topic','Use the bookmark on any subject or topic to find it here.'],['No topics revised yet','Tick a topic in a study path or finish a session to see it here.'],['No reviews scheduled','Finish a session and choose when you want to revisit the topic.']][i];
 return crumb(['My library'])+title('My library','Your saved topics, revision history and upcoming reviews.')+tabs(['Saved ('+data.saved.length+')','Revised ('+data.done.length+')','Reviews ('+reviews.length+')'],i,'library')+
 (ids.length?'<div class="list">'+ids.map(id=>{const t=find(id);return i===2?'<div class="session"><span class="meta">'+(due(t)?'Review due':new Date(data.reviews[id]).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}))+'</span><div class="sectionrow"><h3 style="margin:10px 0">'+t.topic+'</h3>'+link('Review','topic/'+id)+'</div><div class="sectionrow"><span class="faded">'+t.c.title+'</span><button class="textbtn" data-cancel="'+id+'">Unschedule</button></div></div>':t?item(t.c,t):item(catalog[id])}).join('')+'</div>':empty(i?'book':'save',blank[0],blank[1],action('Browse subjects','paths')))+
 '<div class="schedule"><div class="sectionrow"><div><h3 class="subheading" style="margin:0">Study data</h3><p class="faded">Take your plan and progress to another browser.</p></div><div class="actions"><button class="outline" id="export">Export backup</button><button class="outline" id="import">Merge backup</button><input hidden type="file" id="backup" accept="application/json,.json"></div></div></div>'
}

function route(){
 const [page,id,view]=location.hash.slice(1).split('/'),active=pages[page]?page:'explore';
 document.querySelector('nav').innerHTML=Object.entries(pages).map(([k,v])=>'<a href="#'+k+'" '+(k===active?'aria-current="page"':'')+'>'+icon(v,18)+v+'</a>').join('');
 $('main').innerHTML=(page==='paths'?browse(id):page==='course'&&catalog[id]?.chapters?course(catalog[id]):page==='topic'&&find(id)?topicPage(find(id)):page==='library'?library(id):page==='practice'?practice(catalog[id]?.chapters?id:undefined):home())+'<footer><span>Notera</span>'+link('All study paths','paths')+'</footer>';
 document.title=($('main').querySelector('.page')?.textContent||'Study paths')+' | Notera';
 if($('query'))search();
 window.scrollTo(0,0);
}
function search(){
 const field=$('query'),box=$('matches');
 const options=[...paths.map(([name],i)=>[name,'Study path','paths/'+i]),...catalog.map(c=>[c.title,paths[c.goal][0],'course/'+c.id]),...topics.map(t=>[t.topic,t.c.title+' · '+t.c.chapters[t.j].name,'topic/'+t.id])];
 let cursor=-1;
 function update(){
  const q=field.value.trim().toLowerCase();
  cursor=-1;box.hidden=!q;
  const aliases={dbms:'database management',os:'operating systems',cn:'computer networks',coa:'computer organisation','data structures and algorithms':'dsa patterns',math:'mathematics'};
  const terms=Object.hasOwn(aliases,q)?[q,aliases[q]]:[q];
  const rank=([label])=>Number(terms.some(term=>label.toLowerCase().includes(term)));
  const matches=options.filter(([a,b])=>terms.some(term=>(a+' '+b).toLowerCase().includes(term))).sort((a,b)=>rank(b)-rank(a)).slice(0,12);
  box.innerHTML=matches.map(([a,b,url])=>'<a href="#'+url+'">'+a+'<small>'+b+'</small></a>').join('')||'<p>No matches yet. Try “arrays” or “GATE”.</p>';
 }
 field.oninput=field.onfocus=update;
 field.onkeydown=e=>{
  if(e.key==='Escape'){box.hidden=true;field.blur();return}
  const links=[...box.querySelectorAll('a')];
  if(!links.length||box.hidden)return;
  if(e.key==='Enter'){links[Math.max(0,cursor)].click();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();cursor=(cursor+(e.key==='ArrowDown'?1:cursor===-1?0:-1)+links.length)%links.length;
  links.forEach((a,i)=>a.classList.toggle('active',i===cursor));links[cursor].scrollIntoView({block:'nearest'});
 }
 field.closest('.search').onfocusout=e=>{if(!e.currentTarget.contains(e.relatedTarget))box.hidden=true}
}
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&$('query')&&document.activeElement!==$('query')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();$('query').focus()}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-save]');
 if(!b)return;
 const id=b.dataset.save,t=find(id),was=data.saved.includes(id);
 data.saved=was?data.saved.filter(x=>x!==id):[id,...data.saved];
 say(was?'Removed from My library':'Saved to My library');persist();
 if(/^#(library|practice)/.test(location.hash)){const y=scrollY;route();window.scrollTo(0,y)}
 else {b.outerHTML=bookmark(id,t?t.topic:catalog[id].title);document.querySelector('[data-save="'+id+'"]')?.focus({preventScroll:true})}
});

function refresh(){
 const y=window.scrollY;route();window.scrollTo(0,y);
}
function togglePlan(id){
 const has=data.plan.includes(id);
 data.plan=has?data.plan.filter(x=>x!==id):[...data.plan,id];
 persist();refresh();say(has?'Removed from plan':'Added to your study plan')
}
function exportData(){
 const {saved,done,plan,reviews,finishes}=data;
 const blob=new Blob([JSON.stringify({notera:1,saved,done,plan,reviews,finishes},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.download='notera-progress.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
async function mergeBackup(file){
 if(!file)return;
 try{
  if(file.size>500000)throw Error();
  const doc=JSON.parse(await file.text());
  if(doc.notera!==1)throw Error();
  const merged={...data};
  for(const key of ['plan','saved','done']){
   if(!Array.isArray(doc[key])||!doc[key].every(x=>typeof x==='string'&&(find(x)||key==='saved'&&catalog.some(c=>String(c.id)===x))))throw Error();
   merged[key]=Array.from(new Set([...data[key],...doc[key]]))
  }
  for(const key of ['reviews','finishes']){
   if(!doc[key]||typeof doc[key]!=='object'||Array.isArray(doc[key]))throw Error();
   for(const [k,v] of Object.entries(doc[key])){
    if(!find(k)||(key==='reviews'?!(Number.isSafeInteger(v)&&v>0&&v<8640000000000000):typeof v!=='string'||!/^\d{4}-\d{1,2}-\d{1,2}$/.test(v)))throw Error()
   }
   merged[key]={...doc[key],...data[key]}
  }
  data=merged;persist();refresh();say('Backup merged with your library.')
 }catch{say('Choose a valid Notera backup. Your data is unchanged.')}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const t=find(location.hash.split('/')[1]);
 if(b.id==='export')return exportData();
 if(b.id==='import')return $('backup').click();
 if(b.id==='addpick')return togglePlan($('pick').value);
 if(b.dataset.plan)return togglePlan(b.dataset.plan);
 if(b.dataset.cancel){delete data.reviews[b.dataset.cancel];persist();refresh();say('Review removed');return}
 if(!t)return;
 if(b.dataset.minutes)data.minutes=+b.dataset.minutes;
 else if(b.id==='start'){
  const total=data.minutes*60;
  data.focus={id:t.id,total,until:Date.now()+total*1000,left:total}
 }else if(b.id==='pause'){
  const f=data.focus;
  if(f.until){f.left=remaining(f);f.until=0}
  else f.until=Date.now()+f.left*1000
 }else if(b.id==='reset')data.focus=null;
 else if(b.dataset.review!==undefined){
  const n=+b.dataset.review;
  if(data.focus?.id===t.id)data.focus=null;
  data.plan=data.plan.filter(id=>id!==t.id);
  data.finishes[t.id]=day();
  if(n){const next=new Date();next.setDate(next.getDate()+n);next.setHours(0,0,0,0);data.reviews[t.id]=next.getTime()}
  else delete data.reviews[t.id];
  mark(t.id,true);say(n?'Revised · Review scheduled':'Session complete');location.hash='practice/'+t.c.id;return
 }else return;
 persist();refresh()
});
document.addEventListener('change',e=>{
 const el=e.target,id=el.dataset.check;
 if(id){
  if(el.checked)data.finishes[id]=day();else delete data.finishes[id];
  mark(id,el.checked);
  if($('progress'))$('progress').innerHTML=progress(find(id).c);
  if(location.hash.startsWith('#topic/'))refresh();
  say(el.checked?'Marked as revised':'Removed from revised topics')
 }else if(el.id==='lang'){data.lang=el.value;persist();if(location.hash.startsWith('#topic/'))refresh();say('Language set to '+el.value)}
 else if(el.id==='subject')location.hash='practice/'+el.value;
 else if(el.id==='backup'){mergeBackup(el.files[0]);el.value=''}
});
