{
// Blog de propaganda. Lo lee cualquiera; publica quien tenga el nivel que diga Ajustes (de partida, los oficiales).
const API=String((window.TABLON_CONFIG||{}).api||'').replace(/\/+$/,'');
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lee=(st,k)=>{try{return st.getItem(k)||''}catch(e){return ''}};
let token=lee(localStorage,'tablon-session');
const VC=lee(sessionStorage,'tablon-ver');   // «Ver como» elegido en el tablón
const POR=10;
const SUG=['batallas','operaciones','partisanos','logística','construcción','reclutamiento','humor'];
let L=null,YO=null,NIVEL='',TAG='',UNO='',MAS=POR,ED=null;
const COM={},ABI=new Set(),BOR={};   // comentarios cargados, cuáles están abiertos y lo que se está escribiendo

// Cada sitio: nombre, dirección para incrustar y si el vídeo es vertical
const h=location.hostname;
const SITIO={
 youtube:['YouTube',i=>`https://www.youtube-nocookie.com/embed/${i}?autoplay=1&rel=0`,0,i=>`https://youtu.be/${i}`],
 short:['YouTube',i=>`https://www.youtube-nocookie.com/embed/${i}?autoplay=1&rel=0`,1,i=>`https://www.youtube.com/shorts/${i}`],
 clip:['Twitch',i=>`https://clips.twitch.tv/embed?clip=${i}&parent=${h}&autoplay=true`,0,i=>`https://clips.twitch.tv/${i}`],
 twitch:['Twitch',i=>`https://player.twitch.tv/?video=${i}&parent=${h}&autoplay=true`,0,i=>`https://www.twitch.tv/videos/${i}`],
 streamable:['Streamable',i=>`https://streamable.com/e/${i}?autoplay=1`,0,i=>`https://streamable.com/${i}`],
 tiktok:['TikTok',i=>`https://www.tiktok.com/player/v1/${i}?autoplay=1`,1,i=>`https://www.tiktok.com/@_/video/${i}`],
};
const enlace=v=>v&&SITIO[v.k]?SITIO[v.k][3](v.id):'';
let tt;function toast(m){$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),3500)}

