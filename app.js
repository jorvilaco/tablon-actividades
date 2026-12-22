{
// ---------- modo: demostración (sin API) o conectado al Worker ----------
const CFG = window.TABLON_CONFIG || {};
const API = String(CFG.api || '').replace(/\/+$/, '');
const LIVE = !!API;
const TK = 'tablon-session';

const T={logistica:{n:'Logística',c:'#c48a1d'},recursos:{n:'Recursos y farmeo',c:'#6b8a2e'},construccion:{n:'Construcción',c:'#9a6b3f'},partisanos:{n:'Partisanos',c:'#7a64a0'},instruccion:{n:'Instrucción',c:'#2f7d9e'},operacion:{n:'Operación',c:'#c0402f'}};
const RO=['recluta','soldado','oficial','mando'];
const RN={recluta:'Recluta',soldado:'Soldado',oficial:'Oficial',mando:'Mando'};
const REG=["Deadlands","Westgate","Callahan's Passage","The Fingers","Great March","Umbral Wildwood","Loch Mór","Reaching Trail","Endless Shore","Farranac Coast"];
const MENC0=['@Regimiento','@Logística','@Constructores','@Reclutas','@Partisanos'];
const PL=[
 {n:'En blanco'},
 {n:'Tren de mercancías',tipo:'logistica',titulo:'Tren de suministros al frente',min:3,max:5,dur:90,avisar:'@Logística',nota:'Hace falta un maquinista y gente para cargar y descargar.'},
 {n:'Farmeo de recursos',tipo:'recursos',titulo:'Farmeo de salvamento',min:2,max:4,dur:60,avisar:'@Regimiento',nota:'Traed martillo de recolección. Si alguien tiene camión, mejor.'},
 {n:'Defensas de la facility',tipo:'construccion',titulo:'Defensas de la facility',min:4,max:10,dur:120,avisar:'@Constructores',nota:'Los materiales ya están en el stockpile de la facility.'},
 {n:'Instrucción para reclutas',tipo:'instruccion',titulo:'Instrucción para reclutas',min:3,max:8,dur:60,avisar:'@Reclutas',nota:''},
 {n:'Partisanos',tipo:'partisanos',titulo:'Partisanos en la retaguardia',min:3,max:4,dur:120,avisar:'@Partisanos',nota:''},
 {n:'Operación',tipo:'operacion',titulo:'Operación',min:12,max:30,dur:180,avisar:'@Regimiento',nota:''}
];
const P0={recluta:['logistica','recursos','construccion'],soldado:['logistica','recursos','construccion','partisanos'],oficial:Object.keys(T),mando:Object.keys(T)};
const LERR={cancelado:'Has cancelado el inicio de sesión.',caducado:'El inicio de sesión ha caducado. Prueba otra vez.',noguild:'Tu cuenta de Discord no está en el servidor del regimiento.',discord:'Discord no ha respondido bien. Prueba otra vez.'};
const M=60e3,H=60*M;
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r15=t=>Math.ceil(t/(15*M))*15*M;
const at=(d,h,m)=>{const x=new Date();x.setDate(x.getDate()+d);x.setHours(h,m,0,0);return +x};
const NM=['Corvo','Tizón','Lince','Pardo','Ámbar','Roble','Cardo','Grulla','Zarza','Bruma','Cierzo','Ocre','Halcón','Ceniza'];
const fill=(a,n)=>{const o=[...a];for(const x of NM){if(o.length>=n)break;if(!o.includes(x))o.push(x)}return o};

let U=null, MENC=null, token='';
try{token=localStorage.getItem(TK)||''}catch(e){}
{
 const h=new URLSearchParams(location.hash.slice(1)),le=h.get('login_error');
 if(h.get('session')){token=h.get('session');try{localStorage.setItem(TK,token)}catch(e){}}
 if(h.has('session')||le)history.replaceState(null,'',location.pathname+location.search);
 if(le)setTimeout(()=>toast(LERR[le]||'No se ha podido entrar con Discord.'),300);
}

function seed(){
 const now=Date.now();
 return [
  {id:'a1',tipo:'logistica',titulo:'Tren de suministros al frente',t:r15(now+40*M),dur:90,region:'Deadlands',min:3,max:5,voz:'Logística 1',avisar:'@Logística',por:'Varek',rango:'soldado',gente:['Varek','Mirlo'],r30:true,rep:true,nota:'Salimos del depósito de Westgate con dos vagones de munición. Falta un maquinista y gente para descargar.'},
  {id:'a2',tipo:'recursos',titulo:'Farmeo de salvamento y refinería',t:now-15*M,dur:60,region:'Westgate',min:2,max:4,voz:'General 2',avisar:'@Regimiento',por:'Nube',rango:'recluta',gente:['Nube','Kessler'],r30:false,rep:false,nota:'Estamos en el campo de chatarra al norte de la ciudad. Traed martillo de recolección.'},
  {id:'a3',tipo:'construccion',titulo:'Defensas de la facility',t:r15(now+3*H),dur:120,region:"Callahan's Passage",min:6,max:10,voz:'Obras',avisar:'@Constructores',por:'Hierro',rango:'oficial',gente:fill(['Hierro'],4),r30:true,rep:true,nota:'Muros de hormigón y dos búnkeres de ametralladora. Los materiales ya están en el stockpile.'},
  {id:'a4',tipo:'instruccion',titulo:'Instrucción: logística básica',t:at(1,19,30),dur:60,region:'Westgate',min:3,max:8,voz:'Instrucción',avisar:'@Reclutas',por:'Sauce',rango:'oficial',gente:fill(['Sauce'],5),r30:true,rep:false,nota:'Cargar camiones, usar el stockpile y no perder el material por el camino. Pensada para reclutas.'},
  {id:'a5',tipo:'partisanos',titulo:'Partisanos en la retaguardia',t:at(2,22,0),dur:120,region:'The Fingers',min:3,max:4,voz:'Sigilo',avisar:'@Partisanos',por:'Mirlo',rango:'soldado',gente:['Mirlo'],r30:true,rep:true,nota:'Cortar suministro enemigo en las carreteras de la costa. Lanzacohetes y explosivos.'},
  {id:'a6',tipo:'operacion',titulo:'Operación: defensa del puente',t:at(5,20,0),dur:180,region:'Great March',min:15,max:30,voz:'Operaciones',avisar:'@Regimiento',por:'Brea',rango:'mando',gente:fill(['Brea','Hierro'],9),r30:true,rep:true,nota:'Operación grande del regimiento. Brief en voz 15 min antes.'}
 ];
}

let S;
function fresh(){return {acts:LIVE?[]:seed(),rol:'soldado',filtro:'todas',tipo:'',sel:LIVE?'':'a1',perm:JSON.parse(JSON.stringify(P0)),draft:null}}
function load(d){
 if(LIVE){
  S=fresh();
  let ui=d;if(!ui||!('filtro' in ui))try{ui=JSON.parse(localStorage.getItem('tablon-ui'))}catch(e){}
  if(ui){S.filtro=ui.filtro||'todas';S.tipo=ui.tipo||'';S.draft=ui.draft||null}
  return;
 }
 if(d&&d.acts){S=d;return}
 try{const x=JSON.parse(localStorage.getItem('tablon-v1'));if(x&&x.acts){S=x;return}}catch(e){}
 S=fresh();
}
function save(){try{
 if(LIVE)localStorage.setItem('tablon-ui',JSON.stringify({filtro:S.filtro,tipo:S.tipo,draft:S.draft}));
 else localStorage.setItem('tablon-v1',JSON.stringify(S));
}catch(e){}}

// ---------- servidor ----------
async function api(path,method='GET',body){
 const r=await fetch(API+path,{method,headers:{authorization:'Bearer '+token,...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));
 if(r.status===401){logoutLocal();throw new Error(j.error||'La sesión ha caducado.')}
 if(!r.ok)throw new Error(j.error||'Error '+r.status);
 return j;
}
function logoutLocal(){token='';U=null;S.acts=[];try{localStorage.removeItem(TK)}catch(e){};render()}
async function loadLive(){
 if(!token){render();return}
 try{
  const me=await api('/api/me');
  U=me.user;S.rol=U.rank;S.perm=me.perms;Object.assign(RN,me.nombres||{});MENC=me.menciones&&me.menciones.length?me.menciones:null;
  await loadList();
 }catch(e){toast(e.message);render()}
}
async function loadList(){
 const l=await api('/api/actividades');
 S.acts=l.actividades;
 if(!S.acts.some(a=>a.id===S.sel))S.sel=S.acts[0]?.id||'';
 render();
}
function upsert(a){const i=S.acts.findIndex(x=>x.id===a.id);if(i<0)S.acts.push(a);else S.acts[i]=a;S.sel=a.id}

// ---------- lógica ----------
const can=(rol,tipo)=>rol==='mando'||(S.perm[rol]||[]).includes(tipo);
const mine=a=>LIVE?!!U&&(a.ids||[]).includes(U.id):a.gente.includes('Tú');
const isMe=(a,i)=>LIVE?!!U&&a.ids?.[i]===U.id:a.gente[i]==='Tú';
const boss=a=>LIVE?!!U&&(a.porId===U.id||['oficial','mando'].includes(U.rank)):a.por==='Tú'||S.rol==='oficial'||S.rol==='mando';
const isEnd=a=>Date.now()>a.t+a.dur*M;
const isOn=a=>Date.now()>=a.t&&!isEnd(a);
const same=(a,b)=>a.toDateString()===b.toDateString();
function when(a){
 const now=Date.now(),d=new Date(a.t),hm=d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
 if(isEnd(a))return 'Terminó';
 if(isOn(a))return 'En marcha desde las '+hm;
 const df=a.t-now;
 if(df<60*M)return 'En '+Math.max(1,Math.round(df/M))+' min ('+hm+')';
 const n=new Date();if(same(d,n))return 'Hoy, '+hm;
 const m=new Date();m.setDate(m.getDate()+1);if(same(d,m))return 'Mañana, '+hm;
 return d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'short'})+', '+hm;
}
function status(a){
 const n=a.gente.length,f=a.min-n;
 if(isEnd(a))return ['Terminada','end'];
 if(isOn(a))return f>0?['En marcha · faltan '+f,'']:['En marcha','go'];
 if(f<=0)return a.max&&n>=a.max?['Completa','ok']:['Listos para salir','ok'];
 return ['Faltan '+f,''];
}
const F={ahora:['Ahora',a=>!isEnd(a)&&a.t<=Date.now()+H],hoy:['Hoy',a=>!isEnd(a)&&same(new Date(a.t),new Date())],semana:['Esta semana',a=>!isEnd(a)&&a.t<Date.now()+7*24*H],mias:['Mis apuntes',a=>mine(a)],todas:['Todas',a=>true]};

