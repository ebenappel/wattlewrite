import spell from 'nspell';
import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate';
import aff from './node_modules/dictionary-en-au/index.aff';
import dic from './node_modules/dictionary-en-au/index.dic';
import layout from './layout.html';
import style from './style.css';
import logo from './site/wattle.svg';
import animation from './build/logo.webp';
import still from './site/icon.png';
const standalone=!!document.querySelector('meta[name=wattle-studio]'),app=standalone?'WattleWrite':document.title.includes('CineVault')?'CineVault':document.title.includes('FileWorks')?'FileWorks':'Iris';
const host=document.createElement('div');host.id='wattle-studio';document.body.append(host);
const root=host.attachShadow({mode:'open'});root.innerHTML='<style>'+style+'</style>'+layout.replace('__LOGO__',standalone?'<picture><source media="(prefers-reduced-motion: reduce)" srcset="'+still+'"><img width="48" height="48" alt="" src="'+animation+'"></picture>':logo);
const q=s=>root.querySelector(s),id=s=>q('#'+s),ed=id('editor'),panel=id('panel'),sub=id('sub'),body=id('body'),box=id('content'),title=id('title'),goal=id('goal'),pen=id('pen');
const store='wattle-v1:'+app+':',get=(key,d)=>{try{return JSON.parse(localStorage.getItem(store+key))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(store+k,JSON.stringify(v));return true}catch{status('Storage full or blocked. Export a copy.');return false}};
const status=t=>id('status').textContent=t,click=(s,f)=>id(s).onclick=f,make=(p,tag,t)=>{let x=document.createElement(tag);x.textContent=t;p.append(x);return x},btn=(p,t,f,c='')=>{let b=make(p,'button',t);b.className=c;b.onclick=f;return b},bar=p=>{let x=make(p,'div','');x.className='bar';return x};
let lang,target,original,last,tab='Review',timer,working,anchor,undo=[],redo=[],ignore=new Set(),drafts=get('drafts',[]),words=get('words',['Iris','FileWorks','CineVault','WattleWrite']),mode=get('mode',{}),current='',ticker,end=0;
const rules={teh:'the',recieve:'receive',recieved:'received',adress:'address',dont:"don't",doesnt:"doesn't",didnt:"didn't",isnt:"isn't",wont:"won't",im:"I'm",ive:"I've",youre:"you're",theyre:"they're",wierd:'weird',seperate:'separate',definately:'definitely',alot:'a lot',untill:'until',becuase:'because',tommorow:'tomorrow',occured:'occurred',thier:'their',freind:'friend',calender:'calendar',recomend:'recommend',sucess:'success',enviroment:'environment',grammer:'grammar',langauge:'language',intresting:'interesting',color:'colour',colors:'colours',favorite:'favourite',favorites:'favourites',center:'centre',organize:'organise',organized:'organised',realize:'realise',behavior:'behaviour',traveling:'travelling',analyze:'analyse',apologize:'apologise',neighbor:'neighbour',honor:'honour',programing:'programming'};
const simple={'in order to':'to','at this point in time':'now','due to the fact that':'because','in the event that':'if','a large number of':'many','make a decision':'decide','prior to':'before','utilise':'use','in relation to':'about','at the present time':'now','as soon as possible':'soon','for the purpose of':'for','in my personal opinion':'in my opinion','on a daily basis':'daily','subsequent to':'after','has the ability to':'can','in spite of the fact that':'although','it is important to note that':'note that'};
const caps=(w,v)=>/^[A-Z]/.test(w)?v[0].toUpperCase()+v.slice(1):v;
function inspect(t,full=true){
 const list=[],special=new Set(words.map(x=>x.toLowerCase())),seen=new Set();
 if(full&&!lang)lang=spell(aff,dic);
 const limit=goal.value==='Plain English'?16:goal.value==='Academic'?32:24;
 const protectedZones=[];for(let m of t.matchAll(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+|\x60{1,3}[^\x60]*\x60{1,3}/gi))protectedZones.push([m.index,m.index+m[0].length]);
 const add=(m,type,to,hint='',safe=false,at=m.index,raw=m[0])=>{
 if(list.length>=120||raw===to||special.has(raw.toLowerCase())||ignore.has(type+raw)||protectedZones.some(([a,b])=>at<b&&at+raw.length>a))return;
 if(raw.split(/\s+/).some(w=>special.has(w.toLowerCase()))&&to!=null)return;
 list.push({type,to,hint,safe,at,raw})};
 for(let m of t.matchAll(/\b[A-Za-z]+(?:['’][a-z]+)?\b/g)){
 const w=m[0],l=w.toLowerCase();if(special.has(l)||w===w.toUpperCase()&&w.length>1)continue;
 if(Object.hasOwn(rules,l))add(m,'Spelling / AU',caps(w,rules[l]));
 else if(w==='i')add(m,'Capital','I','',true);
 else if(full&&w.length>=3&&w.length<=27&&!seen.has(l)&&!/[a-z][A-Z]/.test(w)&&!lang.correct(w.replaceAll('’',"'"))){seen.add(l);add(m,'Dictionary',null,'Check spelling or add a name.')}
 }
 function run(re,type,fn,hint='',safe=false){for(let m of t.matchAll(re))add(m,type,fn(m),hint,safe)}
 run(/\b(the|a|of|is|to|it|my|and|for|you|in|that|this|on)\s+\1\b/gi,'Repeat',m=>m[1]);
 run(/(?<=\S)[ \t]{2,}(?=\S)/g,'Extra spaces',()=> ' ','Use one space.',true);
 run(/[ \t]+([,.!?;:])/g,'Punctuation',m=>m[1],'Remove the preceding space.',true);
 run(/[,!?](?=[a-zA-Z])/g,'Spacing',m=>m[0]+' ','Add a space.',true);
 run(/\b(he|she|it) (are|have|do|were)\b/gi,'Agreement',m=>m[1]+' '+({are:'is',have:'has',do:'does',were:'was'})[m[2].toLowerCase()]);
 run(/\b(they|we|you) (is|has|was|does)\b/gi,'Agreement',m=>m[1]+' '+({is:'are',has:'have',was:'were',does:'do'})[m[2].toLowerCase()]);
 run(/\b(should|could|would|might|must) of\b/gi,'Verb phrase',m=>m[1]+' have');
 run(/\ba (apple|hour|example|idea|event|option|email|opportunity|issue)\b/gi,'Article',m=>caps(m[0],'an '+m[1]));
 run(/\b(your|their) (going|doing|trying|working|welcome|ready)\b/gi,'Check meaning',m=>caps(m[0],(m[1].toLowerCase()==='your'?"you're":"they're")+' '+m[2]));
 for(const m of t.matchAll(/(?:^|[.!?]\s+|\n)([a-z])/g))add(m,'Sentence start',m[1].toUpperCase(),'',false,m.index+m[0].length-1,m[1]);
 if(mode.clarity!==false)run(new RegExp('\\b('+Object.keys(simple).join('|')+')\\b','gi'),'Concise',m=>caps(m[0],simple[m[0].toLowerCase()]));
 if(mode.passive!==false)run(/\b(?:is|are|was|were|been|be|being)\s+(?:\w+ed|written|made|seen|taken|given|done|sent|shown|built)\b/gi,'Possible passive voice',()=>null,'Consider naming who does the action.');
 run(/\b(?:very|really|extremely|basically|literally|obviously|actually)\b/gi,'Emphasis',()=>null,'Keep only if this adds meaning.');
 run(/[^.!?\n]{65,}[.!?]?/g,'Sentence length',m=>m[0].trim().split(/\s+/).length>limit?null:m[0],'Consider two shorter sentences.');
 if(goal.value==='Professional'||goal.value==='Academic')run(/\b(?:gonna|wanna|kinda|stuff|things|awesome|lol)\b/gi,'Register',()=>null,'Try more precise wording.');
 if(goal.value==='Friendly')run(/\b(?:immediately|obviously|you must|as stated previously)\b/gi,'Tone',()=>null,'Consider a softer request.');
 if(full){
 run(/\b(could|would|should|might|must) (?:has|had) been\b/gi,'Verb phrase',m=>m[1]+' have been');
 run(/\b(each|one|either|neither) of (the|these|those|our|your) ([a-z]+s) (are|have|were)\b/gi,'Agreement',m=>m[1]+' of '+m[2]+' '+m[3]+' '+({are:'is',have:'has',were:'was'})[m[4].toLowerCase()],'Check the singular subject.');
 run(/\bless (people|items|mistakes|days|hours|words|problems|options)\b/gi,'Countable noun',m=>caps(m[0],'fewer '+m[1]));
 run(/\b(?:revert back|return back|repeat again|advance planning|future plans|end result|final outcome|basic fundamentals|close proximity|free gift|past history|unexpected surprise)\b/gi,'Redundancy',m=>caps(m[0],m[0].toLowerCase().replace(/ back$| again$|advance |future |end |final |basic |close |free |past |unexpected /g,'')),'The second idea may already be implied.');
 for(const pair of [['e-mail','email'],['web site','website'],['on-line','online'],['co-operation','cooperation'],['per cent','percent'],['organisation','organization'],['wellbeing','well-being'],['health care','healthcare']]){
 const [a,b]=pair.map(x=>[...t.matchAll(new RegExp('\\b'+x+'\\b','ig'))]);if(a.length&&b.length)for(let m of (a[0].index<b[0].index?b:a))add(m,'Consistency',caps(m[0],a[0].index<b[0].index?pair[0]:pair[1]),'Match the first form used in this section.')}
 for(let [a,b] of get('stylePairs',[])){for(let m of t.matchAll(new RegExp('(?<![\\p{L}\\p{N}])'+a.replace(/[.*+?^{}$()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','giu')))add(m,'My style',b,'Personal wording preference.')}
 }
 return list.sort((a,b)=>a.at-b.at);
}
function check(t){for(let n=0;n<4;n++){let s=t,last=t.length;for(let i of inspect(t,false).reverse()){if(i.to==null||i.at+i.raw.length>last)continue;s=s.slice(0,i.at)+i.to+s.slice(i.at+i.raw.length);last=i.at}if(s===t)break;t=s}return {text:t}}
function snapshot(){if(undo.at(-1)!==ed.value)undo.push(ed.value);if(undo.length>30)undo.shift();redo=[]}
function set(t,history=true){if(history)snapshot();ed.value=t;update();render()}
function update(){let n=(ed.value.match(/\S+/g)||[]).length;id('stats').textContent=n+(mode.target?' / '+mode.target:'')+' words · '+ed.value.length+' characters · '+Math.ceil(n/210)+' min';id('undo').disabled=!undo.length;id('redo').disabled=!redo.length;clearTimeout(working);if(mode.auto&&standalone)working=setTimeout(()=>save(false),1800)}
function undoStep(a,b){if(a.length){b.push(ed.value);set(a.pop(),false)}}
click('undo',()=>undoStep(undo,redo));click('redo',()=>undoStep(redo,undo));
ed.onbeforeinput=()=>{if(!anchor||Date.now()-anchor>1200)snapshot();anchor=Date.now()};
ed.oninput=()=>{update();clearTimeout(timer);timer=setTimeout(render,650)};
function editItem(i,s){if(ed.value.slice(i.at,i.at+i.raw.length)!==i.raw){render();return}set(ed.value.slice(0,i.at)+s+ed.value.slice(i.at+i.raw.length));status('Edit applied · Undo is available.')}
function render(){
 clearTimeout(timer);box.replaceChildren();root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 if(tab==='Library'){library();return}
 const t=ed.value;if(!t.trim()){make(box,'h2','A second pair of eyes');make(box,'p','Start a draft to see spelling, grammar and clarity suggestions here. You decide what changes.');btn(box,'Browse templates',templates);return}
 if(tab==='Insights'){insights(t);return}
 let from=Math.min(reviewPage,Math.floor((t.length-1)/40000))*40000;
 if(t.length>40000){let row=bar(box);for(let i=0;i<t.length;i+=40000)btn(row,'Part '+(1+i/40000),()=>{reviewPage=i/40000;render()},i===from?'green':'')}
 const all=inspect(t.slice(from,from+40000)).map(x=>({...x,at:x.at+from}));
 let issues=all;
 if(all.length){let f=make(box,'select','');f.setAttribute('aria-label','Filter suggestions');for(let k of ['All suggestions',...new Set(all.map(x=>x.type))])make(f,'option',k);if([...f.options].some(o=>o.value===category))f.value=category;else category='All suggestions';f.onchange=()=>{category=f.value;render()};if(category!=='All suggestions')issues=all.filter(i=>i.type===category)}
 make(box,'h2',issues.length?issues.length+(issues.length===120?'+':'')+' to review':'No further flags');
 if(t.length>40000)make(box,'p','Reviewing characters '+(from+1)+' to '+Math.min(t.length,from+40000)+'. Check sentences at section boundaries manually.');
 if(!issues.length)make(box,'p','No issues found by these rules. Read once more for meaning.');
 const safe=issues.filter(i=>i.safe);if(safe.length)btn(box,'Fix spacing & capitals ('+safe.length+')',()=>{let s=t;for(let i of safe.reverse())s=s.slice(0,i.at)+i.to+s.slice(i.at+i.raw.length);set(s)});
 for(let i of issues){let a=make(box,'article','');make(a,'strong',i.type);let p=make(a,'p',t.slice(Math.max(0,i.at-20),i.at));make(p,'mark',i.raw.slice(0,95));p.append(t.slice(i.at+i.raw.length,i.at+i.raw.length+20));
 if(i.hint)make(a,'p',i.hint);let b=bar(a);
 if(i.to!=null)btn(b,'Use “'+i.to+'”',()=>editItem(i,i.to),'green');
 if(i.type==='Dictionary'){btn(b,'Suggest',e=>{e.target.remove();let choices=i.raw.length<=19?lang.suggest(i.raw).slice(0,4):[];if(!choices.length)make(a,'p','No close match. Edit the word directly.');choices.forEach(w=>btn(b,w,()=>editItem(i,w),'green'))});btn(b,'Learn',()=>{words.push(i.raw);put('words',words);render()})}
 btn(b,'Find',()=>{ed.focus();ed.setSelectionRange(i.at,i.at+i.raw.length);ed.scrollTop=Math.max(0,ed.scrollHeight*i.at/Math.max(1,t.length)-60)});btn(b,'Ignore',()=>{ignore.add(i.type+i.raw);render()})}
}
function insights(t){
 const w=t.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[],n=w.length||1,sent=t.split(/[.!?\n]+/).filter(s=>s.trim()),s=sent.length||1,sy=w.reduce((a,b)=>a+Math.max(1,(b.replace(/e$/,'').match(/[aeiouy]+/g)||[]).length),0),score=Math.round(206.835-1.015*n/s-84.6*sy/n);
 const f=new Map();w.forEach(k=>{if(k.length>4)f.set(k,(f.get(k)||0)+1)});
 make(box,'h2','Reading profile');make(box,'p','Estimated reading ease '+score+' · '+(score>=70?'conversational':score>=50?'moderate':'dense')+'. Approximate English syllable count, not a grade.');
 for(let s1 of [sent.length+' sentences · '+(n/s).toFixed(1)+' words per sentence',new Set(w).size+' different words · '+Math.ceil(n/140)+' min speaking','Tone signals: '+(/[!]{2,}|\b(must|immediately)\b/i.test(t)?'emphatic':/\b(please|thanks|appreciate|kindly)\b/i.test(t)?'courteous':/\?/.test(t)?'inquiring':'neutral'),'Often repeated: '+([...f].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x.join(' × ')).join(', ')||'none')])make(box,'p',s1);
 make(box,'h3','Sentence rhythm');for(let v of sent.slice(0,24)){let c=v.trim().split(/\s+/).length,b=make(box,'div',c+' words');b.style.cssText='padding:3px 8px;border-radius:6px;font-size:13px;margin:4px 0;background:var('+(c>24?'--soft':'--mint')+');width:'+Math.min(100,32+c*2)+'%'}
}
function choose(t){tab=t;render();if(innerWidth<850)q('aside').scrollIntoView({behavior:'instant'})}
root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>choose(b.dataset.tab));goal.onchange=render;click('analyse',()=>{panel.classList.remove('quiet');id('focus').textContent='Focus';choose('Review')});
function save(manual=true){clearTimeout(working);if(!ed.value.trim())return status('Nothing to save.');if(!current)current=crypto.randomUUID();const old=drafts.find(x=>x.id===current),versions=old?.versions?.slice()||[];if(old&&old.text!==ed.value)versions.unshift(old.text);
 const doc={id:current,title:title.value,text:ed.value,date:Date.now(),versions:versions.slice(0,4),star:!!old?.star,group:old?.group||''};let next=[doc,...drafts.filter(x=>x.id!==current)];if(put('drafts',next)){drafts=next;status('Saved on this device.');if(manual)choose('Library')}}
function change(t='',n='Untitled draft',key=''){if(ed.value&&ed.value!==drafts.find(d=>d.id===current)?.text&&!confirm('Replace the current text? You can use Undo.'))return false;current=key;title.value=n;ignore.clear();tab='Review';set(t);return true}
function library(){make(box,'h2','Local drafts');make(box,'p','Stored in this browser or app, not synced. Export important copies.');let filter=make(box,'input','');filter.placeholder='Search drafts or groups';let group=make(box,'div','');
 function show(){group.replaceChildren();for(let d of [...drafts].sort((a,b)=>Number(b.star)-Number(a.star))){if(![d.title,d.group,d.text].join(' ').toLowerCase().includes(filter.value.toLowerCase()))continue;
 let a=make(group,'article','');make(a,'strong',d.title);make(a,'p',(d.group||'Unfiled')+' · '+new Date(d.date).toLocaleString('en-AU'));let row=bar(a);btn(row,'Open',()=>change(d.text,d.title,d.id));btn(row,d.star?'Unpin':'Pin',()=>{d.star=!d.star;put('drafts',drafts);show()});btn(row,'Group',()=>{d.group=prompt('Group name',d.group)||d.group;put('drafts',drafts);show()});if(d.versions.length)btn(row,'History',()=>{popup('Earlier versions');d.versions.forEach((t,i)=>btn(body,'Version −'+(i+1)+': '+t.slice(0,55),()=>{sub.close();change(t,d.title,d.id)}))});btn(row,'Delete',()=>{if(confirm('Delete this saved draft and its history?')){drafts=drafts.filter(x=>x!==d);if(current===d.id)current='';put('drafts',drafts);show()}})}}
 filter.oninput=show;show()}
function popup(s){body.replaceChildren();id('heading').textContent=s;if(!sub.open)sub.showModal()}
click('back',()=>sub.close());click('stamp',()=>save());click('new',()=>change());click('copy',async()=>{try{await navigator.clipboard.writeText(ed.value);status('Copied.')}catch{ed.select();status('Select Copy to finish.')}});
click('sample',()=>change("i recieved your email yesterday,thanks for the the update. We was planning to organise a meeting in order to discuss the proposal and the next steps for everyone involved in the project.\n\nCould you send me your favorite option?",'Example · project update'));
const snippets={'Polite email':'Hello [name],\n\nThank you for your message. I am writing about [topic].\n\nCould you please [request] by [date]?\n\nKind regards,\n[name]','Quick plan':'Today’s priority:\n\nSmallest next step:\n\nWhat can wait:\n\nTime to check in:','Request support':'I need help with [task].\n\nI have tried [steps].\n\nPlease reply with one clear step at a time.','File handover':'File name:\nVersion:\nWhat changed:\nChecks completed:\nRemaining work:','Film review':'Title:\nWatched on:\nMy rating:\n\nWhat worked:\nWhat could improve:\nWho might enjoy it:\n\nSpoilers below:','Meeting notes':'Date:\nPeople:\nDecision:\nActions and owners:\nNext meeting:','Personal letter':'Dear [name],\n\n[Main message]\n\nWith best wishes,\n[name]'};
function templates(){popup('Templates');Object.entries(snippets).forEach(([n,t])=>btn(body,n,()=>{sub.close();change(t,n)}))}
function download(name,data,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function docx(s){return zipSync({'[Content_Types].xml':strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'),'_rels/.rels':strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),'word/document.xml':strToU8('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+s.split('\n').map(l=>'<w:p><w:r><w:t xml:space="preserve">'+esc(l)+'</w:t></w:r></w:p>').join('')+'</w:body></w:document>')})}
click('export',()=>{popup('Export a copy');let n=title.value.replace(/[^\w .-]/g,'_')||'Draft',t=ed.value,h='<!doctype html><meta charset=utf-8><title>'+esc(n)+'</title><article style="white-space:pre-wrap;font:18px/1.65 Georgia;margin:6%">'+esc(t)+'</article>';
 for(let [k,m]of [['txt','text/plain'],['md','text/markdown'],['html','text/html'],['docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document']])btn(body,k.toUpperCase(),()=>{download(n+'.'+k,k==='docx'?docx(t):k==='html'?h:t,m);sub.close()});
 btn(body,'Print / PDF',()=>{sub.close();if(window.mobileQueue)return window.mobileQueue.push({html:h});const w=open('','_blank');if(!w)return status('Allow the print window.');w.opener=null;w.document.write(h);w.document.close();w.focus();setTimeout(()=>w.print(),300)});
 btn(body,'Email draft',()=>{if(t.length>1800)return status('Copy long drafts instead.');location.href='mailto:?subject='+encodeURIComponent(n)+'&body='+encodeURIComponent(t)});
 if(navigator.share)btn(body,'Share',()=>navigator.share({title:n,text:t}).catch(()=>{}));
 make(body,'p','Word import and export preserve plain paragraphs only. Save to Google Drive through the device save chooser where available.')});
async function load(f){try{if(!f||f.size>8000000)throw Error('Choose a file under 8 MB.');let t;if(/\.docx$/i.test(f.name)){
 const z=unzipSync(new Uint8Array(await f.arrayBuffer()),{filter:x=>x.name==='word/document.xml'&&x.originalSize<10000000});if(!z['word/document.xml'])throw Error('No readable Word document.');let doc=new DOMParser().parseFromString(strFromU8(z['word/document.xml']),'application/xml');t=Array.from(doc.getElementsByTagNameNS('*','p'),p=>p.textContent).join('\n')}
 else if(/\.(txt|md|html?|log|json|csv)$/i.test(f.name)||f.type.startsWith('text/')){t=await f.text();if(/\.html?$/i.test(f.name)){let tmp=document.createElement('template');tmp.innerHTML=t;tmp.content.querySelectorAll('script,style').forEach(x=>x.remove());t=tmp.content.textContent}}
 else throw Error('Open this type in FileWorks.');if(t.length>300000)throw Error('Split files over 300,000 characters.');change(t,f.name.replace(/\.[^.]+$/,''))}catch(e){status(e.message)}}
click('openFile',()=>id('file').click());id('file').onchange=e=>{load(e.target.files[0]);e.target.value=''};
click('focus',()=>{id('focus').textContent=panel.classList.toggle('quiet')?'Exit focus':'Focus'});
click('timer',()=>{if(ticker){clearInterval(ticker);ticker=0;id('timer').textContent='15:00';return}end=Date.now()+900000;id('timer').textContent='Running';ticker=setInterval(()=>{let n=Math.ceil((end-Date.now())/1000);if(n<=0){id('timer').click();status('Time for a break.');return}id('timer').textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')},1000)});
click('read',()=>{if(!window.speechSynthesis)return status('No speech engine available.');if(speechSynthesis.speaking){speechSynthesis.cancel();id('read').textContent='Listen';return}const u=new SpeechSynthesisUtterance(ed.value.substring(ed.selectionStart,ed.selectionEnd)||ed.value);u.lang='en-AU';u.rate=.92;u.onend=u.onerror=()=>id('read').textContent='Listen';id('read').textContent='Stop';speechSynthesis.speak(u)});
function appearance(){panel.classList.toggle('night',!!mode.night);ed.classList.toggle('plain',!!mode.plain);panel.style.setProperty('--font',mode.large?'24px':'19px');put('mode',mode)}
function settings(){popup('Writing tools');btn(body,'Templates',templates);btn(body,'Find & replace',()=>{popup('Find & replace');let f=make(body,'input',''),v=make(body,'input','');f.placeholder='Find exact text';v.placeholder='Replacement';btn(body,'Replace all',()=>{if(f.value&&confirm('Replace '+(ed.value.split(f.value).length-1)+' matches?')){set(ed.value.replaceAll(f.value,()=>v.value));sub.close()}})});
 if(app==='Iris')btn(body,'Add lines to Today',async()=>{const tasks=ed.value.split('\n').map(t=>t.trim()).filter(Boolean);if(!tasks.length||tasks.length>30)return alert('Write 1 to 30 lines first.');if(!confirm('Add '+tasks.length+' tasks to Iris?'))return;for(let text of tasks)S.tasks.unshift({id:uid(),text,done:false,t:Date.now()});await window.save('tasks');sub.close();panel.close();showToday()});
 if(app==='CineVault')btn(body,'Pick a film',()=>{const films=ed.value.split('\n').map(x=>x.trim()).filter(Boolean);if(!films.length)return alert('Write one title per line first.');let film=films[Math.floor(Math.random()*films.length)];if(!confirm('Search the catalogue for '+film+'?'))return;sub.close();panel.close();document.querySelector('[data-nav=catalog]').click();let s=document.getElementById('search-input');s.value=film;s.dispatchEvent(new Event('input',{bubbles:true}))});
 btn(body,'Compare & merge',()=>{popup('Compare lines');let a=make(body,'textarea',ed.value),b=make(body,'textarea','');a.rows=b.rows=7;a.readOnly=true;b.placeholder='Paste the other version';let info=make(body,'p','Only whole-line differences are compared.');let delta=()=>b.value.split('\n').filter(x=>x.trim()&&!new Set(a.value.split('\n')).has(x));b.oninput=()=>{let s=new Set(a.value.split('\n')),newer=b.value.split('\n').filter(x=>x.trim()&&!s.has(x));info.textContent=newer.length+' new lines: '+newer.slice(0,12).join(' · ')};btn(body,'Append new lines',()=>{const s=new Set(a.value.split('\n'));set([a.value,...new Set(b.value.split('\n').filter(x=>x.trim()&&!s.has(x)))].join('\n'));sub.close()});btn(body,'Use second version',()=>{if(b.value)set(b.value);sub.close()})});
 btn(body,'Protected words',()=>{popup('Personal dictionary');make(body,'p','One word per line. These words are excluded from spelling and replacement suggestions.');let w=make(body,'textarea','');w.rows=8;w.value=words.join('\n');btn(body,'Save words',()=>{words=w.value.split('\n').map(x=>x.trim()).filter(Boolean);put('words',words);render();sub.close()})});
 btn(body,'Reset ignored checks',()=>{ignore.clear();render();sub.close()});
 for(let [k,n]of [['night','Dark mode'],['large','Large text'],['plain','Spaced type'],['passive','Passive alerts'],['clarity','Clarity checks'],...(standalone?[['auto','Autosave locally']]:[])]){let on=()=>mode[k]??['passive','clarity'].includes(k);let b=btn(body,n+': '+(on()?'on':'off'),()=>{mode[k]=!on();b.textContent=n+': '+(on()?'on':'off');appearance();render();update()})}
 make(body,'h3','Connected apps');
 btn(body,'Prompt for Iris',async()=>{try{await navigator.clipboard.writeText('Please rewrite this in a '+goal.value.toLowerCase()+' tone. Preserve all meaning and names. Return the revision separately:\n\n'+ed.value);sub.close();status('Prompt copied. Paste into Iris only if you want to share it.')}catch{status('Clipboard unavailable.')}});
 for(const [n,u]of Object.entries({'Open Iris':'iris/','FileWorks':'iris/fileworks/','CineVault':'cinevault/','Google tools':'iris/#google','Get all apps':'wattlesuite/install/'}))btn(body,n,()=>window.open('https://ebenappel.github.io/'+u,'_blank','noopener'));
 make(body,'p','Checks run locally. Saved drafts use this app’s storage, not an account. Speech playback uses the device voice service. Avoid using it with confidential text.') }
click('tools',settings);
function showToday(){document.querySelector('[data-v="today"]')?.click()}
function eligible(x){return x&&x.isConnected&&!x.readOnly&&!x.disabled&&(x.tagName==='TEXTAREA'||x.tagName==='INPUT'&&x.type==='text')&&!/pass|token|private|key|secret|sync|credential|client.?id|authorization|api|topic/i.test([x.name,x.id,x.placeholder,x.autocomplete,x.getAttribute('aria-label')].join(' '))}
function show(s){if(standalone){if(typeof s==='string'&&s)change(s,'Shared text');else ed.focus();return}
 if(panel.open)return;target=typeof s==='string'?null:eligible(last)?last:null;original=target?.value||'';current='';tab='Review';undo=[];redo=[];ignore.clear();pen.hidden=true;id('apply').hidden=!target;id('close').hidden=false;panel.showModal();set(typeof s==='string'?s:original,false)}
click('apply',()=>{if(!eligible(target)||original!==target.value)return status('The original changed. Copy instead.');target.value=ed.value;for(let e of ['input','change'])target.dispatchEvent(new Event(e,{bubbles:true}));panel.close();target.focus()});click('close',()=>panel.close());
panel.onclose=()=>{if(window.speechSynthesis)speechSynthesis.cancel();if(ticker)id('timer').click();panel.classList.remove('quiet');id('focus').textContent='Focus';ed.value='';title.value='Untitled draft';undo=[];redo=[];original='';target=null;clearTimeout(timer)};
let category='All suggestions',reviewPage=0;
// EXTENSIONS
window.IrisWrite={open:show,check,load,dictated};appearance();
if(standalone){panel.show();update();render();const params=new URLSearchParams(location.search);let shared=[params.get('title'),params.get('text'),params.get('url')].filter(Boolean).join('\n');if(shared){history.replaceState(null,'',location.pathname);show(shared)}if(location.hash==='#sample')id('sample').click();if(location.hash==='#library')choose('Library');if(location.hash==='#tools')settings()}
else{addEventListener('focusin',e=>{if(panel.open)return;last=eligible(e.target)?e.target:null;pen.hidden=!last});addEventListener('focusout',()=>setTimeout(()=>{if(!panel.open&&!eligible(document.activeElement))pen.hidden=true},250));pen.onpointerdown=e=>e.preventDefault();pen.onclick=()=>show();if(location.hash==='#write')show('')}
addEventListener('keydown',e=>{if(e.altKey&&e.shiftKey&&e.code==='KeyW'){e.preventDefault();show()}if(panel.open&&(e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();save()}});