async function api(path,method='GET',body){
 const s=token&&VC!=='visita';
 const r=await fetch(API+path,{method,headers:{...(s?{authorization:'Bearer '+token,...(VC?{'x-ver-como':VC}:{})}:{}),...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(j.error||'Error '+r.status);
 return j;
}
function pon(r){L=r.publicaciones;YO=r.yo;NIVEL=r.nivel||'';pinta()}

const leeUrl=()=>{const q=new URLSearchParams(location.search);UNO=q.get('v')||'';TAG=q.get('tag')||'';MAS=POR};
function ve(q){history.pushState(null,'',location.pathname+(q?'?'+new URLSearchParams(q):''));leeUrl();pinta();document.querySelector('main').scrollIntoView()}

function video(p){
 const v=p.video,s=v&&SITIO[v.k];if(!s)return '';
 const yt=v.k==='youtube'||v.k==='short';
 return `<div class="vid${s[2]?' v':''}"><button type="button" data-play="${esc(p.id)}" aria-label="Ver el vídeo: ${esc(p.titulo)}">${yt?`<img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy">`:''}<span class="pl"></span><span class="si">${s[0]}</span></button></div>`;
}
const links=t=>esc(t).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)\]]/g,u=>`<a href="${u}" target="_blank" rel="noopener nofollow">${u}</a>`);
// ---------- comentarios ----------
const ncom=n=>n===1?'1 comentario':n?`${n} comentarios`:'Comentar';
function coms(id){
 const l=COM[id];
 return (!l?'<p class="hint">Cargando comentarios…</p>':l.length?`<ul>${l.map(c=>`<li><p class="meta"><b>${esc(c.por)}</b> · <time datetime="${new Date(c.t).toISOString()}">${new Date(c.t).toLocaleString('es-ES',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</time></p><p class="txt">${links(c.texto)}</p>${c.mia?`<button type="button" class="mini" data-bc="${esc(c.id)}" data-de="${esc(id)}">Borrar</button>`:''}</li>`).join('')}</ul>`:'<p class="hint">Todavía no hay comentarios.</p>')
 +(YO?`<form class="cf" data-id="${esc(id)}"><label>Tu comentario<textarea rows="2" maxlength="1000" required>${esc(BOR[id]||'')}</textarea></label><div class="cfa"><p class="hint">Lo ve cualquiera, también el enemigo. Sale con tu nombre de Discord.</p><button class="btn pri">Comentar</button></div></form>`
  :`<p class="cfa"><span class="hint">Para comentar hay que ser miembro del batallón.</span><button type="button" class="btn dc" data-entra="${esc(id)}">Entrar con Discord</button></p>`);
}
// Solo se repinta la caja de esa publicación: si hay un vídeo en marcha, sigue
function pcom(id){
 const s=document.querySelector(`[data-caja="${id}"]`),b=document.querySelector(`[data-com="${id}"]`),p=(L||[]).find(x=>x.id===id),on=ABI.has(id);
 if(s){s.hidden=!on;s.innerHTML=on?coms(id):''}
 if(b&&p){b.textContent=ncom(p.nc);b.setAttribute('aria-expanded',on)}
}
function guarda(id,r){COM[id]=r.comentarios;const p=(L||[]).find(x=>x.id===id);if(p)p.nc=Math.max(COM[id].length,COM[id].length<300?0:p.nc);pcom(id)}
async function trae(id){try{guarda(id,await api('/api/propaganda/'+id+'/comentarios'))}catch(err){const s=document.querySelector(`[data-caja="${id}"]`);if(s&&!COM[id])s.innerHTML='<p class="hint">No se han podido cargar los comentarios. Recarga la página en un minuto.</p>'}}
function entra(id){try{sessionStorage.setItem('tablon-volver',id?'?v='+id:'1');sessionStorage.removeItem('tablon-ver')}catch(e){}location.href=API+'/login'}
document.addEventListener('input',e=>{const f=e.target.closest('.cf');if(f)BOR[f.dataset.id]=e.target.value});
document.addEventListener('submit',async e=>{
 const f=e.target.closest('.cf');if(!f)return;
 e.preventDefault();const id=f.dataset.id,b=f.querySelector('button');b.disabled=true;
 try{const r=await api('/api/propaganda/'+id+'/comentarios','POST',{texto:f.querySelector('textarea').value});delete BOR[id];guarda(id,r);toast('Comentario publicado.')}
 catch(err){toast(err.message);b.disabled=false}
});

const post=p=>`<article class="post${p.video?'':' solo-txt'}">${video(p)}<h2><a href="?v=${esc(p.id)}" data-uno="${esc(p.id)}">${esc(p.titulo)}</a></h2><p class="meta"><time datetime="${new Date(p.t).toISOString()}">${new Date(p.t).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})}</time> · <b>${esc(p.por)}</b></p>${p.texto?`<p class="txt">${links(p.texto)}</p>`:''}${p.tags.length?`<div class="tg">${p.tags.map(t=>`<button type="button" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:''}<div class="pie"><button type="button" class="mini" data-com="${esc(p.id)}" aria-expanded="${ABI.has(p.id)}">${ncom(p.nc)}</button><button type="button" class="mini" data-copia="${esc(p.id)}">Copiar enlace</button>${p.mia?`<button type="button" class="mini" data-ed="${esc(p.id)}">Editar</button><button type="button" class="mini" data-bo="${esc(p.id)}">Borrar</button>`:''}</div><section class="com" data-caja="${esc(p.id)}" aria-label="Comentarios"${ABI.has(p.id)?'':' hidden'}>${ABI.has(p.id)?coms(p.id):''}</section></article>`;
const cuenta=()=>{const m=new Map();for(const p of L||[])for(const t of p.tags)m.set(t,(m.get(t)||0)+1);return [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es'))};

function pinta(){
 $('cuenta').innerHTML=(YO?.publica?'<button type="button" class="btn pri" id="nueva">Publicar</button>':'')+(YO?`<a class="btn ghost" href="./">Ir al tablón</a>`:`<a class="btn ghost" href="./">Conócenos</a><button type="button" class="btn dc" id="login">Entrar con Discord</button>`);
 if(!L)return;
 const ts=cuenta(),uno=UNO&&L.find(p=>p.id===UNO);
 document.title=(uno?uno.titulo+' · ':'')+'Propaganda · 1erBH';
 $('tags').innerHTML=ts.length&&!UNO?`<h2>Etiquetas</h2><button type="button" data-tag="" aria-pressed="${!TAG}">Todo<small>${L.length}</small></button>`+ts.map(([t,n])=>`<button type="button" data-tag="${esc(t)}" aria-pressed="${TAG===t}">${esc(t)}<small>${n}</small></button>`).join(''):'';
 if(uno&&!COM[UNO]&&!ABI.has(UNO)){ABI.add(UNO);trae(UNO)}
 if(UNO){$('lista').innerHTML=(uno?post(uno):'<div class="empty"><h2>Esa publicación ya no está</h2><p>Puede que la hayan borrado.</p></div>')+'<p><button type="button" class="btn" data-tag="">Ver todas las publicaciones</button></p>';return}
 const l=TAG?L.filter(p=>p.tags.includes(TAG)):L;
 $('lista').innerHTML=l.length?l.slice(0,MAS).map(post).join('')+(l.length>MAS?'<p><button type="button" class="btn" id="mas">Ver más</button></p>':'')
  :TAG?'<div class="empty"><h2>Nada con esa etiqueta</h2><p><button type="button" class="btn" data-tag="">Ver todo</button></p></div>'
  :`<div class="empty"><h2>Todavía no hay nada publicado</h2><p>${YO?.publica?'Pega el enlace de un vídeo del batallón y estrena la página.':'Vuelve pronto: los primeros vídeos están en camino.'}</p>${YO?.publica?'<p><button type="button" class="btn pri" id="nueva2">Publicar el primero</button></p>':''}</div>`;
}

// ---------- formulario ----------
const campo=()=>$('f-tag').value.split(',').map(x=>x.replace(/#/g,'').trim().toLowerCase()).filter(Boolean);
function sugs(){const c=campo();$('f-sug').innerHTML=[...new Set([...cuenta().map(x=>x[0]),...SUG])].slice(0,12).map(t=>`<button type="button" class="mini" data-st="${esc(t)}" aria-pressed="${c.includes(t)}">${esc(t)}</button>`).join('')}
function abre(p){
 ED=p||null;$('f-h').textContent=p?'Editar publicación':'Publicar';$('f-ok').textContent=p?'Guardar':'Publicar';$('f-err').hidden=true;
 if(p||$('frm').dataset.ed){$('f-tit').value=p?.titulo||'';$('f-vid').value=enlace(p?.video);$('f-txt').value=p?.texto||'';$('f-tag').value=(p?.tags||[]).join(', ')}
 $('frm').dataset.ed=p?p.id:'';sugs();$('dlg').showModal();
}
$('f-tag').addEventListener('input',sugs);
$('f-no').addEventListener('click',()=>$('dlg').close());
$('frm').addEventListener('submit',async e=>{
 e.preventDefault();$('f-ok').disabled=true;$('f-err').hidden=true;
 try{
  const ed=ED,r=await api('/api/propaganda'+(ed?'/'+ed.id:''),ed?'PUT':'POST',{titulo:$('f-tit').value,video:$('f-vid').value.trim(),texto:$('f-txt').value,tags:campo()});
  $('frm').reset();$('frm').dataset.ed='';$('dlg').close();
  if(!ed&&(UNO||TAG)){history.pushState(null,'',location.pathname);leeUrl()}
  pon(r);toast(ed?'Cambios guardados.':'Publicado.');
 }catch(err){$('f-err').textContent=err.message;$('f-err').hidden=false;$('f-err').scrollIntoView({block:'center'})}
 $('f-ok').disabled=false;
});

document.addEventListener('click',async e=>{
 const a=e.target.closest('a[data-uno]');
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();ve({v:a.dataset.uno});return}
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset,p=(L||[]).find(x=>x.id===(d.play||d.copia||d.ed||d.bo||d.com||d.de));
 if(b.id==='login')entra(UNO);
 else if(d.entra)entra(d.entra);
 else if(b.id==='nueva'||b.id==='nueva2')abre();
 else if(b.id==='mas'){MAS+=POR;pinta()}
 else if(d.tag!==undefined)ve(d.tag?{tag:d.tag}:null);
 else if(d.st){const c=campo();$('f-tag').value=(c.includes(d.st)?c.filter(x=>x!==d.st):[...c,d.st]).join(', ');sugs()}
 else if(!p)return;
 else if(d.play){const f=document.createElement('iframe');f.src=SITIO[p.video.k][1](p.video.id);f.title=p.titulo;f.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';b.replaceWith(f)}
 else if(d.copia){const u=location.origin+location.pathname+'?v='+p.id;try{await navigator.clipboard.writeText(u);toast('Enlace copiado.')}catch(err){toast(u)}}
 else if(d.ed)abre(p);
 else if(d.com){if(ABI.delete(p.id))pcom(p.id);else{ABI.add(p.id);pcom(p.id);trae(p.id)}}
 else if(d.bc){
  if(!d.ok){d.ok=1;b.textContent='¿Seguro?';return}
  b.disabled=true;
  try{guarda(p.id,await api('/api/comentarios/'+d.bc,'DELETE'));toast('Comentario borrado.')}catch(err){toast(err.message);b.disabled=false}
 }
 else if(d.bo){
  if(!d.ok){d.ok=1;b.textContent='¿Seguro?';return}
  b.disabled=true;
  try{const r=await api('/api/propaganda/'+p.id,'DELETE');if(UNO){history.replaceState(null,'',location.pathname);leeUrl()}pon(r);toast('Borrada.')}catch(err){toast(err.message);b.disabled=false}
 }
});
addEventListener('popstate',()=>{leeUrl();pinta()});
leeUrl();pinta();
api('/api/propaganda').then(pon).catch(()=>{$('lista').innerHTML='<div class="empty"><h2>No se han podido cargar</h2><p>Recarga la página en un minuto.</p></div>'});
}