// ---------- pintar ----------
function account(){
 $('demo').hidden=LIVE;
 $('reset').hidden=LIVE;
 $('foot').textContent=LIVE?'Tablón del regimiento. Las actividades se comparten con todos y el bot las anuncia en Discord.':'Prototipo con actividades y nombres de ejemplo. Lo que cambies se guarda solo en tu navegador.';
 if(!LIVE){$('cuenta').innerHTML='';return}
 if(!U){$('cuenta').innerHTML='<button class="btn dc" type="button" id="login">Entrar con Discord</button>';return}
 const av=/^https:\/\/cdn\.discordapp\.com\//.test(U.avatar||'')?`<img src="${esc(U.avatar)}" alt="">`:`<i>${esc((U.name||'?')[0].toUpperCase())}</i>`;
 $('cuenta').innerHTML=`<button class="who" type="button" id="yo" aria-label="Tu cuenta">${av}<span><b>${esc(U.name)}</b><small>${esc(U.title||RN[U.rank]||U.rank)}</small></span></button>`;
}
function render(){
 account();
 if(LIVE&&!U){
  $('stats').innerHTML='';$('tabs').innerHTML='';$('chips').innerHTML='';
  $('nueva').disabled=$('manos').disabled=true;
  $('lista').innerHTML=`<div class="gate"><h3>Entra con tu cuenta de Discord</h3><p>El tablón es solo para el regimiento. Al entrar se lee tu rango en el servidor de Discord y es el mismo que tendrás aquí.</p><button class="btn dc" type="button" id="login2">Entrar con Discord</button></div>`;
  $('preview').innerHTML='<div class="empty">Aquí verás cómo queda el aviso del bot.</div>';
  perms();save();return;
 }
 const acts=[...S.acts].sort((a,b)=>isEnd(a)-isEnd(b)||a.t-b.t);
 const live=acts.filter(a=>!isEnd(a));
 const busc=live.filter(a=>a.gente.length<a.min).length;
 const on=live.filter(a=>isOn(a)).length;
 const today=live.filter(a=>same(new Date(a.t),new Date())||isOn(a));
 const libres=today.reduce((s,a)=>s+Math.max(0,(a.max||a.min)-a.gente.length),0);
 $('stats').innerHTML=`<div class="hot"><b>${busc}</b>buscan gente</div><div><b>${on}</b>en marcha</div><div><b>${libres}</b>plazas libres hoy</div>`;
 $('rol').value=S.rol;
 const nt=Object.keys(T).filter(k=>can(S.rol,k));
 $('nueva').disabled=$('manos').disabled=!nt.length;
 $('tabs').innerHTML=Object.entries(F).map(([k,[n,f]])=>`<button type="button" data-f="${k}" aria-pressed="${S.filtro===k}">${n}<small>${acts.filter(f).length}</small></button>`).join('');
 $('chips').innerHTML=`<button type="button" data-t="" aria-pressed="${!S.tipo}">Todos los tipos</button>`+Object.entries(T).map(([k,v])=>`<button type="button" data-t="${k}" style="--c:${v.c}" aria-pressed="${S.tipo===k}"><span class="dot"></span>${v.n}</button>`).join('');
 const list=acts.filter(F[S.filtro][1]).filter(a=>!S.tipo||a.tipo===S.tipo);
 $('lista').innerHTML=list.length?list.map(card).join(''):`<div class="empty">Nada por aquí. ${nt.length?'Crea una actividad y el bot avisará al regimiento.':'Tu rango aún no puede crear actividades.'}</div>`;
 preview();perms();save();
}
function card(a){
 const ty=T[a.tipo]||{n:a.tipo,c:'#888'},[st,cl]=status(a),n=a.gente.length,cap=Math.max(a.max||0,a.min,n),me=mine(a);
 const full=a.max&&n>=a.max&&!me;
 return `<article class="card${S.sel===a.id?' sel':''}${isEnd(a)?' fin':''}" style="--c:${ty.c}" data-id="${esc(a.id)}">
 <div class="row"><span class="tag">${ty.n}</span><span class="st ${cl}">${esc(st)}</span></div>
 <h3>${esc(a.titulo)}</h3>
 <div class="meta"><span><b>${esc(when(a))}</b></span><span>${esc(a.region)}</span>${a.voz?`<span>Voz: ${esc(a.voz)}</span>`:''}<span>Por ${esc(a.por)}${a.rtitulo||RN[a.rango]?' · '+esc(a.rtitulo||RN[a.rango]):''}</span></div>
 ${a.nota?`<p class="nota">${esc(a.nota)}</p>`:''}
 <div><div class="prog${n>=a.min?' ok':''}"><i style="width:${Math.min(100,n/cap*100)}%"></i><s style="left:calc(${a.min/cap*100}% - 1px)" title="Mínimo"></s></div>
 <div class="cnt"><b>${n}</b> apuntados · mínimo ${a.min}${a.max?' · máximo '+a.max:''}</div></div>
 <div class="ppl">${a.gente.map((p,i)=>`<span class="${isMe(a,i)?'me':''}">${esc(p)}</span>`).join('')}</div>
 <div class="acts">${isEnd(a)?'':`<button type="button" class="btn ${me?'':'pri'}" data-j="${esc(a.id)}" ${full?'disabled':''}>${me?'Desapuntarme':full?'Completa':'Apuntarme'}</button>`}<button type="button" class="btn" data-v="${esc(a.id)}">Ver aviso</button>${boss(a)&&!isEnd(a)?`<button type="button" class="btn" data-x="${esc(a.id)}">Cancelar</button>`:''}</div>
</article>`;
}
function preview(){
 const a=S.acts.find(x=>x.id===S.sel)||S.acts[0];
 if(!a){$('preview').innerHTML='<div class="empty">Elige una actividad.</div>';return}
 const ty=T[a.tipo]||{n:a.tipo,c:'#888'},n=a.gente.length,f=a.min-n;
 const head=f>0?`se busca gente para <b>${esc(a.titulo)}</b>: faltan ${f} para el mínimo.`:`<b>${esc(a.titulo)}</b> ya tiene el mínimo. ¡A por ello!`;
 const men=a.avisar&&a.avisar!=='Sin mención'?`<span class="men">${esc(a.avisar)}</span> `:'';
 const hm=new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
 $('preview').innerHTML=`<div class="dc" style="--c:${ty.c}">
 <div class="av"><svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true"><rect x="6" y="14" width="52" height="40" rx="3" fill="#7c6a3e"/><path d="M6 22 58 46" stroke="#4d4224" stroke-width="6"/><path d="M20 30h24" stroke="#e0661b" stroke-width="4"/></svg></div>
 <div><div class="who2"><b style="color:#fff">Tablón</b> <em style="font-style:normal;font-size:11px;background:#5865f2;color:#fff;border-radius:4px;padding:1px 5px">BOT</em> <small style="color:#949ba4">hoy a las ${hm}</small></div><div>${men}${head}</div></div>
 <div class="emb"><b class="t">${esc(a.titulo)}</b>${a.nota?`<div>${esc(a.nota)}</div>`:''}
  <div class="f"><div><b>Cuándo</b>${esc(when(a))}</div><div><b>Dónde</b>${esc(a.region)}</div><div><b>Gente</b>${n} de ${a.min} mín.${a.max?' · máx. '+a.max:''}</div><div><b>Voz</b>${esc(a.voz||'—')}</div><div><b>Tipo</b>${ty.n}</div><div><b>Apuntados</b>${esc(a.gente.join(', ')||'nadie aún')}</div></div>
  <div class="ft">Creada por ${esc(a.por)}${a.r30?' · recordatorio 30 min antes':''}${a.rep?' · aviso cada hora si falta gente':''}</div></div>
 <div class="dcb"><span class="g">Apuntarme</span><span>Salir</span><span>Ver en la web</span></div>
</div>`;
}
function perms(){
 const m=S.rol==='mando'&&(!LIVE||!!U);
 $('permsub').textContent=m?'Como mando puedes cambiar qué rangos crean cada tipo. Apuntarse puede todo el mundo.':LIVE?'Lo decide el mando del regimiento. Apuntarse puede todo el mundo.':'Lo decide el mando. Cambia a "Ver como: Mando" para editarlo. Apuntarse puede todo el mundo.';
 $('perms').innerHTML=`<thead><tr><th>Tipo</th>${RO.map(r=>`<th>${esc(RN[r])}</th>`).join('')}</tr></thead><tbody>`+Object.entries(T).map(([k,v])=>`<tr><td style="--c:${v.c}"><span class="dot"></span>${v.n}</td>${RO.map(r=>`<td><input type="checkbox" aria-label="${esc(RN[r])} puede crear ${v.n}" data-p="${r}|${k}" ${can(r,k)?'checked':''} ${!m||r==='mando'?'disabled':''}></td>`).join('')}</tr>`).join('')+'</tbody>';
}

