/* DAZUM · Nuvem: login, cadastro, perfil, grupos online, convites, papéis (Fase 1) e lista de presença (Fase 2A).
   Depende do script principal (index.html): $, esc, toast, render, V, D, shareText. */
(() => {
const SB_URL = 'https://aepszhphftdpcdxndngo.supabase.co';
const SB_KEY = 'sb_publishable_qEdwJPUc_NPIVPZFzcysLw_QA4LN2QL';
const BASE = location.origin + location.pathname;
const ROLE = {admin: 'Administrador', tesoureiro: 'Tesoureiro', jogador: 'Jogador'};
const POSN = ['GK', 'ZAG', 'MEI', 'ATA'];

const N = {sb: null, off: false, gate: 'loading', uid: null, me: null, wa: '', owner: false, groups: [], v: null,
  gid: null, g: null, mem: [], rat: {}, cont: {}, inv: [], tab: 'jog', ed: null, f: {}, mode: 'entrar', msg: '',
  skip: false, invInfo: null, dcf: false, rcf: null, gdcf: false, busy: false,
  pel: [], pid: null, pres: [], fal: {}, falP: {}, nts: [], pf: {}, pform: null, pa: null, warn: false, pdcf: false, rt: null};
const TZ = 'America/Sao_Paulo';
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const fdt = (ts, o) => new Date(ts).toLocaleString('pt-BR', Object.assign({timeZone: TZ}, o));
const hm = ts => fdt(ts, {hour: '2-digit', minute: '2-digit'});
const whenLong = ts => { const s = fdt(ts, {weekday: 'long', day: 'numeric', month: 'long'}); return s.charAt(0).toUpperCase() + s.slice(1) + ' · ' + hm(ts); };
const whenShort = ts => fdt(ts, {weekday: 'short', day: '2-digit', month: '2-digit'}).replace('.', '') + ' às ' + hm(ts);
const spParts = ts => { const p = {}; new Intl.DateTimeFormat('en-CA', {timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(new Date(ts)).forEach(x => p[x.type] = x.value); return {d: p.year + '-' + p.month + '-' + p.day, t: p.hour + ':' + p.minute}; };
const toTs = (d, t) => new Date(d + 'T' + t + ':00-03:00').toISOString();
const until = ts => { let m = Math.max(0, Math.round((new Date(ts) - Date.now()) / 60000)); const d = Math.floor(m / 1440); m -= d * 1440; const h = Math.floor(m / 60); m -= h * 60; return (d ? d + 'd ' : '') + (h ? h + 'h ' : '') + (d ? '' : m + 'min'); };
const intOrNull = (v, min) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= min ? n : null; };

const st = document.createElement('style');
st.textContent = `.avi{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none;background:var(--card2);display:grid;place-items:center;font-weight:800;color:var(--mut);border:1px solid var(--bd)}
.avi.lg{width:96px;height:96px;font-size:34px}.crest{width:46px;height:46px;object-fit:contain;flex:none;background:#fff;border-radius:50%;padding:4px;box-shadow:0 0 0 1px rgba(0,0,0,.08)}.crest.sm{width:36px;height:36px;padding:3px}
.pcard{border-left:6px solid var(--pri)}.big2{font-size:20px;font-weight:800;line-height:1.2}.phase{margin-top:4px;font-weight:600}.me{display:flex;gap:8px;margin-top:12px}.me button{flex:1;min-height:56px;font-size:17px}
.prow{display:flex;align-items:center;gap:10px;padding:8px 12px;margin:6px 0}.prow .sp b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.num{width:24px;text-align:right;color:var(--mut);font-weight:700;flex:none;font-variant-numeric:tabular-nums}
.apanel{display:flex;flex-wrap:wrap;gap:6px;margin:-2px 0 8px;padding:10px;border:1px dashed var(--bd);border-radius:12px}.apanel button{min-height:40px;padding:0 12px;font-size:14px}.apanel select{width:auto;min-height:40px}
.warnbox{border-left:6px solid var(--c)}.vagas{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.gbtn{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font-weight:400}.or{display:flex;align-items:center;gap:10px;color:var(--mut);margin:16px 0}.or:before,.or:after{content:"";flex:1;border-top:1px solid var(--bd)}
.gbtn-g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;background:#fff;color:#1f1f1f;border:1px solid #dadce0;font-weight:700}
.note{background:var(--card2);border:1px solid var(--bd);border-radius:12px;padding:10px 12px;margin:10px 0;color:var(--mut);font-size:14px}.err{color:var(--b);font-weight:600}
.mrow{display:flex;align-items:center;gap:10px;width:100%;text-align:left;font-weight:400;padding:10px 12px}.mrow .sp b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bdg{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px}.lnk{word-break:break-all;font-size:13px;color:var(--mut)}
.wa{color:var(--pri);font-weight:700;text-decoration:none;font-size:14px}`;
document.head.appendChild(st);

const pub = (b, p) => p ? N.sb.storage.from(b).getPublicUrl(p).data.publicUrl : '';
const ini = s => esc(((s || '').trim()[0] || '?').toUpperCase());
const avatar = (path, name, lg) => path ? `<img class="avi${lg ? ' lg' : ''}" src="${esc(pub('avatars', path))}" alt="">` : `<span class="avi${lg ? ' lg' : ''}">${ini(name)}</span>`;
const crest = (path, name, sm) => path ? `<img class="crest${sm ? ' sm' : ''}" src="${esc(pub('crests', path))}" alt="">` : `<span class="av"${sm ? ' style="width:30px;height:30px;font-size:14px;border-radius:9px"' : ''}>${ini(name)}</span>`;
const bd = (t, c) => `<span class="badge ${c || ''}">${esc(t)}</span>`;
const fail = (e, m) => { console.error(e); toast(m || (e && e.message) || 'Algo deu errado. Tente de novo.'); };
const waLink = w => { let d = String(w || '').replace(/\D/g, ''); if (!d) return ''; if (d.length <= 11) d = '55' + d; return 'https://wa.me/' + d; };
const myRole = () => (N.groups.find(x => x.group_id === N.gid) || {}).role;
const isAdm = () => myRole() === 'admin';
const draw = () => render();

async function shrink(file, max, square, type) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight, w, h;
    if (square) { const s = Math.min(sw, sh); sx = (sw - s) / 2; sy = (sh - s) / 2; sw = sh = s; w = h = Math.min(s, max); }
    else { const k = Math.min(1, max / Math.max(sw, sh)); w = Math.round(sw * k); h = Math.round(sh * k); }
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    return await new Promise(r => c.toBlob(r, type, 0.85));
  } finally { URL.revokeObjectURL(url); }
}

/* ---------------- carregamento ---------------- */
async function afterLogin(user) {
  N.uid = user.id;
  const [p, c, o] = await Promise.all([
    N.sb.from('profiles').select('*').eq('id', N.uid).maybeSingle(),
    N.sb.from('profile_contacts').select('whatsapp').eq('user_id', N.uid).maybeSingle(),
    N.sb.from('app_admins').select('user_id').eq('user_id', N.uid).maybeSingle()
  ]);
  if (p.error) throw p.error;
  N.me = p.data; N.wa = (c.data && c.data.whatsapp) || ''; N.owner = !!o.data;
  const done = N.me && N.me.full_name && N.me.nickname && N.me.terms_accepted_at;
  N.gate = done ? null : 'cadastro';
  if (!done) N.f = {full_name: N.me ? N.me.full_name : '', nickname: N.me ? N.me.nickname : '', position: (N.me && N.me.position) || 'MEI', whatsapp: N.wa, terms: false};
  await loadGroups();
  const code = localStorage.getItem('dazum-convite');
  if (code && done) await openInvite(code);
}
async function loadGroups() {
  const r = await N.sb.from('group_members').select('id,role,status,group_id,display_name,groups(name,crest_path,field_type)').eq('user_id', N.uid);
  if (r.error) throw r.error;
  N.groups = (r.data || []).filter(x => x.groups).sort((a, b) => a.groups.name.localeCompare(b.groups.name, 'pt-BR'));
}
async function loadGroup() {
  const gid = N.gid;
  const [g, m] = await Promise.all([
    N.sb.from('groups').select('*').eq('id', gid).single(),
    N.sb.from('group_members').select('*, profiles(photo_path,nickname)').eq('group_id', gid)
  ]);
  if (g.error) throw g.error; if (m.error) throw m.error;
  N.g = g.data; N.mem = m.data || []; N.rat = {}; N.cont = {}; N.inv = [];
  const ids = N.mem.filter(x => x.user_id).map(x => x.user_id);
  const reqs = [ids.length ? N.sb.from('profile_contacts').select('user_id,whatsapp').in('user_id', ids) : null];
  if (isAdm()) reqs.push(N.sb.from('member_admin_ratings').select('member_id,rating').eq('group_id', gid),
    N.sb.from('group_invites').select('*').eq('group_id', gid).eq('active', true).order('created_at', {ascending: false}));
  const [c, r, i] = await Promise.all(reqs);
  if (c && c.data) c.data.forEach(x => { if (x.whatsapp) N.cont[x.user_id] = x.whatsapp; });
  if (r && r.data) r.data.forEach(x => N.rat[x.member_id] = Number(x.rating));
  if (i && i.data) N.inv = i.data;
  await loadPeladas();
}
async function loadPeladas() {
  const gid = N.gid;
  try { await N.sb.rpc('ensure_next_pelada', {p_group: gid}); } catch (e) { /* segue sem a automática */ }
  const r = await N.sb.from('peladas').select('*').eq('group_id', gid).order('starts_at', {ascending: false}).limit(15);
  if (r.error) throw r.error;
  N.pel = (r.data || []).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
  if (!N.pel.find(x => x.id === N.pid)) {
    const lim = Date.now() - 6 * 3600e3, up = N.pel.find(x => new Date(x.starts_at).getTime() > lim);
    N.pid = up ? up.id : (N.pel.length ? N.pel[N.pel.length - 1].id : null);
  }
  await loadPres();
  if (isAdm()) {
    const [f, n] = await Promise.all([
      N.sb.from('pelada_faltas').select('pelada_id,member_id').eq('group_id', gid),
      N.sb.from('admin_notices').select('*').eq('group_id', gid).eq('seen', false).order('created_at', {ascending: false})
    ]);
    N.fal = {}; N.falP = {};
    (f.data || []).forEach(x => { N.fal[x.member_id] = (N.fal[x.member_id] || 0) + 1; N.falP[x.pelada_id + '|' + x.member_id] = 1; });
    N.nts = n.data || [];
  }
}
async function loadPres() {
  if (!N.pid) { N.pres = []; return; }
  const r = await N.sb.from('pelada_presencas').select('*').eq('pelada_id', N.pid);
  if (r.error) throw r.error;
  N.pres = r.data || [];
}
function subscribe() {
  unsubscribe();
  if (!N.sb.channel) return;
  N.rt = N.sb.channel('pres-' + N.gid)
    .on('postgres_changes', {event: '*', schema: 'public', table: 'pelada_presencas', filter: 'group_id=eq.' + N.gid}, () => {
      clearTimeout(N.rtT);
      N.rtT = setTimeout(async () => { if (N.v !== 'grupo' || N.busy) return; try { await loadPres(); draw(); } catch (e) {} }, 400);
    }).subscribe();
}
function unsubscribe() { if (N.rt) { try { N.sb.removeChannel(N.rt); } catch (e) {} N.rt = null; } }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && N.v === 'grupo' && N.gid && !N.busy) run(loadPeladas);
});
async function openInvite(code) {
  const r = await N.sb.rpc('invite_info', {p_code: code});
  N.v = 'convite'; N.invCode = code; N.invInfo = (r.data && r.data[0]) || null;
}
async function run(fn) {
  if (N.busy) return; N.busy = true;
  try { await fn(); } catch (e) { fail(e); } finally { N.busy = false; draw(); }
}

