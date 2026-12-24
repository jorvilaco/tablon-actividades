// Tablón de actividades: API, login con Discord, bot y recordatorios.
// Corre en Cloudflare Workers con una base de datos D1 (binding DB).

import REGIONES from '../../mapas/regiones.json';

const TIPOS = {
  logistica: ['Logística', 0xc48a1d],
  recursos: ['Recursos y farmeo', 0x6b8a2e],
  construccion: ['Construcción', 0x9a6b3f],
  partisanos: ['Partisanos', 0x7a64a0],
  instruccion: ['Instrucción', 0x2f7d9e],
  operacion: ['Operación', 0xc0402f],
};
const RANKS = ['recluta', 'soldado', 'oficial', 'mando'];
const DURS = [30, 60, 90, 120, 180];
const API = 'https://discord.com/api/v10';
const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;

export default {
  async fetch(req, env, ctx) {
    try {
      return await route(req, await withConfig(env), ctx);
    } catch (e) {
      if (e instanceof Http) return json(env, { error: e.message }, e.status);
      console.error(e && e.stack || e);
      return json(env, { error: 'Error interno del servidor' }, 500);
    }
  },
  async scheduled(_ev, env, ctx) {
    ctx.waitUntil(withConfig(env).then(tick));
  },
};

class Http extends Error {
  constructor(status, msg) { super(msg); this.status = status; }
}
const fail = (s, m) => { throw new Http(s, m); };

// ---------- utilidades ----------
function cors(env) {
  return {
    'Access-Control-Allow-Origin': new URL(env.FRONTEND_URL).origin,
    'Access-Control-Allow-Headers': 'authorization, content-type, x-ver-como',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}
function json(env, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...cors(env) },
  });
}
const rand = (n = 24) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const parse = (s, d) => { try { return JSON.parse(s || ''); } catch { return d; } };

// ---------- ajustes ----------
const PUBLICO = { logistica: 'todo', recursos: 'todo', construccion: 'todo', partisanos: 'dia', instruccion: 'todo', operacion: 'dia' };
// Valores de partida: wrangler.toml. Lo que guarden los altos cargos en la web (tabla ajustes) manda sobre ellos.
async function withConfig(env) {
  const { results } = await env.DB.prepare('SELECT k, v FROM ajustes').all();
  const a = Object.fromEntries(results.map(r => [r.k, parse(r.v, null)]));
  const cfg = {
    rangos: a.rangos?.roles || parse(env.RANGOS, {}),
    // 'no' = quien no tiene ningún rol de rango no es del batallón y no entra
    defecto: a.rangos?.defecto || env.RANGO_POR_DEFECTO || 'no',
    nombres: { recluta: 'Recluta', soldado: 'Tropa', oficial: 'Oficiales', mando: 'Mando', ...parse(env.NOMBRES_RANGO, {}), ...a.rangos?.nombres },
    niveles: { editar: 'oficial', mensajes: 'mando', propaganda: 'oficial', pedidos: 'oficial', ...a.niveles },
    // Roles de Discord que ven los pedidos (el mando los ve siempre)
    verPedidos: a.pedidos?.roles || ['Warden Temporal', 'Warden Temporal *'],
    canales: a.canales || {},
    menciones: a.menciones || Object.entries(parse(env.MENCIONES, {})).map(([n, r]) => ({ n, r })),
    avisos: { antes: 30, cada: 1, ...a.avisos },
    portada: a.portada || {},
    // Qué ve de cada tipo quien no ha entrado: 'todo' (título, día y hora), 'dia' (tipo y día) o 'no'
    publico: { ...PUBLICO, ...a.publico },
    // En pruebas todo sale por CHANNEL_ID y no se menciona a ningún rol. Solo lo cambia quien lleva la web.
    pruebas: a.pruebas !== false,
  };
  return Object.assign(Object.create(env), { cfg });
}
const nivel = (user, min) => RANKS.indexOf(user.rank) >= RANKS.indexOf(min);
const esJefe = user => user.rank === 'mando' || !!user.admin;
const puedeEditar = (env, user) => nivel(user, env.cfg.niveles.editar);
const puedeEscribir = (env, user) => esJefe(user) || nivel(user, env.cfg.niveles.mensajes);
const puedePublicar = (env, user) => esJefe(user) || nivel(user, env.cfg.niveles.propaganda);
const puedePedir = (env, user) => esJefe(user) || nivel(user, env.cfg.niveles.pedidos);
const NO_MIEMBRO = 'Esto es solo para miembros del 1erBH: tu cuenta de Discord no tiene ningún rango del batallón. Si acabas de entrar, pide a un oficial el rol de Recluta.';
const esMiembro = user => RANKS.includes(user.rank);
async function vePedidos(env, user) {
  if (esJefe(user)) return true;
  const mios = parse(user.roles, []);
  if (!mios.length || !env.cfg.verPedidos.length) return false;
  // Si no se puede leer la lista de roles, no se enseñan
  return ((await roleList(env)) || []).some(r => mios.includes(r.id) && env.cfg.verPedidos.some(n => isRole(r, n)));
}
const canalDe = (env, tipo) => env.cfg.pruebas ? env.CHANNEL_ID : env.cfg.canales[tipo] || env.cfg.canales.general || env.CHANNEL_ID;
const txtAntes = m => m === 60 ? '1 h' : m + ' min';
const txtCada = h => h === 1 ? 'cada hora' : `cada ${h} horas`;
const str = (v, max) => String(v ?? '').trim().slice(0, max);

// Los roles se pueden poner por ID, por nombre o con un asterisco al final ("Oficial de *");
// la lista y el orden se leen del servidor con el bot. Los separadores (»»--- Oficial ---««) no cuentan.
const norm = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
let roleCache = { t: 0, list: null };
async function roleList(env) {
  if (roleCache.list && Date.now() - roleCache.t < 10 * MIN) return roleCache.list;
  const list = await discord(env, 'GET', `/guilds/${env.GUILD_ID}/roles`);
  if (!list) return roleCache.list;
  roleCache = {
    t: Date.now(),
    list: list.filter(r => !r.managed && !r.name.startsWith('»')).sort((a, b) => b.position - a.position)
      .map(r => ({ id: r.id, name: r.name.trim(), k: norm(r.name), men: !!r.mentionable })).filter(r => r.id !== env.GUILD_ID),
  };
  return roleCache.list;
}
const isRole = (r, n) => /^\d{15,}$/.test(String(n)) ? r.id === String(n)
  : String(n).trim().endsWith('*') ? r.k.startsWith(norm(n) + ' ') : r.k === norm(n);
async function mentionId(env, avisar) {
  const v = env.cfg.pruebas ? '' : env.cfg.menciones.find(x => x.n === avisar)?.r;
  if (!v) return '';
  if (/^\d{15,}$/.test(v)) return v;
  return ((await roleList(env)) || []).find(r => isRole(r, v))?.id || '';
}
// Canales de texto que ve el bot, y si puede escribir en ellos. null = Discord no contesta.
async function channelList(env) {
  const [chs, roles, me] = await Promise.all([
    discord(env, 'GET', `/guilds/${env.GUILD_ID}/channels`),
    discord(env, 'GET', `/guilds/${env.GUILD_ID}/roles`),
    discord(env, 'GET', `/guilds/${env.GUILD_ID}/members/${env.DISCORD_CLIENT_ID}`),
  ]);
  if (!chs || !roles || !me) return null;
  const VER = 1024n, ESCRIBIR = 1024n | 2048n | 16384n;
  const base = roles.filter(r => r.id === env.GUILD_ID || me.roles.includes(r.id)).reduce((p, r) => p | BigInt(r.permissions), 0n);
  const bits = c => {
    if (base & 8n) return ESCRIBIR;
    const ow = c.permission_overwrites || [];
    return [o => o.id === env.GUILD_ID, o => me.roles.includes(o.id), o => o.id === env.DISCORD_CLIENT_ID].reduce((p, f) => {
      const l = ow.filter(f);
      return (p & ~l.reduce((x, o) => x | BigInt(o.deny), 0n)) | l.reduce((x, o) => x | BigInt(o.allow), 0n);
    }, base);
  };
  const cat = Object.fromEntries(chs.filter(c => c.type === 4).map(c => [c.id, c]));
  const orden = c => [cat[c.parent_id]?.position ?? -1, c.position];
  return chs.filter(c => (c.type === 0 || c.type === 5) && bits(c) & VER)
    .sort((a, b) => orden(a)[0] - orden(b)[0] || orden(a)[1] - orden(b)[1])
    .map(c => ({ id: c.id, name: c.name, cat: cat[c.parent_id]?.name || '', ok: (bits(c) & ESCRIBIR) === ESCRIBIR }));
}
function rolLevel(env, r) {
  return RANKS.findLastIndex(k => (env.cfg.rangos[k] || []).some(n => isRole(r, n)));
}
// Devuelve el nivel de permisos (el más alto que den sus roles) y, como título, su rol de rango más alto en Discord.
// null = no se ha podido leer la lista de roles.
async function rankFromRoles(env, roles) {
  const list = await roleList(env);
  if (!list) return null;
  const mine = list.filter(r => roles.includes(r.id));
  let lvl = -1, title = '';
  for (const r of mine) {
    const i = rolLevel(env, r);
    if (i < 0) continue;
    if (!title) title = r.name;
    lvl = Math.max(lvl, i);
  }
  return { rank: RANKS[lvl] || sinRango(env), title };
}
const sinRango = env => env.cfg.defecto === 'no' ? 'fuera' : env.cfg.defecto;
function memberName(m) {
  return m.nick || m.user.global_name || m.user.username;
}
function memberAvatar(env, m) {
  if (m.avatar) return `https://cdn.discordapp.com/guilds/${env.GUILD_ID}/users/${m.user.id}/avatars/${m.avatar}.png?size=64`;
  if (m.user.avatar) return `https://cdn.discordapp.com/avatars/${m.user.id}/${m.user.avatar}.png?size=64`;
  return '';
}
async function saveMember(env, m) {
  let rk = await rankFromRoles(env, m.roles || []);
  // Si Discord no contesta, se queda con el rango que ya tenía
  if (!rk) rk = await env.DB.prepare('SELECT rank, title FROM users WHERE id=?1').bind(m.user.id).first() || { rank: sinRango(env), title: '' };
  const u = { id: m.user.id, name: memberName(m), avatar: memberAvatar(env, m), rank: rk.rank, title: rk.title, roles: JSON.stringify(m.roles || []) };
  await env.DB.prepare(
    'INSERT INTO users (id,name,avatar,rank,checked,title,roles) VALUES (?1,?2,?3,?4,?5,?6,?7) ON CONFLICT(id) DO UPDATE SET name=?2, avatar=?3, rank=?4, checked=?5, title=?6, roles=?7'
  ).bind(u.id, u.name, u.avatar, u.rank, Date.now(), u.title, u.roles).run();
  return u;
}

