
const PRE = window.DAN_VAULT_PRELOAD || {letters:[],episodes:[]};
const KEY_LETTERS='danVaultLettersV2', KEY_CONTACTS='danVaultContactsV2';
const symptomTerms = {
 "Sleep / activation":["reduced sleep","poor sleep","insomnia","not able to sleep","racing thoughts","speech rate","excess of energy","increased energy","agitation","restless","overactive","activated"],
 "Mood / mixed":["mixed","mixed affective","irritability","irritable","low mood","rapid mood","mood changes","withdrawal","anxiety"],
 "Behaviour / fixation":["task fixation","fixation","cleaning","chores","research","planning","spending","impulsive","social disinhibition","increased libido","sociability"],
 "Risk / safety":["suicidal","risk","intent","plan","paranoia","psychosis","confusion"]
};
function loadLetters(){
 const saved=JSON.parse(localStorage.getItem(KEY_LETTERS)||'[]');
 const map=new Map();
 [...PRE.letters,...saved].forEach(l=>map.set(l.id||l.fileName||l.title, {...l, id:l.id||l.fileName||crypto.randomUUID()}));
 return [...map.values()].sort((a,b)=>(a.date||'').localeCompare(b.date||''));
}
function saveExtraLetter(letter){
 const saved=JSON.parse(localStorage.getItem(KEY_LETTERS)||'[]');
 saved.push({...letter,id:crypto.randomUUID(),added:new Date().toISOString()});
 localStorage.setItem(KEY_LETTERS,JSON.stringify(saved));
}
function loadContacts(){
 const def=[{name:'Lisa',phone:'',role:'Family safety contact'},{name:'Crisis Team',phone:'',role:'Mental health crisis line'},{name:'CMHT',phone:'',role:'Community mental health team'},{name:'NHS 111',phone:'111',role:'Urgent medical advice'},{name:'Emergency 999',phone:'999',role:'Emergency'}];
 return JSON.parse(localStorage.getItem(KEY_CONTACTS)||JSON.stringify(def));
}
function saveContacts(c){localStorage.setItem(KEY_CONTACTS,JSON.stringify(c))}
function $(id){return document.getElementById(id)}
function show(tab){
 document.querySelectorAll('.screen').forEach(s=>s.classList.add('hidden'));
 document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
 $(tab).classList.remove('hidden'); document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
 if(tab==='home') renderHome(); if(tab==='letters') renderLetters(); if(tab==='continuous') renderContinuous(); if(tab==='episodes') renderEpisodes(); if(tab==='contacts') renderContacts(); if(tab==='search') renderSearch();
}
function escapeHtml(s){return (s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function formatDate(d){if(!d)return 'No date'; const x=new Date(d+'T00:00:00'); return x.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});}
function extractSymptoms(text){
 const out=[];
 const low=(text||'').toLowerCase();
 Object.entries(symptomTerms).forEach(([group,terms])=>{
   const hits=terms.filter(t=>low.includes(t.toLowerCase()));
   if(hits.length) out.push({group,hits});
 });
 return out;
}
function renderHome(){
 const letters=loadLetters(); const latest=letters[letters.length-1]||{};
 $('homeStats').innerHTML=`<div class="grid">
 <div class="card span4"><div class="stat">${letters.length}</div><div class="muted">letters stored</div></div>
 <div class="card span4"><div class="stat">${PRE.episodes.length}</div><div class="muted">episode markers preloaded</div></div>
 <div class="card span4"><div class="stat">${latest.clinicDate||'—'}</div><div class="muted">latest clinic letter</div></div>
 </div>`;
 const contacts=loadContacts().slice(0,5);
 $('frontContacts').innerHTML=contacts.map(c=>`<div class="item contact"><div><b>${escapeHtml(c.name)}</b><br><span class="small">${escapeHtml(c.role||'')}</span></div><div>${c.phone?`<a class="btn" href="tel:${escapeHtml(c.phone)}">Call</a>`:'<span class="muted">No number</span>'}</div></div>`).join('');
}
function letterCard(l,i){
 const sy=extractSymptoms(l.text);
 return `<div class="item">
 <div class="row"><span class="date">${formatDate(l.date)}</span><span class="pill blue">${escapeHtml(l.clinicDate||'')}</span><span class="pill">${escapeHtml(l.fileName||'added letter')}</span></div>
 <h3>${escapeHtml(l.title||'Untitled')}</h3><p class="muted">${escapeHtml(l.summary||'')}</p>
 <div>${sy.slice(0,4).map(s=>`<span class="pill gold">${escapeHtml(s.group)}: ${s.hits.length}</span>`).join('')}</div>
 <div class="row"><button onclick="viewLetter('${l.id||l.fileName}')">View letter</button><button onclick="copyLetter('${l.id||l.fileName}')">Copy text</button></div>
 </div>`;
}
function renderLetters(){
 const letters=loadLetters();
 $('lettersList').innerHTML=letters.map(letterCard).join('');
}
function viewLetter(id){
 const l=loadLetters().find(x=>(x.id||x.fileName)===id); if(!l)return;
 $('letterViewer').classList.remove('hidden');
 $('letterViewer').innerHTML=`<div class="card span12"><div class="row"><button onclick="$('letterViewer').classList.add('hidden')">Close</button><button onclick="copyLetter('${id}')">Copy</button></div><h2>${escapeHtml(l.title)}</h2><p class="muted">${formatDate(l.date)} • ${escapeHtml(l.fileName||'')}</p><div class="textdoc">${escapeHtml(l.text)}</div></div>`;
 $('letterViewer').scrollIntoView({behavior:'smooth'});
}
async function copyLetter(id){
 const l=loadLetters().find(x=>(x.id||x.fileName)===id); if(l) await navigator.clipboard.writeText(l.text||'');
}
function renderContinuous(){
 const letters=loadLetters();
 $('continuousDoc').innerHTML=letters.map(l=>`==== ${formatDate(l.date)} — ${escapeHtml(l.title)} ====\n\n${escapeHtml(l.text)}`).join("\n\n\n");
}
function renderEpisodes(){
 const letters=loadLetters();
 const auto = letters.map(l=>({letter:l,sy:extractSymptoms(l.text)})).filter(x=>x.sy.length);
 $('episodesList').innerHTML = PRE.episodes.map(e=>`<div class="item episode"><div class="row"><span class="date">${escapeHtml(e.id)}</span><span class="pill gold">${escapeHtml(e.status)}</span></div><h3>${escapeHtml(e.start)} → ${escapeHtml(e.end)}</h3><p>${escapeHtml(e.summary)}</p><p class="small">Duration: ${escapeHtml(e.duration)} • Source: ${escapeHtml(e.source)}</p></div>`).join('');
 $('symptomExtraction').innerHTML = auto.map(x=>`<div class="item"><h3>${formatDate(x.letter.date)} — ${escapeHtml(x.letter.title)}</h3>${x.sy.map(s=>`<div><b>${escapeHtml(s.group)}</b>: ${s.hits.map(h=>`<span class="pill">${escapeHtml(h)}</span>`).join('')}</div>`).join('')}</div>`).join('');
}
function renderContacts(){
 const contacts=loadContacts();
 $('contactsList').innerHTML=contacts.map((c,i)=>`<div class="item">
 <label>Name<input value="${escapeHtml(c.name)}" onchange="editContact(${i},'name',this.value)"></label>
 <label>Phone<input value="${escapeHtml(c.phone||'')}" onchange="editContact(${i},'phone',this.value)"></label>
 <label>Role<input value="${escapeHtml(c.role||'')}" onchange="editContact(${i},'role',this.value)"></label>
 <div class="row"><a class="btn" href="tel:${escapeHtml(c.phone||'')}">Call</a><button class="danger" onclick="deleteContact(${i})">Delete</button></div></div>`).join('');
}
function editContact(i,k,v){let c=loadContacts(); c[i][k]=v; saveContacts(c); renderHome();}
function deleteContact(i){let c=loadContacts(); c.splice(i,1); saveContacts(c); renderContacts(); renderHome();}
function addContact(){let c=loadContacts(); c.push({name:'New contact',phone:'',role:''}); saveContacts(c); renderContacts();}
function addLetterFromForm(){
 const title=$('newTitle').value.trim()||'New letter';
 const date=$('newDate').value||new Date().toISOString().slice(0,10);
 const text=$('newText').value.trim();
 if(!text){alert('Paste the letter text first. For Word/PDF/photo letters, copy and paste the text into the box.'); return;}
 saveExtraLetter({title,date,clinicDate:formatDate(date),summary:$('newSummary').value.trim(),fileName:'Added manually',text});
 $('newTitle').value=''; $('newText').value=''; $('newSummary').value=''; renderLetters(); show('letters');
}
function handleFileUpload(ev){
 const files=[...ev.target.files];
 files.forEach(f=>{
   const reader=new FileReader();
   reader.onload=()=>{
     const text=reader.result;
     saveExtraLetter({title:f.name.replace(/\.[^.]+$/,''),date:$('uploadDate').value||new Date().toISOString().slice(0,10),clinicDate:formatDate($('uploadDate').value||new Date().toISOString().slice(0,10)),summary:'Uploaded text file',fileName:f.name,text});
     renderLetters();
   };
   if(/\.(txt|md|csv|json)$/i.test(f.name)) reader.readAsText(f);
   else alert('This offline version can directly read .txt/.md files. For DOCX/PDF/photos, paste the text into the add-letter box.');
 });
}
function renderSearch(){ $('searchResults').innerHTML='';}
function doSearch(){
 const q=$('q').value.trim().toLowerCase(); if(!q){$('searchResults').innerHTML=''; return;}
 const letters=loadLetters();
 $('searchResults').innerHTML=letters.map(l=>{
   const idx=(l.text||'').toLowerCase().indexOf(q); if(idx<0 && !(l.title||'').toLowerCase().includes(q)) return '';
   const start=Math.max(0,idx-180), end=Math.min((l.text||'').length,idx+280);
   let snip=idx>=0 ? escapeHtml(l.text.slice(start,end)) : escapeHtml(l.summary||'');
   snip=snip.replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),m=>`<span class="searchhit">${m}</span>`);
   return `<div class="item"><span class="date">${formatDate(l.date)}</span><h3>${escapeHtml(l.title)}</h3><p>${snip}</p><button onclick="viewLetter('${l.id||l.fileName}')">View</button></div>`;
 }).join('') || '<p class="muted">No matches.</p>';
}
function exportData(){
 const payload={letters:loadLetters(),contacts:loadContacts(),episodes:PRE.episodes,exported:new Date().toISOString()};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
 const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='the-dan-vault-backup.json'; a.click();
}
function importData(ev){
 const f=ev.target.files[0]; if(!f)return;
 const reader=new FileReader(); reader.onload=()=>{
   try{ const data=JSON.parse(reader.result); 
     if(data.letters) localStorage.setItem(KEY_LETTERS,JSON.stringify(data.letters.filter(l=>!PRE.letters.some(p=>p.fileName===l.fileName))));
     if(data.contacts) saveContacts(data.contacts);
     alert('Backup imported.'); show('home');
   }catch(e){alert('Could not import backup.');}
 }; reader.readAsText(f);
}
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>show(b.dataset.tab)));
 $('fileUpload').addEventListener('change',handleFileUpload);
 $('q').addEventListener('input',doSearch);
 if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{});}
 show('home');
});
