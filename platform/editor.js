import spell from 'nspell';
import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate';
import aff from './node_modules/dictionary-en-au/index.aff';
import dic from './node_modules/dictionary-en-au/index.dic';
import layout from './layout.html';
import style from './style.css';
import logo from './site/wattle.svg';
import still from './site/icon.png';

const VERSION='2.0.0';
const standalone=!!document.querySelector('meta[name=wattle-studio]');
const app=standalone?'WattleWrite':document.title.includes('CineVault')?'CineVault':document.title.includes('FileWorks')?'FileWorks':'Iris';
const host=document.createElement('div');host.id='wattle-studio';document.body.append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML='<style>'+style+'</style>'+layout;

const q=s=>root.querySelector(s),id=s=>q('#'+s);
const ed=id('editor'),panel=id('panel'),sub=id('sub'),body=id('body'),title=id('title'),goal=id('goal'),pen=id('pen');
const homeView=id('homeView'),galleryView=id('galleryView'),editorView=id('editorView'),popupView=id('popupView');
const store='wattle-v1:'+app+':';
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(store+k))??d}catch{return d}};
const put=(k,v)=>{try{localStorage.setItem(store+k,JSON.stringify(v));return true}catch{status('Storage full or blocked. Export a backup.');return false}};
const status=t=>{const el=id('status');if(el)el.textContent=t};
const click=(s,f)=>{const el=id(s);if(el)el.onclick=f};
const make=(p,tag,t='')=>{const x=document.createElement(tag);if(t)x.textContent=t;p.append(x);return x};
const btn=(p,t,f,c='')=>{const b=make(p,'button',t);b.type='button';if(c)b.className=c;b.onclick=f;return b};
const bar=p=>{const x=make(p,'div');x.className='bar';return x};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

// Crisp inline SVG icons (zero external requests)
const ICONS={
 waffle:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2" fill="#0d6e5a"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="19" cy="19" r="2"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>',
 review:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h11M4 12h8M4 17h6"/><path d="M15 15l2 2 4-4"/></svg>',
 cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.7 8.4 4 4 0 0 0 6.5 19Z"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
 more:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
 close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 shared:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M15.5 18.5a4.5 4.5 0 0 1 5.5 0"/></svg>',
 folder:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>',
 hi:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 4 6 6-9 9H5v-6l9-9Z"/><path d="M3 21h18" stroke="#eab308" stroke-width="3"/></svg>',
 color:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 16 12 4l5 12M8.8 12h6.4"/><path d="M4 20h16" stroke="#0d6e5a" stroke-width="3"/></svg>',
 ul:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="5" cy="6" r="1.2" fill="currentColor"/><circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="5" cy="18" r="1.2" fill="currentColor"/></svg>',
 ol:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6h10M10 12h10M10 18h10M4 7h2M5 4v3M4 13h2.5M4 18h2.5"/></svg>',
 indent:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M11 12h10M11 18h10M3 10l4 3-4 3"/></svg>',
 comment:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M8 10h8M8 14h5"/></svg>',
 link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11 4.9"/><path d="M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1L13 19.1"/></svg>'
};
const setIcon=(el,name,label)=>{if(!el)return;el.innerHTML=ICONS[name]+(label?'<span>'+esc(label)+'</span>':'')};

// Populate static icons
setIcon(id('switcherBtn'),'waffle');
setIcon(id('galSwitcherBtn'),'waffle');
setIcon(id('edSwitcher'),'waffle');
setIcon(id('homeBridgeBtn'),'cloud');
setIcon(id('newDocBtn'),'plus','New');
setIcon(id('galBack'),'back');
setIcon(id('edDone'),'check');
setIcon(id('edReview'),'review');
setIcon(id('edCloud'),'cloud');
setIcon(id('edSearch'),'search');
setIcon(id('edUndo'),'undo');
setIcon(id('edMore'),'more');
setIcon(id('findClose'),'close');
setIcon(id('sheetClose'),'close');
setIcon(id('popClose'),'close');
setIcon(id('assistMic'),'mic');
setIcon(q('[data-htab=recent]'),'clock','Recent');
setIcon(q('[data-htab=shared]'),'shared','Shared');
setIcon(q('[data-htab=open]'),'folder','Open');

// Application state
let lang,target,original,last,view='home',homeTab='recent',sheetTab='issues',category='All',reviewPage=0;
let timer,working,anchor,undo=[],redo=[],ignore=new Set(),current='',currentSource='This device',currentDriveId='',currentComments=[];
let drafts=get('drafts',[]),words=get('words',['Iris','FileWorks','CineVault','WattleWrite','NDIS']),mode=get('mode',{});
let driveFiles=[],driveLoading=false,driveError='',ticker=0,end=0,savedRange=null,lastIssues=[];
let recognition=null,dictating=false,overlayEnabled=false,popupOpts={};

// Australian English spelling + concise wording rules (preserved & expanded)
const rules={teh:'the',recieve:'receive',recieved:'received',adress:'address',dont:"don't",doesnt:"doesn't",didnt:"didn't",isnt:"isn't",wont:"won't",im:"I'm",ive:"I've",youre:"you're",theyre:"they're",wierd:'weird',seperate:'separate',definately:'definitely',alot:'a lot',untill:'until',becuase:'because',tommorow:'tomorrow',occured:'occurred',thier:'their',freind:'friend',calender:'calendar',recomend:'recommend',sucess:'success',enviroment:'environment',grammer:'grammar',langauge:'language',intresting:'interesting',color:'colour',colors:'colours',colored:'coloured',coloring:'colouring',favorite:'favourite',favorites:'favourites',center:'centre',centers:'centres',centered:'centred',organize:'organise',organizes:'organises',organized:'organised',organizing:'organising',organization:'organisation',organizations:'organisations',realize:'realise',realized:'realised',realizing:'realising',behavior:'behaviour',behaviors:'behaviours',traveling:'travelling',traveled:'travelled',analyze:'analyse',analyzed:'analysed',analyzing:'analysing',apologize:'apologise',apologized:'apologised',neighbor:'neighbour',neighbors:'neighbours',honor:'honour',honored:'honoured',programing:'programming',program:'programme',canceled:'cancelled',canceling:'cancelling',counselor:'counsellor',defense:'defence',license:'licence',modeling:'modelling',pediatric:'paediatric',practice:'practise',recognize:'recognise',recognized:'recognised',specialize:'specialise',specialized:'specialised',summarize:'summarise',summarized:'summarised',utilize:'utilise',utilized:'utilised',gray:'grey',checkbook:'chequebook',catalog:'catalogue',dialog:'dialogue',labor:'labour',flavor:'flavour',humor:'humour',rumor:'rumour',vapor:'vapour',vigor:'vigour'};
const simple={'in order to':'to','at this point in time':'now','due to the fact that':'because','in the event that':'if','a large number of':'many','make a decision':'decide','prior to':'before','utilise':'use','in relation to':'about','at the present time':'now','as soon as possible':'soon','for the purpose of':'for','in my personal opinion':'in my opinion','on a daily basis':'daily','subsequent to':'after','has the ability to':'can','in spite of the fact that':'although','it is important to note that':'note that'};
const caps=(w,v)=>/^[A-Z]/.test(w)?v[0].toUpperCase()+v.slice(1):v;

