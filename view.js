'use strict'
const paths={
 message:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2M7 9h10M7 13h6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',
 list:'M3 6l2 2 4-5m3 3h9M3 13l2 2 4-5m3 3h9M4 20h3m5 0h9',
 doc:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6M9 16h5',
 plus:'M12 5v14M5 12h14',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
 scan:'M9 3H4a1 1 0 0 0-1 1v5M15 3h6v6M3 15v6h6m6 0h6v-6M7 12l3 3 7-7',
 Confirmed:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
 Missing:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12h8',
 copy:'M8 8h13v13H8zM15 5V3H3v12h2',close:'M6 6l12 12M18 6 6 18'}
paths.Unclear=paths.help;paths.ask=paths.message
const $=id=>document.getElementById(id),raw=$('raw'),content=$('content'),modal=document.querySelector('dialog')
const make=(tag,cls='',text='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=text;return n}
function icon(name){let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','ico');svg.setAttribute('aria-hidden','true');let p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',paths[name]);svg.append(p);return svg}
function button(text,fn,cls='',name){let b=make('button',cls,text);b.onclick=fn;if(name)b.prepend(icon(name));return b}
document.querySelectorAll('[data-i]').forEach(n=>n.prepend(icon(n.dataset.i)))
const examples=['','We need a modern 5-page website for our bakery with a contact form and online ordering.\n\nWe’ll provide the copy and photos by 12 May. No online payments. Maybe add a blog.\n\nWe’d like to launch ASAP. Our budget is $2,500.','Build a modern website quickly.','Build a website but do not include payments. We will provide photos by March 1. Launch by June 1. Launch by July 1.','']
let state,view=0,filter='All',timer,example=false
function toast(t){clearTimeout(timer);$('notice').textContent=t;$('notice').hidden=false;timer=setTimeout(()=>$('notice').hidden=true,2500)}
function dialog(t){$('title').textContent=t;$('detail').replaceChildren();modal.showModal();return $('detail')}
$('close').onclick=()=>modal.close()
function confirmAction(title,text,go){const d=dialog(title);d.append(make('p','',text),button('Continue',()=>{modal.close();go()},'primary'),button('Cancel',()=>modal.close()))}
$('help').onclick=()=>{const d=dialog('How it works');for(const s of ['1. Replace the example with one English client message and choose Review request.','2. Select a quote to find the original text. Check unclear and missing decisions before making commitments.','3. Edit the draft and checklist. Use Questions to copy the top five or record a client reply. Replies stay separate from the source.','4. Copy or save your work before you close this tab, replace the request or run a fresh review.'])d.append(make('p','',s))}
$('about').onclick=()=>dialog('Privacy & limitations').append(make('p','','BriefReady runs English pattern rules in this tab. The app sends no request text to a server and keeps no browser history of drafts. Files and clipboard copies remain on your device.'),make('p','','Rules can miss context, unusual dates, implied actions or conflicting instructions. Compare each finding with the message before sharing. Manually entered replies are unverified.'))
async function copy(text){
 if(!text.trim())return toast('Nothing to copy')
 try{await navigator.clipboard.writeText(text);toast('Copied to clipboard')}
 catch{let d=dialog('Copy manually'),a=make('textarea');a.value=text;d.append(a);a.select()}
}
function refresh(){
 $('length').textContent=raw.value.length+' characters'
 $('sample').textContent=example?'Example request':'Original message'
}
function review(scroll=true){
 if(!raw.value.trim()){raw.focus();return toast('Paste a client request first')}
 if(state?.source!==raw.value){
 const rows=analyse(raw.value),data=compose(rows)
 state={source:raw.value,rows,brief:data.brief,tasks:data.tasks.map(value=>({value,done:false})),questions:data.questions.map(value=>({value,answer:''})),dirty:false}
 }
 filter='All';render(0)
 if(scroll){toast('Review ready');if(innerWidth<=900)document.querySelector('.results').scrollIntoView({behavior:'smooth'})}
}
function load(i){
 example=!!examples[i];raw.value=examples[i];state=null;refresh()
 if(example)review(false);else{render(0);raw.focus()}
}
function replace(i){
 if(state?.dirty||(!example&&raw.value.trim()))confirmAction('Replace request?','This will clear the current message and any edits in this tab.',()=>load(i))
 else load(i)
}
$('examples').onchange=e=>{const i=e.target.selectedIndex;e.target.selectedIndex=0;if(i)replace(i)}
$('reset').onclick=$('clear').onclick=()=>replace(4)
raw.onfocus=()=>{if(example)raw.select()}
raw.oninput=()=>{example=false;refresh();render(0)}
raw.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('review').click()}}
$('review').onclick=()=>{if(state?.dirty&&raw.value!==state.source)confirmAction('Run a new review?','Copy any edits first. A new analysis replaces this draft.',()=>review());else review()}
const tabs=[...document.querySelectorAll('[data-tab]')]
tabs.forEach((b,i)=>b.onclick=()=>render(i))
function render(i){
 view=i;content.replaceChildren()
 tabs.forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',j===i)})
 if(!state||state.source!==raw.value){
 let e=make('div','empty');e.append(icon('doc'),make('h2','','Ready for a new review'),make('p','','Enter one client message and select Review request.'))
 e.querySelector('h2').style.justifyContent='center'
 if(state)e.append(button('Restore previous request',()=>{raw.value=state.source;refresh();render(i)},'line'))
 return content.append(e)
 }
 ;[findings,draft,questions][i]()
}
function findings(){
 const groups=['All','Confirmed','Unclear','Missing'],chips=make('div','chips')
 content.append(chips)
 for(let g of groups){
  const rows=state.rows.filter(x=>x.status===g||g==='All')
  const b=button(g,()=>{filter=g;render(0)},g+(filter===g?' chosen':''),g==='All'?null:g)
  b.append(make('b','',rows.length));b.setAttribute('aria-pressed',filter===g);chips.append(b)
  if(g==='All'||(filter!=='All'&&filter!==g))continue
  if(!rows.length){if(filter===g)content.append(make('p','','No findings in this category.'));continue}
  content.append(make('div','kicker',g==='Confirmed'?'Confirmed requirements':g==='Unclear'?'Needs clarification':'Missing decisions'))
  for(const r of rows){
   let line=make('div','finding'),badge=make('div','badge '+g),text=make('div','copytext')
   badge.append(icon(g))
   const labels={Deliverable:'Project deliverable',Launch:'Launch date',Content:'Content ownership',Features:'Features',Exclusion:'Out of scope',Quality:'Style or quality',Constraints:'Budget or constraints',Scope:'Project scope',Approval:'Definition of done'}
   text.append(make('h3','',labels[r.label]||r.label))
   if(r.quote){
    let q=button('“'+r.quote+'”',()=>{
     raw.focus();raw.setSelectionRange(r.start,r.start+r.quote.length)
     raw.scrollTop=raw.scrollHeight*(r.start/raw.value.length)-raw.clientHeight/3
     if(innerWidth<=900)raw.scrollIntoView({block:'center'})
    },'link')
    q.title='Show original phrase';text.append(q)
   }
   if(r.question)text.append(make('p','',r.question))
   line.append(badge,text)
   if(r.question)line.append(button('Reply',()=>{render(2);const pos=compose(state.rows).questions.indexOf(r.question);const el=content.querySelectorAll('.reply')[pos];if(el){el.hidden=false;el.focus()}}))
   content.append(line)
  }
 }
 const foot=make('div','row');foot.append(button('Edit draft',()=>render(1),'primary','doc'),button('Client questions',()=>render(2),'line'));content.append(foot)
}
function heading(t,act,fn){let row=make('div','row');row.append(make('h2','',t),button(act,fn,'line','copy'));content.append(row)}
function field(title,value,set,multi=false){
 let a=make(multi?'textarea':'input')
 if(!multi)a.type='text'
 a.setAttribute('aria-label',title);a.value=value
 a.oninput=()=>{state.dirty=true;set(a.value)}
 return a
}
function tasksText(){return state.tasks.filter(t=>t.value.trim()).map(t=>(t.done?'[x] ':'[ ] ')+t.value).join('\n')||'To be confirmed'}
function replies(){return state.questions.filter(q=>q.answer.trim()).map(q=>q.value+'\nReply: '+q.answer).join('\n\n')}
function full(){return 'PROJECT BRIEF\n'+state.brief+'\n\nDELIVERABLES\n'+tasksText()+(replies()?'\n\nCLIENT REPLIES (entered manually)\n'+replies():'')}
function draft(){
 heading('Project brief','Copy brief',()=>copy(full()))
 content.append(make('p','','Edit the draft directly. Source findings stay unchanged.'))
 let a=field('Edit brief',state.brief,t=>state.brief=t,true);content.append(a);a.style.height=Math.min(490,a.scrollHeight+5)+'px'
 heading('Deliverables','Copy list',()=>copy(tasksText()))
 if(!state.tasks.length)content.append(make('p','','To be confirmed'))
 state.tasks.forEach((t,i)=>{
  let r=make('div','check'),box=make('input');box.type='checkbox';box.checked=t.done;box.setAttribute('aria-label','Complete task '+(i+1))
  box.onchange=()=>{t.done=box.checked;state.dirty=true}
  let remove=button('',()=>{state.tasks.splice(i,1);state.dirty=true;render(1)},'','close');remove.setAttribute('aria-label','Remove task '+(i+1))
  r.append(box,field('Task '+(i+1),t.value,v=>t.value=v),remove);content.append(r)
 })
 const actions=make('div','row')
 actions.append(button('Add task',()=>{state.tasks.push({value:'',done:false});state.dirty=true;render(1);[...content.querySelectorAll('input[type=text]')].pop().focus()},'','plus'),button('Save .txt',()=>{
  const u=URL.createObjectURL(new Blob([full()+'\n\nOPEN QUESTIONS\n'+qs()+'\n\nORIGINAL REQUEST\n'+state.source],{type:'text/plain'}))
  let l=make('a');l.href=u;l.download='BriefReady.txt';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)
 },'line'))
 content.append(actions)
 if(replies()){content.append(make('h3','','Client replies · entered manually'),make('p','replies',replies()))}
}
function qs(n){return state.questions.filter(q=>!q.answer.trim()&&q.value.trim()).slice(0,n).map((q,i)=>i+1+'. '+q.value).join('\n')}
function questions(){
 heading('Client questions','Copy top 5',()=>copy(qs(5)))
 content.append(make('p','','Edit in priority order. Answered questions drop out of copied lists. Replies appear below the draft.'))
 if(!state.questions.length)content.append(make('p','','No open questions detected. Check the original request.'))
 state.questions.forEach((q,i)=>{
  const r=make('div','check'),a=field('Question '+(i+1),q.value,v=>q.value=v,true)
  a.rows=2;a.style.minHeight='0';a.style.margin='0'
  let reply=field('Reply '+(i+1),q.answer,v=>q.answer=v,true);reply.className='reply';reply.placeholder='Record the client’s reply…';reply.hidden=!q.answer
  r.append(make('span','',i+1),a,button('Reply',()=>{reply.hidden=!reply.hidden;if(!reply.hidden)reply.focus()},'line'))
  content.append(r,reply)
 })
 content.append(button('Copy all open questions',()=>copy(qs()),'primary','copy'))
}
window.addEventListener('beforeunload',e=>{if(state?.dirty){e.preventDefault();e.returnValue=true}})
load(1)