let tt;
function toast(s){const e=$('toast');e.textContent=s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3600)}

// ---------- formulario ----------
const pad=n=>String(n).padStart(2,'0');
const dtl=t=>{const d=new Date(t);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`};
const FIELDS=['f-plant','f-titulo','f-tipo','f-region','f-cuando','f-dur','f-min','f-max','f-voz','f-avisar','f-ahora','f-r30','f-rep','f-nota'];
const val=e=>e.type==='checkbox'?e.checked:e.value;
function setv(id,v){const e=$(id);if(e.type==='checkbox')e.checked=!!v;else e.value=v??''}
function warn(){
 const t=$('f-tipo').value,ok=can(S.rol,t);
 $('fwarn').hidden=ok;$('fwarn').textContent=ok?'':`Tu rango (${RN[S.rol]}) no puede crear actividades de tipo ${T[t].n}. Elige otro tipo o pídeselo a un oficial.`;
 $('fok').disabled=!ok;$('f-cuando').disabled=$('f-ahora').checked;
}
function applyPlant(i){
 const p=PL[i];if(!p||!p.tipo)return;
 setv('f-titulo',p.titulo);setv('f-tipo',p.tipo);setv('f-min',p.min);setv('f-max',p.max);setv('f-dur',p.dur);setv('f-nota',p.nota);
 if([...$('f-avisar').options].some(o=>o.value===p.avisar))setv('f-avisar',p.avisar);
}
function openForm(urgent,draft){
 $('f-tipo').innerHTML=Object.entries(T).map(([k,v])=>`<option value="${k}" ${can(S.rol,k)?'':'disabled'}>${v.n}${can(S.rol,k)?'':' (sin permiso)'}</option>`).join('');
 $('f-plant').innerHTML=PL.map((p,i)=>`<option value="${i}">${p.n}</option>`).join('');
 $('f-region').innerHTML=REG.map(r=>`<option>${esc(r)}</option>`).join('');
 $('f-avisar').innerHTML=[...(MENC||MENC0),'Sin mención'].map(r=>`<option>${esc(r)}</option>`).join('');
 if(draft){FIELDS.forEach(id=>id in draft&&setv(id,draft[id]))}
 else{
  $('frm').reset();
  const first=Object.keys(T).find(k=>can(S.rol,k));
  const pi=urgent?PL.findIndex(p=>p.tipo==='construccion'&&can(S.rol,'construccion')):PL.findIndex(p=>p.tipo===first);
  setv('f-plant',Math.max(0,pi));applyPlant(Math.max(0,pi));
  if(urgent){setv('f-titulo','Hacen falta manos ahora');setv('f-min',3);setv('f-dur',60);setv('f-nota','Estoy con un trabajo que necesita más gente. Venid a voz y os explico.')}
  if(!can(S.rol,$('f-tipo').value))setv('f-tipo',first);
  setv('f-cuando',dtl(r15(Date.now()+H)));setv('f-ahora',!!urgent);
 }
 $('ftit').textContent=urgent?'Necesito manos ya':'Nueva actividad';
 warn();
 if(!$('dlg').open)$('dlg').showModal();
 snap();
}
function snap(){S.draft=$('dlg').open?Object.fromEntries(FIELDS.map(id=>[id,val($(id))])):null;save()}

$('frm').addEventListener('input',e=>{if(e.target.id==='f-plant')applyPlant(+e.target.value);warn();snap()});
$('frm').addEventListener('change',()=>{warn();snap()});
$('fcancel').addEventListener('click',()=>{$('dlg').close()});
$('dlg').addEventListener('close',()=>{S.draft=null;save()});
$('frm').addEventListener('submit',async e=>{
 e.preventDefault();
 const tipo=$('f-tipo').value;if(!can(S.rol,tipo))return;
 const titulo=$('f-titulo').value.trim();if(!titulo){$('f-titulo').focus();return}
 const ahora=$('f-ahora').checked,ct=$('f-cuando').value;
 const t=ahora||!ct?Date.now():+new Date(ct);
 const min=Math.max(1,+$('f-min').value||1),mx=+$('f-max').value||0;
 const a={tipo,titulo,t,dur:+$('f-dur').value,region:$('f-region').value,min,max:mx&&mx>=min?mx:0,voz:$('f-voz').value.trim(),avisar:$('f-avisar').value,r30:$('f-r30').checked,rep:$('f-rep').checked,nota:$('f-nota').value.trim()};
 let made;
 if(LIVE){
  $('fok').disabled=true;
  try{made=(await api('/api/actividades','POST',a)).actividad}catch(err){toast(err.message);$('fok').disabled=false;return}
  $('fok').disabled=false;
 }else made={...a,id:'u'+Date.now(),por:'Tú',rango:S.rol,gente:['Tú']};
 upsert(made);if(!F[S.filtro][1](made))S.filtro='todas';S.tipo='';
 $('dlg').close();render();
 toast(LIVE?'Publicada. El bot la anuncia en Discord.':`Publicada. El bot avisaría a ${a.avisar==='Sin mención'?'el canal':a.avisar} en Discord.`);
});

// ---------- cuenta ----------
function showAccount(){
 $('infob').innerHTML=`<h2>${esc(U.name)}</h2><p>Rango: <b>${esc(U.title||RN[U.rank])}</b> · permisos de nivel <b>${esc(RN[U.rank]||U.rank)}</b>. Sale de tus roles en el servidor de Discord y se vuelve a comprobar cada pocos minutos.</p><div class="fa"><button class="btn" type="button" id="icerrar">Cerrar</button><button class="btn pri" type="button" id="isalir">Cerrar sesión</button></div>`;
 $('info').showModal();
}
async function logout(){
 $('info').close();
 try{await api('/api/logout','POST',{})}catch(e){}
 logoutLocal();toast('Has cerrado la sesión.');
}

// ---------- eventos ----------
$('rol').addEventListener('change',e=>{S.rol=e.target.value;render()});
$('nueva').addEventListener('click',()=>openForm(false));
$('manos').addEventListener('click',()=>openForm(true));
$('reset').addEventListener('click',()=>{S=fresh();render();toast('Datos de ejemplo restaurados.')});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,input[data-p]');if(!b)return;
 const d=b.dataset;
 if(b.id==='login'||b.id==='login2'){location.href=API+'/login';return}
 if(b.id==='yo'){showAccount();return}
 if(b.id==='icerrar'){$('info').close();return}
 if(b.id==='isalir'){logout();return}
 if(d.f){S.filtro=d.f;render()}
 else if('t' in d){S.tipo=d.t;render()}
 else if(d.p){
  const[r,k]=d.p.split('|'),l=S.perm[r]=S.perm[r]||[];b.checked?l.includes(k)||l.push(k):l.splice(l.indexOf(k),1);render();
  if(LIVE){try{S.perm=(await api('/api/permisos','PUT',{perms:S.perm})).perms;toast('Permisos guardados.')}catch(err){toast(err.message);loadLive()}render()}
 }
 else if(d.j){
  const a=S.acts.find(x=>x.id===d.j);if(!a)return;S.sel=a.id;const on=!mine(a);
  if(LIVE){
   b.disabled=true;
   try{const r=(await api(`/api/actividades/${encodeURIComponent(a.id)}/apuntar`,on?'POST':'DELETE')).actividad;upsert(r);render();
    toast(!on?'Te has desapuntado.':r.gente.length===r.min?`¡Mínimo alcanzado! El bot avisa en Discord: ya sois ${r.min}.`:'Apuntado. Te llegará el recordatorio por Discord.')}
   catch(err){toast(err.message);b.disabled=false;loadList().catch(()=>{})}
   return;
  }
  if(!on){a.gente=a.gente.filter(p=>p!=='Tú');toast('Te has desapuntado.')}
  else{a.gente.push('Tú');toast(a.gente.length===a.min?`¡Mínimo alcanzado! El bot avisaría: ya sois ${a.min}, podéis salir.`:'Apuntado. Te llegaría recordatorio por Discord.')}
  render()}
 else if(d.v){S.sel=d.v;render();if(innerWidth<980)$('preview').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 else if(d.x){
  const a=S.acts.find(x=>x.id===d.x);if(!a)return;
  if(LIVE){b.disabled=true;try{await api(`/api/actividades/${encodeURIComponent(a.id)}`,'DELETE')}catch(err){toast(err.message);b.disabled=false;return}}
  S.acts=S.acts.filter(x=>x.id!==d.x);if(S.sel===d.x)S.sel=S.acts[0]?.id;render();
  toast(LIVE?`Cancelada. El bot avisa a los ${a.gente.length} apuntados.`:`Cancelada. El bot avisaría a los ${a.gente.length} apuntados.`)}
});
addEventListener('claude:export',e=>e.detail.setRows('#lista',S.acts.map(a=>({Actividad:a.titulo,Tipo:(T[a.tipo]||{}).n,'Cuándo':when(a),'Región':a.region,'Mínimo':a.min,'Máximo':a.max||'',Apuntados:a.gente.join(', '),Estado:status(a)[0],Creada_por:a.por,Nota:a.nota}))));

function start(d){
 load(d);
 render();
 const dr=S.draft;
 if(LIVE)loadLive().then(()=>{if(dr&&U)openForm(false,dr)});
 else if(dr)openForm(false,dr);
 setInterval(()=>{if(LIVE&&U&&!document.hidden&&!$('dlg').open)loadList().catch(()=>{});else render()},LIVE?30e3:60e3);
}
window.claude?.hot?.snapshot(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