// ---------- Discord (bot) ----------
async function discord(env, method, path, body) {
  if (!env.DISCORD_BOT_TOKEN) return null;
  for (let i = 0; i < 2; i++) {
    const r = await fetch((env.DISCORD_API || API) + path, {
      method,
      headers: { Authorization: 'Bot ' + env.DISCORD_BOT_TOKEN, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (r.status === 429) {
      const w = parse(await r.text(), {}).retry_after || 1;
      await new Promise(res => setTimeout(res, Math.min(5, w) * 1000));
      continue;
    }
    if (!r.ok) { console.error('Discord', method, path, r.status, await r.text()); return null; }
    return r.status === 204 ? {} : r.json();
  }
  return null;
}
// Discord corta en 1024: los que no caben se cuentan, para no dejar un nombre a medias
function lista(l) {
  let i = 0, s = '';
  while (i < l.length && s.length + l[i].length < 1000) s += (i ? ', ' : '') + l[i++];
  return s + (i < l.length ? ` y ${l.length - i} más` : '');
}
function mentionOf(a) {
  return a._men ? `<@&${a._men}>` : '';
}
function messageFor(env, a, { ping = false } = {}) {
  const [tn, color] = TIPOS[a.tipo] || ['Actividad', 0x888888];
  const n = a.ids.length, falta = a.min - n, now = Date.now();
  const ended = a.cancelled || now > a.t + a.dur * MIN;
  const sec = Math.floor(a.t / 1000);
  const men = mentionOf(a);
  let head;
  if (a.cancelled) head = `~~${a.titulo}~~ se ha cancelado.`;
  else if (ended) head = `**${a.titulo}** ha terminado.`;
  else if (falta > 0) head = `Se busca gente para **${a.titulo}**: faltan ${falta} para el mínimo.`;
  else head = `**${a.titulo}** ya tiene el mínimo de gente.`;
  const botones = [{
    type: 1,
    components: [
      ...(ended ? [] : [
        { type: 2, style: 3, label: a.texto ? `Apuntarme (${n}${a.max ? '/' + a.max : ''})` : 'Apuntarme', custom_id: 'join:' + a.id },
        { type: 2, style: 2, label: 'Salir', custom_id: 'leave:' + a.id },
      ]),
      { type: 2, style: 5, label: 'Ver en la web', url: env.FRONTEND_URL + 'actividades' },
    ],
  }];
  const quien = ping && men ? { roles: [a._men] } : { parse: [] };
  // Con texto propio no hay ficha: solo lo que se ha escrito y los botones
  if (a.texto) {
    const fin = a.cancelled ? '\n\n**Cancelada.**' : ended ? '\n\n*Ya ha terminado.*' : '';
    return { content: (men && !ended ? men + ' ' : '') + a.texto + fin, allowed_mentions: quien, embeds: [], components: botones };
  }
  return {
    content: (men && !ended ? men + ' ' : '') + head,
    allowed_mentions: quien,
    embeds: [{
      title: a.titulo,
      url: env.FRONTEND_URL + 'actividades',
      description: a.nota || undefined,
      color,
      thumbnail: { url: env.FRONTEND_URL + 'img/logo-discord.png' },
      fields: [
        { name: 'Cuándo', value: `<t:${sec}:F> (<t:${sec}:R>)`, inline: true },
        { name: 'Dónde', value: a.region || '—', inline: true },
        { name: 'Gente', value: `${n} de ${a.min} mín.${a.max ? ` · máx. ${a.max}` : ''}`, inline: true },
        { name: 'Voz', value: a.voz || '—', inline: true },
        { name: 'Tipo', value: tn, inline: true },
        ...(a.dir[0] ? [{ name: 'Comandante', value: a.dir[0], inline: true }] : []),
        ...(a.dir[1] || a.dir[2] ? [{ name: a.dir[1] && a.dir[2] ? 'Subcomandantes' : 'Subcomandante', value: a.dir.slice(1).filter(Boolean).join(', '), inline: true }] : []),
        ...(a.mapa.e ? [{ name: 'Punto de encuentro', value: `${a.mapa.e.t ? 'Cerca de ' + a.mapa.e.t : 'Marcado en el mapa'} (${a.region || '—'})`, inline: true }] : []),
        ...(a.mapa.d ? [{ name: 'Destino', value: a.mapa.d.t ? 'Cerca de ' + a.mapa.d.t : 'Marcado en el mapa', inline: true }] : []),
        ...(a.aportes.some(q => q.k === 'veh') ? [{ name: 'Vehículos', value: a.aportes.filter(q => q.k === 'veh').map(q => { const w = a.lleva.filter(c => c.i === 'veh|' + q.n); return `${q.n} ${w.length}/${q.c}${w.length ? ' (' + w.map(c => c.name).join(', ') + ')' : ''}`; }).join('\n').slice(0, 1000) }] : []),
        ...(a.aportes.some(q => q.k === 'mat') ? [{ name: 'Material', value: a.aportes.filter(q => q.k === 'mat').map(q => { const w = a.lleva.find(c => c.i === 'mat|' + q.n); return `${q.n} ×${q.c}: ${w ? 'lo lleva ' + w.name : 'falta'}`; }).join('\n').slice(0, 1000) }] : []),
        ...(a.puestos.length ? [{ name: 'Puestos', value: a.puestos.map(q => `${q.n}: ${a.gp.filter(x => x === q.n).length}/${q.c}`).join(' · ').slice(0, 1000) }] : []),
        { name: 'Apuntados', value: n ? lista(a.ids.map((id, i) => `<@${id}>${a.gp[i] ? ` (${a.gp[i]})` : ''}`)) : 'nadie aún' },
      ],
      footer: { text: `Creada por ${a.por}${a.cada ? (a.cada === 'dia' ? ' · se repite cada día' : ' · se repite cada semana') : ''}${a.r30 ? ` · recordatorio ${txtAntes(env.cfg.avisos.antes)} antes` : ''}${a.rep ? ` · aviso ${txtCada(env.cfg.avisos.cada)} si falta gente` : ''}` },
    }],
    components: botones,
  };
}
async function announce(env, a) {
  const canal = canalDe(env, a.tipo);
  if (!canal) return;
  const m = await discord(env, 'POST', `/channels/${canal}/messages`, messageFor(env, a, { ping: true }));
  if (m && m.id) await env.DB.prepare('UPDATE activities SET msg_id=?1, canal=?3 WHERE id=?2').bind(m.id, a.id, canal).run();
}
async function refreshMessage(env, a) {
  const canal = a.canal || env.CHANNEL_ID;
  if (!canal || !a.msg_id) return;
  const { allowed_mentions, ...m } = messageFor(env, a);
  await discord(env, 'PATCH', `/channels/${canal}/messages/${a.msg_id}`, { ...m, allowed_mentions: { parse: [] } });
}
async function reply(env, a, content, allowed) {
  // Los recordatorios van al canal del aviso; en pruebas, siempre al de pruebas
  const canal = env.cfg.pruebas ? env.CHANNEL_ID : a.canal || canalDe(env, a.tipo);
  if (!canal) return;
  await discord(env, 'POST', `/channels/${canal}/messages`, {
    content,
    allowed_mentions: allowed || { parse: [] },
    ...(a.msg_id ? { message_reference: { message_id: a.msg_id, fail_if_not_exists: false } } : {}),
  });
}

// ---------- datos ----------
async function getActivities(env, where, binds) {
  const { results: acts } = await env.DB.prepare(
    `SELECT a.*, u.name AS por, u.rank AS rango, u.title AS rtitle FROM activities a LEFT JOIN users u ON u.id=a.creator_id WHERE ${where} ORDER BY a.t`
  ).bind(...binds).all();
  if (!acts.length) return [];
  const ids = JSON.stringify(acts.map(a => a.id));     // en un solo valor: D1 admite 100 por consulta
  const { results: ss } = await env.DB.prepare(
    `SELECT s.activity_id, s.puesto, u.id, u.name FROM signups s JOIN users u ON u.id=s.user_id WHERE s.activity_id IN (SELECT value FROM json_each(?1)) ORDER BY s.created`
  ).bind(ids).all();
  const { results: cl } = await env.DB.prepare(
    `SELECT c.activity_id, c.item, u.id, u.name FROM claims c JOIN users u ON u.id=c.user_id WHERE c.activity_id IN (SELECT value FROM json_each(?1)) ORDER BY c.created`
  ).bind(ids).all();
  const avis = {};
  for (const a of acts) if (!(a.avisar in avis)) avis[a.avisar] = await mentionId(env, a.avisar);
  return acts.map(a => {
    const mine = ss.filter(s => s.activity_id === a.id);
    return {
      id: a.id, tipo: a.tipo, titulo: a.titulo, t: a.t, dur: a.dur, region: a.region, min: a.min, max: a.max,
      voz: a.voz, avisar: a.avisar, nota: a.nota, r30: !!a.r30, rep: !!a.rep, cancelled: !!a.cancelled,
      por: a.por || '—', porId: a.creator_id, rango: a.rango || '', rtitulo: a.rtitle || '',
      gente: mine.map(s => s.name), ids: mine.map(s => s.id), gp: mine.map(s => s.puesto || ''),
      puestos: parse(a.puestos, []), serie: a.serie || '', cada: a.cada || '',
      mapa: parse(a.mapa, {}), aportes: parse(a.aportes, []), dir: parse(a.dir, []),
      lleva: cl.filter(c => c.activity_id === a.id).map(c => ({ i: c.item, id: c.id, name: c.name })),
      texto: a.texto || '', canal: a.canal || '',
      _men: avis[a.avisar], msg_id: a.msg_id, min_sent: a.min_sent, r30_sent: a.r30_sent, last_rep: a.last_rep, closed: a.closed,
    };
  });
}
async function getActivity(env, id) {
  return (await getActivities(env, 'a.id=?1', [id]))[0] || null;
}
const pub = a => { const { _men, canal, msg_id, min_sent, r30_sent, last_rep, closed, ...p } = a; return p; };

// Lee y valida los campos de una actividad (crear o editar)
async function fields(env, user, body, old) {
  const tipo = String(body.tipo || '');
  if (!TIPOS[tipo]) fail(400, 'Tipo de actividad no válido.');
  if ((!old || old.tipo !== tipo) && !(await canCreate(env, user.rank, tipo))) fail(403, `Tu rango no puede crear actividades de tipo ${TIPOS[tipo][0]}.`);
  const titulo = str(body.titulo, 70);
  if (!titulo) fail(400, 'Falta el título.');
  const now = Date.now();
  const t = Number(body.t) || now;
  if (t !== old?.t && t < now - 5 * MIN) fail(400, 'La hora ya ha pasado.');
  if (t > now + 120 * DAY) fail(400, 'Como mucho con cuatro meses de antelación.');
  const min = Math.min(60, Math.max(1, Math.floor(Number(body.min) || 1)));
  let max = Math.min(99, Math.max(0, Math.floor(Number(body.max) || 0)));
  if (max && max < min) max = 0;
  const seen = new Set();
  const puestos = (Array.isArray(body.puestos) ? body.puestos : []).map(q => ({ n: str(q && q.n, 24), c: Math.min(30, Math.max(1, Math.floor(Number(q && q.c) || 1))) }))
    .filter(q => q.n && !seen.has(q.n) && seen.add(q.n)).slice(0, 8);
  const pt = v => v && Number.isFinite(+v.x) && Number.isFinite(+v.y)
    ? { x: Math.min(1, Math.max(0, +v.x)), y: Math.min(1, Math.max(0, +v.y)), t: str(v.t, 40) } : null;
  const mapa = {};
  if (body.mapa) { const e = pt(body.mapa.e), d = pt(body.mapa.d); if (e) mapa.e = e; if (d) mapa.d = d; }
  const seen2 = new Set();
  const aportes = (Array.isArray(body.aportes) ? body.aportes : []).map(q => ({
    k: q && q.k === 'veh' ? 'veh' : 'mat', n: str(q && q.n, 60), c: Math.min(9999, Math.max(1, Math.floor(Number(q && q.c) || 1))),
  })).filter(q => q.n && !seen2.has(q.k + '|' + q.n) && seen2.add(q.k + '|' + q.n)).slice(0, 16);
  // Quién dirige: el primero es el comandante y los otros dos, subcomandantes ('' = sin asignar)
  const dir = [0, 1, 2].map(i => str(Array.isArray(body.dir) ? body.dir[i] : '', 40));
  return {
    mapa, aportes, dir,
    tipo, titulo, t, dur: DURS.includes(Number(body.dur)) ? Number(body.dur) : 60, min, max,
    region: str(body.region, 40), voz: str(body.voz, 30), avisar: str(body.avisar, 30), nota: str(body.nota, 300),
    r30: body.r30 ? 1 : 0, rep: body.rep ? 1 : 0, puestos,
    texto: puedeEscribir(env, user) ? str(body.texto, 1800) : old?.texto || '',
  };
}
async function canCreate(env, rank, tipo) {
  if (rank === 'mando') return true;
  return !!(await env.DB.prepare('SELECT 1 FROM perms WHERE rank=?1 AND tipo=?2').bind(rank, tipo).first());
}
async function permsTable(env) {
  const { results } = await env.DB.prepare('SELECT rank, tipo FROM perms').all();
  const p = Object.fromEntries(RANKS.map(r => [r, []]));
  for (const r of results) p[r.rank]?.push(r.tipo);
  p.mando = Object.keys(TIPOS);
  return p;
}

const ESTADOS = ['nueva', 'estudio', 'marcha', 'hecha', 'descartada'];
async function sugerencias(env, user) {
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.t, s.titulo, s.texto, s.estado, s.respuesta, s.user_id AS porId, u.name AS por,
       (SELECT COUNT(*) FROM votos v WHERE v.sugerencia_id=s.id) AS votos,
       EXISTS(SELECT 1 FROM votos v WHERE v.sugerencia_id=s.id AND v.user_id=?1) AS mio
     FROM sugerencias s JOIN users u ON u.id=s.user_id ORDER BY s.t DESC LIMIT 200`
  ).bind(user.id).all();
  return { sugerencias: results };
}
// Recolección (solo lo que se deja en la facility; lo de la refinería va en la web de Aela): totales de los últimos 30 días y lo último apuntado
async function recoleccion(env, user) {
  const desde = Date.now() - 30 * DAY, ve = await vePedidos(env, user);
  // Lo aportado a un pedido solo lo ve quien ve los pedidos (y cada uno, lo suyo)
  const [tot, ult] = await env.DB.batch([
    env.DB.prepare("SELECT material, SUM(cantidad) AS n FROM recoleccion WHERE t>?1 AND (?2 OR pedido='' OR user_id=?3) GROUP BY material").bind(desde, ve ? 1 : 0, user.id),
    env.DB.prepare(`SELECT r.id, r.t, r.material, r.cantidad, r.destino, r.region, r.nota, r.pedido<>'' AS ped, r.user_id AS porId, u.name AS por
      FROM recoleccion r JOIN users u ON u.id=r.user_id WHERE r.t>?1 AND (?2 OR r.pedido='' OR r.user_id=?3) ORDER BY r.t DESC LIMIT 50`).bind(desde, ve ? 1 : 0, user.id),
  ]);
  const abiertos = ve ? (await env.DB.prepare('SELECT id, material, para FROM pedidos WHERE cerrado=0 ORDER BY t').all()).results : [];
  return { totales: tot.results, ultimas: ult.results, pedidos: abiertos };
}
const PEDIDOS = ['dia', 'puntual', 'rares'];
// Medianoche de hoy en España (también los días que cambia la hora)
function medianoche(now = Date.now()) {
  const h = t => { const [a, b, c] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(t).split(':').map(Number); return ((a * 60 + b) * 60 + c) * 1000; };
  const t = now - h(now) - now % 1000, d = h(t);
  return d > DAY / 2 ? t + DAY - d : t - d;
}
async function pedidos(env, user) {
  const { results: l } = await env.DB.prepare('SELECT p.*, u.name AS por FROM pedidos p JOIN users u ON u.id=p.user_id WHERE p.cerrado=0 ORDER BY p.t').all();
  const { results: ap } = await env.DB.prepare(
    `SELECT r.pedido, r.user_id AS id, u.name, SUM(r.cantidad) AS n FROM recoleccion r JOIN pedidos p ON p.id=r.pedido JOIN users u ON u.id=r.user_id
     WHERE p.cerrado=0 AND (p.tipo<>'dia' OR r.t>=?1) GROUP BY r.pedido, r.user_id ORDER BY n DESC, u.name`
  ).bind(medianoche()).all();
  return {
    pedidos: l.map(p => {
      const g = ap.filter(x => x.pedido === p.id);
      return { id: p.id, tipo: p.tipo, material: p.material, cantidad: p.cantidad, para: p.para, por: p.por, t: p.t, lleva: g.reduce((n, x) => n + x.n, 0), gente: g.map(({ id, name, n }) => ({ id, name, n })) };
    }),
    pedir: puedePedir(env, user),
  };
}
function pedido(b) {
  const material = str(b.material, 60), cantidad = Math.floor(Number(b.cantidad) || 0);
  if (!PEDIDOS.includes(b.tipo)) fail(400, 'Tipo de pedido no válido.');
  if (!material) fail(400, 'Falta el material.');
  if (cantidad < 1 || cantidad > 100000000) fail(400, 'La cantidad tiene que estar entre 1 y 100.000.000.');
  return { tipo: b.tipo, material, cantidad, para: str(b.para, 80) };
}
// Solo cuentan las actividades que ya han empezado y no se han cancelado (así una serie futura no infla los números)
async function estadisticas(env, dias) {
  const now = Date.now(), desde = dias ? now - dias * DAY : 0;
  const top = (sql) => env.DB.prepare(sql + ' GROUP BY u.id ORDER BY n DESC, u.name LIMIT 10').bind(desde, now);
  const [crean, participan, recogen] = await env.DB.batch([
    top('SELECT u.id, u.name, COUNT(*) AS n FROM activities a JOIN users u ON u.id=a.creator_id WHERE a.cancelled=0 AND a.t>?1 AND a.t<=?2'),
    top('SELECT u.id, u.name, COUNT(*) AS n FROM signups s JOIN activities a ON a.id=s.activity_id JOIN users u ON u.id=s.user_id WHERE a.cancelled=0 AND a.t>?1 AND a.t<=?2'),
    top('SELECT u.id, u.name, SUM(r.cantidad) AS n FROM recoleccion r JOIN users u ON u.id=r.user_id WHERE r.t>?1 AND r.t<=?2'),
  ]);
  return { crean: crean.results, participan: participan.results, recogen: recogen.results };
}

// Apuntar o quitar a alguien. Devuelve la actividad actualizada.
async function join(env, ctx, id, user, on, puesto = null) {
  const a = await getActivity(env, id);
  if (!a || a.cancelled) fail(404, 'Esa actividad ya no existe.');
  if (Date.now() > a.t + a.dur * MIN) fail(409, 'Esa actividad ya ha terminado.');
  if (on) {
    // puesto null = no tocar el que ya tenga; '' = donde haga falta
    if (puesto != null) puesto = String(puesto);
    if (puesto) {
      const q = a.puestos.find(x => x.n === puesto);
      if (!q) fail(400, 'Ese puesto no existe.');
      const ocupados = a.gp.filter((x, i) => x === puesto && a.ids[i] !== user.id).length;
      if (ocupados >= q.c) fail(409, `El puesto ${puesto} ya está cubierto.`);
    }
    const i = a.ids.indexOf(user.id);
    if (i >= 0) {
      if (puesto == null || a.gp[i] === puesto) return a;
      await env.DB.prepare('UPDATE signups SET puesto=?3 WHERE activity_id=?1 AND user_id=?2').bind(id, user.id, puesto).run();
      return await getActivity(env, id);
    }
    if (a.max && a.ids.length >= a.max) fail(409, 'Ya está completa.');
    await env.DB.prepare('INSERT OR IGNORE INTO signups (activity_id,user_id,created,puesto) VALUES (?1,?2,?3,?4)').bind(id, user.id, Date.now(), puesto || '').run();
  } else {
    // Quien se va suelta también lo que iba a llevar, si no parecería cubierto
    await env.DB.batch(['signups', 'claims'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE activity_id=?1 AND user_id=?2`).bind(id, user.id)));
  }
  const b = await getActivity(env, id);
  if (on && !b.min_sent && b.ids.length >= b.min) {
    await env.DB.prepare('UPDATE activities SET min_sent=1 WHERE id=?1').bind(id).run();
    ctx.waitUntil(reply(env, b, `¡Ya sois ${b.ids.length} para **${b.titulo}**! Mínimo alcanzado. ${b.ids.map(i => `<@${i}>`).join(' ')}`, { users: b.ids.slice(0, 100) }));
  }
  return b;
}

