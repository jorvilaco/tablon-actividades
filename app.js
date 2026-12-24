{
// ---------- modo: demostración (sin API) o conectado al Worker ----------
const CFG = window.TABLON_CONFIG || {};
const API = String(CFG.api || '').replace(/\/+$/, '');
const LIVE = !!API;
const TK = 'tablon-session';

const T={logistica:{n:'Logística',c:'#c48a1d'},recursos:{n:'Recursos y farmeo',c:'#6b8a2e'},construccion:{n:'Construcción',c:'#9a6b3f'},partisanos:{n:'Partisanos',c:'#7a64a0'},instruccion:{n:'Instrucción',c:'#2f7d9e'},operacion:{n:'Operación',c:'#c0402f'}};
const RO=['recluta','soldado','oficial','mando'];
const RN={recluta:'Recluta',soldado:'Tropa',oficial:'Oficiales',mando:'Mando'};
const REG=["Deadlands","Westgate","Callahan's Passage","The Fingers","Great March","Umbral Wildwood","Loch Mór","Reaching Trail","Endless Shore","Farranac Coast"];
const MENC0=['@Regimiento','@Logística','@Constructores','@Reclutas','@Partisanos'];
const CAT=window.CATALOGO||{};
const acts=t=>CAT[t]||[];
const P0={recluta:['logistica','recursos','construccion'],soldado:['logistica','recursos','construccion','partisanos'],oficial:Object.keys(T),mando:Object.keys(T)};
const M=60e3,H=60*M,D=24*H;
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r15=t=>Math.ceil(t/(15*M))*15*M;
const at=(d,h,m)=>{const x=new Date();x.setDate(x.getDate()+d);x.setHours(h,m,0,0);return +x};
const addDays=(t,n)=>{const x=new Date(t);x.setDate(x.getDate()+n);return +x};
const NM=['Corvo','Tizón','Lince','Pardo','Ámbar','Roble','Cardo','Grulla','Zarza','Bruma','Cierzo','Ocre','Halcón','Ceniza'];
const fill=(a,n)=>{const o=[...a];for(const x of NM){if(o.length>=n)break;if(!o.includes(x))o.push(x)}return o};

let U=null, MENC=null, MPUB={}, token='', DET='', REGS=[];
const regOf=n=>REGS.find(r=>r.n===n);
function near(reg,p){let b=null,bd=1e9;for(const[t,x,y,mj]of reg?.t||[]){const d=(x-p.x)**2+((y-p.y)*reg.r)**2*(mj?0.8:1);if(d<bd){bd=d;b=t}}return b||''}
const ptTxt=(a,k)=>{const p=a.mapa?.[k];return p?(p.t||near(regOf(a.region),p)):''};
try{token=localStorage.getItem(TK)||''}catch(e){}   // la vuelta de Discord la recoge bh.js

// ---------- datos de ejemplo ----------
function seed(){
 const now=Date.now(),L=[];
 const add=(a,gp)=>L.push({puestos:[],serie:'',cada:'',mapa:{},aportes:[],lleva:[],...a,gp:gp||a.gente.map(()=>'')});
 const L2=(i,n)=>({i,id:n,name:n});
 add({id:'a1',tipo:'logistica',titulo:'Tren de suministros al frente',t:r15(now+40*M),dur:90,region:'Deadlands',min:3,max:5,voz:'Logística 1',avisar:'@Logística',por:'Varek',rango:'soldado',rtitulo:'Cabo',gente:['Varek','Mirlo'],r30:true,rep:true,nota:'Salimos del depósito de Westgate con dos vagones de munición. Falta un maquinista.',puestos:[{n:'Maquinista',c:1},{n:'Cargador',c:3}],mapa:{e:{x:.3,y:.72},d:{x:.63,y:.27}},aportes:[{k:'veh',n:'Camión',c:2},{k:'mat',n:'Cajas de munición 7,62',c:30}],lleva:[L2('veh|Camión','Varek'),L2('mat|Cajas de munición 7,62','Mirlo')]},['Cargador','Cargador']);
 add({id:'a2',tipo:'recursos',titulo:'Farmeo de salvamento y refinería',t:now-15*M,dur:60,region:'Westgate',min:2,max:4,voz:'General 2',avisar:'@Regimiento',por:'Nube',rango:'recluta',rtitulo:'Recluta',gente:['Nube','Kessler'],r30:false,rep:false,nota:'Estamos en el campo de chatarra al norte de la ciudad. Traed martillo de recolección.'});
 add({id:'a3',tipo:'construccion',titulo:'Defensas de la facility',t:r15(now+3*H),dur:120,region:"Callahan's Passage",min:6,max:10,voz:'Obras',avisar:'@Constructores',por:'Hierro',rango:'oficial',rtitulo:'Teniente',gente:fill(['Hierro'],4),r30:true,rep:true,nota:'Muros de hormigón y dos búnkeres de ametralladora. Los materiales ya están en el stockpile.',puestos:[{n:'Constructor',c:6},{n:'Camionero',c:2}],mapa:{e:{x:.52,y:.44}},aportes:[{k:'veh',n:'Camión',c:2},{k:'mat',n:'Hormigón',c:50},{k:'mat',n:'Sacos de arena',c:40}],lleva:[L2('veh|Camión','Corvo'),L2('mat|Hormigón','Hierro')]},['','Constructor','Constructor','Camionero']);
 for(let i=0;i<4;i++)add({id:'s1-'+i,tipo:'instruccion',titulo:'Instrucción: logística básica',t:addDays(at(1,19,30),7*i),dur:60,region:'Westgate',min:3,max:8,voz:'Instrucción',avisar:'@Reclutas',por:'Sauce',rango:'oficial',rtitulo:'Sargento',gente:i?['Sauce']:fill(['Sauce'],5),r30:true,rep:false,nota:'Cargar camiones, usar el stockpile y no perder el material por el camino. Pensada para reclutas.',serie:'s1',cada:'semana'});
 for(let i=0;i<3;i++)add({id:'s2-'+i,tipo:'instruccion',titulo:'Instrucción: artillería y morteros',t:addDays(at(3,21,0),7*i),dur:90,region:'Great March',min:4,max:10,voz:'Instrucción',avisar:'@Reclutas',por:'Hierro',rango:'oficial',rtitulo:'Teniente',gente:i?['Hierro']:fill(['Hierro'],2),r30:true,rep:true,nota:'Cálculo de distancias, observador y cadencia. Se practica en la zona de retaguardia.',serie:'s2',cada:'semana',puestos:[{n:'Observador',c:2},{n:'Artillero',c:6}],mapa:{e:{x:.4,y:.62}},aportes:[{k:'veh',n:'Camión',c:1},{k:'mat',n:'Proyectiles de mortero',c:40}],lleva:[]},i?['']:['','Observador']);
 add({id:'a5',tipo:'partisanos',titulo:'Partisanos en la retaguardia',t:at(2,22,0),dur:120,region:'The Fingers',min:3,max:4,voz:'Sigilo',avisar:'@Partisanos',por:'Mirlo',rango:'soldado',rtitulo:'Soldado Primero',gente:['Mirlo'],r30:true,rep:true,nota:'Cortar suministro enemigo en las carreteras de la costa. Lanzacohetes y explosivos.',puestos:[{n:'Conductor',c:1},{n:'Tirador',c:3}],mapa:{e:{x:.45,y:.55},d:{x:.7,y:.3}},aportes:[{k:'veh',n:'Blindado',c:1},{k:'mat',n:'Explosivos',c:10}],lleva:[L2('veh|Blindado','Mirlo')]},['Conductor']);
 add({id:'a6',tipo:'operacion',titulo:'Operación: defensa del puente',t:at(5,20,0),dur:180,region:'Great March',min:15,max:30,voz:'Operaciones',avisar:'@Regimiento',por:'Brea',rango:'mando',rtitulo:'Director de Operaciones',gente:fill(['Brea','Hierro'],9),r30:true,rep:true,nota:'Operación grande del regimiento. Brief en voz 15 min antes.',dir:['Brea','Hierro','Varek'],mapa:{e:{x:.5,y:.5}},aportes:[{k:'veh',n:'Tanque ligero',c:3},{k:'veh',n:'Camión',c:4},{k:'mat',n:'Gasolina',c:20}],lleva:[L2('veh|Tanque ligero','Brea'),L2('veh|Camión','Hierro')]});
 return L;
}
function seedRec(){const n=Date.now();return [['Nube','Salvamento (salvage)',2400,'facility','Westgate',2],['Kessler','Componentes',900,'facility','Westgate',5],['Hierro','Carbón',3200,'facility',"Callahan's Passage",26],['Nube','Azufre',650,'facility','Westgate',49]].map(([por,material,cantidad,destino,region,h],i)=>({id:'r'+i,t:n-h*H,por,porId:por,material,cantidad,destino,region,nota:''}))}
const fix=a=>({puestos:[],serie:'',cada:'',mapa:{},aportes:[],lleva:[],...a,dir:a.dir||[],mapa:a.mapa||{},aportes:a.aportes||[],lleva:a.lleva||[],gp:a.gp&&a.gp.length===a.gente.length?a.gp:a.gente.map(()=>'')});

let S;
function fresh(){return {rec:LIVE?[]:seedRec(),acts:LIVE?[]:seed(),rol:'soldado',filtro:'todas',tipo:'',sel:LIVE?'':'a1',perm:JSON.parse(JSON.stringify(P0)),draft:null,vista:'tablon',semana:0,v:3}}
function load(d){
 if(LIVE){
  S=fresh();
  let ui=d;if(!ui||!('filtro' in ui))try{ui=JSON.parse(localStorage.getItem('tablon-ui'))}catch(e){}
  if(ui){S.filtro=ui.filtro||'todas';S.tipo=ui.tipo||'';S.draft=ui.draft||null;S.vista=ui.vista||'tablon';S.semana=ui.semana|0}
  return;
 }
 if(d&&d.acts){S=d}
 else{try{const x=JSON.parse(localStorage.getItem('tablon-v1'));if(x&&x.acts)S=x}catch(e){}}
 if(!S||S.v!==3){const old=S;S=fresh();if(old){S.rol=old.rol||S.rol;S.perm=old.perm||S.perm}}
 S.rec=S.rec||[];S.acts=S.acts.map(fix);S.vista=S.vista||'tablon';S.semana=S.semana|0;
}
function save(){try{
 if(LIVE)localStorage.setItem('tablon-ui',JSON.stringify({filtro:S.filtro,tipo:S.tipo,draft:S.draft,vista:S.vista,semana:S.semana}));
 else localStorage.setItem('tablon-v1',JSON.stringify(S));
}catch(e){}}

// ---------- servidor ----------
let VC='';   // «Ver como»: '' = mi rango, 'admin' = todo, 'visita' = sin entrar, o un nivel. El servidor solo hace caso a quien lleva la web.
try{VC=sessionStorage.getItem('tablon-ver')||''}catch(e){}
function verComo(v){VC=v;try{sessionStorage.setItem('tablon-ver',v)}catch(e){}}
async function api(path,method='GET',body){
 const r=await fetch(API+path,{method,headers:{authorization:'Bearer '+token,...(VC&&VC!=='visita'?{'x-ver-como':VC}:{}),...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));
 if(r.status===401){logoutLocal();throw new Error(j.error||'La sesión ha caducado.')}
 if(!r.ok)throw new Error(j.error||'Error '+r.status);
 return j;
}
function logoutLocal(){verComo('');token='';U=null;ESPERA=false;MSG=AJ=PED=REC=null;$('men').innerHTML=$('aju').innerHTML='';S.acts=[];try{localStorage.removeItem(TK)}catch(e){};render()}
let ESPERA=!!token;   // hay sesión guardada y aún no ha contestado el servidor
async function loadLive(){
 if(!token){render();return}
 try{
  const me=await api('/api/me');
  U=me.user;ESPERA=false;if(VC&&!U.lleva)verComo('');S.rol=U.rank;S.perm=me.perms;Object.assign(RN,me.nombres||{});AV=me.avisos||AV;MPUB=me.publico||MPUB;MENC=me.menciones&&me.menciones.length?me.menciones:null;
  await loadList();
 }catch(e){ESPERA=false;toast(e.message);render()}
}
async function loadList(){
 const l=await api('/api/actividades');
 S.acts=l.actividades.map(fix);
 if(!S.acts.some(a=>a.id===S.sel))S.sel=S.acts[0]?.id||'';
 render();loadExtra();
}
function upsert(a){a=fix(a);const i=S.acts.findIndex(x=>x.id===a.id);if(i<0)S.acts.push(a);else S.acts[i]=a;S.sel=a.id}

// ---------- lógica ----------
const can=(rol,tipo)=>rol==='mando'||(S.perm[rol]||[]).includes(tipo);
const myIdx=a=>LIVE?(U?(a.ids||[]).indexOf(U.id):-1):a.gente.indexOf('Tú');
const mine=a=>myIdx(a)>=0;
const meId=()=>LIVE?U?.id:'Tú';
const lleva=(a,i)=>a.lleva.filter(c=>c.i===i);
const boss=a=>LIVE?!!U&&(a.porId===U.id||U.editar):a.por==='Tú'||S.rol==='oficial'||S.rol==='mando';
const isEnd=a=>Date.now()>a.t+a.dur*M;
const isOn=a=>Date.now()>=a.t&&!isEnd(a);
const same=(a,b)=>a.toDateString()===b.toDateString();
const hm=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
const used=(a,n)=>a.gp.filter(x=>x===n).length;
function when(a){
 const now=Date.now(),d=new Date(a.t),h=hm(a.t);
 if(isEnd(a))return 'Terminó';
 if(isOn(a))return 'En marcha desde las '+h;
 const df=a.t-now;
 if(df<60*M)return 'En '+Math.max(1,Math.round(df/M))+' min ('+h+')';
 if(same(d,new Date()))return 'Hoy, '+h;
 if(same(d,new Date(addDays(now,1))))return 'Mañana, '+h;
 return d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'short'})+', '+h;
}
function status(a){
 const n=a.gente.length,f=a.min-n;
 if(isEnd(a))return ['Terminada','end'];
 if(isOn(a))return f>0?['En marcha · faltan '+f,'']:['En marcha','go'];
 if(f<=0)return a.max&&n>=a.max?['Completa','ok']:['Listos para salir','ok'];
 return ['Faltan '+f,''];
}
const subs=a=>a.dir.slice(1).filter(Boolean);
const dirTxt=a=>[a.dir[0]&&['Comandante',a.dir[0]],subs(a).length&&[subs(a).length>1?'Subcomandantes':'Subcomandante',subs(a).join(', ')]].filter(Boolean);
const repTxt=a=>a.cada==='dia'?'Se repite cada día':a.cada==='semana'?'Se repite cada semana':'';
const F={ahora:['Ahora',a=>!isEnd(a)&&a.t<=Date.now()+H],hoy:['Hoy',a=>!isEnd(a)&&same(new Date(a.t),new Date())],semana:['Esta semana',a=>!isEnd(a)&&a.t<Date.now()+7*D],mias:['Mis apuntes',a=>mine(a)],todas:['Todas',a=>true]};

