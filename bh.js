// Lo que comparten todas las páginas: sesión, textos de la portada, cuadro de honor, agenda pública y botón de la cuenta.
window.BH=(()=>{
const API=String((window.TABLON_CONFIG||{}).api||'').replace(/\/+$/,''),TK='tablon-session';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st=(s,k,v)=>{try{return v===undefined?s.getItem(k)||'':v===null?s.removeItem(k):s.setItem(k,v)}catch(e){return ''}};
const T={logistica:{n:'Logística',c:'#c48a1d'},recursos:{n:'Recursos y farmeo',c:'#6b8a2e'},construccion:{n:'Construcción',c:'#9a6b3f'},partisanos:{n:'Partisanos',c:'#7a64a0'},instruccion:{n:'Instrucción',c:'#2f7d9e'},operacion:{n:'Operación',c:'#c0402f'}};

// ---------- sesión ----------
// Discord devuelve siempre a la portada; de ahí se va a la página desde la que se quiso entrar.
const LERR={cancelado:'Has cancelado el inicio de sesión.',caducado:'El inicio de sesión ha caducado. Prueba otra vez.',noguild:'Tu cuenta de Discord no está en el servidor del regimiento.',nomiembro:'La parte de miembros es solo para el 1erBH, y tu cuenta de Discord no tiene ningún rango del batallón. Si acabas de entrar, pide a un oficial el rol de Recluta.',discord:'Discord no ha respondido bien. Prueba otra vez.'};
let aviso='';
{
 const h=new URLSearchParams(location.hash.slice(1)),se=h.get('session'),le=h.get('login_error');
 let va='';
 if(se||le){
  if(se)st(localStorage,TK,se);
  history.replaceState(null,'',location.pathname+location.search);
  let v=st(sessionStorage,'tablon-volver');st(sessionStorage,'tablon-volver',null);
  if(v==='1')v='/propaganda';else if(v.startsWith('?v='))v='/propaganda'+v;   // valores que guardaba la versión anterior
  if(!/^\/(actividades|batallon|aesir|propaganda(\?v=[a-f0-9]+)?)?$/.test(v))v='';
  va=v||(se?'/actividades':'');
  if(le)st(sessionStorage,'tablon-aviso',LERR[le]||'No se ha podido entrar con Discord.');
 }
 if(va&&va!==location.pathname+location.search)location.replace(va);
 else{aviso=st(sessionStorage,'tablon-aviso');st(sessionStorage,'tablon-aviso',null)}
}
function entra(volver){st(sessionStorage,'tablon-volver',volver||'');st(sessionStorage,'tablon-ver',null);location.href=API+'/login'}
async function api(path){
 const tk=st(localStorage,TK),vc=st(sessionStorage,'tablon-ver'),s=tk&&vc!=='visita';
 const r=await fetch(API+path,{headers:s?{authorization:'Bearer '+tk,...(vc?{'x-ver-como':vc}:{})}:{}});
 const j=await r.json().catch(()=>({}));
 if(r.status===401&&s)st(localStorage,TK,null);
 if(!r.ok)throw new Error(j.error||'Error '+r.status);
 return j;
}
const sesion=()=>!!st(localStorage,TK)&&st(sessionStorage,'tablon-ver')!=='visita';
const cara=u=>`${/^https:\/\/cdn\.discordapp\.com\//.test(u.avatar||'')?`<img src="${esc(u.avatar)}" alt="">`:`<i>${esc(((u.name||'').replace(/^\s*\[[^\]]*\]\s*/,'')||'?')[0].toUpperCase())}</i>`}<span><b>${esc(u.name)}</b>${u.title?`<small>${esc(u.title)}</small>`:''}</span>`;
// En las páginas sin tablón, la cuenta lleva a las actividades
function cuenta(u){
 const c=document.getElementById('cuenta');
 c.innerHTML=u?`<a class="who" href="/actividades" aria-label="Ir a las actividades como ${esc(u.name)}">${cara(u)}</a>`:'<button type="button" class="btn-discord" data-entrar>Entrar con Discord</button>';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-entrar]');if(b)entra(b.dataset.entrar||(location.pathname==='/'?'':location.pathname))});

// ---------- textos de la portada (se cambian en Ajustes) ----------
// Una generación por línea: «Nombre: persona, persona». La línea «Mariscal: …» (o «Mariscales», «General»…) sale destacada y sin número
const DEF={
 lema:'Regimiento de habla hispana de Foxhole',
 quienes:'Somos un regimiento de habla hispana de Foxhole, la guerra persistente en la que miles de jugadores luchan, construyen y abastecen el mismo frente. Combatimos con los Warden.\nAquí hay sitio para quien quiere primera línea y para quien prefiere conducir un camión, levantar una base o llevar una fábrica.',
 hacemos:'De todo lo que hace falta para ganar una guerra. Te apuntas a lo que te apetezca.',
 unirse:'Entra en nuestro Discord.\nPreséntate y pide el alta como recluta.\nApúntate a una instrucción o a una actividad y ven a voz.',
 oficiales:'Mariscales: Jp, AguMan, Loga\nPrimera Generación: Loga, Loboro, bilblack, Escorpion, darender, Jp\nSegunda Generación: Sota, WarWizard\nTercera Generación: Chipa, Guazo, Alfa, Aba, Slip, Chiunder, Cindor\nCuarta Generación: Zolvin, Ocho, Pinga, RottenUncle\nQuinta Generación: Makinius, Pepo, Galaxy, Otton, Blackrazor, Kemolo, AguMan, Trom\nSexta Generación: Deccoco, Eduardo, Aguilar, Homelo, Etrius, Derpy\nSéptima Generación: Mexican, Jhonspace, Deicida, Nova\nOctava Generación: Overstein, 123, Edwin\nNovena Generación: Tatopank, Fran, Sanchez, Alex\nDécima Generación: Emilio, Miguii, Coletas\nUndécima Generación: Neyru, JAntonio\nDuodécima Generación: Kaosvec, Javoncio\nDecimotercera Generación: Gatero06, Medicodelapala, Quetatrox, Dimka\nDecimocuarta Generación: Cancervero\nDecimoquinta Generación: Salva',
 // Un regimiento por línea: «Nombre: invitación». La línea «Æsir: …» es el Discord de la coalición; sin enlace, sale como pendiente
 aesir:'Æsir: https://discord.gg/2Zt54E6Ugz\n1erBH: https://discord.gg/PR6sQFshT6\n27th: https://discord.gg/4UKqqzkJHJ\n3rd: https://discord.gg/3rd-foxhole\n102VK: https://discord.gg/e7rST6Y2Cp\nASEAN: https://discord.gg/nuAKvw8wAW\nBlue Rose: https://discord.gg/NvRQefgpVT\nBTeam: https://discord.gg/4YpEZTa4U6\nDIG: https://discord.gg/joindig\nFCF: https://discord.gg/uT6xHMNW7y\nFEARS: https://discord.gg/fears\nLegio: https://discord.gg/Z3Q4eVcvrC',
 discord:'https://discord.com/servers/primer-batallon-hispanohablante-721822132060946484'};   // página pública del servidor; en Ajustes se puede poner una invitación
const portada=p=>Object.fromEntries(Object.entries(DEF).map(([k,v])=>[k,k==='oficiales'?p?.[k]??v:p&&p[k]||v]));
const enlace=u=>/^https:\/\/(discord\.gg|discord\.com\/(invite|servers))\/[\w-]+$/.test(u||'')?u:'',invita=p=>enlace(p.discord);
const regimientos=t=>t.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.indexOf(':');return i<0?[l,'']:[l.slice(0,i).trim(),enlace(l.slice(i+1).trim())]}).filter(r=>r[0]);
const esAesir=n=>/^(æ|ae)sir$/i.test(n);