// Strict HTML sanitizer for rich document content
const SAFE_TAGS=new Set(['P','DIV','BR','B','STRONG','I','EM','U','S','STRIKE','MARK','SPAN','H1','H2','H3','UL','OL','LI','BLOCKQUOTE','HR','A']);
function sanitizeHtml(html){
 const tpl=document.createElement('template');tpl.innerHTML=String(html||'');
 function clean(node){
  for(let child of [...node.childNodes]){
   if(child.nodeType===3)continue;
   if(child.nodeType!==1){child.remove();continue}
   const tag=child.tagName;
   if(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','NOSCRIPT','META','LINK'].includes(tag)){child.remove();continue}
   if(!SAFE_TAGS.has(tag)){
    clean(child);
    const frag=document.createDocumentFragment();
    while(child.firstChild)frag.append(child.firstChild);
    child.replaceWith(frag);
    continue;
   }
   for(let attr of [...child.attributes]){
    const n=attr.name.toLowerCase(),v=attr.value;
    if(n==='href'&&tag==='A'){
     if(!/^(https?:|mailto:)/i.test(v.trim()))child.removeAttribute('href');
     else{child.setAttribute('target','_blank');child.setAttribute('rel','noopener noreferrer')}
    }else if(n==='class'&&v==='ww-comment'){continue}
    else if(n==='data-comment-id'&&/^[\w-]{1,64}$/.test(v)){continue}
    else if(n==='style'){
     const kept=[];
     for(let part of v.split(';')){
      const [k,val]=part.split(':').map(x=>x&&x.trim());
      if(!k||!val)continue;
      if(['color','background-color','margin-left','padding-left','text-align'].includes(k.toLowerCase())&&!/url\(|expression\(/i.test(val))kept.push(k.toLowerCase()+':'+val);
     }
     if(kept.length)child.setAttribute('style',kept.join(';'));else child.removeAttribute('style');
    }else if(n!=='target'&&n!=='rel'){child.removeAttribute(attr.name)}
   }
   clean(child);
  }
 }
 clean(tpl.content);
 return tpl.innerHTML;
}

function textToHtml(t){
 if(!t)return '';
 return String(t).replace(/\r\n?/g,'\n').split('\n').map(line=>{
  if(/^### (.+)/.test(line))return '<h3>'+esc(line.slice(4))+'</h3>';
  if(/^## (.+)/.test(line))return '<h2>'+esc(line.slice(3))+'</h2>';
  if(/^# (.+)/.test(line))return '<h1>'+esc(line.slice(2))+'</h1>';
  return line?'<p>'+esc(line)+'</p>':'<p><br></p>';
 }).join('');
}

// Walk #editor DOM to produce exact plain text AND a parallel text-node offset map
const BLOCK_TAGS=new Set(['P','DIV','H1','H2','H3','H4','H5','H6','LI','BLOCKQUOTE','TR','HR']);
function extractModel(container=ed){
 let out='';const nodes=[];let needNl=false;
 function walk(el){
  for(let ch of el.childNodes){
   if(ch.nodeType===3){
    const val=ch.nodeValue.replace(/\u200B/g,'');
    if(!val)continue;
    if(needNl&&out.length&&!out.endsWith('\n')){out+='\n'}
    needNl=false;
    const start=out.length;out+=val;
    nodes.push({node:ch,start,end:out.length});
   }else if(ch.nodeType===1){
    const tag=ch.tagName;
    if(tag==='BR'){
     const onlyBr=ch.parentNode&&BLOCK_TAGS.has(ch.parentNode.tagName)&&ch.parentNode.childNodes.length===1;
     if(!onlyBr){out+='\n';needNl=false}
     else if(out.length){out+='\n';needNl=false}
     continue;
    }
    if(tag==='HR'){if(out.length&&!out.endsWith('\n'))out+='\n';out+='---\n';needNl=false;continue}
    const isBlock=BLOCK_TAGS.has(tag);
    if(isBlock&&out.length&&!out.endsWith('\n')){out+='\n';needNl=false}
    walk(ch);
    if(isBlock)needNl=true;
   }
  }
 }
 walk(container);
 return {text:out,nodes};
}
const getText=()=>extractModel(ed).text;
const getHtml=()=>sanitizeHtml(ed.innerHTML);

function rangeFromOffsets(start,end){
 const {nodes}=extractModel(ed);
 let sc=null,so=0,ec=null,eo=0;
 const empty=start===end;
 for(let n of nodes){
  if(!sc&&(empty?start>=n.start&&start<=n.end:start>=n.start&&start<n.end)){sc=n.node;so=start-n.start}
  if(end>=n.start&&end<=n.end&&(empty||end>n.start)){ec=n.node;eo=end-n.start;break}
 }
 if(!sc||!ec)return null;
 try{const r=document.createRange();r.setStart(sc,Math.min(so,sc.nodeValue.length));r.setEnd(ec,Math.min(eo,ec.nodeValue.length));return r}catch{return null}
}

function getSelectionOffsets(){
 const sel=root.getSelection?root.getSelection():window.getSelection();
 if(!sel||!sel.rangeCount||!ed.contains(sel.anchorNode))return {a:0,b:0,collapsed:true};
 const r=sel.getRangeAt(0);
 const {nodes,text}=extractModel(ed);
 let a=null,b=null;
 for(let n of nodes){
  if(n.node===r.startContainer)a=n.start+r.startOffset;
  if(n.node===r.endContainer)b=n.start+r.endOffset;
 }
 if(a==null||b==null)return {a:0,b:text.length,collapsed:true};
 return {a:Math.min(a,b),b:Math.max(a,b),collapsed:a===b};
}

function replaceRangeInEditor(at,len,replacement){
 const r=rangeFromOffsets(at,at+len);
 if(!r)return false;
 snapshot();
 if(r.startContainer===r.endContainer&&r.startContainer.nodeType===3){
  const v=r.startContainer.nodeValue;
  r.startContainer.nodeValue=v.slice(0,r.startOffset)+replacement+v.slice(r.endOffset);
 }else{
  r.deleteContents();
  const tn=document.createTextNode(replacement);
  r.insertNode(tn);
  ed.normalize();
 }
 update();renderAssistant();
 return true;
}

// Writing Engine (nspell + AU rules + grammar + clarity + tone + consistency + 80 custom style pairs)
function inspect(t,full=true){
 const list=[],special=new Set(words.map(x=>x.toLowerCase())),seen=new Set();
 if(full&&!lang)lang=spell(aff,dic);
 const limit=goal.value==='Plain English'?16:goal.value==='Academic'?32:24;
 const protectedZones=[];for(let m of t.matchAll(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+|\x60{1,3}[^\x60]*\x60{1,3}/gi))protectedZones.push([m.index,m.index+m[0].length]);
 const add=(m,type,to,hint='',safe=false,at=m.index,raw=m[0])=>{
  if(list.length>=120||raw===to||special.has(raw.toLowerCase())||ignore.has(type+raw)||protectedZones.some(([a,b])=>at<b&&at+raw.length>a))return;
  if(raw.split(/\s+/).some(w=>special.has(w.toLowerCase()))&&to!=null)return;
  list.push({type,to,hint,safe,at,raw});
 };
 for(let m of t.matchAll(/\b[A-Za-z]+(?:['’][a-z]+)?\b/g)){
  const w=m[0],l=w.toLowerCase();if(special.has(l)||w===w.toUpperCase()&&w.length>1)continue;
  if(Object.hasOwn(rules,l))add(m,'AU Spelling',caps(w,rules[l]),'Australian English spelling.');
  else if(w==='i')add(m,'Capital','I','Capitalise the pronoun I.',true);
  else if(full&&w.length>=3&&w.length<=27&&!seen.has(l)&&!/[a-z][A-Z]/.test(w)&&!lang.correct(w.replaceAll('’',"'"))){seen.add(l);add(m,'Dictionary',null,'Not in AU dictionary. Pick a match or add it.')}
 }
 function run(re,type,fn,hint='',safe=false){for(let m of t.matchAll(re))add(m,type,fn(m),hint,safe)}
 run(/\b(the|a|of|is|to|it|my|and|for|you|in|that|this|on)\s+\1\b/gi,'Grammar',m=>m[1],'Repeated word.');
 run(/(?<=\S)[ \t]{2,}(?=\S)/g,'Grammar',()=>' ','Extra space.',true);
 run(/[ \t]+([,.!?;:])/g,'Grammar',m=>m[1],'Remove space before punctuation.',true);
 run(/[,!?](?=[a-zA-Z])/g,'Grammar',m=>m[0]+' ','Add a space after punctuation.',true);
 run(/\b(he|she|it) (are|have|do|were)\b/gi,'Grammar',m=>m[1]+' '+({are:'is',have:'has',do:'does',were:'was'})[m[2].toLowerCase()],'Subject–verb agreement.');
 run(/\b(they|we|you) (is|has|was|does)\b/gi,'Grammar',m=>m[1]+' '+({is:'are',has:'have',was:'were',does:'do'})[m[2].toLowerCase()],'Subject–verb agreement.');
 run(/\b(should|could|would|might|must) of\b/gi,'Grammar',m=>m[1]+' have','Use “have” instead of “of”.');
 run(/\ba (apple|hour|example|idea|event|option|email|opportunity|issue)\b/gi,'Grammar',m=>caps(m[0],'an '+m[1]),'Use “an” before a vowel sound.');
 run(/\b(your|their) (going|doing|trying|working|welcome|ready)\b/gi,'Grammar',m=>caps(m[0],(m[1].toLowerCase()==='your'?"you're":"they're")+' '+m[2]),'Check contraction.');
 for(const m of t.matchAll(/(?:^|[.!?]\s+|\n)([a-z])/g))add(m,'Capital',m[1].toUpperCase(),'Capitalise the start of a sentence.',false,m.index+m[0].length-1,m[1]);
 if(mode.clarity!==false)run(new RegExp('\\b('+Object.keys(simple).join('|')+')\\b','gi'),'Clarity',m=>caps(m[0],simple[m[0].toLowerCase()]),'Shorter plain-English phrasing.');
 if(mode.passive!==false)run(/\b(?:is|are|was|were|been|be|being)\s+(?:\w+ed|written|made|seen|taken|given|done|sent|shown|built)\b/gi,'Clarity',()=>null,'Possible passive voice — consider naming who acts.');
 run(/\b(?:very|really|extremely|basically|literally|obviously|actually)\b/gi,'Clarity',()=>null,'Keep only if this emphasis adds meaning.');
 run(/[^.!?\n]{65,}[.!?]?/g,'Clarity',m=>m[0].trim().split(/\s+/).length>limit?null:m[0],'Long sentence — consider splitting into two.');
 if(goal.value==='Professional'||goal.value==='Academic')run(/\b(?:gonna|wanna|kinda|stuff|things|awesome|lol)\b/gi,'Tone',()=>null,'Consider more precise wording for '+goal.value.toLowerCase()+' writing.');
 if(goal.value==='Friendly')run(/\b(?:immediately|obviously|you must|as stated previously)\b/gi,'Tone',()=>null,'Consider a warmer, softer phrasing.');
 if(full){
  run(/\b(could|would|should|might|must) (?:has|had) been\b/gi,'Grammar',m=>m[1]+' have been','Check verb phrase.');
  run(/\b(each|one|either|neither) of (the|these|those|our|your) ([a-z]+s) (are|have|were)\b/gi,'Grammar',m=>m[1]+' of '+m[2]+' '+m[3]+' '+({are:'is',have:'has',were:'was'})[m[4].toLowerCase()],'Singular subject agreement.');
  run(/\bless (people|items|mistakes|days|hours|words|problems|options)\b/gi,'Grammar',m=>caps(m[0],'fewer '+m[1]),'Use “fewer” for countable nouns.');
  run(/\b(?:revert back|return back|repeat again|advance planning|future plans|end result|final outcome|basic fundamentals|close proximity|free gift|past history|unexpected surprise)\b/gi,'Clarity',m=>caps(m[0],m[0].toLowerCase().replace(/ back$| again$|advance |future |end |final |basic |close |free |past |unexpected /g,'')),'Remove redundant wording.');
  for(const pair of [['e-mail','email'],['web site','website'],['on-line','online'],['co-operation','cooperation'],['per cent','percent'],['organisation','organization'],['wellbeing','well-being'],['health care','healthcare']]){
   const [a,b]=pair.map(x=>[...t.matchAll(new RegExp('\\b'+x+'\\b','ig'))]);
   if(a.length&&b.length)for(let m of (a[0].index<b[0].index?b:a))add(m,'Clarity',caps(m[0],a[0].index<b[0].index?pair[0]:pair[1]),'Match the first spelling used in this draft.');
  }
  for(let [a,b] of get('stylePairs',[])){
   for(let m of t.matchAll(new RegExp('(?<![\\p{L}\\p{N}])'+a.replace(/[.*+?^{}$()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','giu')))add(m,'My Style',b,'Your custom wording preference.');
  }
 }
 return list.sort((a,b)=>a.at-b.at);
}
function check(t){for(let n=0;n<4;n++){let s=t,lastAt=t.length;for(let i of inspect(t,false).reverse()){if(i.to==null||i.at+i.raw.length>lastAt)continue;s=s.slice(0,i.at)+i.to+s.slice(i.at+i.raw.length);lastAt=i.at}if(s===t)break;t=s}return {text:t}}

// Undo / Redo snapshots preserving rich HTML
function snapshot(){const h=getHtml();if(undo.at(-1)!==h)undo.push(h);if(undo.length>40)undo.shift();redo=[]}
function setDoc(text,html=null,history=true){
 if(history)snapshot();
 ed.innerHTML=html!=null?sanitizeHtml(html):textToHtml(text||'');
 update();renderAssistant();
}
function set(t,history=true){setDoc(t,null,history)}
function undoStep(a,b){if(!a.length)return;b.push(getHtml());ed.innerHTML=sanitizeHtml(a.pop());update();renderAssistant()}

function update(){
 const t=getText(),n=(t.match(/\S+/g)||[]).length;
 id('stats').textContent=n+(mode.target?' / '+mode.target:'')+' words · '+t.length+' chars · '+Math.max(1,Math.ceil(n/210))+' min';
 id('edUndo').disabled=!undo.length;
 clearTimeout(working);
 if(mode.auto!==false&&standalone&&view==='editor'&&t.trim())working=setTimeout(()=>save(false),2000);
}
click('edUndo',()=>undoStep(undo,redo));
ed.addEventListener('beforeinput',()=>{if(!anchor||Date.now()-anchor>1200)snapshot();anchor=Date.now()});
ed.addEventListener('input',()=>{update();clearTimeout(timer);timer=setTimeout(renderAssistant,450)});
ed.addEventListener('click',e=>{const c=e.target.closest?.('.ww-comment');if(c)openComments(c.dataset.commentId)});

// View Switching
function switchView(next){
 view=next;
 closeMenus();
 homeView.hidden=next!=='home';
 galleryView.hidden=next!=='gallery';
 editorView.hidden=next!=='editor';
 popupView.hidden=next!=='popup';
 if(next==='home')renderHome();
 if(next==='gallery')renderGallery();
 if(next==='editor'){update();renderAssistant();setTimeout(()=>updateToolbarState(),50)}
}

// Wattle Google Bridge (strictly localStorage, never hardcoded)
function getBridge(){const b=get('bridge',{url:'',token:''});return {url:(b&&b.url||'').trim(),token:(b&&b.token||'').trim()}}
function setBridge(url,token){return put('bridge',{url:(url||'').trim(),token:(token||'').trim()})}
async function bridgeCall(action,payload={}){
 const cfg=getBridge();
 if(!cfg.url||!cfg.token)throw Error('Configure your Wattle Google Bridge URL and token first.');
 if(!/^https:\/\/|^http:\/\/localhost(?::\d+)?\//i.test(cfg.url))throw Error('Bridge URL must start with https://');
 const res=await fetch(cfg.url,{
  method:'POST',
  headers:{'Content-Type':'text/plain;charset=utf-8'},
  body:JSON.stringify({token:cfg.token,action,payload})
 });
 const raw=await res.text();
 let data;try{data=JSON.parse(raw)}catch{throw Error('Unexpected Bridge response (HTTP '+res.status+').')}
 if(!res.ok||data.ok===false||data.error)throw Error(data.error||data.message||('Bridge error HTTP '+res.status));
 return data.data!==undefined?data.data:data;
}

async function refreshDriveFiles(sharedOnly=false){
 const cfg=getBridge();
 if(!cfg.url||!cfg.token){driveFiles=[];driveError='';return}
 driveLoading=true;driveError='';if(view==='home')renderHome();
 try{
  const res=await bridgeCall('drive.listFiles',{shared:!!sharedOnly,pageSize:40});
  const list=Array.isArray(res)?res:(res.files||res.items||[]);
  driveFiles=list.map(f=>({
   id:f.id||f.fileId||'',
   title:f.name||f.title||'Untitled Drive file',
   modified:f.modifiedTime||f.updatedAt||f.date||'',
   mimeType:f.mimeType||'text/plain',
   shared:!!(f.shared||sharedOnly)
  })).filter(f=>f.id);
 }catch(e){driveError=e.message}
 driveLoading=false;if(view==='home')renderHome();
}

async function openDriveFile(f){
 status('Opening from Google Drive…');
 try{
  const res=await bridgeCall('drive.getFile',{fileId:f.id,id:f.id});
  let content=typeof res==='string'?res:(res.content??res.text??res.body??'');
  let html=res&&typeof res==='object'&&typeof res.html==='string'?res.html:null;
  if(res&&res.encoding==='base64'&&/\.docx$/i.test(f.title)){
   const bin=Uint8Array.from(atob(content),c=>c.charCodeAt(0));
   const z=unzipSync(bin,{filter:x=>x.name==='word/document.xml'&&x.originalSize<10000000});
   if(z['word/document.xml']){const d=new DOMParser().parseFromString(strFromU8(z['word/document.xml']),'application/xml');content=Array.from(d.getElementsByTagNameNS('*','p'),p=>p.textContent).join('\n')}
  }
  openInEditor({id:currentDraftByDrive(f.id)||'',title:f.title.replace(/\.[^.]+$/,''),text:content,html,source:'Google Drive',driveId:f.id});
  status('Opened from Google Drive.');
 }catch(e){alert('Google Drive error: '+e.message)}
}
function currentDraftByDrive(did){return drafts.find(d=>d.driveId===did)?.id||''}

async function saveToDrive(docObj=null){
 const cfg=getBridge();
 if(!cfg.url||!cfg.token){bridgeSettings();return}
 const name=(docObj?docObj.title:title.value).trim()||'Untitled document';
 const content=docObj?docObj.text:getText();
 const html=docObj?(docObj.html||textToHtml(content)):getHtml();
 const fileId=docObj?(docObj.driveId||''):currentDriveId;
 status('Saving to Google Drive…');
 try{
  const res=await bridgeCall('drive.saveFile',{fileId:fileId||undefined,name,content,html,mimeType:'text/plain'});
  const newId=(res&&(res.fileId||res.id))||fileId;
  if(!docObj){currentDriveId=newId;currentSource='Google Drive';id('sourceTag').textContent='Google Drive';save(false)}
  else{docObj.driveId=newId;docObj.source='Google Drive';put('drafts',drafts)}
  status('Saved to Google Drive.');
  if(view==='home')renderHome();
 }catch(e){status('Drive save failed.');alert('Could not save to Google Drive: '+e.message)}
}

function bridgeSettings(){
 popup('Wattle Google Bridge');
 const cfg=getBridge();
 make(body,'p','Connect your $0 Google Apps Script Wattle Bridge to browse, open and save Google Drive files. Your URL and token stay strictly in this device’s localStorage.');
 const uIn=field('Bridge Web App URL',cfg.url,'url');uIn.placeholder='https://script.google.com/macros/s/…/exec';uIn.id='ww-bridge-url';
 const tIn=field('Bridge Token',cfg.token,'password');tIn.placeholder='Paste your private Bridge token';tIn.id='ww-bridge-token';
 const msg=make(body,'p',cfg.url&&cfg.token?'Bridge configured locally.':'Not connected yet.');
 btn(body,'Save settings',()=>{
  if(uIn.value.trim()&&!/^https:\/\/|^http:\/\/localhost(?::\d+)?\//i.test(uIn.value.trim()))return alert('Bridge URL must start with https://');
  setBridge(uIn.value,tIn.value);msg.textContent='Saved in localStorage on this device.';
  if(view==='home')renderHome();
 },'green');
 btn(body,'Test connection (ping)',async()=>{
  setBridge(uIn.value,tIn.value);msg.textContent='Pinging Bridge…';
  try{const t0=Date.now();const r=await bridgeCall('ping',{});msg.textContent='Connected ('+(Date.now()-t0)+' ms)'+(r&&r.user?' · '+r.user:'')+'.';refreshDriveFiles(false)}
  catch(e){msg.textContent='Failed: '+e.message}
 });
 if(cfg.url||cfg.token)btn(body,'Disconnect & clear token',()=>{if(confirm('Remove Bridge URL and token from this device?')){setBridge('','');driveFiles=[];sub.close();if(view==='home')renderHome()}},'danger');
}

// Subtle Corner Wattle App Switcher
function closeMenus(){id('switcherMenu').hidden=true;id('switcherBtn')?.setAttribute('aria-expanded','false');id('fmtPopover').hidden=true}
function toggleSwitcher(anchorBtn){
 const menu=id('switcherMenu');
 if(!menu.hidden){closeMenus();return}
 closeMenus();
 menu.replaceChildren();
 const head=make(menu,'div');head.className='sw-head';
 const img=document.createElement('img');img.src=still;img.alt='';head.append(img);
 const ht=make(head,'div');make(ht,'strong','Wattle Suite');make(ht,'small','WattleWrite '+VERSION+' · Offline');
 const apps=[
  ['FileWorks','Documents, PDF & OCR','#2563eb','F','https://ebenappel.github.io/iris/fileworks/'],
  ['Iris','Personal AI & wellbeing','#7c3aed','I','https://ebenappel.github.io/iris/'],
  ['CineVault','Family films & TV','#db2777','C','https://ebenappel.github.io/cinevault/']
 ];
 for(let [n,desc,col,ch,url] of apps){
  const b=make(menu,'button');b.type='button';b.className='sw-item';b.setAttribute('role','menuitem');
  b.innerHTML='<span class="sw-badge" style="background:'+col+'">'+ch+'</span><div><b>'+esc(n)+'</b><span>'+esc(desc)+'</span></div>';
  b.onclick=()=>{closeMenus();window.open(url,'_blank','noopener')};
 }
 make(menu,'div').className='sw-sep';
 const bTpl=make(menu,'button');bTpl.type='button';bTpl.className='sw-item';
 bTpl.innerHTML='<span class="sw-badge" style="background:#0d6e5a">T</span><div><b>Templates (200)</b><span>Australian English templates</span></div>';
 bTpl.onclick=()=>{closeMenus();openTemplatesModal()};
 const bProf=make(menu,'button');bProf.type='button';bProf.className='sw-item';
 bProf.innerHTML='<span class="sw-badge" style="background:#b45309">M</span><div><b>My Details</b><span>Auto-fill name, address &amp; contact</span></div>';
 bProf.onclick=()=>{closeMenus();openProfileModal()};
 const bBridge=make(menu,'button');bBridge.type='button';bBridge.className='sw-item';
 bBridge.innerHTML='<span class="sw-badge" style="background:#0d6e5a">G</span><div><b>Google Bridge</b><span>'+(getBridge().url?'Connected':'Set up Drive sync')+'</span></div>';
 bBridge.onclick=()=>{closeMenus();bridgeSettings()};
 if(window.mobileQueue){
  const bOv=make(menu,'button');bOv.type='button';bOv.className='sw-item';
  bOv.innerHTML='<span class="sw-badge" style="background:#d99b00">W</span><div><b>Floating Overlay Bubble</b><span>'+(overlayEnabled?'On — tap to hide':'Off — show W + Mic over other apps')+'</span></div>';
  bOv.onclick=()=>{closeMenus();overlayEnabled=!overlayEnabled;window.mobileQueue.push({overlay:overlayEnabled})};
 }
 const bHub=make(menu,'button');bHub.type='button';bHub.className='sw-item';
 bHub.innerHTML='<span class="sw-badge" style="background:#334155">↗</span><div><b>Wattle Suite Hub</b><span>Install & updates</span></div>';
 bHub.onclick=()=>{closeMenus();window.open('https://ebenappel.github.io/wattlesuite/install/','_blank','noopener')};
 menu.hidden=false;
 anchorBtn?.setAttribute('aria-expanded','true');
}
click('switcherBtn',()=>toggleSwitcher(id('switcherBtn')));
click('galSwitcherBtn',()=>toggleSwitcher(id('galSwitcherBtn')));
click('edSwitcher',()=>toggleSwitcher(id('edSwitcher')));
click('homeBridgeBtn',bridgeSettings);
panel.addEventListener('pointerdown',e=>{
 const m=id('switcherMenu');
 if(!m.hidden&&!m.contains(e.target)&&!e.target.closest?.('.switcher-btn'))closeMenus();
 const fp=id('fmtPopover');
 if(!fp.hidden&&!fp.contains(e.target)&&!e.target.closest?.('.fmt-pill'))fp.hidden=true;
});

// 9 Visual Templates for the 2-Column Gallery
const todayAU=()=>new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'});
const TEMPLATES=[
 {id:'blank',name:'Blank Document',sub:'Clean white page',preview:'<div class="mini-blank">'+ICONS.plus+'</div>',
  title:'Untitled document',html:'',text:''},
 {id:'formal',name:'Formal Letter',sub:'Australian formal format',
  preview:'<div class="mini-sub" style="margin-left:auto"></div><div class="mini-h dark"></div><div class="mini-line m"></div><div class="mini-line"></div><div class="mini-line s"></div><div class="mini-gap"></div><div class="mini-line"></div><div class="mini-line m"></div><div class="mini-gap"></div><div class="mini-line xs"></div>',
  title:'Formal Letter',
  text:'[Your Name]\n[Your Address]\n[Suburb, State Postcode]\n'+todayAU()+'\n\n[Recipient Name]\n[Title / Organisation]\n[Address]\n\nDear [Name],\n\nRe: [Subject]\n\nI am writing to [state the purpose of your letter clearly].\n\n[Provide the key details, dates, or reference numbers in concise paragraphs.]\n\nThank you for your time and assistance. Please contact me on [phone] or [email] if you need further information.\n\nYours sincerely,\n\n[Your Name]'},
 {id:'ndis',name:'Medical/NDIS Summary',sub:'Participant & support overview',
  preview:'<div class="mini-h"></div><div class="mini-sub"></div><div class="mini-row"><span class="mini-dot"></span><div class="mini-line m" style="margin:0"></div></div><div class="mini-row"><span class="mini-dot"></span><div class="mini-line s" style="margin:0"></div></div><div class="mini-gap"></div><div class="mini-h gold" style="width:44%"></div><div class="mini-line"></div><div class="mini-line m"></div>',
  title:'Medical & NDIS Summary',
  text:'# Medical / NDIS Support Summary\nDate: '+todayAU()+'\nParticipant Name: [Full Name]\nNDIS Number: [NDIS Number]\nDate of Birth: [DD/MM/YYYY]\nTreating Practitioner / Coordinator: [Name & Contact]\n\n## Overview & Functional Impact\n[Summarise primary diagnoses, daily functional impact, and key communication or mobility needs.]\n\n## Current Supports & Goals\n- Core supports: [details]\n- Capacity building: [details]\n- Short-term goal: [goal]\n- Medium-term goal: [goal]\n\n## Recommendations & Next Steps\n- [Action / equipment / therapy request]\n- Review date: [Date]'},
 {id:'list',name:'Make a List',sub:'Tasks & quick checklist',
  preview:'<div class="mini-h"></div><div class="mini-row"><span class="mini-box"></span><div class="mini-line m" style="margin:0"></div></div><div class="mini-row"><span class="mini-box"></span><div class="mini-line s" style="margin:0"></div></div><div class="mini-row"><span class="mini-box"></span><div class="mini-line" style="margin:0"></div></div><div class="mini-row"><span class="mini-box"></span><div class="mini-line s" style="margin:0"></div></div>',
  title:'Checklist · '+todayAU(),
  html:'<h1>Today’s List</h1><ul><li>☐ Priority task one</li><li>☐ Follow up important messages</li><li>☐ Prepare items for tomorrow</li></ul><h2>Notes</h2><p></p>'},
 {id:'journal',name:'Journal',sub:'Daily reflection & notes',
  preview:'<div class="mini-h gold"></div><div class="mini-sub"></div><div class="mini-line"></div><div class="mini-line m"></div><div class="mini-line s"></div><div class="mini-gap"></div><div class="mini-line"></div><div class="mini-line m"></div>',
  title:'Journal · '+todayAU(),
  text:'# '+todayAU()+'\n\n## Highlights\nWhat stood out today?\n\n## Reflections\nWhat is on my mind right now?\n\n## Gratitude\n- \n- \n\n## Tomorrow’s Small Step\n'},
 {id:'outline',name:'Outline',sub:'Headings for fast navigation',
  preview:'<div class="mini-h dark"></div><div class="mini-line m"></div><div class="mini-gap"></div><div class="mini-h" style="width:48%"></div><div class="mini-line s" style="margin-left:10px"></div><div class="mini-line xs" style="margin-left:10px"></div><div class="mini-gap"></div><div class="mini-h" style="width:42%"></div><div class="mini-line s" style="margin-left:10px"></div>',
  title:'Document Outline',
  text:'# Document Title\n\n## 1. Purpose\nState the main objective in one sentence.\n\n## 2. Background\nKey context and decisions so far.\n\n## 3. Key Points\n- Point A\n- Point B\n- Point C\n\n## 4. Next Actions\n- Owner and due date'},
 {id:'resume',name:'Resume',sub:'Clean Australian CV',
  preview:'<div class="mini-h dark" style="width:70%"></div><div class="mini-sub" style="width:52%"></div><div class="mini-h" style="width:36%"></div><div class="mini-line"></div><div class="mini-line m"></div><div class="mini-gap"></div><div class="mini-h" style="width:40%"></div><div class="mini-line s"></div><div class="mini-line m"></div>',
  title:'Resume',
  text:'# [Full Name]\n[Suburb, State] · [Phone] · [Email]\n\n## Professional Summary\nReliable and detail-focused professional with experience in [field]. Skilled at [strengths] and delivering practical outcomes.\n\n## Key Skills\n- [Skill 1] · [Skill 2] · [Skill 3]\n- [Skill 4] · [Skill 5]\n\n## Experience\n### [Role Title] — [Organisation] ([Month Year] – Present)\n- [Key achievement or responsibility]\n- [Measurable outcome]\n\n## Education & Licences\n- [Qualification], [Institution] ([Year])\n\n## Referees\nAvailable on request.'},
 {id:'cover',name:'Cover Letter',sub:'Job application letter',
  preview:'<div class="mini-h"></div><div class="mini-sub"></div><div class="mini-line m"></div><div class="mini-line"></div><div class="mini-line"></div><div class="mini-gap"></div><div class="mini-line s"></div><div class="mini-line m"></div><div class="mini-gap"></div><div class="mini-line xs"></div>',
  title:'Cover Letter',
  text:todayAU()+'\n\nDear Hiring Manager,\n\nRe: Application for [Role Title]\n\nI am excited to apply for the [Role Title] position at [Organisation]. With experience in [relevant area], I bring a practical, organised approach and strong communication skills.\n\nIn my recent role at [Previous Organisation], I [describe a concrete achievement relevant to the job].\n\nI would welcome the opportunity to discuss how I can contribute to your team. Thank you for considering my application.\n\nKind regards,\n\n[Your Name]\n[Phone] · [Email]'},
 {id:'business',name:'Business Letter',sub:'Clear organisation memo',
  preview:'<div class="mini-h dark" style="width:52%"></div><div class="mini-sub" style="width:66%"></div><div class="mini-gap"></div><div class="mini-h" style="width:45%"></div><div class="mini-line"></div><div class="mini-line m"></div><div class="mini-line"></div><div class="mini-gap"></div><div class="mini-line xs"></div>',
  title:'Business Letter',
  text:'[Organisation Name]\n[ABN / Reference: Optional]\n'+todayAU()+'\n\n[Recipient Name]\n[Organisation]\n[Email / Address]\n\nSubject: [Clear Business Subject]\n\nDear [Name],\n\nFollowing our discussion on [date], I am writing to confirm [key agreement, proposal, or update].\n\nKey details:\n- Scope: [summary]\n- Timeline: [dates]\n- Next step: [action]\n\nPlease let me know if any details need adjustment.\n\nKind regards,\n\n[Your Name]\n[Role Title]'}
];

const REG_MAP={formal:'formal-letter',ndis:'ndis-summary',journal:'journal-daily',outline:'doc-outline',resume:'resume-au',cover:'cover-letter',business:'business-letter'};
function getProfile(){
 try{return Object.assign({fullName:'',address:'',phone:'',email:''},JSON.parse(localStorage.getItem('wattle_profile'))||{})}
 catch{return {fullName:'',address:'',phone:'',email:''}}
}
function saveProfile(p){
 try{localStorage.setItem('wattle_profile',JSON.stringify(p));return true}
 catch{status('Storage full or blocked.');return false}
}
function openProfileModal(){
 popup('My Details');
 const p=getProfile();
 make(body,'p','Saved locally in your browser (localStorage). Auto-fills {{FULL_NAME}}, {{ADDRESS}}, {{PHONE}}, {{EMAIL}} and {{DATE_AU}} when you open any template.');
 const fName=field('Full name',p.fullName);fName.id='ww-prof-name';fName.placeholder='e.g. Alex Citizen';
 const fAddr=field('Address',p.address);fAddr.id='ww-prof-addr';fAddr.placeholder='e.g. 12 Wattle St, Sydney NSW 2000';
 const fPhone=field('Phone',p.phone,'tel');fPhone.id='ww-prof-phone';fPhone.placeholder='e.g. 0400 123 456';
 const fEmail=field('Email',p.email,'email');fEmail.id='ww-prof-email';fEmail.placeholder='e.g. alex@example.com.au';
 btn(body,'Save My Details',()=>{
  const next={fullName:fName.value.trim(),address:fAddr.value.trim(),phone:fPhone.value.trim(),email:fEmail.value.trim()};
  if(saveProfile(next)){sub.close();status('My Details saved locally.')}
 },'green');
 btn(body,'Clear details',()=>{
  if(confirm('Clear your saved My Details from this device?')){
   localStorage.removeItem('wattle_profile');sub.close();status('My Details cleared.');
  }
 },'danger');
}
function openTemplateById(tid){
 const reg=window.WATTLE_TEMPLATES;
 if(!reg)return;
 const rendered=reg.render(tid,getProfile());
 sub.close();
 openInEditor({id:'',title:rendered.title,text:rendered.text,html:rendered.html??null,source:'This device',driveId:''});
}
let tplCat='All';
function openTemplatesModal(){
 const reg=window.WATTLE_TEMPLATES;
 if(!reg)return alert('Templates registry unavailable.');
 popup('Australian English Templates (200)');
 const prof=getProfile();
 const barTop=make(body,'div');barTop.className='tpl-toolbar';
 const qIn=make(barTop,'input');qIn.type='search';qIn.id='ww-tpl-search';qIn.placeholder='Search 200 templates (letter, NDIS, resume, list…)';qIn.setAttribute('aria-label','Search templates');
 btn(barTop,prof.fullName?'Edit My Details':'My Details',openProfileModal,'chip-btn');
 const chips=make(body,'div');chips.className='tpl-chips';
 const list=make(body,'div');list.className='tpl-list';
 const countInfo=make(body,'p');countInfo.style.order='-1';

 function draw(){
  chips.replaceChildren();list.replaceChildren();
  const cats=['All',...reg.categories];
  if(!cats.includes(tplCat))tplCat='All';
  for(const c of cats){
   const cb=make(chips,'button',c==='All'?'All ('+reg.forApp('wattlewrite').length+')':c);
   cb.type='button';cb.className='tpl-chip';cb.setAttribute('aria-pressed',String(c===tplCat));
   cb.onclick=()=>{tplCat=c;draw()};
  }
  const matches=reg.search(qIn.value,{category:tplCat,app:'wattlewrite'});
  countInfo.textContent=matches.length+' template'+(matches.length===1?'':'s')+(prof.fullName?' · Auto-fills '+prof.fullName:' · Tip: set My Details to auto-fill');
  if(!matches.length){
   make(list,'p','No matching templates. Try a broader keyword or switch category.');
   return;
  }
  for(const t of matches){
   const item=make(list,'button');item.type='button';item.className='tpl-item';
   item.innerHTML='<div class="tpl-item-top"><b>'+esc(t.title)+'</b><span class="tpl-item-meta">'+esc(t.kind)+'</span></div><small>'+esc(t.summary)+'</small>';
   item.onclick=()=>openTemplateById(t.id);
  }
 }
 qIn.oninput=draw;
 draw();
 setTimeout(()=>qIn.focus(),30);
}

function renderGallery(){
 const grid=id('galleryGrid');grid.replaceChildren();
 for(let tpl of TEMPLATES){
  const card=make(grid,'button');card.type='button';card.className='tpl-card';card.setAttribute('role','listitem');
  card.innerHTML='<div class="tpl-preview" aria-hidden="true">'+tpl.preview+'</div><strong>'+esc(tpl.name)+'</strong><small>'+esc(tpl.sub)+'</small>';
  card.onclick=()=>{
   const regId=REG_MAP[tpl.id];
   if(regId&&window.WATTLE_TEMPLATES){openTemplateById(regId);return}
   openInEditor({id:'',title:tpl.title,text:tpl.text||'',html:tpl.html??null,source:'This device',driveId:''});
  };
 }
}
click('newDocBtn',()=>switchView('gallery'));
click('galBack',()=>switchView('home'));
click('galProfileBtn',openProfileModal);
click('galBrowseBtn',openTemplatesModal);

// Home View: Recent | Shared | Open
function fmtDate(d){
 try{return new Date(d).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch{return ''}
}
function sourceClass(s){return /drive/i.test(s)?'drive':/gmail|mail/i.test(s)?'gmail':''}

function docActionMenu(d){
 popup(d.title||'Document');
 make(body,'p',(d.source||'This device')+(d.group?' · '+d.group:'')+' · '+fmtDate(d.date));
 btn(body,'Open',()=>{sub.close();openDraft(d)},'green');
 btn(body,'Rename',()=>{const n=prompt('Document title',d.title);if(n&&n.trim()){d.title=n.trim();put('drafts',drafts);sub.close();renderHome()}});
 btn(body,d.star?'Unpin':'Pin to top',()=>{d.star=!d.star;put('drafts',drafts);sub.close();renderHome()});
 btn(body,'Set group',()=>{const g=prompt('Group name',d.group||'');if(g!=null){d.group=g.trim();put('drafts',drafts);sub.close();renderHome()}});
 btn(body,'Save to Google Drive',()=>{sub.close();saveToDrive(d)});
 if(d.versions?.length)btn(body,'Version history ('+d.versions.length+')',()=>{
  popup('Earlier versions');
  d.versions.forEach((v,i)=>btn(body,'Version −'+(i+1)+': '+v.slice(0,55),()=>{sub.close();openInEditor({id:d.id,title:d.title,text:v,source:d.source||'This device',driveId:d.driveId||''})}));
 });
 btn(body,'Export copy',()=>{sub.close();openDraft(d);openExport()});
 btn(body,'Delete',()=>{if(confirm('Delete “'+d.title+'” from this device?')){drafts=drafts.filter(x=>x.id!==d.id);if(current===d.id)current='';put('drafts',drafts);sub.close();renderHome()}},'danger');
}

function makeDocRow(list,{title:name,source,date,pinned,group,onOpen,onMenu}){
 const row=make(list,'div');row.className='doc-row';
 const main=make(row,'button');main.type='button';main.className='doc-row-main';main.onclick=onOpen;
 const sc=sourceClass(source);
 const th=make(main,'span',sc==='drive'?'GD':sc==='gmail'?'M':'W');th.className='doc-thumb '+sc;
 const info=make(main,'div');info.className='doc-info';
 make(info,'span',(pinned?'★ ':'')+(name||'Untitled document')).className='doc-title';
 const subRow=make(info,'div');subRow.className='doc-sub';
 const tag=make(subRow,'span',source||'This device');tag.className='src-tag '+sc;
 if(group)make(subRow,'span',group);
 if(date)make(subRow,'span',fmtDate(date));
 const mb=make(row,'button');mb.type='button';mb.className='icon-btn';mb.setAttribute('aria-label','Options for '+name);setIcon(mb,'more');mb.onclick=onMenu;
}

function renderHome(){
 const list=id('homeList');list.replaceChildren();
 root.querySelectorAll('[data-htab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.htab===homeTab)));
 const qstr=(id('homeSearch').value||'').trim().toLowerCase();
 const match=o=>!qstr||[o.title,o.source,o.group,o.text].join(' ').toLowerCase().includes(qstr);

 if(homeTab==='recent'){
  const items=[...drafts].filter(match).sort((a,b)=>Number(!!b.star)-Number(!!a.star)||(b.date||0)-(a.date||0));
  if(items.length){
   make(list,'div','Recent documents ('+items.length+')').className='section-label';
   for(let d of items)makeDocRow(list,{title:d.title,source:d.source||'This device',date:d.date,pinned:d.star,group:d.group,onOpen:()=>openDraft(d),onMenu:()=>docActionMenu(d)});
  }else{
   const em=make(list,'div');em.className='empty-card';
   make(em,'h3',qstr?'No matching documents':'Welcome to WattleWrite');
   make(em,'p',qstr?'Try a different search word or open from another source.':'Australian English writing and proofreading — clean, fast, and 100% offline.');
   const r=make(em,'div');r.className='action-row';
   btn(r,'+ New document',()=>switchView('gallery'),'chip-btn primary');
   btn(r,'Templates (200)',openTemplatesModal,'chip-btn');
   btn(r,'My Details',openProfileModal,'chip-btn');
   btn(r,'Try a sample',openSample,'chip-btn');
   btn(r,'Open from device',()=>id('file').click(),'chip-btn');
  }
  if(driveFiles.length){
   const df=driveFiles.filter(f=>!qstr||f.title.toLowerCase().includes(qstr));
   if(df.length){
    make(list,'div','Google Drive').className='section-label';
    for(let f of df.slice(0,12))makeDocRow(list,{title:f.title,source:'Google Drive',date:f.modified,onOpen:()=>openDriveFile(f),onMenu:()=>driveItemMenu(f)});
   }
  }
  return;
 }

 if(homeTab==='shared'){
  const cfg=getBridge();
  const topRow=make(list,'div');topRow.className='action-row';topRow.style.margin='4px 0 12px';
  btn(topRow,'Paste from Gmail',openGmailPaste,'chip-btn');
  btn(topRow,'Quick check pop-up',()=>openPopup(''),'chip-btn');
  btn(topRow,cfg.url?'Sync Drive shared':'Connect Google Drive',()=>cfg.url?refreshDriveFiles(true):bridgeSettings(),'chip-btn primary');

  const localShared=drafts.filter(d=>['Shared','Gmail','Google Drive'].includes(d.source)&&match(d));
  const remoteShared=driveFiles.filter(f=>!qstr||f.title.toLowerCase().includes(qstr));
  if(localShared.length){
   make(list,'div','Shared & Gmail drafts').className='section-label';
   for(let d of localShared)makeDocRow(list,{title:d.title,source:d.source||'Shared',date:d.date,pinned:d.star,onOpen:()=>openDraft(d),onMenu:()=>docActionMenu(d)});
  }
  if(driveLoading)make(list,'p','Loading Google Drive files…').style.padding='12px';
  if(driveError)make(list,'p','Google Bridge: '+driveError).style.cssText='padding:10px;color:var(--danger)';
  if(remoteShared.length){
   make(list,'div','Google Drive files').className='section-label';
   for(let f of remoteShared)makeDocRow(list,{title:f.title,source:'Google Drive',date:f.modified,onOpen:()=>openDriveFile(f),onMenu:()=>driveItemMenu(f)});
  }
  if(!localShared.length&&!remoteShared.length&&!driveLoading){
   const em=make(list,'div');em.className='empty-card';
   make(em,'h3','Shared documents');
   make(em,'p','Documents shared from Gmail, Android apps, or your Google Drive Bridge appear here.');
  }
  return;
 }

 // OPEN tab
 make(list,'div','Open from').className='section-label';
 makeDocRow(list,{title:'This device',source:'This device',group:'DOCX, TXT, MD, HTML, CSV, JSON',onOpen:()=>id('file').click(),onMenu:()=>id('file').click()});
 const cfg=getBridge();
 makeDocRow(list,{title:'Google Drive',source:'Google Drive',group:cfg.url?'Connected via Wattle Bridge — tap to browse':'Tap to connect Wattle Google Bridge',onOpen:()=>cfg.url?refreshDriveFiles(false):bridgeSettings(),onMenu:bridgeSettings});
 makeDocRow(list,{title:'Gmail',source:'Gmail',group:'Paste an email draft or open an .eml file',onOpen:openGmailPaste,onMenu:openGmailPaste});
 makeDocRow(list,{title:'WattleWrite Backup (JSON)',source:'This device',group:'Import or export WW1 draft backups',onOpen:backups,onMenu:backups});

 if(driveLoading)make(list,'p','Loading Google Drive files…').style.padding='12px';
 if(driveError)make(list,'p','Google Bridge: '+driveError).style.cssText='padding:10px;color:var(--danger)';
 if(driveFiles.length){
  make(list,'div','Google Drive ('+driveFiles.length+')').className='section-label';
  for(let f of driveFiles.filter(x=>!qstr||x.title.toLowerCase().includes(qstr))){
   makeDocRow(list,{title:f.title,source:'Google Drive',date:f.modified,onOpen:()=>openDriveFile(f),onMenu:()=>driveItemMenu(f)});
  }
 }
}
function driveItemMenu(f){
 popup(f.title);
 make(body,'p','Source: Google Drive'+(f.modified?' · '+fmtDate(f.modified):''));
 btn(body,'Open in WattleWrite',()=>{sub.close();openDriveFile(f)},'green');
 btn(body,'Refresh Drive list',()=>{sub.close();refreshDriveFiles(false)});
 btn(body,'Bridge settings',()=>{sub.close();bridgeSettings()});
}
function openGmailPaste(){
 popup('Open from Gmail');
 make(body,'p','Paste an email draft from Gmail to proofread in Australian English, or choose an .eml / .txt file.');
 const subj=field('Email subject','Gmail draft');
 const msg=field('Email text','','area');msg.rows=7;msg.placeholder='Paste email message here…';
 btn(body,'Open in editor',()=>{sub.close();openInEditor({id:'',title:subj.value.trim()||'Gmail draft',text:msg.value,source:'Gmail'})},'green');
 btn(body,'Choose .eml / .txt file',()=>{sub.close();id('file').click()});
}
root.querySelectorAll('[data-htab]').forEach(b=>b.onclick=()=>{
 homeTab=b.dataset.htab;renderHome();
 if((homeTab==='open'||homeTab==='shared')&&getBridge().url&&!driveFiles.length&&!driveLoading)refreshDriveFiles(homeTab==='shared');
});
id('homeSearch').oninput=renderHome;

// Opening & Saving Documents
function openDraft(d){
 openInEditor({id:d.id,title:d.title,text:d.text,html:d.html??null,source:d.source||'This device',driveId:d.driveId||'',comments:d.comments||[]});
}
function openInEditor({id:docId='',title:docTitle='Untitled document',text='',html=null,source='This device',driveId='',comments=[]}){
 current=docId;currentSource=source||'This device';currentDriveId=driveId||'';
 currentComments=Array.isArray(comments)?comments.slice():[];
 title.value=docTitle||'Untitled document';
 id('sourceTag').textContent=currentSource;
 undo=[];redo=[];ignore.clear();category='All';reviewPage=0;
 ed.innerHTML=html!=null?sanitizeHtml(html):textToHtml(text||'');
 switchView('editor');
 status('Australian English · Offline');
}
function change(t='',n='Untitled document',key='',src='This device'){
 if(view==='editor'&&getText().trim()&&getText()!==drafts.find(d=>d.id===current)?.text&&!confirm('Replace the current text? You can also save it first.'))return false;
 openInEditor({id:key,title:n,text:t,html:null,source:src});
 return true;
}
function openSample(){
 openInEditor({id:'',title:'Example · Project update',source:'This device',
  text:"i recieved your email yesterday,thanks for the the update. We was planning to organize a meeting in order to discuss the proposal and the next steps for everyone involved in the project.\n\nCould you send me your favorite option?"});
}

function save(manual=true){
 clearTimeout(working);
 const t=getText(),h=getHtml();
 if(!t.trim()){if(manual)status('Nothing to save.');return false}
 if(!current)current=crypto.randomUUID();
 const old=drafts.find(x=>x.id===current),versions=old?.versions?.slice()||[];
 if(old&&old.text!==t)versions.unshift(old.text);
 const doc={
  id:current,title:title.value.trim()||'Untitled document',text:t,html:h,
  source:currentSource||old?.source||'This device',driveId:currentDriveId||old?.driveId||'',
  comments:currentComments,date:Date.now(),versions:versions.slice(0,4),
  star:!!old?.star,group:old?.group||''
 };
 const next=[doc,...drafts.filter(x=>x.id!==current)];
 if(put('drafts',next)){drafts=next;status(manual?'Saved on this device.':'Autosaved.');return true}
 return false;
}

// Editor Minimal Top Bar Actions
click('edDone',()=>{
 if(!standalone){panel.close();return}
 if(getText().trim())save(true);
 id('assistSheet').hidden=true;
 switchView('home');
});
click('edReview',()=>toggleSheet('issues'));
click('edCloud',()=>{
 popup('Cloud & Backup');
 const cfg=getBridge();
 make(body,'p','Source: '+currentSource+(cfg.url?' · Google Bridge connected':' · Offline mode'));
 btn(body,'Save to Google Drive',()=>{sub.close();saveToDrive()},'green');
 btn(body,'Save draft on this device',()=>{save(true);sub.close()});
 btn(body,'Google Bridge settings',()=>{sub.close();bridgeSettings()});
 btn(body,'Export copy (DOCX / PDF / MD)',()=>{sub.close();openExport()});
 btn(body,'Draft backup (JSON)',()=>{sub.close();backups()});
});

// Inline Search / Find & Replace
click('edSearch',()=>{
 const fb=id('findBar');fb.hidden=!fb.hidden;
 if(!fb.hidden){id('findInput').focus();updateFindCount()}
});
click('findClose',()=>{id('findBar').hidden=true});
let findCursor=0;
function updateFindCount(){
 const needle=id('findInput').value,t=getText();
 if(!needle){id('findCount').textContent='';return}
 const cnt=t.toLowerCase().split(needle.toLowerCase()).length-1;
 id('findCount').textContent=cnt+' match'+(cnt===1?'':'es');
}
id('findInput').oninput=()=>{findCursor=0;updateFindCount()};
click('findNext',()=>{
 const needle=id('findInput').value,t=getText();if(!needle)return;
 const low=t.toLowerCase(),nlow=needle.toLowerCase();
 let idx=low.indexOf(nlow,findCursor);if(idx<0)idx=low.indexOf(nlow,0);
 if(idx<0){status('No match found.');return}
 findCursor=idx+needle.length;
 locateRange(idx,needle.length);
});
click('replaceAllBtn',()=>{
 const f=id('findInput').value,v=id('replaceInput').value;
 if(!f)return;
 const t=getText(),cnt=t.split(f).length-1;
 if(!cnt)return status('No exact matches.');
 if(!confirm('Replace '+cnt+' exact match'+(cnt===1?'':'es')+'?'))return;
 snapshot();
 const {nodes}=extractModel(ed);
 for(let n of nodes){if(n.node.nodeValue.includes(f))n.node.nodeValue=n.node.nodeValue.replaceAll(f,()=>v)}
 update();renderAssistant();updateFindCount();status('Replaced '+cnt+' matches.');
});

// Floating Pill Formatting Toolbar (Docked Above Keyboard via visualViewport)
function saveSel(){
 const sel=root.getSelection?root.getSelection():window.getSelection();
 if(sel&&sel.rangeCount&&ed.contains(sel.anchorNode))savedRange=sel.getRangeAt(0).cloneRange();
}
function restoreSel(){
 ed.focus();
 if(!savedRange)return;
 const sel=root.getSelection?root.getSelection():window.getSelection();
 sel.removeAllRanges();sel.addRange(savedRange);
}
function execFmt(cmd,val=null){
 restoreSel();snapshot();
 try{document.execCommand(cmd,false,val)}catch{}
 update();updateToolbarState();
}

function showPopover(build){
 saveSel();
 const pop=id('fmtPopover');
 pop.replaceChildren();build(pop);pop.hidden=false;
}

function buildFormattingPill(){
 const pill=id('fmtPill');pill.replaceChildren();
 const addBtn=(html,label,fn,cmdName='')=>{
  const b=make(pill,'button');b.type='button';b.className='fmt-btn';
  b.setAttribute('aria-label',label);b.title=label;
  if(cmdName)b.dataset.cmd=cmdName;
  b.innerHTML=html;
  b.onpointerdown=e=>{e.preventDefault();saveSel()};
  b.onclick=fn;
  return b;
 };
 addBtn(ICONS.plus,'Insert',()=>showPopover(p=>{
  btn(p,'Heading 1',()=>{id('fmtPopover').hidden=true;execFmt('formatBlock','H1')},'chip-btn');
  btn(p,'Heading 2',()=>{id('fmtPopover').hidden=true;execFmt('formatBlock','H2')},'chip-btn');
  btn(p,'Body text',()=>{id('fmtPopover').hidden=true;execFmt('formatBlock','P')},'chip-btn');
  btn(p,'Checklist ☐',()=>{id('fmtPopover').hidden=true;execFmt('insertText','☐ ')},'chip-btn');
  btn(p,'Divider',()=>{id('fmtPopover').hidden=true;execFmt('insertHorizontalRule')},'chip-btn');
  btn(p,'Today’s date',()=>{id('fmtPopover').hidden=true;execFmt('insertText',todayAU())},'chip-btn');
  btn(p,'Snippets',()=>{id('fmtPopover').hidden=true;snippetsPanel()},'chip-btn');
 }));
 const micBtn=addBtn(ICONS.mic,'Dictate (Australian English)',()=>toggleDictation(),'mic');
 micBtn.id='fmtMic';
 make(pill,'span').className='fmt-sep';
 addBtn('<b>B</b>','Bold',()=>execFmt('bold'),'bold');
 addBtn('<i>I</i>','Italic',()=>execFmt('italic'),'italic');
 addBtn('<u>U</u>','Underline',()=>execFmt('underline'),'underline');
 addBtn(ICONS.hi,'Highlight',()=>showPopover(p=>{
  for(let [name,col] of [['Yellow','#fef08a'],['Mint','#bbf7d0'],['Peach','#fed7aa'],['Sky','#bae6fd'],['Clear','transparent']]){
   const s=make(p,'button');s.type='button';s.className='swatch';s.title=name;s.setAttribute('aria-label','Highlight '+name);
   s.innerHTML='<i style="background:'+(col==='transparent'?'#fff;border-style:dashed':col)+'"></i>';
   s.onpointerdown=e=>e.preventDefault();
   s.onclick=()=>{id('fmtPopover').hidden=true;execFmt('hiliteColor',col)};
  }
 }));
 addBtn(ICONS.color,'Font colour',()=>showPopover(p=>{
  for(let [name,col] of [['Ink','#111827'],['Wattle Green','#0d6e5a'],['Crimson','#dc2626'],['Cobalt','#2563eb'],['Purple','#7c3aed'],['Slate','#64748b']]){
   const s=make(p,'button');s.type='button';s.className='swatch';s.title=name;s.setAttribute('aria-label','Font colour '+name);
   s.innerHTML='<i style="background:'+col+'"></i>';
   s.onpointerdown=e=>e.preventDefault();
   s.onclick=()=>{id('fmtPopover').hidden=true;execFmt('foreColor',col)};
  }
 }));
 make(pill,'span').className='fmt-sep';
 addBtn(ICONS.ul,'Bullets',()=>execFmt('insertUnorderedList'),'insertUnorderedList');
 addBtn(ICONS.ol,'Numbering',()=>execFmt('insertOrderedList'),'insertOrderedList');
 addBtn(ICONS.indent,'Indent',()=>showPopover(p=>{
  btn(p,'Indent →',()=>{id('fmtPopover').hidden=true;execFmt('indent')},'chip-btn');
  btn(p,'← Outdent',()=>{id('fmtPopover').hidden=true;execFmt('outdent')},'chip-btn');
 }));
 addBtn(ICONS.comment,'Comments',()=>{saveSel();openComments()});
 addBtn(ICONS.link,'Insert link',()=>{saveSel();openLinkDialog()});
}
buildFormattingPill();

function updateToolbarState(){
 for(let cmd of ['bold','italic','underline','insertUnorderedList','insertOrderedList']){
  const b=q('[data-cmd="'+cmd+'"]');if(!b)continue;
  let on=false;try{on=document.queryCommandState(cmd)}catch{}
  b.setAttribute('aria-pressed',String(on));
 }
}
document.addEventListener('selectionchange',()=>{if(view==='editor')updateToolbarState()});

// Dynamic keyboard docking (portrait & landscape)
function syncKeyboard(){
 const vv=window.visualViewport;
 if(!vv)return;
 const kb=Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop));
 panel.style.setProperty('--kb',kb+'px');
}
if(window.visualViewport){
 window.visualViewport.addEventListener('resize',syncKeyboard);
 window.visualViewport.addEventListener('scroll',syncKeyboard);
}
window.addEventListener('orientationchange',()=>setTimeout(syncKeyboard,200));

// Inline Comments & Links
function openComments(focusId=null){
 popup('Document comments');
 const selText=savedRange?savedRange.toString().trim():'';
 const inp=field(selText?'Comment on “'+selText.slice(0,48)+'”':'Add a comment','','area');inp.rows=3;
 btn(body,'Add comment',()=>{
  const note=inp.value.trim();if(!note)return;
  const cid='c-'+Date.now().toString(36);
  currentComments.unshift({id:cid,quote:selText.slice(0,80),text:note,date:Date.now()});
  if(savedRange&&!savedRange.collapsed&&ed.contains(savedRange.commonAncestorContainer)){
   try{
    snapshot();
    const sp=document.createElement('span');sp.className='ww-comment';sp.dataset.commentId=cid;
    savedRange.surroundContents(sp);update();
   }catch{}
  }
  openComments(cid);
 },'green');
 const wrap=make(body,'div');wrap.className='wide';
 if(!currentComments.length)make(wrap,'p','No comments yet. Select text and tap Comments to annotate.');
 for(let c of currentComments){
  const art=make(wrap,'article');
  if(c.id===focusId)art.style.background='var(--mint)';
  make(art,'strong',c.quote?'“'+c.quote+'”':'General note');
  make(art,'p',c.text+' · '+fmtDate(c.date));
  const r=bar(art);
  btn(r,'Resolve',()=>{
   currentComments=currentComments.filter(x=>x.id!==c.id);
   ed.querySelectorAll('[data-comment-id="'+c.id+'"]').forEach(sp=>{sp.replaceWith(...sp.childNodes)});
   ed.normalize();update();openComments();
  });
 }
}

function openLinkDialog(){
 popup('Insert link');
 const selText=savedRange?savedRange.toString().trim():'';
 const labelIn=field('Link text',selText||'');
 const urlIn=field('URL (https:// or mailto:)','','url');urlIn.placeholder='https://example.com.au';
 btn(body,'Insert link',()=>{
  const u=urlIn.value.trim();
  if(!/^(https?:|mailto:)/i.test(u))return alert('Enter a link starting with https://, http:// or mailto:');
  sub.close();restoreSel();snapshot();
  const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.textContent=labelIn.value.trim()||u;
  if(savedRange&&ed.contains(savedRange.commonAncestorContainer)){savedRange.deleteContents();savedRange.insertNode(a)}
  else ed.append(a);
  update();status('Link inserted.');
 },'green');
}

// Continuous Web Speech API Dictation + Android Native Dictate Fallback
function setDictatingUI(on,text='Listening (en-AU)…'){
 dictating=on;
 id('assistMic').classList.toggle('listening',on);
 id('fmtMic')?.classList.toggle('mic-on',on);
 id('dictBanner').hidden=!on;
 id('dictText').textContent=text;
}
function insertAtCursor(str){
 const v=String(str||'').trim();if(!v)return;
 restoreSel();snapshot();
 const sel=root.getSelection?root.getSelection():window.getSelection();
 if(sel&&sel.rangeCount&&ed.contains(sel.anchorNode)){
  const r=sel.getRangeAt(0);r.deleteContents();
  const tn=document.createTextNode(v+' ');r.insertNode(tn);
  r.setStartAfter(tn);r.collapse(true);sel.removeAllRanges();sel.addRange(r);
 }else{
  const p=make(ed,'p',v+' ');
  const r=document.createRange();r.selectNodeContents(p);r.collapse(false);
  if(sel){sel.removeAllRanges();sel.addRange(r)}
 }
 saveSel();update();renderAssistant();
}
function stopDictation(){
 if(recognition){try{recognition.onend=null;recognition.stop()}catch{}recognition=null}
 setDictatingUI(false);
}
function toggleDictation(){
 if(dictating){stopDictation();return}
 saveSel();
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(window.mobileQueue&&!SR){
  window.mobileQueue.push({dictate:true});
  status('Opening Android dictation…');
  return;
 }
 if(!SR){
  if(window.mobileQueue){window.mobileQueue.push({dictate:true});return}
  return alert('Speech dictation is not available in this browser. Use your device keyboard microphone.');
 }
 if(!mode.dictOk){
  if(!confirm('Your browser or device speech service may process audio online for Australian English dictation. Continue?'))return;
  mode.dictOk=true;put('mode',mode);
 }
 try{
  const rec=new SR();rec.lang='en-AU';rec.continuous=true;rec.interimResults=true;
  recognition=rec;setDictatingUI(true,'Listening (en-AU)…');
  rec.onresult=e=>{
   let interim='',finalTxt='';
   for(let i=e.resultIndex;i<e.results.length;i++){
    const tr=e.results[i][0].transcript;
    if(e.results[i].isFinal)finalTxt+=tr+' ';else interim+=tr;
   }
   if(finalTxt.trim())insertAtCursor(finalTxt);
   id('dictText').textContent=interim||'Listening (en-AU)…';
  };
  rec.onerror=ev=>{
   if(ev.error==='not-allowed')alert('Microphone access was denied. Enable microphone permission to dictate.');
   else if(window.mobileQueue){stopDictation();window.mobileQueue.push({dictate:true});return}
   stopDictation();
  };
  rec.onend=()=>{if(dictating&&recognition===rec){try{rec.start()}catch{stopDictation()}}};
  rec.start();
 }catch{stopDictation();if(window.mobileQueue)window.mobileQueue.push({dictate:true});else alert('Could not start microphone dictation.')}
}
click('assistMic',toggleDictation);
click('dictStop',stopDictation);

// Draggable Left-Edge Assistant Pill
(()=>{
 const pill=id('assistPill');let dragging=false,startY=0,startTop=0,moved=false;
 pill.addEventListener('pointerdown',e=>{
  dragging=true;moved=false;startY=e.clientY;startTop=pill.getBoundingClientRect().top+pill.offsetHeight/2;
 });
 window.addEventListener('pointermove',e=>{
  if(!dragging)return;
  if(Math.abs(e.clientY-startY)>8){
   moved=true;
   const y=Math.max(84,Math.min(window.innerHeight-120,startTop+(e.clientY-startY)));
   pill.style.top=y+'px';
  }
 });
 window.addEventListener('pointerup',()=>{dragging=false;if(moved)setTimeout(()=>{moved=false},60)});
 id('assistW').onclick=()=>{if(!moved)toggleSheet('issues')};
})();

// Grammarly-Style Floating Correction Card / Bottom Sheet
function toggleSheet(tabName){
 const sh=id('assistSheet');
 if(!sh.hidden&&sheetTab===tabName){sh.hidden=true;return}
 sheetTab=tabName;sh.hidden=false;renderAssistant();
}
click('sheetClose',()=>{id('assistSheet').hidden=true});
root.querySelectorAll('[data-stab]').forEach(b=>b.onclick=()=>{sheetTab=b.dataset.stab;renderAssistant()});

function locateRange(at,len){
 const r=rangeFromOffsets(at,at+len);
 if(!r)return;
 ed.focus();
 const sel=root.getSelection?root.getSelection():window.getSelection();
 sel.removeAllRanges();sel.addRange(r);
 const rect=r.getBoundingClientRect();
 const sc=id('canvasScroll');
 if(rect&&sc)sc.scrollTop+=rect.top-sc.getBoundingClientRect().top-120;
}

function catClass(type){
 if(type==='AU Spelling'||type==='Dictionary')return 'spell';
 if(type==='Grammar'||type==='Capital')return 'gram';
 if(type==='Tone')return 'tone';
 return '';
}

function renderAssistant(){
 clearTimeout(timer);
 const t=getText();
 let from=t.length?Math.min(reviewPage,Math.floor((t.length-1)/40000))*40000:0;
 const all=t.trim()?inspect(t.slice(from,from+40000)).map(x=>({...x,at:x.at+from})):[];
 lastIssues=all;

 // Update live badge on left-edge W button
 const badge=id('assistBadge');
 badge.hidden=!t.trim();
 if(all.length){badge.textContent=all.length>=120?'99+':String(all.length);badge.classList.remove('ok')}
 else{badge.textContent='✓';badge.classList.add('ok')}

 const sh=id('assistSheet');
 if(sh.hidden)return;
 root.querySelectorAll('[data-stab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.stab===sheetTab)));
 id('sheetTitle').textContent=all.length?all.length+(all.length===120?'+':'')+' suggestion'+(all.length===1?'':'s'):'All clear';
 id('sheetSub').textContent=goal.value+' · Australian English';

 const flt=id('sheetFilters'),sb=id('sheetBody');
 flt.replaceChildren();sb.replaceChildren();

 if(sheetTab==='insights'){
  flt.hidden=true;renderInsights(sb,t);return;
 }
 if(sheetTab==='snippets'){
  flt.hidden=true;renderSheetSnippets(sb);return;
 }

 // Issues tab
 const cats=['All',...new Set(all.map(x=>x.type))];
 if(!cats.includes(category))category='All';
 flt.hidden=cats.length<=1;
 for(let c of cats){
  const b=make(flt,'button',c==='All'?'All ('+all.length+')':c);b.type='button';b.className='filter-pill';
  b.setAttribute('aria-pressed',String(c===category));
  b.onclick=()=>{category=c;renderAssistant()};
 }

 if(!t.trim()){
  make(sb,'p','Start writing or dictate to see live Australian English spelling, grammar, clarity and tone suggestions.');
  btn(sb,'Try a sample',openSample,'chip-btn primary');
  return;
 }
 if(t.length>40000){
  const prow=bar(sb);
  for(let i=0;i<t.length;i+=40000)btn(prow,'Part '+(1+i/40000),()=>{reviewPage=i/40000;renderAssistant()},i===from?'chip-btn primary':'chip-btn');
 }
 const issues=category==='All'?all:all.filter(i=>i.type===category);
 if(!issues.length){
  make(sb,'p','No issues found in this category. Read once more for meaning.');
  return;
 }
 const safe=issues.filter(i=>i.safe);
 if(safe.length){
  btn(sb,'Accept all spacing & capitals ('+safe.length+')',()=>{
   for(let i of [...safe].reverse())replaceRangeInEditor(i.at,i.raw.length,i.to);
   status('Applied '+safe.length+' safe fixes.');
  },'chip-btn primary').style.marginBottom='10px';
 }
 for(let i of issues){
  const card=make(sb,'div');card.className='issue-card';
  const top=make(card,'div');top.className='issue-top';
  const tag=make(top,'span',i.type);tag.className='cat-tag '+catClass(i.type);
  const ctx=make(card,'p');ctx.className='issue-ctx';
  ctx.append(t.slice(Math.max(0,i.at-18),i.at));
  make(ctx,'mark',i.raw.slice(0,80));
  if(i.to!=null)ctx.append(' → '+i.to);
  ctx.append(t.slice(i.at+i.raw.length,i.at+i.raw.length+18));
  if(i.hint)make(card,'p',i.hint).className='issue-hint';
  const actions=make(card,'div');actions.className='issue-btns';
  if(i.to!=null)btn(actions,'Accept “'+i.to+'”',()=>replaceRangeInEditor(i.at,i.raw.length,i.to),'accept');
  if(i.type==='Dictionary'){
   const choices=i.raw.length<=19?lang.suggest(i.raw).slice(0,3):[];
   for(let w of choices)btn(actions,w,()=>replaceRangeInEditor(i.at,i.raw.length,w),'accept');
   btn(actions,'Add to Dictionary',()=>{words.push(i.raw);put('words',words);renderAssistant()});
  }
  btn(actions,'Locate',()=>locateRange(i.at,i.raw.length));
  btn(actions,'Ignore',()=>{ignore.add(i.type+i.raw);renderAssistant()});
 }
}

function renderSheetSnippets(container){
 const clips=get('clips',[]),pairs=get('stylePairs',[]);
 const top=bar(container);top.style.marginBottom='10px';
 btn(top,'Manage snippets',snippetsPanel,'chip-btn primary');
 btn(top,'My wording rules ('+pairs.length+'/80)',openStylePairs,'chip-btn');
 if(clips.length){
  for(let o of clips){
   const card=make(container,'div');card.className='issue-card';
   make(card,'strong',o.name);make(card,'p',o.text.slice(0,110)).className='issue-hint';
   btn(card,'Insert snippet',()=>{insertAtCursor(o.text);status('Inserted '+o.name+'.')},'chip-btn primary');
  }
 }else make(container,'p','Save reusable phrases or custom wording rules for one-tap insertion.');
}

function renderInsights(container,t){
 if(!t.trim()){make(container,'p','Write a few sentences to see your reading profile.');return}
 const w=t.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[],n=w.length||1,sent=t.split(/[.!?\n]+/).filter(s=>s.trim()),s=sent.length||1;
 const sy=w.reduce((a,b)=>a+Math.max(1,(b.replace(/e$/,'').match(/[aeiouy]+/g)||[]).length),0);
 const score=Math.round(206.835-1.015*n/s-84.6*sy/n);
 const f=new Map();w.forEach(k=>{if(k.length>4)f.set(k,(f.get(k)||0)+1)});
 make(container,'p','Estimated reading ease '+score+' · '+(score>=70?'conversational':score>=50?'moderate':'dense')+'.');
 for(let line of [
  sent.length+' sentences · '+(n/s).toFixed(1)+' words per sentence',
  new Set(w).size+' unique words · '+Math.ceil(n/140)+' min speaking',
  'Tone: '+(/[!]{2,}|\b(must|immediately)\b/i.test(t)?'emphatic':/\b(please|thanks|appreciate|kindly)\b/i.test(t)?'courteous':/\?/.test(t)?'inquiring':'neutral'),
  'Repeated: '+([...f].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x.join(' × ')).join(', ')||'none')
 ])make(container,'p',line).className='issue-hint';
 make(container,'strong','Sentence rhythm');
 for(let v of sent.slice(0,18)){
  const c=v.trim().split(/\s+/).length,b=make(container,'div',c+' words');
  b.style.cssText='padding:3px 8px;border-radius:6px;font-size:12.5px;margin:4px 0;background:var('+(c>24?'--soft':'--mint')+');width:'+Math.min(100,28+c*2)+'%';
 }
}
goal.onchange=renderAssistant;

// Compact Cross-App Pop-up Mode (Android PROCESS_TEXT / Overlay / Quick Check)
function renderPopupIssues(){
 const pe=id('popEditor'),box=id('popIssues');
 const t=pe.value;box.replaceChildren();
 const issues=t.trim()?inspect(t):[];
 id('popCount').textContent=issues.length+' issue'+(issues.length===1?'':'s');
 const fixable=issues.filter(i=>i.to!=null);
 id('popFixAll').hidden=!fixable.length;
 id('popFixAll').onclick=()=>{
  let s=pe.value,lastAt=s.length;
  for(let i of [...fixable].reverse()){if(i.at+i.raw.length<=lastAt){s=s.slice(0,i.at)+i.to+s.slice(i.at+i.raw.length);lastAt=i.at}}
  pe.value=s;renderPopupIssues();
 };
 if(!t.trim()){make(box,'p','Paste or type text above to check Australian English spelling, grammar and clarity.');return}
 if(!issues.length){make(box,'p','No issues found — looks good in Australian English!');return}
 for(let i of issues){
  const card=make(box,'div');card.className='issue-card';
  const top=make(card,'div');top.className='issue-top';
  const tag=make(top,'span',i.type);tag.className='cat-tag '+catClass(i.type);
  const ctx=make(card,'p');ctx.className='issue-ctx';
  ctx.append(t.slice(Math.max(0,i.at-16),i.at));make(ctx,'mark',i.raw.slice(0,70));
  if(i.to!=null)ctx.append(' → '+i.to);
  if(i.hint)make(card,'p',i.hint).className='issue-hint';
  const row=make(card,'div');row.className='issue-btns';
  if(i.to!=null)btn(row,'Accept “'+i.to+'”',()=>{pe.value=pe.value.slice(0,i.at)+i.to+pe.value.slice(i.at+i.raw.length);renderPopupIssues()},'accept');
  if(i.type==='Dictionary'){
   const choices=i.raw.length<=19?lang.suggest(i.raw).slice(0,3):[];
   for(let w of choices)btn(row,w,()=>{pe.value=pe.value.slice(0,i.at)+w+pe.value.slice(i.at+i.raw.length);renderPopupIssues()},'accept');
   btn(row,'Add to Dictionary',()=>{words.push(i.raw);put('words',words);renderPopupIssues()});
  }
  btn(row,'Ignore',()=>{ignore.add(i.type+i.raw);renderPopupIssues()});
 }
}
id('popEditor').oninput=renderPopupIssues;
function openPopup(text='',opts={}){
 popupOpts=opts||{};
 ignore.clear();
 if(!panel.open){if(standalone)panel.show();else panel.showModal()}
 id('popEditor').value=typeof text==='string'?text:'';
 id('popReplace').hidden=!!popupOpts.readonly;
 id('popSub').textContent=popupOpts.android?'Selected text · Australian English':'Australian English · Offline';
 switchView('popup');
 renderPopupIssues();
}
click('popReplace',()=>{
 const out=id('popEditor').value;
 if(window.mobileQueue&&popupOpts.android){window.mobileQueue.push({replaceText:out});return}
 navigator.clipboard?.writeText(out).catch(()=>{});
 if(standalone)switchView('home');else panel.close();
});
click('popCopy',async()=>{
 const out=id('popEditor').value;
 try{await navigator.clipboard.writeText(out)}catch{}
 if(window.mobileQueue&&popupOpts.android){window.mobileQueue.push({copyText:out});return}
 id('popSub').textContent='Copied to clipboard.';
});
click('popClose',()=>{
 if(window.mobileQueue&&popupOpts.android){window.mobileQueue.push({closePopup:true});return}
 if(standalone)switchView('home');else panel.close();
});
click('popFullBtn',()=>{
 const out=id('popEditor').value;
 if(window.mobileQueue&&popupOpts.android){window.mobileQueue.push({openFullText:out});return}
 openInEditor({title:'Checked text',text:out,source:'Shared'});
});

// Export (DOCX preserving bold/italic/underline/headings, HTML, MD, TXT, Print/PDF, Email, Share)
function download(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function docx(plain,html=''){
 const tpl=document.createElement('template');tpl.innerHTML=html?sanitizeHtml(html):textToHtml(plain);
 const paras=[];
 function emitRuns(node,fmt={}){
  let xml='';
  for(let ch of node.childNodes){
   if(ch.nodeType===3){
    if(!ch.nodeValue)continue;
    let rpr='';
    if(fmt.b)rpr+='<w:b/>';
    if(fmt.i)rpr+='<w:i/>';
    if(fmt.u)rpr+='<w:u w:val="single"/>';
    if(fmt.sz)rpr+='<w:sz w:val="'+fmt.sz+'"/>';
    xml+='<w:r>'+(rpr?'<w:rPr>'+rpr+'</w:rPr>':'')+'<w:t xml:space="preserve">'+esc(ch.nodeValue)+'</w:t></w:r>';
   }else if(ch.nodeType===1){
    const tag=ch.tagName;
    if(tag==='BR')xml+='<w:r><w:br/></w:r>';
    else xml+=emitRuns(ch,{...fmt,b:fmt.b||tag==='B'||tag==='STRONG',i:fmt.i||tag==='I'||tag==='EM',u:fmt.u||tag==='U'});
   }
  }
  return xml;
 }
 const blocks=tpl.content.children.length?[...tpl.content.children]:[];
 if(!blocks.length){
  for(let l of plain.split('\n'))paras.push('<w:p><w:r><w:t xml:space="preserve">'+esc(l)+'</w:t></w:r></w:p>');
 }else{
  for(let el of blocks){
   if(el.tagName==='UL'||el.tagName==='OL'){
    [...el.querySelectorAll('li')].forEach((li,idx)=>paras.push('<w:p><w:r><w:t xml:space="preserve">'+(el.tagName==='OL'?(idx+1)+'. ':'• ')+'</w:t></w:r>'+emitRuns(li)+'</w:p>'));
   }else if(el.tagName==='H1'||el.tagName==='H2'||el.tagName==='H3'){
    paras.push('<w:p>'+emitRuns(el,{b:true,sz:el.tagName==='H1'?36:el.tagName==='H2'?28:24})+'</w:p>');
   }else{
    paras.push('<w:p>'+emitRuns(el)+'</w:p>');
   }
  }
 }
 return zipSync({
  '[Content_Types].xml':strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'),
  '_rels/.rels':strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
  'word/document.xml':strToU8('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paras.join('')+'</w:body></w:document>')
 });
}
function openExport(){
 popup('Export a copy');
 const n=title.value.replace(/[^\w .-]/g,'_')||'Draft',t=getText(),rich=getHtml();
 const pcss=window.WATTLE_TEMPLATES?.printCss||'';
 const h='<!doctype html><html lang="en-AU"><meta charset="utf-8"><title>'+esc(n)+'</title><style>'+pcss+'</style><body style="font:18px/1.7 system-ui,Georgia,serif;max-width:740px;margin:40px auto;padding:0 20px;color:#111827"><h1>'+esc(n)+'</h1>'+rich+'</body></html>';
 for(let [k,m] of [['docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document'],['txt','text/plain'],['md','text/markdown'],['html','text/html']]){
  btn(body,k.toUpperCase(),()=>{download(n+'.'+k,k==='docx'?docx(t,rich):k==='html'?h:t,m);sub.close()},k==='docx'?'green':'');
 }
 btn(body,'Print / PDF',()=>{sub.close();if(window.mobileQueue)return window.mobileQueue.push({html:h});const w=open('','_blank');if(!w)return status('Allow the print window.');w.opener=null;w.document.write(h);w.document.close();w.focus();setTimeout(()=>w.print(),300)});
 btn(body,'Email draft',()=>{if(t.length>1800)return status('Copy long drafts instead.');location.href='mailto:?subject='+encodeURIComponent(n)+'&body='+encodeURIComponent(t)});
 if(navigator.share)btn(body,'Share',()=>navigator.share({title:n,text:t}).catch(()=>{}));
 make(body,'p','DOCX preserves headings, bold, italic, underline and lists. Use Cloud & Backup to save directly to Google Drive.');
}

// File Import (DOCX, TXT, MD, HTML, EML, CSV, JSON, LOG)
async function load(f){
 try{
  if(!f||f.size>8000000)throw Error('Choose a file under 8 MB.');
  let t='',html=null,src=/\.eml$/i.test(f.name)?'Gmail':'This device';
  if(/\.docx$/i.test(f.name)){
   const z=unzipSync(new Uint8Array(await f.arrayBuffer()),{filter:x=>x.name==='word/document.xml'&&x.originalSize<10000000});
   if(!z['word/document.xml'])throw Error('No readable Word document.');
   const doc=new DOMParser().parseFromString(strFromU8(z['word/document.xml']),'application/xml');
   t=Array.from(doc.getElementsByTagNameNS('*','p'),p=>p.textContent).join('\n');
  }else if(/\.(txt|md|html?|log|json|csv|eml)$/i.test(f.name)||f.type.startsWith('text/')){
   t=await f.text();
   if(/\.html?$/i.test(f.name)){html=sanitizeHtml(t);const tmp=document.createElement('template');tmp.innerHTML=html;t=tmp.content.textContent}
  }else throw Error('Open this file type in FileWorks.');
  if(t.length>300000)throw Error('Split files over 300,000 characters.');
  openInEditor({id:'',title:f.name.replace(/\.[^.]+$/,''),text:t,html,source:src});
 }catch(e){status(e.message);alert(e.message)}
}
id('file').onchange=e=>{if(e.target.files[0])load(e.target.files[0]);e.target.value=''};

// 15-Minute Focus Timer & Listen (TTS) & Appearance
function toggleTimer(){
 const chip=id('timerChip');
 if(ticker){clearInterval(ticker);ticker=0;chip.hidden=true;chip.textContent='15:00';status('Focus timer stopped.');return}
 end=Date.now()+900000;chip.hidden=false;chip.textContent='15:00';
 ticker=setInterval(()=>{
  const n=Math.ceil((end-Date.now())/1000);
  if(n<=0){toggleTimer();status('15 minutes complete — time for a short break.');return}
  chip.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 },1000);
}
click('timerChip',toggleTimer);

function toggleReadAloud(){
 if(!window.speechSynthesis)return status('No speech engine available.');
 if(speechSynthesis.speaking){speechSynthesis.cancel();status('Stopped reading.');return}
 const {a,b,collapsed}=getSelectionOffsets();
 const txt=collapsed?getText():getText().slice(a,b);
 if(!txt.trim())return status('Nothing to read aloud.');
 const u=new SpeechSynthesisUtterance(txt);u.lang='en-AU';u.rate=.94;
 u.onend=u.onerror=()=>status('Finished reading.');
 status('Reading aloud (en-AU)…');
 speechSynthesis.speak(u);
}

function appearance(){
 panel.classList.toggle('night',!!mode.night);
 ed.classList.toggle('plain',!!mode.plain);
 panel.style.setProperty('--font',mode.large?'21px':'17px');
 put('mode',mode);
}

// Overflow Menu (All preserved features cleanly organised)
function openMoreMenu(){
 popup('Document & Writing Tools');
 btn(body,'Improve & Summarise',()=>{sub.close();improve()},'green');
 btn(body,'Insights & Reading profile',()=>{sub.close();toggleSheet('insights')});
 btn(body,'Redo',()=>{sub.close();undoStep(redo,undo)});
 btn(body,'Document outline',()=>{sub.close();openOutline()});
 btn(body,ticker?'Stop timer ('+id('timerChip').textContent+')':'15-minute focus timer',()=>{toggleTimer();sub.close()});
 btn(body,panel.classList.contains('quiet')?'Exit focus mode':'Focus mode',()=>{panel.classList.toggle('quiet');sub.close()});
 btn(body,'Listen (read aloud)',()=>{sub.close();toggleReadAloud()});
 btn(body,'Copy text',async()=>{try{await navigator.clipboard.writeText(getText());status('Copied.')}catch{status('Copy unavailable.')}sub.close()});
 btn(body,'Export / Print PDF',()=>{sub.close();openExport()});
 btn(body,'Templates gallery',()=>{sub.close();switchView('gallery')});
 btn(body,'Browse 200 templates',openTemplatesModal);
 btn(body,'My Details (auto-fill)',openProfileModal);
 btn(body,'My wording rules (80)',()=>{sub.close();openStylePairs()});
 btn(body,'Protected words',()=>{
  popup('Personal dictionary');make(body,'p','One word per line. Excluded from spelling and replacement suggestions.');
  const w=make(body,'textarea');w.rows=8;w.value=words.join('\n');
  btn(body,'Save words',()=>{words=w.value.split('\n').map(x=>x.trim()).filter(Boolean);put('words',words);renderAssistant();sub.close()},'green');
 });
 btn(body,'Compare & merge',()=>{
  popup('Compare lines');
  const curTxt=getText();
  const a=make(body,'textarea');a.value=curTxt;a.rows=6;a.readOnly=true;
  const b=make(body,'textarea');b.rows=6;b.placeholder='Paste the other version';
  const info=make(body,'p','Whole-line differences are compared.');
  b.oninput=()=>{const s=new Set(a.value.split('\n')),newer=b.value.split('\n').filter(x=>x.trim()&&!s.has(x));info.textContent=newer.length+' new lines: '+newer.slice(0,12).join(' · ')};
  btn(body,'Append new lines',()=>{const s=new Set(a.value.split('\n'));set([a.value,...new Set(b.value.split('\n').filter(x=>x.trim()&&!s.has(x)))].join('\n'));sub.close()});
  btn(body,'Use second version',()=>{if(b.value)set(b.value);sub.close()});
 });
 btn(body,'Reset ignored checks',()=>{ignore.clear();renderAssistant();sub.close()});
 btn(body,'Draft backup (JSON)',()=>{sub.close();backups()});
 btn(body,'Google Bridge settings',()=>{sub.close();bridgeSettings()});
 if(window.mobileQueue)btn(body,'Floating Overlay: '+(overlayEnabled?'On':'Off'),()=>{overlayEnabled=!overlayEnabled;window.mobileQueue.push({overlay:overlayEnabled});sub.close()});
 if(!standalone&&typeof appAction==='function')btn(body,appLabel,()=>{sub.close();appAction()},'green');
 if(app==='Iris')btn(body,'Add lines to Today',async()=>{const tasks=getText().split('\n').map(t=>t.trim()).filter(Boolean);if(!tasks.length||tasks.length>30)return alert('Write 1 to 30 lines first.');if(!confirm('Add '+tasks.length+' tasks to Iris?'))return;for(let text of tasks)S.tasks.unshift({id:uid(),text,done:false,t:Date.now()});await window.save('tasks');sub.close();panel.close();showToday()});
 if(app==='CineVault')btn(body,'Pick a film',()=>{const films=getText().split('\n').map(x=>x.trim()).filter(Boolean);if(!films.length)return alert('Write one title per line first.');const film=films[Math.floor(Math.random()*films.length)];if(!confirm('Search the catalogue for '+film+'?'))return;sub.close();panel.close();document.querySelector('[data-nav=catalog]').click();const s=document.getElementById('search-input');s.value=film;s.dispatchEvent(new Event('input',{bubbles:true}))});

 make(body,'h3','Display & checks');
 for(let [k,n] of [['night','Dark mode'],['large','Large text'],['plain','Spaced type'],['passive','Passive alerts'],['clarity','Clarity checks'],...(standalone?[['auto','Autosave locally']]:[])]){
  const on=()=>mode[k]??['passive','clarity','auto'].includes(k);
  const b=btn(body,n+': '+(on()?'on':'off'),()=>{mode[k]=!on();b.textContent=n+': '+(on()?'on':'off');appearance();renderAssistant();update()});
 }
 make(body,'h3','Wattle Suite');
 btn(body,'Prompt for Iris',async()=>{try{await navigator.clipboard.writeText('Please rewrite this in a '+goal.value.toLowerCase()+' tone. Preserve all meaning and names. Return the revision separately:\n\n'+getText());sub.close();status('Prompt copied for Iris.')}catch{status('Clipboard unavailable.')}});
 for(const [n,u] of Object.entries({'FileWorks':'iris/fileworks/','Iris':'iris/','CineVault':'cinevault/','Suite Hub':'wattlesuite/install/'}))btn(body,n,()=>window.open('https://ebenappel.github.io/'+u,'_blank','noopener'));
 make(body,'p','Checks run 100% locally in Australian English. Drafts stay on this device unless saved via your Google Bridge.');
}
click('edMore',openMoreMenu);

function popup(s){body.replaceChildren();id('heading').textContent=s;if(!sub.open)sub.showModal()}
click('back',()=>sub.close());
function showToday(){document.querySelector('[data-v="today"]')?.click()}

// Sensitive-field exclusion (security invariant preserved)
function eligible(x){return x&&x.isConnected&&!x.readOnly&&!x.disabled&&(x.tagName==='TEXTAREA'||x.tagName==='INPUT'&&x.type==='text')&&!/pass|token|private|key|secret|sync|credential|client.?id|authorization|api|topic|bridge/i.test([x.name,x.id,x.placeholder,x.autocomplete,x.getAttribute('aria-label')].join(' '))}

function show(s){
 if(standalone){
  if(typeof s==='string'&&s)openInEditor({title:'Shared text',text:s,source:'Shared'});
  else{switchView('editor');ed.focus()}
  return;
 }
 if(panel.open)return;
 target=typeof s==='string'?null:eligible(last)?last:null;
 original=target?.value||'';current='';undo=[];redo=[];ignore.clear();pen.hidden=true;
 id('apply').hidden=!target;
 panel.showModal();
 openInEditor({title:app+' draft',text:typeof s==='string'?s:original,source:app});
}
click('apply',()=>{
 if(!eligible(target)||original!==target.value)return status('The original changed. Copy instead.');
 target.value=getText();
 for(let e of ['input','change'])target.dispatchEvent(new Event(e,{bubbles:true}));
 panel.close();target.focus();
});
panel.onclose=()=>{
 stopDictation();
 if(window.speechSynthesis)speechSynthesis.cancel();
 if(ticker)toggleTimer();
 panel.classList.remove('quiet');
 ed.innerHTML='';title.value='Untitled document';undo=[];redo=[];original='';target=null;clearTimeout(timer);
};

// EXTENSIONS

window.IrisWrite={
 open:show,
 check,
 load,
 dictated,
 openPopup,
 setOverlayState:on=>{overlayEnabled=!!on}
};
appearance();
if(standalone){
 panel.show();
 const params=new URLSearchParams(location.search);
 const isPopup=location.hash==='#popup'||params.get('mode')==='popup';
 const shared=[params.get('title'),params.get('text'),params.get('url')].filter(Boolean).join('\n');
 if(isPopup){
  openPopup(params.get('text')||'',{readonly:params.get('readonly')==='1',android:params.get('android')==='1'});
 }else if(shared){
  history.replaceState(null,'',location.pathname);
  openInEditor({title:params.get('title')||'Shared text',text:shared,source:'Shared'});
 }else if(location.hash==='#sample'){
  openSample();
 }else if(location.hash==='#tools'){
  switchView('editor');openMoreMenu();
 }else if(location.hash==='#editor'){
  switchView('editor');
 }else{
  switchView('home');
 }
}else{
 addEventListener('focusin',e=>{if(panel.open)return;last=eligible(e.target)?e.target:null;pen.hidden=!last});
 addEventListener('focusout',()=>setTimeout(()=>{if(!panel.open&&!eligible(document.activeElement))pen.hidden=true},250));
 pen.onpointerdown=e=>e.preventDefault();pen.onclick=()=>show();
 if(location.hash==='#write')show('');
}
addEventListener('keydown',e=>{
 if(e.altKey&&e.shiftKey&&e.code==='KeyW'){e.preventDefault();show()}
 if(panel.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save(true)}
 if(panel.open&&view==='editor'&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'){e.preventDefault();id('findBar').hidden=false;id('findInput').focus()}
});