// ---------- recolección y estadísticas ----------
let REC=null,EST=null,SUG=null,PED=null,DIAS=30,SF='';
const BAN={ped:['recoleccion','Pedidos','El material que hace falta y cuánto llevamos entre todos.'],rec:['recoleccion','Recolección','Apunta lo que dejas en la facility, para que logística sepa qué hay.'],est:['estadisticas','Estadísticas','Quién mueve el regimiento: actividades, participación y recolección.'],sug:['sugerencias','Sugerencias','Propón mejoras para la web, vota las de otros y mira cómo van.'],men:['mensajes','Mensajes','Escribe en Discord con el nombre del bot.','sugerencias'],aju:['ajustes','Ajustes','Rangos, permisos, canales, menciones y portada. Solo para altos cargos.','estadisticas']};
const ESTADO={nueva:'Nueva',estudio:'En estudio',marcha:'En marcha',hecha:'Hecha',descartada:'Descartada'};
const num=n=>Number(n).toLocaleString('es-ES');
async function loadExtra(){
 try{
  if(S.vista==='ped'&&U?.pedidos)PED=await api('/api/pedidos');
  else if(S.vista==='rec')REC=LIVE?await api('/api/recoleccion'):recLocal();
  else if(S.vista==='est'){const d=DIAS,r=LIVE?await api('/api/estadisticas?dias='+d):estLocal();if(d===DIAS)EST=r}
  else if(S.vista==='sug'&&LIVE)SUG=(await api('/api/sugerencias')).sugerencias;
  else if(S.vista==='men'&&U?.escribir){if(!MSG)MSG=await api('/api/mensajes')}
  else if(S.vista==='aju'&&U?.jefe){if(!AJ){AJ=await api('/api/ajustes');S.perm=AJ.perms}}
  else return;
  extra();
 }catch(err){toast(err.message)}
}
function recLocal(){
 const l=S.rec.filter(r=>r.t>Date.now()-30*D).sort((a,b)=>b.t-a.t),m={};
 for(const r of l){const k=r.material;(m[k]=m[k]||{material:r.material,n:0}).n+=r.cantidad}
 return {totales:Object.values(m),ultimas:l.slice(0,50)};
}
function estLocal(){
 const now=Date.now(),ok=t=>t<=now&&(!DIAS||t>now-DIAS*D),top=l=>{const m={};for(const[k,n]of l)m[k]=(m[k]||0)+n;return Object.entries(m).map(([id,n])=>({id,name:id,n})).sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name)).slice(0,10)};
 const L=S.acts.filter(a=>ok(a.t));
 return {crean:top(L.map(a=>[a.por,1])),participan:top(L.flatMap(a=>a.gente.map(p=>[p,1]))),recogen:top(S.rec.filter(r=>ok(r.t)).map(r=>[r.por,r.cantidad]))};
}
function recForm(){
 if(!$('r-mat').options.length)$('r-mat').innerHTML=((window.OBJETOS||{}).mat||[]).slice(0,2).map(g=>`<optgroup label="${esc(g.g)}">${g.l.map(o=>`<option>${esc(o.n)}</option>`).join('')}</optgroup>`).join('');
 const l=REGS.length?REGS.map(r=>r.n):REG;
 if($('r-reg').options.length!==l.length+1){const v=$('r-reg').value;$('r-reg').innerHTML='<option value="">Sin indicar</option>'+l.map(r=>`<option>${esc(r)}</option>`).join('');$('r-reg').value=l.includes(v)?v:''}
 recPed();
}
function recPed(){
 const l=(REC?.pedidos||[]).filter(p=>p.material===$('r-mat').value),v=$('r-ped').value;
 $('l-ped').hidden=!l.length;
 $('r-ped').innerHTML='<option value="">Para ninguno</option>'+l.map(p=>opt(p.id,p.para||p.material)).join('');
 $('r-ped').value=l.some(p=>p.id===v)?v:'';
}
$('r-mat').addEventListener('change',recPed);
// ---------- pedidos ----------
const PT={dia:['Cada día','#2f5f93','Vuelven a cero a medianoche, hora de España.'],puntual:['Puntuales','#c0402f','Se quedan hasta que se cierran.'],rares:['Rares','#7a64a0','Lo más escaso, para que no se gaste en otra cosa.']};
const pct=p=>Math.min(100,Math.floor(p.lleva/p.cantidad*100));
function pedDraw(){
 if(!PED){$('ped').innerHTML='<div class="empty">Cargando…</div>';return}
 const card=p=>{const ok=p.lleva>=p.cantidad,me=meId();return `<article class="card pd" style="--c:${PT[p.tipo][1]}"><div class="row"><h3>${esc(p.material)}</h3>${ok?'<span class="st ok">Completo</span>':`<span class="pct">${pct(p)} %</span>`}</div>
 ${p.para?`<p class="nota">${esc(p.para)}</p>`:''}
 <div><div class="prog${ok?' ok':''}" role="progressbar" aria-label="${esc(p.material)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct(p)}"><i style="width:${p.lleva?Math.max(1.5,pct(p)):0}%"></i></div>
 <div class="cnt"><b>${num(p.lleva)}</b> de ${num(p.cantidad)}${ok?'':` · faltan ${num(p.cantidad-p.lleva)}`}</div></div>
 ${p.gente.length?`<div class="ppl">${p.gente.slice(0,8).map(g=>`<span class="${g.id===me?'me':''}">${esc(g.name)} · ${num(g.n)}</span>`).join('')}${p.gente.length>8?`<span>y ${p.gente.length-8} más</span>`:''}</div>`:''}
 <div class="acts"><button type="button" class="btn pri" data-pd="a|${esc(p.id)}">Aportar</button>${PED.pedir?`<button type="button" class="btn" data-pd="e|${esc(p.id)}">Editar</button><button type="button" class="btn" data-pd="x|${esc(p.id)}">Cerrar</button>`:''}</div></article>`};
 $('ped').innerHTML=(PED.pedir?'<div><button type="button" class="btn pri" data-pd="n|">Poner un pedido</button></div>':'')+(PED.pedidos.length?Object.entries(PT).map(([k,[h,,t]])=>{const l=PED.pedidos.filter(p=>p.tipo===k).sort((a,b)=>(a.lleva>=a.cantidad)-(b.lleva>=b.cantidad)||a.t-b.t);return l.length?`<section class="peds"><h2>${h}</h2><p class="hint">${t}</p><div class="pgr">${l.map(card).join('')}</div></section>`:''}).join('')+'<p class="hint">Si te equivocas al aportar, bórralo en Recolección y la barra baja sola. Estos pedidos solo los ven los roles que elige el mando: no los enseñes fuera.</p>':`<div class="empty"><img src="img/casco.webp" alt="">No hay ningún pedido abierto.${PED.pedir?' Pon el primero.':''}</div>`);
}
function pedForm(p){
 const mats=(window.OBJETOS||{}).mat||[],hay=mats.some(g=>g.l.some(o=>o.n===p?.material));
 dlg(`<h2>${p?'Editar pedido':'Poner un pedido'}</h2><label class="f">Tipo<select id="pd-t">${opt('dia','Cada día (vuelve a cero a medianoche)',p?.tipo)}${opt('puntual','Puntual',p?.tipo)}${opt('rares','Rares',p?.tipo)}</select></label>
 <label class="f">Material<select id="pd-m">${p&&!hay?opt(p.material,p.material,p.material):''}${mats.map(g=>`<optgroup label="${esc(g.g)}">${g.l.filter(o=>o.b!=='C').map(o=>opt(o.n,o.n,p?.material)).join('')}</optgroup>`).join('')}</select></label>
 <label class="f">Cantidad<input id="pd-c" type="number" min="1" max="100000000" inputmode="numeric" value="${p?p.cantidad:''}" placeholder="Ej. 30000"></label>
 <label class="f">Para qué (opcional)<input id="pd-p" maxlength="80" value="${esc(p?.para)}" placeholder="Ej. Para hacer cmats"></label>
 <p class="warn" id="pd-w" hidden></p><div class="fa"><button class="btn" type="button" data-close="1">Volver</button><button class="btn pri" type="button" data-pd="g|${esc(p?.id||'')}">${p?'Guardar':'Poner'}</button></div>`);
}
async function pedDo(b){
 const[k,id]=b.dataset.pd.split('|'),p=PED?.pedidos.find(x=>x.id===id),path='/api/pedidos'+(id?'/'+encodeURIComponent(id):'');
 if(k==='n'){pedForm();return}
 if(id&&!p)return;
 if(k==='e'){pedForm(p);return}
 if(k==='a'){
  dlg(`<h2>Aportar ${esc(p.material)}</h2><p>${p.para?esc(p.para)+'. ':''}${p.lleva<p.cantidad?`Faltan <b>${num(p.cantidad-p.lleva)}</b>.`:'Ya está completo, pero puedes sumar más.'}</p><label class="f">Cuánto has dejado en la facility<input id="pd-c" type="number" min="1" max="1000000" inputmode="numeric" placeholder="Ej. 1500"></label><p class="warn" id="pd-w" hidden></p><div class="fa"><button class="btn" type="button" data-close="1">Volver</button><button class="btn pri" type="button" data-pd="s|${esc(id)}">Apuntar</button></div>`);
  $('pd-c').focus();return;
 }
 if(k==='x'&&!b.dataset.ok){b.dataset.ok=1;b.textContent='¿Seguro?';return}
 b.disabled=true;
 try{
  if(k==='s'){
   const cantidad=Math.floor(+$('pd-c').value);
   await api('/api/recoleccion','POST',{pedido:id,cantidad,destino:'facility'});PED=await api('/api/pedidos');
   const q=PED.pedidos.find(x=>x.id===id);toast(`Apuntado: ${num(cantidad)} de ${p.material}.${q?` Va por el ${pct(q)} %.`:''}`);
  }else if(k==='x'){PED=await api(path,'DELETE');toast('Pedido cerrado.')}
  else{PED=await api(path,p?'PUT':'POST',{tipo:$('pd-t').value,material:$('pd-m').value,cantidad:$('pd-c').value,para:$('pd-p').value.trim()});toast(p?'Guardado.':'Pedido puesto.')}
  if($('info').open)$('info').close();
 }catch(err){const w=$('info').open&&$('pd-w');if(w){w.hidden=false;w.textContent=err.message}else toast(err.message);b.disabled=false}
 pedDraw();
}
function extra(){
 if(S.vista==='ped'){pedDraw();return}
 if(S.vista==='sug'){sugList();return}
 if(S.vista==='men'){msgDraw();return}
 if(S.vista==='aju'){ajuDraw();return}
 if(S.vista==='rec'){
  recForm();
  if(!REC){$('rlista').innerHTML='<div class="empty">Cargando…</div>';return}
  const tot=[...REC.totales].sort((a,b)=>b.n-a.n);
  const jefe=LIVE?U.editar:['oficial','mando'].includes(S.rol),me=meId();
  $('rlista').innerHTML=!tot.length?'<div class="empty">Nadie ha apuntado nada en los últimos 30 días.</div>':`<div class="tcaja"><h3>Dejado en la facility en los últimos 30 días</h3><table><thead><tr><th>Material</th><th class="num">Cantidad</th></tr></thead><tbody>${tot.map(r=>`<tr><td>${esc(r.material)}</td><td class="num"><b>${num(r.n)}</b></td></tr>`).join('')}</tbody></table></div>
  <div class="tcaja"><h3>Lo último</h3><table><thead><tr><th>Quién</th><th class="izq">Qué</th><th class="izq">Dónde</th><th></th></tr></thead><tbody>${REC.ultimas.map(r=>`<tr><td>${esc(r.por)}<small>${new Date(r.t).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}, ${hm(r.t)}</small></td><td class="izq"><b>${num(r.cantidad)}</b> ${esc(r.material)}</td><td class="izq">${esc(r.region||'Sin indicar')}${r.nota?`<small>${esc(r.nota)}</small>`:''}${r.ped?'<small>Para un pedido</small>':''}</td><td>${r.porId===me||jefe?`<button type="button" class="mini" data-rx="${esc(r.id)}">Borrar</button>`:''}</td></tr>`).join('')}</tbody></table></div>`;
 }else if(S.vista==='est'){
  const t=(h,l,u,v)=>`<div class="tcaja"><h3>${h}</h3>${l.length?`<table><thead><tr><th>Nombre</th><th class="num">${u}</th></tr></thead><tbody>${l.map((x,i)=>`<tr class="${x.id===meId()?'yo':''}"><td>${i+1}. ${esc(x.name)}</td><td class="num">${num(x.n)}</td></tr>`).join('')}</tbody></table>`:`<div class="empty">${v}</div>`}</div>`;
  $('est').innerHTML=`<div class="tabs">${[[7,'Últimos 7 días'],[30,'Últimos 30 días'],[0,'Desde el principio']].map(([d,n])=>`<button type="button" data-dias="${d}" aria-pressed="${DIAS===d}">${n}</button>`).join('')}</div>`+(EST?`<div class="ests">${t('Quién crea más',EST.crean,'Actividades','Aún no ha empezado ninguna actividad.')}${t('Quién participa más',EST.participan,'Actividades','Aún no ha participado nadie.')}${t('Quién deja más en la facility',EST.recogen,'Unidades','Aún no hay nada apuntado.')}</div><p class="hint">Cuentan las actividades que ya han empezado y no se han cancelado. Participar es estar apuntado, también en las que crea uno mismo.</p>`:'<div class="empty">Cargando…</div>');
 }
}
$('rfrm').addEventListener('submit',async e=>{
 e.preventDefault();
 const r={material:$('r-mat').value,cantidad:Math.floor(+$('r-cant').value),destino:'facility',region:$('r-reg').value,nota:$('r-nota').value.trim(),pedido:$('r-ped').value};
 $('r-ok').disabled=true;
 try{
  if(LIVE)REC=await api('/api/recoleccion','POST',r);
  else{S.rec.push({...r,id:'r'+Date.now(),t:Date.now(),por:'Tú',porId:'Tú'});REC=recLocal();save()}
  $('r-cant').value='';extra();toast(`Apuntado: ${num(r.cantidad)} de ${r.material}.`);
 }catch(err){toast(err.message)}
 $('r-ok').disabled=false;
});
$('sfrm').addEventListener('submit',async e=>{
 e.preventDefault();
 const titulo=$('s-tit').value.trim();if(!titulo)return;
 $('s-ok').disabled=true;
 try{SUG=(await api('/api/sugerencias','POST',{titulo,texto:$('s-txt').value.trim()})).sugerencias;$('sfrm').reset();SF='';extra();toast('Sugerencia enviada. ¡Gracias!')}catch(err){toast(err.message)}
 $('s-ok').disabled=false;
});
function sugList(){
 if(!SUG){$('slista').innerHTML='<div class="empty">Cargando…</div>';return}
 const l=SUG.filter(g=>!SF||g.estado===SF).sort((a,b)=>(a.estado==='descartada')-(b.estado==='descartada')||(a.estado==='hecha')-(b.estado==='hecha')||b.votos-a.votos||b.t-a.t);
 const n=k=>SUG.filter(g=>g.estado===k).length;
 $('slista').innerHTML=`<div class="tabs">${[['','Todas',SUG.length],...Object.entries(ESTADO).map(([k,v])=>[k,v,n(k)])].map(([k,v,c])=>`<button type="button" data-sf="${k}" aria-pressed="${SF===k}">${v}<small>${c}</small></button>`).join('')}</div>`+(l.length?l.map(g=>`<article class="sg"><button type="button" class="voto" data-sv="${esc(g.id)}" aria-pressed="${!!g.mio}" aria-label="${g.mio?'Quitar mi voto':'Votar'}"><b>${g.votos}</b>${g.mio?'Votada':'Votar'}</button><div><span class="est-t ${esc(g.estado)}">${ESTADO[g.estado]||''}</span><h3>${esc(g.titulo)}</h3>${g.texto?`<p>${esc(g.texto)}</p>`:''}<div class="meta"><span>${esc(g.por)}</span><span>${new Date(g.t).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</span></div>${g.respuesta?`<p class="resp"><b>Respuesta:</b> ${esc(g.respuesta)}</p>`:''}${U&&(U.jefe||g.porId===U.id)?`<div class="acts" style="margin-top:8px">${U.jefe?`<button type="button" class="mini" data-se="${esc(g.id)}">Cambiar estado</button>`:''}<button type="button" class="mini" data-sx="${esc(g.id)}">Borrar</button></div>`:''}</div></article>`).join(''):`<div class="empty"><img src="img/casco.webp" alt="">${SF?'No hay ninguna así.':'Todavía no hay sugerencias. La primera puede ser la tuya.'}</div>`);
}
function sugEstado(g){
 dlg(`<h2>Estado de la sugerencia</h2><p><b>${esc(g.titulo)}</b></p><label class="f">Estado<select id="se-e">${Object.entries(ESTADO).map(([k,v])=>`<option value="${k}" ${g.estado===k?'selected':''}>${v}</option>`).join('')}</select></label><label class="f">Respuesta (opcional)<textarea id="se-r" rows="3" maxlength="300">${esc(g.respuesta)}</textarea></label><div class="fa"><button class="btn" type="button" data-close="1">Cancelar</button><button class="btn pri" type="button" data-sg="${esc(g.id)}">Guardar</button></div>`);
}
async function sugDo(b){
 const d=b.dataset,g=(SUG||[]).find(x=>x.id===(d.sv||d.se||d.sx||d.sg));
 if(d.sf!==undefined){SF=d.sf;extra();return}
 if(!g)return;
 if(d.se){sugEstado(g);return}
 if(d.sx&&!d.ok){d.ok=1;b.textContent='¿Seguro?';return}
 const path='/api/sugerencias/'+encodeURIComponent(g.id);b.disabled=true;
 try{
  const r=d.sv?await api(path+'/voto','POST',{}):d.sx?await api(path,'DELETE'):await api(path,'PUT',{estado:$('se-e').value,respuesta:$('se-r').value.trim()});
  SUG=r.sugerencias;if(d.sg){$('info').close();toast('Estado guardado.')}if(d.sx)toast('Borrada.');
 }catch(err){toast(err.message);b.disabled=false}
 extra();
}
async function delRec(b){
 if(!b.dataset.ok){b.dataset.ok=1;b.textContent='¿Seguro?';return}
 b.disabled=true;
 try{
  if(LIVE)REC=await api('/api/recoleccion/'+encodeURIComponent(b.dataset.rx),'DELETE');
  else{S.rec=S.rec.filter(r=>r.id!==b.dataset.rx);REC=recLocal();save()}
  toast('Borrado.');
 }catch(err){toast(err.message)}
 extra();
}