/* ---------------- telas ---------------- */
const head = (t, back, extra) => `<header>${back ? `<button class="ib" data-a="n:${back}" aria-label="Voltar">‹</button>` : `<img src="icon-192.png" alt="" width="34" height="34" style="border-radius:8px">`}<h1>${t}</h1>${extra || ''}</header>`;
const legal = `<p style="text-align:center"><small><a href="termos.html" target="_blank">Termos de Uso</a> · <a href="privacidade.html" target="_blank">Política de Privacidade</a></small></p>`;

function loginView() {
  const m = N.mode, f = N.f;
  let form;
  if (m === 'esqueci') form = `<label for="le">Email</label><input type="text" id="le" inputmode="email" autocomplete="email" value="${esc(f.email || '')}" data-nd="email"><button class="pri" style="width:100%;margin-top:12px" data-a="n:reset">Enviar link para nova senha</button><button class="ghost" style="width:100%;margin-top:6px" data-a="n:mode" data-v="entrar">Voltar</button>`;
  else form = (m === 'criar' ? `<label for="ln">Nome completo</label><input type="text" id="ln" autocomplete="name" value="${esc(f.name || '')}" data-nd="name">` : '') +
    `<label for="le">Email</label><input type="text" id="le" inputmode="email" autocomplete="email" value="${esc(f.email || '')}" data-nd="email"><label for="lp">Senha${m === 'criar' ? ' (mínimo 8 caracteres)' : ''}</label><input type="password" id="lp" autocomplete="${m === 'criar' ? 'new-password' : 'current-password'}" data-nd="pass" style="width:100%;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;background:var(--card);min-height:44px">` +
    `<button class="pri" style="width:100%;margin-top:12px" data-a="n:${m === 'criar' ? 'signup' : 'signin'}">${m === 'criar' ? 'Criar conta' : 'Entrar'}</button>` +
    `<div class="row" style="margin-top:6px">${m === 'criar' ? '<button class="ghost sp" data-a="n:mode" data-v="entrar">Já tenho conta</button>' : '<button class="ghost sp" data-a="n:mode" data-v="criar">Criar conta com email</button><button class="ghost sp" data-a="n:mode" data-v="esqueci">Esqueci a senha</button>'}</div>`;
  return `<main><div class="hero"><img src="icon-192.png" alt="DAZUM" width="96" height="96"><h1>DAZUM</h1><p>Sua pelada organizada</p></div>
  ${N.msg ? `<div class="note">${esc(N.msg)}</div>` : ''}
  <div class="card"><button class="gbtn-g" data-a="n:google"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Entrar com Google</button>
  <div class="or">ou</div>${form}</div>
  <button class="ghost" style="width:100%;margin-top:4px" data-a="n:skip">Usar sem conta, só com os dados deste aparelho</button>${legal}</main>`;
}