const romano=n=>[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((r,[v,l])=>{while(n>=v){r+=l;n-=v}return r},'');
function escudo(n){
 const r=n?romano(n):'',p=k=>[[100,4],[178,38],[171,150],[100,212],[29,150],[22,38]].map(([x,y])=>`${(100+(x-100)*k).toFixed(1)},${(106+(y-106)*k).toFixed(1)}`).join(' ');
 return `<svg viewBox="18 0 164 216" aria-hidden="true"><polygon points="${p(1)}" fill="#0b1420"/><polygon points="${p(.94)}" fill="#f0b04d"/><polygon points="${p(.82)}" fill="#0b1420"/><polygon points="${p(.78)}" fill="#2f4d63"/>${r?'':`<polygon points="${[...Array(10)].map((_,i)=>{const a=(i*36-90)*Math.PI/180,q=i%2?19:48;return (100+q*Math.cos(a)).toFixed(1)+','+(106+q*Math.sin(a)).toFixed(1)}).join(' ')}" fill="#f0b04d"/>`}<text x="100" y="${r.length>4?123:127}" text-anchor="middle" font-family="Saira Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="${r.length>4?50:r.length>3?52:62}" fill="#f1efe8">${r}</text></svg>`;
}
const generaciones=t=>t.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.indexOf(':');return [i<0?'':l.slice(0,i).trim(),l.slice(i+1).split(',').map(x=>x.trim()).filter(Boolean)]}).filter(g=>g[1].length);
const esGral=t=>/^(general(es)?|mariscal(es)?)$/i.test(t);
function honor(t){
 let num=0;
 return generaciones(t).map(([t,n])=>{const g=esGral(t),m=t.match(/^(.*?)\s*\((.+)\)$/);return `<li${g?' class="gral"':''}>${escudo(g?0:++num)}<div>${t?`<h3>${esc(m?m[1]:t)}${m?`<em>${esc(m[2])}</em>`:''}</h3>`:''}<p>${n.map(x=>`<span>${esc(x)}</span>`).join('')}</p></div></li>`}).join('');
}