// ---------- mensajes del bot ----------
let MSG=null,AJ=null,AR=null,AM=null,AP=null;
const fecha=t=>`${new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}, ${hm(t)}`;
const opt=(v,n,sel,dis)=>`<option value="${esc(v)}"${v===sel?' selected':''}${dis?' disabled':''}>${esc(n)}</option>`;
const canOpt=(l,sel)=>l.map(c=>opt(c.id,`#${c.name}${c.cat?` (${c.cat})`:''}${c.ok?'':' · el bot no puede escribir'}`,sel,!c.ok)).join('');
function msgDraw(todo){
 if(!MSG){$('men').innerHTML='<div class="empty">Cargando…</div>';return}
 if(todo||!$('mfrm')){
  const l=MSG.canales;
  $('men').innerHTML=`<form id="mfrm" class="caja"><h2>Escribir con el bot</h2><p class="hint">Sale con el nombre del bot, sin ficha ni botones. Para convocar gente con tu propio texto y botones de apuntarse, crea una actividad y rellena «Texto propio para Discord».</p>
  ${l?`<div class="fg"><label class="f">Canal<select id="m-can" ${MSG.pruebas?'disabled':''}>${canOpt(l)}</select></label><label class="f">Mencionar a<select id="m-men">${opt('','Nadie')}${(MENC||[]).map(n=>opt(n,n)).join('')}</select></label></div>${MSG.pruebas?'<p class="hint">Modo pruebas: solo se publica en este canal y las menciones no avisan a nadie.</p>':''}`:'<p class="warn">Discord no contesta ahora mismo. Recarga en un minuto.</p>'}
  <label class="f">Mensaje<textarea id="m-txt" rows="8" maxlength="1900" required placeholder="**Operación esta noche a las 21:00**&#10;Nos vemos en voz 15 minutos antes."></textarea></label><p class="hint">**negrita** · *cursiva* · &gt; cita. Los enlaces se pueden pegar tal cual.</p>
  <label class="f">Imagen (enlace https, opcional)<input id="m-img" type="url" maxlength="500" placeholder="https://…"></label>
  <div class="fa"><button class="btn pri" id="m-ok" ${l&&l.some(c=>c.ok)?'':'disabled'}>Publicar en Discord</button></div></form><div id="mlista"></div>`;
 }
 $('mlista').innerHTML='<h2>Últimos mensajes</h2>'+(MSG.mensajes.length?MSG.mensajes.map(x=>`<article class="caja"><div class="meta"><span><b>#${esc(x.canal)}</b></span><span>${esc(x.por)}</span><span>${fecha(x.t)}</span></div><p class="msj">${esc(x.texto)}</p>${U.jefe||x.porId===U.id?`<div><button type="button" class="mini" data-mx="${esc(x.id)}">Borrar de Discord</button></div>`:''}</article>`).join(''):'<div class="empty">Todavía no se ha enviado ninguno.</div>');
}
$('men').addEventListener('submit',async e=>{
 e.preventDefault();$('m-ok').disabled=true;
 try{MSG={...MSG,...await api('/api/mensajes','POST',{canal:$('m-can')?.value,avisar:$('m-men')?.value,texto:$('m-txt').value.trim(),imagen:$('m-img').value.trim()})};msgDraw(true);toast('Mensaje publicado en Discord.')}
 catch(err){toast(err.message);if($('m-ok'))$('m-ok').disabled=false}
});
async function msgDel(b){
 if(!b.dataset.ok){b.dataset.ok=1;b.textContent='¿Seguro?';return}
 b.disabled=true;
 try{MSG={...MSG,...await api('/api/mensajes/'+encodeURIComponent(b.dataset.mx),'DELETE')};toast('Borrado.')}catch(err){toast(err.message)}
 msgDraw();
}