function profileForm(first) {
  const f = N.f;
  return `<div style="text-align:center;margin:8px 0 4px">${avatar(N.me && N.me.photo_path, f.nickname || f.full_name, 1)}<div class="row" style="justify-content:center;margin-top:8px"><label class="pc" style="display:inline-flex;align-items:center;cursor:pointer;margin:0;font-weight:600;border:1px solid var(--bd);background:var(--card2)">📷 ${N.me && N.me.photo_path ? 'Trocar foto' : 'Adicionar foto'}<input type="file" accept="image/*" data-nf="avatar" style="display:none"></label>${N.me && N.me.photo_path ? '<button class="ghost" data-a="n:rmphoto">Remover</button>' : ''}</div></div>
  <label for="pf-n">Nome completo</label><input type="text" id="pf-n" autocomplete="name" maxlength="120" value="${esc(f.full_name || '')}" data-nd="full_name">
  <label for="pf-a">Apelido (como aparece nos times)</label><input type="text" id="pf-a" maxlength="40" value="${esc(f.nickname || '')}" data-nd="nickname">
  <label>Posição</label><div class="chips">${POSN.map(p => `<button class="chip ${f.position === p ? 'on' : ''}" data-a="n:fpos" data-v="${p}">${p}</button>`).join('')}</div>
  <label for="pf-w">WhatsApp</label><input type="text" id="pf-w" inputmode="tel" maxlength="20" placeholder="(48) 99999-0000" value="${esc(f.whatsapp || '')}" data-nd="whatsapp"><small>Só administradores e tesoureiros dos seus grupos veem.</small>
  ${first ? `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:16px"><input type="checkbox" ${f.terms ? 'checked' : ''} data-nd="terms"> <span>Li e aceito os <a href="termos.html" target="_blank">Termos de Uso</a> e a <a href="privacidade.html" target="_blank">Política de Privacidade</a>.</span></label>` : ''}
  <button class="pri" style="width:100%;margin-top:14px" data-a="n:saveprof">${first ? 'Concluir cadastro' : 'Salvar perfil'}</button>`;
}
const cadastroView = () => head('Complete seu cadastro') + `<main><p class="mut">Falta pouco. Esses dados aparecem para os participantes dos seus grupos.</p>${profileForm(true)}<button class="ghost" style="width:100%;margin-top:8px" data-a="n:signout">Sair</button></main>`;
const recoveryView = () => head('Nova senha') + `<main><label for="np1">Nova senha (mínimo 8 caracteres)</label><input type="password" id="np1" data-nd="p1" style="width:100%;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;background:var(--card);min-height:44px"><label for="np2">Repita a nova senha</label><input type="password" id="np2" data-nd="p2" style="width:100%;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;background:var(--card);min-height:44px"><button class="pri" style="width:100%;margin-top:12px" data-a="n:newpass">Salvar nova senha</button></main>`;

function perfilView() {
  return head('Meu perfil', 'home') + `<main>${profileForm(false)}
  <h2>Meus grupos</h2><small>O apelido do perfil é só a sugestão inicial. Em cada grupo você pode ter um apelido diferente.</small>${N.groups.length ? N.groups.map(x => `<div class="card"><div class="row">${crest(x.groups.crest_path, x.groups.name, 1)}<span class="sp"><b>${esc(x.groups.name)}</b></span>${bd(x.status === 'pendente' ? 'aguardando aprovação' : ROLE[x.role])}</div>${x.status === 'pendente' ? '' : `<div class="row" style="margin-top:8px"><input type="text" id="gn-${x.group_id}" class="sp" maxlength="40" value="${esc(x.display_name || '')}" aria-label="Apelido em ${esc(x.groups.name)}"><button data-a="n:gname" data-id="${x.group_id}">Salvar apelido</button></div>`}</div>`).join('') : '<p class="mut">Você ainda não participa de nenhum grupo.</p>'}
  <h2>Conta</h2><button style="width:100%" data-a="n:signout">Sair da conta</button>
  <button class="dng ${N.dcf ? 'on' : ''}" style="width:100%;margin-top:10px" data-a="n:delacc">${N.dcf ? 'Toque de novo para excluir a conta' : 'Excluir minha conta'}</button>
  <small>Ao excluir, seu perfil, foto e WhatsApp são apagados. Suas estatísticas continuam nos grupos como jogador sem conta.</small>${legal}</main>`;
}

function conviteView() {
  const i = N.invInfo, already = i && N.groups.find(x => x.group_id === i.group_id);
  return head('Convite', 'home') + `<main>${i ? `<div style="text-align:center;margin:20px 0">${i.crest_path ? `<img src="${esc(pub('crests', i.crest_path))}" alt="" style="width:110px;height:110px;object-fit:contain">` : ''}<h2>${esc(i.group_name)}</h2><p class="mut">Você foi convidado para participar deste grupo no DAZUM.</p></div>` +
    (already ? `<div class="note">${already.status === 'pendente' ? 'Seu pedido já foi enviado. Aguarde a aprovação de um administrador.' : 'Você já participa deste grupo.'}</div><button class="pri" style="width:100%" data-a="n:home">Ir para o início</button>`
      : `<button class="pri" style="width:100%" data-a="n:join">Pedir para entrar</button><small>Um administrador do grupo precisa aprovar o seu pedido.</small>`)
    : `<div class="note">Este convite é inválido ou expirou. Peça um link novo ao administrador do grupo.</div><button class="pri" style="width:100%" data-a="n:home">Ir para o início</button>`}</main>`;
}

function memberEdit(m) {
  const f = N.f, r = N.rat[m.id];
  return `<div class="card"><label for="me-n" style="margin-top:0">Nome no grupo</label><input type="text" id="me-n" maxlength="40" value="${esc(f.display_name)}" data-nd="display_name">
  <div class="row" style="margin-top:10px"><label style="margin:0" for="me-p">Posição</label><select id="me-p" style="width:auto" data-nd="position">${POSN.map(p => `<option ${f.position === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
  <label style="margin:0" for="me-r">Papel</label><select id="me-r" style="width:auto" data-nd="role" ${m.user_id ? '' : 'disabled'}>${Object.keys(ROLE).map(k => `<option value="${k}" ${f.role === k ? 'selected' : ''}>${ROLE[k]}</option>`).join('')}</select></div>
  ${m.user_id ? '' : '<small>Jogador sem conta: o papel só pode mudar depois que ele criar a conta.</small>'}
  <div class="row" style="margin-top:10px"><button class="chip ${f.mensalista ? 'on' : ''}" data-a="n:fflag" data-v="mensalista">${f.mensalista ? 'Mensalista' : 'Avulso'}</button>${!f.mensalista && f.position === 'GK' ? `<button class="chip ${f.aluguel ? 'on' : ''}" data-a="n:fflag" data-v="aluguel">Aluguel</button>` : ''}<button class="chip ${f.status === 'ativo' ? 'on' : ''}" data-a="n:fflag" data-v="status">${f.status === 'ativo' ? 'Ativo' : 'Inativo'}</button>
  <span class="nt"><small>Nota adm.</small><button class="ic" data-a="n:fnota" data-d="-0.5" aria-label="Diminuir nota">−</button><b>${f.rating == null ? '–' : String(f.rating).replace('.', ',')}</b><button class="ic" data-a="n:fnota" data-d="0.5" aria-label="Aumentar nota">+</button></span></div>
  <div class="row" style="margin-top:12px"><button class="pri sp" data-a="n:memsave" data-id="${m.id}">Salvar</button><button class="sp" data-a="n:memcancel">Cancelar</button></div>
  ${m.user_id ? '' : `<button style="width:100%;margin-top:8px" data-a="n:claim" data-id="${m.id}">🙋 Este jogador sou eu</button><small>Junta este cadastro à sua conta: você fica com o nome, a posição, a nota e o histórico dele.</small>`}
  <button class="dng ${N.rcf === m.id ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:memdel" data-id="${m.id}">${N.rcf === m.id ? 'Toque de novo para remover do grupo' : 'Remover do grupo'}</button>${r == null ? '' : ''}</div>`;
}

function jogTab() {
  const adm = isAdm(), canWa = adm || myRole() === 'tesoureiro';
  const pend = N.mem.filter(x => x.status === 'pendente'), noAcc = N.mem.filter(x => !x.user_id && x.status !== 'pendente');
  const act = N.mem.filter(x => x.status !== 'pendente').sort((a, b) => (a.status === 'inativo') - (b.status === 'inativo') || (b.mensalista - a.mensalista) || POSN.indexOf(a.position) - POSN.indexOf(b.position) || a.display_name.localeCompare(b.display_name, 'pt-BR'));
  let h = '';
  if (adm && pend.length) h += `<h2>Pedidos para entrar · ${pend.length}</h2>` + pend.map(m => `<div class="card"><div class="row">${avatar(m.profiles && m.profiles.photo_path, m.display_name)}<span class="sp"><b>${esc(m.display_name)}</b><br><small>${esc(m.full_name || '')} · ${m.position}</small></span></div>
    <label for="lk-${m.id}">Já está cadastrado no grupo sem conta?</label><select id="lk-${m.id}"><option value="">Não, é um jogador novo</option>${noAcc.map(x => `<option value="${x.id}">Sim, é o ${esc(x.display_name)}</option>`).join('')}</select>
    <div class="row" style="margin-top:8px"><button class="pri sp" data-a="n:approve" data-id="${m.id}">Aprovar</button><button class="sp dng ${N.rcf === m.id ? 'on' : ''}" data-a="n:reject" data-id="${m.id}">${N.rcf === m.id ? 'Confirmar recusa' : 'Recusar'}</button></div></div>`).join('');
  h += `<h2>Jogadores · ${act.filter(x => x.status === 'ativo').length}</h2>`;
  h += act.map(m => {
    if (N.ed === m.id) return memberEdit(m);
    const wa = m.user_id && canWa && N.cont[m.user_id];
    const inner = `${avatar(m.profiles && m.profiles.photo_path, m.display_name)}<span class="sp"><b>${esc(m.display_name)}</b><span class="bdg">${bd(m.position)}${bd(m.mensalista ? 'mensalista' : 'avulso')}${m.aluguel ? bd('aluguel') : ''}${m.role !== 'jogador' ? bd(ROLE[m.role], 'st-ok') : ''}${m.user_id ? '' : bd('sem conta')}${m.status === 'inativo' ? bd('inativo', 'st-late') : ''}${adm && N.rat[m.id] != null ? bd('nota ' + String(N.rat[m.id]).replace('.', ',')) : ''}${adm && N.fal[m.id] ? bd(N.fal[m.id] + (N.fal[m.id] > 1 ? ' faltas' : ' falta'), 'st-late') : ''}</span>${wa ? `<a class="wa" href="${esc(waLink(wa))}" target="_blank" rel="noopener">WhatsApp ${esc(wa)}</a>` : ''}</span>${adm ? '<span class="mut">✎</span>' : ''}`;
    return adm ? `<button class="card mrow" data-a="n:memedit" data-id="${m.id}">${inner}</button>` : `<div class="card mrow">${inner}</div>`;
  }).join('');
  if (adm) h += `<h3>Cadastrar jogador sem conta</h3><small>Para avulsos, goleiros de aluguel ou quem ainda não instalou o app. Quando a pessoa criar a conta, você liga ao cadastro na aprovação.</small>
    <div class="row" style="margin-top:6px"><input type="text" id="nm-n" class="sp" maxlength="40" placeholder="Nome ou apelido" aria-label="Nome do jogador"><select id="nm-p" style="width:auto" aria-label="Posição">${POSN.map(p => `<option ${p === 'MEI' ? 'selected' : ''}>${p}</option>`).join('')}</select><label style="margin:0;font-weight:400"><input type="checkbox" id="nm-m"> Mensalista</label><button class="pri" data-a="n:memadd">Adicionar</button></div>`;
  return h;
}

function convTab() {
  return `<h2>Links de convite</h2><small>Envie o link no grupo do WhatsApp. Cada pessoa cria a conta, pede para entrar e você aprova em Jogadores.</small>
  <button class="pri" style="width:100%;margin:10px 0" data-a="n:invnew">Criar link de convite</button>` +
    (N.inv.length ? N.inv.map(i => { const l = BASE + '?convite=' + i.code; return `<div class="card"><div class="lnk">${esc(l)}</div><small>Criado em ${new Date(i.created_at).toLocaleDateString('pt-BR')}</small><div class="row" style="margin-top:8px"><button class="pri sp" data-a="n:invshare" data-v="${esc(i.code)}">Compartilhar</button><button class="sp" data-a="n:invcopy" data-v="${esc(i.code)}">Copiar</button><button class="sp dng" data-a="n:invoff" data-id="${i.id}">Desativar</button></div></div>`; }).join('') : '<p class="mut">Nenhum link ativo.</p>');
}

function cfgTab() {
  const g = N.g, f = N.f, loc = (typeof D !== 'undefined' && D.groups) || [];
  return `<h2>Grupo</h2><div class="card">
  <div style="text-align:center">${g.crest_path ? `<img src="${esc(pub('crests', g.crest_path))}" alt="Escudo" style="width:110px;height:110px;object-fit:contain">` : '<p class="mut">Sem escudo</p>'}
  <div class="row" style="justify-content:center;margin-top:6px"><label class="pc" style="display:inline-flex;align-items:center;cursor:pointer;margin:0;font-weight:600;border:1px solid var(--bd);background:var(--card2)">🛡️ ${g.crest_path ? 'Trocar escudo' : 'Enviar escudo'}<input type="file" accept="image/png,image/jpeg,image/webp" data-nf="crest" style="display:none"></label>${g.crest_path ? '<button class="ghost" data-a="n:rmcrest">Remover</button>' : ''}</div><small>Use PNG com fundo transparente para ficar melhor.</small></div>
  <label for="gc-n">Nome do grupo</label><input type="text" id="gc-n" maxlength="60" value="${esc(f.name)}" data-nd="name">
  <label>Tipo de campo</label><div class="chips">${['Society', 'Campo', 'Futsal'].map(t => `<button class="chip ${f.field_type === t ? 'on' : ''}" data-a="n:ftipo" data-v="${t}">${t}</button>`).join('')}</div>
  <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:16px"><input type="checkbox" ${f.ranking_open ? 'checked' : ''} data-nd="ranking_open"><span><b>Ranking aberto</b><br><small>Desmarcado: cada jogador vê só os próprios números, sem a posição no ranking. Administradores sempre veem tudo.</small></span></label>
  <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:12px"><input type="checkbox" ${f.cash_visible ? 'checked' : ''} data-nd="cash_visible"><span><b>Jogadores veem o saldo do caixa</b><br><small>Cada jogador sempre vê as próprias cobranças.</small></span></label>
  <button class="pri" style="width:100%;margin-top:14px" data-a="n:gsave">Salvar</button></div>
  <h2>Agenda e lista de presença</h2><div class="card"><small>O padrão da pelada semanal. Com a criação automática ligada, o app cria a próxima pelada sozinho com estes horários. Para exceções, crie ou edite a pelada na aba Pelada.</small>
  ${[['g', 'Dia e hora do jogo'], ['o', 'Abertura da lista'], ['c', 'Prazo para confirmar']].map(([k, l]) => `<label for="ag-${k}w">${l}</label><div class="row" style="flex-wrap:nowrap"><select id="ag-${k}w" data-nd="${k}w"><option value="">${k === 'g' ? 'Não definido' : k === 'o' ? 'Assim que for criada' : 'Até o início do jogo'}</option>${DIAS.map((d, i) => `<option value="${i}" ${String(f[k + 'w']) === String(i) ? 'selected' : ''}>${d}</option>`).join('')}</select><input type="time" id="ag-${k}t" value="${esc(f[k + 't'] || '')}" data-nd="${k}t" style="width:118px;flex:none"></div>`).join('')}
  <small>Exemplos: abre domingo 18:00 e o prazo é quarta 23:59 (meia-noite do dia anterior) ou quinta 12:00 (meio-dia do dia do jogo).</small>
  <div class="row" style="margin-top:4px"><div class="sp"><label for="ag-ll">Vagas de linha</label><input type="text" id="ag-ll" inputmode="numeric" placeholder="sem limite" value="${esc(f.ll == null ? '' : f.ll)}" data-nd="ll"></div><div class="sp"><label for="ag-gl">Vagas de goleiro</label><input type="text" id="ag-gl" inputmode="numeric" placeholder="sem limite" value="${esc(f.gl == null ? '' : f.gl)}" data-nd="gl"></div></div>
  <small>Mensalistas entram direto enquanto houver vaga; com a lista cheia, vão para a espera na frente dos avulsos e sobem sozinhos quando alguém desiste. Avulsos sempre vão para a espera e são liberados por um administrador.</small>
  <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:14px"><input type="checkbox" ${f.auto ? 'checked' : ''} data-nd="auto"><span><b>Criar a pelada da semana automaticamente</b></span></label>
  <button class="pri" style="width:100%;margin-top:12px" data-a="n:agsave">Salvar agenda</button></div>
  <h2>Importar jogadores</h2><div class="card"><small>Traz os jogadores de uma pelada deste aparelho (ou de um arquivo de backup) para este grupo, com posição, mensalista/avulso, aluguel e nota. Jogadores já importados são ignorados. Se você estiver na lista, depois abra o seu cadastro antigo em Jogadores e toque em "Este jogador sou eu". O backup completo fica guardado para importarmos partidas e financeiro na próxima etapa.</small>
  ${loc.length ? `<label for="im-g">Pelada deste aparelho</label><select id="im-g">${loc.map(x => `<option value="${esc(x.id)}">${esc(x.name)} · ${x.players.length} jogadores</option>`).join('')}</select><button class="pri" style="width:100%;margin-top:8px" data-a="n:import">Importar jogadores</button>` : ''}
  <label for="im-f">${loc.length ? 'Ou a partir de um arquivo de backup (.json)' : 'Arquivo de backup (.json)'}</label><input type="file" id="im-f" accept=".json,application/json,text/plain" data-nf="import"></div>
  <h2>Zona de perigo</h2><button class="dng ${N.gdcf ? 'on' : ''}" style="width:100%" data-a="n:gdel">${N.gdcf ? 'Toque de novo para excluir o grupo e todos os dados' : 'Excluir grupo'}</button>`;
}

function pelForm() {
  const f = N.pf, edit = N.pform === 'edit';
  const dt = (k, l) => `<div class="sp"><label for="pf-${k}d">${l}</label><div class="row" style="flex-wrap:nowrap"><input type="date" id="pf-${k}d" value="${esc(f[k + 'd'] || '')}" data-nd="pf.${k}d"><input type="time" id="pf-${k}t" value="${esc(f[k + 't'] || '')}" data-nd="pf.${k}t" style="width:118px;flex:none"></div></div>`;
  return `<div class="card"><h3 style="margin-top:0">${edit ? 'Editar esta pelada' : 'Nova pelada'}</h3>
  ${dt('s', 'Dia e hora do jogo')}${dt('o', 'Abertura da lista')}${dt('c', 'Prazo para confirmar')}
  <div class="row" style="margin-top:4px"><div class="sp"><label for="pf-ll">Vagas de linha</label><input type="text" id="pf-ll" inputmode="numeric" placeholder="sem limite" value="${esc(f.ll == null ? '' : f.ll)}" data-nd="pf.ll"></div><div class="sp"><label for="pf-gl">Vagas de goleiro</label><input type="text" id="pf-gl" inputmode="numeric" placeholder="sem limite" value="${esc(f.gl == null ? '' : f.gl)}" data-nd="pf.gl"></div></div>
  <div class="row" style="margin-top:12px"><button class="pri sp" data-a="n:psave">${edit ? 'Salvar alterações' : 'Criar pelada'}</button><button class="sp" data-a="n:pformx">Cancelar</button></div>
  ${edit ? `<button class="dng ${N.pdcf ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:pdel">${N.pdcf ? 'Toque de novo para excluir a pelada e a lista' : 'Excluir esta pelada'}</button>` : ''}</div>`;
}

function pelTab() {
  const adm = isAdm(), p = N.pel.find(x => x.id === N.pid), now = Date.now();
  let h = '';
  const pend = N.mem.filter(m => m.status === 'pendente').length;
  if (adm && pend) h += `<button class="card warnbox gbtn" data-a="n:tab" data-v="jog"><span class="sp"><b>🙋 ${pend} ${pend > 1 ? 'pedidos' : 'pedido'} para entrar no grupo</b><br><small>Toque para aprovar em Jogadores.</small></span><span class="mut">›</span></button>`;
  if (adm && N.nts.length) h += `<div class="card warnbox"><b>⚠️ Avisos · ${N.nts.length}</b>${N.nts.map(n => `<div class="row" style="margin-top:8px;flex-wrap:nowrap"><span class="sp"><small>${esc(n.message)}</small></span><button class="ghost" style="min-height:36px" data-a="n:ntseen" data-id="${n.id}">Visto</button></div>`).join('')}</div>`;
  if (N.pel.length > 1) h += `<div class="row" style="margin:6px 0"><label for="psel" style="margin:0">Pelada</label><select id="psel" class="sp" data-np="sel">${N.pel.map(x => `<option value="${x.id}" ${x.id === N.pid ? 'selected' : ''}>${esc(whenShort(x.starts_at))}</option>`).join('')}</select></div>`;
  if (adm) h += N.pform ? pelForm() : `<div class="row" style="margin:6px 0"><button class="sp" data-a="n:pformnew">＋ Nova pelada</button>${p ? '<button class="sp" data-a="n:pformedit">✎ Editar esta pelada</button>' : ''}</div>`;
  if (!p) return h + `<div class="note">Nenhuma pelada marcada. ${adm ? 'Crie uma pelada acima ou configure a agenda semanal em Configurações para o app criar sozinho.' : 'Aguarde um administrador marcar a próxima.'}</div>`;

  const st = new Date(p.starts_at).getTime(), op = new Date(p.opens_at).getTime(), cl = new Date(p.closes_at).getTime();
  const phase = now < op ? `🔒 A lista abre ${whenShort(p.opens_at)} (em ${until(p.opens_at)})` : now <= cl ? `✅ Lista aberta · confirmações até ${whenShort(p.closes_at)}` : now < st ? `⏰ Prazo de confirmação encerrado` : `🏁 Pelada realizada`;
  const by = id => N.mem.find(m => m.id === id) || {display_name: '?', position: 'MEI'};
  const conf = N.pres.filter(r => r.status === 'confirmado').sort((a, b) => new Date(a.queued_at) - new Date(b.queued_at));
  const confL = conf.filter(r => r.slot === 'linha'), confG = conf.filter(r => r.slot === 'gk');
  const esp = N.pres.filter(r => r.status === 'espera').sort((a, b) => (a.kind === 'avulso') - (b.kind === 'avulso') || new Date(a.queued_at) - new Date(b.queued_at));
  const fora = N.pres.filter(r => r.status === 'fora');
  const answered = new Set(N.pres.map(r => r.member_id));
  const semResp = N.mem.filter(m => m.status === 'ativo' && !answered.has(m.id)).sort((a, b) => (b.mensalista - a.mensalista) || a.display_name.localeCompare(b.display_name, 'pt-BR'));
  const lim = (n, l) => l == null ? `${n}` : `${n}/${l}`;

  h += `<div class="card pcard"><div class="big2">${esc(whenLong(p.starts_at))}</div><small>${esc(N.g.field_type)}</small><div class="phase">${phase}</div>
  <div class="vagas">${bd('Linha ' + lim(confL.length, p.line_limit))}${bd('Goleiros ' + lim(confG.length, p.gk_limit))}${esp.length ? bd('Espera ' + esp.length, 'st-late') : ''}</div>`;

  const me = N.mem.find(m => m.user_id === N.uid && m.status === 'ativo');
  if (me && now < st + 6 * 3600e3) {
    const r = N.pres.find(x => x.member_id === me.id), s0 = r ? r.status : null, locked = now < op && !adm, closed = now > cl && !adm;
    const pos = esp.findIndex(x => x.member_id === me.id) + 1;
    const msg = s0 === 'confirmado' ? '✔ Você está confirmado.' : s0 === 'espera' ? `⏳ Você está na lista de espera (${pos}º).${me.mensalista ? ' Se abrir vaga, você entra automaticamente.' : ' Avulsos são liberados por um administrador.'}` : s0 === 'fora' ? 'Você marcou que não vai.' : 'Você ainda não respondeu.';
    h += `<div class="phase" style="margin-top:12px">${msg}</div><div class="me">` +
      (s0 === 'confirmado' || s0 === 'espera' ? `<button class="no on" data-a="n:pno">${s0 === 'espera' ? 'Sair da espera' : 'Desistir'}</button>`
        : `<button class="yes on" data-a="n:pyes" ${locked || closed ? 'disabled' : ''}>✔ Vou jogar</button>${s0 === 'fora' ? '' : `<button class="no" data-a="n:pno" ${locked ? 'disabled' : ''}>Não vou</button>`}`) + `</div>` +
      (!me.mensalista && !s0 ? '<small>Como avulso, você entra na lista de espera e um administrador libera a sua vaga.</small>' : '') +
      (closed && s0 !== 'confirmado' && s0 !== 'espera' ? '<small>O prazo terminou. Para entrar agora, fale com um administrador.</small>' : '');
  }
  h += `</div>`;
  if (adm && conf.length) h += `<button class="sp" style="width:100%" data-a="n:tolocal">🎲 Levar confirmados para o sorteio (pelada deste aparelho)</button>`;

  const after = now >= st;
  const row = (r, i, m0) => {
    const m = m0 || by(r.member_id), pos = (r && r.position) || m.position, open = adm && N.pa === m.id, falta = N.falP[N.pid + '|' + m.id];
    const b = `${bd(pos)}${(r ? r.kind === 'avulso' : !m.mensalista) ? bd('avulso') : ''}${r && r.late_cancel ? bd('desistiu após o prazo', 'st-late') : ''}${adm && falta ? bd('faltou', 'st-late') : ''}${adm && N.fal[m.id] && !falta ? bd(N.fal[m.id] + (N.fal[m.id] > 1 ? ' faltas' : ' falta')) : ''}`;
    const inner = `${i ? `<span class="num">${i}</span>` : ''}${avatar(m.profiles && m.profiles.photo_path, m.display_name)}<span class="sp"><b>${esc(m.display_name)}</b><span class="bdg">${b}</span></span>${adm ? '<span class="mut">⋯</span>' : ''}`;
    let out = adm ? `<button class="card prow" style="width:100%;text-align:left;font-weight:400" data-a="n:pa" data-id="${m.id}">${inner}</button>` : `<div class="card prow">${inner}</div>`;
    if (open) out += `<div class="apanel">${[['confirmado', 'Confirmar'], ['espera', 'Espera'], ['fora', 'Fora'], ['limpar', 'Sem resposta']].map(([k, l]) => `<button class="${r && r.status === k ? 'pri' : ''}" data-a="n:pset" data-id="${m.id}" data-v="${k}">${l}</button>`).join('')}
      ${r ? `<select data-np="pos" data-id="${m.id}" aria-label="Posição nesta pelada">${POSN.map(o => `<option ${pos === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : ''}
      ${after && r && r.status === 'confirmado' ? `<button class="${falta ? 'dng on' : 'dng'}" data-a="n:pfalta" data-id="${m.id}">${falta ? 'Faltou ✓' : 'Marcar falta'}</button>` : ''}</div>`;
    return out;
  };
  const sec = (t, cls, L, num) => L.length ? `<div class="seg"><i class="${cls}"></i>${t} · ${L.length}</div>` + L.map((r, i) => row(r, num ? i + 1 : 0)).join('') : '';
  h += sec('Confirmados · linha', 'd-in', confL, true) + sec('Confirmados · goleiros', 'd-in', confG, true) + sec('Lista de espera', 'd-wait', esp, true) + sec('Fora', 'd-out', fora, false);
  if (semResp.length) h += `<details style="margin-top:14px" ${adm ? 'open' : ''}><summary><b>Ainda não responderam · ${semResp.length}</b></summary>${semResp.map(m => row(null, 0, m)).join('')}</details>`;
  if (adm && after) h += `<p><small>Depois do jogo, toque em quem faltou e use "Marcar falta". As faltas ficam no histórico do jogador (só administradores veem) e não geram cobrança de avulso.</small></p>`;
  if (N.warn) h += `<div class="ov"><div class="box"><h2 style="margin-top:0">Desistir depois do prazo?</h2><p>O prazo de confirmação desta pelada já terminou. A desistência agora pode gerar punição, conforme as regras do grupo.</p><p><b>Antes de confirmar, avise alguém da diretoria.</b> Os administradores serão notificados da sua desistência.</p><div class="row"><button class="sp" data-a="n:warnx">Voltar</button><button class="sp dng on" data-a="n:pnook">Confirmar desistência</button></div></div></div>`;
  return h;
}

function grupoView() {
  const g = N.g, adm = isAdm(), tabs = [['pel', '📅', 'Pelada'], ['jog', '👥', 'Jogadores']].concat(adm ? [['conv', '🔗', 'Convites'], ['cfg', '⚙️', 'Ajustes']] : []);
  if (!g) return head('Carregando…', 'home') + '<main><p class="mut">Carregando o grupo…</p></main>';
  const t = tabs.find(x => x[0] === N.tab) ? N.tab : 'pel';
  return `<header><button class="ib" data-a="n:home" aria-label="Voltar">‹</button>${crest(g.crest_path, g.name, 1)}<h1>${esc(g.name)}</h1><span class="badge" style="background:transparent;color:#cfd8d3;border-color:rgba(255,255,255,.25)">${esc(ROLE[myRole()] || '')}</span></header><main>` +
    `<div class="tabs">${tabs.map(([k, i, l]) => `<button class="${t === k ? 'on' : ''}" data-a="n:tab" data-v="${k}"><span class="ti">${i}</span>${l}${(k === 'pel' && adm && N.nts.length) || (k === 'jog' && adm && N.mem.some(m => m.status === 'pendente')) ? ' •' : ''}</button>`).join('')}</div>` +
    (t === 'conv' ? convTab() : t === 'cfg' ? cfgTab() : t === 'jog' ? jogTab() : pelTab()) +
    (t === 'pel' ? `<p><small>Sorteio, partidas, estatísticas e financeiro online chegam nas próximas etapas. Até lá, use as peladas deste aparelho para o sorteio e o jogo.</small></p>` : '') + '</main>';
}

/* ---------------- início (dentro da tela inicial do app) ---------------- */
function homeBlock() {
  if (N.off) return '';
  if (!N.uid) return `<div class="card row"><span class="sp"><b>Grupos online</b><br><small>Entre na sua conta para acessar os grupos.</small></span><button class="pri" data-a="n:tologin">Entrar</button></div>`;
  const me = N.me || {};
  return `<button class="card gbtn" data-a="n:perfil">${avatar(me.photo_path, me.nickname)}<span class="sp"><b>${esc(me.nickname || 'Meu perfil')}</b><br><small>${esc(me.full_name || '')}</small></span><span class="mut">Meu perfil ›</span></button>
  <h2>Grupos online</h2>` + (N.groups.length ? N.groups.map(x => `<button class="card gbtn" data-a="n:open" data-id="${x.group_id}" ${x.status === 'pendente' ? 'disabled' : ''}>${crest(x.groups.crest_path, x.groups.name)}<span class="sp"><b>${esc(x.groups.name)}</b><br><small>${esc(x.groups.field_type)} · ${x.status === 'pendente' ? 'aguardando aprovação' : ROLE[x.role]}</small></span><span class="mut">›</span></button>`).join('') : '<p class="mut">Você ainda não participa de nenhum grupo online. Peça o link de convite ao administrador.</p>') +
    (N.owner ? `<div class="row" style="margin-top:8px"><input type="text" id="ng-n" class="sp" maxlength="60" placeholder="Nome do novo grupo" aria-label="Nome do novo grupo"><button class="pri" data-a="n:gcreate">Criar grupo online</button></div>` : '');
}

/* ---------------- ações ---------------- */
async function act(a, el) {
  const d = el.dataset, f = N.f;
  if (a !== 'delacc') N.dcf = false;
  if (a !== 'gdel') N.gdcf = false;
  if (!['memdel', 'reject'].includes(a)) N.rcf = null;
  switch (a) {
    case 'google': N.msg = ''; localStorage.removeItem('dazum-skip'); return run(async () => { const r = await N.sb.auth.signInWithOAuth({provider: 'google', options: {redirectTo: BASE}}); if (r.error) throw r.error; });
    case 'mode': N.mode = d.v; N.msg = ''; return draw();
    case 'signin': return run(async () => {
      if (!f.email || !f.pass) return toast('Informe email e senha');
      const r = await N.sb.auth.signInWithPassword({email: f.email.trim(), password: f.pass});
      if (r.error) { const m = r.error.message || ''; throw new Error(/confirm/i.test(m) ? 'Confirme o seu email antes de entrar. Procure a mensagem na sua caixa de entrada.' : /invalid/i.test(m) ? 'Email ou senha incorretos.' : m); }
    });
    case 'signup': return run(async () => {
      if (!f.name || !f.email || !f.pass) return toast('Preencha nome, email e senha');
      if (f.pass.length < 8) return toast('A senha precisa ter pelo menos 8 caracteres');
      const r = await N.sb.auth.signUp({email: f.email.trim(), password: f.pass, options: {emailRedirectTo: BASE, data: {full_name: f.name.trim()}}});
      if (r.error) throw r.error;
      if (!r.data.session) { N.msg = 'Enviamos um email de confirmação para ' + f.email.trim() + '. Abra o link do email para ativar a conta.'; N.mode = 'entrar'; }
    });
    case 'reset': return run(async () => {
      if (!f.email) return toast('Informe o seu email');
      const r = await N.sb.auth.resetPasswordForEmail(f.email.trim(), {redirectTo: BASE});
      if (r.error) throw r.error;
      N.msg = 'Se existir uma conta com esse email, enviamos um link para criar uma nova senha.'; N.mode = 'entrar';
    });
    case 'newpass': return run(async () => {
      if (!f.p1 || f.p1.length < 8) return toast('A senha precisa ter pelo menos 8 caracteres');
      if (f.p1 !== f.p2) return toast('As senhas não são iguais');
      const r = await N.sb.auth.updateUser({password: f.p1}); if (r.error) throw r.error;
      toast('Senha atualizada'); N.f = {}; await afterLogin(r.data.user);
    });
    case 'skip': N.skip = true; localStorage.setItem('dazum-skip', '1'); N.gate = null; return draw();
    case 'tologin': N.skip = false; localStorage.removeItem('dazum-skip'); N.gate = 'login'; N.f = {}; return draw();
    case 'signout': return run(async () => { await N.sb.auth.signOut(); });
    case 'fpos': f.position = d.v; return draw();
    case 'saveprof': return run(async () => {
      const fn = (f.full_name || '').trim(), nk = (f.nickname || '').trim(), wa = (f.whatsapp || '').trim();
      if (!fn || !nk) return toast('Preencha nome completo e apelido');
      if (wa && !/^[0-9+() -]{8,20}$/.test(wa)) return toast('WhatsApp inválido. Use só números, espaços, parênteses, + e -');
      const first = N.gate === 'cadastro';
      if (first && !f.terms) return toast('Aceite os Termos de Uso e a Política de Privacidade');
      const up = {full_name: fn, nickname: nk, position: f.position};
      if (first) up.terms_accepted_at = new Date().toISOString();
      const r = await N.sb.from('profiles').update(up).eq('id', N.uid).select().single(); if (r.error) throw r.error;
      const c = await N.sb.from('profile_contacts').update({whatsapp: wa || null}).eq('user_id', N.uid); if (c.error) throw c.error;
      N.me = r.data; N.wa = wa; toast(first ? 'Cadastro concluído' : 'Perfil salvo');
      if (first) { N.gate = null; const code = localStorage.getItem('dazum-convite'); if (code) await openInvite(code); }
    });
    case 'rmphoto': return run(async () => {
      const old = N.me.photo_path; const r = await N.sb.from('profiles').update({photo_path: null}).eq('id', N.uid); if (r.error) throw r.error;
      N.me.photo_path = null; if (old) await N.sb.storage.from('avatars').remove([old]);
    });
    case 'delacc': if (!N.dcf) { N.dcf = true; return draw(); } N.dcf = false; return run(async () => {
      const ls = await N.sb.storage.from('avatars').list(N.uid);
      if (ls.data && ls.data.length) await N.sb.storage.from('avatars').remove(ls.data.map(x => N.uid + '/' + x.name));
      const r = await N.sb.rpc('delete_my_account'); if (r.error) throw r.error;
      await N.sb.auth.signOut(); toast('Conta excluída');
    });
    case 'home': unsubscribe(); N.v = null; N.g = null; N.ed = null; N.pid = null; N.pform = null; N.pa = null; N.warn = false; localStorage.removeItem('dazum-convite'); V.v = 'home'; return run(loadGroups);
    case 'perfil': N.v = 'perfil'; N.f = {full_name: N.me.full_name, nickname: N.me.nickname, position: N.me.position, whatsapp: N.wa}; return draw();
    case 'join': return run(async () => {
      const r = await N.sb.rpc('join_group', {p_code: N.invCode}); if (r.error) throw r.error;
      localStorage.removeItem('dazum-convite'); await loadGroups(); toast('Pedido enviado. Aguarde a aprovação.');
    });
    case 'gcreate': { const n = ($('#ng-n').value || '').trim(); if (n.length < 2) return toast('Digite o nome do grupo');
      return run(async () => { const r = await N.sb.rpc('create_group', {p_name: n, p_field_type: 'Society'}); if (r.error) throw r.error;
        await loadGroups(); N.gid = r.data; N.v = 'grupo'; N.tab = 'cfg'; await loadGroup(); setCfg(); toast('Grupo criado'); }); }
    case 'open': N.gid = d.id; N.v = 'grupo'; N.tab = 'pel'; N.g = null; N.ed = null; N.pid = null; N.pform = null; N.pa = null; draw(); return run(async () => { await loadGroup(); setCfg(); subscribe(); });
    case 'tab': N.tab = d.v; N.ed = null; N.pa = null; if (d.v === 'cfg') setCfg(); return draw();
    case 'pyes': return run(async () => {
      const r = await N.sb.rpc('set_presence', {p_pelada: N.pid, p_going: true}); if (r.error) throw r.error;
      await loadPres(); toast(r.data === 'confirmado' ? 'Presença confirmada' : 'Você entrou na lista de espera');
    });
    case 'pno': { const p = N.pel.find(x => x.id === N.pid), me = N.mem.find(m => m.user_id === N.uid), r = me && N.pres.find(x => x.member_id === me.id);
      if (r && r.status === 'confirmado' && Date.now() > new Date(p.closes_at).getTime() && !isAdm()) { N.warn = true; return draw(); } }
    // segue
    case 'pnook': N.warn = false; return run(async () => {
      const r = await N.sb.rpc('set_presence', {p_pelada: N.pid, p_going: false}); if (r.error) throw r.error;
      await loadPres(); toast('Presença atualizada');
    });
    case 'warnx': N.warn = false; return draw();
    case 'pa': N.pa = N.pa === d.id ? null : d.id; return draw();
    case 'pset': return run(async () => {
      const r = await N.sb.rpc('admin_presence', {p_pelada: N.pid, p_member: d.id, p_status: d.v, p_position: null}); if (r.error) throw r.error;
      N.pa = null; await loadPres();
    });
    case 'pfalta': return run(async () => {
      const on = !N.falP[N.pid + '|' + d.id];
      const r = await N.sb.rpc('set_absent', {p_pelada: N.pid, p_member: d.id, p_absent: on}); if (r.error) throw r.error;
      await loadPeladas(); toast(on ? 'Falta registrada' : 'Falta removida');
    });
    case 'ntseen': return run(async () => {
      const r = await N.sb.from('admin_notices').update({seen: true}).eq('id', d.id); if (r.error) throw r.error;
      N.nts = N.nts.filter(x => x.id !== d.id);
    });
    case 'pformnew': { const g = N.g, today = spParts(Date.now()), gt = g.game_time ? String(g.game_time).slice(0, 5) : '21:00';
      N.pf = {sd: today.d, st: gt, od: today.d, ot: today.t, cd: today.d, ct: gt, ll: g.line_limit, gl: g.gk_limit}; N.pform = 'new'; N.pdcf = false; return draw(); }
    case 'pformedit': { const p = N.pel.find(x => x.id === N.pid), a = spParts(p.starts_at), o = spParts(p.opens_at), c = spParts(p.closes_at);
      N.pf = {sd: a.d, st: a.t, od: o.d, ot: o.t, cd: c.d, ct: c.t, ll: p.line_limit, gl: p.gk_limit}; N.pform = 'edit'; N.pdcf = false; return draw(); }
    case 'pformx': N.pform = null; N.pdcf = false; return draw();
    case 'psave': { const f2 = N.pf;
      if (!f2.sd || !f2.st || !f2.od || !f2.ot || !f2.cd || !f2.ct) return toast('Preencha todas as datas e horários');
      const row = {starts_at: toTs(f2.sd, f2.st), opens_at: toTs(f2.od, f2.ot), closes_at: toTs(f2.cd, f2.ct), line_limit: intOrNull(f2.ll, 1), gk_limit: intOrNull(f2.gl, 0)};
      if (row.opens_at > row.closes_at) return toast('A abertura precisa ser antes do prazo');
      return run(async () => {
        let r;
        if (N.pform === 'edit') r = await N.sb.from('peladas').update(row).eq('id', N.pid);
        else { r = await N.sb.from('peladas').insert(Object.assign({group_id: N.gid, created_by: N.uid}, row)).select().single(); if (!r.error) N.pid = r.data.id; }
        if (r.error) throw r.error.code === '23505' ? new Error('Já existe uma pelada neste mesmo dia e horário.') : r.error;
        N.pform = null; await loadPeladas(); toast('Pelada salva');
      }); }
    case 'pdel': if (!N.pdcf) { N.pdcf = true; return draw(); } N.pdcf = false; return run(async () => {
      const r = await N.sb.from('peladas').delete().eq('id', N.pid); if (r.error) throw r.error;
      N.pform = null; N.pid = null; await loadPeladas(); toast('Pelada excluída');
    });
    case 'tolocal': return toLocal();
    case 'agsave': { const f2 = N.f, wd = v => v === '' || v == null ? null : Number(v), tm = v => v ? v : null;
      const up = {game_weekday: wd(f2.gw), game_time: tm(f2.gt), open_weekday: wd(f2.ow), open_time: tm(f2.ot), close_weekday: wd(f2.cw), close_time: tm(f2.ct),
        line_limit: intOrNull(f2.ll, 1), gk_limit: intOrNull(f2.gl, 0), auto_pelada: !!f2.auto};
      if ((up.game_weekday == null) !== (up.game_time == null)) return toast('Escolha o dia e o horário do jogo');
      if ((up.open_weekday == null) !== (up.open_time == null)) return toast('Escolha o dia e o horário da abertura');
      if ((up.close_weekday == null) !== (up.close_time == null)) return toast('Escolha o dia e o horário do prazo');
      if (up.auto_pelada && up.game_weekday == null) return toast('Defina o dia e o horário do jogo para criar automaticamente');
      return run(async () => {
        const r = await N.sb.from('groups').update(up).eq('id', N.gid); if (r.error) throw r.error;
        await loadGroup(); setCfg(); toast(up.auto_pelada && N.pel.length ? 'Agenda salva. A próxima pelada já está na aba Pelada.' : 'Agenda salva');
      }); }
    case 'gname': { const v = (($('#gn-' + d.id) || {}).value || '').trim(); if (!v) return toast('Digite o apelido');
      return run(async () => { const r = await N.sb.rpc('set_my_group_name', {p_group: d.id, p_name: v}); if (r.error) throw r.error; await loadGroups(); toast('Apelido salvo'); }); }
    case 'memedit': { const m = N.mem.find(x => x.id === d.id); N.ed = m.id;
      N.f = {display_name: m.display_name, position: m.position, role: m.role, mensalista: m.mensalista, aluguel: m.aluguel, status: m.status, rating: N.rat[m.id] == null ? null : N.rat[m.id]}; return draw(); }
    case 'memcancel': N.ed = null; return draw();
    case 'fflag': if (d.v === 'status') f.status = f.status === 'ativo' ? 'inativo' : 'ativo'; else { f[d.v] = !f[d.v]; if (d.v === 'mensalista' && f.mensalista) f.aluguel = false; } return draw();
    case 'fnota': f.rating = Math.max(1, Math.min(5, (f.rating == null ? 3 : f.rating) + Number(d.d))); return draw();
    case 'memsave': return run(async () => {
      const m = N.mem.find(x => x.id === d.id), dn = (f.display_name || '').trim(); if (!dn) return toast('Digite o nome');
      const up = {display_name: dn, position: f.position, mensalista: f.mensalista, aluguel: !f.mensalista && f.position === 'GK' && f.aluguel, status: f.status};
      if (m.user_id) up.role = f.role;
      const r = await N.sb.from('group_members').update(up).eq('id', m.id); if (r.error) throw r.error;
      if (f.rating != null && f.rating !== N.rat[m.id]) { const q = await N.sb.from('member_admin_ratings').upsert({member_id: m.id, group_id: N.gid, rating: f.rating, updated_by: N.uid}); if (q.error) throw q.error; }
      N.ed = null; await loadGroup(); await loadGroups(); toast('Jogador atualizado');
    });
    case 'claim': return run(async () => {
      const r = await N.sb.rpc('claim_member', {p_member_id: d.id}); if (r.error) throw r.error;
      N.ed = null; await loadGroup(); await loadGroups(); toast('Pronto, esse cadastro agora é seu');
    });
    case 'memdel': if (N.rcf !== d.id) { N.rcf = d.id; return draw(); } N.rcf = null; return run(async () => {
      const r = await N.sb.from('group_members').delete().eq('id', d.id); if (r.error) throw r.error; N.ed = null; await loadGroup(); toast('Jogador removido');
    });
    case 'memadd': { const n = ($('#nm-n').value || '').trim(); if (!n) return toast('Digite o nome do jogador');
      const pos = $('#nm-p').value, men = $('#nm-m').checked;
      return run(async () => { const r = await N.sb.from('group_members').insert({group_id: N.gid, display_name: n, position: pos, mensalista: men}); if (r.error) throw r.error; await loadGroup(); toast('Jogador cadastrado'); }); }
    case 'approve': { const link = ($('#lk-' + d.id) || {}).value || null;
      return run(async () => { const r = await N.sb.rpc('approve_member', {p_member_id: d.id, p_link_to: link}); if (r.error) throw r.error; await loadGroup(); toast('Pedido aprovado'); }); }
    case 'reject': if (N.rcf !== d.id) { N.rcf = d.id; return draw(); } N.rcf = null; return run(async () => {
      const r = await N.sb.from('group_members').delete().eq('id', d.id); if (r.error) throw r.error; await loadGroup(); toast('Pedido recusado');
    });
    case 'invnew': return run(async () => { const r = await N.sb.from('group_invites').insert({group_id: N.gid, created_by: N.uid}); if (r.error) throw r.error; await loadGroup(); toast('Link criado'); });
    case 'invshare': return shareText('Entre no grupo ' + N.g.name + ' no DAZUM: ' + BASE + '?convite=' + d.v);
    case 'invcopy': return copyText(BASE + '?convite=' + d.v);
    case 'invoff': return run(async () => { const r = await N.sb.from('group_invites').update({active: false}).eq('id', d.id); if (r.error) throw r.error; await loadGroup(); toast('Link desativado'); });
    case 'ftipo': f.field_type = d.v; return draw();
    case 'gsave': return run(async () => {
      const n = (f.name || '').trim(); if (n.length < 2) return toast('Digite o nome do grupo');
      const r = await N.sb.from('groups').update({name: n, field_type: f.field_type, ranking_open: !!f.ranking_open, cash_visible: !!f.cash_visible}).eq('id', N.gid); if (r.error) throw r.error;
      await loadGroup(); await loadGroups(); setCfg(); toast('Grupo salvo');
    });
    case 'rmcrest': return run(async () => {
      const old = N.g.crest_path; const r = await N.sb.from('groups').update({crest_path: null}).eq('id', N.gid); if (r.error) throw r.error;
      if (old) await N.sb.storage.from('crests').remove([old]); await loadGroup(); await loadGroups();
    });
    case 'import': { const lg = D.groups.find(x => x.id === $('#im-g').value); if (lg) return run(() => importPlayers(lg)); return; }
    case 'gdel': if (!N.gdcf) { N.gdcf = true; return draw(); } N.gdcf = false; return run(async () => {
      const ls = await N.sb.storage.from('crests').list(N.gid); if (ls.data && ls.data.length) await N.sb.storage.from('crests').remove(ls.data.map(x => N.gid + '/' + x.name));
      const r = await N.sb.from('groups').delete().eq('id', N.gid); if (r.error) throw r.error;
      N.v = null; N.g = null; await loadGroups(); toast('Grupo excluído');
    });
  }
}
function setCfg() {
  const g = N.g; if (!g) return;
  const t = x => x ? String(x).slice(0, 5) : '', w = x => x == null ? '' : String(x);
  N.f = {name: g.name, field_type: g.field_type, ranking_open: g.ranking_open, cash_visible: g.cash_visible,
    gw: w(g.game_weekday), gt: t(g.game_time), ow: w(g.open_weekday), ot: t(g.open_time), cw: w(g.close_weekday), ct: t(g.close_time),
    ll: g.line_limit, gl: g.gk_limit, auto: g.auto_pelada};
}

function toLocal() {
  const p = N.pel.find(x => x.id === N.pid); if (!p || typeof D === 'undefined') return;
  const conf = N.pres.filter(r => r.status === 'confirmado').map(r => ({r, m: N.mem.find(m => m.id === r.member_id)})).filter(x => x.m);
  if (conf.length < 4) return toast('Confirme pelo menos 4 jogadores antes');
  const lid = x => x.m.legacy_id || x.m.id;
  let lg = null, best = 0;
  D.groups.forEach(g => { const ids = new Set(g.players.map(pl => pl.id)), n = conf.filter(x => ids.has(lid(x))).length; if (n > best) { best = n; lg = g; } });
  if (lg && D.match && D.match.gid === lg.id) return toast('Encerre a partida em andamento neste aparelho primeiro');
  if (!lg) { lg = fixGroup({id: N.gid, name: N.g.name, tipo: N.g.field_type, players: [], pelada: null, partidas: []}); D.groups.push(lg); }
  const posOv = {};
  conf.forEach(x => {
    const id = lid(x), pos = x.r.position || x.m.position;
    let pl = lg.players.find(q => q.id === id);
    if (!pl) { pl = {id, name: x.m.display_name, pos: x.m.position, mensal: x.m.mensalista, nota: Math.round(N.rat[x.m.id] || 3), aluguel: x.m.aluguel}; lg.players.push(pl); }
    if (pos !== pl.pos) posOv[id] = pos;
  });
  const a = spParts(p.starts_at), ids = conf.map(lid), pres = {}; ids.forEach(id => pres[id] = 1);
  lg.pelada = {data: a.d, hora: a.t, ids, pres, nt: (lg.pelada && lg.pelada.nt) || 2, times: null, cores: ((lg.agenda && lg.agenda.cores) || [3, 1, 4]).slice(), pos: posOv};
  save(); unsubscribe();
  N.v = null; N.g = null; N.pa = null;
  V.v = 'group'; V.gid = lg.id; V.tab = 'pelada'; V.sel = null;
  toast(conf.length + ' confirmados levados para "' + lg.name + '". Agora é só sortear.');
  draw();
}

async function importPlayers(lg) {
  const have = new Set(N.mem.map(x => x.legacy_id).filter(Boolean));
  const novos = (lg.players || []).filter(p => p && p.id && p.name && !have.has(String(p.id)));
  if (novos.length) {
    const rows = novos.map(p => ({group_id: N.gid, display_name: String(p.name).trim().slice(0, 40), position: POSN.includes(p.pos) ? p.pos : (p.gk ? 'GK' : 'MEI'), mensalista: p.mensal !== false, aluguel: !!p.aluguel && p.mensal === false && p.pos === 'GK', legacy_id: String(p.id)}));
    const r = await N.sb.from('group_members').insert(rows).select('id,legacy_id'); if (r.error) throw r.error;
    const byLeg = {}; novos.forEach(p => byLeg[String(p.id)] = p);
    const rat = r.data.map(m => ({member_id: m.id, group_id: N.gid, rating: Math.max(1, Math.min(5, Number(byLeg[m.legacy_id].nota) || 3)), updated_by: N.uid}));
    if (rat.length) { const q = await N.sb.from('member_admin_ratings').upsert(rat); if (q.error) throw q.error; }
  }
  const b = await N.sb.from('legacy_imports').insert({group_id: N.gid, payload: lg, imported_by: N.uid}); if (b.error) throw b.error;
  await loadGroup(); N.tab = 'jog';
  toast(novos.length ? novos.length + ' jogador(es) importado(s)' : 'Nenhum jogador novo para importar');
}

async function onFile(kind, file) {
  if (!file) return;
  if (kind === 'import') return run(async () => {
    let o; try { o = JSON.parse(await file.text()); } catch (e) { throw new Error('Arquivo de backup inválido'); }
    const gs = (o && o.groups) || []; if (!gs.length) throw new Error('O arquivo não tem nenhuma pelada');
    for (const lg of gs) await importPlayers(lg);
  });
  if (!/^image\//.test(file.type)) return toast('Escolha uma imagem');
  return run(async () => {
    toast('Enviando imagem…');
    if (kind === 'avatar') {
      const blob = await shrink(file, 512, true, 'image/jpeg'), path = N.uid + '/' + Date.now() + '.jpg', old = N.me.photo_path;
      const u = await N.sb.storage.from('avatars').upload(path, blob, {contentType: 'image/jpeg'}); if (u.error) throw u.error;
      const r = await N.sb.from('profiles').update({photo_path: path}).eq('id', N.uid); if (r.error) throw r.error;
      N.me.photo_path = path; if (old) await N.sb.storage.from('avatars').remove([old]); toast('Foto atualizada');
    } else if (kind === 'crest') {
      const blob = await shrink(file, 512, false, 'image/png'), path = N.gid + '/' + Date.now() + '.png', old = N.g.crest_path;
      if (blob.size > 1048576) throw new Error('Imagem muito grande. Use uma imagem menor.');
      const u = await N.sb.storage.from('crests').upload(path, blob, {contentType: 'image/png'}); if (u.error) throw u.error;
      const r = await N.sb.from('groups').update({crest_path: path}).eq('id', N.gid); if (r.error) throw r.error;
      if (old) await N.sb.storage.from('crests').remove([old]); await loadGroup(); await loadGroups(); setCfg(); toast('Escudo atualizado');
    }
  });
}

/* ---------------- integração com o app ---------------- */
window.NV = {
  view() {
    if (N.off) return null;
    if (N.gate === 'loading') return `<main><div class="hero"><img src="icon-192.png" alt="DAZUM" width="96" height="96"><h1>DAZUM</h1><p>Carregando…</p></div></main>`;
    if (N.gate === 'recovery') return recoveryView();
    if (N.gate === 'login') return loginView();
    if (N.gate === 'cadastro') return cadastroView();
    if (N.v === 'perfil') return perfilView();
    if (N.v === 'convite') return conviteView();
    if (N.v === 'grupo') return grupoView();
    return null;
  },
  home: homeBlock,
  uid: () => N.uid,
  act: (a, el) => { act(a, el); },
};

const keep = t => { const k = t.dataset && t.dataset.nd; if (!k) return; const v = t.type === 'checkbox' ? t.checked : t.value; if (k.startsWith('pf.')) N.pf[k.slice(3)] = v; else N.f[k] = v; };
document.addEventListener('input', e => keep(e.target));
document.addEventListener('change', e => {
  const t = e.target; keep(t);
  if (t.dataset && t.dataset.nf) { onFile(t.dataset.nf, t.files[0]); t.value = ''; }
  if (t.dataset && t.dataset.np === 'sel') { N.pid = t.value; N.pform = null; N.pa = null; run(loadPres); }
  if (t.dataset && t.dataset.np === 'pos') run(async () => { const r = await N.sb.rpc('admin_presence', {p_pelada: N.pid, p_member: t.dataset.id, p_status: null, p_position: t.value}); if (r.error) throw r.error; await loadPres(); });
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'lp' || e.target.id === 'le') && N.gate === 'login') { const b = document.querySelector('[data-a="n:signin"],[data-a="n:signup"],[data-a="n:reset"]'); b && b.click(); } });

function init() {
  const q = new URLSearchParams(location.search), code = q.get('convite');
  if (code) localStorage.setItem('dazum-convite', code.slice(0, 40));
  if (!window.supabase || !window.supabase.createClient) { N.off = true; N.gate = null; draw(); return; }
  N.sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce'}});
  N.skip = localStorage.getItem('dazum-skip') === '1';
  let cur = null;
  N.sb.auth.onAuthStateChange((ev, s) => {
    setTimeout(async () => {
      if (ev === 'PASSWORD_RECOVERY') { N.gate = 'recovery'; N.f = {}; draw(); return; }
      if (!s) { if (cur || N.gate === 'loading') { cur = null; Object.assign(N, {uid: null, me: null, groups: [], v: null, g: null}); N.gate = N.skip ? null : 'login'; N.f = {}; draw(); } return; }
      if (s.user.id === cur) return;
      cur = s.user.id;
      if (location.search) history.replaceState(null, '', location.pathname + location.hash);
      try { await afterLogin(s.user); } catch (e) { fail(e, 'Sem conexão com a nuvem agora. As peladas deste aparelho continuam funcionando.'); N.gate = null; N.uid = null; }
      draw();
    }, 0);
  });
}
init();
})();
