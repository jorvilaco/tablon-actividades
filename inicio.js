{
// Portada y El batallón
const {esc,api}=BH,$=i=>document.getElementById(i),pon=(i,h)=>{const e=$(i);if(e)e.innerHTML=h},txt=(i,t)=>{const e=$(i);if(e)e.textContent=t};
const nada=t=>`<div class="nada"><p>${t}</p></div>`;
let YO=null;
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
