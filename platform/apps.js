function localDay(d=new Date()){return new Date(d.getTime()-60000*d.getTimezoneOffset()).toISOString().slice(0,10)}
function calendar(events){
 const escape=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[;,]/g,'\\$&'),date=d=>d.replaceAll('-','')
 let text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wattle Suite//EN','CALSCALE:GREGORIAN']
 for(let [name,day] of events){let end=new Date(day+'T00:00:00Z');end.setUTCDate(end.getUTCDate()+1)
 text.push('BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@wattlesuite','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+date(day),'DTEND;VALUE=DATE:'+date(end.toISOString().slice(0,10)),'SUMMARY:'+escape(name),'END:VEVENT')}
 text.push('END:VCALENDAR','');download('Wattle-calendar.ics',text.join('\r\n'),'text/calendar')
}
function planner(){
 popup('Plan my day');if(!Array.isArray(S.tasks))return make(body,'p','Wait for Iris to load and try again.')
 let tasks=S.tasks,open=tasks.filter(t=>!t.done),today=localDay()
 make(body,'p',open.length+' remaining · '+open.filter(t=>t.due&&t.due<today).length+' overdue. Dates are for planning, not automatic alerts.')
 let f=choices(body,['All active','Today or overdue','High priority','Completed']),search=field('Filter tasks or tags'),list=make(body,'div','');list.className='wide'
 async function sync(){await window.save('tasks');window.renderTasks();draw()}
 function draw(){
 list.replaceChildren()
 let rows=tasks.filter(t=>[!t.done,!t.done&&t.due&&t.due<=today,!t.done&&t.important,t.done][f.selectedIndex]&&(t.text+' '+(t.tag||'')).toLowerCase().includes(search.value.toLowerCase())).sort((x,y)=>Number(!!y.important)-Number(!!x.important)||(x.due||'z').localeCompare(y.due||'z'))
 if(!rows.length)make(list,'p','Nothing in this view.');for(let task of rows){let l=make(list,'article','');make(l,'strong',task.text);make(l,'p',[task.important?'High priority':'',task.due||'',task.tag||'',task.steps?.length?task.steps.filter(s=>s.done).length+'/'+task.steps.length+' steps':''].filter(Boolean).join(' · '))
 let row=bar(l);btn(row,task.done?'Reopen':'Complete',()=>{task.done=!task.done;sync()});btn(row,'Edit plan',()=>edit(task));for(let s of task.steps||[])btn(l,(s.done?'Done: ':'Next: ')+s.text,()=>{s.done=!s.done;sync()})}
 }
 function edit(task){popup('Task details');let name=field('Task',task.text),tag=field('Tag',task.tag||''),day=field('Due date',task.due||'','date'),pri=choices(body,['Standard priority','High priority']);pri.selectedIndex=Number(!!task.important);let step=field('Small steps, one per line',(task.steps||[]).map(s=>s.text).join('\n'),'area')
 btn(body,'Save plan',async()=>{if(!name.value.trim())return;const steps=step.value.split('\n').map(x=>x.trim()).filter(Boolean).map(text=>({text,done:!!task.steps?.find(s=>s.text===text)?.done}));Object.assign(task,{text:name.value.trim(),due:day.value,tag:tag.value,important:!!pri.selectedIndex,steps});if(!tasks.includes(task))tasks.unshift(task);await sync();planner()},'green')}
 f.onchange=search.oninput=draw;btn(body,'New task',()=>edit({id:uid(),text:'',done:false,t:Date.now()}),'green')
 btn(body,'Export dated tasks',()=>{let rows=tasks.filter(x=>!x.done&&x.due).map(x=>[x.text,x.due]);if(!rows.length)return alert('Give a task a due date first.');calendar(rows)})
 draw()
}
function bundleFiles(){
 popup('Batch organiser');make(body,'p','Choose original files. Preview renamed copies, group exact duplicates and download a ZIP. No originals are changed. Maximum 100 files and 12 MB combined.')
 let filesIn=field('Choose files','','file');filesIn.multiple=true
 let prefix=field('Prefix for copies'),format=choices(body,['Keep names','Number copies','Lower case','Replace spaces with hyphens']),dups=choices(body,['Keep all copies','Skip exact duplicates']),info=make(body,'p',''),items=make(body,'div','');items.className='wide'
 let batch=[],ready=[],job=0
 function draw(){items.replaceChildren();let used=new Set(),skipped=0;ready=[]
 batch.forEach(({f,data,duplicate},i)=>{if(duplicate&&dups.selectedIndex===1){skipped++;return}
 let n=(prefix.value+[f.name,String(i+1).padStart(3,'0')+'-'+f.name,f.name.toLowerCase(),f.name.replace(/\s+/g,'-')][format.selectedIndex]).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/^[. ]+|[. ]+$/g,'')||'file'
 let j=1,base=n;while(used.has(n.toLowerCase())||['__proto__','constructor','prototype'].includes(n))n=(j++)+'-'+base
 used.add(n.toLowerCase());ready.push([n,data]);make(items,'p',f.name+' → '+n+(duplicate?' · identical to '+duplicate:''))})
 info.textContent=ready.length+' files · '+batch.filter(x=>x.duplicate).length+' duplicate copies · '+skipped+' skipped'}
 filesIn.onchange=async()=>{let currentJob=++job,files=[...filesIn.files];batch=[];draw();if(files.length>100||files.reduce((s,f)=>s+f.size,0)>12000000)return info.textContent='Choose at most 100 files totalling 12 MB.'
 let seen=new Map(),temp=[];info.textContent='Comparing file contents…';try{for(let f of files){const data=new Uint8Array(await f.arrayBuffer()),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).join('.');temp.push({f,data,duplicate:seen.get(hash)});if(!seen.has(hash))seen.set(hash,f.name)}if(job===currentJob){batch=temp;draw()}}catch{info.textContent='Unable to compare files. Try a local copy.'}}
 prefix.oninput=format.onchange=dups.onchange=draw
 btn(body,'Download ZIP',()=>{if(!ready.length)return alert('Choose files first.');download('Organised-files.zip',zipSync(Object.fromEntries(ready),{level:1}),'application/zip')},'green')
}
function cinema(){
 popup('Movie night');let ctx=window.wattleCatalogue(),items=ctx.items,short=new Set(),list,queue
 make(body,'p','Based on '+items.length+' titles in the current filtered catalogue. Use Filters & Sort to change services and genres. Nothing is marked watched.')
 let view=choices(body,['Unwatched','On my watchlist','All matching titles']),kind=choices(body,['All types','Films','Series and anime']),find=field('Title or genre'),day=field('Movie night date',localDay(),'date')
 let count=make(body,'p',''),buttons=bar(body);queue=make(body,'div','');list=make(body,'div','');queue.className=list.className='wide'
 let pool=[]
 function draw(random=false){
 list.replaceChildren();queue.replaceChildren();pool=items.filter(x=>[!x.watched,x.want,true][view.selectedIndex]&&[true,x.type==='movie',x.type!=='movie'][kind.selectedIndex]&&(x.title+' '+x.genres.join(' ')).toLowerCase().includes(find.value.toLowerCase()))
 count.textContent=pool.length+' matches · '+short.size+' selected. '+(pool.length>20?'Showing the first 20. Narrow the search for more.':'')
 if(short.size){make(queue,'strong','Your shortlist');for(let x of short)btn(queue,'Remove '+x.title,()=>{short.delete(x);draw()})}
 for(let x of (random&&pool.length?[pool[Math.floor(Math.random()*pool.length)]]:pool.slice(0,20))){
 let a=make(list,'article','');make(a,'strong',x.title+' '+(x.year||''));make(a,'p',x.genres.join(' · '));let r=bar(a)
 btn(r,short.has(x)?'Remove':'Shortlist',()=>{short.has(x)?short.delete(x):short.add(x);draw()})
 btn(r,'Details',()=>{sub.close();panel.close();ctx.open(x.id)})}}
 view.onchange=kind.onchange=find.oninput=()=>draw()
 btn(buttons,'Surprise me',()=>draw(true),'green');btn(buttons,'Show matches',()=>draw())
 btn(buttons,'Calendar file',()=>{if(!short.size||!day.value)return alert('Choose titles and a date first.');calendar([['Movie night: '+[...short].map(x=>x.title).join(' / '),day.value]])})
 btn(buttons,'Save list',()=>{if(!short.size)return alert('Shortlist titles first.');download('Movie-night.txt',[...short].map(x=>x.title+' '+(x.year||'')).join('\n'),'text/plain')});draw()
}
const [appLabel,appAction,selector]=({Iris:['Plan my day',planner,'#tkList'],FileWorks:['Batch organiser',bundleFiles,'#toolsSel'],CineVault:['Movie night',cinema,'#btn-toggle-filters']})[app]||[]
if(selector){
 const place=document.querySelector(selector)
 if(place){const link=document.createElement('button');link.textContent=appLabel;link.id='suite-open';link.type='button';link.style.cssText='border-radius:12px;background:#13594f;color:white;font:600 14px system-ui;padding:8px 12px;min-height:44px;cursor:pointer;max-width:100%;white-space:normal;';if(app==='CineVault')place.parentElement.parentElement.after(link);else place.before(link)
 link.onclick=()=>{show('');panel.classList.add('secondary');sub.addEventListener('close',()=>{panel.classList.remove('secondary');panel.close()},{once:true});appAction()}}
}