// ---------- ajustes (altos cargos) ----------
// Cada apartado se guarda y se repinta por separado, para no perder lo que se esté escribiendo en otro.
const AJS={
 rangos:['Rangos y roles de Discord',()=>{
  if(!AJ.roles)return SINDC;
  const usados=new Set(RO.flatMap(k=>AR.roles[k])),nom=id=>AJ.roles.find(r=>r.id===id)?.name||id;
  return `<p class="hint">Cada nivel lo dan uno o varios roles de Discord. Si alguien tiene varios, cuenta el más alto. ${esc(RN.mando)} es quien puede entrar en estos ajustes.</p>`+[...RO].reverse().map(k=>`<div class="niv"><label class="f">Nombre en la web<input data-nom="${k}" maxlength="20" value="${esc(AR.nombres[k])}"></label><div><div class="rols">${AR.roles[k].map(id=>`<button type="button" data-rq="${esc(id)}" aria-label="Quitar ${esc(nom(id))}">${esc(nom(id))}</button>`).join('')||'<span class="hint">Ningún rol</span>'}</div><select data-ra="${k}" aria-label="Añadir un rol a ${esc(AR.nombres[k])}"><option value="">Añadir un rol…</option>${AJ.roles.filter(r=>!usados.has(r.id)).map(r=>opt(r.id,r.name)).join('')}</select></div></div>`).join('')+`<label class="f">Quien no tenga ninguno de esos roles entra como<select data-c="defecto">${opt('no','No entra: no es del batallón',AR.defecto)}${['recluta','soldado'].map(k=>opt(k,AR.nombres[k],AR.defecto)).join('')}</select></label>`}],
 niveles:['Qué puede hacer cada nivel',()=>{
  const s=(k,t)=>`<label class="f">${t}<select data-c="${k}">${['soldado','oficial','mando'].map(r=>opt(r,r==='mando'?'Solo '+RN[r]:`${RN[r]} y superiores`,AJ.niveles[k])).join('')}</select></label>`;
  return `<p class="hint">Marca qué tipos de actividad puede crear cada nivel. Esta tabla se guarda sola.</p><div class="tcaja"><table id="perms2"></table></div><div class="fg">${s('editar','Editar o cancelar actividades de otros')}${s('mensajes','Escribir mensajes con el bot')}${s('propaganda','Publicar propaganda')}${s('pedidos','Poner y cerrar pedidos')}</div>`}],
 pedidos:['Quién ve los pedidos',()=>{
  if(!AJ.roles)return SINDC;
  const nom=id=>AJ.roles.find(r=>r.id===id)?.name||id;
  return `<p class="hint">Solo los ve quien tenga alguno de estos roles de Discord, aunque sea miembro del batallón. ${esc(RN.mando)} los ve siempre. Lo que se aporta a un pedido tampoco sale en Recolección a los demás.</p><div><div class="rols">${AP.map(id=>`<button type="button" data-pq="${esc(id)}" aria-label="Quitar ${esc(nom(id))}">${esc(nom(id))}</button>`).join('')||`<span class="hint">Ningún rol: ahora solo los ve ${esc(RN.mando)}</span>`}</div><label class="f">Añadir un rol<select data-pa2="1"><option value="">Elige…</option>${AJ.roles.filter(r=>!AP.includes(r.id)).map(r=>opt(r.id,r.name)).join('')}</select></label></div>`}],
 canales:['Canales de Discord',()=>{
  if(!AJ.canales)return SINDC;
  const s=(k,t,v)=>`<label class="f">${t}<select data-c="${k}">${opt('',v,AJ.canal[k]||'')}${canOpt(AJ.canales,AJ.canal[k])}</select></label>`;
  return `<p class="hint">Dónde anuncia el bot cada tipo de actividad.${AJ.pruebas?' <b>Ahora está el modo pruebas:</b> puedes dejarlo preparado, pero no se usa hasta que se quite.':''} Si falta un canal, dale al bot «Actividades 1erBH» permiso para verlo y escribir en él.</p><div class="fg">${s('general','Canal general','El de pruebas')}${Object.entries(T).map(([k,v])=>s(k,v.n,'El general')).join('')}</div>`}],
 menciones:['Menciones',()=>`<p class="hint">Las opciones de «Avisar a» y el rol de Discord al que avisa cada una.${AJ.pruebas?' En modo pruebas no se avisa a ningún rol.':''}</p>${AM.map((x,i)=>`<div class="mrow"><input data-mn="${i}" maxlength="30" value="${esc(x.n)}" aria-label="Nombre" placeholder="@Logística"><select data-mr="${i}" aria-label="Rol de Discord">${opt('','Sin avisar a nadie',x.r)}${(AJ.roles||[]).map(r=>opt(r.id,r.name+(r.men?'':' · no mencionable'),x.r)).join('')}</select><button type="button" class="mini" data-mq="${i}">Quitar</button></div>`).join('')}<div><button type="button" class="mini" data-ma="1">Añadir otra</button></div><p class="hint">«No mencionable»: el aviso sale, pero no le suena a nadie hasta que en Discord se active «Permitir que cualquiera mencione este rol».</p>`],
 avisos:['Recordatorios',()=>`<div class="fg"><label class="f">Recordatorio antes de empezar<select data-c="antes">${[15,30,60].map(n=>opt(String(n),txtAntes(n)+' antes',String(AJ.avisos.antes))).join('')}</select></label><label class="f">Si falta gente, repetir el aviso<select data-c="cada">${[1,2,3,6].map(n=>opt(String(n),txtCada(n)[0].toUpperCase()+txtCada(n).slice(1),String(AJ.avisos.cada))).join('')}</select></label></div>`],
 publico:['Qué ve un visitante de las actividades',()=>`<p class="hint">Quien no es miembro ve los próximos catorce días, sin poder apuntarse. Nunca ve el lugar, el mapa, los nombres, las notas, la voz ni el material. Si el título nombra una región o un pueblo, en su lugar sale el tipo.</p><div class="fg">${Object.entries(T).map(([k,v])=>`<label class="f">${v.n}<select data-c="${k}">${opt('todo','Título, día, hora y cuántos van',AJ.publico[k])}${opt('dia','Solo el tipo y el día',AJ.publico[k])}${opt('no','No sale',AJ.publico[k])}</select></label>`).join('')}</div>`],
 portada:['Textos de la web pública',()=>{const p=portada(AJ.portada);return `<p class="hint">Los textos de Inicio, El batallón y Æsir, que lee cualquiera. No pongas aquí nada que no pueda leer el enemigo.</p><label class="f">Lema, bajo el nombre<input data-c="lema" maxlength="160" value="${esc(p.lema)}"></label><label class="f">Quiénes somos<textarea data-c="quienes" rows="6" maxlength="1500">${esc(p.quienes)}</textarea></label><label class="f">Qué hacemos<textarea data-c="hacemos" rows="2" maxlength="600">${esc(p.hacemos)}</textarea></label><label class="f">Cómo unirse (un paso por línea)<textarea data-c="unirse" rows="4" maxlength="800">${esc(p.unirse)}</textarea></label><label class="f">Oficiales (una generación por línea: nombre, dos puntos y las personas separadas por comas; la línea «Mariscales: nombres» sale destacada; vacío = no sale)<textarea data-c="oficiales" rows="10" maxlength="4000">${esc(p.oficiales)}</textarea></label><label class="f">Regimientos de Æsir (uno por línea: nombre, dos puntos y su invitación de Discord; la línea «Æsir» es el Discord de la coalición; sin enlace, sale «Enlace pendiente»)<textarea data-c="aesir" rows="8" maxlength="2000">${esc(p.aesir)}</textarea></label><label class="f">Enlace a nuestro Discord (vacío, se usa la página pública del servidor)<input data-c="discord" type="url" maxlength="100" value="${esc(p.discord)}" placeholder="https://discord.gg/…"></label>`}],
};
const SINDC='<p class="warn">Discord no contesta ahora mismo. Recarga en un minuto.</p>';
function ajuSec(k){
 const f=$('aju').querySelector(`[data-aj="${k}"]`),[h,b]=AJS[k],c=AJ.cambios[k],no=(['rangos','pedidos'].includes(k)&&!AJ.roles)||(k==='canales'&&!AJ.canales);
 f.innerHTML=`<h2>${h}</h2>${b()}<div class="row"><span class="hint">${c?`Último cambio: ${esc(c.por)}, ${fecha(c.t)}`:''}</span><button class="btn pri" ${no?'disabled':''}>Guardar</button></div>`;
 if(k==='niveles')$('perms2').innerHTML=permsHTML(true);
}
function ajuCopia(){AR=JSON.parse(JSON.stringify(AJ.rangos));AM=AJ.menciones.map(x=>({...x}));AP=[...AJ.verPedidos]}
function ajuDraw(todo){
 if(!AJ){$('aju').innerHTML='<div class="empty">Cargando…</div>';return}
 if(!todo&&$('aju').querySelector('[data-aj]'))return;
 ajuCopia();
 $('aju').innerHTML='<div id="aj-pr"></div>'+Object.keys(AJS).map(k=>`<form class="caja" data-aj="${k}"></form>`).join('');
 ajuPr();Object.keys(AJS).forEach(ajuSec);
}
function ajuPr(){
 const n=(AJ.canales||[]).find(c=>c.id===AJ.canalPruebas)?.name||'pruebas-tablon';
 $('aj-pr').innerHTML=AJ.pruebas?`<div class="nota-p"><p><b>Modo pruebas activado.</b> El bot solo publica en #${esc(n)} y no avisa a ningún rol, pongas lo que pongas abajo.${AJ.lleva?'':' Lo quita quien lleva la web.'}</p>${AJ.lleva?'<button type="button" class="btn" data-pr="0">Quitar modo pruebas</button>':''}</div>`:AJ.lleva?'<div class="nota-p"><p>El bot publica en los canales de abajo y avisa a los roles.</p><button type="button" class="btn" data-pr="1">Volver al modo pruebas</button></div>':'';
}
const ajuNom=()=>$('aju').querySelectorAll('[data-nom]').forEach(i=>{AR.nombres[i.dataset.nom]=i.value.trim()||AR.nombres[i.dataset.nom]});
async function ajuPut(k,v){
 AJ=await api('/api/ajustes/'+k,'PUT',v);
 Object.assign(RN,AJ.rangos.nombres);AV=AJ.avisos;MENC=AJ.menciones.map(x=>x.n);MPUB=AJ.publico;MSG=null;
}
$('aju').addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,k=f.dataset.aj,b=f.querySelector('button.pri');b.disabled=true;
 let v=Object.fromEntries([...f.querySelectorAll('[data-c]')].map(i=>[i.dataset.c,i.value.trim()]));
 if(k==='rangos'){ajuNom();v={...AR,defecto:v.defecto}}
 if(k==='menciones')v={lista:AM};
 if(k==='pedidos')v={roles:AP};
 try{
  await ajuPut(k,v);
  if(k==='rangos')AR=JSON.parse(JSON.stringify(AJ.rangos));if(k==='menciones')AM=AJ.menciones.map(x=>({...x}));if(k==='pedidos')AP=[...AJ.verPedidos];
  ajuSec(k);render();toast(k==='rangos'?'Guardado. Cada uno verá su nivel nuevo al recargar la web.':'Guardado.');
 }catch(err){toast(err.message);b.disabled=false}
});
$('aju').addEventListener('change',e=>{
 const d=e.target.dataset;
 if(d.ra&&e.target.value){ajuNom();AR.roles[d.ra].push(e.target.value);ajuSec('rangos')}
 else if(d.pa2&&e.target.value){AP.push(e.target.value);ajuSec('pedidos')}
 else if(d.mn)AM[d.mn].n=e.target.value;else if(d.mr)AM[d.mr].r=e.target.value;
});
async function ajuDo(b){
 const d=b.dataset;
 if(d.rq){ajuNom();for(const k of RO)AR.roles[k]=AR.roles[k].filter(x=>x!==d.rq);ajuSec('rangos')}
 else if(d.pq){AP=AP.filter(x=>x!==d.pq);ajuSec('pedidos')}
 else if(d.mq){AM.splice(+d.mq,1);ajuSec('menciones')}
 else if(d.ma){AM.push({n:'',r:''});ajuSec('menciones')}
 else if(d.pr){
  if(d.pr==='0'&&!d.ok){d.ok=1;b.textContent='¿Seguro? Avisará de verdad';return}
  b.disabled=true;try{await ajuPut('pruebas',{on:d.pr==='1'});ajuPr();ajuSec('canales');ajuSec('menciones');toast('Guardado.')}catch(err){toast(err.message);b.disabled=false}
 }
}

