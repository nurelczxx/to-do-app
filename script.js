const I={pen:'<svg viewBox="0 0 24 24"><path d="M16 3l5 5L8 21H3v-5z"/></svg>',del:'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',ok:'<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',moon:'<svg viewBox="0 0 24 24"><path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/></svg>',sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>'};
let tasks=[{id:1,text:'Learn React',done:false},{id:2,text:'Prototyping To-Do List',done:true},{id:3,text:'Push to Github',done:false}];
let filter='all',editing=null,viewName='tasks',nid=4,dark=matchMedia('(prefers-color-scheme: dark)').matches;
try{const s=localStorage.getItem('todo-theme');if(s)dark=s==='dark';const t=localStorage.getItem('todo-tasks');if(t){tasks=JSON.parse(t);nid=Math.max(0,...tasks.map(x=>x.id))+1}}catch(e){}
const $=id=>document.getElementById(id);
let profile={name:'Jane Doe'};
try{const p=localStorage.getItem('todo-profile');if(p)profile=JSON.parse(p)}catch(e){}
function applyProfile(){$('pname').textContent=profile.name||'Your name';try{localStorage.setItem('todo-profile',JSON.stringify(profile))}catch(e){}}
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let aiFn=null;
function setupAi(){
  const b=$('ai');if(!b||!aiFn)return;b.hidden=false;
  b.onclick=async()=>{
    const x=$('in').value.trim();if(!x){$('in').focus();return}
    b.disabled=true;b.textContent='…';
    try{
      const r=await aiFn.json('Break this task into 3 to 5 short, concrete subtasks (max 6 words each). Task: '+JSON.stringify(x)+'. Reply only with a JSON array of strings, in the same language as the task.');
      (Array.isArray(r)?r:[]).slice(0,6).forEach(s=>{if(typeof s==='string'&&s.trim())tasks.push({id:nid++,text:s.trim().slice(0,80),done:false})});
      save();
    }catch(e){}
    render();
  };
}
function save(){try{localStorage.setItem('todo-tasks',JSON.stringify(tasks))}catch(e){}}
function applyTheme(){document.documentElement.setAttribute('data-theme',dark?'dark':'light');$('theme').innerHTML=dark?I.sun:I.moon;try{localStorage.setItem('todo-theme',dark?'dark':'light')}catch(e){}}
function render(){
  const v=$('view');
  if(viewName==='settings'){
    v.innerHTML=`<h1>Settings</h1><div class="set"><div class="row"><span>Name</span><input class="fld" id="fn" maxlength="30" placeholder="Your name" value="${esc(profile.name)}"></div><div class="row"><span>Dark mode</span><button class="sw ${dark?'on':''}" id="sw" aria-label="Dark mode"></button></div><div class="row"><span>Remove completed tasks</span><button class="sm" id="clr">Clear</button></div></div>`;
    $('fn').oninput=e=>{profile.name=e.target.value;applyProfile()};
    $('sw').onclick=()=>{dark=!dark;applyTheme();render()};
    $('clr').onclick=()=>{tasks=tasks.filter(t=>!t.done);save()};
    return;
  }
  const left=tasks.filter(t=>!t.done).length;
  const list=tasks.filter(t=>filter==='all'||(filter==='active'?!t.done:t.done));
  const items=list.map(t=>`<div class="task ${t.done?'done':''}" data-id="${t.id}">
    <button class="chk" data-a="tg" aria-label="Toggle">${I.ok}</button>
    ${editing===t.id?`<input type="text" id="ed" value="${esc(t.text)}">`:`<span class="t">${esc(t.text)}</span>`}
    <span class="act"><button data-a="ed" aria-label="Edit">${editing===t.id?I.ok:I.pen}</button><button data-a="rm" aria-label="Delete">${I.del}</button></span></div>`).join('');
  const empty=`<div class="empty"><svg viewBox="0 0 120 100"><circle cx="60" cy="22" r="9"/><path d="M60 31v28M60 40l-18 10M60 40l20-8M60 59l-12 26M60 59l14 26"/><path d="M28 90h64" stroke-dasharray="3 4"/></svg><div>No tasks here yet.<br>Add one above to get started.</div></div>`;
  v.innerHTML=`<h1>My Tasks</h1>
  <div class="add"><input id="in" placeholder="Type your task here.." maxlength="80"><button class="btn" id="add">${I.plus}Add</button><button class="btn ai" id="ai" hidden title="Split this task into subtasks with Claude">✨</button></div>
  <div class="bar"><span>${['all','active','completed'].map(f=>`<button data-f="${f}" class="${filter===f?'on':''}">${f[0].toUpperCase()+f.slice(1)}</button>`).join(' | ')}</span><span>${left} task${left===1?'':'s'} left</span></div>
  ${items||empty}`;
  const add=()=>{const i=$('in'),x=i.value.trim();if(!x)return;tasks.push({id:nid++,text:x,done:false});save();render();$('in').focus()};
  $('add').onclick=add;$('in').onkeydown=e=>{if(e.key==='Enter')add()};setupAi();
  v.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filter=b.dataset.f;render()});
  v.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
    const id=+b.closest('.task').dataset.id,t=tasks.find(x=>x.id===id),a=b.dataset.a;
    if(a==='tg')t.done=!t.done;
    if(a==='rm')tasks=tasks.filter(x=>x.id!==id);
    if(a==='ed'){if(editing===id){const x=$('ed').value.trim();if(x)t.text=x;editing=null}else editing=id}
    save();render();if(editing){const e=$('ed');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}
  });
  const e=$('ed');if(e)e.onkeydown=ev=>{if(ev.key==='Enter')e.closest('.task').querySelector('[data-a=ed]').click();if(ev.key==='Escape'){editing=null;render()}};
}
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{viewName=b.dataset.v;document.querySelectorAll('.nav').forEach(n=>n.classList.toggle('on',n===b));render()});
$('burger').onclick=()=>$('app').classList.toggle('min');
$('theme').onclick=()=>{dark=!dark;applyTheme();if(viewName==='settings')render()};
if(innerWidth<600)$('app').classList.add('min');
applyTheme();applyProfile();render();
try{if(window.claude&&claude.use)claude.use('sample').then(s=>{if(s){aiFn=s;setupAi()}}).catch(()=>{})}catch(e){}