// ---------- sesión ----------
// «Ver como»: quien lleva la web (admin en la base de datos) la usa de normal con su rango y nada más.
// Si lo elige en la web, prueba con los permisos de otro nivel o con todos ('admin'). No cambia su rango guardado.
async function auth(req, env) {
  const u = await sesion(req, env);
  const como = req.headers.get('x-ver-como');
  if (!u.admin) {
    if (!esMiembro(u)) fail(403, NO_MIEMBRO);
    return { ...u, admin: 0, lleva: false };
  }
  if (como === 'admin') return { ...u, rank: 'mando', title: 'Administrador', lleva: true };
  return { ...u, admin: 0, lleva: true, ...(RANKS.includes(como) ? { rank: como, title: '' } : {}) };
}
async function sesion(req, env) {
  const h = req.headers.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) fail(401, 'Tienes que entrar con Discord.');
  const u = await env.DB.prepare(
    'SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=?1 AND s.expires>?2'
  ).bind(token, Date.now()).first();
  if (!u) fail(401, 'La sesión ha caducado. Vuelve a entrar con Discord.');
  // Cada 15 min se vuelve a leer el rango desde Discord (si el bot ya está en el servidor).
  if (env.DISCORD_BOT_TOKEN && Date.now() - u.checked > 15 * MIN) {
    const r = await fetch(`${env.DISCORD_API || API}/guilds/${env.GUILD_ID}/members/${u.id}`, { headers: { Authorization: 'Bot ' + env.DISCORD_BOT_TOKEN } });
    if (r.status === 404) {
      await env.DB.prepare('DELETE FROM sessions WHERE user_id=?1').bind(u.id).run();
      fail(403, 'Ya no estás en el servidor del regimiento.');
    }
    if (r.ok) return { ...(await saveMember(env, await r.json())), admin: u.admin, token };
  }
  return { ...u, token };
}
async function newSession(env, userId) {
  const token = rand(32);
  await env.DB.prepare('INSERT INTO sessions (token,user_id,expires) VALUES (?1,?2,?3)').bind(token, userId, Date.now() + 30 * DAY).run();
  return token;
}
const back = (env, frag) => Response.redirect(env.FRONTEND_URL + '#' + frag, 302);