// ---------- lo que ve quien no ha entrado ----------
let AV={antes:30,cada:1};
const txtAntes=m=>m===60?'1 h':m+' min',txtCada=h=>h===1?'cada hora':`cada ${h} horas`;
const portada=BH.portada;
let PUB=null,PUBP=0;   // agenda de quien no ha entrado y cuándo se pidió
function pintaPublica(fuera){
 $('h-sub').textContent=fuera?'En qué anda el batallón estos días':'Trabajos en grupo, pequeñas operaciones e instrucción del batallón';
 document.querySelectorAll('[data-av]').forEach(s=>{s.textContent=s.dataset.av==='antes'?txtAntes(AV.antes):txtCada(AV.cada)});
 if(!fuera)return;
 $('p-agenda').innerHTML=!PUB?'<div class="empty">Cargando…</div>':PUB.length?BH.agenda(PUB):'<div class="empty"><img src="img/casco.webp" alt="">Ahora mismo no hay nada convocado. Vuelve en unos días.</div>';
 if(Date.now()-PUBP<60e3)return;
 PUBP=Date.now();BH.api('/api/publico').then(r=>{PUB=r.actividades;render()}).catch(()=>{if(!PUB)$('p-agenda').innerHTML='<div class="empty">No se han podido cargar. Recarga en un minuto.</div>'});
}

// ---------- pintar ----------
function account(){
 $('demo').hidden=LIVE&&!U?.lleva;
 if(U?.lleva){const v=VC;$('rol').innerHTML=[['','Normal (mi rango)'],['admin','Administrador (todo)'],['visita','Visitante (sin entrar)'],...RO.map(k=>[k,RN[k]])].map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('');$('rol').value=v}
 $('reset').hidden=LIVE;
 $('foot').textContent=LIVE?'Web del Primer Batallón Hispanohablante. Hecha por el regimiento, sin relación con Siege Camp, los creadores de Foxhole.':'Prototipo con actividades y nombres de ejemplo. Lo que cambies se guarda solo en tu navegador.';
 if(!LIVE){$('cuenta').innerHTML='';return}
 if(!U||VC==='visita'){$('cuenta').innerHTML='<button class="btn-discord" type="button" id="login">Entrar con Discord</button>';return}
 const av=/^https:\/\/cdn\.discordapp\.com\//.test(U.avatar||'')?`<img src="${esc(U.avatar)}" alt="">`:`<i>${esc(((U.name||'').replace(/^\s*\[[^\]]*\]\s*/,'')||'?')[0].toUpperCase())}</i>`;
 $('cuenta').innerHTML=`<button class="who" type="button" id="yo" aria-label="Tu cuenta">${av}<span><b>${esc(U.name)}</b><small>${esc(U.title||RN[U.rank]||U.rank)}</small></span></button>`;
}
function render(){
 account();
 const nadie=LIVE&&(!U||VC==='visita'),fuera=nadie&&!ESPERA;pintaPublica(fuera);
 $('pub').hidden=!fuera;$('tab').hidden=$('how').hidden=fuera;$('nueva').hidden=$('manos').hidden=nadie;
 if(nadie){
  $('stats').innerHTML='';$('tabs').innerHTML='';$('chips').innerHTML='';$('views').hidden=$('cal').hidden=$('ped').hidden=$('rec').hidden=$('est').hidden=$('sug').hidden=$('men').hidden=$('aju').hidden=$('ban').hidden=true;document.querySelector('aside').hidden=false;$('tab').classList.remove('calv');$('lista').hidden=false;
  $('nueva').disabled=$('manos').disabled=true;
  $('lista').innerHTML='<div class="empty">Cargando…</div>';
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
 if(!LIVE)$('rol').value=S.rol;
 const nt=Object.keys(T).filter(k=>can(S.rol,k));
 $('nueva').disabled=$('manos').disabled=!nt.length;
 $('views').hidden=false;
 $('views').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',S.vista===b.dataset.vista));
 if((S.vista==='ped'&&!U?.pedidos)||(S.vista==='sug'&&!LIVE)||(S.vista==='men'&&!U?.escribir)||(S.vista==='aju'&&!U?.jefe))S.vista='tablon';
 $('views').querySelector('[data-vista=ped]').hidden=!U?.pedidos;$('views').querySelector('[data-vista=men]').hidden=!U?.escribir;$('views').querySelector('[data-vista=aju]').hidden=!U?.jefe;
 const cal=S.vista==='cal';
 const ex=S.vista in BAN;$('views').querySelector('[data-vista=sug]').hidden=!LIVE;
 $('ban').hidden=!ex;if(ex&&$('ban').dataset.v!==S.vista){const[k,h,p,z]=BAN[S.vista];$('ban').dataset.v=S.vista;$('ban').style.backgroundImage=`linear-gradient(90deg,#2f4d63 34%,transparent 58%),url(img/escena-${z||k}.webp)`;$('ban').innerHTML=`<img src="img/${k}.webp" alt=""><div><h2>${h}</h2><p>${p}</p></div>`}
 $('tabs').hidden=$('lista').hidden=cal||ex;$('chips').hidden=ex;$('cal').hidden=!cal;$('ped').hidden=S.vista!=='ped';$('rec').hidden=S.vista!=='rec';$('est').hidden=S.vista!=='est';$('sug').hidden=S.vista!=='sug';$('men').hidden=S.vista!=='men';$('aju').hidden=S.vista!=='aju';
 document.querySelector('aside').hidden=ex;$('tab').classList.toggle('calv',cal||ex);
 $('tabs').innerHTML=Object.entries(F).map(([k,[n,f]])=>`<button type="button" data-f="${k}" aria-pressed="${S.filtro===k}">${n}<small>${acts.filter(f).length}</small></button>`).join('');
 $('chips').innerHTML=`<button type="button" data-t="" aria-pressed="${!S.tipo}">Todos los tipos</button>`+Object.entries(T).map(([k,v])=>`<button type="button" data-t="${k}" style="--c:${v.c}" aria-pressed="${S.tipo===k}"><span class="dot"></span>${v.n}</button>`).join('');
 if(ex)extra();
 else if(cal)calendar(acts.filter(a=>!S.tipo||a.tipo===S.tipo));
 else{
  const list=acts.filter(F[S.filtro][1]).filter(a=>!S.tipo||a.tipo===S.tipo);
  $('lista').innerHTML=list.length?list.map(a=>card(a)).join(''):`<div class="empty"><img src="img/casco.webp" alt="">Nada por aquí. ${nt.length?'Crea una actividad y el bot avisará al regimiento.':'Tu rango aún no puede crear actividades.'}</div>`;
 }
 if(DET&&$('info').open){const a=S.acts.find(x=>x.id===DET);if(a)detail(a);else $('info').close()}
 preview();perms();save();
}
function card(a,inDlg){
 const ty=T[a.tipo]||{n:a.tipo,c:'#888'},[st,cl]=status(a),n=a.gente.length,cap=Math.max(a.max||0,a.min,n),me=mine(a);
 const full=a.max&&n>=a.max&&!me,rt=a.rtitulo||RN[a.rango]||'',rp=repTxt(a);
 const pst=a.puestos.length?`<div class="pst">${a.puestos.map(q=>{const u=used(a,q.n),who=a.gente.filter((p,i)=>a.gp[i]===q.n);return `<div class="${u>=q.c?'lleno':''}"><b>${esc(q.n)} ${u}/${q.c}</b><span>${who.length?esc(who.join(', ')):'libre'}</span></div>`}).join('')}</div>`:'';
 return `<article class="card${S.sel===a.id&&!inDlg?' sel':''}${isEnd(a)?' fin':''}" style="--c:${ty.c}" data-id="${esc(a.id)}">
 <div class="row"><span class="cab">${T[a.tipo]?`<img src="img/${esc(a.tipo)}.webp" alt="">`:''}<span class="tag">${ty.n}</span></span><span class="st ${cl}">${esc(st)}</span></div>
 ${inDlg?'':`<h3>${esc(a.titulo)}</h3>`}
 <div class="meta"><span><b>${esc(when(a))}</b></span><span>${esc(a.region)}</span>${a.voz?`<span>Voz: ${esc(a.voz)}</span>`:''}<span>Por ${esc(a.por)}${rt?' · '+esc(rt):''}</span></div>
 ${dirTxt(a).length?`<div class="meta">${dirTxt(a).map(([k,v])=>`<span>${k}: <b>${esc(v)}</b></span>`).join('')}</div>`:''}
 ${rp?`<span class="rep">${rp}</span>`:''}
 ${a.nota?`<p class="nota">${esc(a.nota)}</p>`:''}
 ${a.mapa.e||a.mapa.d?`<div>${inDlg?mapHTML(a.region,a.mapa):mapHTML(a.region,a.mapa,{small:1,btn:a.id})}${mapLine(a)}</div>`:''}
 <div><div class="prog${n>=a.min?' ok':''}"><i style="width:${Math.min(100,n/cap*100)}%"></i><s style="left:calc(${a.min/cap*100}% - 1px)" title="Mínimo"></s></div>
 <div class="cnt"><b>${n}</b> apuntados · mínimo ${a.min}${a.max?' · máximo '+a.max:''}</div></div>
 ${pst}
 ${aportesHTML(a)}
 <div class="ppl">${a.gente.map((p,i)=>`<span class="${i===myIdx(a)?'me':''}">${esc(p)}${a.gp[i]&&!a.puestos.length?'':''}</span>`).join('')}</div>
 <div class="acts">${isEnd(a)?'':`<button type="button" class="btn ${me?'':'pri'}" data-j="${esc(a.id)}" ${full?'disabled':''}>${me?'Desapuntarme':full?'Completa':'Apuntarme'}</button>${me&&a.puestos.length?`<button type="button" class="btn" data-pk="${esc(a.id)}">Cambiar puesto</button>`:''}`}${inDlg?'':`<button type="button" class="btn" data-v="${esc(a.id)}">Ver aviso</button>`}${boss(a)&&!isEnd(a)?`<button type="button" class="btn" data-e="${esc(a.id)}">Editar</button><button type="button" class="btn" data-x="${esc(a.id)}">Cancelar</button>`:''}</div>
</article>`;
}
function mapHTML(region,mapa,o={}){
 const reg=regOf(region);if(!reg)return '';
 const pc=v=>(v*100).toFixed(2)+'%',tag=o.btn?'button':'div';
 const towns=reg.t.map(([t,x,y,mj])=>`<span class="tw ${mj?'mj':'mn'}" style="left:${pc(x)};top:${pc(y)}">${esc(t)}</span>`).join('');
 const e=mapa?.e,d=mapa?.d;
 const line=e&&d?`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="${e.x*100}" y1="${e.y*100}" x2="${d.x*100}" y2="${d.y*100}" stroke="#c23a2b" stroke-width="0.8" stroke-dasharray="2 1.5" vector-effect="non-scaling-stroke" style="stroke-width:3px"/></svg>`:'';
 const pin=(p,k,l)=>p?`<span class="pin ${k}" style="left:${pc(p.x)};top:${pc(p.y)}"><b>${l}</b><i></i></span>`:'';
 return `<${tag} ${o.btn?`type="button" data-d="${esc(o.btn)}" aria-label="Ver el mapa en grande"`:''} class="map${o.small?' sm':''}${o.pick?' pick':''}" ${o.id?`id="${o.id}"`:''} style="aspect-ratio:1/${reg.r}"><img src="mapas/${esc(reg.id)}.webp" alt="Mapa de ${esc(reg.n)}" draggable="false">${towns}<span class="rn">${esc(reg.n)}</span>${line}${pin(e,'e','Encuentro')}${pin(d,'d','Destino')}</${tag}>`;
}
function mapLine(a){
 const e=ptTxt(a,'e'),d=ptTxt(a,'d');if(!e&&!d)return '';
 return `<p class="mapt">${e?`Encuentro: <b>cerca de ${esc(e)}</b>`:''}${e&&d?' · ':''}${d?`Destino: <b>cerca de ${esc(d)}</b>`:''}</p>`;
}
function aportesHTML(a){
 if(!a.aportes.length)return '';
 const me=meId(),act=!isEnd(a);
 const grp=(k,h)=>{const l=a.aportes.filter(q=>q.k===k);if(!l.length)return '';return `<div class="apo"><h4>${h}</h4>${l.map(q=>{
  const id=k+'|'+q.n,w=lleva(a,id),yo=w.some(c=>c.id===me),cap=k==='veh'?q.c:1,ok=w.length>=cap;
  const txt=k==='veh'?`<b>${esc(q.n)} ${w.length}/${q.c}</b>${w.length?esc(w.map(c=>c.name).join(', ')):'nadie aún'}`:`<b>${esc(q.n)} ×${q.c}</b>${w.length?'lo lleva '+esc(w[0].name):'falta'}`;
  const bt=act&&(yo||!ok)?`<button type="button" class="mini${yo?' on':''}" data-ap="${esc(a.id)}" data-it="${esc(id)}">${yo?'Ya no':k==='veh'?'Llevo uno':'Lo llevo yo'}</button>`:'';
  return `<div class="arow${ok?' ok':''}"><span>${txt}</span>${bt}</div>`}).join('')}</div>`};
 return grp('veh','Vehículos')+grp('mat','Material');
}
function calendar(acts){
 const base=new Date();base.setHours(0,0,0,0);base.setDate(base.getDate()-((base.getDay()+6)%7)+7*S.semana);
 const days=[...Array(7)].map((_,i)=>new Date(addDays(+base,i)));
 const end=new Date(addDays(+base,7));
 const f=d=>d.toLocaleDateString('es-ES',{day:'numeric',month:'short'});
 const title=S.semana===0?'Esta semana':S.semana===1?'La semana que viene':S.semana===-1?'La semana pasada':`Semana del ${f(days[0])}`;
 const cols=days.map(d=>{
  const ev=acts.filter(a=>same(new Date(a.t),d)).sort((a,b)=>a.t-b.t);
  return `<div class="day${same(d,new Date())?' hoy':''}"><h4>${d.toLocaleDateString('es-ES',{weekday:'long'})}<small>${f(d)}</small></h4>${ev.length?ev.map(a=>{const ty=T[a.tipo]||{c:'#888'},fl=a.min-a.gente.length;return `<button type="button" class="ev${isEnd(a)?' fin':''}${fl>0?' falta':''}" style="--c:${ty.c}" data-d="${esc(a.id)}">${hm(a.t)} · ${a.gente.length}/${a.min}${fl>0?' <i>faltan '+fl+'</i>':''}<b>${esc(a.titulo)}</b></button>`}).join(''):'<p>Sin actividades</p>'}</div>`;
 }).join('');
 $('cal').innerHTML=`<div class="calh"><h3>${title} <small style="font-weight:500;color:var(--mute);font-size:15px">${f(days[0])} – ${f(days[6])}</small></h3><div><button type="button" class="btn" data-w="-1">Anterior</button><button type="button" class="btn" data-w="0" ${S.semana===0?'disabled':''}>Hoy</button><button type="button" class="btn" data-w="1">Siguiente</button></div></div><div class="week">${cols}</div>`;
}
function preview(){
 const a=S.acts.find(x=>x.id===S.sel)||S.acts[0];
 if(!a){$('preview').innerHTML='<div class="empty">Elige una actividad.</div>';return}
 const ty=T[a.tipo]||{n:a.tipo,c:'#888'},n=a.gente.length,f=a.min-n;
 const head=f>0?`se busca gente para <b>${esc(a.titulo)}</b>: faltan ${f} para el mínimo.`:`<b>${esc(a.titulo)}</b> ya tiene el mínimo. ¡A por ello!`;
 const men=a.avisar&&a.avisar!=='Sin mención'?`<span class="men">${esc(a.avisar)}</span> `:'';
 if(a.texto){$('preview').innerHTML=`<div class="dc"><div class="av"><img src="img/logo-s.webp" width="36" alt=""></div><div><div><b style="color:#fff">Actividades 1erBH</b> <small style="color:#949ba4">hoy a las ${hm(Date.now())}</small></div><div class="msj">${men}${esc(a.texto)}</div></div><div class="dcb"><span class="g">Apuntarme (${n}${a.max?'/'+a.max:''})</span><span>Salir</span><span>Ver en la web</span></div></div>`;return}
 $('preview').innerHTML=`<div class="dc" style="--c:${ty.c}">
 <div class="av"><img src="img/logo-s.webp" width="36" alt=""></div>
 <div><div><b style="color:#fff">Actividades 1erBH</b> <em style="font-style:normal;font-size:11px;background:#5865f2;color:#fff;border-radius:4px;padding:1px 5px">BOT</em> <small style="color:#949ba4">hoy a las ${hm(Date.now())}</small></div><div>${men}${head}</div></div>
 <div class="emb"><b class="t">${esc(a.titulo)}</b>${a.nota?`<div>${esc(a.nota)}</div>`:''}
  <div class="f"><div><b>Cuándo</b>${esc(when(a))}</div><div><b>Dónde</b>${esc(a.region)}</div><div><b>Gente</b>${n} de ${a.min} mín.${a.max?' · máx. '+a.max:''}</div><div><b>Voz</b>${esc(a.voz||'—')}</div><div><b>Tipo</b>${ty.n}</div>${dirTxt(a).map(([k,v])=>`<div><b>${k}</b>${esc(v)}</div>`).join('')}<div><b>Apuntados</b>${esc(a.gente.join(', ')||'nadie aún')}</div>${ptTxt(a,'e')?`<div><b>Punto de encuentro</b>Cerca de ${esc(ptTxt(a,'e'))}</div>`:''}${ptTxt(a,'d')?`<div><b>Destino</b>Cerca de ${esc(ptTxt(a,'d'))}</div>`:''}${a.aportes.some(q=>q.k==='veh')?`<div style="grid-column:1/-1"><b>Vehículos</b>${esc(a.aportes.filter(q=>q.k==='veh').map(q=>`${q.n} ${lleva(a,'veh|'+q.n).length}/${q.c}`).join(' · '))}</div>`:''}${a.aportes.some(q=>q.k==='mat')?`<div style="grid-column:1/-1"><b>Material</b>${esc(a.aportes.filter(q=>q.k==='mat').map(q=>{const w=lleva(a,'mat|'+q.n)[0];return `${q.n} ×${q.c}: ${w?'lo lleva '+w.name:'falta'}`}).join(' · '))}</div>`:''}${a.puestos.length?`<div style="grid-column:1/-1"><b>Puestos</b>${esc(a.puestos.map(q=>`${q.n}: ${used(a,q.n)}/${q.c}`).join(' · '))}</div>`:''}</div>
  <div class="ft">Creada por ${esc(a.por)}${a.cada?' · '+repTxt(a).toLowerCase():''}${a.r30?` · recordatorio ${txtAntes(AV.antes)} antes`:''}${a.rep?` · aviso ${txtCada(AV.cada)} si falta gente`:''}</div></div>
 <div class="dcb"><span class="g">Apuntarme</span><span>Salir</span><span>Ver en la web</span></div>
</div>`;
}
function perms(){
 const m=LIVE?!!U?.jefe:S.rol==='mando';
 $('permsub').textContent=m?'Puedes cambiar qué rangos crean cada tipo. Apuntarse puede todo el mundo.':LIVE?'Lo decide el mando del regimiento. Apuntarse puede todo el mundo.':'Lo decide el mando. Cambia a "Ver como: Mando" para editarlo. Apuntarse puede todo el mundo.';
 $('perms').innerHTML=permsHTML(m);if($('perms2'))$('perms2').innerHTML=permsHTML(m);
}
function permsHTML(m){
 return `<thead><tr><th>Tipo</th>${RO.map(r=>`<th>${esc(RN[r])}</th>`).join('')}</tr></thead><tbody>`+Object.entries(T).map(([k,v])=>`<tr><td style="--c:${v.c}"><span class="dot"></span>${v.n}</td>${RO.map(r=>`<td><input type="checkbox" aria-label="${esc(RN[r])} puede crear ${v.n}" data-p="${r}|${k}" ${can(r,k)?'checked':''} ${!m||r==='mando'?'disabled':''}></td>`).join('')}</tr>`).join('')+'</tbody>';
}

let tt;
function toast(s){const e=$('toast');e.textContent=s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3600)}