// ---------- agenda ----------
// Visitante: el servidor solo manda título (sin lugares), día y hora, o solo tipo y día. Miembro: además la región.
function agenda(l){
 const now=Date.now(),hoy=new Date().toDateString(),man=new Date(new Date().setDate(new Date().getDate()+1)).toDateString();
 return `<ul class="ag">${l.map(a=>{
  const ty=T[a.tipo]||{n:a.tipo,c:'#888'},d=a.dia?new Date(a.dia+'T12:00'):new Date(a.t),on=a.t&&a.t<=now,f=a.min-a.n,ds=d.toDateString();
  const dia=ds===hoy?'Hoy':ds===man?'Mañana':d.toLocaleDateString('es-ES',{weekday:'long'}).replace(/^./,c=>c.toUpperCase());
  const que=a.dia?'La hora y los detalles son solo para miembros':[on?'<span class="on">En marcha</span>':`<b>${d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</b>`,a.titulo?ty.n:'',a.region?esc(a.region):'',f>0?`${a.n}\u00a0${a.n===1?'apuntado':'apuntados'}, ${f===1?'falta':'faltan'}\u00a0${f}`:`${a.n}\u00a0${a.n===1?'apuntado':'apuntados'}`].filter(Boolean).join(' · ');
  return `<li style="--c:${ty.c}"><span class="fe"><b>${d.getDate()}</b>${d.toLocaleDateString('es-ES',{month:'short'}).replace('.','')}</span><div><h3>${esc(a.titulo||ty.n)}</h3><p>${dia} · ${que}</p></div>${T[a.tipo]?`<img src="/img/${a.tipo}.webp" alt="">`:''}</li>`}).join('')}</ul>`;
}
return {API,T,esc,api,sesion,entra,cara,cuenta,aviso,DEF,portada,invita,regimientos,esAesir,honor,generaciones,esGral,agenda};
})();
