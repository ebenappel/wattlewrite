function field(label,value='',kind='text',p=body){
 const l=make(p,'label',label),e=make(l,kind==='area'?'textarea':'input','');if(kind==='area')e.rows=5;else e.type=kind;e.value=value;return e;
}
function choices(p,items){const s=make(p,'select','');for(let label of items)make(s,'option',label);return s}
function jump(a,b){sub.close();locateRange(a,Math.max(0,b-a))}
function preview(label,text,a=0,b=getText().length){
 popup(label);make(body,'p','Review this version before applying it. Your original stays in the editor until you choose Replace.');
 const draft=field('Proposed text',text,'area');draft.rows=10;
 btn(body,'Replace',()=>{
  if(!draft.value||!confirm('Replace the selected passage or draft?'))return;
  const full=getText();
  if(a===0&&b===full.length)set(draft.value);
  else replaceRangeInEditor(a,b-a,draft.value);
  jump(a,a+draft.value.length);
 },'green');
 btn(body,'Save as text',()=>download('WattleWrite.txt',draft.value,'text/plain'));
 btn(body,'Copy result',async()=>{try{await navigator.clipboard.writeText(draft.value);status('Copied.');sub.close()}catch{draft.select()}});
}
function summarise(t,count){
 const lines=t.match(/[^.!?\n]+[.!?]+|[^.!?\n]+/g)||[],freq=new Map();
 const terms=lines.map(s=>[...new Set((s.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(x=>!['from','were','they','that','this','when','which','with','what','your','have','will','there','about','would','then','these'].includes(x)))]);
 for(let a of terms)for(let x of a)freq.set(x,1+(freq.get(x)||0));
 return lines.map((x,i)=>({i,x:x.trim(),score:terms[i].reduce((s,k)=>s+Math.log(1+freq.get(k)),0)/Math.sqrt(terms[i].length||1)+(i===0?1:0)})).filter(a=>a.x).sort((a,b)=>b.score-a.score).slice(0,count).sort((a,b)=>a.i-b.i).map(a=>a.x).join('\n\n');
}
function snippetsPanel(){
 popup('Reusable snippets');const items=get('clips',[]);const a=field('Name'),v=field('Text to insert','','area');
 btn(body,'Save snippet',()=>{if(!a.value.trim()||!v.value.trim())return alert('Enter a name and text.');if(put('clips',[{name:a.value.trim(),text:v.value},...items]))snippetsPanel()},'green');
 for(let [i,o] of items.entries()){
  const line=bar(body);line.className='bar full';
  btn(line,'Insert '+o.name,()=>{sub.close();insertAtCursor(o.text)});
  btn(line,'Delete',()=>{if(confirm('Delete this snippet?')&&put('clips',items.filter((_,j)=>j!==i)))snippetsPanel()},'danger');
 }
}
function openStylePairs(){
 popup('My wording rules (up to 80)');
 const f=field('One per line: avoid => prefer',get('stylePairs',[]).map(p=>p.join(' => ')).join('\n'),'area');
 f.placeholder='ASAP => as soon as you can';
 btn(body,'Save rules',()=>{
  const pairs=f.value.split('\n').filter(s=>s.trim()).map(l=>l.split('=>').map(s=>s.trim()));
  if(pairs.length>80||pairs.some(p=>p.length!==2||p.some(v=>!v||v.length>100)))return alert('Use up to 80 pairs, up to 100 characters per phrase.');
  if(put('stylePairs',pairs)){category='All';sub.close();renderAssistant();status('Saved '+pairs.length+' wording rules.')}
 },'green');
}
function backups(){
 popup('Draft backup');
 make(body,'p','Includes saved drafts with history, personal words, wording rules and snippets in an unencrypted JSON file (WW1 format). Import adds new copies and never overwrites existing drafts.');
 btn(body,'Export backup',()=>download('WattleWrite-backup.json',JSON.stringify({format:'WW1',drafts,words,pairs:get('stylePairs',[]),clips:get('clips',[])}),'application/json'),'green');
 const f=field('Import backup','','file');f.accept='.json';
 f.onchange=async()=>{try{
  const file=f.files[0];if(!file)return;if(file.size>8000000)throw Error();
  const x=JSON.parse(await file.text()),str=v=>typeof v==='string',list=a=>Array.isArray(a)&&a.every(str);
  if(x.format!=='WW1'||!list(x.words)||!x.pairs.every(p=>list(p)&&p.length===2&&p.every(k=>k.trim()&&k.length<=100))||!x.clips.every(s=>str(s.name)&&str(s.text))||!x.drafts.every(d=>str(d.title)&&str(d.text)&&list(d.versions)))throw Error();
  if(!confirm('Import '+x.drafts.length+' drafts as new copies and merge writing preferences?'))return;
  const next=x.drafts.map(d=>({id:crypto.randomUUID(),date:Date.now(),title:d.title,text:d.text,html:str(d.html)?sanitizeHtml(d.html):null,source:str(d.source)?d.source:'This device',driveId:str(d.driveId)?d.driveId:'',comments:Array.isArray(d.comments)?d.comments:[],versions:d.versions.slice(0,4),group:str(d.group)?d.group:'Imported',star:!!d.star})).concat(drafts);
  if(!put('drafts',next))return;drafts=next;
  const merged=[...new Set(words.concat(x.words))];if(!put('words',merged))return;words=merged;
  if(!put('clips',get('clips',[]).concat(x.clips))||!put('stylePairs',[...new Map([...x.pairs,...get('stylePairs',[])])].slice(0,80)))return;
  sub.close();if(view==='home')renderHome();status('Backup imported.');
 }catch{alert('Choose a valid WattleWrite backup under 8 MB.')}};
}
function dictated(text){
 const v=String(text||'').trim();if(!v)return;
 if(view==='popup'){const pe=id('popEditor');pe.value=(pe.value?pe.value+' ':'')+v;renderPopupIssues();return}
 if(view!=='editor')openInEditor({title:'Voice draft',text:v,source:'This device'});
 else{
  popup('Review dictation');const f=field('Your words',v,'area');
  btn(body,'Insert at cursor',()=>{sub.close();insertAtCursor(f.value)},'green');
 }
}
function openOutline(){
 popup('Document outline');
 const t=getText();
 const headings=[...t.matchAll(/^(?:#{1,6} +.+|[^\n]{2,70}:|[A-Z][A-Z \d]{3,60})$/gm)];
 const domHeadings=[...ed.querySelectorAll('h1,h2,h3')];
 if(!headings.length&&!domHeadings.length){
  make(body,'p','Use Heading 1 / Heading 2 from the + toolbar button, start a line with # and a space, use capitals, or end a heading with a colon.');
  return;
 }
 if(domHeadings.length){
  for(let h of domHeadings.slice(0,120)){
   btn(body,h.textContent.trim().slice(0,80),()=>{sub.close();h.scrollIntoView({behavior:'smooth',block:'center'})});
  }
 }
 for(let m of headings.slice(0,120)){
  btn(body,m[0],()=>jump(m.index,m.index+m[0].length));
 }
}
function improve(){
 popup('Improve your draft');
 const full=getText(),sel=getSelectionOffsets();
 const a=sel.collapsed?0:sel.a,b=sel.collapsed?full.length:sel.b,t=full.slice(a,b);
 make(body,'p',(sel.collapsed?'Whole draft':'Selected passage')+' · '+(t.match(/\S+/g)||[]).length+' words. All processing stays offline on this device.');
 if(!standalone&&typeof appAction==='function')btn(body,appLabel,appAction,'green');
 btn(body,'Summarise',()=>{
  if(!t.trim())return alert('Write or open a document first.');
  popup('Extract key sentences');
  make(body,'p','Ranks original sentences by recurring words, then restores their order.');
  for(let n of [1,3,5,8])btn(body,n+' sentence'+(n===1?'':'s'),()=>preview('Key sentences',summarise(t,n),a,b));
 },'green');
 btn(body,'Simplify wording',()=>{
  let r=t;
  for(let [k,v] of Object.entries({...simple,'at a later date':'later','a sufficient number of':'enough','in close proximity to':'near','with the exception of':'except','make use of':'use','commence':'start','terminate':'end','endeavour':'try','demonstrate':'show','approximately':'about','assistance':'help','in the near future':'soon','in the absence of':'without','regarding':'about'}))r=r.replace(new RegExp('https?://\\S+|\\S+@\\S+|\\x60[^\\x60]*\\x60|\\b('+k+')\\b','gi'),(x,y)=>y?caps(x,v):x);
  if(r===t)return alert('No matching phrases.');
  preview('Plain English',r,a,b);
 });
 btn(body,'My wording rules (80)',openStylePairs);
 btn(body,'Snippets',snippetsPanel);
 btn(body,'Draft backup',backups);
 btn(body,'Action items',()=>{
  const lines=t.split(/(?<=[.!?])\s+|\n+/).filter(x=>/^\s*(?:[-*☐]|\d+[.)]|\[ \]|todo|action|please|remember|call|email|send|check|book|buy|collect|pay|follow up|review|complete|submit)\b|\b(?:must|need to|due by|have to|will need|should|deadline)\b/i.test(x));
  if(!lines.length)return alert('No clear requests or checklist items detected.');
  preview('Possible action items',lines.map(x=>'• '+x.trim().replace(/^(?:[-*☐] |\[ \] )/,'')).join('\n'),a,b);
 });
 btn(body,'Dictate',()=>{sub.close();toggleDictation()});
 btn(body,'Outline',openOutline);
 btn(body,'Clean up text',()=>{
  popup('Clean up text');
  for(let [n,fn] of [
   ['Trim line ends',v=>v.replace(/[ \t]+$/gm,'')],
   ['Join wrapped lines',v=>v.replace(/([^\n])\n(?=[^\n])/g,'$1 ')],
   ['Remove duplicate lines',v=>[...new Set(v.split('\n'))].join('\n')],
   ['Sort lines',v=>v.split('\n').sort((x,y)=>x.localeCompare(y,'en-AU',{numeric:true})).join('\n')],
   ['Lower case',v=>v.toLowerCase()],
   ['Upper case',v=>v.toUpperCase()],
   ['Redact emails and phone numbers',v=>v.replace(/[\w.+-]+@[\w.-]+\.\w+/g,'[email]').replace(/(?:\+?61|0)(?:[ ()-]*\d){9}\b/g,'[phone]')]
  ])btn(body,n,()=>preview(n,fn(t),a,b));
  make(body,'p','Redaction covers common Australian numbers and email addresses only. Check names and addresses yourself.');
 });
 btn(body,'Writing target',()=>{
  popup('Writing target');
  const e=field('Target words (0 turns it off)',mode.target||0,'number');
  btn(body,'Set target',()=>{mode.target=Math.min(100000,Math.max(0,Math.floor(+e.value)||0));appearance();update();sub.close()},'green');
 });
 btn(body,'Review report',()=>{
  const report=[];
  for(let i=0;i<t.length;i+=40000){const chunk=t.slice(i,i+40000);for(let x of inspect(chunk))report.push((i+x.at+1)+' · '+x.type+': '+x.raw.slice(0,100)+(x.to?' → '+x.to:'')+' '+x.hint)}
  download('Writing-review.txt',title.value+'\nPositions relative to reviewed text. Up to 120 flags per 40,000 characters.\n\n'+(report.join('\n')||'No flags.'),'text/plain');
 });
 btn(body,'Share draft',async()=>{
  try{if(navigator.share)await navigator.share({title:title.value,text:t});else{await navigator.clipboard.writeText(t);sub.close();status('Copied for sharing.')}}
  catch(e){if(e.name!=='AbortError')alert('Use Copy or Export to share this text.')}
 });
}