// ---------- ventanas (detalle, puestos, cancelar, cuenta) ----------
function dlg(html){DET='';$('infob').innerHTML=html;if(!$('info').open)$('info').showModal()}
function detail(a){
 DET=a.id;
 $('infob').innerHTML=`<h2>${esc(a.titulo)}</h2>${card(a,true)}<div class="fa"><button class="btn" type="button" data-close="1">Cerrar</button></div>`;
 if(!$('info').open)$('info').showModal();
}
function pickPuesto(a){
 const i=myIdx(a),cur=i>=0?a.gp[i]:null;
 const opts=a.puestos.map(q=>{const u=a.gp.filter((x,k)=>x===q.n&&k!==i).length,lleno=u>=q.c;return `<button type="button" class="btn" data-ps="${esc(q.n)}" ${lleno?'disabled':''}>${esc(q.n)}<small>${cur===q.n?'tu puesto':lleno?'cubierto':`${q.c-u} libre${q.c-u>1?'s':''}`}</small></button>`}).join('');
 dlg(`<h2>Elige puesto</h2><p>${esc(a.titulo)} · ${esc(when(a))}</p><div class="pick" data-pa="${esc(a.id)}">${opts}<button type="button" class="btn" data-ps="">Donde haga falta<small>${cur===''?'tu puesto':'sin puesto fijo'}</small></button></div><div class="fa"><button class="btn" type="button" data-close="1">Volver</button></div>`);
}
function askCancel(a){
 const n=a.gente.length;
 if(!a.serie||!S.acts.some(x=>x.serie===a.serie&&x.id!==a.id&&x.t>a.t))return dlg(`<h2>Cancelar actividad</h2><p>¿Seguro que quieres cancelar <b>${esc(a.titulo)}</b> (${esc(when(a))})? ${n?`El bot avisa en Discord ${n===1?'a la persona apuntada':`a las ${n} personas apuntadas`}. `:''}No se puede deshacer.</p><div class="fa"><button class="btn" type="button" data-close="1">Volver</button><button type="button" class="btn pri" data-xc="${esc(a.id)}|0">Sí, cancelar</button></div>`);
 dlg(`<h2>Cancelar actividad</h2><p><b>${esc(a.titulo)}</b> se repite. ¿Qué quieres cancelar?</p><div class="pick"><button type="button" class="btn" data-xc="${esc(a.id)}|0">Solo esta<small>${esc(when(a))}</small></button><button type="button" class="btn" data-xc="${esc(a.id)}|1">Esta y las siguientes<small>${S.acts.filter(x=>x.serie===a.serie&&x.t>=a.t).length} en total</small></button></div><div class="fa"><button class="btn" type="button" data-close="1">Volver</button></div>`);
}
function showAccount(){
 dlg(`<h2>${esc(U.name)}</h2><p>Rango: <b>${esc(U.title||RN[U.rank])}</b> · permisos de nivel <b>${esc(RN[U.rank]||U.rank)}</b>. Sale de tus roles en el servidor de Discord y se vuelve a comprobar cada pocos minutos.</p><div class="fa"><button class="btn" type="button" data-close="1">Cerrar</button><button class="btn pri" type="button" id="isalir">Cerrar sesión</button></div>`);
}
async function logout(){
 $('info').close();
 try{await api('/api/logout','POST',{})}catch(e){}
 logoutLocal();toast('Has cerrado la sesión.');
}
$('info').addEventListener('close',()=>{DET=''});