// ---------- rutas ----------
async function route(req, env, ctx) {
  const url = new URL(req.url);
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const m = req.method;
  if (m === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });

  if (p === '/') return new Response('Tablón de actividades: API en marcha.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });

  // Login con Discord (flujo con código: el secreto nunca sale del servidor)
  if (p === '/login' && m === 'GET') {
    const state = rand(16);
    await env.DB.prepare('INSERT INTO oauth_states (state,expires) VALUES (?1,?2)').bind(state, Date.now() + 10 * MIN).run();
    const q = new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID, response_type: 'code', scope: 'identify guilds.members.read',
      redirect_uri: url.origin + '/callback', state, prompt: 'none',
    });
    return Response.redirect('https://discord.com/oauth2/authorize?' + q, 302);
  }
  if (p === '/callback' && m === 'GET') {
    if (url.searchParams.get('error')) return back(env, 'login_error=cancelado');
    const state = url.searchParams.get('state') || '';
    const ok = await env.DB.prepare('DELETE FROM oauth_states WHERE state=?1 AND expires>?2 RETURNING state').bind(state, Date.now()).first();
    if (!ok) return back(env, 'login_error=caducado');
    const tr = await fetch(API + '/oauth2/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code', code: url.searchParams.get('code') || '',
        redirect_uri: url.origin + '/callback', client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET,
      }),
    });
    if (!tr.ok) { console.error('token', tr.status, await tr.text()); return back(env, 'login_error=discord'); }
    const { access_token } = await tr.json();
    const mr = await fetch(`${API}/users/@me/guilds/${env.GUILD_ID}/member`, { headers: { Authorization: 'Bearer ' + access_token } });
    if (mr.status === 404) return back(env, 'login_error=noguild');
    if (!mr.ok) { console.error('member', mr.status, await mr.text()); return back(env, 'login_error=discord'); }
    if (!(await roleList(env))) return back(env, 'login_error=discord');
    const u = await saveMember(env, await mr.json());
    if (!esMiembro(u)) return back(env, 'login_error=nomiembro');
    return back(env, 'session=' + await newSession(env, u.id));
  }
  // Solo para pruebas en local: entra sin Discord (DEV_LOGIN=1 en .dev.vars, nunca en producción)
  if (p === '/dev-login' && env.DEV_LOGIN === '1') {
    const id = url.searchParams.get('id') || '1';
    const rank = [...RANKS, 'fuera'].includes(url.searchParams.get('rank')) ? url.searchParams.get('rank') : 'recluta';
    await env.DB.prepare('INSERT INTO users (id,name,avatar,rank,checked,roles) VALUES (?1,?2,\'\',?3,?4,?5) ON CONFLICT(id) DO UPDATE SET name=?2, rank=?3, checked=?4, roles=?5')
      .bind(id, url.searchParams.get('name') || 'Prueba', rank, Date.now(), JSON.stringify((url.searchParams.get('roles') || '').split(',').filter(Boolean))).run();
    return back(env, 'session=' + await newSession(env, id));
  }

  if (p === '/interactions' && m === 'POST') return interactions(req, env, ctx);

  // Lo único que se puede leer sin entrar: los textos de la portada
  if (p === '/api/portada' && m === 'GET') return json(env, { portada: env.cfg.portada });

  // Portada y agenda para quien no es miembro. Nunca salen lugares, nombres, notas ni material.
  if (p === '/api/publico' && m === 'GET') return json(env, { portada: env.cfg.portada, actividades: await agenda(env) });

  // La propaganda la lee cualquiera; si hay sesión, se dice además qué puede tocar
  if (p === '/api/propaganda' && m === 'GET') {
    const u = req.headers.get('authorization') ? await auth(req, env).catch(e => { if (e instanceof Http) return null; throw e; }) : null;
    return json(env, await propaganda(env, u));
  }
  let mm;
  if ((mm = p.match(/^\/api\/propaganda\/([a-f0-9]+)\/comentarios$/)) && m === 'GET') {
    const u = req.headers.get('authorization') ? await auth(req, env).catch(e => { if (e instanceof Http) return null; throw e; }) : null;
    return json(env, await comentarios(env, u, mm[1]));
  }

  if (!p.startsWith('/api/')) return json(env, { error: 'No encontrado' }, 404);
  const user = await auth(req, env);
  const body = m === 'POST' || m === 'PUT' ? await req.json().catch(() => ({})) : {};

  if (p === '/api/me' && m === 'GET') {
    const ve = await vePedidos(env, user);
    return json(env, {
      user: { id: user.id, name: user.name, avatar: user.avatar, rank: user.rank, title: user.title || '', admin: !!user.admin, lleva: user.lleva,
        jefe: esJefe(user), editar: puedeEditar(env, user), escribir: puedeEscribir(env, user), pedidos: ve, pedir: ve && puedePedir(env, user) },
      perms: await permsTable(env),
      nombres: env.cfg.nombres,
      publico: env.cfg.publico,
      menciones: env.cfg.menciones.map(x => x.n),
      avisos: env.cfg.avisos,
      discord: !!(env.DISCORD_BOT_TOKEN && env.CHANNEL_ID),
    });
  }
  if (p === '/api/logout' && m === 'POST') {
    await env.DB.prepare('DELETE FROM sessions WHERE token=?1').bind(user.token).run();
    return json(env, { ok: true });
  }
  if (p === '/api/actividades' && m === 'GET') {
    const list = await getActivities(env, 'a.cancelled=0 AND a.t + a.dur*60000 > ?1', [Date.now() - DAY]);
    return json(env, { actividades: list.map(pub) });
  }
  if (p === '/api/actividades' && m === 'POST') {
    const f = await fields(env, user, body);
    const now = Date.now();
    // Repetición: la web manda las fechas ya calculadas en hora local (ts)
    const cada = ['dia', 'semana'].includes(body.cada) ? body.cada : '';
    let ts = cada && Array.isArray(body.ts) ? body.ts.map(Number).filter(x => x >= now - 5 * MIN && x <= now + 120 * DAY).slice(0, 12) : [];
    if (!ts.length) ts = [f.t];
    const serie = ts.length > 1 ? rand(6) : '';
    const ids = ts.map(() => rand(6));
    await env.DB.batch(ts.flatMap((t, i) => [
      env.DB.prepare(
        `INSERT INTO activities (id,tipo,titulo,t,dur,region,min,max,voz,avisar,nota,r30,rep,creator_id,created,last_rep,min_sent,puestos,serie,cada,mapa,aportes,dir,texto)
         VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?15,?16,?17,?18,?19,?20,?21,?22,?23)`
      ).bind(ids[i], f.tipo, f.titulo, t, f.dur, f.region, f.min, f.max, f.voz, f.avisar, f.nota, f.r30, f.rep, user.id, now,
        f.min <= 1 ? 1 : 0, JSON.stringify(f.puestos), serie, serie ? cada : '', JSON.stringify(f.mapa), JSON.stringify(f.aportes), JSON.stringify(f.dir), f.texto),
      env.DB.prepare('INSERT INTO signups (activity_id,user_id,created) VALUES (?1,?2,?3)').bind(ids[i], user.id, now),
    ]));
    const list = await getActivities(env, `a.id IN (${ids.map(() => '?').join(',')})`, ids);
    // Las de una serie se anuncian en Discord cuando faltan menos de 2 días (lo hace el cron)
    for (const a of list) if (!serie || a.t - now < 2 * DAY) ctx.waitUntil(announce(env, a));
    return json(env, { actividades: list.map(pub) }, 201);
  }
  if ((mm = p.match(/^\/api\/actividades\/([a-f0-9]+)$/)) && m === 'PUT') {
    const a = await getActivity(env, mm[1]);
    if (!a || a.cancelled) fail(404, 'Esa actividad ya no existe.');
    if (a.porId !== user.id && !puedeEditar(env, user)) fail(403, 'Tu rango no puede editar las actividades de otros.');
    const f = await fields(env, user, body, a);
    const names = f.puestos.map(q => q.n);
    await env.DB.batch([
      env.DB.prepare(
        `UPDATE activities SET tipo=?2,titulo=?3,t=?4,dur=?5,region=?6,min=?7,max=?8,voz=?9,avisar=?10,nota=?11,r30=?12,rep=?13,puestos=?14,mapa=?15,aportes=?16,dir=?17,texto=?18,
         r30_sent=CASE WHEN t=?4 THEN r30_sent ELSE 0 END, closed=0 WHERE id=?1`
      ).bind(a.id, f.tipo, f.titulo, f.t, f.dur, f.region, f.min, f.max, f.voz, f.avisar, f.nota, f.r30, f.rep, JSON.stringify(f.puestos),
        JSON.stringify(f.mapa), JSON.stringify(f.aportes), JSON.stringify(f.dir), f.texto),
      env.DB.prepare(`DELETE FROM claims WHERE activity_id=?1 AND item NOT IN (SELECT value FROM json_each(?2))`)
        .bind(a.id, JSON.stringify(f.aportes.map(q => q.k + '|' + q.n))),
      env.DB.prepare(`UPDATE signups SET puesto='' WHERE activity_id=?1 AND puesto<>'' AND puesto NOT IN (SELECT value FROM json_each(?2))`)
        .bind(a.id, JSON.stringify(names)),
    ]);
    const b = await getActivity(env, a.id);
    ctx.waitUntil(refreshMessage(env, b));
    return json(env, { actividad: pub(b) });
  }
  if ((mm = p.match(/^\/api\/actividades\/([a-f0-9]+)\/aporte$/)) && m === 'POST') {
    const a = await getActivity(env, mm[1]);
    if (!a || a.cancelled) fail(404, 'Esa actividad ya no existe.');
    if (Date.now() > a.t + a.dur * MIN) fail(409, 'Esa actividad ya ha terminado.');
    const item = String(body.item || '');
    const q = a.aportes.find(x => x.k + '|' + x.n === item);
    if (!q) fail(400, 'Eso ya no está en la lista.');
    const tengo = a.lleva.some(c => c.i === item && c.id === user.id);
    if (tengo) {
      await env.DB.prepare('DELETE FROM claims WHERE activity_id=?1 AND item=?2 AND user_id=?3').bind(a.id, item, user.id).run();
    } else {
      const n = a.lleva.filter(c => c.i === item).length;
      if (n >= (q.k === 'veh' ? q.c : 1)) fail(409, q.k === 'veh' ? `Ya están cubiertos todos los ${q.n}.` : `${q.n} ya lo lleva otra persona.`);
      await env.DB.prepare('INSERT OR IGNORE INTO claims (activity_id,item,user_id,created) VALUES (?1,?2,?3,?4)').bind(a.id, item, user.id, Date.now()).run();
    }
    const b = await getActivity(env, a.id);
    ctx.waitUntil(refreshMessage(env, b));
    return json(env, { actividad: pub(b) });
  }
  if ((mm = p.match(/^\/api\/actividades\/([a-f0-9]+)\/apuntar$/)) && (m === 'POST' || m === 'DELETE')) {
    const a = await join(env, ctx, mm[1], user, m === 'POST', body.puesto);
    ctx.waitUntil(refreshMessage(env, a));
    return json(env, { actividad: pub(a) });
  }
  if ((mm = p.match(/^\/api\/actividades\/([a-f0-9]+)$/)) && m === 'DELETE') {
    const a = await getActivity(env, mm[1]);
    if (!a || a.cancelled) fail(404, 'Esa actividad ya no existe.');
    if (a.porId !== user.id && !puedeEditar(env, user)) fail(403, 'Tu rango no puede cancelar las actividades de otros.');
    const todas = url.searchParams.get('serie') === '1' && a.serie
      ? await getActivities(env, 'a.serie=?1 AND a.cancelled=0 AND a.t >= ?2', [a.serie, a.t])
      : [a];
    await env.DB.batch(todas.map(x => env.DB.prepare('UPDATE activities SET cancelled=1 WHERE id=?1').bind(x.id)));
    for (const x of todas) {
      x.cancelled = true;
      ctx.waitUntil(Promise.all([
        refreshMessage(env, x),
        x.msg_id && x.ids.length ? reply(env, x, `**${x.titulo}** se ha cancelado. ${x.ids.map(i => `<@${i}>`).join(' ')}`, { users: x.ids.slice(0, 100) }) : null,
      ]));
    }
    return json(env, { ok: true, canceladas: todas.map(x => x.id) });
  }
  if (p === '/api/recoleccion' && m === 'GET') return json(env, await recoleccion(env, user));
  if (p === '/api/recoleccion' && m === 'POST') {
    let material = str(body.material, 60), pid = '';
    const cantidad = Math.floor(Number(body.cantidad) || 0);
    if (body.pedido) {
      const x = await vePedidos(env, user) && await env.DB.prepare('SELECT id, material FROM pedidos WHERE id=?1 AND cerrado=0').bind(String(body.pedido)).first();
      if (!x) fail(404, 'Ese pedido ya no está abierto.');
      pid = x.id; material = x.material;
    }
    if (!material) fail(400, 'Falta el material.');
    if (cantidad < 1 || cantidad > 1000000) fail(400, 'La cantidad tiene que estar entre 1 y 1.000.000.');
    if (body.destino !== 'facility') fail(400, 'Aquí solo se apunta lo que se deja en la facility. Lo de la refinería va en la web de Aela.');
    await env.DB.prepare('INSERT INTO recoleccion (id,user_id,t,material,cantidad,destino,region,nota,pedido) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)')
      .bind(rand(6), user.id, Date.now(), material, cantidad, body.destino, str(body.region, 40), str(body.nota, 80), pid).run();
    return json(env, await recoleccion(env, user), 201);
  }
  if ((mm = p.match(/^\/api\/recoleccion\/([a-f0-9]+)$/)) && m === 'DELETE') {
    const r = await env.DB.prepare('SELECT user_id FROM recoleccion WHERE id=?1').bind(mm[1]).first();
    if (!r) fail(404, 'Eso ya no está apuntado.');
    if (r.user_id !== user.id && !puedeEditar(env, user)) fail(403, 'Tu rango no puede borrar lo que apuntan otros.');
    await env.DB.prepare('DELETE FROM recoleccion WHERE id=?1').bind(mm[1]).run();
    return json(env, await recoleccion(env, user));
  }
  if (p === '/api/pedidos' || p.startsWith('/api/pedidos/')) {
    if (!(await vePedidos(env, user))) fail(403, 'Los pedidos solo los ven los roles que ha elegido el mando.');
    if (p === '/api/pedidos' && m === 'GET') return json(env, await pedidos(env, user));
    if (!puedePedir(env, user)) fail(403, 'Tu rango no puede poner ni cambiar pedidos.');
    if (p === '/api/pedidos' && m === 'POST') {
      const f = pedido(body);
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM pedidos WHERE cerrado=0').first();
      if (n.n >= 60) fail(409, 'Ya hay sesenta pedidos abiertos. Cierra alguno antes.');
      await env.DB.prepare('INSERT INTO pedidos (id,tipo,material,cantidad,para,user_id,t) VALUES (?1,?2,?3,?4,?5,?6,?7)')
        .bind(rand(6), f.tipo, f.material, f.cantidad, f.para, user.id, Date.now()).run();
      return json(env, await pedidos(env, user), 201);
    }
    if ((mm = p.match(/^\/api\/pedidos\/([a-f0-9]+)$/)) && (m === 'PUT' || m === 'DELETE')) {
      const x = await env.DB.prepare('SELECT * FROM pedidos WHERE id=?1 AND cerrado=0').bind(mm[1]).first();
      if (!x) fail(404, 'Ese pedido ya no está abierto.');
      if (m === 'PUT') {
        const f = pedido(body);
        const ya = f.material !== x.material && await env.DB.prepare('SELECT 1 FROM recoleccion WHERE pedido=?1').bind(x.id).first();
        if (ya) fail(409, 'Ya hay gente que ha aportado: no se puede cambiar el material. Cierra este pedido y pon otro.');
        await env.DB.prepare('UPDATE pedidos SET tipo=?2, material=?3, cantidad=?4, para=?5 WHERE id=?1').bind(x.id, f.tipo, f.material, f.cantidad, f.para).run();
      } else await env.DB.prepare('UPDATE pedidos SET cerrado=?2 WHERE id=?1').bind(x.id, Date.now()).run();
      return json(env, await pedidos(env, user));
    }
  }
  if (p === '/api/sugerencias' && m === 'GET') return json(env, await sugerencias(env, user));
  if (p === '/api/sugerencias' && m === 'POST') {
    const titulo = str(body.titulo, 80);
    if (!titulo) fail(400, 'Falta el título.');
    const hoy = await env.DB.prepare('SELECT COUNT(*) AS n FROM sugerencias WHERE user_id=?1 AND t>?2').bind(user.id, Date.now() - DAY).first();
    if (hoy.n >= 10) fail(429, 'Como mucho diez sugerencias al día.');
    const id = rand(6);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO sugerencias (id,user_id,t,titulo,texto) VALUES (?1,?2,?3,?4,?5)').bind(id, user.id, Date.now(), titulo, str(body.texto, 600)),
      env.DB.prepare('INSERT INTO votos (sugerencia_id,user_id) VALUES (?1,?2)').bind(id, user.id),
    ]);
    return json(env, await sugerencias(env, user), 201);
  }
  if ((mm = p.match(/^\/api\/sugerencias\/([a-f0-9]+)(\/voto)?$/)) && ['POST', 'PUT', 'DELETE'].includes(m)) {
    const g = await env.DB.prepare('SELECT * FROM sugerencias WHERE id=?1').bind(mm[1]).first();
    if (!g) fail(404, 'Esa sugerencia ya no existe.');
    if (mm[2] && m === 'POST') {
      const q = await env.DB.prepare('DELETE FROM votos WHERE sugerencia_id=?1 AND user_id=?2 RETURNING user_id').bind(g.id, user.id).first();
      if (!q) await env.DB.prepare('INSERT OR IGNORE INTO votos (sugerencia_id,user_id) VALUES (?1,?2)').bind(g.id, user.id).run();
    } else if (!mm[2] && m === 'PUT') {
      if (!esJefe(user)) fail(403, 'Solo el mando cambia el estado.');
      if (!ESTADOS.includes(body.estado)) fail(400, 'Estado no válido.');
      await env.DB.prepare('UPDATE sugerencias SET estado=?2, respuesta=?3 WHERE id=?1').bind(g.id, body.estado, str(body.respuesta, 300)).run();
    } else if (!mm[2] && m === 'DELETE') {
      if (g.user_id !== user.id && !esJefe(user)) fail(403, 'Solo quien la escribió o el mando puede borrarla.');
      await env.DB.batch([
        env.DB.prepare('DELETE FROM sugerencias WHERE id=?1').bind(g.id),
        env.DB.prepare('DELETE FROM votos WHERE sugerencia_id=?1').bind(g.id),
      ]);
    } else return json(env, { error: 'No encontrado' }, 404);
    return json(env, await sugerencias(env, user));
  }
  if (p === '/api/propaganda' && m === 'POST') {
    if (!puedePublicar(env, user)) fail(403, 'Tu rango no puede publicar propaganda.');
    const f = publicacion(body);
    const hoy = await env.DB.prepare('SELECT COUNT(*) AS n FROM publicaciones WHERE user_id=?1 AND t>?2').bind(user.id, Date.now() - DAY).first();
    if (hoy.n >= 20) fail(429, 'Como mucho veinte publicaciones al día.');
    await env.DB.prepare('INSERT INTO publicaciones (id,user_id,t,titulo,texto,video,tags) VALUES (?1,?2,?3,?4,?5,?6,?7)')
      .bind(rand(6), user.id, Date.now(), f.titulo, f.texto, f.video, f.tags).run();
    return json(env, await propaganda(env, user), 201);
  }
  if ((mm = p.match(/^\/api\/propaganda\/([a-f0-9]+)$/)) && (m === 'PUT' || m === 'DELETE')) {
    const x = await env.DB.prepare('SELECT * FROM publicaciones WHERE id=?1').bind(mm[1]).first();
    if (!x) fail(404, 'Esa publicación ya no existe.');
    if (!tocaPublicacion(env, user, x)) fail(403, 'Solo quien la publicó o el mando puede cambiarla.');
    if (m === 'PUT') {
      const f = publicacion(body);
      await env.DB.prepare('UPDATE publicaciones SET titulo=?2, texto=?3, video=?4, tags=?5 WHERE id=?1').bind(x.id, f.titulo, f.texto, f.video, f.tags).run();
    } else await env.DB.batch([
      env.DB.prepare('DELETE FROM publicaciones WHERE id=?1').bind(x.id),
      env.DB.prepare('DELETE FROM comentarios WHERE post_id=?1').bind(x.id),
    ]);
    return json(env, await propaganda(env, user));
  }
  // Comenta cualquier miembro; cada uno borra lo suyo y el mando, todo
  if ((mm = p.match(/^\/api\/propaganda\/([a-f0-9]+)\/comentarios$/)) && m === 'POST') {
    const texto = str(body.texto, 1000);
    if (!texto) fail(400, 'Escribe algo antes de comentar.');
    if (!(await env.DB.prepare('SELECT 1 FROM publicaciones WHERE id=?1').bind(mm[1]).first())) fail(404, 'Esa publicación ya no existe.');
    const hoy = await env.DB.prepare('SELECT COUNT(*) AS n FROM comentarios WHERE user_id=?1 AND t>?2').bind(user.id, Date.now() - DAY).first();
    if (hoy.n >= 50) fail(429, 'Como mucho cincuenta comentarios al día.');
    await env.DB.prepare('INSERT INTO comentarios (id,post_id,user_id,t,texto) VALUES (?1,?2,?3,?4,?5)').bind(rand(6), mm[1], user.id, Date.now(), texto).run();
    return json(env, await comentarios(env, user, mm[1]), 201);
  }
  if ((mm = p.match(/^\/api\/comentarios\/([a-f0-9]+)$/)) && m === 'DELETE') {
    const x = await env.DB.prepare('SELECT * FROM comentarios WHERE id=?1').bind(mm[1]).first();
    if (!x) fail(404, 'Ese comentario ya no está.');
    if (x.user_id !== user.id && !esJefe(user)) fail(403, 'Solo quien lo escribió o el mando puede borrarlo.');
    await env.DB.prepare('DELETE FROM comentarios WHERE id=?1').bind(x.id).run();
    return json(env, await comentarios(env, user, x.post_id));
  }
  if (p === '/api/estadisticas' && m === 'GET') {
    const dias = [7, 30].includes(Number(url.searchParams.get('dias'))) ? Number(url.searchParams.get('dias')) : 0;
    return json(env, await estadisticas(env, dias));
  }
  if (p === '/api/permisos' && m === 'PUT') {
    if (!esJefe(user)) fail(403, 'Solo el mando cambia los permisos.');
    const pin = body.perms || {};
    const rows = [];
    for (const r of RANKS.slice(0, 3)) for (const tp of pin[r] || []) if (TIPOS[tp]) rows.push([r, tp]);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM perms WHERE rank IN ('recluta','soldado','oficial')"),
      ...rows.map(([r, tp]) => env.DB.prepare('INSERT OR IGNORE INTO perms (rank,tipo) VALUES (?1,?2)').bind(r, tp)),
    ]);
    return json(env, { perms: await permsTable(env) });
  }
  if (p === '/api/mensajes' || p.startsWith('/api/mensajes/')) {
    if (!puedeEscribir(env, user)) fail(403, 'Tu rango no puede escribir mensajes con el bot.');
    if (p === '/api/mensajes' && m === 'GET') return json(env, { ...(await mensajes(env)), canales: await canalesPara(env) });
    if (p === '/api/mensajes' && m === 'POST') return json(env, await enviar(env, user, body), 201);
    if ((mm = p.match(/^\/api\/mensajes\/([a-f0-9]+)$/)) && m === 'DELETE') {
      const x = await env.DB.prepare('SELECT * FROM mensajes WHERE id=?1').bind(mm[1]).first();
      if (!x) fail(404, 'Ese mensaje ya no está.');
      if (x.user_id !== user.id && !esJefe(user)) fail(403, 'Solo quien lo escribió o el mando puede borrarlo.');
      if (!(await discord(env, 'DELETE', `/channels/${x.canal}/messages/${x.msg_id}`)) && await discord(env, 'GET', `/channels/${x.canal}/messages/${x.msg_id}`)) fail(502, 'Discord no ha dejado borrarlo. Prueba otra vez.');
      await env.DB.prepare('DELETE FROM mensajes WHERE id=?1').bind(x.id).run();
      return json(env, await mensajes(env));
    }
  }
  if (p === '/api/ajustes' || p.startsWith('/api/ajustes/')) {
    if (!esJefe(user)) fail(403, 'Los ajustes son solo para los altos cargos.');
    if (p === '/api/ajustes' && m === 'GET') return json(env, await ajustes(env, user));
    if ((mm = p.match(/^\/api\/ajustes\/([a-z]+)$/)) && m === 'PUT') {
      const v = await validar(env, user, mm[1], body);
      await env.DB.prepare('INSERT INTO ajustes (k,v,user_id,t) VALUES (?1,?2,?3,?4) ON CONFLICT(k) DO UPDATE SET v=?2, user_id=?3, t=?4')
        .bind(mm[1], JSON.stringify(v), user.id, Date.now()).run();
      // Al cambiar los rangos se vuelven a leer los de todo el mundo en cuanto entren
      if (mm[1] === 'rangos') await env.DB.prepare('UPDATE users SET checked=0').run();
      return json(env, await ajustes(await withConfig(env), user));
    }
  }
  return json(env, { error: 'No encontrado' }, 404);
}

