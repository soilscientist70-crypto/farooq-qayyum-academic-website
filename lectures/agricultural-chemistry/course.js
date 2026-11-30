'use strict';
const $=id=>document.getElementById(id);
let catalog=[],active=null,kind='All',requestId=0,scale=1.08;
const key='ss311-course-v1';
let saved={completed:[],notes:{},last:null};
try{const d=JSON.parse(localStorage.getItem(key));if(d&&Array.isArray(d.completed)&&d.notes&&typeof d.notes==='object')saved=d}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved));return true}catch{return false}}
function node(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
function counts(){ $('lecture-count').textContent=catalog.filter(x=>x.kind==='Lecture').length;$('practical-count').textContent=catalog.filter(x=>x.kind==='Practical').length;$('figure-count').textContent=catalog.reduce((s,x)=>s+x.images,0);$('completed-count').textContent=`${catalog.filter(x=>saved.completed.includes(x.id)).length} / ${catalog.length}`;$('resume').hidden=!catalog.some(x=>x.id===saved.last)}
function cards(){
 const q=$('search').value.trim().toLowerCase();const matches=catalog.filter(x=>(kind==='All'||x.kind===kind)&&[x.title,x.description,x.label,...x.headings.map(h=>h.text)].join(' ').toLowerCase().includes(q));
 $('cards').replaceChildren();$('animations-note').hidden=kind!=='Animation';$('empty').hidden=matches.length>0||kind==='Animation';$('results-status').textContent=kind==='Animation'?'No animated lessons published yet.':`${matches.length} ${matches.length===1?'resource':'resources'} available`;
 for(const x of matches){const c=node('article',null,'card');c.append(node('span',x.kind+' · '+x.label,'eyebrow'));if(saved.completed.includes(x.id))c.append(node('span','Studied','done'));c.append(node('h3',x.title),node('p',x.description),node('p',`${x.minutes} min read · ${x.images} figures / formulas · ${x.tables} tables`,'meta'));const b=node('button',x.kind==='Practical'?'Open practical':'Read chapter');b.addEventListener('click',()=>openLesson(x.id));c.append(b);$('cards').append(c)} counts();
}
function updateUrl(id){const u=new URL(location.href);if(id)u.searchParams.set('lesson',id);else u.searchParams.delete('lesson');history.pushState(null,'',u)}
function dashboard(push=true){requestId++;active=null;$('dashboard').hidden=false;$('reader').hidden=true;if(push)updateUrl(null);cards();window.scrollTo(0,0)}
async function openLesson(id,push=true){
 const x=catalog.find(x=>x.id===id);if(!x){dashboard(false);return}
 const req=++requestId;active=x;$('dashboard').hidden=true;$('reader').hidden=false;$('lesson-title').textContent=x.title;$('lesson-label').textContent=`SS-311 · ${x.kind} · ${x.label}`;$('lesson-description').textContent=x.description;$('studied').checked=saved.completed.includes(x.id);$('personal-notes').value=saved.notes[x.id]||'';$('note-status').textContent='';$('lesson-content').replaceChildren();$('sections').replaceChildren();$('load-status').textContent='Opening lesson…';$('print').disabled=true;$('download').href=x.file;$('download').download=x.id+'.html';
 if(push)updateUrl(id);saved.last=id;persist();const idx=catalog.indexOf(x);$('previous').disabled=idx===0;$('next').disabled=idx===catalog.length-1;
 for(const h of x.headings){const a=node('a',h.text,h.level>2?'deep':'');a.href='#'+h.id;$('sections').append(a)}
 if(matchMedia('(max-width:700px)').matches)$('section-details').open=false;
 window.scrollTo(0,0);$('lesson-title').focus({preventScroll:true});
 try{const r=await fetch(x.file);if(!r.ok)throw Error('Unavailable');const text=await r.text();if(req!==requestId)return;$('lesson-content').innerHTML=text;$('load-status').textContent='';$('print').disabled=false;
 for(const img of $('lesson-content').querySelectorAll('.lesson-figure')){img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','Enlarge illustration');const enlarge=()=>{$('large-figure').src=img.src;$('large-figure').alt=img.alt;$('figure-dialog').showModal()};img.addEventListener('click',enlarge);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enlarge()}})}
 }catch{if(req===requestId){$('load-status').textContent='The lesson could not be opened. Check your connection and use Retry.';const retry=node('button','Retry');retry.onclick=()=>openLesson(id,false);$('lesson-content').append(retry)}}
}
document.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.kind;document.querySelectorAll('[data-kind]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));cards()}));
$('search').addEventListener('input',cards);$('start').onclick=()=>catalog.length&&openLesson(catalog[0].id);$('resume').onclick=()=>openLesson(saved.last);$('back').onclick=()=>dashboard();$('studied').onchange=()=>{if(!active)return;saved.completed=saved.completed.filter(x=>x!==active.id);if($('studied').checked)saved.completed.push(active.id);persist();counts()};$('personal-notes').oninput=()=>{if(!active)return;saved.notes[active.id]=$('personal-notes').value;$('note-status').textContent=persist()?'Saved in this browser.':'Browser storage unavailable. Download your notes to keep them.'};
$('export-notes').onclick=()=>{if(!active)return;const blob=new Blob([active.title+'\n\n'+$('personal-notes').value],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=node('a');a.href=url;a.download=active.id+'-study-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('smaller').onclick=()=>{scale=Math.max(.95,scale-.08);document.documentElement.style.setProperty('--text-size',scale+'rem')};$('larger').onclick=()=>{scale=Math.min(1.65,scale+.08);document.documentElement.style.setProperty('--text-size',scale+'rem')};
$('print').onclick=async()=>{const imgs=[...$('lesson-content').querySelectorAll('img')];await Promise.all(imgs.map(i=>{i.loading='eager';return i.decode().catch(()=>{})}));window.print()};$('previous').onclick=()=>{const i=catalog.indexOf(active);if(i>0)openLesson(catalog[i-1].id)};$('next').onclick=()=>{const i=catalog.indexOf(active);if(i<catalog.length-1)openLesson(catalog[i+1].id)};$('close-figure').onclick=()=>$('figure-dialog').close();
window.addEventListener('popstate',()=>{const id=new URL(location.href).searchParams.get('lesson');id?openLesson(id,false):dashboard(false)});
fetch('catalog.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{catalog=data;cards();const id=new URL(location.href).searchParams.get('lesson');if(id)openLesson(id,false)}).catch(()=>{$('results-status').textContent='Unable to load course materials. Check your connection and reload this page.';$('start').disabled=true});