// ---------- acciones ----------
async function doJoin(a,on,puesto){
 if(LIVE){
  try{
   const r=(await api(`/api/actividades/${encodeURIComponent(a.id)}/apuntar`,on?'POST':'DELETE',on?{puesto}:undefined)).actividad;
   const was=mine(a);upsert(r);render();
   toast(!on?'Te has desapuntado.':was?'Puesto cambiado.':r.gente.length===r.min?`¡Mínimo alcanzado! El bot avisa en Discord: ya sois ${r.min}.`:'Apuntado. Te llegará el recordatorio por Discord.');
  }catch(err){toast(err.message);loadList().catch(()=>{})}
  return;
 }
 const i=myIdx(a);S.sel=a.id;
 if(!on){a.gente.splice(i,1);a.gp.splice(i,1);a.lleva=a.lleva.filter(c=>c.id!=='Tú');toast('Te has desapuntado.')}
 else if(i>=0){a.gp[i]=puesto||'';toast('Puesto cambiado.')}
 else{a.gente.push('Tú');a.gp.push(puesto||'');toast(a.gente.length===a.min?`¡Mínimo alcanzado! El bot avisaría: ya sois ${a.min}, podéis salir.`:'Apuntado. Te llegaría recordatorio por Discord.')}
 render();
}
async function doAporte(a,item){
 if(LIVE){
  try{upsert((await api(`/api/actividades/${encodeURIComponent(a.id)}/aporte`,'POST',{item})).actividad);render()}catch(err){toast(err.message);loadList().catch(()=>{})}
  return;
 }
 const q=a.aportes.find(x=>x.k+'|'+x.n===item);if(!q)return;
 const w=lleva(a,item),yo=w.some(c=>c.id==='Tú');
 if(yo)a.lleva=a.lleva.filter(c=>!(c.i===item&&c.id==='Tú'));
 else if(w.length<(q.k==='veh'?q.c:1))a.lleva.push({i:item,id:'Tú',name:'Tú'});
 S.sel=a.id;render();toast(yo?'Quitado.':q.k==='veh'?`Llevas un ${q.n}.`:`Llevas ${q.n}.`);
}
async function doCancel(a,serie){
 let ids=[a.id];
 if(LIVE){
  try{ids=(await api(`/api/actividades/${encodeURIComponent(a.id)}${serie?'?serie=1':''}`,'DELETE')).canceladas||ids}catch(err){toast(err.message);return}
 }else if(serie)ids=S.acts.filter(x=>x.serie===a.serie&&x.t>=a.t).map(x=>x.id);
 S.acts=S.acts.filter(x=>!ids.includes(x.id));if(ids.includes(S.sel))S.sel=S.acts[0]?.id||'';
 if($('info').open)$('info').close();
 render();
 toast(ids.length>1?`Canceladas ${ids.length} actividades.`:!a.gente.length?'Cancelada.':`Cancelada. El bot ${LIVE?'avisa':'avisaría'} ${a.gente.length===1?'a la persona apuntada':`a las ${a.gente.length} personas apuntadas`}.`);
}

