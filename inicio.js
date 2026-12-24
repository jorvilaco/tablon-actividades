{
// Portada, El batallón y Æsir
const {esc,api}=BH,$=i=>document.getElementById(i),pon=(i,h)=>{const e=$(i);if(e)e.innerHTML=h},txt=(i,t)=>{const e=$(i);if(e)e.textContent=t};
const nada=t=>`<div class="nada"><p>${t}</p></div>`;
let YO=null;
// Nombre completo y emblema (servidor/imagen de Discord) de los regimientos de Æsir
const REG={
 '1erbh':['Primer Batallón Hispanohablante','/img/logo.webp'],
 '27th':['The 27th Corps','800914438239682601/07fa1ecdc07fdfc57603756f7bc2a9b8'],
 '3rd':['Третья Имперская Дивизия, en ruso','353223743612649472/e2aa0a028aa6285c8e4452577b5b77b3'],
 '102vk':['102nd Vanirs Krigsmen','1189548024989499432/752c904dac212f8e75b57a621062f9cb'],
 'asean':['ASEAN Mechanized Guards Regiment, del sudeste asiático','819516282884849674/556b99f2dfec3361e6b89cf1672685f4'],
 'blue rose':['','540227541080866857/10b2e7e0562fe08bc3833f6a2c0aa2eb'],
 'bteam':['The B-Team','934606541225590824/2a0a6dd6b06b52d89dfb37b4abc1cdbd'],
 'dig':['Dignity of War','90078410642034688/a_2d992b2125fa32d4140de8589174d949'],
 'fcf':['Force de Combat Francophone, en francés','1125790880922607616/51bc0a86f276f647918dcf7f35c2c0ba'],
 'fears':['Frontline Expeditionary Assault Ranger Squadron','726065124800069732/337ee5c829e1a11bd18c83574660f949'],
 'legio':['Legio X Equestris, en francés','825969495490560020/b23b5cff63fe171db0c6a2a44a272738']};
function aesir(t){
 if(!$('ae-reg'))return;
 const l=BH.regimientos(t),dc=l.find(r=>BH.esAesir(r[0]))?.[1];
 if(dc)$('ae-dc').href=dc;$('ae-dc').hidden=!dc;
 pon('ae-reg',l.filter(r=>!BH.esAesir(r[0])).map(([n,u])=>{const [d,i]=REG[n.toLowerCase()]||['',''];
  return `<li><span class="em"><i>${esc(n.length>6?n.split(/\s+/).map(x=>x[0]).join(''):n)}</i>${i?`<img src="${i[0]==='/'?i:`https://cdn.discordapp.com/icons/${i}.webp?size=256`}" width="112" height="112" alt="" loading="lazy">`:''}</span><div><h3>${esc(n)}</h3>${d?`<p>${esc(d)}</p>`:''}${u?`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener" aria-label="Discord de ${esc(n)}">Discord</a>`:'<p class="pen">Enlace pendiente</p>'}</div></li>`}).join(''));
 $('ae-reg').querySelectorAll('img').forEach(i=>i.onerror=()=>i.remove());
}
if(BH.aviso){$('toast').textContent=BH.aviso;$('toast').classList.add('on');setTimeout(()=>$('toast').classList.remove('on'),6000)}
if(!BH.sesion())BH.cuenta(null);

function textos(port){
 const p=BH.portada(port),inv=BH.invita(p),gen=BH.generaciones(p.oficiales),n=gen.filter(g=>!BH.esGral(g[0])).length;
 txt('p-lema',p.lema);txt('p-hacemos',p.hacemos);
 txt('p-quienes',$('p-lema')?p.quienes.split('\n').filter(l=>l.trim())[0]:p.quienes);
 pon('p-oficiales',BH.honor(p.oficiales));
 if($('honor'))$('honor').hidden=!gen.length;
 if($('p-gen')){$('p-gen').hidden=!gen.length;if(n>1)$('p-gen').textContent=`${n} generaciones de oficiales`}
 pon('p-unirse',p.unirse.split('\n').filter(x=>x.trim()).map(x=>`<li><span>${inv?esc(x.trim()).replace(/(nuestro )?Discord/,`<a href="${esc(inv)}" target="_blank" rel="noopener">$&</a>`):esc(x.trim())}</span></li>`).join(''));
 aesir(p.aesir);
 const dc=$('p-dc');if(dc&&inv){dc.href=inv;dc.hidden=false}
}
function miembro(u){
 YO=u;BH.cuenta(u);if(!u)return;
 pon('p-btn','<a class="btn pri" href="/actividades">Ir a las actividades</a><a class="btn cla" href="/propaganda">Propaganda</a>');
 const b=$('p-une');if(b){b.href='/actividades';b.textContent='Apúntate a una actividad'}
}
function agenda(l){
 pon('p-agenda',l.length?BH.agenda(l.slice(0,5)):nada(YO?'No hay nada convocado. Crea tú la primera actividad.':'Ahora mismo no hay nada convocado. Vuelve en unos días.'));
}
function video(l){
 const p=l.find(x=>x.video)||l[0];
 if(!p){pon('p-video',nada('Todavía no hay nada publicado.'));return}
 const v=p.video,yt=v&&(v.k==='youtube'||v.k==='short');
 pon('p-video',`<a class="vd" href="/propaganda?v=${esc(p.id)}">${v?`<span class="im">${yt?`<img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="">`:''}<i></i></span>`:''}<h3>${esc(p.titulo)}</h3><p>${new Date(p.t).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})} · ${esc(p.por)}</p></a><a class="mas" href="/propaganda">Ver toda la propaganda</a>`);
}
textos({});
if($('p-video'))api('/api/propaganda').then(r=>video(r.publicaciones)).catch(()=>pon('p-video',nada('No se ha podido cargar. Recarga en un minuto.')));
(async()=>{
 const pub=api('/api/publico').catch(()=>null);
 if(BH.sesion())try{miembro((await api('/api/me')).user)}catch(e){miembro(null)}
 const r=await pub;if(r)textos(r.portada);
 if(!$('p-agenda'))return;
 try{
  if(YO){const now=Date.now();agenda((await api('/api/actividades')).actividades.filter(a=>a.t+a.dur*6e4>now).sort((a,b)=>a.t-b.t).map(a=>({tipo:a.tipo,titulo:a.titulo,t:a.t,region:a.region,n:a.gente.length,min:a.min})))}
  else if(r)agenda(r.actividades);
  else throw 0;
 }catch(e){pon('p-agenda',nada('No se han podido cargar. Recarga en un minuto.'))}
})();
}