// ---------- agenda pública ----------
const DIAS_AGENDA = 14;
const plano = s => norm(String(s).replace(/['’`´]/g, ''));
const sinS = w => w.replace(/s$/, '');
// Palabras de los nombres de lugar que también se usan al hablar: sueltas no cuentan, dentro del nombre entero sí
const COMUNES = new Set('base final plan vale solas villa plaza rush tank bank canal mina terra fort hill road camp port town river north south east west first second third four three black white blue great long last lost dead iron steel stone wood fire gate bridge storm king kings hunting supply front line game world general central'.split(' ').map(sinS));
const SITIOS = [...new Set(REGIONES.flatMap(r => [r.n, ...r.t.map(t => t[0])]).map(plano))];
const SITIOS_P = new Set(SITIOS.flatMap(s => s.split(' ')).filter(w => w.length > 3).map(sinS).filter(w => !COMUNES.has(w)));
const SITIOS_J = SITIOS.map(s => s.replace(/^the /, '').replace(/ /g, '')).filter(s => s.length > 5);
function nombraSitio(titulo, region) {
  const t = plano(titulo), j = t.replace(/ /g, ''), r = plano(region).replace(/ /g, '');
  return t.split(' ').some(w => w.length > 3 && SITIOS_P.has(sinS(w))) || SITIOS_J.some(s => j.includes(s)) || (r.length > 3 && j.includes(r));
}
async function agenda(env) {
  const now = Date.now();
  const { results } = await env.DB.prepare(
    `SELECT a.tipo, a.titulo, a.region, a.t, a.dur, a.min, a.max, (SELECT COUNT(*) FROM signups s WHERE s.activity_id=a.id) AS n
     FROM activities a WHERE a.cancelled=0 AND a.t + a.dur*60000 > ?1 AND a.t < ?2 ORDER BY a.t LIMIT 60`
  ).bind(now, now + DIAS_AGENDA * DAY).all();
  const dia = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(t);
  return results.filter(a => env.cfg.publico[a.tipo] !== 'no').map(a => env.cfg.publico[a.tipo] === 'todo'
    ? { tipo: a.tipo, titulo: nombraSitio(a.titulo, a.region) ? '' : a.titulo, t: a.t, dur: a.dur, n: a.n, min: a.min, max: a.max }
    : { tipo: a.tipo, titulo: '', dia: dia(a.t) })
    // Ordenadas por día y, dentro del día, por tipo las que no dicen la hora: que el orden no la chive
    .sort((x, y) => (x.dia || dia(x.t)).localeCompare(y.dia || dia(y.t)) || !!y.dia - !!x.dia || (x.t || 0) - (y.t || 0) || x.tipo.localeCompare(y.tipo));
}

// ---------- propaganda ----------
const tocaPublicacion = (env, user, x) => esJefe(user) || (x.user_id === user.id && puedePublicar(env, user));
async function propaganda(env, user) {
  const { results } = await env.DB.prepare(
    'SELECT p.*, u.name AS por, u.title AS cargo, (SELECT COUNT(*) FROM comentarios c WHERE c.post_id=p.id) AS nc FROM publicaciones p JOIN users u ON u.id=p.user_id ORDER BY p.t DESC LIMIT 300'
  ).all();
  return {
    publicaciones: results.map(x => ({
      id: x.id, t: x.t, titulo: x.titulo, texto: x.texto, video: parse(x.video, null), tags: parse(x.tags, []), por: x.por, cargo: x.cargo || '', nc: x.nc,
      ...(user && tocaPublicacion(env, user, x) ? { mia: true } : {}),
    })),
    yo: user ? { name: user.name, avatar: user.avatar, title: user.title || '', publica: puedePublicar(env, user) } : null,
    nivel: env.cfg.nombres[env.cfg.niveles.propaganda],
  };
}
// Los 300 últimos, del más antiguo al más nuevo
async function comentarios(env, user, post) {
  const { results } = await env.DB.prepare(
    'SELECT c.id, c.t, c.texto, c.user_id, u.name AS por FROM comentarios c JOIN users u ON u.id=c.user_id WHERE c.post_id=?1 ORDER BY c.t DESC, c.id LIMIT 300'
  ).bind(post).all();
  return { comentarios: results.reverse().map(c => ({ id: c.id, t: c.t, texto: c.texto, por: c.por, ...(user && (c.user_id === user.id || esJefe(user)) ? { mia: true } : {}) })) };
}
// Reconoce el enlace y se queda solo con el sitio y el identificador: la web nunca incrusta una dirección cualquiera
function leerVideo(v) {
  let u;
  try { u = new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v); } catch { return null; }
  const h = u.hostname.toLowerCase().replace(/^(www|m|music)\./, ''), c = u.pathname.split('/').filter(Boolean);
  const ok = (k, id, re) => re.test(id || '') ? { k, id } : null;
  const YT = /^[\w-]{11}$/;
  if (h === 'youtu.be') return ok('youtube', c[0], YT);
  if (h === 'youtube.com' || h === 'youtube-nocookie.com') {
    if (c[0] === 'shorts') return ok('short', c[1], YT);
    return ok('youtube', ['live', 'embed', 'v'].includes(c[0]) ? c[1] : u.searchParams.get('v'), YT);
  }
  if (h === 'clips.twitch.tv') return ok('clip', c[0], /^[\w-]{4,100}$/);
  if (h === 'twitch.tv') return c[1] === 'clip' ? ok('clip', c[2], /^[\w-]{4,100}$/) : c[0] === 'videos' ? ok('twitch', c[1], /^\d{5,15}$/) : null;
  if (h === 'streamable.com') return ok('streamable', c[0] === 'e' ? c[1] : c[0], /^[a-z0-9]{4,12}$/i);
  if (h === 'tiktok.com') return c[1] === 'video' ? ok('tiktok', c[2], /^\d{10,25}$/) : null;
  return null;
}
function publicacion(b) {
  const titulo = str(b.titulo, 100), texto = str(b.texto, 4000), enlace = str(b.video, 500);
  if (!titulo) fail(400, 'Falta el título.');
  const video = enlace ? leerVideo(enlace) : null;
  if (!video && /\b(v[mt]\.tiktok\.com|tiktok\.com\/t\/)/i.test(enlace)) fail(400, 'Ese enlace de TikTok es de los cortos. Ábrelo en el navegador y copia la dirección larga, la que lleva /video/ y un número.');
  if (enlace && !video) fail(400, 'No reconozco ese enlace de vídeo. Copia el enlace del vídeo en YouTube, Twitch (clip o vídeo), Streamable o TikTok.');
  if (!video && !texto) fail(400, 'Pon un vídeo o escribe algo.');
  const vistos = new Set();
  const tags = (Array.isArray(b.tags) ? b.tags : []).map(x => str(x, 40).replace(/[#,]/g, '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 24).trim())
    .filter(x => x && !vistos.has(norm(x) || x) && vistos.add(norm(x) || x)).slice(0, 6);
  return { titulo, texto, video: video ? JSON.stringify(video) : '', tags: JSON.stringify(tags) };
}

// ---------- mensajes libres del bot ----------
const canalesPara = async env => {
  const l = await channelList(env);
  return l && (env.cfg.pruebas ? l.filter(c => c.id === env.CHANNEL_ID) : l.filter(c => c.ok));
};
async function mensajes(env) {
  const { results } = await env.DB.prepare(
    'SELECT m.id, m.t, m.canal_n AS canal, m.texto, m.user_id AS porId, u.name AS por FROM mensajes m JOIN users u ON u.id=m.user_id ORDER BY m.t DESC LIMIT 20'
  ).all();
  return { mensajes: results, pruebas: env.cfg.pruebas };
}
async function enviar(env, user, body) {
  const texto = str(body.texto, 1900), imagen = str(body.imagen, 500);
  if (!texto) fail(400, 'Escribe el mensaje.');
  if (imagen && !/^https:\/\/\S+$/.test(imagen)) fail(400, 'La imagen tiene que ser un enlace que empiece por https://');
  const canales = await canalesPara(env);
  if (!canales) fail(502, 'Discord no contesta. Prueba otra vez en un minuto.');
  const c = canales.find(x => x.id === (env.cfg.pruebas ? env.CHANNEL_ID : String(body.canal)));
  if (!c) fail(400, 'El bot no puede escribir en ese canal.');
  const men = body.avisar ? await mentionId(env, String(body.avisar)) : '';
  const r = await discord(env, 'POST', `/channels/${c.id}/messages`, {
    content: (men ? `<@&${men}> ` : '') + texto,
    allowed_mentions: men ? { roles: [men] } : { parse: [] },
    ...(imagen ? { embeds: [{ image: { url: imagen } }] } : {}),
  });
  if (!r?.id) fail(502, 'Discord no ha aceptado el mensaje. Prueba otra vez.');
  await env.DB.prepare('INSERT INTO mensajes (id,user_id,t,canal,canal_n,msg_id,texto) VALUES (?1,?2,?3,?4,?5,?6,?7)')
    .bind(rand(6), user.id, Date.now(), c.id, c.name, r.id, texto).run();
  return mensajes(env);
}

// ---------- panel de ajustes ----------
async function ajustes(env, user) {
  const [roles, canales, cambios] = await Promise.all([
    roleList(env), channelList(env),
    env.DB.prepare('SELECT a.k, a.t, u.name AS por FROM ajustes a JOIN users u ON u.id=a.user_id').all(),
  ]);
  const { cfg } = env;
  const rangos = Object.fromEntries(RANKS.map(k => [k, []]));
  for (const r of roles || []) { const i = rolLevel(env, r); if (i >= 0) rangos[RANKS[i]].push(r.id); }
  return {
    roles: roles && roles.map(({ id, name, men }) => ({ id, name, men })), canales,
    rangos: { roles: rangos, defecto: cfg.defecto, nombres: cfg.nombres },
    niveles: cfg.niveles, canal: cfg.canales, avisos: cfg.avisos, portada: cfg.portada, publico: cfg.publico,
    verPedidos: (roles || []).filter(r => cfg.verPedidos.some(n => isRole(r, n))).map(r => r.id),
    menciones: cfg.menciones.map(x => ({ n: x.n, r: x.r && (roles || []).find(r => isRole(r, x.r))?.id || '' })),
    pruebas: cfg.pruebas, canalPruebas: env.CHANNEL_ID, lleva: !!user.admin,
    perms: await permsTable(env),
    cambios: Object.fromEntries(cambios.results.map(c => [c.k, { t: c.t, por: c.por }])),
  };
}
async function validar(env, user, k, b) {
  const rol = async () => (await roleList(env)) || fail(502, 'Discord no contesta. Prueba otra vez en un minuto.');
  if (k === 'rangos') {
    const ids = new Set((await rol()).map(r => r.id)), vistos = new Set(), roles = {};
    // De mayor a menor: si un rol viene repetido, se queda con el nivel más alto
    for (const n of [...RANKS].reverse()) roles[n] = (Array.isArray(b.roles?.[n]) ? b.roles[n] : []).map(String).filter(i => ids.has(i) && !vistos.has(i) && vistos.add(i));
    if (!roles.mando.length) fail(400, `Deja al menos un rol en ${env.cfg.nombres.mando}, o nadie podría cambiar los ajustes.`);
    return {
      roles, defecto: ['recluta', 'soldado'].includes(b.defecto) ? b.defecto : 'no',
      nombres: Object.fromEntries(RANKS.map(n => [n, str(b.nombres?.[n], 20) || env.cfg.nombres[n]])),
    };
  }
  if (k === 'niveles') {
    const de = (v, d) => ['soldado', 'oficial', 'mando'].includes(v) ? v : d;
    return { editar: de(b.editar, 'oficial'), mensajes: de(b.mensajes, 'mando'), propaganda: de(b.propaganda, 'oficial'), pedidos: de(b.pedidos, 'oficial') };
  }
  if (k === 'pedidos') {
    const ids = new Set((await rol()).map(r => r.id));
    return { roles: [...new Set((Array.isArray(b.roles) ? b.roles : []).map(String))].filter(i => ids.has(i)) };
  }
  if (k === 'canales') {
    const l = (await channelList(env)) || fail(502, 'Discord no contesta. Prueba otra vez en un minuto.');
    const out = {};
    for (const t of ['general', ...Object.keys(TIPOS)]) {
      const id = String(b[t] || '');
      if (!id) continue;
      if (!l.some(c => c.id === id && c.ok)) fail(400, 'El bot no puede escribir en uno de esos canales.');
      out[t] = id;
    }
    return out;
  }
  if (k === 'menciones') {
    const ids = new Set((await rol()).map(r => r.id)), vistos = new Set();
    return (Array.isArray(b.lista) ? b.lista : []).map(x => ({ n: '@' + str(x?.n, 29).replace(/^@+/, '').trim(), r: ids.has(String(x?.r)) ? String(x.r) : '' }))
      .filter(x => x.n !== '@' && !vistos.has(x.n) && vistos.add(x.n)).slice(0, 15);
  }
  if (k === 'avisos') {
    return { antes: [15, 30, 60].includes(+b.antes) ? +b.antes : 30, cada: [1, 2, 3, 6].includes(+b.cada) ? +b.cada : 1 };
  }
  if (k === 'portada') {
    const discord = str(b.discord, 100);
    if (discord && !/^https:\/\/(discord\.gg|discord\.com\/(invite|servers))\/[\w-]+$/.test(discord)) fail(400, 'La invitación tiene que ser un enlace de Discord, como https://discord.gg/abc123');
    const aesir = str(b.aesir, 2000);
    for (const l of aesir.split('\n')) {
      const i = l.indexOf(':'), u = i < 0 ? '' : l.slice(i + 1).trim();
      if (u && !/^https:\/\/(discord\.gg|discord\.com\/(invite|servers))\/[\w-]+$/.test(u)) fail(400, `Regimientos de Æsir: el enlace de «${l.slice(0, i).trim()}» tiene que ser de Discord, como https://discord.gg/abc123`);
    }
    return { lema: str(b.lema, 160), quienes: str(b.quienes, 1500), hacemos: str(b.hacemos, 600), unirse: str(b.unirse, 800), oficiales: str(b.oficiales, 4000), aesir, discord };
  }
  if (k === 'publico') return Object.fromEntries(Object.keys(TIPOS).map(t => [t, ['todo', 'dia', 'no'].includes(b[t]) ? b[t] : PUBLICO[t]]));
  if (k === 'pruebas') {
    if (!user.admin) fail(403, 'El modo pruebas solo lo cambia quien lleva la web.');
    return b.on !== false;
  }
  return fail(404, 'Ese ajuste no existe.');
}

// ---------- botones del mensaje de Discord ----------
const hex = s => new Uint8Array((s.match(/../g) || []).map(h => parseInt(h, 16)));
async function verify(req, env, raw) {
  const sig = req.headers.get('x-signature-ed25519'), ts = req.headers.get('x-signature-timestamp');
  if (!sig || !ts || !env.DISCORD_PUBLIC_KEY) return false;
  const data = new TextEncoder().encode(ts + raw);
  for (const alg of [{ name: 'Ed25519' }, { name: 'NODE-ED25519', namedCurve: 'NODE-ED25519' }]) {
    try {
      const key = await crypto.subtle.importKey('raw', hex(env.DISCORD_PUBLIC_KEY), alg, false, ['verify']);
      return await crypto.subtle.verify(alg, key, hex(sig), data);
    } catch { /* probar el siguiente nombre */ }
  }
  return false;
}
async function interactions(req, env, ctx) {
  const raw = await req.text();
  if (!(await verify(req, env, raw))) return new Response('Firma no válida', { status: 401 });
  const it = JSON.parse(raw);
  const out = d => new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } });
  if (it.type === 1) return out({ type: 1 });
  const eph = content => out({ type: 4, data: { content, flags: 64 } });
  if (it.type === 3 && it.member) {
    const [act, id] = String(it.data.custom_id || '').split(':');
    if (act !== 'join' && act !== 'leave') return eph('Botón desconocido.');
    if (it.guild_id !== env.GUILD_ID) return eph('Esto solo funciona en el servidor del regimiento.');
    const user = await saveMember(env, it.member);
    if (!esMiembro(user)) return eph(NO_MIEMBRO);
    try {
      const a = await join(env, ctx, id, user, act === 'join');
      const { allowed_mentions, ...m } = messageFor(env, a);
      return out({ type: 7, data: { ...m, allowed_mentions: { parse: [] } } });
    } catch (e) {
      if (e instanceof Http) return eph(e.message);
      throw e;
    }
  }
  return eph('No sé hacer eso todavía.');
}

// ---------- recordatorios (cada 5 minutos) ----------
async function tick(env) {
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires<?1').bind(now),
    env.DB.prepare('DELETE FROM oauth_states WHERE expires<?1').bind(now),
  ]);
  const list = await getActivities(env, 'a.cancelled=0 AND a.closed=0 AND a.t < ?1', [now + 2 * DAY]);
  for (const a of list) {
    if (!a.msg_id && a.t - now < 2 * DAY && now < a.t + a.dur * MIN) { await announce(env, a); continue; }
    if (now > a.t + a.dur * MIN) {
      await env.DB.prepare('UPDATE activities SET closed=1 WHERE id=?1').bind(a.id).run();
      await refreshMessage(env, a);
      continue;
    }
    if (a.r30 && !a.r30_sent && a.t > now && a.t - now <= env.cfg.avisos.antes * MIN) {
      await env.DB.prepare('UPDATE activities SET r30_sent=1 WHERE id=?1').bind(a.id).run();
      const falta = a.min - a.ids.length;
      await reply(env, a, `**${a.titulo}** empieza <t:${Math.floor(a.t / 1000)}:R>.${falta > 0 ? ` Aún faltan ${falta}.` : ''} ${a.ids.map(i => `<@${i}>`).join(' ')}`, { users: a.ids.slice(0, 100) });
      continue;
    }
    if (a.rep && a.t > now && a.ids.length < a.min && now - a.last_rep >= env.cfg.avisos.cada * HOUR) {
      await env.DB.prepare('UPDATE activities SET last_rep=?1 WHERE id=?2').bind(now, a.id).run();
      const men = mentionOf(a);
      await reply(env, a, `${men ? men + ' ' : ''}Aún faltan ${a.min - a.ids.length} para **${a.titulo}** (<t:${Math.floor(a.t / 1000)}:R>).`,
        men ? { roles: [a._men] } : undefined);
    }
  }
}