// ---------- formulario ----------
const pad=n=>String(n).padStart(2,'0');
const dtl=t=>{const d=new Date(t);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`};
const FIELDS=['f-plant','f-titulo','f-tipo','f-region','f-cuando','f-dur','f-min','f-max','f-voz','f-avisar','f-ahora','f-r30','f-rep','f-nota','f-puestos','f-cada','f-veces','f-veh','f-mat','f-mapa','f-com','f-sub1','f-sub2','f-texto'];
const val=e=>e.type==='checkbox'?e.checked:e.value;
function setv(id,v){const e=$(id);if(e.type==='checkbox')e.checked=!!v;else e.value=v??''}
const pTxt=ps=>(ps||[]).map(q=>`${q.n} ${q.c}`).join('\n');
function pParse(s){const seen=new Set();return String(s||'').split('\n').map(l=>{const m=l.trim().match(/^(.+?)\s*[x×:]?\s*(\d+)?$/);return m?{n:m[1].trim().slice(0,60),c:Math.min(9999,Math.max(1,+m[2]||1))}:null}).filter(q=>q&&q.n&&!seen.has(q.n)&&seen.add(q.n)).slice(0,8)}
let EDIT='',MM='e';
const aTxt=(l,k)=>(l||[]).filter(q=>q.k===k).map(q=>`${q.n} ${q.c}`).join('\n');
const aParse=(s,k)=>pParse(s.replace(/^(.*?)\s*[x×:]?\s*(\d+)\s*$/gm,(m,n,c)=>`${n} ${Math.min(9999,+c)}`)).map(q=>({k,n:q.n.slice(0,60),c:q.c}));
function fmap(){try{return JSON.parse($('f-mapa').value)||{}}catch(e){return {}}}
function drawFormMap(){
 const m=fmap(),reg=regOf($('f-region').value);
 $('f-map').innerHTML=reg?mapHTML(reg.n,m,{pick:1,id:'fm'}):'<p class="hint">No hay mapa para esta región.</p>';
 document.querySelectorAll('[data-mm]').forEach(b=>b.dataset.mm!=='x'&&b.setAttribute('aria-pressed',b.dataset.mm===MM));
 const e=m.e&&(m.e.t||near(reg,m.e)),d=m.d&&(m.d.t||near(reg,m.d));
 $('f-maptxt').textContent=(e||d)?[e&&`Encuentro: cerca de ${e}`,d&&`Destino: cerca de ${d}`].filter(Boolean).join(' · ')+'. Pincha para moverlo.':MM==='e'?'Pincha en el mapa para marcar el punto de encuentro.':'Pincha en el mapa para marcar el destino.';
}
function warn(){
 const t=$('f-tipo').value,vp=MPUB[t];$('f-pub').textContent=!LIVE||!vp?'':vp==='todo'?'El título, el día y la hora los ve cualquiera que visite la web. No digas el lugar.':vp==='dia'?'Quien visite la web solo verá el tipo y el día.':'No sale en la parte pública de la web.';
 const old=EDIT&&S.acts.find(x=>x.id===EDIT),ok=can(S.rol,t)||(old&&old.tipo===t);
 $('fwarn').hidden=ok;$('fwarn').textContent=ok?'':`Tu rango (${RN[S.rol]}) no puede crear actividades de tipo ${T[t].n}. Elige otro tipo o pídeselo a un oficial.`;
 $('fok').disabled=!ok;$('f-cuando').disabled=$('f-ahora').checked;
 $('l-cada').hidden=!!EDIT;$('l-veces').hidden=$('f-veces').disabled=!!EDIT||!$('f-cada').value;
}
let AUTO='';
function fillActs(){$('f-plant').innerHTML=acts($('f-tipo').value).map((p,i)=>`<option value="${i}">${esc(p.titulo.replace(/^(Instrucción|Operación): /,''))}</option>`).join('')+'<option value="-1">Otra (en blanco)</option>'}
function applyPlant(i){
 const p=acts($('f-tipo').value)[i];
 if(!p){if($('f-titulo').value===AUTO){setv('f-titulo','');AUTO=''}return}
 AUTO=p.titulo;
 setv('f-titulo',p.titulo);setv('f-min',p.min);setv('f-max',p.max);setv('f-dur',p.dur);setv('f-nota',p.nota);setv('f-puestos',p.puestos);setv('f-veh',p.veh||'');setv('f-mat',p.mat||'');setv('f-cada',p.cada||'');
 if([...$('f-avisar').options].some(o=>o.value===p.avisar))setv('f-avisar',p.avisar);
}
function openForm(urgent,draft,edit){
 EDIT=edit?edit.id:(draft&&draft._edit)||'';
 const old=EDIT&&S.acts.find(x=>x.id===EDIT);if(EDIT&&!old)EDIT='';
 $('f-tipo').innerHTML=Object.entries(T).map(([k,v])=>{const ok=can(S.rol,k)||(old&&old.tipo===k);return `<option value="${k}" ${ok?'':'disabled'}>${v.n}${ok?'':' (sin permiso)'}</option>`}).join('');
 $('f-region').innerHTML=(REGS.length?REGS.map(r=>r.n):REG).map(r=>`<option>${esc(r)}</option>`).join('');MM='e';
 $('f-avisar').innerHTML=[...(MENC||MENC0),'Sin mención'].map(r=>`<option>${esc(r)}</option>`).join('');
 $('f-plant').closest('label').hidden=!!EDIT;$('l-texto').hidden=LIVE?!U?.escribir:S.rol!=='mando';
 $('gente').innerHTML=[...new Set([LIVE?U?.name:'Tú',...S.acts.flatMap(a=>[a.por,...a.gente,...a.dir])])].filter(x=>x&&x!=='—').map(n=>`<option value="${esc(n)}">`).join('');
 if(draft){setv('f-tipo',draft['f-tipo']);fillActs();FIELDS.forEach(id=>id in draft&&setv(id,draft[id]))}
 else if(old){
  $('frm').reset();
  setv('f-titulo',old.titulo);setv('f-tipo',old.tipo);setv('f-dur',old.dur);setv('f-min',old.min);setv('f-max',old.max||'');setv('f-voz',old.voz);setv('f-nota',old.nota);setv('f-puestos',pTxt(old.puestos));setv('f-veh',aTxt(old.aportes,'veh'));setv('f-mat',aTxt(old.aportes,'mat'));setv('f-mapa',JSON.stringify(old.mapa||{}));setv('f-com',old.dir[0]);setv('f-sub1',old.dir[1]);setv('f-sub2',old.dir[2]);
  if(![...$('f-region').options].some(o=>o.value===old.region))$('f-region').insertAdjacentHTML('beforeend',`<option>${esc(old.region)}</option>`);setv('f-region',old.region);
  if(![...$('f-avisar').options].some(o=>o.value===old.avisar))$('f-avisar').insertAdjacentHTML('beforeend',`<option>${esc(old.avisar)}</option>`);setv('f-avisar',old.avisar);
  setv('f-texto',old.texto||'');setv('f-cuando',dtl(old.t));setv('f-ahora',false);setv('f-r30',old.r30);setv('f-rep',old.rep);setv('f-cada','');
 }else{
  $('frm').reset();
  const first=Object.keys(T).find(k=>can(S.rol,k));
  setv('f-tipo',urgent&&can(S.rol,'construccion')?'construccion':first);fillActs();
  setv('f-plant',urgent?'-1':'0');if(!urgent)applyPlant(0);
  if(urgent){setv('f-titulo','Hacen falta manos ahora');setv('f-min',3);setv('f-dur',60);setv('f-puestos','');setv('f-cada','');setv('f-nota','Estoy con un trabajo que necesita más gente. Venid a voz y os explico.')}
  setv('f-cuando',dtl(r15(Date.now()+H)));setv('f-ahora',!!urgent);setv('f-mapa','{}');setv('f-com',LIVE?U?.name:'Tú');
 }
 $('ftit').textContent=EDIT?'Editar actividad':urgent?'Necesito manos ya':'Nueva actividad';
 $('fok').textContent=EDIT?'Guardar cambios':'Publicar';
 warn();drawFormMap();
 if($('info').open)$('info').close();
 if(!$('dlg').open)$('dlg').showModal();
 snap();
}
function snap(){S.draft=$('dlg').open?{...Object.fromEntries(FIELDS.map(id=>[id,val($(id))])),_edit:EDIT}:null;save()}

$('frm').addEventListener('input',e=>{if(e.target.id==='f-tipo'&&!EDIT){fillActs();if(!$('f-titulo').value||$('f-titulo').value===AUTO)applyPlant(0);else setv('f-plant','-1')}if(e.target.id==='f-plant')applyPlant(+e.target.value);if(e.target.id==='f-region'){setv('f-mapa','{}');drawFormMap()}warn();snap()});
// ---------- lista de vehículos y objetos ----------
const OBJ=window.OBJETOS||{veh:[],mat:[]},MAXL=8;
const nrm=s=>String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9ñ. ]/g,'');
let CK='veh',CPARA='';
function catSel(){return new Map(pParse(CPARA?$(CPARA).value:'').map(q=>[q.n,q.c]))}
function catDraw(){
 const q=nrm($('cat-q').value).split(' ').filter(Boolean),col=$('cat-c').checked,sel=catSel(),abre=$('cat-l').dataset.k===CK?new Set([...$('cat-l').querySelectorAll('details[open]')].map(d=>d.dataset.g)):new Set();
 $('cat-k').querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.ck===CK)});$('cat-k').hidden=!!CPARA;
 $('cat-t').textContent=!CPARA?'Vehículos y objetos':CK==='veh'?'Elegir vehículos':'Elegir material';
 let tot=0;
 const h=(OBJ[CK]||[]).map(g=>{
  const l=g.l.filter(o=>(col||o.b!=='C')&&q.every(w=>nrm([o.n,o.en||'',g.g,o.d||''].join(' ')).includes(w)));if(!l.length)return '';tot+=l.length;
  const n=l.filter(o=>sel.has(o.n)).length;
  return `<details data-g="${esc(g.g)}"${q.length||abre.has(g.g)?' open':''}><summary>${esc(g.g)} <small>${l.length}${n?` · ${n} ${n===1?'elegido':'elegidos'}`:''}</small></summary>${l.map(o=>`<div class="orow"><span>${esc(o.n)}${o.b==='C'?' <em>colonial</em>':''}<small>${[o.en,o.d,o.c&&`caja de ${o.c}`].filter(Boolean).map(esc).join(' · ')}</small></span>${CPARA?`<span class="qty" data-n="${esc(o.n)}" data-s="${CK==='mat'&&o.c||1}"><button type="button" data-q="-1" aria-label="Quitar ${esc(o.n)}">−</button><input type="number" min="0" max="9999" value="${sel.get(o.n)||0}" aria-label="Cantidad de ${esc(o.n)}"><button type="button" data-q="1" aria-label="Añadir ${esc(o.n)}">+</button></span>`:''}</div>`).join('')}</details>`}).join('');
 $('cat-l').dataset.k=CK;$('cat-l').innerHTML=h||'<p class="hint">No hay nada con ese nombre.</p>';
 catMsg(CPARA?`${sel.size} de ${MAXL} elegidos.${CK==='mat'?' El botón + suma una caja.':''}`:`${tot} en la lista. Actualización ${OBJ.v||''} de Foxhole.`);
}
const catMsg=s=>{$('cat-m').textContent=s};
function catOpen(k,para){CK=k;CPARA=para||'';$('cat-q').value='';$('cat-l').dataset.k='';$('cat').showModal();catDraw();$('cat-l').scrollTop=0}
function catSet(box,c){
 const sel=catSel(),n=box.dataset.n;c=Math.min(9999,Math.max(0,Math.floor(c)||0));
 if(c&&!sel.has(n)&&sel.size>=MAXL){box.querySelector('input').value=0;catMsg(`Ya hay ${MAXL} elegidos, que es el máximo. Quita alguno para añadir otro.`);return}
 if(c)sel.set(n,c);else sel.delete(n);
 box.querySelector('input').value=c;setv(CPARA,[...sel].map(([a,b])=>`${a} ${b}`).join('\n'));snap();
 catMsg(`${sel.size} de ${MAXL} elegidos.`);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lista]');if(b)catOpen(b.dataset.lista,b.dataset.para)});
$('cat').addEventListener('click',e=>{
 const k=e.target.closest('[data-ck]');if(k){CK=k.dataset.ck;catDraw();return}
 const b=e.target.closest('[data-q]');if(b){const x=b.parentNode;catSet(x,+x.querySelector('input').value+b.dataset.q*x.dataset.s)}
});
$('cat-l').addEventListener('change',e=>{const x=e.target.closest('.qty');if(x)catSet(x,+e.target.value)});
$('cat-q').addEventListener('input',catDraw);$('cat-c').addEventListener('change',catDraw);
$('cat-ok').addEventListener('click',()=>$('cat').close());

$('f-map').addEventListener('click',e=>{
 const box=e.target.closest('#fm');if(!box)return;const reg=regOf($('f-region').value);if(!reg)return;
 const r=box.getBoundingClientRect(),p={x:+((e.clientX-r.left)/r.width).toFixed(4),y:+((e.clientY-r.top)/r.height).toFixed(4)};
 p.t=near(reg,p);const m=fmap();m[MM]=p;setv('f-mapa',JSON.stringify(m));
 if(MM==='e'&&!m.d&&['logistica','partisanos'].includes($('f-tipo').value))MM='d';
 drawFormMap();snap();
});
$('f-mapbox').addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(!b)return;if(b.dataset.mm==='x'){setv('f-mapa','{}');MM='e'}else MM=b.dataset.mm;drawFormMap();snap()});
$('frm').addEventListener('change',()=>{warn();snap()});
$('fcancel').addEventListener('click',()=>{$('dlg').close()});
$('dlg').addEventListener('close',()=>{S.draft=null;EDIT='';save()});
$('frm').addEventListener('submit',async e=>{
 e.preventDefault();
 const tipo=$('f-tipo').value,old=EDIT&&S.acts.find(x=>x.id===EDIT);
 if(!can(S.rol,tipo)&&!(old&&old.tipo===tipo))return;
 const titulo=$('f-titulo').value.trim();if(!titulo){$('f-titulo').focus();return}
 const ahora=$('f-ahora').checked,ct=$('f-cuando').value;
 const t=ahora||!ct?Date.now():+new Date(ct);
 const min=Math.max(1,+$('f-min').value||1),mx=+$('f-max').value||0;
 const a={tipo,titulo,t,dur:+$('f-dur').value,region:$('f-region').value,min,max:mx&&mx>=min?mx:0,voz:$('f-voz').value.trim(),avisar:$('f-avisar').value,r30:$('f-r30').checked,rep:$('f-rep').checked,nota:$('f-nota').value.trim(),texto:$('f-texto').value.trim(),puestos:pParse($('f-puestos').value).map(q=>({n:q.n.slice(0,24),c:Math.min(30,q.c)})),mapa:fmap(),dir:['f-com','f-sub1','f-sub2'].map(i=>$(i).value.trim()),aportes:[...aParse($('f-veh').value,'veh'),...aParse($('f-mat').value,'mat')]};
 const cada=old?'':$('f-cada').value,veces=cada?Math.min(12,Math.max(2,+$('f-veces').value||4)):1;
 const ts=[...Array(veces)].map((_,i)=>addDays(t,i*(cada==='dia'?1:7)));
 let made=[];
 $('fok').disabled=true;
 try{
  if(LIVE){
   if(old)made=[(await api(`/api/actividades/${encodeURIComponent(old.id)}`,'PUT',a)).actividad];
   else made=(await api('/api/actividades','POST',{...a,cada,ts})).actividades;
  }else if(old){
   const names=a.puestos.map(q=>q.n);
   const its=a.aportes.map(q=>q.k+'|'+q.n);made=[{...old,...a,gp:old.gp.map(x=>names.includes(x)?x:''),lleva:old.lleva.filter(c=>its.includes(c.i))}];
  }else{
   const serie=veces>1?'u'+Date.now():'';
   made=ts.map((x,i)=>({...a,t:x,id:'u'+Date.now()+'-'+i,por:'Tú',rango:S.rol,rtitulo:'',gente:['Tú'],gp:[''],lleva:[],serie,cada:serie?cada:''}));
  }
 }catch(err){toast(err.message);$('fok').disabled=false;return}
 $('fok').disabled=false;
 made.forEach(upsert);S.sel=made[0].id;
 if(!F[S.filtro][1](made[0]))S.filtro='todas';S.tipo='';
 $('dlg').close();render();
 toast(old?'Cambios guardados.':made.length>1?`Publicadas ${made.length} actividades (${cada==='dia'?'cada día':'cada semana'}).`:LIVE?'Publicada. El bot la anuncia en Discord.':`Publicada. El bot avisaría a ${a.avisar==='Sin mención'?'el canal':a.avisar} en Discord.`);
});

// ---------- eventos ----------
$('rol').addEventListener('change',async e=>{
 if(!LIVE){S.rol=e.target.value;render();return}
 verComo(e.target.value);MSG=AJ=REC=EST=SUG=PED=null;$('men').innerHTML=$('aju').innerHTML='';
 await loadLive();scrollTo(0,0);
 toast(!VC?'Vuelves a tu rango.':VC==='visita'?'Así la ve quien no ha entrado.':VC==='admin'?'Tienes todos los permisos. Lo que hagas es real y sale a tu nombre.':`Ves la web como ${RN[VC]}. Lo que hagas es real y sale a tu nombre.`);
});
$('nueva').addEventListener('click',()=>openForm(false));
$('manos').addEventListener('click',()=>openForm(true));
$('reset').addEventListener('click',()=>{S=fresh();render();loadExtra();toast('Datos de ejemplo restaurados.')});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,input[data-p]');if(!b)return;
 const d=b.dataset,find=id=>S.acts.find(x=>x.id===id);
 if(b.id==='login'||b.id==='login2'){BH.entra('/actividades');return}
 if(b.id==='yo'){showAccount();return}
 if(b.id==='isalir'){logout();return}
 if(d.close){$('info').close();return}
 if(d.vista){if(d.vista!==S.vista){AJ=null;if(!$('m-txt')?.value)MSG=null}S.vista=d.vista;render();loadExtra()}
 else if(d.dias!==undefined){DIAS=+d.dias;EST=null;render();loadExtra()}
 else if(d.rx)delRec(b)
 else if(d.mx)msgDel(b)
 else if(d.pd)await pedDo(b);
 else if(d.rq||d.pq||d.mq||d.ma||d.pr)ajuDo(b)
 else if(d.sf!==undefined||d.sv||d.se||d.sx||d.sg)await sugDo(b);
 else if(d.w!==undefined){S.semana=d.w==='0'?0:S.semana+(+d.w);render()}
 else if(d.f){S.filtro=d.f;render()}
 else if('t' in d){S.tipo=d.t;render()}
 else if(d.d){const a=find(d.d);if(a){S.sel=a.id;detail(a);preview()}}
 else if(d.p){
  const[r,k]=d.p.split('|'),l=S.perm[r]=S.perm[r]||[];b.checked?l.includes(k)||l.push(k):l.splice(l.indexOf(k),1);render();
  if(LIVE){try{S.perm=(await api('/api/permisos','PUT',{perms:S.perm})).perms;toast('Permisos guardados.')}catch(err){toast(err.message);loadLive()}render()}
 }
 else if(d.j){
  const a=find(d.j);if(!a)return;S.sel=a.id;
  if(mine(a)){b.disabled=true;await doJoin(a,false);return}
  if(a.puestos.length){pickPuesto(a);return}
  b.disabled=true;await doJoin(a,true,'');
 }
 else if(d.pk){const a=find(d.pk);if(a)pickPuesto(a)}
 else if(d.ap){const a=find(d.ap);if(a){b.disabled=true;await doAporte(a,d.it)}}
 else if(d.ps!==undefined){const a=find(b.closest('[data-pa]')?.dataset.pa);$('info').close();if(a)await doJoin(a,true,d.ps)}
 else if(d.v){S.sel=d.v;render();if(innerWidth<980)$('preview').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 else if(d.e){const a=find(d.e);if(a)openForm(false,null,a)}
 else if(d.x){const a=find(d.x);if(a)askCancel(a)}
 else if(d.xc){const[id,s]=d.xc.split('|'),a=find(id);if(a)await doCancel(a,s==='1')}
});
addEventListener('claude:export',e=>e.detail.setRows('#lista',S.acts.map(a=>({Actividad:a.titulo,Tipo:(T[a.tipo]||{}).n,'Cuándo':when(a),'Región':a.region,'Mínimo':a.min,'Máximo':a.max||'',Puestos:a.puestos.map(q=>`${q.n} ${used(a,q.n)}/${q.c}`).join(', '),Encuentro:ptTxt(a,'e'),Destino:ptTxt(a,'d'),'Vehículos':a.aportes.filter(q=>q.k==='veh').map(q=>`${q.n} ${lleva(a,'veh|'+q.n).length}/${q.c}`).join(', '),Material:a.aportes.filter(q=>q.k==='mat').map(q=>`${q.n} ×${q.c}${lleva(a,'mat|'+q.n).length?' (cubierto)':''}`).join(', '),Apuntados:a.gente.map((p,i)=>a.gp[i]?`${p} (${a.gp[i]})`:p).join(', '),Estado:status(a)[0],Repite:repTxt(a),Creada_por:a.por,Comandante:a.dir[0]||'',Subcomandantes:subs(a).join(', '),Nota:a.nota}))));

async function start(d){
 load(d);
 render();if(BH.aviso)toast(BH.aviso);
 if(!LIVE)loadExtra();
 try{REGS=await (await fetch('mapas/regiones.json')).json();render()}catch(e){}
 const dr=S.draft;
 if(LIVE)loadLive().then(()=>{if(dr&&U)openForm(false,dr)});
 else if(dr)openForm(false,dr);
 setInterval(()=>{if(LIVE&&U&&!document.hidden&&!$('dlg').open&&!$('info').open)loadList().catch(()=>{});else render()},LIVE?30e3:60e3);
}
window.claude?.hot?.snapshot(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
