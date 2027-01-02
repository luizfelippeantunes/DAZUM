/* DAZUM · Nuvem: contas e grupos (Fase 1), lista de presença (2A), sorteio, partida ao vivo e estatísticas (2B).
   Depende do script principal (index.html): $, esc, toast, render, V, D, shareText. */
(() => {
const SB_URL = 'https://aepszhphftdpcdxndngo.supabase.co';
const SB_KEY = 'sb_publishable_qEdwJPUc_NPIVPZFzcysLw_QA4LN2QL';
const BASE = location.origin + location.pathname;
const ROLE = {admin: 'Administrador', tesoureiro: 'Tesoureiro', jogador: 'Jogador', aovivo: 'Celular do ao vivo'};
// posições por tipo de grupo; o perfil usa a lista do Society
const POSBY = {Futsal: ['GK', 'FIXO', 'ALA', 'PIVÔ'], Society: ['GK', 'ZAG', 'ALA', 'MEI', 'ATA'], Campo: ['GK', 'LAT', 'ZAG', 'VOL', 'MEI', 'ATA']};
const POSP = POSBY.Society;
const posList = () => POSBY[N.g && N.g.field_type] || POSBY.Society;
const defPos = () => N.g && N.g.field_type === 'Futsal' ? 'ALA' : 'MEI';
// fileiras do campinho por tipo (a 1ª fica à frente do goleiro); laterais e alas vão para as pontas
const ROWBY = {Futsal: [['FIXO'], ['ALA'], ['PIVÔ']], Society: [['ZAG'], ['ALA', 'MEI'], ['ATA']], Campo: [['LAT', 'ZAG'], ['VOL', 'MEI'], ['ATA']]};

const N = {sb: null, off: false, gate: 'loading', uid: null, me: null, wa: '', owner: false, groups: [], v: null,
  gid: null, g: null, mem: [], rat: {}, cont: {}, inv: [], tab: 'jog', ed: null, f: {}, mode: 'entrar', msg: '',
  skip: false, invInfo: null, dcf: false, rcf: null, gdcf: false, busy: false,
  pel: [], pid: null, pres: [], fal: {}, falP: {}, nts: [], pf: {}, pform: null, pa: null, warn: false, pdcf: false, rt: null};
const TZ = 'America/Sao_Paulo';
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const WD = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const fdt = (ts, o) => new Date(ts).toLocaleString('pt-BR', Object.assign({timeZone: TZ}, o));
// padrão de data e hora (1.24.0): "Terça, 22/12/2026 às 21:15h"
const hm = ts => fdt(ts, {hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}) + 'h';
const dmy = ts => fdt(ts, {day: '2-digit', month: '2-digit', year: 'numeric'});
const wdOf = ts => WD[new Date(new Date(ts).toLocaleString('en-US', {timeZone: TZ})).getDay()];
const whenLong = ts => wdOf(ts) + ', ' + dmy(ts) + ' às ' + hm(ts);
const whenShort = whenLong;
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
.warnbox{border-left:6px solid var(--c)}
.field{position:relative;aspect-ratio:2/3;border-radius:18px;margin:6px 0;overflow:hidden;background:repeating-linear-gradient(180deg,#2f8f46 0 10%,#2a8540 10% 20%)}.field.halfonly{aspect-ratio:4/3}.jc-nav{display:flex;align-items:center;gap:8px;margin:6px 0}.jc-nav b{flex:1;text-align:center;font-family:'Space Grotesk',sans-serif;font-size:18px}.jc-nav>button:not(.chip){width:44px;min-height:44px;font-size:22px;padding:0}.jc-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.jc-wd{text-align:center;font:700 12px Inter,sans-serif;color:var(--mut);padding:4px 0}.jc-d{min-height:54px;padding:4px 2px;border-radius:10px;border:1px solid var(--bd);background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;color:var(--tx);font-weight:400}.jc-d:disabled{opacity:1}.jc-d b{font-size:14px}.jc-d small{font-size:10px;line-height:1.1;overflow:hidden;max-width:100%;white-space:nowrap}.jc-d.mark{background:#FF5A1F;border-color:#FF5A1F;color:#fff}.jc-d.done{background:#DCFCE7;border-color:#86EFAC;color:#14532D}.jc-d.can{background:var(--card2);color:var(--mut);text-decoration:line-through}.jc-d.free{border:2px dashed #16a34a}.jc-d.free small{color:#15803D}.jc-d.today{outline:2px solid var(--tx);outline-offset:1px}.jc-leg{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 0;font-size:12px;color:var(--mut)}.jc-leg i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:5px;vertical-align:-1px}.jc-leg i.mark{background:#FF5A1F}.jc-leg i.done{background:#86EFAC}.jc-leg i.can{background:var(--card2);border:1px solid var(--bd)}.jc-leg i.free{border:2px dashed #16a34a}.jc-year{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.jc-m{min-height:70px;border:1px solid var(--bd);border-radius:12px;background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:var(--tx);font-weight:400}.fz-seg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;background:var(--card2);border-radius:12px;padding:4px;margin:6px 0 12px}.fz-seg button{border:0;background:transparent;min-height:40px;border-radius:9px;font-weight:500;color:var(--mut);padding:0 4px}.fz-seg button.on{background:var(--card);color:var(--tx);font-weight:700;box-shadow:var(--sh)}.fz-cash{background:#0B192C;color:#F8FAFC;border-radius:18px;padding:16px;margin:8px 0;display:flex;flex-direction:column;gap:8px}.fz-cash small{color:#CBD5E1}.fz-big{font-family:'Space Grotesk',sans-serif;font-size:34px;font-weight:700;line-height:1.15}.fz-in{color:#86EFAC}.fz-out{color:#FCA5A5}.fz-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0}.fz-2>button{width:100%}.fz-kpi{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:2px}.fz-kpi b{font-family:'Space Grotesk',sans-serif;font-size:20px}.fz-box{background:var(--card);border:1px solid var(--bd);border-radius:14px;overflow:hidden}.fz-box.fz-warn{border:2px solid #FDBA74}.fz-row{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;background:var(--card);border:0;border-bottom:1px solid var(--bd);border-radius:0;padding:12px 14px;text-align:left;color:var(--tx);min-height:48px;font-weight:400}.fz-box>.fz-row:last-child,.fz-box>.fz-item:last-child{border-bottom:0}.fz-mine{border:2px solid #FDBA74;border-radius:14px;margin:6px 0}.fz-l{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.fz-t{display:flex;justify-content:space-between;align-items:center;gap:10px}.fz-act{display:flex;align-items:center;gap:8px;white-space:nowrap}.fz-act button{min-height:40px;padding:0 12px}.fz-item{padding:12px 14px;border-bottom:1px solid var(--bd);background:var(--card)}.fz-item.fz-box{border-radius:14px;margin:8px 0;border:1px solid var(--bd)}.fz-edit{border:2px solid var(--okb)!important}.fz-mon .fz-l{gap:6px}.fz-prog{display:block;height:8px;background:var(--card2);border-radius:99px;overflow:hidden}.fz-prog.fz-pbig{height:10px}.fz-prog>span{display:block;height:100%;background:var(--okb);border-radius:99px}.fz-pl{display:flex;align-items:center;gap:10px;border:1px solid var(--bd);border-radius:14px;margin:8px 0}.fz-hl{border:2px solid #FDBA74!important}.fz-who{display:flex;align-items:center;gap:12px;flex:1;min-width:0;background:transparent;border:0;padding:0;text-align:left;color:var(--tx);font-weight:400;min-height:44px}.fz-av{position:relative;border-radius:50%;background:var(--card2);display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;font-family:'Space Grotesk',sans-serif}.fz-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.fz-pos{font:700 11px Inter,sans-serif;background:#0B192C;color:#fff;border-radius:5px;padding:1px 5px;vertical-align:1px}.fz-sw{width:56px;height:34px;min-height:34px;border-radius:99px;border:0;background:#CBD5E1;position:relative;padding:0;flex:none}.fz-sw span{position:absolute;left:4px;top:4px;width:26px;height:26px;border-radius:50%;background:#fff;transition:left .15s}.fz-sw.on{background:var(--okb)}.fz-sw.on span{left:26px}.fz-sw.cf{outline:3px solid #f59e0b}.fz-bar{position:sticky;top:60px;z-index:5;background:#0B192C;color:#F8FAFC;border-radius:14px;padding:8px 8px 8px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;margin:6px 0}.fz-bar button{background:transparent;border:0;color:#FDBA74;font-weight:700;min-height:40px}.fz-n{background:var(--pri);color:#fff;border-radius:999px;font:700 12px Inter,sans-serif;padding:2px 8px;vertical-align:3px}.fz-h{display:flex;justify-content:space-between;align-items:center}.fz-h .lnk{font-size:14px}.fz-h1{font-family:'Space Grotesk',sans-serif;font-size:26px;margin:4px 0 8px}.fz-back{margin:4px 0;padding:0;min-height:40px}.fz-card{background:var(--card);border:1px solid var(--bd);border-radius:18px;padding:16px;margin:8px 0}.fz-center{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}.fz-tag{background:#FEE2E2;color:#B91C1C;border-radius:999px;font:600 12px Inter,sans-serif;padding:4px 10px;margin-top:4px}.fz-cap{font:700 12px Inter,sans-serif;color:var(--mut);letter-spacing:.04em;margin:14px 0 6px}.fz-ic{width:38px;height:38px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;flex:none}.fz-ic.in{background:#DCFCE7;color:#15803D}.fz-ic.out{background:#FEE2E2;color:#B91C1C}.fz-line{border-top:1px solid var(--bd);padding:10px 0;margin-top:6px}.fz-pix{display:flex;align-items:center;gap:10px;background:var(--card2);border-radius:12px;padding:10px 12px;margin-top:10px}.lufield{max-width:300px;margin:6px auto}.lufield .fp,.lulist .fp{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}.lulist{border:2px dashed var(--bd);border-radius:14px;padding:8px;margin-top:8px;min-height:70px}.lurow{display:flex;flex-wrap:wrap;gap:8px 4px;margin-top:6px}.lurow .fp{width:74px;color:inherit}.lughost{position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-50%);opacity:.85}.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.g3 button{min-height:56px;font-weight:800}.cdy{background:#facc15!important;color:#111!important;border-color:#eab308!important}.cdr{background:#dc2626!important;color:#fff!important;border-color:#b91c1c!important}.tstats{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}.tst{border:2px solid var(--bd);border-radius:12px;padding:8px;text-align:center;background:var(--card2)}.tst b{display:block;font-size:24px}.tst small{font-size:11.5px;opacity:.8;overflow-wrap:anywhere;display:block}.tfm{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;font-weight:800;color:#fff}.tfm.v{background:#16a34a}.tfm.e{background:#6b7280}.tfm.d{background:#dc2626}.warnt{display:block;color:#f59e0b;margin-top:4px}
.fs{position:absolute;transform:translate(-50%,-50%);width:84px}.fp{display:flex;flex-direction:column;align-items:center;gap:9px;background:none;border:0;padding:0;min-height:0;width:100%;color:#fff;font-weight:800;cursor:default}button.fp{cursor:pointer}
.fpi{position:relative;display:block;width:50px;height:50px;border-radius:50%;box-shadow:0 0 0 3px var(--tc),0 0 0 5px #fff,0 4px 10px rgba(0,0,0,.35)}.fpi img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;background:#d9dfdc}
.fpi i{position:absolute;right:-9px;bottom:-3px;min-width:19px;height:19px;padding:0 3px;border-radius:10px;font:800 11px/19px Inter,system-ui,sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 2px #fff}
.fpos{position:absolute;left:-10px;top:-7px;height:16px;padding:0 4px;border-radius:8px;background:#fff;color:#111;font:800 9px/16px Inter,system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 0 0 1.5px var(--tc),0 1px 3px rgba(0,0,0,.35)}
.fpn{font-size:12px;line-height:1.15;text-align:center;color:#fff;text-shadow:0 0 2px #000,0 0 3px #000,0 1px 3px rgba(0,0,0,.9);max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fpn small{font-size:10px;color:#fff;font-weight:800}
.fwrap{max-width:540px;margin:0 auto}
.fp.sel .fpi{box-shadow:0 0 0 3px var(--tc),0 0 0 6px #ffd400,0 4px 12px rgba(0,0,0,.4)}.fp.gone .fpi img{opacity:.4;filter:grayscale(1)}.fp.gone .fpn::after{content:' · saiu';color:#ff6b6b;font-weight:700}
.bench{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0}.bench>small{font-weight:800;letter-spacing:.06em;color:var(--mut);margin-right:4px}.bench .fp{width:68px;color:var(--tx)}.bench .fpn{text-shadow:none;color:var(--tx);max-width:68px}.bench .fpn small{color:var(--tx)}.fp.sm .fpi{width:40px;height:40px}
.fh{margin-top:10px}.fdot{display:inline-block;width:14px;height:14px;border-radius:50%;box-shadow:0 0 0 2px var(--bd);vertical-align:-1px;margin-right:6px}
@media (max-width:460px){.fs{width:74px}.fpi{width:42px;height:42px}.fpn{font-size:11px;max-width:74px}.fp{gap:8px}}.vagas{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.gbtn{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font-weight:400}.or{display:flex;align-items:center;gap:10px;color:var(--mut);margin:16px 0}.or:before,.or:after{content:"";flex:1;border-top:1px solid var(--bd)}
.gbtn-g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;background:#fff;color:#1f1f1f;border:1px solid #dadce0;font-weight:700}
.note{background:var(--card2);border:1px solid var(--bd);border-radius:12px;padding:10px 12px;margin:10px 0;color:var(--mut);font-size:14px}.err{color:var(--b);font-weight:600}
.mrow{display:flex;align-items:center;gap:10px;width:100%;text-align:left;font-weight:400;padding:10px 12px}.mrow .sp b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rtab{width:100%;border-collapse:collapse;font-size:14px}.awb{border-left:6px solid #f2cf63}.awr{display:flex;align-items:center;gap:10px;width:100%;padding:8px 6px;margin-top:6px;background:transparent;border:0;border-top:1px solid var(--bd);border-radius:0;min-height:0;font-weight:400}.awr .avi{width:42px;height:42px}.awv{font-weight:800;white-space:nowrap;font-size:14px;color:#b8860b}tr.rkme>td{background-color:rgba(255,90,31,.14)}tr.rkme>td:first-child{border-left:4px solid var(--pri)}tr.rkme td b,tr.rkme td span[data-a]{font-weight:800}.rkb{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;border-radius:13px;font-weight:800;font-size:13px;padding:0 4px;box-sizing:border-box}.rkb.s{border:2px solid #d4a514;color:#c08f00}.rkb.c{background:#f2cf63;color:#111;border:2px solid #b8860b}.rkb.m1{background:#f2cf63;color:#111}.rkb.m2{background:#d5dbe0;color:#111}.rkb.m3{background:#d39a63;color:#111}.crq{display:inline-block;margin-left:6px;font-size:10px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;background:#f2cf63;color:#111;border-radius:6px;padding:2px 6px;vertical-align:middle}.rtab td,.rtab th{padding:6px 4px;text-align:center;border-bottom:1px solid var(--bd)}.rtab tr.win td{font-weight:800;background:rgba(245,158,11,.12)}
.evdot{display:inline-block;width:13px;height:13px;border-radius:50%;margin-right:7px;vertical-align:-1px;box-shadow:0 0 0 1.5px rgba(0,0,0,.35);font-style:normal}
.libb{display:block;width:100%;margin:-4px 0 8px;padding:8px;border:1px dashed #16a34a;background:transparent;color:#16a34a;font-weight:700;border-radius:12px}
.nxo{color:#dc2626;font-weight:700}
.fgh{font-size:14px;margin:14px 0 6px;display:flex;justify-content:space-between;color:var(--mut)}
.afo{display:block;margin:6px auto 0;font-size:14px;color:var(--mut,#64748b)}.afp{margin-top:8px;color:var(--tx,#111)}.afp small{color:inherit!important;letter-spacing:0!important;font-weight:600!important;margin-bottom:4px}.afp .chip{margin:3px}
.altr{display:flex;gap:10px;margin-top:6px}.alt{flex:1;min-width:0;border:3px solid var(--tc);border-radius:14px;overflow:hidden;background:var(--card)}.altn{font-weight:800;padding:6px 8px}.alo{padding:8px;color:#dc2626}.alo small{display:block;font-weight:800;letter-spacing:.06em;color:#dc2626}.alo b{display:block;font-size:22px;line-height:1.2;word-break:break-word}
.swb{width:100%;margin-top:8px;font-weight:700;border:none}.swp{margin-top:8px;padding:8px;border:1px dashed var(--bd);border-radius:12px}.lnk{background:none;border:none;padding:0;color:var(--b);text-decoration:underline;font-size:inherit;min-height:0}
.pmatch{display:flex;align-items:center;gap:8px;width:100%;text-align:left;margin:6px 0 0;padding:10px 12px}
.bday{font-size:.82em;font-weight:700;color:#f59e0b;white-space:nowrap;margin-left:4px}.fpn .bday{display:block;margin:0;font-size:10px}
.bdg{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px}.lnk{word-break:break-all;font-size:13px;color:var(--mut)}
.wa{color:var(--pri);font-weight:700;text-decoration:none;font-size:14px}
.tabs button{min-width:0;overflow:hidden}.tabs .tl{white-space:nowrap;max-width:100%}.tabs.t6 button,.tabs.t7 button{font-size:11px;padding:7px 1px}.tabs.t7 .ti{font-size:17px}.tabs.tsc{overflow-x:auto;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent)}.tabs.tsc::-webkit-scrollbar{display:none}.tabs.tsc button{flex:0 0 auto;min-width:58px;padding:7px 8px;overflow:visible}.tabs .ti{position:relative}[data-sc]{scroll-margin:90px 0 24px}[data-sc]:focus{outline:none}
.log.scr{max-height:390px;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--bd);border-radius:12px;padding:0 10px;background:var(--card)}
.field.tall{aspect-ratio:9/16}.field.tall .fpi{width:44px;height:44px}.field.tall .fp{gap:8px}.field.halfonly.tall{aspect-ratio:9/8}.field.quadra,.field.tf-quadra{background:linear-gradient(180deg,#2b6cb0,#245d99)}
.field.tf-preto{background:repeating-linear-gradient(180deg,#232625 0 10%,#1c1f1e 10% 20%)}
.field.tf-verde{background:repeating-linear-gradient(180deg,#2f8f46 0 10%,#2a8540 10% 20%)}
.field.tf-natural{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 .08 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"),repeating-linear-gradient(180deg,#3f9a3a 0 7.14%,#2f7f2d 7.14% 14.28%),radial-gradient(ellipse at 50% 40%,#4aa344,#2b6e29);background-blend-mode:multiply,normal,normal}
.fsum{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 8px;margin:8px 0}.fsum small{font-size:12px}
.mystat{margin-top:12px;border-radius:14px;padding:12px 14px;border:2px solid var(--bd);background:var(--card2)}.mystat small{display:block;font-size:12px;opacity:.8}.mystat b{display:block;font-size:24px;letter-spacing:.02em;margin:2px 0}.mystat span{font-size:13px}
.mystat.in{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,transparent)}.mystat.in b{color:var(--ok)}.mystat.wait{border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}.mystat.wait b{color:var(--c)}
.mystat.out{border-color:var(--b);background:color-mix(in srgb,var(--b) 10%,transparent)}.mystat.out b{color:var(--b)}.me2{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.me2 button{min-height:40px}.me2 small{width:100%}
.npref{display:flex;gap:10px;align-items:flex-start;font-weight:400;margin:8px 0}.npref input{flex:none;width:20px;height:20px;margin:1px 0 0}.tcnt{position:absolute;top:-6px;left:calc(100% - 4px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--b);color:#fff;font:800 11px/18px Inter,system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px var(--card2)}
.badge.st-wait{color:var(--c);border-color:var(--c);font-weight:700}.badge.st-tes{color:#7c3aed;border-color:#7c3aed;font-weight:700}.badge.st-live{color:#0284c7;border-color:#0284c7;font-weight:700}
.hhrow{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.hhrow .hlp{margin:0}.nivl{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}.nivl b{display:inline!important}.nivd{color:var(--mut);font-size:14px}
.slot{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--bd);border-radius:0;padding:10px 4px;min-height:44px;font:inherit;color:inherit;box-shadow:none}.slot:last-child{border-bottom:0}.slot .st{font-variant-numeric:tabular-nums;font-weight:700;min-width:92px}.slot.free .st{font-weight:500;color:var(--mut)}.slot.busy.k-bloqueio{opacity:.7}button.slot.free:hover{background:var(--card2)}.slot.free,.slot.busy{border-radius:8px;margin:3px 0;border-bottom:0}.slot .st{min-width:58px}.slot .sact{font-weight:700;white-space:nowrap;font-size:14px}.slot.free{background:rgba(22,163,74,.08)}.slot.free .stx,.slot.free .sact{color:#15803d}button.slot.free:hover{background:rgba(22,163,74,.16)}.slot.busy{background:rgba(220,38,38,.08)}.slot.busy .stx{color:#b91c1c}.slot.busy.wait{background:rgba(217,119,6,.12)}.slot.busy.wait .stx{color:#b45309}.slot.busy.k-bloqueio{background:rgba(100,116,139,.12);opacity:1}.slot.busy.k-bloqueio .stx{color:var(--mut)}.slot .stx small{color:var(--mut);font-weight:400}[data-theme=dark] .slot.free .stx,[data-theme=dark] .slot.free .sact{color:#4ade80}[data-theme=dark] .slot.busy .stx{color:#f87171}[data-theme=dark] .slot.busy.wait .stx{color:#fbbf24}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .slot.free .stx,:root:not([data-theme=light]) .slot.free .sact{color:#4ade80}:root:not([data-theme=light]) .slot.busy .stx{color:#f87171}:root:not([data-theme=light]) .slot.busy.wait .stx{color:#fbbf24}}.cal{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:10px;margin:8px 0}.calhd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.calhd button{min-height:38px;padding:2px 14px}.calg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.calw{text-align:center;font-size:12px;color:var(--mut);font-weight:700}.cald{min-height:46px;padding:3px 1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:10px;font-weight:700;border:1px solid var(--bd);background:var(--card);box-shadow:none;color:inherit}.cald small{font-size:9.5px;font-weight:500;line-height:1.1;color:var(--mut);display:flex;flex-direction:column;align-items:center;width:100%}.cald:disabled{opacity:.35;cursor:default}.cald.off{background:repeating-linear-gradient(45deg,transparent 0 5px,rgba(100,116,139,.16) 5px 7px)}.cald.full{background:rgba(220,38,38,.08)}.cald.hoje{border:2px solid var(--pri)}.cald.on{background:var(--pri);color:#fff;border-color:var(--pri)}.cald.on small{color:#fff}.mbar{display:flex;width:84%;height:5px;border-radius:3px;overflow:hidden;margin:2px 0;background:var(--bd)}.mbar i{display:block;height:100%}.mbar .b{background:#dc2626}.mbar .w{background:#d97706}.mbar .f{background:#16a34a}.calnav{display:flex;align-items:center;gap:8px;margin:8px 0}.calnav b{text-align:center}.calnav button{min-height:38px;padding:2px 12px}.chips.seg{margin:6px 0 2px}.wk{display:grid;grid-template-columns:40px repeat(7,minmax(0,1fr));gap:2px;margin:8px 0;font-size:11px}.wkh{display:flex;flex-direction:column;align-items:center;padding:3px 0;min-height:40px;font-size:11px;border-radius:8px;background:var(--card2);border:0;box-shadow:none;color:inherit}.wkh b{font-size:14px}.wkh.hoje{background:var(--pri);color:#fff}.wkt{font-size:10px;color:var(--mut);text-align:right;padding-right:3px;align-self:center;font-variant-numeric:tabular-nums}.wkc{min-height:32px;border-radius:6px;padding:2px 3px;font-size:10px;line-height:1.15;overflow:hidden;border:0;box-shadow:none;display:block;text-align:left;word-break:break-word;color:inherit;width:100%}.wkc.free{background:rgba(22,163,74,.18)}.wkc.busy{background:#dc2626;color:#fff;font-weight:700}.wkc.busy.wait{background:#d97706}.wkc.busy.k-bloqueio,.wkc.off{background:rgba(100,116,139,.2);color:var(--mut)}.yr{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:8px 0}.ym{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:8px;text-align:left;display:flex;flex-direction:column;justify-content:flex-start;align-self:start;width:100%;box-shadow:none;color:inherit}.ym b{display:block;font-size:13px;margin-bottom:4px}.ymg{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}.ymg i{display:block;aspect-ratio:1;border-radius:2px}.ymg i.free{background:#86efac}.ymg i.part{background:#fbbf24}.ymg i.full{background:#dc2626}.ymg i.off{background:rgba(100,116,139,.28)}.ymg i.hoje{outline:2px solid var(--pri);outline-offset:1px}.leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:var(--mut);margin:6px 0}.leg span::before{content:'';display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}.leg .free::before{background:#16a34a}.leg .busy::before{background:#dc2626}.leg .wait::before{background:#d97706}.leg .off::before{background:#94a3b8}.leg .part::before{background:#fbbf24}.wrow{display:flex;align-items:center;gap:6px;padding:6px 0;border-top:1px solid var(--bd)}.wrow:first-of-type{border-top:0}.wbtns{display:flex;gap:4px;flex:none;align-items:center}.ib2{min-height:34px;min-width:34px;padding:2px 8px;font-size:14px;display:inline-flex;align-items:center;justify-content:center;flex:none}a.ib2{text-decoration:none}.clogo{border-radius:50%;object-fit:cover;background:#fff;flex:none;border:1px solid var(--bd)}.cl0{width:64px;height:64px;display:inline-flex;align-items:center;justify-content:center;background:var(--card2)}.fxrow2{display:flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid var(--bd);border-radius:10px;margin-bottom:6px}.qh{margin:12px 0 4px}.pubhd{display:flex;align-items:center;gap:12px}.hed{margin:4px 0 6px}.hedr{display:flex;align-items:flex-start;gap:8px;padding:6px 0;border-top:1px solid var(--bd)}.hedr:first-child{border-top:0}.hedr>b{width:36px;padding-top:9px;flex:none}.hedc{display:inline-block;padding-top:9px}.hedi{display:flex;align-items:center;gap:6px;margin-bottom:4px}.hedi input{flex:1;min-width:0;padding:8px 4px;font-size:15px}.hedadd{min-height:30px;padding:2px 10px;font-size:13px;margin-top:2px;background:none;border:1px dashed var(--bd);box-shadow:none}.hedc{margin-right:8px}.hedi span{font-size:13px;color:var(--mut)}.hrs{border-collapse:collapse;margin:6px 0;font-size:14px;width:auto}.hrs td{padding:3px 14px 3px 0;vertical-align:top;text-align:left;border:0;background:none}.hrs tr.hoje{font-weight:700}details.hrsd{margin-top:4px}details.hrsd summary{cursor:pointer;color:var(--mut);font-size:14px}.slot.gapr{background:rgba(100,116,139,.1);border-radius:8px;margin:3px 0;border-bottom:0}.slot.gapr .stx{color:var(--mut)}.pubhint{margin:6px 0}.wrow.hol{border-top:1px solid var(--bd)}.wrow.hol:first-child{border-top:0}
.okb{background:var(--okb);border-color:var(--okb);color:#fff}.okb2{background:var(--card);color:var(--okb);border:1.5px solid var(--okb);font-weight:700}.okb2.on{background:var(--okb);color:#fff}
.dchips{flex-wrap:nowrap;overflow-x:auto;padding:2px 0 12px;margin-bottom:4px;scrollbar-width:thin}.dchips .chip{flex:none}
.trow{display:flex;align-items:center;gap:10px}.trow .sp{min-width:0}.trow b{overflow-wrap:anywhere}.tbtns{display:flex;gap:4px;flex:none}.tbtns button{min-height:36px;padding:4px 10px}.trowc{padding:10px 12px}
.fxbox{border:1px solid var(--bd);border-radius:12px;padding:8px 10px;margin-bottom:8px}.fxg{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}.fxg label{margin:0;font-size:13px;font-weight:600}.fxg input{margin-top:2px}
.ovl{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:65;display:flex;justify-content:center;align-items:flex-start;padding:16px;overflow:auto}.ovc{background:var(--bg);border-radius:16px;padding:16px;width:100%;max-width:560px}
.lbtn{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 14px;border:1px solid var(--bd);border-radius:12px;background:var(--card);color:inherit;text-decoration:none;font-weight:600}
.fstrip{display:flex;gap:8px;overflow-x:auto;padding:4px 0 8px;scroll-snap-type:x mandatory}.fstrip .fcell{flex:0 0 132px;scroll-snap-align:start}.fstrip.pub{margin:10px 0 4px}
.fth{display:block;padding:0;border:0;background:none;border-radius:12px;overflow:hidden;width:132px;height:99px;flex:0 0 132px;box-shadow:none}.fth img{width:100%;height:100%;object-fit:cover;display:block}
.fadd{display:flex;flex-direction:column;align-items:center;justify-content:center;height:99px;border:2px dashed var(--bd);border-radius:12px;cursor:pointer;font-size:28px;color:var(--mut);margin:0}.fadd span{font-size:12px}
.fcell button{min-height:32px;padding:4px 8px;font-size:14px}
.fvov{position:fixed;inset:0;background:rgba(0,0,0,.94);z-index:70;display:flex;flex-direction:column}.fvimg{flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none}
.fvimg img{max-width:100%;max-height:100%;transform-origin:center;user-select:none;-webkit-user-drag:none}.fvx{position:absolute;top:10px;right:10px;z-index:2;background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:50%;width:44px;height:44px;font-size:20px}
.fvbar{display:flex;justify-content:space-between;align-items:center;color:#fff;padding:12px 16px 20px;gap:10px}.fvbar button{background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:50%;width:48px;height:48px;font-size:24px}
.lpcode{font:800 40px/1 'Space Grotesk',system-ui,sans-serif;letter-spacing:.18em;text-align:center;margin:10px 0 4px}.neg{color:var(--b)}.pos{color:var(--ok)}
.bqsum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:10px}.bqbox{background:var(--card2);border-radius:12px;padding:8px 4px;text-align:center;display:flex;flex-direction:column;gap:2px;min-width:0}.bqbox b{font-size:17px;white-space:nowrap}.bqbox small{font-size:12px}
@media (max-width:480px){.bqsum{grid-template-columns:repeat(2,minmax(0,1fr))}}
.bqrow{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:8px 0}.bqrow+.bqrow{border-top:1px solid var(--bd)}.bqn{width:20px;flex:none;color:var(--mut);font-size:14px}.bqw{flex:1 1 160px;min-width:0}.bqw small{display:block;color:var(--mut)}
.bqa{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}.bqa button{min-height:36px;padding:6px 12px;font-size:14px}
.chip.on small{color:inherit;opacity:.9}
.fcash{border-left:6px solid var(--pri)}.frow{padding:10px 12px;margin:6px 0}.frow.tap{cursor:pointer}.frow .bdg:empty{display:none}
.fgrp{margin:6px 0;border:1px solid var(--bd);border-radius:14px;background:var(--card);padding:0 10px}.fgrp>summary{display:flex;align-items:center;gap:8px;padding:12px 2px;cursor:pointer;list-style:none}.fgrp>summary::-webkit-details-marker{display:none}.fgrp[open]{padding-bottom:6px}`;
document.head.appendChild(st);

const pub = (b, p) => p ? N.sb.storage.from(b).getPublicUrl(p).data.publicUrl : '';
const ini = s => esc(((s || '').trim()[0] || '?').toUpperCase());
const avatar = (path, name, lg) => path ? `<img class="avi${lg ? ' lg' : ''}" src="${esc(/^https?:/.test(path) ? path : pub('avatars', path))}" alt="">` : `<span class="avi${lg ? ' lg' : ''}">${ini(name)}</span>`;
const crest = (path, name, sm) => path ? `<img class="crest${sm ? ' sm' : ''}" src="${esc(pub('crests', path))}" alt="">` : `<span class="av"${sm ? ' style="width:30px;height:30px;font-size:14px;border-radius:9px"' : ''}>${ini(name)}</span>`;
const bd = (t, c) => `<span class="badge ${c || ''}">${esc(t)}</span>`;
const fail = (e, m) => { console.error(e); toast(m || (e && e.message) || 'Algo deu errado. Tente de novo.'); };
const waLink = w => { let d = String(w || '').replace(/\D/g, ''); if (!d) return ''; if (d.length <= 11) d = '55' + d; return 'https://wa.me/' + d; };
const myRole = () => (N.groups.find(x => x.group_id === N.gid) || {}).role;
const isAdm = () => myRole() === 'admin';
// 2.9.0: ao vivo — jogador com a função adicional (live) ou conta "só ao vivo" (role 'aovivo')
const liveOnly = () => myRole() === 'aovivo';
const canLive = () => isAdm() || liveOnly() || !!((N.memAll || []).find(m => m.user_id === N.uid && m.status === 'ativo' && m.live));
const draw = () => { const st = preDraw(); render(); helpify(); capBadges(); postDraw(st); lpWatch(); if (N.fv) fotoZoom(); mapsAfter(); };
/* textos longos de explicação recolhidos num botão de ajuda */
const HLP = new Set(); let hxN = 0;
function helpify() {
  const root = document.querySelector('main'); if (!root) return;
  root.querySelectorAll('small, p.mut, .note, p.hint').forEach(el => {
    if (el.dataset.hx || el.closest('.ov, .warnbox, .mystat, .drw, header, .bnav, [role=alert], .cropov, .hero, button, a, label, summary')) return;
    if (el.querySelector('input, select, button, textarea, a, img, svg')) return;
    if (el.parentElement && el.parentElement.closest('small, p.mut, .note, .hlpx')) return;
    const t = el.textContent.replace(/\s+/g, ' ').trim(); if (t.length < 100 || /⚠|❌|🚫|⛔/.test(t)) return;
    let pv = el.previousElementSibling; while (pv && pv.tagName === 'BR') { const br = pv; pv = pv.previousElementSibling; if (pv && pv.classList.contains('hlpx')) br.remove(); }
    el.dataset.hx = 1;
    if (pv && pv.classList.contains('hlpx')) { pv.appendChild(el); return; }   // texto seguido: entra na mesma caixa
    const k = t.slice(0, 90), op = HLP.has(k), box = document.createElement('div'); box.className = 'hlpx' + (op ? ' open' : ''); el.before(box); box.appendChild(el);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hlp'; b.title = t; b.dataset.k = k; b.setAttribute('aria-expanded', op ? 'true' : 'false');
    b.innerHTML = '<span aria-hidden="true">ⓘ</span> ' + (op ? 'Ocultar ajuda' : 'Ajuda');
    // 2.10.0: data-hh = o botão vai na linha do título (h2/h3 logo antes)
    const hd = el.dataset.hh && box.previousElementSibling;
    if (hd && /^H[23]$/.test(hd.tagName)) { box.id = 'hx' + (++hxN); b.dataset.box = box.id; const w = document.createElement('div'); w.className = 'hhrow'; hd.before(w); w.appendChild(hd); hd.style.margin = '0'; w.appendChild(b); }
    else box.before(b);
  });
}
document.addEventListener('click', e => { const b = e.target.closest('.hlp'); if (!b) return; e.preventDefault();
  const el = b.dataset.box ? document.getElementById(b.dataset.box) : b.nextElementSibling, k = b.dataset.k, op = !HLP.has(k); op ? HLP.add(k) : HLP.delete(k);
  if (el) el.classList.toggle('open', op);
  b.setAttribute('aria-expanded', op ? 'true' : 'false'); b.innerHTML = '<span aria-hidden="true">ⓘ</span> ' + (op ? 'Ocultar ajuda' : 'Ajuda'); });


// 2.10.0: etiquetas sempre com a primeira letra maiúscula (ex.: "avulso" → "Avulso"), no app todo
function capBadges() {
  document.querySelectorAll('.badge').forEach(el => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const m = n.nodeValue.match(/^([^0-9A-Za-zÀ-ÿ]*)([a-zà-ÿ])/); if (m) n.nodeValue = m[1] + m[2].toUpperCase() + n.nodeValue.slice(m[0].length); if (/[0-9A-Za-zÀ-ÿ]/.test(n.nodeValue)) break; }
  });
}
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
  const [p, c, o, b] = await Promise.all([
    N.sb.from('profiles').select('*').eq('id', N.uid).maybeSingle(),
    N.sb.from('profile_contacts').select('whatsapp').eq('user_id', N.uid).maybeSingle(),
    N.sb.from('app_admins').select('user_id').eq('user_id', N.uid).maybeSingle(),
    N.sb.from('profile_birthdays').select('birth_date').eq('user_id', N.uid).maybeSingle()
  ]);
  if (p.error) throw p.error;
  N.me = p.data; N.wa = (c.data && c.data.whatsapp) || ''; N.owner = !!o.data; N.birth = (b && b.data && b.data.birth_date) || '';
  N.dev = !!user.is_anonymous;
  const done = N.dev || (N.me && N.me.full_name && N.me.nickname && N.me.terms_accepted_at);
  N.gate = done ? null : 'cadastro';
  if (!done) N.f = {full_name: N.me ? N.me.full_name : '', nickname: N.me ? N.me.nickname : '', position: (N.me && N.me.position) || 'MEI', whatsapp: N.wa, birth: N.birth, terms: false};
  await loadGroups();
  if (N.dev) { await loadTablet(); const gs = N.groups.filter(x => x.status === 'ativo'); if (!N.tbl && gs.length === 1 && !N.gid) setTimeout(() => act('open', {dataset: {id: gs[0].group_id}}), 0); draw(); return; }
  loadNtf(); ntfSub(); loadFlags(); loadCamps().then(() => { if (N.openC && N.camps.some(c => c.id === N.openC)) { const c0 = N.openC; N.openC = null; act('copen', {dataset: {id: c0}}); } else if (!N.v && !N.busy) draw(); });
  const code = localStorage.getItem('dazum-convite');
  if (code && done) await openInvite(code);
  else if (done && N.openG && N.groups.some(x => x.group_id === N.openG && x.status === 'ativo')) { const g0 = N.openG; N.openG = null; setTimeout(() => act('open', {dataset: {id: g0}}), 0); }
}
// 2.1.0: central de avisos (tabela notifications)
async function loadNtf() {
  try { const r = await N.sb.from('notifications').select('id,group_id,title,body,kind,created_at,read_at').is('campo_id', null).order('created_at', {ascending: false}).limit(100);
    if (!r.error) { N.ntf = r.data || []; if (N.v === 'grupo' && !N.busy) draw(); } } catch (e) {}
}
function ntfSub() {
  if (N.ntfCh || !N.sb.channel || !N.uid) return;
  try { N.ntfCh = N.sb.channel('ntf-' + N.uid).on('postgres_changes', {event: 'INSERT', schema: 'public', table: 'notifications', filter: 'user_id=eq.' + N.uid}, ev => {
      if (!ev.new || (N.ntf || []).some(x => x.id === ev.new.id)) return; N.ntf = [ev.new].concat(N.ntf || []).slice(0, 100); if (N.v === 'grupo' && !N.busy) draw(); }).subscribe(); } catch (e) {}
}
const NTF_TAB = {pedido: 'jog', aviso: 'pel', avaliacao_adm: 'pel', churrasco: 'bbq', churrasco_pag: 'bbq', pag_informado: 'fin', pag_resultado: 'fin', cobranca: 'fin', entrada: 'pel', vaga: 'pel', cancelada: 'pel', times: 'sor', aniversario: 'jog', lista: 'pel', avaliacao: 'pel', ranking: 'est', lembrete: 'pel', destaques: 'pel'};
const NTF_ICO = {pedido: 'jog', aviso: 'pel', avaliacao_adm: 'pel', churrasco: 'bbq', churrasco_pag: 'bbq', pag_informado: 'fin', pag_resultado: 'fin', cobranca: 'fin', entrada: 'jog', vaga: 'pel', cancelada: 'pel', times: 'sor', aniversario: 'jog', lista: 'pel', avaliacao: 'est', ranking: 'est', lembrete: 'pel', destaques: 'est'};
const ntfUnread = () => (N.ntf || []).filter(x => !x.read_at).length;
const ago = ts => { const m = Math.round((Date.now() - new Date(ts).getTime()) / 60000); if (m < 1) return 'agora'; if (m < 60) return 'há ' + m + ' min'; const h = Math.round(m / 60); if (h < 24) return 'há ' + h + ' h'; if (h < 48) return 'ontem'; return dmy(ts); };
async function loadGroups() {
  const r = await N.sb.from('group_members').select('*,groups!group_members_group_id_fkey(name,crest_path,field_type,kind,category)').eq('user_id', N.uid);
  if (r.error) throw r.error;
  N.groups = (r.data || []).filter(x => x.groups).sort((a, b) => a.groups.name.localeCompare(b.groups.name, 'pt-BR'));
  N.pendG = {}; N.liveG = {};
  const gids = N.groups.filter(x => x.status === 'ativo').map(x => x.group_id);
  if (gids.length) { try { const lv = await N.sb.from('partidas').select('group_id').eq('status', 'andamento').in('group_id', gids); (lv.data || []).forEach(x => N.liveG[x.group_id] = 1); } catch (e) {} }
  if (N.groups.some(x => (x.role === 'admin' || isTreas(x)) && x.status === 'ativo')) {
    try { const q = await N.sb.rpc('my_pending'); (q.data || []).forEach(x => N.pendG[x.group_id] = (x.pending || 0) + (x.notices || 0) + (x.payments || 0) + (x.bbq || 0)); } catch (e) {}
  }
  flush();
}
async function loadGroup() {
  const gid = N.gid;
  const [g, m] = await Promise.all([
    N.sb.from('groups').select('*').eq('id', gid).single(),
    N.sb.from('group_members').select('*, profiles(photo_path,nickname)').eq('group_id', gid)
  ]);
  if (g.error) throw g.error; if (m.error) throw m.error;
  N.g = g.data; N.memAll = m.data || []; N.mem = N.memAll.filter(x => x.role !== 'aovivo'); N.rat = {}; N.cont = {}; N.inv = [];
  const ids = N.mem.filter(x => x.user_id).map(x => x.user_id);
  const reqs = [ids.length ? N.sb.from('profile_contacts').select('user_id,whatsapp').in('user_id', ids) : null];
  if (isAdm()) reqs.push(N.sb.from('member_admin_ratings').select('member_id,rating').eq('group_id', gid),
    N.sb.from('group_invites').select('*').eq('group_id', gid).eq('active', true).order('created_at', {ascending: false}));
  const [c, r, i] = await Promise.all(reqs);
  if (c && c.data) c.data.forEach(x => { if (x.whatsapp) N.cont[x.user_id] = x.whatsapp; });
  if (r && r.data) r.data.forEach(x => N.rat[x.member_id] = Number(x.rating));
  if (i && i.data) N.inv = i.data;
  N.lpc = null; if (isAdm()) { try { const q = await N.sb.rpc('live_pair_pending', {p_group: gid}); if (!q.error) N.lpc = q.data; } catch (e) {} }
  N.peer = {}; N.myr = null;
  try { const [pr, mr] = await Promise.all([isAdm() ? N.sb.rpc('peer_ratings', {p_group: gid}) : null, N.sb.rpc('my_rating', {p_group: gid})]);
    if (pr && pr.data) pr.data.forEach(x => N.peer[x.member_id] = {avg: x.avg == null ? null : Number(x.avg), n: x.n});
    if (mr && mr.data && mr.data[0]) N.myr = {avg: mr.data[0].avg == null ? null : Number(mr.data[0].avg), n: mr.data[0].n}; } catch (e) { /* banco sem avaliações */ }
  N.cardR = {}; try { const cr = await N.sb.rpc('card_ratings', {p_group: gid}); (cr.data || []).forEach(x => N.cardR[x.member_id] = x.overall); } catch (e) { /* banco sem cartas */ }
  N.cardY = {}; N.bbq = null; N.cardM = {}; N.rel = false; try { const rr = await N.sb.rpc('rank_release_active', {p_group: gid}); N.rel = !!(rr && rr.data); } catch (e) { /* banco sem divulgação mensal */ }
  await loadBdays();
  await loadPeladas();
  await loadPartidas();
  await loadFin();
  if (N.g && N.g.bbq_on) { try { await loadBbq(); } catch (e) { /* banco sem churrasco */ } }
  await loadAw();
}
// 2.5.0: destaques da última pelada encerrada, até a próxima pelada abrir
function awPel() {
  const now = Date.now(), L = N.pel.filter(x => x.status === 'encerrada' && N.parts.some(m => m.pelada_id === x.id && m.status === 'encerrada')).sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at)), p = L[0];
  if (!p) return null;
  const empty = x => x.status === 'encerrada' && !N.parts.some(m => m.pelada_id === x.id);   // pelada encerrada sem partidas não esconde os destaques
  if (N.pel.some(x => x.status !== 'cancelada' && !empty(x) && new Date(x.starts_at) > new Date(p.starts_at) && new Date(x.opens_at) <= now)) return null;
  return p;
}
// 2.8.0: destaques de uma pelada anterior (aberta pelo histórico)
async function loadAwFor(pid) {
  const p = N.pel.find(x => x.id === pid); if (!p || p.status !== 'encerrada') { N.aw = null; return; }
  try { const r = await N.sb.rpc('pelada_awards', {p_pelada: p.id}); N.aw = r.error ? null : Object.assign({pid: p.id, at: p.starts_at}, r.data || {}); } catch (e) { N.aw = null; }
}
async function loadAw() {
  if (N.ro && N.pid) return loadAwFor(N.pid);
  const p = awPel(); if (!p) { N.aw = null; return; }
  try { const r = await N.sb.rpc('pelada_awards', {p_pelada: p.id}); N.aw = r.error ? null : Object.assign({pid: p.id, at: p.starts_at}, r.data || {}); } catch (e) { N.aw = null; }
}
// 2.9.0: aniversariantes do grupo (só dia e mês), a partir do mês atual
function nivTab() {
  const now = spParts(Date.now()).d, cm = +now.slice(5, 7), cd = +now.slice(8, 10);
  const L = N.mem.filter(m => m.status !== 'pendente' && N.bd && N.bd[m.id]).map(m => ({m, d: N.bd[m.id][0], mo: N.bd[m.id][1]}));
  if (!L.length) return '<h2>Aniversariantes</h2><div class="note">Ninguém do grupo cadastrou a data de nascimento ainda. Cada um cadastra em Meu perfil (só o dia e o mês aparecem para o grupo).</div>';
  const ord = x => ((x.mo - cm + 12) % 12) * 100 + x.d - (x.mo === cm && x.d < cd ? -1200 : 0);
  L.sort((a, b) => ord(a) - ord(b) || a.m.display_name.localeCompare(b.m.display_name, 'pt-BR'));
  let h = '<h2>Aniversariantes</h2><p class="mut" data-hh="1">Quem cadastrou a data de nascimento no perfil aparece aqui, a partir dos próximos aniversários. Para o grupo aparecem só o dia e o mês.</p>', last = null;
  L.forEach(x => { const past = x.mo === cm && x.d < cd, key = past ? 'past' : x.mo;
    if (key !== last) { h += `<div class="seg">${past ? MESES[cm - 1] + ' (já passaram)' : MESES[x.mo - 1] + (x.mo === cm ? ' · este mês' : '')}</div>`; last = key; }
    const hoje = x.mo === cm && x.d === cd;
    h += `<div class="card mrow" ${hoje ? 'style="border-left:6px solid var(--pri)"' : ''}>${avatar(memPhoto(x.m), x.m.display_name)}<span class="sp nivl"><b>${esc(x.m.display_name)}</b><span class="nivd">${String(x.d).padStart(2, '0')}/${String(x.mo).padStart(2, '0')}</span>${hoje ? '<span class="badge" style="background:var(--pri);color:#fff;border-color:var(--pri)">🎂 hoje</span>' : ''}</span></div>`; });
  return h;
}
async function loadBdays() {
  N.bd = {};
  try { const r = await N.sb.rpc('group_birthdays', {p_group: N.gid}); (r.data || []).forEach(x => N.bd[x.member_id] = [x.dia, x.mes]); } catch (e) { /* sem aniversários */ }
}
async function loadPeladas() {
  const gid = N.gid;
  try { await N.sb.rpc('ensure_next_pelada', {p_group: gid}); } catch (e) { /* segue sem a automática */ }
  await loadJogos();   // 3.8.0: times
  const [r, ix] = await Promise.all([
    N.sb.from('peladas').select('*').eq('group_id', gid).order('starts_at', {ascending: false}).limit(15),
    fetchAll(() => N.sb.from('peladas').select('id,starts_at,status').eq('group_id', gid).order('starts_at', {ascending: false})).catch(() => null)
  ]);
  if (r.error) throw r.error;
  N.pel = (r.data || []).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
  N.pidx = ix || N.pel.slice().reverse();
  if (N.ro && N.pid && !N.pel.find(x => x.id === N.pid)) await pelRow(N.pid);
  N.nxt = null;
  if (N.g && N.g.auto_pelada && !isTime() && !N.pel.some(x => x.status === 'ativa')) { try { const q = await N.sb.rpc('next_pelada_info', {p_group: gid}); if (q.data && q.data[0] && q.data[0].opens_at) N.nxt = q.data[0]; } catch (e) { /* sem previsão */ } }
  if (!N.ro || !N.pel.find(x => x.id === N.pid)) { N.ro = false; N.pid = curPelId(); }
  await loadRate();
  await loadPres();
  if (isAdm()) {
    const [f, n] = await Promise.all([
      N.sb.rpc('absence_report', {p_group: gid}),
      N.sb.from('admin_notices').select('*').eq('group_id', gid).eq('seen', false).order('created_at', {ascending: false})
    ]);
    N.fal = {}; N.falP = {}; N.abs = f.data || [];
    const yr = spParts(Date.now()).d.slice(0, 4);
    N.abs.filter(x => x.kind === 'falta').forEach(x => { N.falP[x.pelada_id + '|' + x.member_id] = 1; if (spParts(x.starts_at).d.slice(0, 4) === yr) N.fal[x.member_id] = (N.fal[x.member_id] || 0) + 1; });
    N.nts = n.data || [];
  }
}
// 1.17.0: avaliações abertas (a pelada encerrada mais recente com período em andamento)
const rateOpen = () => N.pel.filter(x => x.status === 'encerrada' && x.rate_until && new Date(x.rate_until) > Date.now()).pop() || null;
async function loadRate() {
  N.rl = null; N.rp = null; const p = rateOpen(); if (!p) return;
  try {
    const [a, b] = await Promise.all([N.sb.rpc('rate_list', {p_pelada: p.id}), isAdm() ? N.sb.rpc('rate_progress', {p_pelada: p.id}) : null]);
    const list = {}; (a.data || []).forEach(x => list[x.member_id] = x.score == null ? null : Number(x.score));
    N.rl = {pid: p.id, list}; if (b && b.data && b.data[0]) N.rp = b.data[0];
  } catch (e) { /* banco sem avaliações */ }
}
function rateCard(p, top) {
  if (!p || !p.rate_until || new Date(p.rate_until) <= Date.now() || (N.ro && !top)) return '';
  const adm = isAdm(), L = N.rl && N.rl.pid === p.id ? N.rl.list : {}, ids = Object.keys(L);
  const by = id => N.mem.find(m => m.id === id) || {display_name: '?', position: ''};
  ids.sort((a, b) => by(a).display_name.localeCompare(by(b).display_name, 'pt-BR'));
  const done = ids.filter(id => L[id] != null).length;
  const star = (id, k) => `<button data-a="n:rate" data-id="${id}" data-v="${k}" aria-label="Nota ${k}" style="min-width:34px;min-height:38px;padding:0 2px;border:0;background:transparent;font-size:24px;line-height:1;color:${L[id] != null && L[id] >= k ? '#e0a100' : '#c9d1cc'}">★</button>`;
  let h = `<div class="card" style="border-left:6px solid #e0a100"><b>⭐ Avalie quem jogou com você${top ? ` · pelada de ${esc(whenShort(p.starts_at))}` : ''}</b><br><small>Dê de 1 a 5 estrelas para cada um. As notas são anônimas: ninguém vê quem deu cada nota. Avaliações abertas até ${esc(whenShort(p.rate_until))}.</small>`;
  const sv = N.rsv || {};
  if (ids.length) h += (done === ids.length ? `<div class="note" style="margin-top:8px;background:#e7f6ee;border-color:#9bd5b4">✅ <b>Pronto! Suas ${ids.length} avaliações estão salvas.</b> Dá para mudar até ${esc(whenShort(p.rate_until))}.</div>`
      : `<small style="display:block;margin-top:6px"><b>Você avaliou ${done} de ${ids.length}.</b> Cada estrela é salva na hora, não precisa de botão. Toque de novo na mesma estrela para tirar a nota.</small>`) + ids.map(id => { const m = by(id);
      const st = sv[id] === 'ok' ? ' <small style="color:#0a8a50;font-weight:700">✓ salvo</small>' : sv[id] === 'err' ? ' <small style="color:#c0392b;font-weight:700">⚠ não salvou</small>' : '';
      return `<div class="row" style="flex-wrap:nowrap;margin-top:8px">${avatar(memPhoto(m), m.display_name)}<span class="sp"><b>${esc(m.display_name)}</b>${st}<br><small class="mut">${esc(m.position || '')}</small></span><span style="display:flex;flex:none">${[1, 2, 3, 4, 5].map(k => star(id, k)).join('')}</span></div>`; }).join('');
  else if (!adm) return '';
  else h += `<small style="display:block;margin-top:6px">Você não jogou nesta pelada, então não tem ninguém para avaliar.</small>`;
  h += `</div>`;
  if (adm) { const rp = N.rp || {}, pl = rp.players || 0, dn = rp.done != null ? rp.done : (rp.raters || 0), all = pl > 0 && dn >= pl, pc = pl ? Math.round(100 * Math.min(dn, pl) / pl) : 0;
    h += `<div class="card" style="border-left:6px solid ${all ? '#0a9a5c' : '#8a958f'}${all ? ';background:#eef9f2' : ''}"><b>🛠️ Administração: avaliações da pelada</b>
      ${all ? `<div style="margin-top:6px;font-size:17px;font-weight:800;color:#0a7a45">🎉 Todos os ${pl} jogadores já avaliaram</div>` : pl ? `<div style="margin-top:8px;height:10px;border-radius:5px;background:#e3e8e5;overflow:hidden"><div style="height:100%;width:${pc}%;background:#e0a100"></div></div>
      <small style="display:block;margin-top:4px"><b>${dn} de ${pl} jogadores terminaram de avaliar · faltam ${pl - dn}</b>${rp.raters != null && rp.raters > dn ? ` (${rp.raters} começaram)` : ''}</small>` : ''}
      <small style="display:block;margin-top:4px">Enquanto as avaliações estiverem abertas, a próxima pelada não é criada. Este quadro só aparece para administradores.</small>
      <button class="${all ? 'pri' : ''}" style="width:100%;margin-top:8px" data-a="n:rateclose">${all ? 'Encerrar agora e liberar a próxima pelada' : 'Encerrar as avaliações de todos'}</button></div>`; }
  return h;
}
function rateCloseHtml() {
  if (!N.rcm) return ''; const p = rateOpen(); if (!p) { N.rcm = false; return ''; } const rp = N.rp || {}, pl = rp.players || 0, dn = rp.done != null ? rp.done : (rp.raters || 0), all = pl > 0 && dn >= pl;
  return `<div class="ov" style="z-index:45"><div class="box" style="max-width:420px"><b>Encerrar as avaliações para todos?</b>
    <p style="margin:10px 0">${all ? `Todos os ${pl} jogadores já avaliaram. Ao encerrar, ninguém poderá mais mudar as notas desta pelada e a próxima pelada fica liberada.` : `Ao encerrar antes do prazo, <b>nenhum jogador poderá mais fazer avaliações</b> para a pelada de ${esc(whenShort(p.starts_at))}.${pl ? ` ${dn} de ${pl} terminaram de avaliar.` : ''}`} Confirma?</p>
    <div class="row"><button class="sp" data-a="n:rcmx">Cancelar</button><button class="sp ${all ? 'pri' : 'dng on'}" data-a="n:rateclosego">Encerrar para todos</button></div></div></div>`;
}
const myRatCard = () => { if (!N.g || (!N.g.ratings_on && !(N.myr && N.myr.n))) return ''; const r = N.myr || {n: 0};
  return `<div class="card"><b>⭐ Sua nota nas avaliações dos colegas</b><br>${r.avg != null ? `<span class="big2">${String(r.avg.toFixed(1)).replace('.', ',')}</span> <small>de 5 · ${r.n} avaliações nos últimos 12 meses</small>` : `<small>${r.n ? `Você tem ${r.n} ${r.n > 1 ? 'avaliações' : 'avaliação'}. ` : ''}A média aparece a partir de 5 avaliações.</small>`}<br><small class="mut">Só você vê a sua média; com o ranking aberto, os colegas veem o número da sua carta (média × 20). As notas são anônimas e contam depois que o período de avaliação termina.</small></div>`; };
const peerTxt = id => { const q = N.peer && N.peer[id]; if (!q) return ''; return q.avg != null ? `Avaliação dos colegas: <b>${String(q.avg.toFixed(1)).replace('.', ',')}</b> (${q.n} notas) · no sorteio vale 30% (70% é a nota adm.)` : `Avaliação dos colegas: ${q.n} ${q.n > 1 ? 'notas' : 'nota'} (a média aparece com 5)`; };
// busca uma pelada antiga (fora das 15 mais recentes) para consulta
async function pelRow(id) {
  if (N.pel.find(x => x.id === id)) return true;
  const r = await N.sb.from('peladas').select('*').eq('id', id).single();
  if (r.error || !r.data) return false;
  N.pel = N.pel.concat([r.data]).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
  return true;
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
    })
    .on('postgres_changes', {event: '*', schema: 'public', table: 'fin_payments', filter: 'group_id=eq.' + N.gid}, () => {
      clearTimeout(N.rtF);
      N.rtF = setTimeout(async () => { if (N.v !== 'grupo' || N.busy || !finOn()) return; try { await loadFin(); draw(); } catch (e) {} }, 600);
    });
  // 1.23.1: lista de churrasco atualizada sozinha (só recarrega com a aba Churrasco aberta)
  const bqRt = () => { clearTimeout(N.rtB); N.rtB = setTimeout(async () => { if (N.v !== 'grupo' || !(N.g && N.g.bbq_on) || N.busy || N.bqed) return; try { await loadBbq(); draw(); } catch (e) {} }, 500); };
  N.rt.on('postgres_changes', {event: '*', schema: 'public', table: 'bbq_entries', filter: 'group_id=eq.' + N.gid}, bqRt)
    .on('postgres_changes', {event: '*', schema: 'public', table: 'bbq_lists', filter: 'group_id=eq.' + N.gid}, bqRt).subscribe();
  subscribe2();
}
function unsubscribe() { if (N.rt) { try { N.sb.removeChannel(N.rt); } catch (e) {} N.rt = null; } unsubscribe2(); }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && N.v === 'grupo' && N.gid && !N.busy) run(async () => { await loadPeladas(); if (N.g && N.g.bbq_on) await loadBbq(); await loadAw(); });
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
const head = (t, back, extra) => `<header>${back ? `<button class="ib" data-a="n:${back}" aria-label="Voltar">‹</button>` : `<img src="icones/icon-192-v2.png" alt="" width="34" height="34" style="border-radius:8px">`}<h1>${t}</h1>${extra || ''}</header>`;
const legal = `<p style="text-align:center"><small><a href="docs/termos.html" target="_blank">Termos de Uso</a> · <a href="docs/privacidade.html" target="_blank">Política de Privacidade</a></small></p>`;

function loginView() {
  const m = N.mode, f = N.f;
  let form;
  if (m === 'dev') form = `<p style="margin:0 0 8px"><b>Dispositivo do ao vivo</b><br><small>Para o celular ou tablet que fica no jogo, sem conta. Peça o código de 6 números a um administrador (Convites → Celulares do ao vivo).</small></p>
    <label for="dc">Código</label><input type="text" id="dc" inputmode="numeric" maxlength="6" autocomplete="one-time-code" value="${esc(f.dcode || '')}" data-nd="dcode" style="font-size:24px;letter-spacing:.2em;text-align:center">
    <button class="pri cta" style="width:100%;margin-top:12px" data-a="n:devpair">Entrar</button><button class="ghost" style="width:100%;margin-top:6px" data-a="n:mode" data-v="entrar">Voltar</button>`;
  else if (m === 'esqueci') form = `<label for="le">Email</label><input type="text" id="le" inputmode="email" autocomplete="email" value="${esc(f.email || '')}" data-nd="email"><button class="pri" style="width:100%;margin-top:12px" data-a="n:reset">Enviar link para nova senha</button><button class="ghost" style="width:100%;margin-top:6px" data-a="n:mode" data-v="entrar">Voltar</button>`;
  else form = (m === 'criar' ? `<label for="ln">Nome completo</label><input type="text" id="ln" autocomplete="name" value="${esc(f.name || '')}" data-nd="name">` : '') +
    `<label for="le">Email</label><input type="text" id="le" inputmode="email" autocomplete="email" value="${esc(f.email || '')}" data-nd="email"><label for="lp">Senha${m === 'criar' ? ' (mínimo 8 caracteres)' : ''}</label><input type="password" id="lp" autocomplete="${m === 'criar' ? 'new-password' : 'current-password'}" data-nd="pass" style="width:100%;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;background:var(--card);min-height:44px">` +
    `<button class="pri cta" style="width:100%;margin-top:12px" data-a="n:${m === 'criar' ? 'signup' : 'signin'}">${m === 'criar' ? 'Criar conta' : 'Entrar'}</button>` +
    `<div class="row" style="margin-top:6px">${m === 'criar' ? '<button class="ghost sp" data-a="n:mode" data-v="entrar">Já tenho conta</button>' : '<button class="ghost sp" data-a="n:mode" data-v="criar">Criar conta com email</button><button class="ghost sp" data-a="n:mode" data-v="esqueci">Esqueci a senha</button>'}</div>`;
  return `<main><div class="hero">${hexLogo(96, true)}${lockup(30, false).replace(/<svg[\s\S]*?<\/svg>/, "")}<p>Dá um banho na organização da pelada</p></div>
  ${N.msg ? `<div class="note">${esc(N.msg)}</div>` : ''}
  <div class="card"><button class="gbtn-g" data-a="n:google"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Entrar com Google</button>${isIOS && standalone() ? `<div class="note" style="margin-top:10px;text-align:left"><b>📱 No iPhone, com o app na tela de início:</b> se depois do Google você voltar para cá sem entrar, use <b>"Esqueci a senha"</b> com o mesmo e-mail da sua conta Google. Abra o link que chega no e-mail (ele abre no Safari), crie uma senha e volte aqui para entrar com <b>e-mail e senha</b>. É a mesma conta, com tudo o que você já tem. A senha do Gmail não serve aqui.</div>` : ''}
  <div class="or">ou</div>${form}</div>
  ${m !== 'dev' ? '<button class="ghost" style="width:100%;margin-top:4px" data-a="n:devmode">📡 Conectar dispositivo exclusivo do ao vivo</button><button class="ghost" style="width:100%;margin-top:4px" data-a="n:busca">🔎 Buscar campos e horários (sem conta)</button>' : ''}
${legal}</main>`;
}

function profileForm(first) {
  const f = N.f;
  return `<div style="text-align:center;margin:8px 0 4px">${avatar(N.me && N.me.photo_path, f.nickname || f.full_name, 1)}<div class="row" style="justify-content:center;margin-top:8px"><label class="pc" style="display:inline-flex;align-items:center;cursor:pointer;margin:0;font-weight:600;border:1px solid var(--bd);background:var(--card2)">📷 ${N.me && N.me.photo_path ? 'Trocar foto' : 'Adicionar foto'}<input type="file" accept="image/*" data-nf="avatar" style="display:none"></label>${N.me && N.me.photo_path ? '<button class="ghost" data-a="n:rmphoto">Remover</button>' : ''}</div></div>
  <label for="pf-n">Nome completo</label><input type="text" id="pf-n" autocomplete="name" maxlength="120" value="${esc(f.full_name || '')}" data-nd="full_name">
  <label for="pf-a">Apelido (como aparece nos times)</label><input type="text" id="pf-a" maxlength="40" value="${esc(f.nickname || '')}" data-nd="nickname">
  <label>Posição</label><div class="chips">${POSP.map(p => `<button class="chip ${f.position === p ? 'on' : ''}" data-a="n:fpos" data-v="${p}">${p}</button>`).join('')}</div>
  <label for="pf-w">WhatsApp</label><input type="text" id="pf-w" inputmode="tel" maxlength="20" placeholder="(48) 99999-0000" value="${esc(f.whatsapp || '')}" data-nd="whatsapp"><small>Só administradores e tesoureiros dos seus grupos veem.</small>
  ${N.groups.some(x => x.groups && x.groups.kind === 'time') ? `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:10px"><input type="checkbox" ${f.wa_teams !== false ? 'checked' : ''} data-nd="wa_teams"><span>Mostrar meu WhatsApp para outros times<br><small>Só quando você for o responsável por um time: aparece nas telas entre times, para os outros times combinarem jogos com você.</small></span></label>` : ''}
  <label for="pf-b">Data de nascimento (opcional)</label><input type="date" id="pf-b" min="1900-01-01" max="${new Date().toISOString().slice(0, 10)}" value="${esc(f.birth || '')}" data-nd="birth"><small>Os colegas de grupo veem só o dia e o mês: no mês do seu aniversário aparece 🎂 ao lado do seu nome. O ano não aparece para ninguém.</small>
  ${first ? `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:16px"><input type="checkbox" ${f.terms ? 'checked' : ''} data-nd="terms"> <span>Li e aceito os <a href="docs/termos.html" target="_blank">Termos de Uso</a> e a <a href="docs/privacidade.html" target="_blank">Política de Privacidade</a>.</span></label>` : ''}
  ${first ? '<button class="pri" style="width:100%;margin-top:14px" data-a="n:saveprof">Concluir cadastro</button>' : saveBtn('perfil', 'Salvar perfil', 'saveprof')}`;
}
const cadastroView = () => head('Complete seu cadastro') + `<main><p class="mut">Falta pouco. Esses dados aparecem para os participantes dos seus grupos.</p>${profileForm(true)}<button class="ghost" style="width:100%;margin-top:8px" data-a="n:signout">Sair</button></main>`;
const recoveryView = () => head('Nova senha') + `<main><label for="np1">Nova senha (mínimo 8 caracteres)</label><input type="password" id="np1" data-nd="p1" style="width:100%;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;background:var(--card);min-height:44px"><label for="np2">Repita a nova senha</label><input type="password" id="np2" data-nd="p2" style="width:100%;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;background:var(--card);min-height:44px"><button class="pri" style="width:100%;margin-top:12px" data-a="n:newpass">Salvar nova senha</button></main>`;

function perfilView() {
  return head('Meu perfil', 'home') + `<main>${profileForm(false)}
  <h2>Meus grupos</h2><small>O apelido do perfil é só a sugestão inicial. Em cada grupo você pode ter um apelido diferente.</small>${N.groups.length ? N.groups.map(x => `<div class="card"><div class="row">${crest(x.groups.crest_path, x.groups.name, 1)}<span class="sp"><b>${esc(x.groups.name)}</b></span>${bd(x.status === 'pendente' ? 'aguardando aprovação' : roleLbl(x))}</div>${x.status === 'pendente' ? '' : `<div class="row" style="margin-top:8px"><input type="text" id="gn-${x.group_id}" class="sp" maxlength="40" value="${esc(x.display_name || '')}" aria-label="Apelido em ${esc(x.groups.name)}"><button data-a="n:gname" data-id="${x.group_id}">Salvar apelido</button></div>`}</div>`).join('') : '<p class="mut">Você ainda não participa de nenhum grupo.</p>'}
  ${pushCard()}
  <h2>Conta</h2><button style="width:100%" data-a="n:signout">Sair da conta</button>
  <button class="dng ${N.dcf ? 'on' : ''}" style="width:100%;margin-top:10px" data-a="n:delacc">${N.dcf ? 'Toque de novo para excluir a conta' : 'Excluir minha conta'}</button>
  <small>Ao excluir, seu perfil, foto e WhatsApp são apagados. Suas estatísticas continuam nos grupos como jogador sem conta.</small>${legal}</main>`;
}

function conviteView() {
  const i = N.invInfo, already = i && N.groups.find(x => x.group_id === i.group_id);
  return head('Convite', 'home') + `<main>${i ? `<div style="text-align:center;margin:20px 0">${i.crest_path ? `<img src="${esc(pub('crests', i.crest_path))}" alt="" style="width:120px;height:120px;object-fit:contain;background:#fff;border-radius:50%;padding:10px;box-shadow:0 0 0 1px rgba(0,0,0,.08)">` : ''}<h2>${esc(i.group_name)}</h2><p class="mut">Você foi convidado para participar deste grupo no DAZUM.</p></div>` +
    (already ? `<div class="note">${already.status === 'pendente' ? 'Seu pedido já foi enviado. Aguarde a aprovação de um administrador.' : 'Você já participa deste grupo.'}</div><button style="width:100%" data-a="n:home">Ir para o início</button>`
      : `<button class="pri" style="width:100%" data-a="n:join">Pedir para entrar</button><small>Um administrador do grupo precisa aprovar o seu pedido.</small>`)
    : `<div class="note">Este convite é inválido ou expirou. Peça um link novo ao administrador do grupo.</div><button style="width:100%" data-a="n:home">Ir para o início</button>`}</main>`;
}

const absLine = id => { const A = (N.abs || []).filter(x => x.member_id === id); if (!A.length) return '';
  const fm = k => A.filter(x => x.kind === k).map(x => spDay(x.starts_at).split('-').reverse().join('/')).join(', ');
  const f = fm('falta'), d = fm('desistencia');
  return `<div class="note" style="margin:0 0 8px">${f ? '🚩 Faltas: ' + f : ''}${f && d ? '<br>' : ''}${d ? '↩ Desistências depois do prazo: ' + d : ''}</div>`; };
function memberEdit(m) {
  const f = N.f, r = N.rat[m.id];
  return `<div class="card" data-sc="me-${m.id}"><div class="row" style="flex-wrap:nowrap;margin-bottom:6px">${avatar(memPhoto(m), m.display_name, 1)}<div class="sp"><label class="pc" style="display:inline-flex;align-items:center;cursor:pointer;margin:0;font-weight:600;border:1px solid var(--bd);background:var(--card);min-height:40px">📷 ${m.photo_path ? 'Trocar foto' : 'Adicionar foto'}<input type="file" accept="image/*" data-nf="mphoto:${m.id}" style="display:none"></label>${m.photo_path ? ` <button class="ghost" style="min-height:40px" data-a="n:mphdel" data-id="${m.id}">Remover</button>` : ''}<br><small>${m.photo_path ? 'Foto definida pelo grupo: aparece no lugar da foto do perfil.' : m.user_id ? 'Hoje aparece a foto do perfil. Uma foto do grupo fica no lugar dela.' : 'Jogador sem conta. A foto continua mesmo depois de ligar a uma conta.'}</small></div></div>
  ${absLine(m.id)}<label for="me-n" style="margin-top:0">Nome no grupo</label><input type="text" id="me-n" maxlength="40" value="${esc(f.display_name)}" data-nd="display_name">
  <div class="row" style="margin-top:10px"><label style="margin:0" for="me-p">Posição</label><select id="me-p" style="width:auto" data-nd="position">${posList().map(p => `<option ${f.position === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
  <label style="margin:0" for="me-r">Papel</label><select id="me-r" style="width:auto" data-nd="role" ${m.user_id ? '' : 'disabled'}>${['jogador', 'admin'].map(k => `<option value="${k}" ${f.role === k ? 'selected' : ''}>${ROLE[k]}</option>`).join('')}</select></div>
  ${m.user_id && f.role === 'jogador' ? `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:10px"><input type="checkbox" ${f.live ? 'checked' : ''} data-nd="live"><span><b>Ao vivo</b><br><small>Pode iniciar a partida com os times publicados, marcar os lances e encerrar a partida. Não sorteia e não vê as notas. Administradores já fazem o ao vivo.</small></span></label>` : ''}
  ${m.user_id && finOn() ? `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:10px"><input type="checkbox" ${f.treasurer ? 'checked' : ''} data-nd="treasurer"><span><b>Tesoureiro</b><br><small>Cuida do financeiro (confirma pagamentos e faz os lançamentos). Pode ser jogador ou administrador, e o grupo pode ter mais de um.</small></span></label>` : ''}
  ${m.user_id ? '' : '<small>Jogador sem conta: o papel só pode mudar depois que ele criar a conta.</small>'}
  <label>Tipo</label><div class="chips"><button class="chip ${f.mensalista ? 'on' : ''}" data-a="n:fset" data-k="tipo" data-v="mensalista">Mensalista</button><button class="chip ${!f.mensalista && !f.aluguel ? 'on' : ''}" data-a="n:fset" data-k="tipo" data-v="avulso">Avulso</button>${f.position === 'GK' ? `<button class="chip ${!f.mensalista && f.aluguel ? 'on' : ''}" data-a="n:fset" data-k="tipo" data-v="aluguel">Goleiro de aluguel</button>` : ''}</div>
  <label>Situação</label><div class="chips"><button class="chip ${f.status === 'ativo' ? 'on' : ''}" data-a="n:fset" data-k="status" data-v="ativo">Ativo</button><button class="chip ${f.status === 'inativo' ? 'on' : ''}" data-a="n:fset" data-k="status" data-v="inativo">Inativo</button></div>
  <div class="row" style="margin-top:10px"><span class="nt" style="margin-left:0"><small>Nota adm.</small><button class="ic" data-a="n:fnota" data-d="-0.5" aria-label="Diminuir nota">−</button><b>${f.rating == null ? '–' : String(f.rating).replace('.', ',')}</b><button class="ic" data-a="n:fnota" data-d="0.5" aria-label="Aumentar nota">+</button></span></div>${peerTxt(m.id) ? `<small style="display:block;margin-top:4px">⭐ ${peerTxt(m.id)}</small>` : ''}
  <div class="row" style="margin-top:12px"><button class="pri sp" data-a="n:memsave" data-id="${m.id}">Salvar</button><button class="sp" data-a="n:memcancel">Cancelar</button></div>
  ${m.user_id ? '' : `<button style="width:100%;margin-top:8px" data-a="n:claim" data-id="${m.id}">🙋 Este jogador sou eu</button><small>Junta este cadastro à sua conta: você fica com o nome, a posição, a nota e o histórico dele.</small>`}
  <button class="dng ${N.rcf === m.id ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:memdel" data-id="${m.id}">${N.rcf === m.id ? 'Toque de novo para remover do grupo' : 'Remover do grupo'}</button>${r == null ? '' : ''}</div>`;
}

// 2.10.1: com o código na tela, confere a cada 4 s se o celular já entrou (ou se o código venceu)
function lpWatch() {
  const on = () => N.v === 'grupo' && N.tab === 'conv' && N.lpc && N.sb;
  if (!on() || N.lpT) return;
  N.lpT = setInterval(async () => {
    if (!on()) { clearInterval(N.lpT); N.lpT = null; return; }
    if (N.busy) return;
    const P = N.lpc;
    if (new Date(P.expires_at) <= new Date()) { N.lpc = null; clearInterval(N.lpT); N.lpT = null; draw(); return; }
    try {
      const q = await N.sb.rpc('live_pair_pending', {p_group: N.gid}); if (q.error || q.data || N.lpc !== P) return;
      clearInterval(N.lpT); N.lpT = null;
      const n0 = (N.memAll || []).filter(m => m.role === 'aovivo').length; await loadGroup();
      if ((N.memAll || []).filter(m => m.role === 'aovivo').length > n0) toast('✔ ' + P.name + ' conectado');
      N.lpc = null; draw();
    } catch (e) {}
  }, 4000);
}
// 2.10.0: celulares do ao vivo (entram com código, sem conta), no menu Convites
const liveDevHtml = () => proOk('aovivo_cel') ? liveDevHtml0() : '';
function liveDevHtml0() {
  const L = (N.memAll || []).filter(m => m.role === 'aovivo' && !m.tablet_campo), TB = (N.memAll || []).filter(m => m.tablet_campo), P = N.lpc, f = N.f;
  let h = `<h2>Celulares do ao vivo${L.length ? ' · ' + L.length : ''}</h2><small data-hh="1">Para um celular que fica no jogo sem conta de ninguém (ex.: o celular do campo). Ele entra no grupo com um código e só faz o ao vivo: inicia a partida com os times publicados, marca os lances e encerra. Não aparece na lista de jogadores e não recebe avisos.</small>`;
  h += TB.map(m => `<div class="card mrow">${avatar(null, m.display_name)}<span class="sp"><b>${esc(m.display_name)}</b><span class="bdg">${bd('Tablet do campo', 'st-live')}</span><br><small>Abre com a senha do tablet (Ajustes → Campo do DAZUM)</small></span></div>`).join('');
  h += L.map(m => `<div class="card mrow">${avatar(null, m.display_name)}<span class="sp"><b>${esc(m.display_name)}</b><span class="bdg">${bd('Ao vivo', 'st-live')}</span></span><button class="dng ${N.ldcf === m.id ? 'on' : ''}" data-a="n:ldrem" data-id="${m.id}">${N.ldcf === m.id ? 'Confirmar' : 'Remover'}</button></div>`).join('');
  if (P && new Date(P.expires_at) > new Date()) h += `<div class="card" style="text-align:center"><b>Código para "${esc(P.name)}"</b><div class="lpcode">${esc(P.code)}</div><small>Vale até ${hm(P.expires_at)} e só uma vez.</small>
    <p style="margin:10px 0 6px">No celular: abra o app, toque em <b>"Conectar dispositivo exclusivo do ao vivo"</b> e digite o código. Ou envie o link para o celular.</p>
    <div class="row"><button class="sp" data-a="n:lpshare">Enviar link</button><button class="sp" data-a="n:lpcopy">Copiar código</button><button class="sp" data-a="n:lpcancel">Cancelar</button></div></div>`;
  else h += `<div class="card"><label for="lp-n" style="margin-top:0">Nome do celular</label><div class="row" style="flex-wrap:nowrap"><input type="text" id="lp-n" class="sp" maxlength="40" placeholder="Ex.: Celular do campo" value="${esc(f.lp_name || '')}" data-nd="lp_name"><button class="pri" data-a="n:lpnew">Gerar código</button></div></div>`;
  return h;
}
const jogTab = () => jogTab0();
function jogTab0() {
  const adm = isAdm(), canWa = adm || myTreas();
  const pend = N.mem.filter(x => x.status === 'pendente'), noAcc = N.mem.filter(x => !x.user_id && x.status !== 'pendente');
  const act = N.mem.filter(x => x.status !== 'pendente').sort((a, b) => (a.status === 'inativo') - (b.status === 'inativo') || (b.mensalista - a.mensalista) || posList().indexOf(a.position) - posList().indexOf(b.position) || a.display_name.localeCompare(b.display_name, 'pt-BR'));
  let h = '';
  if (adm && pend.length) h += `<h2>Pedidos para entrar · ${pend.length}</h2>` + pend.map(m => `<div class="card"><div class="row">${avatar(memPhoto(m), m.display_name)}<span class="sp"><b>${esc(m.display_name)}</b><br><small>${esc(m.full_name || '')} · ${m.position}</small></span></div>
    ${noAcc.length ? `<details style="margin-top:6px"><summary><small>Ligar a um cadastro existente</small></summary><select id="lk-${m.id}"><option value="">Não, é um jogador novo</option>${noAcc.map(x => `<option value="${x.id}">É o ${esc(x.display_name)} (sem conta)</option>`).join('')}</select><small>Use quando a pessoa já jogava no grupo antes de ter conta: o histórico dela continua.</small></details>` : ''}
    <div class="row" style="margin-top:8px"><button class="pri sp" data-a="n:approve" data-id="${m.id}">Aprovar</button><button class="sp dng ${N.rcf === m.id ? 'on' : ''}" data-a="n:reject" data-id="${m.id}">${N.rcf === m.id ? 'Confirmar recusa' : 'Recusar'}</button></div></div>`).join('');
  const gkFirst = (a, b) => (a.position === 'GK' ? 0 : 1) - (b.position === 'GK' ? 0 : 1) || a.display_name.localeCompare(b.display_name, 'pt-BR');
  const ativo = act.filter(x => x.status === 'ativo');
  const grps = [['men', 'Mensalistas', ativo.filter(x => x.mensalista).sort(gkFirst)], ['avu', 'Avulsos', ativo.filter(x => !x.mensalista && !x.aluguel).sort(gkFirst)],
    ['alu', 'Goleiros de aluguel', ativo.filter(x => !x.mensalista && x.aluguel).sort((a, b) => a.display_name.localeCompare(b.display_name, 'pt-BR'))], ['ina', 'Inativos', act.filter(x => x.status === 'inativo').sort(gkFirst)]];
  const dv = debts();
  const rowOf = m => {
    if (N.ed === m.id) return memberEdit(m);
    const wa = m.user_id && canWa && N.cont[m.user_id];
    const inner = `${avatar(memPhoto(m), m.display_name)}<span class="sp"><b>${esc(m.display_name)}${bdTag(m.id)}</b><span class="bdg">${bd(m.position)}${bd(m.mensalista ? 'mensalista' : m.aluguel ? 'aluguel' : 'avulso')}${m.role === 'admin' ? bd(ROLE.admin, 'st-ok') : ''}${m.live && m.role !== 'admin' ? bd('Ao vivo', 'st-live') : ''}${isTreas(m) ? bd('Tesoureiro', 'st-tes') : ''}${m.user_id ? '' : bd('sem conta')}${m.status === 'inativo' ? bd('inativo', 'st-late') : ''}${adm && N.rat[m.id] != null ? bd('nota ' + String(N.rat[m.id]).replace('.', ',')) : ''}${adm && N.fal[m.id] ? bd(N.fal[m.id] + (N.fal[m.id] > 1 ? ' faltas' : ' falta') + ' no ano', 'st-late') : ''}${dv[m.id] && dv[m.id].v > 0 ? bd('💰 ' + brl(dv[m.id].v) + (dv[m.id].late ? ' atrasado' : ' em aberto'), dv[m.id].late ? 'st-late' : 'st-wait') : ''}</span>${wa ? `<a class="wa" href="${esc(waLink(wa))}" target="_blank" rel="noopener">WhatsApp ${esc(wa)}</a>` : ''}</span>${adm ? '<span class="mut">✎</span>' : ''}`;
    return adm ? `<button class="card mrow" data-a="n:memedit" data-id="${m.id}">${inner}</button>` : `<div class="card mrow">${inner}</div>`;
  };
  h += `<h2>Jogadores · ${ativo.length} ativos</h2>` + grps.filter(g => g[2].length).map(([k, l, L]) => `<details data-grp="${k}" ${N.jo[k] ? 'open' : ''} style="margin:10px 0"><summary><b>${l} · ${L.length}</b></summary>${L.map(rowOf).join('')}</details>`).join('');
  if (adm) h += `<h3>Cadastrar jogador sem conta</h3><small>Para avulsos, goleiros de aluguel ou quem ainda não instalou o app. Quando a pessoa criar a conta, você liga ao cadastro na aprovação.</small>
    <div class="row" style="margin-top:6px"><input type="text" id="nm-n" class="sp" maxlength="40" placeholder="Nome ou apelido" aria-label="Nome do jogador"><select id="nm-p" style="width:auto" aria-label="Posição">${posList().map(p => `<option ${p === defPos() ? 'selected' : ''}>${p}</option>`).join('')}</select><label style="margin:0;font-weight:400"><input type="checkbox" id="nm-m"> Mensalista</label><button class="pri" data-a="n:memadd">Adicionar</button></div>`;
  return h;
}

function convTab() {
  const i = N.inv[0];
  return `<h2>Link de convite</h2><small data-hh="1">Envie o link no grupo do WhatsApp. Cada pessoa cria a conta, pede para entrar e você aprova em Jogadores.</small>` +
    (i ? `<div class="card"><div class="lnk">${esc(BASE + '?convite=' + i.code)}</div><small>Criado em ${dmy(i.created_at)}</small>
      <div class="row" style="margin-top:8px"><button class="sp" data-a="n:invshare" data-v="${esc(i.code)}">Compartilhar</button><button class="sp" data-a="n:invcopy" data-v="${esc(i.code)}">Copiar</button></div>
      <button class="dng ${N.ivcf ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:invrot">${N.ivcf ? 'Confirmar: o link atual deixa de funcionar' : 'Gerar novo link'}</button>
      <small style="display:block;margin-top:6px">Gere um novo link se o atual foi parar com quem não devia. Quem já está no grupo continua.</small></div>`
      : `<button class="pri" style="width:100%;margin:10px 0" data-a="n:invrot">Criar link de convite</button>`) + liveDevHtml();
}

const cfgTab = () => { if (N.g && N.g.campo_status === 'aceito' && (!N.gcx || N.gcxG !== N.gid)) { N.gcxG = N.gid; N.gcx = {ch: []}; loadGcx().then(() => { if (N.tab === 'cfg') draw(); }, () => {}); }
  const h = cfgTab0(), c = N.campList ? campoCfgHtml() : (loadCampList().then(() => { if (N.tab === 'cfg') draw(); }), ''); const k = h.lastIndexOf('<h2>Zona de perigo'); return k > 0 ? h.slice(0, k) + c + h.slice(k) : h + c; };
function cfgTab0() {
  const g = N.g, f = N.f;
  return `<h2>Grupo</h2><div class="card">
  <div style="text-align:center">${g.crest_path ? `<img src="${esc(pub('crests', g.crest_path))}" alt="Escudo" style="width:120px;height:120px;object-fit:contain;background:#fff;border-radius:50%;padding:10px;box-shadow:0 0 0 1px rgba(0,0,0,.08)">` : '<p class="mut">Sem escudo</p>'}
  <div class="row" style="justify-content:center;margin-top:6px"><label class="pc" style="display:inline-flex;align-items:center;cursor:pointer;margin:0;font-weight:600;border:1px solid var(--bd);background:var(--card2)">${g.crest_path ? 'Trocar escudo' : 'Enviar escudo'}<input type="file" accept="image/png,image/jpeg,image/webp" data-nf="crest" style="display:none"></label>${g.crest_path ? '<button class="ghost" data-a="n:rmcrest">Remover</button>' : ''}</div><small>Use PNG com fundo transparente para ficar melhor.</small></div>
  <label for="gc-n">${isTime() ? 'Nome do time' : 'Nome do grupo'}</label><input type="text" id="gc-n" maxlength="60" value="${esc(f.name)}" data-nd="name">
  ${isTime() ? `<div class="row"><div class="sp"><label for="gc-sh">Sigla ou nome curto</label><input type="text" id="gc-sh" maxlength="10" placeholder="Opcional (ex.: PSG)" value="${esc(f.short || '')}" data-nd="short"></div><div class="sp"><label for="gc-cat">Categoria</label><select id="gc-cat" data-nd="category">${CATS.concat(f.category && !CATS.includes(f.category) ? [f.category] : []).map(x => `<option ${f.category === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div></div>
  <small data-hx="1">A sigla aparece nos botões e no placar do ao vivo (ex.: PSG x Bartira). Nas telas entre times aparece "${esc(f.name || 'Nome')}${f.short ? ' (' + esc(f.short) + ')' : ' (SIGLA)'}".</small>
  <label for="gc-rp">Responsável pelo time</label><select id="gc-rp" data-nd="resp_member">${N.mem.filter(m => m.role === 'admin' && m.status === 'ativo').map(m => `<option value="${m.id}" ${f.resp_member === m.id ? 'selected' : ''}>${esc(m.display_name)}</option>`).join('')}</select>
  <small data-hx="1">Quem marca os jogos e negocia com os outros times. O nome dele aparece nas telas entre times e, se ele deixar (Meu perfil), também o WhatsApp.</small>` : ''}
  ${ufCity('g')}
  <label>Tipo de campo ou quadra</label><div class="chips">${['Society', 'Campo', 'Futsal'].map(t => `<button class="chip ${f.field_type === t ? 'on' : ''}" data-a="n:ftipo" data-v="${t}">${t}</button>`).join('')}</div><small style="display:block">Posições: ${POSBY[f.field_type].join(', ')}.</small>${f.field_type !== g.field_type ? `<small style="display:block;color:var(--pri)">Ao salvar: ${DEFL[f.field_type]} de linha por time e posições do ${f.field_type}.</small>` : ''}
  ${f.field_type === 'Society' ? `<label>Gramado do campinho</label><div class="chips">${[['preto', '⬛ Sintético preto'], ['verde', '🟩 Sintético verde']].map(([k, l]) => `<button class="chip ${(f.turf || 'preto') === k ? 'on' : ''}" data-a="n:fturf" data-v="${k}">${l}</button>`).join('')}</div>` : ''}
  ${N.posch && N.posch.length ? `<div class="note"><b>Posições convertidas · ${N.posch.length}</b><br><small>${N.posch.map(x => esc(x[0]) + ': ' + x[1] + ' → ' + x[2]).join(' · ')}</small><br><small>Confira e ajuste em Jogadores se precisar.</small> <button class="ghost" style="min-height:32px" data-a="n:poschx">OK</button></div>` : ''}
  <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:16px"><input type="checkbox" ${f.ranking_open ? 'checked' : ''} data-nd="ranking_open"><span><b>Ranking aberto</b><br><small>Desmarcado: cada jogador vê só os próprios números, sem a posição no ranking. Administradores sempre veem tudo.</small></span></label>
  ${f.ranking_open ? '' : `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:12px"><input type="checkbox" ${f.rank_monthly ? 'checked' : ''} data-nd="rank_monthly"><span><b>Divulgação mensal do ranking</b> <small>(com o ranking fechado)</small><br><small>Na aba Ranking, você divulga o ranking de um mês (ex.: o que acabou). Todos recebem um aviso e veem a classificação e as cartas daquele mês até o início da próxima pelada; depois o ranking volta a ficar fechado.</small></span></label>`}
  ${g.fin_enabled ? `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:12px"><input type="checkbox" ${f.cash_visible ? 'checked' : ''} data-nd="cash_visible"><span><b>Jogadores veem o saldo do caixa</b><br><small>Cada jogador sempre vê as próprias cobranças.</small></span></label>` : ''}
  ${saveBtn('grupo', 'Salvar', 'gsave')}</div>
  <h2>Financeiro</h2><div class="card">${g.fin_enabled ? `<p style="margin:0"><b>Ativado.</b> Valores, PIX e multas ficam na aba Financeiro.</p><small>${hasTreasurer() ? 'O tesoureiro cuida dos lançamentos; administradores só visualizam.' : 'Sem tesoureiro no grupo, os administradores cuidam dos lançamentos. Para ter um tesoureiro, mude o papel do jogador em Jogadores.'}</small>
    <button class="dng ${N.fdcf ? 'on' : ''}" style="width:100%;margin-top:10px" data-a="n:finena">${N.fdcf ? 'Toque de novo: o financeiro some para todos e ninguém mais fica como tesoureiro' : 'Desativar o financeiro'}</button>`
    : `<small>Mensalidades, jogos avulsos, goleiro de aluguel, campo, multas e caixa do grupo, com "Já paguei" e confirmação pelo tesoureiro. Desativado, nada disso aparece e não existe a função de tesoureiro.</small><button class="pri" style="width:100%;margin-top:10px" data-a="n:finena">Ativar o financeiro</button>`}</div>
  <h2>Lista de churrasco</h2><div class="card">${g.bbq_on ? `<p style="margin:0"><b>Ativada.</b> A aba Churrasco aparece para todos do grupo.</p><button class="dng ${N.bbqcf ? 'on' : ''}" style="width:100%;margin-top:10px" data-a="n:bbqena">${N.bbqcf ? 'Toque de novo para desativar (a aba some para todos)' : 'Desativar a lista de churrasco'}</button>`
    : `<small>Uma aba "Churrasco", separada do futebol: qualquer pessoa do grupo abre a lista (valor por pessoa, PIX e observação), todos confirmam e adicionam convidados, e os organizadores controlam quem pagou. Não tem nenhuma ligação com o financeiro da pelada.</small><button class="pri" style="width:100%;margin-top:10px" data-a="n:bbqena">Ativar a lista de churrasco</button>`}</div>
  <h2>Agenda e lista de presença</h2><div class="card"><small>${isTime() ? 'Dia e horário preferidos do time. A lista de cada jogo marcado (aba Agenda) abre e fecha por estes horários, contados a partir do dia do jogo. Sem jogo marcado, a lista não abre; se o jogo for marcado depois da abertura, a lista abre na hora.' : 'O padrão da pelada semanal. Com a criação automática ligada, o app cria a próxima pelada sozinho com estes horários. Para exceções, crie ou edite a pelada na aba Pelada.'}</small>
  ${[['g', isTime() ? 'Dia e hora preferidos' : 'Dia e hora do jogo'], ['o', 'Abertura da lista'], ['c', 'Prazo para confirmar']].map(([k, l]) => `<label for="ag-${k}w">${l}</label><div class="row" style="flex-wrap:nowrap"><select id="ag-${k}w" data-nd="${k}w"><option value="">${k === 'g' ? 'Não definido' : k === 'o' ? 'Assim que for criada' : 'Até o início do jogo'}</option>${WD.map((d, i) => `<option value="${i}" ${String(f[k + 'w']) === String(i) ? 'selected' : ''}>${d}</option>`).join('')}</select><input type="time" id="ag-${k}t" value="${esc(f[k + 't'] || '')}" data-nd="${k}t" style="width:118px;flex:none"></div>`).join('')}
  <small>Exemplos: abre domingo 18:00 e o prazo é quarta 23:59 (meia-noite do dia anterior) ou quinta 12:00 (meio-dia do dia do jogo).</small>
  <div class="row" style="margin-top:4px"><div class="sp"><label for="ag-ll">Vagas de linha</label><input type="text" id="ag-ll" inputmode="numeric" placeholder="sem limite" value="${esc(f.ll == null ? '' : f.ll)}" data-nd="ll"></div><div class="sp"><label for="ag-gl">Vagas de goleiro</label><input type="text" id="ag-gl" inputmode="numeric" placeholder="sem limite" value="${esc(f.gl == null ? '' : f.gl)}" data-nd="gl"></div></div>
  <small>Mensalistas entram direto enquanto houver vaga; com a lista cheia, vão para a espera na frente dos avulsos e sobem sozinhos quando alguém desiste. Avulsos sempre vão para a espera e são liberados por um administrador.</small>
  <label for="ag-ln">${isTime() ? 'Campo de casa' : 'Local do jogo'}</label><input type="text" id="ag-ln" maxlength="80" placeholder="Nome do campo (ex.: Arena Society)" value="${esc(f.ln || '')}" data-nd="ln">
  <div class="row" style="margin-top:6px"><div class="sp"><input type="text" id="ag-lo" maxlength="60" placeholder="Observação (ex.: Campo 3)" aria-label="Observação do local" value="${esc(f.lo || '')}" data-nd="lo"></div></div>
  <input type="text" id="ag-lu" style="margin-top:6px" maxlength="500" inputmode="url" placeholder="Link do Google Maps (Compartilhar → Copiar link)" aria-label="Link do Google Maps" value="${esc(f.lu || '')}" data-nd="lu">
  <small>O local vale para todas as peladas; dá para trocar numa pelada específica ao criar ou editar. No app, o nome do campo vira o link do mapa.</small>
  ${isTime() ? '' : `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:14px"><input type="checkbox" ${f.auto ? 'checked' : ''} data-nd="auto"><span><b>Criar a pelada da semana automaticamente</b></span></label>`}
  ${saveBtn('agenda', 'Salvar agenda', 'agsave')}</div>
  <h2>${isTime() ? 'Partida' : 'Partida e sorteio'}</h2><div class="card">
  <label for="rm-m" style="margin-top:0">Registro das partidas</label><select id="rm-m" data-nd="rm">${Object.keys(MODE).map(k => `<option value="${k}" ${f.rm === k ? 'selected' : ''}>${MODE[k]}</option>`).join('')}</select>
  <small>Só placar: cronômetro e um botão de gol por time. As estatísticas seguem o modo (sem artilharia e garçom no "só placar"). Dá para trocar numa partida específica antes de iniciar.</small>
  <label for="rm-al">Alarme a cada (minutos ou minutos:segundos)</label><input type="text" id="rm-al" inputmode="decimal" placeholder="ex.: 8 ou 8:30 (vazio = sem alarme)" value="${esc(f.al == null ? '' : f.al)}" data-nd="al"><small>${isTime() ? 'No time, o alarme funciona como cronômetro de cada tempo (ex.: 45 para saber que chegou o fim do tempo). ' : ''}Toca um aviso sonoro (e vibra no Android) a cada intervalo, até encerrar a partida. No iPhone, deixe o aparelho fora do modo silencioso.</small>
  ${isTime() ? '' : `<label>Cores padrão dos times</label><div class="row">${[0, 1, 2].map(i => `<div class="sp"><small>Time ${i + 1}</small><select data-nd="dc${i}" aria-label="Cor do time ${i + 1}">${COLORS.map((c, k) => `<option value="${k}" ${String(f['dc' + i]) === String(k) ? 'selected' : ''}>${c.n}</option>`).join('')}</select></div>`).join('')}</div>
  <label style="display:flex;gap:10px;align-items:center;font-weight:400;margin-top:12px"><input type="checkbox" ${f.oh ? 'checked' : ''} data-nd="oh"> Evitar repetir os times dos últimos 5 jogos</label>
  <label style="display:flex;gap:10px;align-items:center;font-weight:400;margin-top:8px"><input type="checkbox" ${f.oo ? 'checked' : ''} data-nd="oo"> Numerar a ordem de trocas</label>`}
  <label for="rm-l">Jogadores de linha em ${f.field_type === 'Futsal' ? 'quadra' : 'campo'} (sem o goleiro)</label><input type="text" id="rm-l" inputmode="numeric" value="${esc(f.ol == null ? '' : f.ol)}" data-nd="ol">
  ${saveBtn('partida', 'Salvar', 'jsave')}</div>
  ${rkCfgHtml()}
  <h2>Avaliações entre jogadores</h2><div class="card">
  <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:0"><input type="checkbox" ${f.rt_on ? 'checked' : ''} data-nd="rt_on"><span><b>Ativar avaliações</b><br><small>Quando a pelada é encerrada, quem jogou dá de 1 a 5 estrelas para quem jogou alguma partida com ele. As notas são anônimas. Cada jogador vê só a própria média (a partir de 5 avaliações) e os administradores veem a média de todos.${isTime() ? '' : ' No sorteio, a média dos colegas vale 30% e a nota do administrador 70%. Enquanto as avaliações estiverem abertas, a próxima pelada não é criada.'}</small></span></label>
  <label for="rt-h">Tempo para avaliar (horas)</label><input type="text" id="rt-h" inputmode="numeric" value="${esc(f.rt_h == null ? '' : f.rt_h)}" data-nd="rt_h"><small>Conta a partir do encerramento da pelada. Padrão: 24 horas. O administrador pode encerrar antes.</small>
  <label for="ac-d">Encerrar a pelada automaticamente</label><div class="row" style="flex-wrap:nowrap"><select id="ac-d" data-nd="ac_d"><option value="" ${f.ac_d === '' ? 'selected' : ''}>Não (o administrador encerra)</option><option value="0" ${f.ac_d === '0' ? 'selected' : ''}>No dia do jogo</option><option value="1" ${f.ac_d === '1' ? 'selected' : ''}>No dia seguinte</option></select><input type="time" id="ac-t" value="${esc(f.ac_t || '')}" data-nd="ac_t" style="width:118px;flex:none" aria-label="Horário do encerramento automático"></div>
  <small>Ex.: jogo às 21:00 e encerramento no dia do jogo às 23:30. Só encerra se pelo menos uma partida foi registrada e nenhuma estiver ao vivo; ao encerrar, abrem as avaliações (se estiverem ativadas). Sem isso, a pelada é encerrada pelo administrador (ou sozinha quando a lista da próxima abre).</small>
  ${saveBtn('aval', 'Salvar', 'rtsave')}</div>
  ${remCfgHtml()}
  <h2>Zona de perigo</h2><button class="dng ${N.gdcf ? 'on' : ''}" style="width:100%" data-a="n:gdel">${N.gdcf ? 'Toque de novo para excluir o grupo e todos os dados' : 'Excluir grupo'}</button>`;
}

function pelForm() {
  const f = N.pf, edit = N.pform === 'edit';
  const dt = (k, l) => `<div class="sp"><label for="pf-${k}d">${l}</label><div class="row" style="flex-wrap:nowrap"><input type="date" id="pf-${k}d" value="${esc(f[k + 'd'] || '')}" data-nd="pf.${k}d"><input type="time" id="pf-${k}t" value="${esc(f[k + 't'] || '')}" data-nd="pf.${k}t" style="width:118px;flex:none"></div></div>`;
  return `<div class="card"><h3 style="margin-top:0">${edit ? 'Editar esta pelada' : 'Nova pelada'}</h3>
  ${dt('s', 'Dia e hora do jogo')}${dt('o', 'Abertura da lista')}${dt('c', 'Prazo para confirmar')}
  <label for="pf-ln">Local do jogo</label><input type="text" id="pf-ln" maxlength="80" placeholder="Nome do campo (ex.: Arena Society)" value="${esc(f.ln || '')}" data-nd="pf.ln">
  <div class="row" style="margin-top:6px"><div class="sp"><input type="text" id="pf-lo" maxlength="60" placeholder="Observação (ex.: Campo 3)" aria-label="Observação do local" value="${esc(f.lo || '')}" data-nd="pf.lo"></div></div>
  <input type="text" id="pf-lu" style="margin-top:6px" maxlength="500" inputmode="url" placeholder="Link do Google Maps (Compartilhar → Copiar link)" aria-label="Link do Google Maps" value="${esc(f.lu || '')}" data-nd="pf.lu">
  <div class="row" style="margin-top:4px"><div class="sp"><label for="pf-ll">Vagas de linha</label><input type="text" id="pf-ll" inputmode="numeric" placeholder="sem limite" value="${esc(f.ll == null ? '' : f.ll)}" data-nd="pf.ll"></div><div class="sp"><label for="pf-gl">Vagas de goleiro</label><input type="text" id="pf-gl" inputmode="numeric" placeholder="sem limite" value="${esc(f.gl == null ? '' : f.gl)}" data-nd="pf.gl"></div></div>
  <div class="row" style="margin-top:12px"><button class="pri sp" data-a="n:psave">${edit ? 'Salvar alterações' : 'Criar pelada'}</button><button class="sp" data-a="n:pformx">Cancelar</button></div>
  ${edit && (N.pel.find(x => x.id === N.pid) || {}).status === 'encerrada' ? `<button style="width:100%;margin-top:8px" data-a="n:preopen">↺ Reabrir esta pelada</button><small>Só dá para reabrir se não houver outra pelada em andamento.</small>` : ''}
  ${edit && (N.pel.find(x => x.id === N.pid) || {}).status === 'encerrada' ? '' : edit ? (N.pel.find(x => x.id === N.pid) || {}).status === 'cancelada' ? `<button style="width:100%;margin-top:8px" data-a="n:preact">↺ Reativar esta pelada</button>` : `<label for="pf-cr">Cancelar esta pelada (feriado, falta de jogadores…)</label><div class="row" style="flex-wrap:nowrap"><input type="text" id="pf-cr" class="sp" maxlength="200" placeholder="Motivo (aparece para todos)" value="${esc(f.cr || '')}" data-nd="pf.cr"><button class="dng ${N.pccf ? 'on' : ''}" data-a="n:pcancel">${N.pccf ? 'Confirmar cancelamento' : 'Cancelar pelada'}</button></div>` : ''}
  ${edit ? `<button class="dng ${N.pdcf ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:pdel">${N.pdcf ? 'Toque de novo para excluir a pelada e a lista' : 'Excluir esta pelada'}</button>` : ''}</div>`;
}

// Pelada atual: a que está em andamento ou, se não houver, a mais recente (encerrada mostra o resultado)
const curPelId = () => { const ab = N.pel.find(x => x.status === 'ativa'); if (ab) return ab.id; const L = N.pel.filter(x => x.status !== 'cancelada'); const x = (L.length ? L : N.pel).slice(-1)[0]; return x ? x.id : null; };
// 1.18.1: avaliação aberta de uma pelada que não é a atual (ex.: pelada criada com data anterior à última) aparece no topo da aba
const rateTop = () => { const r = rateOpen(); return r && (N.ro || r.id !== curPelId()) ? rateCard(r, true) : ''; };
function pelTab() {
  const p = N.pel.find(x => x.id === N.pid);
  if (isTime() && !N.ro && !(p && p.status === 'ativa')) return rateTop() + awBoard() + timeIdle() + pelHist();
  if (isTime() && p) return jogoBanner(p) + (p.status === 'ativa' ? liveCards() : '') + pelTab0x(p) + timeMatchHtml(p);
  return pelTab0x(p);
}
function pelTab0x(p) {
  // 2.9.0: ordem = aviso (próxima pelada ou consulta) → avaliação / destaques → cartão da pelada
  const mid = N.ro ? (p && p.status === 'encerrada' ? rateCard(p) : '') + awBoard() : rateTop() + awBoard() + (p && p.status === 'encerrada' ? rateCard(p) : '');
  const body = pelTab1(p);
  return body.includes('<!--MID-->') ? body.replace('<!--MID-->', mid) : mid + body;
}
const AW_ICO = {crq: '🏆', gk: '🧤', pos: '⭐', art: '⚽', gar: '🅰️', par: '🧱', per: '🥴'};
const awList = () => (N.aw && N.aw.ready && Array.isArray(N.aw.awards) ? N.aw.awards : []);
const awVal = a => a.avg != null ? 'nota ' + Number(a.avg).toFixed(1).replace('.', ',') : a.qt != null ? a.qt + ' ' + (a.k === 'art' ? (a.qt === 1 ? 'gol' : 'gols') : a.k === 'gar' ? (a.qt === 1 ? 'assistência' : 'assistências') : (a.qt === 1 ? 'defesa' : 'defesas')) : '';
const awBoard = () => proOk('dest') ? awBoard0() : '';
function awBoard0() {
  const L = awList(); if (!L.length || !(N.g && N.g.ratings_on)) return '';
  if (N.ro ? N.aw.pid !== N.pid : !(awPel() && awPel().id === N.aw.pid)) return '';
  const rows = L.map((a, i) => (a.ids || []).map(id => { const m = N.mem.find(x => x.id === id) || {display_name: '?'};
    return `<button class="awr" data-a="n:awimg" data-k="${i}" data-id="${id}">${avatar(memPhoto(m), m.display_name)}<span class="sp" style="text-align:left"><small class="mut">${(a.k === 'pos' && AW_POS[a.pos] ? AW_POS[a.pos].gl : AW_ICO[a.k]) || '🏅'} ${esc(a.t)}${(a.ids || []).length > 1 ? ' (dividido)' : ''}</small><br><b>${esc(m.display_name)}</b></span><span class="awv">${awVal(a)}</span></button>`; }).join('')).join('');
  return `<div class="card awb"><div><b style="font-size:18px">🏆 Destaques da rodada</b><br><small class="mut">Pelada de ${esc(whenShort(N.aw.at))}</small></div>
    <p class="mut">Prêmios calculados com as notas da pelada (só as que valem, com pelo menos ${N.aw.min || awMin()} votos) e com os lances. Empate na nota: mais votos, depois mais pontos no dia; se continuar empatado, o prêmio é dividido. Toque num premiado para compartilhar a carta dele. O quadro fica aqui até a próxima pelada abrir; depois, continua em "Peladas anteriores", dentro da pelada.</p>
    ${rows}<button class="cta" style="width:100%;margin-top:10px" data-a="n:awall">📤 Compartilhar todos os destaques</button></div>`;
}
function pelTab1(p) {
  if (N.ro && p) return `<div class="card warnbox"><div class="row" style="flex-wrap:nowrap"><span class="sp"><b>📜 Consultando a pelada de ${esc(whenShort(p.starts_at))}</b><br><small>Só para consulta. Para corrigir partidas, use o histórico no Ranking.</small></span></div><button style="width:100%;margin-top:8px" data-a="n:histx">← Voltar para a pelada atual</button></div>` + pelTab0();
  return pelTab0() + pelHist();
}
// Peladas anteriores: recolhido, só para consulta
// 1.15.0: filtro por ano e mês (todas as peladas do grupo, pelo índice N.pidx)
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
function pelHist() {
  const cur = curPelId(), L = (N.pidx || N.pel.slice().reverse()).filter(x => x.id !== cur && x.id !== N.pid).map(x => Object.assign({}, x, {d: spParts(new Date(x.starts_at).getTime()).d}));
  if (!L.length) return '';
  const anos = [...new Set(L.map(x => x.d.slice(0, 4)))].sort().reverse();
  const y = anos.includes(N.hy) ? N.hy : anos[0], LY = L.filter(x => x.d.startsWith(y));
  const meses = [...new Set(LY.map(x => x.d.slice(5, 7)))].sort().reverse();
  const m = meses.includes(N.hm) ? N.hm : '', LM = m ? LY.filter(x => x.d.slice(5, 7) === m) : LY;
  const cnt = (a, k) => a.filter(x => x.d.slice(5, 7) === k).length;
  return `<details style="margin-top:16px" ${dk('phist', false)}><summary><b>📜 Peladas anteriores · ${L.length}</b></summary>
    <div class="row" style="margin:8px 0;flex-wrap:nowrap"><div class="sp"><label for="ph-y" style="margin-top:0">Ano</label><select id="ph-y" data-np="phy">${anos.map(a => `<option value="${a}" ${a === y ? 'selected' : ''}>${a} (${L.filter(x => x.d.startsWith(a)).length})</option>`).join('')}</select></div>
    <div class="sp"><label for="ph-m" style="margin-top:0">Mês</label><select id="ph-m" data-np="phm"><option value="" ${m ? '' : 'selected'}>Todos os meses (${LY.length})</option>${meses.map(k => `<option value="${k}" ${k === m ? 'selected' : ''}>${MESES[Number(k) - 1]} (${cnt(LY, k)})</option>`).join('')}</select></div></div>
    ${LM.map(x => { const n = N.parts.filter(z => z.pelada_id === x.id && z.status === 'encerrada').length;
    return `<button class="card pmatch" data-a="n:hist" data-id="${x.id}"><span class="sp"><b>${esc(whenShort(x.starts_at))}</b><br><small>${x.status === 'cancelada' ? '❌ Cancelada' : x.status === 'ativa' ? 'Em andamento' : '✅ Encerrada'}${x.status !== 'cancelada' ? ' · ' + n + (n === 1 ? ' partida' : ' partidas') : ''}</small></span><span aria-hidden="true">›</span></button>`; }).join('')}</details>`;
}
// 1.15.0: convidados automaticamente = todos os mensalistas (com ou sem conta) e avulsos com conta no app; goleiros de aluguel e avulsos sem conta entram pelo administrador
const invited = m => m.mensalista || (!!m.user_id && !m.aluguel);
function addRegHtml(answered, p) {
  const L = N.mem.filter(m => m.status === 'ativo' && !invited(m) && !answered.has(m.id));
  if (!L.length) return '';
  const az = (a, b) => a.display_name.localeCompare(b.display_name, 'pt-BR');
  const G = [['Goleiros de aluguel', L.filter(m => !m.mensalista && m.aluguel)], ['Avulsos sem conta no app', L.filter(m => !m.mensalista && !m.aluguel).sort((a, b) => (b.position === 'GK') - (a.position === 'GK') || az(a, b))]];
  return `<details style="margin-top:14px" ${dk('addreg', false)}><summary><b>＋ Adicionar jogador cadastrado · ${L.length}</b> <small>(goleiros de aluguel e avulsos sem conta)</small></summary><div data-sc="addreg"><small style="display:block;margin:6px 0">Eles não aparecem em "Ainda não responderam". Toque em Adicionar para colocar na lista desta pelada.</small>` +
    G.filter(g => g[1].length).map(([t, M]) => `<div class="seg">${t} · ${M.length}</div>` + M.sort(t.startsWith('Goleiros') ? az : () => 0).map(m => `<div class="card prow">${avatar(memPhoto(m), m.display_name)}<span class="sp"><b>${esc(m.display_name)}${bdTag(m.id)}</b><span class="bdg">${bd(m.position)}${m.user_id ? '' : bd('sem conta')}</span></span><button class="pri" style="min-height:36px" data-a="n:pset" data-id="${m.id}" data-v="confirmado">＋ Adicionar</button></div>`).join('')).join('') + '</div></details>';
}
function pelTab0() {
  const adm = isAdm() && !N.ro, p = N.pel.find(x => x.id === N.pid), now = Date.now();
  let h = '';
  const pend = N.mem.filter(m => m.status === 'pendente').length;
  if (adm && pend) h += `<button class="card warnbox gbtn" data-a="n:tab" data-v="jog"><span class="sp"><b>🙋 ${pend} ${pend > 1 ? 'pedidos' : 'pedido'} para entrar no grupo</b><br><small>Toque para aprovar em Jogadores.</small></span><span class="mut">›</span></button>`;
  if (adm && N.nts.length) h += `<div class="card warnbox"><b>⚠️ Avisos · ${N.nts.length}</b>${N.nts.map(n => `<div class="row" style="margin-top:8px;flex-wrap:nowrap"><span class="sp"><small>${esc(n.message)}</small></span><button class="ghost" style="min-height:36px" data-a="n:ntseen" data-id="${n.id}">Visto</button></div>`).join('')}</div>`;
  h += liveCards();
  // (o seletor de peladas saiu: a pelada atual aparece sempre; as anteriores ficam em "Peladas anteriores")
  const anyOpen = N.pel.some(x => x.status === 'ativa');
  if (!anyOpen && N.nxt && !N.ro) h += `<div class="card"><b>📅 Próxima pelada: ${esc(whenShort(N.nxt.starts_at))}</b><br><small>A lista abre ${esc(whenShort(N.nxt.opens_at))}. A pelada aparece aqui nessa hora.</small></div>`;
  if (adm && !isTime()) h += N.pform ? pelForm() : `<div class="row" style="margin:6px 0">${anyOpen ? '' : rateOpen() ? `<small class="sp">⭐ Avaliações da pelada de ${esc(whenShort(rateOpen().starts_at))} abertas até ${esc(whenShort(rateOpen().rate_until))}. A próxima pelada pode ser criada depois (ou encerre as avaliações).</small>` : '<button class="sp" data-a="n:pformnew">＋ Nova pelada</button>'}${p && p.status !== 'encerrada' ? '<button class="sp" data-a="n:pformedit">✎ Editar esta pelada</button>' : ''}</div>${anyOpen && !N.pform ? '<small>Só uma pelada fica em andamento por vez. Para criar outra (inclusive com data passada), encerre a atual.</small>' : ''}`;
  h += '<!--MID-->';
  if (!p) return h + `<div class="note">Nenhuma pelada marcada. ${adm ? 'Crie uma pelada acima ou configure a agenda semanal em Configurações para o app criar sozinho.' : 'Aguarde um administrador marcar a próxima.'}</div>`;

  if (p.status === 'cancelada') return h + `<div class="card" style="border-left:6px solid var(--b)"><div class="big2">${esc(whenLong(p.starts_at))}</div><div class="phase">❌ Pelada cancelada${p.cancel_reason ? ' · ' + esc(p.cancel_reason) : ''}</div>${isAdm() ? `<small style="display:block;margin-top:6px">Cancelou sem querer? Reative a pelada. Ou exclua, para poder criar outra no mesmo dia e horário.</small><div class="row" style="margin-top:8px"><button class="sp" data-a="n:preact">↺ Reativar esta pelada</button><button class="sp dng ${N.pdcf ? 'on' : ''}" data-a="n:pdel">${N.pdcf ? 'Toque de novo para excluir' : 'Excluir esta pelada'}</button></div>` : ''}</div>`;
  const st = new Date(p.starts_at).getTime(), op = new Date(p.opens_at).getTime(), cl = new Date(p.closes_at).getTime();
  const played = N.parts.filter(x => x.pelada_id === p.id && x.status === 'encerrada');
  if (p.status === 'encerrada') return h + `<div class="card pcard"><div class="big2">${esc(whenLong(p.starts_at))}</div><small>${esc(N.g.field_type)}</small>${locHtml(p)}<div class="phase">✅ Pelada encerrada${p.auto_closed ? ' <small>(automaticamente)</small>' : ''}</div>
    ${played.length ? played.sort((a, b) => new Date(a.started_at) - new Date(b.started_at)).map(x => { const [a, b] = score(N.evs[x.id]); return `<button class="card pmatch" data-a="n:pmdet" data-id="${x.id}"><span class="sp"><span style="color:${x.color_a}">●</span> ${esc(x.name_a)} <b>${a} × ${b}</b> ${esc(x.name_b)} <span style="color:${x.color_b}">●</span></span>${x.counts ? '' : bd('amistoso')}<span aria-hidden="true">›</span></button>`; }).join('') : '<small>Nenhuma partida registrada.</small>'}
    ${played.length ? `<small style="display:block;margin-top:8px">Toque numa partida para ver os lances${adm ? ' e editar' : ''}.</small>` : ''}${rodBtns(p.id)}${adm && !N.parts.some(x => x.pelada_id === p.id) ? `<button class="dng ${N.pdcf ? 'on' : ''}" style="width:100%;margin-top:10px" data-a="n:pdele" data-id="${p.id}">${N.pdcf ? 'Toque de novo para excluir a pelada' : 'Excluir esta pelada'}</button>` : ''}</div>`;
  const phase = now < op ? `🔒 A lista abre ${whenShort(p.opens_at)} (em ${until(p.opens_at)})` : now <= cl ? `✅ Lista aberta · confirmações até ${whenShort(p.closes_at)}` : now < st ? `⏰ Prazo de confirmação encerrado` : played.length ? `🏁 Pelada realizada · ${played.length} ${played.length > 1 ? 'partidas' : 'partida'}` : `⚽ Hora do jogo`;
  const by = id => N.mem.find(m => m.id === id) || {display_name: '?', position: 'MEI'};
  const conf = N.pres.filter(r => r.status === 'confirmado').sort((a, b) => new Date(a.queued_at) - new Date(b.queued_at));
  const confL = conf.filter(r => r.slot === 'linha'), confG = conf.filter(r => r.slot === 'gk');
  const esp = N.pres.filter(r => r.status === 'espera').sort((a, b) => (a.kind === 'avulso') - (b.kind === 'avulso') || new Date(a.queued_at) - new Date(b.queued_at));
  const fora = N.pres.filter(r => r.status === 'fora');
  const answered = new Set(N.pres.map(r => r.member_id));
  const semResp = N.mem.filter(m => m.status === 'ativo' && invited(m) && !answered.has(m.id)).sort((a, b) => (b.mensalista - a.mensalista) || a.display_name.localeCompare(b.display_name, 'pt-BR'));
  const lim = (n, l) => l == null ? `${n}` : `${n}/${l}`;

  h += `<div class="card pcard"><div class="big2">${esc(whenLong(p.starts_at))}</div><small>${esc(N.g.field_type)}</small>${locHtml(p)}<div class="phase">${phase}</div>
  <div class="vagas">${bd('Linha ' + lim(confL.length, p.line_limit))}${bd('Goleiros ' + lim(confG.length, p.gk_limit))}${esp.length ? bd('Espera ' + esp.length, 'st-late') : ''}</div>`;

  const me = N.mem.find(m => m.user_id === N.uid && (m.status === 'ativo' || m.mensalista));
  if (me && !N.ro && now < st + 6 * 3600e3) {
    const r = N.pres.find(x => x.member_id === me.id), s0 = r ? r.status : null, locked = now < op && !adm, closed = now > cl && !adm;
    const pos = esp.findIndex(x => x.member_id === me.id) + 1;
    const hold = s0 === 'confirmado' && r.hold_until, chP = hold && N.fin ? N.fin.ch.find(x => x.member_id === me.id && x.ref === 'jogo:' + p.id) : null, payP = chP && N.fin.pay.some(x => x.charge_id === chP.id && x.status === 'pendente');
    const S = hold ? ['RESERVADO', 'wait', '💰'] : s0 === 'confirmado' ? ['DENTRO', 'in', '✔'] : s0 === 'espera' ? ['LISTA DE ESPERA', 'wait', '⏳'] : s0 === 'fora' ? ['FORA', 'out', '✖'] : ['SEM RESPOSTA', 'none', '•'];
    const aluW = me.aluguel && !me.mensalista && !adm && s0 !== 'confirmado' && s0 !== 'espera';
    const det = aluW ? (s0 === 'fora' ? 'Você avisou que não vai. ' : '') + 'Goleiro de aluguel é chamado pelo administrador. Para jogar nesta pelada, fale com um administrador.' : hold ? (payP ? 'Pagamento informado. A vaga fica garantida quando o tesoureiro confirmar.' : `Pague ${chP ? brl(Number(chP.amount) - Number(chP.paid || 0)) : 'o jogo'} pelo PIX do grupo até ${hhmm(r.hold_until)} e toque em "Já paguei" no Financeiro. Sem pagamento, a vaga é liberada.`) + (payP ? '' : ` <button class="pri cta" style="margin-top:8px;width:100%" data-a="n:tab" data-v="fin">💰 Pagar agora</button>`) : s0 === 'confirmado' ? 'Sua vaga está garantida.' : s0 === 'espera' ? `Você é o ${pos}º da espera.${me.mensalista && r.kind === 'mensalista' ? ' Se abrir vaga, você entra automaticamente.' : me.mensalista && r.late_join ? ' Você confirmou depois do prazo: um administrador precisa liberar a sua vaga.' : me.mensalista ? ' Um administrador precisa liberar a sua vaga' + (me.status === 'inativo' ? ' (seu cadastro está inativo).' : ' (mensalidade em atraso).') : ' Avulsos são liberados por um administrador.'}` : (s0 === 'fora' ? 'Você avisou que não vai.' : 'Você ainda não respondeu.') + (closed && me.mensalista ? ' O prazo terminou: se confirmar agora, você entra na lista de espera e um administrador libera a sua vaga.' : '');
    const mb = me.mensalista && (s0 === 'confirmado' || s0 === 'espera') ? mensBefore(me.id, p) : null, mlate = mb && mb.due_date < today();
    const mnote = !mb ? '' : `<div class="note" style="margin-top:8px;${mlate ? 'border-color:#dc2626;color:#dc2626' : ''}">${mlate ? `⚠️ Sua mensalidade venceu em ${dm(mb.due_date)} e ainda está em aberto. Pague antes do jogo; os administradores podem rever a sua vaga.` : `💰 Sua mensalidade vence em ${dm(mb.due_date)}, antes da pelada (${dm(spDay(p.starts_at))}). Se não pagar até lá, a sua vaga pode ser revista.`} <button class="pri cta" style="margin-top:8px;width:100%" data-a="n:tab" data-v="fin">💰 Pagar agora</button></div>`;
    if (aluW) h += `<div class="mystat ${S[1]}"><small>Sua resposta</small><b>${s0 === 'fora' ? S[2] + ' ' + S[0] : '🧤 AGUARDANDO CHAMADA'}</b><span>${det}</span></div>`;
    else h += `<div class="mystat ${S[1]}"><small>Sua resposta</small><b>${S[2]} ${S[0]}</b><span>${det}</span></div>${mnote}<div class="me2"><small>Mudar resposta:</small>` +
      (s0 === 'confirmado' || s0 === 'espera' ? `<button class="dng" data-a="n:pno">${s0 === 'espera' ? 'Sair da espera' : 'Não vou mais'}</button>`
        : `<button data-a="n:pyes" ${locked || (closed && !me.mensalista) ? 'disabled' : ''}>✔ Vou jogar</button>${s0 === 'fora' ? '' : `<button data-a="n:pno" ${locked ? 'disabled' : ''}>✖ Não vou</button>`}`) + `</div>` +
      (!me.mensalista && !s0 ? '<small>Como avulso, você entra na lista de espera e um administrador libera a sua vaga.</small>' : me.mensalista && me.status === 'inativo' && !s0 ? '<small>Seu cadastro está inativo: você entra na lista de espera e um administrador libera a sua vaga.</small>' : '') +
      (locked ? '<small>A lista ainda não abriu.</small>' : '') + (closed && s0 !== 'confirmado' && s0 !== 'espera' ? (me.mensalista ? '' : '<small>O prazo terminou. Para entrar agora, fale com um administrador.</small>') : '');
  }
  h += `</div>`;

  const after = now >= st;
  const row = (r, i, m0) => {
    const m = m0 || by(r.member_id), pos = (r && r.position) || m.position, open = adm && N.pa === m.id, falta = N.falP[N.pid + '|' + m.id];
    const b = `${bd(pos)}${r && r.kind === 'avulso' && m.mensalista ? (r.status === 'espera' ? bd('aguarda liberação', 'st-wait') : r.status === 'confirmado' ? bd('liberado', 'st-ok') : '') + (r.late_join && r.status !== 'fora' ? bd('confirmou após o prazo', 'st-late') : '') : (r ? r.kind === 'avulso' : !m.mensalista) ? bd('avulso') : ''}${r && r.status === 'confirmado' && r.hold_until ? bd('reservado · paga até ' + hhmm(r.hold_until), 'st-wait') : ''}${r && r.status === 'confirmado' && m.mensalista && finView() && (() => { const c = mensBefore(m.id, p); return c && c.due_date < today(); })() ? bd('mensalidade atrasada', 'st-late') : ''}${r && r.late_cancel ? bd('desistiu após o prazo', 'st-late') : ''}${adm && falta ? bd('faltou', 'st-late') : ''}${adm && N.fal[m.id] && !falta ? bd(N.fal[m.id] + (N.fal[m.id] > 1 ? ' faltas' : ' falta'), 'st-late') : ''}`;
    const inner = `${i ? `<span class="num">${i}</span>` : ''}${avatar(memPhoto(m), m.display_name)}<span class="sp"><b>${esc(m.display_name)}${bdTag(m.id)}</b><span class="bdg">${b}</span></span>${adm ? '<span class="mut">⋯</span>' : ''}`;
    let out = adm ? `<button class="card prow" style="width:100%;text-align:left;font-weight:400" data-a="n:pa" data-id="${m.id}">${inner}</button>` : `<div class="card prow">${inner}</div>`;
    // atalho para o administrador liberar quem está na espera aguardando liberação (avulso, mensalista atrasado ou inativo)
    if (adm && !open && r && r.status === 'espera' && r.kind === 'avulso' && p.status === 'ativa') out += `<button class="libb" data-a="n:pset" data-id="${m.id}" data-v="confirmado">✔ Liberar vaga de ${esc(m.display_name)}</button>`;
    if (open) out += `<div class="apanel" data-sc="pa-${m.id}">${[['confirmado', 'Confirmar'], ['espera', 'Espera'], ['fora', 'Fora'], ['limpar', 'Sem resposta']].map(([k, l]) => `<button class="${r && r.status === k ? 'pri' : ''}" data-a="n:pset" data-id="${m.id}" data-v="${k}">${l}</button>`).join('')}
      ${r ? `<select data-np="pos" data-id="${m.id}" aria-label="Posição nesta pelada">${posList().map(o => `<option ${pos === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : ''}
      ${after && r && r.status === 'confirmado' && !N.parts.some(x => x.pelada_id === N.pid) ? `<button class="${falta ? 'dng on' : 'dng'}" data-a="n:pfalta" data-id="${m.id}">${falta ? 'Faltou ✓' : 'Marcar falta'}</button>` : ''}</div>`;
    return out;
  };
  const sec = (t, cls, L, num) => L.length ? `<div class="seg"><i class="${cls}"></i>${t} · ${L.length}</div>` + L.map((r, i) => row(r, num ? i + 1 : 0)).join('') : '';
  h += sec('Confirmados · goleiros', 'd-in', confG, true) + sec('Confirmados · linha', 'd-in', confL, true) + sec('Lista de espera', 'd-wait', esp, true) + sec('Fora', 'd-out', fora, false);
  const inaM = adm ? N.mem.filter(m => m.status === 'inativo' && m.mensalista && !answered.has(m.id)).sort((a, b) => a.display_name.localeCompare(b.display_name, 'pt-BR')) : [];
  if (inaM.length) h += `<details style="margin-top:14px" ${dk('inaM', false)}><summary><b>Mensalistas inativos · ${inaM.length}</b> <small>(só entram se você incluir)</small></summary>${inaM.map(m => row(null, 0, m)).join('')}</details>`;
  if (semResp.length) h += `<details style="margin-top:14px" ${dk('semResp', adm)}><summary><b>Ainda não responderam · ${semResp.length}</b></summary>${semResp.map(m => row(null, 0, m)).join('')}</details>`;
  if (adm && p.status === 'ativa') h += addRegHtml(answered, p);
  if (adm && p.status !== 'cancelada') h += `<details style="margin-top:14px" ${dk('addav', false)}><summary><b>＋ Adicionar avulso novo</b> <small>(ainda sem cadastro no grupo)</small></summary><div class="card" data-sc="addav">
    <small>Entra confirmado nesta pelada e fica cadastrado em Jogadores como avulso.</small>
    <label for="av-n">Nome ou apelido</label><input type="text" id="av-n" maxlength="40" placeholder="Ex.: Primo do João">
    <div class="row" style="margin-top:8px"><div class="sp"><label for="av-p" style="margin-top:0">Posição</label><select id="av-p">${posList().map(o => `<option ${o === defPos() ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div class="sp"><label for="av-r" style="margin-top:0">Nota</label><select id="av-r">${[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map(v => `<option value="${v}" ${v === 3 ? 'selected' : ''}>${String(v).replace('.', ',')}</option>`).join('')}</select></div></div>
    <button class="pri" style="width:100%;margin-top:10px" data-a="n:avadd">Adicionar e confirmar</button></div></details>`;
  if (p.teams && (adm || p.teams_published)) h += `<button class="card gbtn" data-a="n:tab" data-v="sor"><span class="sp"><b>🎲 ${p.teams_published ? 'Times sorteados' : 'Times sorteados (ainda não publicados)'}</b><br><small>${adm ? 'Sorteio, publicação e início das partidas na aba Sorteio.' : 'Veja os times na aba Sorteio.'}</small></span><span class="mut">›</span></button>`;
  if (!N.live || N.live.pid !== p.id || !N.live.rod) h += rodBtns(p.id);
  if (adm && played.length && !isTime()) h += `<button class="sec ${N.pecf ? 'pri' : ''}" style="width:100%;margin-top:12px" data-a="n:pend">${N.pecf ? 'Toque de novo para encerrar a pelada' : '🏁 Encerrar pelada'}</button><small>Encerre depois de registrar todas as partidas. A lista fecha e a próxima pelada pode ser criada.</small>`;
  else if (adm && after && p.status === 'ativa' && !isTime()) h += '<small style="display:block;margin-top:12px">O botão "Encerrar pelada" aparece depois da primeira partida registrada. Sem jogo, use Editar esta pelada para cancelar ou excluir.</small>';
  if (adm && after) h += `<p><small>Faltas: marque no histórico da partida (aba Ranking → partida → Faltas). As faltas ficam no histórico do jogador (só administradores veem) e não geram cobrança de avulso${N.fin && N.fin.cfg && N.fin.cfg.absence_fee_on ? '; para mensalistas, geram a multa por falta' : ''}.</small></p>`;
  if (N.warn) h += `<div class="ov"><div class="box"><h2 style="margin-top:0">Desistir depois do prazo?</h2><p>O prazo de confirmação desta pelada já terminou. A desistência agora pode gerar punição, conforme as regras do grupo.</p><p><b>Antes de confirmar, avise alguém da diretoria.</b> Os administradores serão notificados da sua desistência.</p><div class="row"><button class="sp" data-a="n:warnx">Voltar</button><button class="sp dng on" data-a="n:pnook">Confirmar desistência</button></div></div></div>`;
  return h;
}

/* ===== navegação (1.25.0) (topo ☰ · logo · 🔔, barra de baixo, menu e central de avisos) ===== */
const NICO = {"niv": "<path d=\"M4 21h16\"/><path d=\"M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7\"/><path d=\"M5 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 5 0\"/><path d=\"M12 12V8\"/><path d=\"M12 5.5c.8-.8.8-1.7 0-2.5-.8.8-.8 1.7 0 2.5z\"/>", "pin": "<path d=\"M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z\"/><circle cx=\"12\" cy=\"11\" r=\"2\"/>", "lixo": "<path d=\"M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13\"/>", "pel": "<rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"3\"/><path d=\"M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4\"/>", "sor": "<path d=\"M4 7h3c4 0 6 10 10 10h3M4 17h3c1.6 0 2.8-1.6 3.9-3.6M14 9.6C15 8 16.1 7 17 7h3M18 4l3 3-3 3M18 14l3 3-3 3\"/>", "bbq": "<path d=\"M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-2 1-3 2-4 0 1.5 1 2.5 2 2.5 0-2.5-1-4 0-7z\"/><path d=\"M5 20h14\"/>", "est": "<path d=\"M5 20V12M12 20V5M19 20v-5\"/>", "fin": "<rect x=\"3\" y=\"6\" width=\"18\" height=\"13\" rx=\"3\"/><path d=\"M3 10h18M16 15h2\"/>", "jog": "<circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5\"/><circle cx=\"17\" cy=\"9\" r=\"2.4\"/><path d=\"M16 14c2.4 0 4 1.5 4.6 4\"/>", "cfg": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1\"/>", "conv": "<path d=\"M10 14l4-4M8.5 11.5l-2 2a3 3 0 0 0 4.2 4.2l2-2M15.5 12.5l2-2a3 3 0 0 0-4.2-4.2l-2 2\"/>", "menu": "<path d=\"M4 7h16M4 12h16M4 17h10\"/>", "sino": "<path d=\"M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z\"/><path d=\"M10 20.5a2 2 0 0 0 4 0\"/>", "perfil": "<circle cx=\"12\" cy=\"8.5\" r=\"3.5\"/><path d=\"M5 20c1-3.5 3.8-5.5 7-5.5s6 2 7 5.5\"/>", "trocar": "<path d=\"M4 8h13l-3-3M20 16H7l3 3\"/>", "sair": "<path d=\"M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10\"/>", "voltar": "<path d=\"M15 5l-7 7 7 7\"/>", "oficial": "<path d=\"M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5\"/>"};
const ico = (k, sz, w) => `<svg width="${sz || 24}" height="${sz || 24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NICO[k]}</svg>`;
const TABL = {jogos: 'Agenda', pel: 'Pelada', sor: 'Sorteio', bbq: 'Churrasco', est: 'Ranking', fin: 'Financeiro', jog: 'Jogadores', niv: 'Aniversariantes', conv: 'Convites', cfg: 'Ajustes'};
const tabIco = k => k === 'jogos' ? 'pel' : k === 'pel' && isTime() ? 'sor' : k;
const tabL = k => k === 'sor' && liveOnly() ? 'Ao vivo' : k === 'pel' && isTime() ? 'Jogo' : TABL[k];
function homeGroups(L, title, always) {
  if (!L.length && !(always && !N.groups.length)) return '';
  return `<h2>${!N.groups.length ? 'Meus grupos' : title}</h2>` + (L.length ? L.map(x => `<button class="card gbtn" data-a="n:open" data-id="${x.group_id}" ${x.status === 'pendente' ? 'disabled' : ''}>${crest(x.groups.crest_path, x.groups.name)}<span class="sp"><b>${esc(x.groups.name)}</b><br><small>${x.groups.kind === 'time' ? 'Time · ' : ''}${esc(x.groups.field_type)}${x.groups.kind === 'time' && x.groups.category ? ' · ' + esc(x.groups.category) : ''} · ${x.status === 'pendente' ? 'aguardando aprovação' : roleLbl(x)}</small></span>${(N.liveG && N.liveG[x.group_id]) || (N.live && N.live.gid === x.group_id) ? '<span class="badge" style="background:var(--b);color:#fff;border-color:var(--b);font-weight:800">🔴 AO VIVO</span>' : ''}${N.pendG && N.pendG[x.group_id] ? `<span class="badge" style="background:var(--b);color:#fff;border-color:var(--b);font-weight:800">${N.pendG[x.group_id]}</span>` : ''}<span class="mut">›</span></button>`).join('')
    : '<p class="mut">Você ainda não participa de nenhum grupo. Peça o link de convite ao administrador.</p>');
}
function navTabs() {
  if (liveOnly()) return {bar: ['sor'], all: ['sor']};
  const g = N.g || {}, adm = isAdm(), fin = !!g.fin_enabled, bbq = !!g.bbq_on;
  if (g.kind === 'time') {   // 3.8.0: time (sem sorteio; escalação e ao vivo contra o adversário na próxima versão)
    const bar = ['pel', 'jogos'].concat(fin ? ['fin'] : [], ['est', 'jog']), all = ['pel', 'jogos'].concat(bbq ? ['bbq'] : [], ['est'], fin ? ['fin'] : [], ['jog', 'niv'], adm ? ['conv', 'cfg'] : []);
    return {bar: bar.length < 5 && adm ? bar.concat(['cfg']) : bar, all};
  }
  const bar = fin && bbq ? ['pel', 'sor', 'bbq', 'est', 'fin'] : fin ? ['pel', 'sor', 'est', 'fin', 'jog'] : bbq ? ['pel', 'sor', 'bbq', 'est', 'jog'] : ['pel', 'sor', 'est', 'jog'].concat(adm ? ['cfg'] : []);
  const all = ['pel', 'sor'].concat(bbq ? ['bbq'] : [], ['est'], fin ? ['fin'] : [], ['jog', 'niv'], adm ? ['conv', 'cfg'] : []);
  return {bar, all};
}
function navCnt() {
  const adm = isAdm(), c = {pel: adm ? N.nts.length : 0, jog: adm ? N.mem.filter(m => m.status === 'pendente').length : 0, fin: finMgr() && N.fin ? N.fin.pay.filter(p => p.status === 'pendente').length : 0, bbq: 0};
  const l = N.bbq && N.bbq.lists.find(x => x.status === 'aberta'); if (l && bbqConf(l)) c.bbq = N.bbq.ent.filter(e => e.list_id === l.id && e.paid === 'informado').length;
  return c;
}
function avisosList() {
  const adm = isAdm(), c = navCnt(), L = [], op = N.pel && openPel(), ro = rateOpen();
  (adm ? N.nts : []).forEach(n => L.push(['pel', 'pel', 'Aviso da pelada', n.message]));
  if (c.jog) L.push(['jog', 'jog', 'Pedido para entrar', c.jog === 1 ? '1 pessoa quer entrar no grupo.' : c.jog + ' pessoas querem entrar no grupo.']);
  if (c.fin) L.push(['fin', 'fin', 'Pagamentos para confirmar', c.fin === 1 ? '1 pagamento informado aguarda confirmação.' : c.fin + ' pagamentos informados aguardam confirmação.']);
  if (c.bbq) L.push(['bbq', 'bbq', 'Churrasco: pagamento informado', c.bbq === 1 ? '1 pagamento para você confirmar.' : c.bbq + ' pagamentos para você confirmar.']);
  if (ro) L.push(['pel', 'est', 'Avaliações abertas', 'Pelada de ' + whenLong(ro.starts_at) + '. Avalie quem jogou com você.']);
  if (op && Date.now() >= new Date(op.opens_at).getTime() && Date.now() < new Date(op.closes_at).getTime()) { const me = (N.mem.find(m => m.user_id === N.uid) || {}).id, r = N.pres.find(x => x.member_id === me);
    if (me && !r) L.push(['pel', 'pel', 'Você ainda não respondeu', 'Pelada de ' + whenLong(op.starts_at) + '. Confirme se vai jogar.']); }
  return L;
}
function avisosHtml() {
  const P = avisosList(), L = N.ntf || [], un = ntfUnread(), gname = id => { const g = N.groups.find(x => x.group_id === id); return g ? g.groups.name : ''; };
  const row = x => { const k = NTF_ICO[x.kind] || 'sino', other = x.group_id && x.group_id !== N.gid;
    return `<div class="avl ${x.read_at ? 'lida' : ''}"><button class="avgo" data-a="n:ntgo" data-id="${x.id}"><span class="ai">${ico(k, 20)}</span><span class="sp"><b>${esc(x.title.replace(/^[^\p{L}\p{N}]+/u, ''))}</b>${x.body ? `<small>${esc(x.body)}</small>` : ''}<small class="avt">${esc(ago(x.created_at))}${other ? ' · ' + esc(gname(x.group_id)) : ''}</small></span>${x.read_at ? '' : '<span class="avdot" aria-label="não lido"></span>'}</button><button class="ghost avx" data-a="n:ntdel" data-id="${x.id}" aria-label="Excluir aviso">${ico('lixo', 18)}</button></div>`; };
  return `<div class="ov" role="dialog" aria-modal="true" aria-label="Avisos"><div class="box"><div class="row" style="flex-wrap:nowrap;align-items:center"><button class="ghost" data-a="n:avx" aria-label="Fechar">${ico('voltar')}</button><h2 class="sp" style="margin:0;text-align:center">Avisos</h2>${un ? `<button class="ghost" style="font-size:13px;min-height:36px" data-a="n:ntall">Ler todos</button>` : '<span style="width:48px"></span>'}</div>
    ${P.length ? `<h3 style="margin:14px 0 4px;font-size:14px;color:var(--mut)">Pendente agora</h3>${P.map(([tab, k, t, b]) => `<div class="avl"><button class="avgo" data-a="n:avgo" data-v="${tab}"><span class="ai">${ico(k, 20)}</span><span class="sp"><b>${esc(t)}</b><small>${esc(b)}</small></span></button></div>`).join('')}` : ''}
    <h3 style="margin:14px 0 4px;font-size:14px;color:var(--mut)">Recebidos${un ? ' · ' + un + (un > 1 ? ' não lidos' : ' não lido') : ''}</h3>
    ${L.length ? L.map(row).join('') + (L.some(x => x.read_at) ? `<button class="dng ${N.ntcf ? 'on' : ''}" style="width:100%;margin-top:12px" data-a="n:ntclr">${N.ntcf ? 'Confirmar: excluir os lidos' : 'Excluir os lidos'}</button>` : '') : '<p class="mut" style="text-align:center;margin:18px 0">Nenhum aviso por enquanto. ✨</p>'}
    <small style="display:block;margin-top:10px;text-align:center">Os avisos ficam guardados por 30 dias.</small></div></div>`;
}
function menuHtml(t) {
  const {bar, all} = navTabs(), c = navCnt(), g = N.g, me = N.groups.find(x => x.group_id === N.gid);
  const mi = (a, v, k, l, n, on) => `<button class="mi ${on ? 'on' : ''}" data-a="n:${a}" ${v ? `data-v="${v}"` : ''}>${ico(k, 22)}<span>${l}</span>${n ? `<span class="tcnt2">${n > 99 ? '99+' : n}</span>` : ''}</button>`;
  // 2.10.0: uma lista só — primeiro os itens da barra de baixo (mesma ordem), depois o resto, por último Aniversariantes, Convites e Ajustes
  const TAIL = ['niv', 'conv', 'cfg'], list = bar.concat(all.filter(k => !bar.includes(k) && !TAIL.includes(k)), TAIL.filter(k => all.includes(k) && !bar.includes(k)));
  return `<div class="drw"><div class="drwbg" data-a="n:menux"></div><nav aria-label="Menu">
    <div style="padding:2px 6px 6px">${lockup(20, true)}</div>
    <button class="gcard" data-a="n:home">${crest(g.crest_path, g.name, 1)}<span class="sp"><b>${esc(g.name)}</b><br><small>${esc(roleLbl(me))}</small></span>${ico('trocar', 20)}</button>
    ${list.map(k => mi('navgo', k, tabIco(k), tabL(k), c[k], t === k)).join('')}
    ${N.dev ? mi('devleave', '', 'sair', N.devcf ? 'Toque de novo para desconectar' : 'Desconectar este celular') : mi('busca', 'g', 'pin', 'Buscar campo') + mi('perfil', '', 'perfil', 'Meu perfil') + mi('signout', '', 'sair', 'Sair')}
    <small style="margin-top:auto;padding:10px 8px 0">DAZUM APP · versão ${NV.ver}</small></nav></div>`;
}
function grupoView() {
  const g = N.g, adm = isAdm(), sp0 = g && N.pel && openPel();
  if (!g) return head('Carregando…', 'home') + '<main><p class="mut">Carregando o grupo…</p></main>';
  const {bar, all} = navTabs(), c = navCnt(), t = all.includes(N.tab) ? N.tab : all[0], bell = ntfUnread();
  const sorOk = sp0 && (adm || (sp0.teams && sp0.teams_published) || (canLive() && N.live && N.live.gid === N.gid));
  const sorWait = `<div class="card" style="text-align:center;padding:28px 16px">${ico('sor', 40, 1.6)}<h2 style="margin:10px 0 4px">Times ainda não publicados</h2><small>${sp0 ? (liveOnly() ? 'Quando um administrador publicar os times, o início das partidas aparece aqui.' : 'Quando o administrador publicar os times da pelada, eles aparecem aqui e você recebe um aviso.') : 'Não há pelada em andamento agora.'}</small></div>`;
  const body = t === 'jogos' ? jogosTab() : t === 'niv' ? nivTab() : t === 'conv' ? convTab() : t === 'cfg' ? cfgTab() : t === 'bbq' ? bbqTab() : t === 'fin' ? (proOk('fin') ? finTab() : proCard('Financeiro')) : t === 'jog' ? jogTab() : t === 'est' ? estTab() : t === 'sor' ? (sorOk ? sorTab() : sorWait) : pelTab();
  return `<header class="tb"><button class="ib" data-a="n:menu" aria-label="Abrir o menu">${ico('menu', 26)}</button>${lockup(21, true)}${N.dev ? '<span class="ib" aria-hidden="true"></span>' : `<button class="ib bell" data-a="n:avisos" aria-label="Avisos${bell ? ': ' + bell : ''}">${ico('sino', 25)}${bell ? `<span class="tcnt2">${bell > 99 ? '99+' : bell}</span>` : ''}</button>`}</header>
    <main class="gm"><div class="gsub">${crest(g.crest_path, g.name, 1)}<span class="sp"><b>${esc(g.name)}</b><br><small>${esc(roleLbl(N.groups.find(x => x.group_id === N.gid)))}</small></span><button class="ghost" data-a="n:home">${ico('trocar', 16)} Trocar</button></div>` +
    body + rodSumHtml() + cardHtml() + awiHtml() + selHtml() + rshHtml() + wimHtml() + rateCloseHtml() + '</main>' +
    `<nav class="bnav n${bar.length}" aria-label="Seções">${bar.map(k => `<button class="${t === k ? 'on' : ''}" data-a="n:tab" data-v="${k}" ${t === k ? 'aria-current="page"' : ''}>${ico(tabIco(k), 24, t === k ? 2.1 : 1.7)}<span>${tabL(k)}</span>${c[k] ? `<span class="tcnt2">${c[k] > 99 ? '99+' : c[k]}</span>` : ''}</button>`).join('')}</nav>` +
    (N.menu ? menuHtml(t) : '') + (N.avs ? avisosHtml() : '');
}

/* ================= Fase 2C: financeiro ================= */
const brl = v => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const money = s => { const n = parseFloat(String(s == null ? '' : s).replace(/\s|R\$/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN; };
const today = () => spParts(Date.now()).d;
const dBR = d => d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '';
const KIND = {mensal: 'Mensalidade', avulso: 'Jogo avulso', aluguel: 'Goleiro de aluguel', campo: 'Campo', multa: 'Multa', outro: 'Outro'};
N.fin = null; N.fx = null; N.fcf = null; N.fe = {};
const finOn = () => !!(N.g && N.g.fin_enabled);
// 1.17.0: tesoureiro é uma marcação a mais (papel Jogador ou Administrador + tesoureiro); role 'tesoureiro' só em dados antigos
const isTreas = m => !!(m && (m.treasurer || m.role === 'tesoureiro'));
const myTreas = () => isTreas(N.groups.find(x => x.group_id === N.gid));
const roleLbl = m => !m ? '' : m.role === 'aovivo' ? 'Celular do ao vivo' : m.role === 'tesoureiro' ? ROLE.tesoureiro : (ROLE[m.role] || ROLE.jogador) + (isTreas(m) ? ' · Tesoureiro' : '');
const treasurers = () => N.mem.filter(m => isTreas(m) && m.status === 'ativo' && m.user_id);
const hasTreasurer = () => treasurers().length > 0;
const finMgr = () => finOn() && (hasTreasurer() ? myTreas() : myRole() === 'admin');
const finView = () => finOn() && (myRole() === 'admin' || myTreas());
const left = c => Math.round((Number(c.amount) - Number(c.paid)) * 100) / 100;
const late = c => c.status === 'aberta' && c.due_date < today();
const myMember = () => (N.memAll || N.mem).find(m => m.user_id === N.uid);
const FINF = ['mensal', 'venc_day', 'gk_pays', 'gk_mensal', 'inactive_mode', 'inactive_avulso', 'avulso', 'aluguel', 'campo', 'campo_venc', 'late_fee_on', 'late_fee_kind', 'late_fee', 'cancel_fee_on', 'cancel_fee', 'absence_fee_on', 'absence_fee', 'avulso_prepay', 'pix_key', 'pix_name'];

async function loadFin() {
  if (!finOn()) { N.fin = null; return; }
  const gid = N.gid;
  try { await N.sb.rpc('fin_sync', {p_group: gid}); } catch (e) { /* segue com o que já existe */ }
  if (isTime()) { try { await N.sb.rpc('jogo_fin_due', {p_group: gid}); } catch (e) { /* idem */ } }
  const [c, ch, p, k, ex, mx] = await Promise.all([
    N.sb.from('fin_config').select('*').eq('group_id', gid).maybeSingle(),
    N.sb.from('fin_charges').select('*').eq('group_id', gid).order('due_date', {ascending: false}).limit(1000),
    N.sb.from('fin_payments').select('*').eq('group_id', gid).order('created_at', {ascending: false}).limit(500),
    N.sb.rpc('fin_cash', {p_group: gid}),
    finView() ? N.sb.from('fin_exemptions').select('*').eq('group_id', gid).order('start_month', {ascending: false}) : Promise.resolve({data: []}),
    N.sb.rpc('fin_my_exemptions', {p_group: gid})
  ]);
  if (c.error) throw c.error; if (ch.error) throw ch.error; if (p.error) throw p.error;
  if (gid !== N.gid) return;
  const cash = k && !k.error && k.data && k.data.length ? k.data[0] : null;
  N.fin = {cfg: c.data || {}, ch: ch.data || [], pay: p.data || [], cash, ex: (ex && ex.data) || [], myex: (mx && mx.data) || []};
  if (!N.fx) setFinCfg();
}
function setFinCfg() {
  const c = (N.fin && N.fin.cfg) || {}, NUM = ['mensal', 'gk_mensal', 'avulso', 'aluguel', 'campo', 'late_fee', 'cancel_fee', 'absence_fee'];
  N.fe = {}; FINF.forEach(k => N.fe[k] = NUM.includes(k) ? (Number(c[k]) ? Number(c[k]).toFixed(2).replace('.', ',') : '') : typeof c[k] === 'boolean' ? c[k] : c[k] == null ? '' : String(c[k]));
  N.fe.inactive_mode = N.fe.inactive_mode || 'metade'; N.fe.late_fee_kind = N.fe.late_fee_kind || 'fixo';
  N.fe0 = JSON.stringify(N.fe);
}
const memName = id => { const m = N.mem.find(x => x.id === id); return m ? m.display_name : 'Ex-jogador'; };
// Total em aberto de cada jogador (para os marcadores em Jogadores)
function debts() {
  const o = {}; if (!N.fin || !finView()) return o;
  N.fin.ch.forEach(c => { if (c.status !== 'aberta' || c.direction !== 'in' || !c.member_id) return; const x = o[c.member_id] || (o[c.member_id] = {v: 0, late: false}); x.v += left(c); if (late(c)) x.late = true; });
  return o;
}

const mmY = k => k ? k.slice(5, 7) + '/' + k.slice(0, 4) : '';
// Isenção de mensalidade: período e motivo (só tesoureiros e administradores veem)
function exemptHtml(mgr) {
  const E = (N.fin && N.fin.ex) || [], cur = today().slice(0, 7);
  const act = E.filter(x => !x.end_month || x.end_month >= cur), old = E.filter(x => x.end_month && x.end_month < cur);
  const row = x => `<div class="card"><div class="row" style="flex-wrap:nowrap"><span class="sp"><b>${esc(memName(x.member_id))}</b> ${x.start_month > cur ? bd('a partir de ' + mmY(x.start_month), 'st-wait') : bd('isento', 'st-ok')}<br><small>${mmY(x.start_month)} até ${x.end_month ? mmY(x.end_month) : 'sem data para acabar'} · ${esc(x.reason)}</small></span></div>
    ${mgr && (!x.end_month || x.end_month >= cur) ? `<div class="row" style="margin-top:6px">${x.start_month <= cur && x.end_month !== cur ? `<button class="sp" data-a="n:exend" data-id="${x.id}">Encerrar neste mês</button>` : ''}<button class="sp dng" data-a="n:exdel" data-id="${x.id}">Excluir</button></div>` : ''}</div>`;
  const mens = N.mem.filter(m => m.mensalista && ['ativo', 'inativo'].includes(m.status)).sort((a, b) => a.display_name.localeCompare(b.display_name, 'pt-BR'));
  return `<details style="margin-top:14px" ${dk('fex', false)}><summary><b>Isenções de mensalidade${act.length ? ' · ' + act.length : ''}</b></summary>
    <small>Mensalista isento não recebe a mensalidade nos meses do período (ex.: quem lava o uniforme). O motivo só aparece para tesoureiros e administradores; o jogador vê apenas que está isento.</small>
    ${act.length ? act.map(row).join('') : '<p class="mut">Nenhuma isenção valendo.</p>'}
    ${old.length ? `<details style="margin:8px 0"><summary><small>Encerradas · ${old.length}</small></summary>${old.map(row).join('')}</details>` : ''}
    ${mgr ? `<div class="card"><b>Nova isenção</b>
      <label for="ex-m">Jogador</label><select id="ex-m"><option value="">Escolha o mensalista…</option>${mens.map(m => `<option value="${m.id}">${esc(m.display_name)}</option>`).join('')}</select>
      <div class="row"><span class="sp"><label for="ex-s">De (mês)</label><input type="month" id="ex-s" value="${cur}"></span><span class="sp"><label for="ex-e">Até (opcional)</label><input type="month" id="ex-e"></span></div>
      <label for="ex-r">Motivo</label><input type="text" id="ex-r" maxlength="160" placeholder="Ex.: lava o uniforme">
      <button class="pri" style="width:100%;margin-top:10px" data-a="n:exadd">Salvar isenção</button>
      <small>Mensalidades já pagas não mudam. As que estão em aberto no período são canceladas.</small></div>` : ''}</details>`;
}
/* ---------------- 4.1.0: financeiro novo (Resumo, Mensalidades, Extrato, Ajustes; jogador; visão do jogador) ---------------- */
const fzMon = k => { const [y, m] = k.split('-'); const t = new Date(+y, +m - 1, 1).toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'}).replace(' de ', ' '); return t[0].toUpperCase() + t.slice(1); };
const fzInit = n => (n || '?').split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
const fzAv = (id, sz) => { const p = photoOf(id); return `<span class="fz-av" style="width:${sz || 44}px;height:${sz || 44}px">${p ? `<img src="${esc(p)}" alt="" onerror="this.remove()">` : ''}<b>${esc(fzInit(memName(id)))}</b></span>`; };
const fzPend = c => N.fin.pay.find(p => p.charge_id === c.id && p.status === 'pendente');
const fzLastPay = c => N.fin.pay.filter(p => p.charge_id === c.id && p.status === 'confirmado').sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
const fzOpenOf = id => N.fin.ch.filter(x => x.member_id === id && x.direction === 'in' && x.status === 'aberta').sort((a, b) => a.due_date.localeCompare(b.due_date));
const fzMonths = L => new Set(L.map(x => (x.due_date || '').slice(0, 7))).size;
const fzWho = () => hasTreasurer() ? 'tesoureiro' : 'administrador';
function fzMensal() {
  const M = {}; N.fin.ch.forEach(c => { if (c.kind !== 'mensal' || c.status === 'cancelada' || !c.member_id) return; const k = (c.due_date || '').slice(0, 7); (M[k] = M[k] || []).push(c); });
  return Object.keys(M).sort().reverse().map(k => { const L = M[k], paid = L.filter(c => c.status === 'paga'); return {k, L, n: L.length, np: paid.length, tot: L.reduce((s, c) => s + Number(c.amount), 0), rec: L.reduce((s, c) => s + Number(c.paid), 0), late: L.filter(late).length}; });
}
const fzMonRow = m => `<button class="fz-row fz-mon" data-a="n:fmon" data-v="${m.k}"><span class="fz-l"><span class="fz-t"><b>${fzMon(m.k)}</b><span class="mut">${brl(m.rec).replace(',00', '')} de ${brl(m.tot).replace(',00', '')} ›</span></span>
  <span class="fz-prog"><span style="width:${m.n ? Math.round(100 * m.np / m.n) : 0}%"></span></span><small class="${m.late ? 'neg' : 'mut'}">${m.np} de ${m.n} pagas${m.late ? ' · ' + m.late + ' atrasada' + (m.late > 1 ? 's' : '') : ''}</small></span></button>`;
function fzBar() {
  const x = N.flast; if (!x || Date.now() - x.t > 20000) return '';
  return `<div class="fz-bar"><span>✓ ${esc(x.txt)}</span><button data-a="n:fundo">Desfazer</button></div>`;
}
function fzLaunch(mgr) {
  if (!mgr || !N.fe.lk) return '';
  const lk = N.fe.lk, mem = N.mem.filter(m => m.status !== 'pendente').sort((a, b) => a.display_name.localeCompare(b.display_name, 'pt-BR'));
  return `<div class="card" data-sc="fl-${lk}"><div class="row" style="flex-wrap:nowrap;align-items:center"><b class="sp">${lk === 'in' ? 'Nova entrada no caixa' : lk === 'out' ? 'Nova saída do caixa' : 'Nova cobrança'}</b><button data-a="n:finlk" data-v="${lk}" aria-label="Fechar">✕</button></div>
    ${lk === 'ch' ? `<label for="fl-m">Jogador</label><select id="fl-m">${mem.map(m => `<option value="${m.id}" ${N.fe.lm === m.id ? 'selected' : ''}>${esc(m.display_name)}</option>`).join('')}</select>` : ''}
    <label for="fl-d">Descrição</label><input type="text" id="fl-d" maxlength="160" placeholder="${lk === 'out' ? 'Ex.: bola nova, coletes' : lk === 'in' ? 'Ex.: patrocínio, venda de camisas' : 'Ex.: uniforme'}">
    <div class="row"><div class="sp"><label for="fl-v">Valor (R$)</label><input type="text" id="fl-v" inputmode="decimal" placeholder="0,00"></div><div class="sp"><label for="fl-t">${lk === 'ch' ? 'Vencimento' : 'Data'}</label><input type="date" id="fl-t" value="${today()}"></div></div>
    <button class="${lk === 'out' ? 'dng on' : 'pri'}" style="width:100%;margin-top:10px" data-a="n:finadd">Salvar</button></div>`;
}
const fzSeg = sub => `<div class="fz-seg">${[['res', 'Resumo'], ['mes', 'Mensal.'], ['ext', 'Extrato'], ['cfg', 'Ajustes']].map(([k, l]) => `<button class="${sub === k ? 'on' : ''}" data-a="n:fsub" data-v="${k}">${l}</button>`).join('')}</div>`;
function finTab() {
  if (!N.fin) return '<p class="mut">Carregando o financeiro…</p>';
  if (!finView()) return finMine();
  if (N.fpl) return fzBar() + finPlayer(N.fpl);
  if (N.fmon) return fzBar() + finMonth(N.fmon);
  const sub = N.fsub || 'res';
  let h = fzBar() + fzSeg(sub);
  if (sub === 'mes') { const L = fzMensal(); return h + '<h2>Mensalidades</h2>' + (L.length ? `<div class="fz-box">${L.map(fzMonRow).join('')}</div>` : '<p class="mut">Nenhuma mensalidade gerada ainda.</p>') + (N.fin.ex.length ? '<p><small>Isenções ficam em Ajustes.</small></p>' : ''); }
  if (sub === 'ext') return h + finExtrato();
  if (sub === 'cfg') return h + finAjustes();
  if (sub === 'meu') return h + finMine(true);
  return h + finResumo();
}
function finResumo() {
  const F = N.fin, mgr = finMgr(), me = myMember(), sum = L => L.reduce((s, x) => s + left(x), 0);
  let h = '';
  if (!mgr) { const T = treasurers().map(m => esc(m.display_name)); h += `<div class="note">${T.length > 1 ? T.slice(0, -1).join(', ') + ' e ' + T[T.length - 1] + ' são os tesoureiros e cuidam' : T.length ? T[0] + ' é o tesoureiro e cuida' : 'O tesoureiro cuida'} dos lançamentos. Você só visualiza.</div>`; }
  const mine = me ? fzOpenOf(me.id) : [];
  if (mine.length) h += `<button class="fz-row fz-mine" data-a="n:fsub" data-v="meu"><span class="fz-l"><b>Você tem ${brl(sum(mine))} em aberto</b><small class="mut">Toque para ver e pagar</small></span><span>›</span></button>`;
  const open = F.ch.filter(x => x.status === 'aberta'), rin = open.filter(x => x.direction === 'in'), rout = open.filter(x => x.direction === 'out');
  h += `<div class="fz-cash"><small>Saldo do caixa</small><div class="fz-big">${F.cash ? brl(F.cash.saldo) : '–'}</div>${mgr ? `<div class="fz-2"><button class="okb" data-a="n:finlk" data-v="in">＋ Entrada</button><button class="dng on" data-a="n:finlk" data-v="out">－ Saída</button></div>` : ''}</div>`;
  h += N.fe.lk === 'in' || N.fe.lk === 'out' ? fzLaunch(mgr) : '';
  const nMem = new Set(rin.map(x => x.member_id || x.id)).size;
  h += `<div class="fz-2"><div class="fz-kpi"><small>A receber</small><b class="pos">${brl(sum(rin))}</b><small>${nMem} ${rin.some(x => x.member_id) ? (nMem === 1 ? 'pessoa' : 'pessoas') : (nMem === 1 ? 'conta' : 'contas')}</small></div><div class="fz-kpi"><small>A pagar</small><b class="neg">${brl(sum(rout))}</b><small>${rout.length} ${rout.length === 1 ? 'conta' : 'contas'}</small></div></div>`;
  if (N.g && N.g.campo_status === 'aceito') {
    if (!N.gcx || N.gcxG !== N.gid) { N.gcxG = N.gid; N.gcx = {ch: []}; loadGcx().then(() => { if (N.tab === 'fin') draw(); }, () => {}); }
    h += gcPayHtml(N.gcx || {ch: []}, mgr) + '<small data-hh="1">Toque em "Já paguei" depois de pagar pelo PIX do campo. Quando o campo confirmar, o valor entra como saída no caixa do grupo.</small>';
  }
  const pend = F.pay.filter(p => p.status === 'pendente');
  if (pend.length) h += `<h2>Para confirmar <span class="fz-n">${pend.length}</span></h2><div class="fz-box fz-warn">${pend.map(p => `<div class="fz-item"><div class="fz-t"><span class="fz-l"><b>${esc(memName(p.member_id))}</b><small class="mut">Informou pagamento · ${esc(p.description)}</small></span><b>${brl(p.amount)}</b></div>${mgr ? `<div class="fz-2"><button data-a="n:finno" data-id="${p.id}">Não recebi</button><button class="okb" data-a="n:finok" data-id="${p.id}">Confirmar</button></div>` : ''}</div>`).join('')}</div>`;
  const M = fzMensal().slice(0, 3);
  if (M.length) h += `<h2 class="fz-h">Mensalidades <button class="lnk" data-a="n:fsub" data-v="mes">Ver todas</button></h2><div class="fz-box">${M.map(fzMonRow).join('')}</div>`;
  // em aberto por pessoa (todos os meses)
  const by = {}; rin.filter(x => x.member_id).forEach(x => (by[x.member_id] = by[x.member_id] || []).push(x));
  const P = Object.keys(by).map(id => ({id, L: by[id], t: sum(by[id]), lt: by[id].some(late), pd: by[id].some(fzPend)})).sort((a, b) => (b.lt - a.lt) || (b.t - a.t) || memName(a.id).localeCompare(memName(b.id), 'pt-BR'));
  const kindOf = id => { const m = N.mem.find(x => x.id === id); return !m ? 'Ex-jogador' : m.aluguel ? 'Goleiro de aluguel' : m.mensalista ? '' : 'Avulso'; };
  const vis = N.fall ? P : P.slice(0, 6);
  h += `<h2>Em aberto agora</h2>` + (P.length ? `<div class="fz-box">${vis.map(x => { const ms = fzMonths(x.L), k = kindOf(x.id);
    return `<button class="fz-row" data-a="n:fpl" data-id="${x.id}"><span class="fz-l"><b>${esc(memName(x.id))}${k ? ' ' + bd(k) : ''}</b><small class="${x.lt ? 'neg' : 'mut'}">${ms > 1 ? ms + ' meses em aberto' : x.lt ? 'Atrasado' : 'Vence ' + dBR(x.L[0].due_date).slice(0, 5)}${x.pd ? ' · informou pagamento' : ''}</small></span><b>${brl(x.t)} ›</b></button>`; }).join('')}</div>${P.length > 6 ? `<button class="lnk" style="width:100%;margin-top:6px" data-a="n:fall">${N.fall ? 'Mostrar menos' : 'Ver todos (' + P.length + ') ›'}</button>` : ''}` : '<p class="mut">Ninguém devendo.</p>');
  const row = c => `<div class="fz-item"><div class="fz-t"><span class="fz-l"><b>${esc(c.description)}</b><small class="${late(c) ? 'neg' : 'mut'}">${c.direction === 'out' ? 'Pagar até' : 'Vence'} ${dBR(c.due_date)}${Number(c.paid) > 0 ? ' · já foi ' + brl(c.paid) : ''}</small></span><span class="fz-act"><b class="${c.direction === 'out' ? 'neg' : 'pos'}">${brl(left(c))}</b>${mgr ? `<button class="sec" data-a="n:fquick" data-id="${c.id}">${c.direction === 'out' ? 'Pagar' : 'Recebi'}</button>` : ''}</span></div></div>`;
  const rin0 = rin.filter(x => !x.member_id);
  if (rin0.length) h += `<h2>A receber (sem jogador)</h2><div class="fz-box">${rin0.sort((a, b) => a.due_date.localeCompare(b.due_date)).map(row).join('')}</div>`;
  h += `<h2>A pagar</h2>` + (rout.length ? `<div class="fz-box">${rout.sort((a, b) => a.due_date.localeCompare(b.due_date)).map(row).join('')}</div>` : '<p class="mut">Nada a pagar.</p>');
  if (isTime()) h += `<p><small>Taxa de jogo entra aqui logo depois do horário do jogo (antes disso, só na agenda). Jogo cancelado não gera cobrança.</small></p>`;
  return h;
}
function finMonth(k) {
  const F = N.fin, mgr = finMgr(), L = F.ch.filter(c => c.kind === 'mensal' && c.member_id && c.status !== 'cancelada' && (c.due_date || '').slice(0, 7) === k);
  const np = L.filter(c => c.status === 'paga').length, tot = L.reduce((s, c) => s + Number(c.amount), 0), rec = L.reduce((s, c) => s + Number(c.paid), 0);
  const fv = N.fview || 'todos', A = L.filter(c => c.status !== 'paga'), Pg = L.filter(c => c.status === 'paga');
  let h = `<button class="lnk fz-back" data-a="n:fback">‹ Mensalidades</button><h1 class="fz-h1">${fzMon(k)}</h1>
    <span class="fz-prog fz-pbig"><span style="width:${L.length ? Math.round(100 * np / L.length) : 0}%"></span></span>
    <div class="fz-t" style="margin:6px 0 10px"><span><b>${np} de ${L.length}</b> pagas</span><span class="mut">${brl(rec)} de ${brl(tot)}</span></div>
    <div class="chips">${[['todos', 'Todos · ' + L.length], ['aberto', 'Em aberto · ' + A.length], ['pago', 'Pagas · ' + Pg.length]].map(([v, l]) => `<button class="chip ${fv === v ? 'on' : ''}" data-a="n:fview" data-v="${v}">${l}</button>`).join('')}</div>
    <button style="width:100%;margin:10px 0" data-a="n:fshare" data-v="${k}">Compartilhar lista no WhatsApp</button>`;
  const nm = c => memName(c.member_id), srt = (a, b) => nm(a).localeCompare(nm(b), 'pt-BR');
  const row = c => { const pd = fzPend(c), pay = c.status === 'paga', lp = pay ? fzLastPay(c) : null, other = fzOpenOf(c.member_id).filter(x => x.id !== c.id), m = N.mem.find(x => x.id === c.member_id);
    const sub = pd ? `<small class="warnt" style="margin:0">Informou ${brl(pd.amount)} · confirme</small>` : pay ? `<small class="pos">Pago${lp ? ' em ' + dBR(lp.pay_date).slice(0, 5) : ''} · ${brl(c.paid)}</small>` : `<small class="${late(c) ? 'neg' : 'mut'}">${late(c) ? 'Atrasada' : 'Vence ' + dBR(c.due_date).slice(0, 5)}${other.length ? ' · +' + other.length + ' em aberto (' + brl(fzOpenOf(c.member_id).reduce((s, x) => s + left(x), 0)) + ')' : ''}</small>`;
    const ctl = !mgr ? '' : pd ? `<button class="okb" data-a="n:finok" data-id="${pd.id}">Confirmar</button>` : `<button class="fz-sw ${pay ? 'on' : ''}${N.fcf === c.id ? ' cf' : ''}" role="switch" aria-checked="${pay}" aria-label="Pago: ${esc(nm(c))}" data-a="n:${pay ? 'funpay' : 'fquick'}" data-id="${c.id}"><span></span></button>`;
    return `<div class="fz-item fz-pl${pd ? ' fz-hl' : ''}"><button class="fz-who" data-a="n:fpl" data-id="${c.member_id}">${fzAv(c.member_id)}<span class="fz-l"><b>${esc(nm(c))}${m && m.position ? ` <span class="fz-pos">${esc(m.position)}</span>` : ''}</b>${sub}</span></button>${ctl}</div>`; };
  const show = fv === 'aberto' ? A : fv === 'pago' ? Pg : L;
  if (fv === 'todos') h += (A.length ? A.sort(srt).map(row).join('') : '') + (Pg.length ? `<p class="fz-cap">PAGAS (${Pg.length})</p>` + Pg.sort(srt).map(row).join('') : '');
  else h += show.length ? show.sort(srt).map(row).join('') : `<p class="mut">${fv === 'aberto' ? 'Todas pagas. 👏' : 'Nenhuma paga ainda.'}</p>`;
  const isM = (F.ex || []).filter(x => x.start_month <= k && (!x.end_month || x.end_month >= k));
  if (isM.length) h += `<p><small>Isentos neste mês: ${isM.map(x => esc(memName(x.member_id))).join(', ')}</small></p>`;
  if (mgr) h += '<p><small>O interruptor dá baixa com o valor da mensalidade. Valor diferente? Toque no nome e ajuste antes de confirmar. Para desfazer, toque no interruptor de novo.</small></p>';
  return h;
}
function finPlayer(id) {
  const F = N.fin, mgr = finMgr(), m = N.mem.find(x => x.id === id), open = fzOpenOf(id), tot = open.reduce((s, x) => s + left(x), 0), ms = fzMonths(open);
  const hist = F.ch.filter(x => x.member_id === id && x.direction === 'in' && x.status !== 'aberta').sort((a, b) => b.due_date.localeCompare(a.due_date)).slice(0, 12);
  let h = `<button class="lnk fz-back" data-a="n:fback">‹ Voltar</button><div class="fz-card fz-center">${fzAv(id, 72)}<h1 class="fz-h1" style="margin:6px 0 0">${esc(memName(id))}</h1><small class="mut">${m ? (m.mensalista ? 'Mensalista' : m.aluguel ? 'Goleiro de aluguel' : 'Avulso') + (m.position ? ' · ' + esc(m.position) : '') : 'Não está mais no grupo'}</small>
    <small class="mut" style="margin-top:8px">Total em aberto</small><div class="fz-big ${tot > 0 ? 'neg' : 'pos'}">${brl(tot)}</div>${ms > 1 ? `<span class="fz-tag">${ms} meses em aberto</span>` : ''}</div>`;
  h += `<h2>Cobranças em aberto</h2>`;
  if (!open.length) h += '<p class="mut">Nada em aberto.</p>';
  else h += open.map(c => { const pd = fzPend(c), ed = mgr && N.fx === c.id;
    return `<div class="fz-item fz-box${ed ? ' fz-edit' : ''}"><div class="fz-t"><span class="fz-l"><b>${esc(c.description)}</b><small class="${late(c) ? 'neg' : 'mut'}">${late(c) ? 'Venceu ' + dBR(c.due_date) + ' · atrasada' : 'Vence ' + dBR(c.due_date)}${Number(c.paid) > 0 ? ' · já pagou ' + brl(c.paid) : ''}</small></span><span class="fz-act"><b>${brl(left(c))}</b>${mgr && !pd && !ed ? `<button class="sec" data-a="n:finx" data-id="${c.id}">Dar baixa</button>` : ''}</span></div>
      ${pd ? `<div class="warnt" style="margin:6px 0">Informou ${brl(pd.amount)} em ${dBR(pd.created_at.slice(0, 10))}</div>${mgr ? `<div class="fz-2"><button data-a="n:finno" data-id="${pd.id}">Não recebi</button><button class="okb" data-a="n:finok" data-id="${pd.id}">Confirmar</button></div>` : ''}` : ''}
      ${ed ? `<label for="fx-v">Valor recebido</label><input type="text" inputmode="decimal" id="fx-v" value="${esc(left(c).toFixed(2).replace('.', ','))}">
        <div class="fz-2" style="margin-top:8px"><button data-a="n:finx" data-id="${c.id}">Cancelar</button><button class="okb" data-a="n:finreg" data-id="${c.id}">Confirmar baixa</button></div>
        <button class="dng ${N.fcf === c.id ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:fincan" data-id="${c.id}">${N.fcf === c.id ? 'Confirmar: cancelar esta cobrança' : 'Cancelar esta cobrança'}</button>` : ''}</div>`; }).join('');
  if (mgr && open.length > 1) h += `<button class="okb" style="width:100%;margin-top:10px" data-a="n:fallpay" data-id="${id}">Dar baixa em tudo · ${brl(tot)}</button>`;
  if (mgr) h += `<div class="fz-2" style="margin-top:8px">${open.length ? `<button data-a="n:fcob" data-id="${id}">Cobrar no WhatsApp</button>` : ''}<button data-a="n:fnewch" data-id="${id}">Nova cobrança</button></div>` + (N.fe.lk === 'ch' ? fzLaunch(mgr) : '');
  if (hist.length) h += `<h2>Histórico</h2><div class="fz-box">${hist.map(c => `<div class="fz-item"><div class="fz-t"><span class="fz-l"><span>${esc(c.description)}</span><small class="mut">${c.status === 'paga' ? 'Pago' : 'Cancelada'}${c.note ? ' · ' + esc(c.note) : ''}</small></span><b class="${c.status === 'paga' ? 'pos' : 'mut'}" style="${c.status === 'paga' ? '' : 'text-decoration:line-through'}">${brl(c.status === 'paga' ? c.paid : c.amount)}</b></div></div>`).join('')}</div>`;
  return h;
}
function finExtrato() {
  const F = N.fin, mgr = finMgr(), cur = today().slice(0, 7), mk = d => (d || '').slice(0, 7);
  const months = [...new Set([cur, ...F.pay.filter(p => p.status === 'confirmado').map(p => mk(p.pay_date))])].filter(Boolean).sort().reverse();
  const fm = months.includes(N.fxm) ? N.fxm : cur, P = F.pay.filter(p => p.status === 'confirmado' && mk(p.pay_date) === fm).sort((a, b) => b.pay_date.localeCompare(a.pay_date) || b.created_at.localeCompare(a.created_at));
  const pin = P.filter(p => p.direction === 'in').reduce((s, p) => s + Number(p.amount), 0), pout = P.filter(p => p.direction === 'out').reduce((s, p) => s + Number(p.amount), 0);
  const mn = fzMon(fm).split(' ')[0].toLowerCase();
  let h = `<div class="fz-cash"><small>Saldo do caixa</small><div class="fz-big">${F.cash ? brl(F.cash.saldo) : '–'}</div><div class="fz-2"><span><small>Entrou em ${mn}</small><br><b class="fz-in">+ ${brl(pin)}</b></span><span><small>Saiu em ${mn}</small><br><b class="fz-out">− ${brl(pout)}</b></span></div></div>`;
  if (mgr) h += `<div class="fz-2"><button class="dng on" data-a="n:finlk" data-v="out">－ Nova saída</button><button class="okb" data-a="n:finlk" data-v="in">＋ Nova entrada</button></div>` + (N.fe.lk === 'in' || N.fe.lk === 'out' ? fzLaunch(mgr) : '');
  h += `<div class="row" style="margin:12px 0 4px;flex-wrap:nowrap"><label for="f-xm" style="margin:0;white-space:nowrap">Mês</label><select id="f-xm" class="sp" data-np="fxm">${months.map(k => `<option value="${k}" ${fm === k ? 'selected' : ''}>${fzMon(k)}</option>`).join('')}</select></div>`;
  if (!P.length) return h + '<p class="mut">Nenhum lançamento neste mês.</p>';
  const days = [...new Set(P.map(p => p.pay_date))];
  h += days.map(d => `<p class="fz-cap">${fdt(d + 'T12:00:00', {weekday: 'long'}).toUpperCase().replace('-FEIRA', '')} · ${dBR(d).slice(0, 5)}</p><div class="fz-box">${P.filter(p => p.pay_date === d).map(p => { const o = mgr && N.fx === p.id, ch = p.charge_id && F.ch.find(c => c.id === p.charge_id);
    return `<div class="fz-item"><button class="fz-who" style="width:100%" ${mgr ? `data-a="n:finx" data-id="${p.id}"` : 'disabled'}><span class="fz-ic ${p.direction}">${p.direction === 'in' ? '↑' : '↓'}</span><span class="fz-l"><b>${esc(p.description)}${p.member_id ? ' · ' + esc(memName(p.member_id)) : ''}</b><small class="mut">${ch ? (ch.kind === 'mensal' ? 'Mensalidade' : ch.kind === 'jogo' ? 'Taxa de jogo' : 'Cobrança') : 'Lançamento avulso'}</small></span><b class="${p.direction === 'in' ? 'pos' : 'neg'}" style="white-space:nowrap">${p.direction === 'in' ? '+' : '−'} ${brl(p.amount)}</b></button>
      ${o ? `<button class="dng ${N.fcf === p.id ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:finundo" data-id="${p.id}">${N.fcf === p.id ? 'Confirmar: desfazer este lançamento' : (p.charge_id ? 'Desfazer pagamento (a cobrança volta a ficar em aberto)' : 'Excluir este lançamento')}</button>` : ''}</div>`; }).join('')}</div>`).join('');
  return h;
}
function finAjustes() {
  const mgr = finMgr();
  return (mgr ? `<div class="card"><b>Cobrar um jogador</b><br><small>Mensalidades, jogos avulsos, goleiro de aluguel e campo são gerados sozinhos. Use aqui para cobranças extras (ex.: uniforme).</small><button style="width:100%;margin-top:8px" data-a="n:fnewch" data-id="">Nova cobrança</button></div>` + (N.fe.lk === 'ch' ? fzLaunch(mgr) : '') : '') + exemptHtml(mgr) + finCfgHtml(mgr);
}
// visão do jogador: o que deve, PIX, Já paguei e histórico
function finMine(inner) {
  const F = N.fin, c = F.cfg, me = myMember();
  let h = inner ? '<button class="lnk fz-back" data-a="n:fsub" data-v="res">‹ Resumo</button>' : '';
  if (!me) return h + '<p class="mut">Você não tem cobranças neste grupo.</p>';
  const open = fzOpenOf(me.id), tot = open.reduce((s, x) => s + left(x), 0), curM = today().slice(0, 7);
  const done = F.ch.filter(x => x.member_id === me.id && x.direction === 'in' && x.status !== 'aberta').sort((a, b) => b.due_date.localeCompare(a.due_date)).slice(0, 20);
  (F.myex || []).filter(x => !x.end_month || x.end_month >= curM).forEach(x => { h += `<div class="note">Você está isento da mensalidade ${x.start_month > curM ? 'a partir de ' + mmY(x.start_month) : 'desde ' + mmY(x.start_month)}${x.end_month ? ' até ' + mmY(x.end_month) : ', sem data para acabar'}.</div>`; });
  h += `<div class="fz-card ${open.length ? 'fz-hl' : ''}"><div class="fz-who" style="pointer-events:none">${fzAv(me.id, 52)}<span class="fz-l"><b>${esc(me.display_name)}</b><small class="mut">${open.length ? 'Você tem ' + open.length + ' cobrança' + (open.length > 1 ? 's' : '') + ' em aberto' : 'Tudo em dia'}</small></span></div>
    <small class="mut" style="margin-top:10px;display:block">Em aberto</small><div class="fz-big ${tot > 0 ? 'neg' : 'pos'}">${brl(tot)}</div>
    ${open.map(x => { const pd = fzPend(x); return `<div class="fz-t fz-line"><span class="fz-l"><span>${esc(x.description)}</span><small class="${late(x) ? 'neg' : 'mut'}">${late(x) ? 'Atrasada · venceu ' : 'Vence '}${dBR(x.due_date)}</small></span><span class="fz-act"><b>${brl(left(x))}</b>${pd ? '<small class="warnt" style="margin:0">aguardando</small>' : `<button class="pri cta" data-a="n:finpaid" data-id="${x.id}">Já paguei</button>`}</span></div>`; }).join('')}
    ${c.pix_key ? `<div class="fz-pix"><span class="fz-l"><small class="mut">PIX do grupo${c.pix_name ? ' · ' + esc(c.pix_name) : ''}</small><b style="word-break:break-all">${esc(c.pix_key)}</b></span><button data-a="n:fincopy">Copiar</button></div>` : '<small class="mut">O grupo ainda não cadastrou a chave PIX.</small>'}
    ${open.length ? `<small class="mut" style="display:block;text-align:center;margin-top:8px">Pague pelo PIX e toque em "Já paguei". O ${fzWho()} confirma quando o dinheiro cair.</small>` : ''}</div>`;
  if (done.length) h += `<h2>Meu histórico</h2><div class="fz-box">${done.map(x => `<div class="fz-item"><div class="fz-t"><span class="fz-l"><span>${esc(x.description)}</span><small class="${x.status === 'paga' ? 'pos' : 'mut'}">${x.status === 'paga' ? 'Pago' : 'Cancelada'}</small></span><b class="${x.status === 'paga' ? 'pos' : 'mut'}">${brl(x.status === 'paga' ? x.paid : x.amount)}</b></div></div>`).join('')}</div>`;
  if (F.cash && !inner) h += `<div class="fz-card fz-t" style="margin-top:12px"><span class="fz-l"><small class="mut">Caixa do grupo</small></span><b class="fz-big" style="font-size:22px">${brl(F.cash.saldo)}</b></div>`;
  return h;
}
function finCfgHtml(mgr) {
  const e = N.fe, dis = mgr ? '' : 'disabled', dirty = mgr && N.fe0 !== JSON.stringify(Object.assign({}, e, {lk: undefined}));
  const num = (k, l, ph) => `<div class="sp"><label for="fc-${k}">${l}</label><input type="text" id="fc-${k}" inputmode="decimal" placeholder="${ph || '0,00'}" value="${esc(e[k] || '')}" data-nd="fe.${k}" ${dis}></div>`;
  const chk = (k, l, s) => `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:12px"><input type="checkbox" ${e[k] ? 'checked' : ''} data-nd="fe.${k}" ${dis}><span><b>${l}</b>${s ? '<br><small>' + s + '</small>' : ''}</span></label>`;
  const day = (k, l) => `<div class="sp"><label for="fc-${k}">${l}</label><select id="fc-${k}" data-nd="fe.${k}" ${dis}>${Array.from({length: 28}, (_, i) => `<option ${String(i + 1) === String(e[k]) ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></div>`;
  return `<details style="margin-top:14px" ${dk('fcfg', false)}><summary><b>Configurações do financeiro</b>${mgr ? '' : ' <small>(só o responsável altera)</small>'}</summary><div class="card">
  <h3 style="margin-top:0">Mensalistas</h3><div class="row">${num('mensal', 'Mensalidade')}${day('venc_day', 'Vencimento (dia)')}</div>
  ${chk('gk_pays', 'Goleiro mensalista paga mensalidade')}${e.gk_pays ? `<div class="row">${num('gk_mensal', 'Mensalidade do goleiro')}</div>` : ''}
  <label>Mensalista inativo paga</label><div class="chips">${[['integral', 'Valor integral'], ['metade', 'Metade']].map(([k, l]) => `<button class="chip ${e.inactive_mode === k ? 'on' : ''}" data-a="n:finset" data-k="inactive_mode" data-v="${k}" ${dis}>${l}</button>`).join('')}</div>
  ${e.inactive_mode === 'metade' ? chk('inactive_avulso', 'Cobrar o jogo avulso quando o inativo jogar') : ''}
  <small>A cobrança do mês é gerada no dia 1º. Se o tipo ou a situação do jogador mudar antes do pagamento, o valor se ajusta sozinho; quem deixa de ser mensalista ou sai do grupo sem ter pago não fica devendo.</small>
  <h3>Jogos</h3><div class="row">${num('avulso', 'Jogo avulso')}${num('aluguel', 'Goleiro de aluguel (saída)')}</div>
  ${chk('avulso_prepay', 'Avulso paga antes do jogo', 'Quando um administrador libera o avulso da lista de espera, a cobrança do jogo é gerada na hora e ele fica "Reservado · aguardando pagamento". A vaga só fica garantida quando o pagamento é confirmado. Sem pagamento confirmado nem "Já paguei" em 1 hora, a vaga é liberada.')}
  <small>${e.avulso_prepay ? 'Pelada com data passada continua sendo cobrada depois do jogo.' : 'Cobrados quando a pelada termina, só de quem estava confirmado e não faltou.'} Se o avulso pagar e faltar, o pagamento fica com o grupo.</small>
  <h3>Campo</h3>${N.g && N.g.campo_status === 'aceito' ? '<p class="mut"><small>O grupo está ligado a um campo do DAZUM: as cobranças vêm do próprio campo (seção Pagamentos ao campo) e este valor fixo não é gerado.</small></p>' : `<div class="row">${num('campo', 'Valor mensal (saída)')}${day('campo_venc', 'Pagar até (dia)')}</div>`}
  <h3>Multas</h3>${chk('late_fee_on', 'Multa por atraso', 'Aplicada uma vez em mensalidades e jogos vencidos.')}
  ${e.late_fee_on ? `<div class="row"><div class="sp"><label>Tipo</label><div class="chips">${[['fixo', 'Valor fixo'], ['pct', 'Porcentagem']].map(([k, l]) => `<button class="chip ${e.late_fee_kind === k ? 'on' : ''}" data-a="n:finset" data-k="late_fee_kind" data-v="${k}" ${dis}>${l}</button>`).join('')}</div></div>${num('late_fee', e.late_fee_kind === 'pct' ? 'Porcentagem (%)' : 'Valor', e.late_fee_kind === 'pct' ? '10' : '0,00')}</div>` : ''}
  ${chk('cancel_fee_on', 'Multa por desistência depois do prazo', 'O tesoureiro pode cancelar a multa se a desistência for justificada.')}
  ${e.cancel_fee_on ? `<div class="row">${num('cancel_fee', 'Valor da multa')}</div>` : ''}
  ${chk('absence_fee_on', 'Multa por falta (só mensalistas)', 'Lançada quando um administrador marca a falta do mensalista na partida; sai se a falta for desmarcada. O tesoureiro pode cancelar se for justificada.')}
  ${e.absence_fee_on ? `<div class="row">${num('absence_fee', 'Valor da multa por falta')}</div>` : ''}
  <h3>PIX do grupo</h3><label for="fc-pix_key">Chave PIX</label><input type="text" id="fc-pix_key" maxlength="120" value="${esc(e.pix_key || '')}" data-nd="fe.pix_key" ${dis}>
  <label for="fc-pix_name">Nome do recebedor</label><input type="text" id="fc-pix_name" maxlength="80" value="${esc(e.pix_name || '')}" data-nd="fe.pix_name" ${dis}>
  ${mgr ? `<button class="${dirty ? 'pri' : ''}" style="width:100%;margin-top:14px" data-a="n:fincfg" ${dirty ? '' : 'disabled'}>${dirty ? 'Salvar configurações' : '✓ Salvo'}</button>` : ''}</div></details>`;
}

const FZ_ACTS = new Set(['fsub', 'fmon', 'fback', 'fpl', 'fall', 'fquick', 'funpay', 'fundo', 'fallpay', 'fcob', 'fnewch', 'fshare']);
async function finAct(a, el) {
  const d = el.dataset;
  const rpc = async (fn, args, msg) => { const r = await N.sb.rpc(fn, args); if (r.error) throw r.error; N.fx = null; N.fcf = null; await loadFin(); if (msg) toast(msg); };
  switch (a) {
    case 'finx': N.fx = N.fx === d.id ? null : d.id; N.fcf = null; return draw();
    case 'fsub': N.fsub = d.v; N.fmon = null; N.fpl = null; N.fx = null; N.fe.lk = null; N.fview = 'todos'; return draw();
    case 'fmon': N.fmon = d.v; N.fpl = null; N.fview = 'todos'; N.fx = null; return draw();
    case 'fpl': N.fplBack = N.fmon; N.fpl = d.id; N.fx = null; N.fe.lk = null; return draw();
    case 'fback': if (N.fpl) { N.fpl = null; N.fmon = N.fplBack || null; } else N.fmon = null; N.fx = null; N.fe.lk = null; return draw();
    case 'fall': N.fall = !N.fall; return draw();
    case 'fquick': { const c = N.fin.ch.find(x => x.id === d.id); if (!c) return; const v = left(c);
      return run(async () => { const r = await N.sb.rpc('register_payment', {p_charge: c.id, p_amount: v}); if (r.error) throw r.error;
        N.flast = {pid: r.data, t: Date.now(), txt: (c.direction === 'out' ? 'Pago: ' : 'Recebido: ') + (c.member_id ? memName(c.member_id) + ' · ' : c.description + ' · ') + brl(v)}; N.fcf = null; await loadFin(); }); }
    case 'funpay': { const c = N.fin.ch.find(x => x.id === d.id), lp = c && fzLastPay(c); if (!lp) return toast('Não achei o pagamento para desfazer');
      if (N.fcf !== c.id) { N.fcf = c.id; toast('Toque de novo para desfazer o pagamento'); return draw(); }
      return run(() => rpc('undo_payment', {p_payment: lp.id}, 'Pagamento desfeito')); }
    case 'fundo': { const x = N.flast; N.flast = null; if (!x || !x.pid) return draw(); return run(() => rpc('undo_payment', {p_payment: x.pid}, 'Desfeito')); }
    case 'fallpay': { const L = fzOpenOf(d.id).filter(c => !fzPend(c)); if (!L.length) return;
      if (N.fcf !== 'all' + d.id) { N.fcf = 'all' + d.id; toast('Toque de novo para dar baixa em ' + L.length + ' cobranças'); return; }
      return run(async () => { for (const c of L) { const r = await N.sb.rpc('register_payment', {p_charge: c.id, p_amount: left(c)}); if (r.error) throw r.error; } N.fcf = null; await loadFin(); toast('Baixa em ' + L.length + ' cobranças'); }); }
    case 'fcob': { const L = fzOpenOf(d.id), c = N.fin.cfg, m = N.mem.find(x => x.id === d.id);
      const t = `Oi, ${m ? m.display_name : ''}! Pendências no ${N.g.name}:\n` + L.map(x => `• ${x.description} · ${brl(left(x))}`).join('\n') + `\nTotal: ${brl(L.reduce((s, x) => s + left(x), 0))}` + (c.pix_key ? `\nPIX: ${c.pix_key}${c.pix_name ? ' (' + c.pix_name + ')' : ''}` : '') + '\nDepois toque em "Já paguei" no app DAZUM. Valeu!';
      return shareText(t); }
    case 'fnewch': N.fe.lk = 'ch'; N.fe.lm = d.id || null; return draw();
    case 'fshare': { const k = d.v, L = N.fin.ch.filter(c => c.kind === 'mensal' && c.member_id && c.status !== 'cancelada' && (c.due_date || '').slice(0, 7) === k).sort((a, b) => memName(a.member_id).localeCompare(memName(b.member_id), 'pt-BR'));
      const t = `💰 ${N.g.name} · Mensalidades de ${fzMon(k)}\n\n` + L.map(c => (c.status === 'paga' ? '✅ ' : '⬜ ') + memName(c.member_id)).join('\n') + `\n\n${L.filter(c => c.status === 'paga').length} de ${L.length} pagas` + (N.fin.cfg.pix_key ? `\nPIX: ${N.fin.cfg.pix_key}` : '');
      return shareText(t); }
    case 'finpaid': return run(() => rpc('inform_payment', {p_charge: d.id}, 'Pagamento informado. Aguarde a confirmação.'));
    case 'finok': return run(() => rpc('confirm_payment', {p_payment: d.id, p_ok: true}, 'Pagamento confirmado'));
    case 'finno': return run(() => rpc('confirm_payment', {p_payment: d.id, p_ok: false}, 'Pagamento recusado. O jogador foi avisado.'));
    case 'finreg': { const v = money(($('#fx-v') || {}).value); if (!(v > 0)) return toast('Digite o valor');
      return run(() => rpc('register_payment', {p_charge: d.id, p_amount: v}, 'Pagamento registrado')); }
    case 'fincan': if (N.fcf !== d.id) { N.fcf = d.id; return draw(); } return run(() => rpc('cancel_charge', {p_charge: d.id, p_note: null}, 'Cobrança cancelada'));
    case 'finundo': if (N.fcf !== d.id) { N.fcf = d.id; return draw(); } return run(() => rpc('undo_payment', {p_payment: d.id}, 'Lançamento desfeito'));
    case 'fincopy': return copyText(N.fin.cfg.pix_key);
    case 'finlk': N.fe.lk = N.fe.lk === d.v ? null : d.v; return draw();
    case 'finadd': { const v = money($('#fl-v').value), ds = ($('#fl-d').value || '').trim(), dt = $('#fl-t').value || null;
      if (!ds) return toast('Digite a descrição'); if (!(v > 0)) return toast('Digite o valor');
      if (N.fe.lk === 'ch') return run(async () => { await rpc('add_charge', {p_member: $('#fl-m').value, p_description: ds, p_amount: v, p_due: dt}, 'Cobrança criada'); N.fe.lk = null; });
      return run(async () => { await rpc('add_entry', {p_group: N.gid, p_direction: N.fe.lk, p_amount: v, p_description: ds, p_date: dt}, 'Lançamento salvo'); N.fe.lk = null; }); }

    case 'finset': N.fe[d.k] = d.v; return draw();
    case 'fincfg': {
      const e = N.fe, up = {}, bad = [];
      ['mensal', 'gk_mensal', 'avulso', 'aluguel', 'campo', 'late_fee', 'cancel_fee', 'absence_fee'].forEach(k => { const v = String(e[k] || '').trim() === '' ? 0 : money(e[k]); if (!(v >= 0)) bad.push(k); up[k] = v; });
      if (bad.length) return toast('Confira os valores digitados');
      if (e.late_fee_kind === 'pct' && up.late_fee > 100) return toast('A porcentagem da multa vai até 100');
      Object.assign(up, {venc_day: Number(e.venc_day) || 10, campo_venc: Number(e.campo_venc) || 5, gk_pays: !!e.gk_pays, inactive_mode: e.inactive_mode || 'metade', inactive_avulso: !!e.inactive_avulso,
        late_fee_on: !!e.late_fee_on, late_fee_kind: e.late_fee_kind || 'fixo', cancel_fee_on: !!e.cancel_fee_on, absence_fee_on: !!e.absence_fee_on, avulso_prepay: !!e.avulso_prepay, pix_key: (e.pix_key || '').trim() || null, pix_name: (e.pix_name || '').trim() || null});
      return run(async () => { const r = await N.sb.from('fin_config').update(up).eq('group_id', N.gid).select('group_id'); if (r.error) throw r.error; if (!r.data || !r.data.length) throw new Error('Só o responsável pelo financeiro pode alterar.');
        N.fx = null; N.fin = null; await loadFin(); setFinCfg(); toast('Configurações salvas'); });
    }
    case 'finena': { const on = !N.g.fin_enabled;
      if (!on && !N.fdcf) { N.fdcf = true; return draw(); } N.fdcf = false;
      return run(async () => { const r = await N.sb.from('groups').update({fin_enabled: on}).eq('id', N.gid); if (r.error) throw r.error; N.fin = null; await loadGroup(); await loadGroups(); toast(on ? 'Financeiro ativado. Configure os valores na aba Financeiro.' : 'Financeiro desativado'); }); }
  }
}


/* ---------------- início (dentro da tela inicial do app) ---------------- */
function homeBlock() {
  if (N.off) return '';
  const lv = N.live ? `<button class="resume" data-a="n:lresume"><span>▶ Partida em andamento${N.live.gname ? ' · ' + esc(N.live.gname) : ''}</span><small>${esc(N.live.na)} ${score(N.live.ev).join(' × ')} ${esc(N.live.nb)}${N.live.start ? '' : ' · não iniciada'}</small></button>` : '';
  if (lv && !N.uid) return lv + homeBlock0();
  return lv + homeBlock0();
}
function homeBlock0() {
  if (!N.uid) return `<div class="card row"><span class="sp"><b>Meus grupos</b><br><small>Entre na sua conta para acessar os grupos.</small></span><button class="pri" data-a="n:tologin">Entrar</button></div>`;
  if (N.dev && N.tbl) return tabletHome();
  if (N.dev) return `<div class="note">📡 Este é um <b>celular do ao vivo</b>: ele só inicia as partidas, marca os lances e encerra.</div><h2>Grupos</h2>` +
    (N.groups.length ? N.groups.map(x => `<button class="card gbtn" data-a="n:open" data-id="${x.group_id}">${crest(x.groups.crest_path, x.groups.name)}<span class="sp"><b>${esc(x.groups.name)}</b><br><small>${esc(x.display_name)}</small></span><span class="mut">›</span></button>`).join('') : '<p class="mut">Este celular não está em nenhum grupo. Peça um código a um administrador.</p>') +
    `<h3>Adicionar outro grupo</h3><div class="row" style="flex-wrap:nowrap"><input type="text" class="sp" inputmode="numeric" maxlength="6" placeholder="Código de 6 números" aria-label="Código" value="${esc(N.f.dcode || '')}" data-nd="dcode"><button class="pri" data-a="n:devpair">Entrar</button></div>${N.msg ? `<div class="note">${esc(N.msg)}</div>` : ''}
    <button class="dng ${N.devcf ? 'on' : ''}" style="width:100%;margin-top:16px" data-a="n:devleave">${N.devcf ? 'Toque de novo para desconectar este celular' : 'Desconectar este celular'}</button>`;
  const me = N.me || {};
  const ask = N.push.st === 'inativo' && !localStorage.getItem('dazum-push-ask') && N.groups.length ? `<div class="card" style="border-left:6px solid var(--a)"><b>🔔 Receba os avisos no celular</b><br><small>Pedidos, aprovação, vaga confirmada e pelada cancelada.</small><div class="row" style="margin-top:8px"><button class="pri sp" data-a="n:pushon">Ativar</button><button class="sp ghost" data-a="n:pushlater">Agora não</button></div></div>` : '';
  return ask + (N.offline ? '<div class="note">📴 Sem conexão com a nuvem agora. Partidas em andamento continuam funcionando e sincronizam quando a internet voltar.</div>' : '') + `<button class="card gbtn" data-a="n:perfil">${avatar(me.photo_path, me.nickname)}<span class="sp"><b>${esc(me.nickname || 'Meu perfil')}</b><br><small>${esc(me.full_name || '')}</small></span><span class="mut">Meu perfil ›</span></button>
  ` + homeGroups(N.groups.filter(x => x.groups.kind !== 'time'), 'Minhas peladas', true) + homeGroups(N.groups.filter(x => x.groups.kind === 'time'), 'Meus times', false) + (N.owner ? createCard() : '') + '' +
    '' +
    (N.camps.length ? '<h2>Meus campos</h2>' + N.camps.map(c => `<button class="card gbtn" data-a="n:copen" data-id="${c.id}">${cLogo(c, 36)}<span class="sp"><b>${esc(c.name)}</b><br><small>Campo${c.city ? ' · ' + esc(c.city) : ''}</small></span>${N.pendC && N.pendC[c.id] ? `<span class="badge" style="background:var(--b);color:#fff;border-color:var(--b);font-weight:800">${N.pendC[c.id]}</span>` : ''}<span class="mut">›</span></button>`).join('') : '') +
    `<button style="width:100%;margin-top:16px" data-a="n:busca">🔎 Buscar campos e horários</button>` + (N.owner ? `<button class="ghost" style="width:100%;margin-top:10px" data-a="n:owner">Painel do dono</button>` : '');
}

/* ---------------- ações ---------------- */
// Confirmação em dois toques: o 1º toque arma (N.xxcf / N.bqrc). Qualquer toque em outro botão,
// fora dos botões, voltar ou 6 s parado desarma, para evitar dois toques acidentais.
const CFK = k => /cf$/.test(k) || k === 'bqrc';
const cfOn = () => Object.keys(N).some(k => CFK(k) && N[k]);
const cfSig = (a, el) => a + '|' + JSON.stringify(Object.assign({}, el.dataset));
let cfT = null;
function cfOff(redraw) {
  let ch = false; for (const k of Object.keys(N)) if (CFK(k) && N[k]) { N[k] = typeof N[k] === 'boolean' ? false : null; ch = true; }
  N.cfS = null; clearTimeout(cfT); cfT = null; if (ch && redraw) draw(); return ch;
}
function cfTimer() {
  clearTimeout(cfT); if (!cfOn()) { N.cfS = null; return; }
  cfT = setTimeout(function tick() { const ae = document.activeElement;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) { cfT = setTimeout(tick, 3000); return; }   // digitando: espera
    cfOff(true); }, 6000);
}
function act(a, el) {
  const sig = cfSig(a, el);
  if (N.cfS && N.cfS !== sig) cfOff(false);   // tocou em outro botão: desiste da confirmação pendente
  const was = cfOn(), r = act0(a, el);
  if (cfOn()) { if (!was || N.cfS !== sig) { N.cfS = sig; cfTimer(); } } else { N.cfS = null; clearTimeout(cfT); }
  return r;
}
document.addEventListener('click', e => {
  if (!N.cfS || e.target.closest('[data-a], .hlp, input, select, textarea, label, .ov')) return;
  cfOff(true);
});
async function act0(a, el) {
  if (TRKA[a]) trk(TRKA[a]);
  if (TIME_ACTS.has(a)) return timeAct(a, el);
  if (LOC_ACTS.has(a)) return locAct(a, el);
  if (BUSCA_ACTS.has(a)) return buscaAct(a, el);
  if (CAMPO_ACTS.has(a)) return campoAct(a, el);
  if (a.startsWith('fin') || FZ_ACTS.has(a)) return finAct(a, el);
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
      const bt = (f.birth || '').trim();
      if (bt && (!/^\d{4}-\d{2}-\d{2}$/.test(bt) || bt < '1900-01-01' || bt > new Date().toISOString().slice(0, 10))) return toast('Data de nascimento inválida');
      const first = N.gate === 'cadastro';
      if (first && !f.terms) return toast('Aceite os Termos de Uso e a Política de Privacidade');
      const up = {full_name: fn, nickname: nk, position: f.position}; if ('wa_teams' in f) up.wa_teams = f.wa_teams !== false;
      if (first) up.terms_accepted_at = new Date().toISOString();
      const r = await N.sb.from('profiles').update(up).eq('id', N.uid).select().single(); if (r.error) throw r.error;
      const c = await N.sb.from('profile_contacts').update({whatsapp: wa || null}).eq('user_id', N.uid); if (c.error) throw c.error;
      if (bt !== (N.birth || '')) { const q = bt ? await N.sb.from('profile_birthdays').upsert({user_id: N.uid, birth_date: bt}) : await N.sb.from('profile_birthdays').delete().eq('user_id', N.uid); if (q.error) throw q.error; N.birth = bt; if (N.gid) await loadBdays(); }
      N.me = r.data; N.wa = wa; f.whatsapp = wa; markSaved('perfil'); toast(first ? 'Cadastro concluído' : 'Perfil salvo');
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
    case 'home': if (N.uid && !N.dev) loadCamps().then(() => { if (!N.v) draw(); }, () => {});
      if (N.tbl && N.gid) { try { N.sb.rpc('tablet_lock', {p_group: N.gid}).then(() => {}, () => {}); } catch (e) {} } unsubscribe(); N.v = null; N.g = null; N.ed = null; N.pid = null; N.pform = null; N.pa = null; N.warn = false; localStorage.removeItem('dazum-convite'); V.v = 'home'; return run(loadGroups);
    case 'perfil': pushCheck().then(draw); N.v = 'perfil'; N.f = {full_name: N.me.full_name, nickname: N.me.nickname, position: N.me.position, whatsapp: N.wa || '', birth: N.birth || '', wa_teams: N.me.wa_teams !== false}; markSaved('perfil'); return draw();
    case 'join': return run(async () => {
      const r = await N.sb.rpc('join_group', {p_code: N.invCode}); if (r.error) throw r.error;
      localStorage.removeItem('dazum-convite'); await loadGroups(); toast('Pedido enviado. Aguarde a aprovação.');
    });
    case 'gcreate': { const n = ($('#ng-n').value || '').trim(); if (n.length < 2) return toast('Digite o nome do grupo');
      return run(async () => { const r = await N.sb.rpc('create_group', {p_name: n, p_field_type: 'Society'}); if (r.error) throw r.error;
        await loadGroups(); N.gid = r.data; N.v = 'grupo'; N.tab = 'cfg'; await loadGroup(); setCfg(); toast('Grupo criado'); }); }
    case 'open': N.ro = false; N.hy = ''; N.hm = ''; N.gid = d.id; N.v = 'grupo'; N.tab = 'pel'; N.g = null; N.fin = null; N.fx = null; N.fcf = null; N.fe = {}; N.fdcf = false; N.dk = {}; N.fmes = undefined; N.fsub = 'res'; N.fmon = null; N.fpl = null; N.flast = null; N.fall = false; N.pmf = ''; N.pam = false; N.plim = 5; N.ed = null; N.pid = null; N.pform = null; N.pa = null; N.mid = null; N.sel = null; N.nt = null; N.parts = []; N.evs = {}; draw(); return run(async () => { await loadGroup(); setCfg(); subscribe(); });
    case 'menu': N.menu = true; N.avs = false; return draw();
    case 'menux': N.menu = false; return draw();
    case 'avisos': N.avs = true; N.menu = false; N.ntcf = false; draw(); return loadNtf();
    case 'ntgo': { const x = (N.ntf || []).find(y => y.id === d.id); if (!x) return; N.avs = false;
      if (!x.read_at) { x.read_at = new Date().toISOString(); N.sb.from('notifications').update({read_at: x.read_at}).eq('id', x.id).then(() => {}, () => {}); }
      const tab = NTF_TAB[x.kind] || 'pel';
      if (x.group_id && x.group_id !== N.gid && N.groups.some(g => g.group_id === x.group_id && g.status === 'ativo')) { await act('open', {dataset: {id: x.group_id}}); }
      return act('tab', {dataset: {v: tab}}); }
    case 'ntdel': { const id = d.id; N.ntf = (N.ntf || []).filter(y => y.id !== id); draw(); const r = await N.sb.from('notifications').delete().eq('id', id); if (r.error) { toast('Não foi possível excluir agora'); loadNtf(); } return; }
    case 'ntall': { const now = new Date().toISOString(), ids = (N.ntf || []).filter(y => !y.read_at).map(y => y.id); (N.ntf || []).forEach(y => { if (!y.read_at) y.read_at = now; }); draw();
      if (ids.length) { const r = await N.sb.from('notifications').update({read_at: now}).in('id', ids); if (r.error) { toast('Não foi possível marcar agora'); loadNtf(); } } return; }
    case 'ntclr': { if (!N.ntcf) { N.ntcf = true; return draw(); } N.ntcf = false; const ids = (N.ntf || []).filter(y => y.read_at).map(y => y.id); N.ntf = (N.ntf || []).filter(y => !y.read_at); draw();
      if (ids.length) { const r = await N.sb.from('notifications').delete().in('id', ids); if (r.error) { toast('Não foi possível excluir agora'); loadNtf(); } } return; }
    case 'avx': N.avs = false; return draw();
    case 'avgo': N.avs = false; return act('tab', {dataset: {v: d.v}});
    case 'navgo': trk('tab_' + d.v); N.menu = false; return act('tab', {dataset: {v: d.v}});
    case 'tab': trk('tab_' + d.v); N.menu = false; N.avs = false; if (N.ro) { N.ro = false; const c0 = curPelId(); if (c0 && c0 !== N.pid) { N.pid = c0; run(loadPres); } loadAw().then(draw); } if (d.v === 'fin' && N.tab !== 'fin') { N.fsub = 'res'; N.fmon = null; N.fpl = null; N.fe.lk = null; } N.tab = d.v; N.ed = null; N.pa = null; N.fx = null; N.fcf = null; N.pecf = false; if (d.v === 'sor') { const op2 = openPel(); if (op2) N.pid = op2.id; } if (d.v === 'cfg') setCfg(); if (d.v === 'fin') { draw(); return run(async () => { await loadFin(); setFinCfg(); }); } if (d.v === 'bbq') { N.bqed = false; N.bqcf = null; N.bqrc = null; draw(); return run(async () => { await loadBbq(); bqInit(); }); } return draw();
    case 'pyes': return run(async () => {
      const r = await N.sb.rpc('set_presence', {p_pelada: N.pid, p_going: true}); if (r.error) throw r.error;
      await loadPres(); const p0 = N.pel.find(x => x.id === N.pid), me0 = N.mem.find(m => m.user_id === N.uid), mb = me0 && me0.mensalista ? mensBefore(me0.id, p0) : null;
      const lj0 = p0 && Date.now() > new Date(p0.closes_at).getTime() && !isAdm();
      toast((r.data === 'confirmado' ? 'Presença confirmada' : lj0 ? 'Você entrou na lista de espera. Os administradores foram avisados e podem liberar a sua vaga' : 'Você entrou na lista de espera') + (mb && mb.due_date >= today() ? `. Atenção: sua mensalidade vence em ${dm(mb.due_date)}, antes da pelada.` : ''));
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
      if (d.v === 'confirmado') { const x = N.pres.find(y => y.member_id === d.id); if (x && x.status === 'confirmado') toast(x.hold_until ? 'Vaga reservada: aguardando pagamento até ' + hhmm(x.hold_until) : 'Vaga liberada: ' + memName(d.id) + ' está dentro'); }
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
      N.pf = {sd: today.d, st: gt, od: today.d, ot: today.t, cd: today.d, ct: gt, ll: g.line_limit, gl: g.gk_limit, ln: g.field_name || '', lu: g.field_url || '', lo: g.field_obs || ''}; N.pform = 'new'; N.pdcf = false; return draw(); }
    case 'pformedit': { const p = N.pel.find(x => x.id === N.pid), a = spParts(p.starts_at), o = spParts(p.opens_at), c = spParts(p.closes_at);
      N.pf = {sd: a.d, st: a.t, od: o.d, ot: o.t, cd: c.d, ct: c.t, ll: p.line_limit, gl: p.gk_limit, cr: p.cancel_reason || '', ln: (p.field_name || p.field_url || p.field_obs ? p.field_name : N.g.field_name) || '', lu: (p.field_name || p.field_url || p.field_obs ? p.field_url : N.g.field_url) || '', lo: (p.field_name || p.field_url || p.field_obs ? p.field_obs : N.g.field_obs) || ''}; N.pform = 'edit'; N.pdcf = false; N.pccf = false; return draw(); }
    case 'pformx': N.pform = null; N.pdcf = false; N.pccf = false; return draw();
    case 'pend': { if (!N.pecf) { N.pecf = true; return draw(); } N.pecf = false;
      if (N.live && N.live.pid === N.pid) return toast('Há uma partida desta pelada aberta neste aparelho. Encerre-a antes.');
      return run(async () => { const r = await N.sb.from('peladas').update({status: 'encerrada'}).eq('id', N.pid); if (r.error) throw r.error; await loadPeladas(); toast('Pelada encerrada'); }); }
    case 'preopen': return run(async () => { const r = await N.sb.from('peladas').update({status: 'ativa'}).eq('id', N.pid); if (r.error) throw r.error; N.pform = null; await loadPeladas(); toast('Pelada reaberta'); });
    case 'psave': { const f2 = N.pf;
      if (!f2.sd || !f2.st || !f2.od || !f2.ot || !f2.cd || !f2.ct) return toast('Preencha todas as datas e horários');
      const row = {starts_at: toTs(f2.sd, f2.st), opens_at: toTs(f2.od, f2.ot), closes_at: toTs(f2.cd, f2.ct), line_limit: intOrNull(f2.ll, 1), gk_limit: intOrNull(f2.gl, 0)};
      { const g0 = N.g, ln = (f2.ln || '').trim(), lu = (f2.lu || '').trim(), lo = (f2.lo || '').trim();
        if (lu && !safeUrl(lu)) return toast('O link do local precisa começar com https:// (copie em Compartilhar no Google Maps)');
        const same = ln === (g0.field_name || '') && lu === (g0.field_url || '') && lo === (g0.field_obs || '');
        Object.assign(row, same ? {field_name: null, field_url: null, field_obs: null} : {field_name: ln || null, field_url: lu || null, field_obs: lo || null}); }
      if (row.opens_at > row.closes_at) return toast('A abertura precisa ser antes do prazo');
      return run(async () => {
        let r;
        if (N.pform === 'edit') r = await N.sb.from('peladas').update(row).eq('id', N.pid);
        else { r = await N.sb.from('peladas').insert(Object.assign({group_id: N.gid, created_by: N.uid}, row)).select().single(); if (!r.error) N.pid = r.data.id; }
        if (r.error) throw r.error.code === '23505' ? new Error('Já existe uma pelada neste mesmo dia e horário.') : /em andamento/.test(r.error.message || '') ? new Error('Já existe uma pelada em andamento. Encerre-a antes de criar outra.') : r.error;
        N.pform = null; await loadPeladas(); toast('Pelada salva');
      }); }
    case 'pdele': if (!N.pdcf) { N.pdcf = true; return draw(); } N.pdcf = false; return run(async () => {
      const r = await N.sb.rpc('pelada_delete', {p_pelada: d.id}); if (r.error) throw r.error;
      N.pid = null; N.ro = false; await loadPeladas(); await loadAw(); toast('Pelada excluída');
    });
    case 'pdel': if (!N.pdcf) { N.pdcf = true; return draw(); } N.pdcf = false; return run(async () => {
      const r = await N.sb.from('peladas').delete().eq('id', N.pid); if (r.error) throw r.error;
      N.pform = null; N.pid = null; await loadPeladas(); toast('Pelada excluída');
    });
    case 'tsel': case 'tmove': { const p = N.pel.find(x => x.id === N.pid), T = p.teams.map(t => t.slice());
      if (a === 'tsel') { if (!N.sel) { N.sel = d.id; return draw(); } if (N.sel === d.id) { N.sel = null; return draw(); }
        // 1.25.0: quem entrou na lista depois do sorteio assume o lugar (time e número) de quem saiu
        { const fx = fixedGk(p) || [], isNew = id => !T.some(t => t.includes(id)) && !fx.includes(id);
          if (isNew(N.sel) || isNew(d.id)) { const s1 = N.sel, nw = isNew(s1) ? s1 : d.id, old = nw === s1 ? d.id : s1;
            if (isNew(old)) { N.sel = d.id; return draw(); }
            N.sel = null; let F;
            if (fx.includes(old)) F = fx.map(x => x === old ? nw : x); else T.forEach(t => { const j = t.indexOf(old); if (j > -1) t[j] = nw; });
            const O = p.ordem ? p.ordem.map(o => o ? o.map(x => x === old ? nw : x) : o) : null;
            return run(async () => { await saveTeams(p, T, p.colors, O, F); toast(nameOf(nw) + ' entrou no lugar de ' + nameOf(old)); }); }
          const gone = teamDiff(p).out; if (gone.includes(N.sel) || gone.includes(d.id)) { N.sel = null; draw(); return toast('Quem saiu da lista só pode ser tirado do time ou trocado por quem entrou na lista.'); } } 
        const f = id => { for (let i = 0; i < T.length; i++) { const j = T[i].indexOf(id); if (j > -1) return [i, j]; } }, [a1, b1] = f(N.sel), [a2, b2] = f(d.id);
        if (a1 === a2) {   // 1.25.0: mesmo time troca a ordem dos dois (com ordem de trocas) ou quem começa (sem ordem)
          const L = teamLayout(p, a1), on = id => !L.bench.includes(id), s1 = N.sel; N.sel = null;
          if (L.gk.includes(s1) || L.gk.includes(d.id)) { draw(); return toast('O goleiro não entra na ordem de trocas. Para trocar o goleiro de time, toque num goleiro do outro time.'); }
          if (opts().ordem && p.ordem && p.ordem[a1]) {
            const ord = [...L.field, ...L.bench], i1 = ord.indexOf(s1), i2 = ord.indexOf(d.id); ord[i1] = d.id; ord[i2] = s1;
            const O = p.ordem.map((x, k) => k === a1 ? ord : x);
            return run(async () => { await saveTeams(p, T, p.colors, O); toast('Ordem trocada: ' + nameOf(d.id) + ' agora é o nº ' + (i1 + 1) + ' e ' + nameOf(s1) + ' o nº ' + (i2 + 1)); });
          }
          T[a1][b1] = d.id; T[a1][b2] = s1;
          return run(async () => { await saveTeams(p, T, p.colors, p.ordem || null); toast(on(s1) !== on(d.id) ? 'Titular trocado' : 'Posições trocadas'); });
        }
        T[a1][b1] = d.id; T[a2][b2] = N.sel;
        // 1.25.0: troca entre times mantém a ordem de trocas: cada um fica com o número de quem saiu
        if (opts().ordem && p.ordem) { const s1 = N.sel, sw = x => x === s1 ? d.id : x === d.id ? s1 : x; N.sel = null;
          return run(() => saveTeams(p, T, p.colors, p.ordem.map(o => o ? o.map(sw) : o))); }
      }
      else { if (teamDiff(p).out.includes(N.sel)) { N.sel = null; draw(); return toast('Quem saiu da lista só pode ser tirado do time ou trocado por quem entrou na lista.'); }
        const id = N.sel, fromT = T.findIndex(t => t.includes(id)), to = Number(d.t); T.forEach(t => { const j = t.indexOf(id); if (j > -1) t.splice(j, 1); }); T[to].push(id);
        const o = opts(), lim = o.linha || 6, lnN = t => t.filter(x => posOf(x) !== 'GK').length; N.sel = null;
        if (o.ordem) { const pl = plMap(T), P0 = p.ordem || [];
          const O = T.map((t, k) => { if (lnN(t) <= lim) return null;
            if (k === to) return P0[k] ? (posOf(id) === 'GK' ? P0[k] : [...P0[k], id]) : ordenar(t, pl, o.linha);
            if (k === fromT) return P0[k] ? P0[k].filter(x => x !== id) : ordenar(t, pl, o.linha);
            return P0[k] || ordenar(t, pl, o.linha); });
          return run(async () => { await saveTeams(p, T, p.colors, O); toast(nameOf(id) + ' foi para o Time ' + ((p.colors || [])[to] || COLORS[to]).n); }); }
        return run(() => saveTeams(p, T, p.colors, null)); }
      N.sel = null; const o = opts(), pl = plMap(T);
      return run(() => saveTeams(p, T, p.colors, o.ordem ? T.map(t => ordenar(t, pl, o.linha)) : null)); }
    case 'trm': { const p = N.pel.find(x => x.id === N.pid), T = p.teams.map(t => t.slice()), o = opts(), i = T.findIndex(t => t.includes(d.id));
      if (i < 0) return toast('Este jogador não está em nenhum time.');
      T[i] = T[i].filter(x => x !== d.id); const ln = T[i].filter(x => posOf(x) !== 'GK').length;
      const O = p.ordem ? p.ordem.map((x, k) => k !== i ? x : (x && ln > (o.linha || 6) ? x.filter(y => y !== d.id) : null)) : null; N.sel = null;
      return run(async () => { await saveTeams(p, T, p.colors, O); toast(nameOf(d.id) + ' saiu do Time ' + ((p.colors || [])[i] || COLORS[i]).n); }); }
    case 'tcor': { const p = N.pel.find(x => x.id === N.pid), C = p.colors.map(c => Object.assign({}, c)), t = Number(d.t), nc = COLORS[Number(d.k)], u = C.findIndex((c, i) => i !== t && c.c === nc.c);
      if (u > -1) C[u] = C[t]; C[t] = {n: nc.n, c: nc.c}; return run(() => saveTeams(p, p.teams, C, p.ordem)); }
    case 'tdraw': { const p = N.pel.find(x => x.id === N.pid), G = gkRule(p); if (G.msg) return toast(G.msg);
      const nt0 = N.nt || (p.teams ? p.teams.length : 2), nt = G.teams.includes(nt0) ? nt0 : G.teams[0], pl = confPlayers(p), arr = Object.values(pl);
      if (arr.length < nt * 2) return toast('Confirme pelo menos ' + nt * 2 + ' jogadores');
      const fix = nt === 3 && G.g === 2 ? arr.filter(x => x.pos === 'GK').map(x => x.id) : null, arr2 = fix ? arr.filter(x => x.pos !== 'GK') : arr;
      const o = opts(), T = sortear(arr2, nt, o.hist), C = (p.colors && p.colors.length >= nt ? p.colors : defColors()).slice(0, nt).map(c => ({n: c.n, c: c.c}));
      const was = p.teams_published;
      N.sel = null; return run(async () => { await saveTeams(p, T, C, o.ordem ? T.map(t => ordenar(t, pl, o.linha)) : null, fix);
        if (was) { const r = await N.sb.from('peladas').update({teams_published: false}).eq('id', p.id); if (r.error) throw r.error; p.teams_published = false; }
        toast((fix ? 'Times sorteados, com os 2 goleiros fixos' : 'Times sorteados') + (was ? '. Publique de novo quando estiverem prontos.' : '')); }); }
    case 'treord': { const p = N.pel.find(x => x.id === N.pid), o = opts(), pl = plMap(p.teams); return run(async () => { await saveTeams(p, p.teams, p.colors, p.teams.map(t => ordenar(t, pl, o.linha))); toast('Trocas reordenadas'); }); }
    case 'tshare': return shareTeams(N.pel.find(x => x.id === N.pid));
    case 'tdown': return downTeams(N.pel.find(x => x.id === N.pid));
    case 'tpub': { const p = N.pel.find(x => x.id === N.pid); return run(async () => { const r = await N.sb.from('peladas').update({teams_published: true}).eq('id', p.id); if (r.error) throw r.error; p.teams_published = true; toast('Times publicados. Quem está confirmado foi avisado.'); }); }
    case 'tcopy': return copyText(teamList(N.pel.find(x => x.id === N.pid)));
    case 'lstart': { const p = N.pel.find(x => x.id === N.pid); return startLive(p, Number(d.i), Number(d.j)); }
    case 'rdstart': return startRod(N.pel.find(x => x.id === N.pid));
    case 'rdtie': rodCfg().tie = d.v; return draw();
    case 'rdfirst': rodCfg().first = d.v; return draw();
    case 'rdraw': case 'rback': case 'rnext': case 'rstop': return rodAct(a, d);
    case 'lresume': return goLive();
    case 'astop': N.afix = null; return alarmOff();
    case 'afo': { const x = (N.alarm && Array.isArray(N.alarm.msg) ? N.alarm.msg : []).find(m => m.side === d.v); if (!x) return;
      clearInterval(N.alarmT); N.alarmT = null; try { navigator.vibrate && navigator.vibrate(0); } catch (e) {}
      N.afix = {side: d.v, planned: x.ids.length === 1 ? x.ids[0] : null}; return draw(); }
    case 'afp': N.afix = Object.assign({}, N.afix, {planned: d.id}); return draw();
    case 'afx': N.afix = null; return draw();
    case 'afr': { const L = N.live, F = N.afix; if (!L || !F || !F.planned || !N.alarm) return;
      const k = Math.round(N.alarm.min / L.alarm);
      L.subs = (L.subs || []).concat([{fix: true, ak: k, planned: F.planned, out: d.id, at: Date.now()}]);
      const x = N.alarm.msg.find(m => m.side === F.side); if (x) { x.ids = x.ids.map(id => id === F.planned ? d.id : id); x.out = x.ids.map(id => L.info.nm[id] || nameOf(id)); }
      N.afix = null; saveLive(); toast('Corrigido: saiu ' + (L.info.nm[d.id] || nameOf(d.id)) + '; ' + (L.info.nm[F.planned] || nameOf(F.planned)) + ' continua em campo'); return draw(); }
    case 'pushon': return pushOn();
    case 'pushoff': return pushOff();
    case 'pushlater': localStorage.setItem('dazum-push-ask', 'depois'); return draw();
    case 'lgo': case 'lgoal': case 'lstep': case 'lcancel': case 'lpick': case 'ldef': case 'lopp': case 'tsw': case 'tswo': case 'tswi': case 'tswok': case 'tswx': case 'lundo': case 'lend': case 'lexit': case 'ltp': case 'ltend': case 'ltnew': case 'ltrs': case 'ltzero': return liveAct(a, d);
    case 'hist': return run(async () => { if (!(await pelRow(d.id))) throw new Error('Não foi possível abrir esta pelada.'); N.ro = true; N.pid = d.id; await loadAwFor(d.id); N.pa = null; N.pform = null; window.scrollTo(0, 0); await loadPres(); });
    case 'histx': N.ro = false; N.pid = curPelId(); N.pa = null; window.scrollTo(0, 0); return run(async () => { await loadPres(); await loadAw(); });
    case 'card': { const mk = d.m || ''; if (!canCard(d.id, mk)) return toast('Com o ranking fechado, cada um vê só a própria carta'); cardClose(); const id = d.id; N.card = {id, mk, url: null, blob: null}; draw();
      (mk ? loadCardM(mk) : loadCardY(cardYear())).then(() => drawCard(id, mk)).then(b => { if (!N.card || N.card.id !== id) return; N.card.blob = b; N.card.url = URL.createObjectURL(b); draw(); }).catch(() => { cardClose(); toast('Não foi possível gerar a carta'); draw(); }); return; }
    case 'bbqena': { const on = !N.g.bbq_on; if (!on && !N.bbqcf) { N.bbqcf = true; return draw(); } N.bbqcf = false;
      return run(async () => { const r = await N.sb.from('groups').update({bbq_on: on}).eq('id', N.gid); if (r.error) throw r.error; N.g.bbq_on = on; toast(on ? 'Lista de churrasco ativada: veja a aba Churrasco' : 'Lista de churrasco desativada'); }); }
    case 'bqopen': { const f = N.f, v = bqNum(f.bq_v); if (v == null) return toast('Valor por pessoa: use só números (ex.: 30 ou 27,50)');
      return run(async () => { const r = await N.sb.rpc('bbq_open', {p_group: N.gid, p_title: f.bq_t, p_event_at: f.bq_d ? toTs(f.bq_d, f.bq_h || '12:00') : null, p_price: v, p_pix: f.bq_p, p_note: f.bq_n, p_pix_name: f.bq_f || ''}); if (r.error) throw r.error; N.bqnew = false; await loadBbq(); toast('🍖 Lista aberta. Todos do grupo foram avisados.'); }); }
    case 'bqnew': N.bqnew = true; return draw();
    case 'bqdue': { const e = N.bbq.ent.find(x => x.id === d.id), l = N.bbq.lists.find(x => x.id === e.list_id); N.bqv = {id: d.id, mode: 'due'}; N.f.bq_val = String(bqDue(e, l)).replace('.', ','); return draw(); }
    case 'bqvx': N.bqv = null; return draw();
    case 'bqvdel': { const V = N.bqv; if (!V) return; return run(async () => { const r = await N.sb.rpc('bbq_due', {p_entry: V.id, p_due: null}); if (r.error) throw r.error; N.bqv = null; await loadBbq(); toast('Voltou ao preço da lista'); }); }
    case 'bqvok': { const V = N.bqv; if (!V) return; const v = Number(String(N.f.bq_val || '').replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
      if (!(v > 0)) return toast('Digite um valor válido');
      return run(async () => { const r = V.mode === 'due' ? await N.sb.rpc('bbq_due', {p_entry: V.id, p_due: v}) : await N.sb.rpc('bbq_pay', {p_entry: V.id, p_status: V.mode, p_amount: v}); if (r.error) throw r.error;
        N.bqv = null; await loadBbq(); toast(V.mode === 'due' ? 'Valor combinado salvo' : V.mode === 'informado' ? 'Pagamento informado ao organizador' : '✔ Pagamento confirmado'); }); }
    case 'bqnewx': N.bqnew = false; return draw();
    case 'bqreat': { if (N.bbq && N.bbq.lists.some(x => x.status === 'aberta')) return toast('Já existe uma lista aberta. Encerre ou cancele a atual antes de reativar outra.');
      return run(async () => { const r = await N.sb.rpc('bbq_reopen', {p_list: d.id}); if (r.error) throw r.error; await loadBbq(); window.scrollTo(0, 0); toast('Lista reativada'); }); }
    case 'bqdel': { const pg = N.bbq ? N.bbq.ent.filter(e => e.list_id === d.id && e.paid === 'pago').length : 0;
      if (pg) { N.bqdcf = null; draw(); return toast(`Esta lista tem ${pg} pagamento${pg > 1 ? 's' : ''} confirmado${pg > 1 ? 's' : ''}. Reative a lista e desfaça os pagamentos confirmados antes de excluir.`); } }
      if (N.bqdcf !== d.id) { N.bqdcf = d.id; return draw(); } N.bqdcf = null;
      return run(async () => { const r = await N.sb.rpc('bbq_delete', {p_list: d.id}); if (r.error) throw r.error; await loadBbq(); toast('Lista excluída'); });
    case 'bqjoin': { const l = N.bbq && N.bbq.lists.find(x => x.status === 'aberta'); if (!l) return; if (d.v === '0' && N.bqrc !== 'me') { N.bqrc = 'me'; return draw(); } N.bqrc = null;
      return run(async () => { const r = await N.sb.rpc('bbq_join', {p_list: l.id, p_going: d.v === '1'}); if (r.error) throw r.error; await loadBbq(); toast(d.v === '1' ? '🍖 Você está na lista' : 'Você saiu da lista'); }); }
    case 'bqadd': { const l = N.bbq && N.bbq.lists.find(x => x.status === 'aberta'); if (!l) return; const f = N.f, mem = d.v === 'm' ? f.bq_am : null, nm = d.v === 'g' ? String(f.bq_an || '').trim() : null;
      if (d.v === 'm' && !mem) return toast('Escolha quem adicionar'); if (d.v === 'g' && !nm) return toast('Escreva o nome do convidado');
      return run(async () => { const r = await N.sb.rpc('bbq_add', {p_list: l.id, p_member: mem, p_name: nm}); if (r.error) throw r.error; f.bq_am = ''; f.bq_an = ''; N.bqadd = true; await loadBbq(); toast('Adicionado à lista'); }); }
    case 'bqrm': { if (N.bqrc !== d.id) { N.bqrc = d.id; return draw(); } N.bqrc = null; return run(async () => { const r = await N.sb.rpc('bbq_remove', {p_entry: d.id}); if (r.error) throw r.error; await loadBbq(); toast('Tirado da lista'); }); }
    case 'bqpay': if (d.v !== 'pendente') { const e = N.bbq.ent.find(x => x.id === d.id), l = N.bbq.lists.find(x => x.id === e.list_id);
        N.bqv = {id: d.id, mode: d.v}; N.f.bq_val = String(d.v === 'pago' && e.paid === 'informado' ? bqPaid(e, l) : bqDue(e, l)).replace('.', ','); return draw(); }
      return run(async () => { const r = await N.sb.rpc('bbq_pay', {p_entry: d.id, p_status: d.v}); if (r.error) throw r.error; await loadBbq(); toast(d.v === 'informado' ? 'Pagamento informado ao organizador' : d.v === 'pago' ? '✔ Pagamento confirmado' : 'Marcado como não pago'); });
    case 'bqpix': { const l = N.bbq && N.bbq.lists.find(x => x.status === 'aberta'); if (!l || !l.pix_key) return; if (navigator.clipboard) return navigator.clipboard.writeText(l.pix_key).then(() => toast('Chave PIX copiada'), () => copyText(l.pix_key)); return copyText(l.pix_key); }
    case 'bqshare': { const l = N.bbq && N.bbq.lists.find(x => x.status === 'aberta'); if (l) shareText(bbqText(l)); return; }
    case 'bqref': return run(loadBbq);
    case 'bqedit': { const l = N.bbq && N.bbq.lists.find(x => x.status === 'aberta'); if (!l) return; const f = N.f, a2 = l.event_at ? spParts(l.event_at) : {d: '', t: ''};
      Object.assign(f, {bqe_t: l.title, bqe_d: a2.d, bqe_h: a2.t, bqe_v: String(l.price).replace('.', ','), bqe_p: l.pix_key || '', bqe_f: l.pix_name || '', bqe_n: l.note || ''}); N.bqo = (l.organizers || []).slice(); N.bqed = true; return draw(); }
    case 'bqedx': N.bqed = false; return draw();
    case 'bqorg': { const i = N.bqo.indexOf(d.id); if (i >= 0) { if (N.bqo.length === 1) return toast('A lista precisa de pelo menos um organizador'); N.bqo.splice(i, 1); } else N.bqo.push(d.id); return draw(); }
    case 'bqsave': { const l = N.bbq && N.bbq.lists.find(x => x.status === 'aberta'); if (!l) return; const f = N.f, v = bqNum(f.bqe_v); if (v == null) return toast('Valor por pessoa: use só números (ex.: 30 ou 27,50)');
      return run(async () => { const r = await N.sb.rpc('bbq_update', {p_list: l.id, p_title: f.bqe_t, p_event_at: f.bqe_d ? toTs(f.bqe_d, f.bqe_h || '12:00') : null, p_price: v, p_pix: f.bqe_p, p_note: f.bqe_n, p_organizers: N.bqo, p_pix_name: f.bqe_f || ''}); if (r.error) throw r.error; N.bqed = false; await loadBbq(); toast('Lista atualizada'); }); }
    case 'bqclose': { const l = N.bbq && N.bbq.lists.find(x => x.status === 'aberta'); if (!l) return;
      { const E = N.bbq.ent.filter(e => e.list_id === l.id), ab = E.filter(e => e.paid !== 'pago').length, pg = E.filter(e => e.paid === 'pago').length;   // 2.6.0
        if (d.v !== 'cancel' && ab) { N.bqcf = null; draw(); return toast(`Ainda há ${ab} pessoa${ab > 1 ? 's' : ''} com pagamento em aberto. Confirme os pagamentos ou tire da lista antes de encerrar.`); }
        if (d.v === 'cancel' && pg) { N.bqcf = null; draw(); return toast(`Esta lista tem ${pg} pagamento${pg > 1 ? 's' : ''} confirmado${pg > 1 ? 's' : ''}. Desfaça os pagamentos confirmados antes de cancelar.`); } }
      if (N.bqcf !== d.v) { N.bqcf = d.v; return draw(); } N.bqcf = null;
      return run(async () => { const r = await N.sb.rpc('bbq_close', {p_list: l.id, p_cancel: d.v === 'cancel'}); if (r.error) throw r.error; N.f.bq_g = null; await loadBbq(); bqInit(); toast(d.v === 'cancel' ? 'Lista cancelada' : '🏁 Lista encerrada'); }); }
    case 'wim': wimClose(); N.wim = {pid: d.id, fmt: 'feed', photo: null}; wimGen(); return;
    case 'wimf': if (N.wim) { N.wim.fmt = d.v === 'story' ? 'story' : 'feed'; draw(); } return;
    case 'wimcrop': { const S = N.wim; if (!S || !S.photo) return; const fm = S.fmt, fr = WINFR[fm] || [1032, 700];
      return cropRect(S.photo, fr[0] / fr[1], (S.crop || {})[fm], c => { if (N.wim !== S) return; S.crop = Object.assign({}, S.crop, {[fm]: c}); wimGen(); }); }
    case 'wimrm': if (N.wim) { N.wim.crop = null; if (N.wim.purl) URL.revokeObjectURL(N.wim.purl); N.wim.photo = null; N.wim.purl = null; wimGen(); } return;
    case 'wimx': wimClose(); return draw();
    case 'wimsh': case 'wimdl': { const S = N.wim, im = S && S[S.fmt]; if (!im) return; const p = N.parts.find(x => x.id === S.pid);
      const file = new File([im.blob], 'vencedor-' + (p ? spParts(new Date(p.started_at || p.created_at).getTime()).d : 'partida') + '-' + S.fmt + '.png', {type: 'image/png'});
      if (a === 'wimsh' && navigator.canShare && navigator.canShare({files: [file]})) { navigator.share({files: [file], text: N.g.name}).catch(() => {}); return; }
      const l = document.createElement('a'); l.href = im.url; l.download = file.name; document.body.appendChild(l); l.click(); l.remove(); return toast('Imagem baixada'); }
    case 'cardx': cardClose(); return draw();
    case 'rko': { const L = N.rko[d.k], i = L.indexOf(d.c);
      if (d.v === 'add') { if (i < 0) L.push(d.c); } else if (i >= 0) { if (d.v === 'rm') L.splice(i, 1); else { const j = d.v === 'up' ? i - 1 : i + 1; if (j >= 0 && j < L.length) [L[i], L[j]] = [L[j], L[i]]; } }
      return draw(); }
    case 'remsave': { const f = N.f, rm = {rate: +f.rr_rate || 0, list: +f.rr_list || 0, mens: +f.rr_mens || 0, bbq: +f.rr_bbq || 0, bbqd: f.rr_bbqd === '0' ? 0 : 1};
      return run(async () => { const r = await N.sb.from('groups').update({reminders: rm}).eq('id', N.gid); if (r.error) throw r.error; N.g.reminders = rm; markSaved('lemb'); toast('Lembretes salvos'); }); }
    case 'awsave': { const aw = {}; AW_K.forEach(([k]) => aw[k] = !!N.f['aw_' + k]);
      return run(async () => { const r = await N.sb.from('groups').update({awards: aw}).eq('id', N.gid); if (r.error) throw r.error; N.g.awards = aw; markSaved('dest'); await loadAw(); toast('Destaques salvos'); }); }
    case 'rkodef': N.rko = {ln: RK_DEF.ln.slice(), gk: RK_DEF.gk.slice()}; return draw();
    case 'rkosave': { const ro = JSON.parse(JSON.stringify(N.rko)); return run(async () => { const r = await N.sb.from('groups').update({rank_order: ro}).eq('id', N.gid); if (r.error) throw r.error; N.g.rank_order = ro; toast('Critérios de desempate salvos'); }); }
    case 'rel': { if (!N.rlcf) { N.rlcf = true; return draw(); } N.rlcf = false; const mk = d.m; return run(async () => { const r = await N.sb.rpc('rank_release', {p_group: N.gid, p_month: mk}); if (r.error) throw r.error;
      N.g.rank_month = mk; N.g.rank_released_at = new Date().toISOString(); N.rel = true; toast('📣 Ranking de ' + MESC(mk).toLowerCase() + ' divulgado'); }); }
    case 'relx': if (!N.rxcf) { N.rxcf = true; return draw(); } N.rxcf = false; return run(async () => { const r = await N.sb.rpc('rank_unrelease', {p_group: N.gid}); if (r.error) throw r.error; N.rel = false; N.g.rank_released_at = null; toast('Divulgação encerrada'); });
    case 'rsh': rshClose(); N.rsh = {key: d.m, tab: d.v || 'pts', imgs: {}}; rshGen(); return;
    case 'rsht': if (N.rsh) { N.rsh.tab = d.v; rshGen(); } return;
    case 'rshx': rshClose(); return draw();
    case 'rshsh': case 'rshdl': { const S = N.rsh; if (!S) return; const list = (S.tab === 'todos' ? rshTabs(S.key) : [S.tab]).filter(t => S.imgs[t]); if (!list.length) return;
      const files = list.map(t => new File([S.imgs[t].blob], 'ranking-' + S.key + '-' + t + '.png', {type: 'image/png'}));
      if (a === 'rshsh' && navigator.canShare && navigator.canShare({files})) { navigator.share({files, text: 'Ranking de ' + perLab(S.key).toLowerCase() + ' · ' + N.g.name}).catch(() => {}); return; }
      list.forEach((t, k) => setTimeout(() => { const l = document.createElement('a'); l.href = S.imgs[t].url; l.download = files[k].name; document.body.appendChild(l); l.click(); l.remove(); }, k * 400));
      return toast(list.length > 1 ? list.length + ' imagens baixadas' : 'Imagem baixada'); }
    case 'sel': { const mk = d.m; selClose(); N.selx = {mk, fmt: 'feed'}; draw();
      (mk.length === 4 ? loadCardY(mk) : loadCardM(mk)).then(() => Promise.all([drawSel(mk, 'feed'), drawSel(mk, 'story')])).then(([f1, f2]) => { if (!N.selx || N.selx.mk !== mk) return; if (!f1) { selClose(); toast('Nenhuma partida que conta neste período'); return draw(); }
        N.selx.feed = {blob: f1, url: URL.createObjectURL(f1)}; N.selx.story = {blob: f2, url: URL.createObjectURL(f2)}; draw(); }).catch(() => { selClose(); toast('Não foi possível gerar a imagem'); draw(); }); return; }
    case 'self': if (N.selx) { N.selx.fmt = d.v === 'story' ? 'story' : 'feed'; draw(); } return;
    case 'selx': selClose(); return draw();
    case 'selsh': case 'seldl': { const S = N.selx, im = S && S[S.fmt]; if (!im) return;
      const file = new File([im.blob], 'selecao-' + S.mk + '-' + S.fmt + '.png', {type: 'image/png'});
      if (a === 'selsh' && navigator.canShare && navigator.canShare({files: [file]})) { navigator.share({files: [file], text: 'Seleção de ' + perLab(S.mk).toLowerCase() + ' · ' + N.g.name}).catch(() => {}); return; }
      const l = document.createElement('a'); l.href = im.url; l.download = file.name; document.body.appendChild(l); l.click(); l.remove(); return toast('Imagem baixada'); }
    case 'cardsh': case 'carddl': { const c = N.card; if (!c || !c.blob) return; const m = N.mem.find(x => x.id === c.id) || {display_name: 'jogador'};
      const file = new File([c.blob], 'carta-' + m.display_name.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase() + '-' + (c.mk || cardYear()) + '.png', {type: 'image/png'});
      if (a === 'cardsh' && navigator.canShare && navigator.canShare({files: [file]})) { navigator.share({files: [file], text: (m.user_id === N.uid ? 'Minha carta' : 'Carta de ' + m.display_name) + ' · ' + N.g.name + ' · DAZUM'}).catch(() => {}); return; }
      const l = document.createElement('a'); l.href = c.url; l.download = file.name; document.body.appendChild(l); l.click(); l.remove(); return toast('Imagem baixada'); }
    case 'rsumx': N.rsum = null; return draw();
    case 'awimg': case 'awall': { const one = a === 'awimg', aw = one ? awList()[+d.k] : null; if (one && !aw) return;
      awiClose(); const m = one ? N.mem.find(x => x.id === d.id) || {display_name: 'jogador'} : null;
      const sl = t => t.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase();
      N.awi = {url: null, blob: null, title: one ? aw.t + ' · ' + m.display_name : 'Destaques da rodada', fname: 'destaques-' + (one ? sl(aw.t) + '-' + sl(m.display_name) : 'rodada') + '-' + spDay(N.aw.at) + '.png'}; draw();
      const tok = N.awi; (one ? drawAwOne(aw, d.id) : drawAwAll()).then(b => { if (N.awi !== tok) return; tok.blob = b; tok.url = URL.createObjectURL(b); draw(); }).catch(() => { awiClose(); toast('Não foi possível gerar a imagem'); draw(); }); return; }
    case 'awix': awiClose(); return draw();
    case 'awish': case 'awidl': { const c = N.awi; if (!c || !c.blob) return; const file = new File([c.blob], c.fname, {type: 'image/png'});
      if (a === 'awish' && navigator.canShare && navigator.canShare({files: [file]})) { navigator.share({files: [file], text: '🏆 ' + c.title + ' · ' + N.g.name + ' · DAZUM'}).catch(() => {}); return; }
      const l = document.createElement('a'); l.href = c.url; l.download = file.name; document.body.appendChild(l); l.click(); l.remove(); return toast('Imagem baixada'); }
    case 'rsumsh': if (N.rsum) rodShare(N.rsum, false); return;
    case 'rsumdl': if (N.rsum) rodShare(N.rsum, true); return;
    case 'rsumo': { const S = rodsOf(N.pid)[+d.v]; if (S) { N.rsum = S; draw(); } return; }
    case 'fview': N.fview = d.v; return draw();
    case 'exadd': { const v = id => (($('#' + id) || {}).value || '').trim(), m = v('ex-m'), st = v('ex-s'), en = v('ex-e'), rs = v('ex-r');
      if (!m) return toast('Escolha o jogador'); if (!/^\d{4}-\d{2}$/.test(st)) return toast('Escolha o mês de início'); if (en && en < st) return toast('O fim não pode ser antes do início'); if (!rs) return toast('Escreva o motivo');
      return run(async () => { const r = await N.sb.from('fin_exemptions').insert({group_id: N.gid, member_id: m, start_month: st, end_month: en || null, reason: rs, created_by: N.uid}); if (r.error) throw r.error; await loadFin(); toast('Isenção salva'); }); }
    case 'exend': return run(async () => { const r = await N.sb.from('fin_exemptions').update({end_month: today().slice(0, 7)}).eq('id', d.id); if (r.error) throw r.error; await loadFin(); toast('Isenção encerrada neste mês'); });
    case 'exdel': if (N.exdcf !== d.id) { N.exdcf = d.id; return toast('Toque de novo em Excluir para confirmar'); } N.exdcf = null;
      return run(async () => { const r = await N.sb.from('fin_exemptions').delete().eq('id', d.id); if (r.error) throw r.error; await loadFin(); toast('Isenção excluída. As mensalidades voltam a ser cobradas.'); });
    case 'sws': N.lsw = {side: d.v}; return draw();
    case 'swx': N.lsw = null; return draw();
    case 'swo': N.lsw = Object.assign({}, N.lsw, {out: d.id}); return draw();
    case 'swin': N.lsw = Object.assign({}, N.lsw, {inn: d.id}); return draw();
    case 'ordv': N.ordv = d.v; return draw();
    case 'ordx': N.ordv = null; return draw();
    case 'swok': { const L = N.live; if (!L || !N.lsw || !N.lsw.out) return; const r = rotation(N.lsw.side === 'a' ? L.a : L.b, L, alarmK(L)); const innId = N.lsw.inn && r.bench.includes(N.lsw.inn) ? N.lsw.inn : r.bench[0]; if (!innId) return;
      L.subs = (L.subs || []).concat([{sk: alarmK(L), out: N.lsw.out, inn: innId, inj: !!N.lsw.inj, at: Date.now()}]);
      L.info = Object.assign({}, L.info, {inj: injOf(L)}); injSave(L); const o = L.info.nm[N.lsw.out] || nameOf(N.lsw.out); N.lsw = null; saveLive(); pushQ({t: 'm', row: liveRow()}); toast('Troca registrada: sai ' + o + ', entra ' + (L.info.nm[innId] || nameOf(innId))); return draw(); }
    case 'swback': { const L = N.live; if (!L) return;
      if ((L.info.injPre || []).includes(d.id)) { const sd = (L.info.injSide || {})[d.id] || 'a'; L.info = Object.assign({}, L.info, {injPre: L.info.injPre.filter(x => x !== d.id), late: (L.info.late || []).concat([d.id])}); if (!L[sd].includes(d.id)) L[sd] = L[sd].concat([d.id]); }
      else L.subs = (L.subs || []).concat([{sk: alarmK(L), back: d.id, at: Date.now()}]);
      L.info = Object.assign({}, L.info, {inj: injOf(L)}); injSave(L); saveLive(); pushQ({t: 'm', row: liveRow()}); toast((L.info.nm[d.id] || nameOf(d.id)) + ' voltou para o banco'); return draw(); }
    case 'pmdet': N.tab = 'est'; N.mid = d.id; N.mdcf = false; N.ee = null; navSync(); window.scrollTo(0, 0); return draw();
    case 'mdet': N.mid = d.id; N.mdcf = false; N.ee = null; window.scrollTo(0, 0); return draw();
    case 'eedit': return eeOpen(d.c, d.id || null);
    case 'eex': N.ee = null; return draw();
    case 'eesave': return eeSave();
    case 'eedel': if (!N.eedcf) { N.eedcf = true; return draw(); } N.eedcf = false; return eeDel();
    case 'rnew': { const p = N.pel.find(x => x.id === N.pid), a = spParts(p.starts_at); N.rf = {pair: '0-1', d: a.d, t: a.t, dur: String(N.g.alarm_minutes ? N.g.alarm_minutes * 2 : 20), mode: N.g.record_mode || 'completo', counts: true}; return draw(); }
    case 'rx': N.rf = null; return draw();
    case 'rsave': { const p = N.pel.find(x => x.id === N.pid), f2 = N.rf, [i, j] = String(f2.pair || '0-1').split('-').map(Number), dur = intOrNull(f2.dur, 1);
      if (!f2.d || !f2.t || !dur) return toast('Informe início e duração');
      const st0 = toTs(f2.d, f2.t), info = {nm: {}, ps: {}, ord: {}}, o = opts();
      [...p.teams[i], ...p.teams[j]].forEach(id => { info.nm[id] = nameOf(id); info.ps[id] = posOf(id); });
      if (o.ordem && p.ordem) [i, j].forEach(t => (p.ordem[t] || []).forEach((id, k) => info.ord[id] = k + 1));
      const row = {id: uuid4(), group_id: N.gid, pelada_id: p.id, status: 'encerrada', mode: f2.mode, counts: !!f2.counts, started_at: st0, ended_at: new Date(new Date(st0).getTime() + dur * 60000).toISOString(),
        team_a: p.teams[i], team_b: p.teams[j], name_a: p.colors[i].n, name_b: p.colors[j].n, color_a: hex6(p.colors[i].c), color_b: hex6(p.colors[j].c), info, created_by: N.uid};
      return run(async () => { const r = await N.sb.from('partidas').insert(row); if (r.error) throw r.error; N.rf = null; await loadPartidas(); N.tab = 'est'; N.mid = row.id; toast('Partida criada. Agora adicione os lances.'); }); }
    case 'fx': { const p = N.parts.find(x => x.id === N.mid), id = d.id || ($('#fx-sel') || {}).value; if (!id) return toast('Escolha o jogador'); return setFalta(p, id, d.v === '1'); }
    case 'mback': N.mid = null; N.mdcf = false; return draw();
    case 'pam': N.pam = !N.pam; N.plim = 5; return draw();
    case 'pmore': N.plim = (N.plim || 5) + 10; return draw();
    case 'mshare': return matchShare(N.parts.find(x => x.id === d.id), false);
    case 'mdl': return matchShare(N.parts.find(x => x.id === d.id), true);
    case 'mcopy': return copyText(matchText(N.parts.find(x => x.id === d.id)));
    case 'mcount': { const p = N.parts.find(x => x.id === d.id); return run(async () => { const r = await N.sb.from('partidas').update({counts: !p.counts}).eq('id', p.id); if (r.error) throw r.error; p.counts = !p.counts; toast(p.counts ? 'A partida volta a contar para o ranking' : 'Partida marcada como amistoso'); }); }
    case 'mdel': if (!N.mdcf) { N.mdcf = true; return draw(); } N.mdcf = false; return run(async () => { const r = await N.sb.from('partidas').delete().eq('id', d.id); if (r.error) throw r.error; N.mid = null; await loadPartidas(); toast('Partida excluída'); });
    case 'rk': N.rk = d.v; return draw();
    case 'rt': N.rt2 = d.v; return draw();
    case 'reveal': if (!N.rvcf) { N.rvcf = true; return draw(); } N.rvcf = false; return run(async () => { const r = await N.sb.from('groups').update({ranking_open: true}).eq('id', N.gid); if (r.error) throw r.error; N.g.ranking_open = true; setCfg(); toast('🏆 Ranking revelado para todos'); });
    case 'pcancel': { if (!N.pccf) { N.pccf = true; return draw(); } N.pccf = false; const why = (N.pf.cr || '').trim(); return run(async () => { const r = await N.sb.from('peladas').update({status: 'cancelada', cancel_reason: why || null}).eq('id', N.pid); if (r.error) throw r.error; N.pform = null; await loadPeladas(); toast('Pelada cancelada'); }); }
    case 'preact': return run(async () => { const r = await N.sb.from('peladas').update({status: 'ativa', cancel_reason: null}).eq('id', N.pid); if (r.error) throw r.error; N.pform = null; N.ro = false; await loadPeladas(); toast('Pelada reativada'); });
    case 'rtsave': { const f2 = N.f, hh = intOrNull(f2.rt_h, 1);
      if (!hh || hh > 168) return toast('Tempo para avaliar: de 1 a 168 horas');
      if (f2.ac_d !== '' && !f2.ac_t) return toast('Escolha o horário do encerramento automático');
      const up = {ratings_on: !!f2.rt_on, rating_hours: hh, auto_close_day: f2.ac_d === '' ? null : Number(f2.ac_d), auto_close_time: f2.ac_d === '' ? null : f2.ac_t};
      return run(async () => { const r = await N.sb.from('groups').update(up).eq('id', N.gid); if (r.error) throw r.error; Object.assign(N.g, up); setCfg(); toast('Avaliações salvas'); }); }
    case 'rate': { if (!N.rl) return; const id = d.id, v = Number(d.v), old = N.rl.list[id], nv = old === v ? null : v, pid = N.rl.pid, sv = N.rsv || (N.rsv = {});
      N.rl.list[id] = nv; delete sv[id]; draw();
      const nmR = (N.mem.find(m => m.id === id) || {}).display_name || 'jogador';
      return Promise.resolve(N.sb.rpc('rate_set', {p_pelada: pid, p_member: id, p_score: nv})).then(r => { if (r.error) throw r.error;
        sv[id] = 'ok'; draw(); setTimeout(() => { if (sv[id] === 'ok') { delete sv[id]; draw(); } }, 1800);
        if (isAdm()) return N.sb.rpc('rate_progress', {p_pelada: pid}).then(q => { if (q.data && q.data[0]) { N.rp = q.data[0]; draw(); } }); })
        .catch(e => { if (N.rl && N.rl.pid === pid) N.rl.list[id] = old; sv[id] = 'err'; draw();
          const m = String((e && e.message) || ''); toast(/encerrad/i.test(m) ? m : 'Não foi possível salvar a nota de ' + nmR + '. Confira a internet e toque de novo.'); }); }
    case 'rcmx': N.rcm = false; return draw();
    case 'rateclose': N.rcm = true; return draw();
    case 'rateclosego': { N.rcm = false; const p = rateOpen(); if (!p) return draw();
      return run(async () => { const r = await N.sb.rpc('rate_close', {p_pelada: p.id}); if (r.error) throw r.error; await loadPeladas(); toast('Avaliações encerradas'); }); }
    case 'jsave': { const f2 = N.f, ol = intOrNull(f2.ol, 2), at = String(f2.al == null ? '' : f2.al).trim().replace(',', ':').replace('.', ':');
      let asec = null; if (at) { const mm = /^(\d{1,2})(?::([0-5]?\d))?$/.exec(at); if (mm) asec = Number(mm[1]) * 60 + Number(mm[2] || 0); }
      if (at && (asec == null || asec < 30 || asec > 5400)) return toast('Alarme: use minutos (ex.: 8) ou minutos:segundos (ex.: 8:30), de 0:30 a 90:00, ou deixe em branco');
      const al = asec == null ? null : Math.min(90, Math.max(1, Math.round(asec / 60)));
      const dc = [0, 1, 2].map(i => COLORS[Number(f2['dc' + i]) || 0]); if (new Set(dc.map(c => c.c)).size < 3) return toast('Escolha cores diferentes para os times');
      const up = {record_mode: f2.rm, alarm_minutes: al, alarm_seconds: asec, draw_opts: {hist: !!f2.oh, ordem: !!f2.oo, linha: Math.min(11, ol || 6)}, default_colors: dc.map(c => ({n: c.n, c: c.c}))};
      return run(async () => { const r = await N.sb.from('groups').update(up).eq('id', N.gid); if (r.error) throw r.error; Object.assign(N.g, up); setCfg(); toast('Ajustes da partida salvos'); }); }
    case 'agsave': { const f2 = N.f, wd = v => v === '' || v == null ? null : Number(v), tm = v => v ? v : null;
      const up = {game_weekday: wd(f2.gw), game_time: tm(f2.gt), open_weekday: wd(f2.ow), open_time: tm(f2.ot), close_weekday: wd(f2.cw), close_time: tm(f2.ct),
        line_limit: intOrNull(f2.ll, 1), gk_limit: intOrNull(f2.gl, 0), auto_pelada: !!f2.auto,
        field_name: (f2.ln || '').trim() || null, field_url: (f2.lu || '').trim() || null, field_obs: (f2.lo || '').trim() || null};
      if (up.field_url && !safeUrl(up.field_url)) return toast('O link do local precisa começar com https:// (copie em Compartilhar no Google Maps)');
      if ((up.game_weekday == null) !== (up.game_time == null)) return toast('Escolha o dia e o horário do jogo');
      if ((up.open_weekday == null) !== (up.open_time == null)) return toast('Escolha o dia e o horário da abertura');
      if ((up.close_weekday == null) !== (up.close_time == null)) return toast('Escolha o dia e o horário do prazo');
      if (up.auto_pelada && up.game_weekday == null) return toast('Defina o dia e o horário do jogo para criar automaticamente');
      return run(async () => {
        const r = await N.sb.from('groups').update(up).eq('id', N.gid); if (r.error) throw r.error;
        await loadGroup(); setCfg(); toast(!up.auto_pelada ? 'Agenda salva' : N.nxt ? 'Agenda salva. A próxima pelada aparece na aba Pelada quando a lista abrir.' : 'Agenda salva. A pelada está na aba Pelada.');
      }); }
    case 'gname': { const v = (($('#gn-' + d.id) || {}).value || '').trim(); if (!v) return toast('Digite o apelido');
      return run(async () => { const r = await N.sb.rpc('set_my_group_name', {p_group: d.id, p_name: v}); if (r.error) throw r.error; await loadGroups(); toast('Apelido salvo'); }); }
    case 'memedit': N.inacf = false; { const m = N.memAll.find(x => x.id === d.id); N.ed = m.id;
      N.f = {display_name: m.display_name, position: m.position, role: m.role === 'admin' ? 'admin' : 'jogador', live: !!m.live, treasurer: isTreas(m), mensalista: m.mensalista, aluguel: m.aluguel, status: m.status, rating: N.rat[m.id] == null ? null : N.rat[m.id]}; return draw(); }
    case 'memcancel': N.ed = null; return draw();
    case 'fset': if (d.k === 'tipo') { f.mensalista = d.v === 'mensalista'; f.aluguel = d.v === 'aluguel'; } else f[d.k] = d.v; return draw();
    case 'fflag': if (d.v === 'status') f.status = f.status === 'ativo' ? 'inativo' : 'ativo'; else { f[d.v] = !f[d.v]; if (d.v === 'mensalista' && f.mensalista) f.aluguel = false; } return draw();
    case 'fnota': f.rating = Math.max(1, Math.min(5, (f.rating == null ? 3 : f.rating) + Number(d.d))); return draw();
    case 'memsave': return run(async () => {
      const m = N.memAll.find(x => x.id === d.id), dn = (f.display_name || '').trim(); if (!dn) return toast('Digite o nome');
      if (m.status === 'ativo' && f.status === 'inativo' && !N.inacf) { N.inacf = true; const dv = debts()[m.id]; return toast('Toque em Salvar de novo para confirmar: ' + dn + ' ficará inativo' + (f.mensalista ? ' (só entra na pelada se um administrador incluir).' : ' e não poderá entrar nas peladas.') + (!f.mensalista && dv && dv.v > 0 ? ' Atenção: ele tem ' + brl(dv.v) + ' em aberto, e o débito continua.' : '')); }
      N.inacf = false;
      const up = {display_name: dn, position: f.position, mensalista: f.mensalista, aluguel: !f.mensalista && f.position === 'GK' && !!f.aluguel, status: f.status};
      if (m.user_id) { up.role = f.role === 'admin' ? 'admin' : 'jogador'; up.live = up.role === 'jogador' && !!f.live; if (finOn()) up.treasurer = !!f.treasurer; }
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
    case 'mphdel': { const m = N.mem.find(x => x.id === d.id), old = m && m.photo_path; if (!old) return;
      return run(async () => { const r = await N.sb.from('group_members').update({photo_path: null}).eq('id', d.id); if (r.error) throw r.error; await N.sb.storage.from('crests').remove([old]); await loadGroup(); toast('Foto do grupo removida'); }); }
    case 'avadd': { const n = ($('#av-n').value || '').trim(); if (!n) return toast('Digite o nome ou apelido');
      if (N.mem.some(m => m.display_name.trim().toLowerCase() === n.toLowerCase())) return toast('Já existe um jogador com esse nome no grupo. Use a lista acima ou mude o nome.');
      const pos = $('#av-p').value, nota = Number($('#av-r').value) || 3, pid = N.pid;
      return run(async () => {
        const r = await N.sb.from('group_members').insert({group_id: N.gid, display_name: n, position: pos, mensalista: false, aluguel: false, status: 'ativo'}).select('id').single(); if (r.error) throw r.error;
        const q = await N.sb.from('member_admin_ratings').upsert({member_id: r.data.id, group_id: N.gid, rating: nota, updated_by: N.uid}); if (q.error) throw q.error;
        const s2 = await N.sb.rpc('admin_presence', {p_pelada: pid, p_member: r.data.id, p_status: 'confirmado', p_position: pos}); if (s2.error) throw s2.error;
        await loadGroup(); toast(n + ' adicionado como avulso e confirmado');
      }); }
    case 'memadd': { const n = ($('#nm-n').value || '').trim(); if (!n) return toast('Digite o nome do jogador');
      const pos = $('#nm-p').value, men = $('#nm-m').checked;
      return run(async () => { const r = await N.sb.from('group_members').insert({group_id: N.gid, display_name: n, position: pos, mensalista: men}); if (r.error) throw r.error; await loadGroup(); toast('Jogador cadastrado'); }); }
    case 'approve': { const link = ($('#lk-' + d.id) || {}).value || null;
      return run(async () => { const r = await N.sb.rpc('approve_member', {p_member_id: d.id, p_link_to: link}); if (r.error) throw r.error; await loadGroup(); toast('Pedido aprovado'); }); }
    case 'reject': if (N.rcf !== d.id) { N.rcf = d.id; return draw(); } N.rcf = null; return run(async () => {
      const r = await N.sb.from('group_members').delete().eq('id', d.id); if (r.error) throw r.error; await loadGroup(); toast('Pedido recusado');
    });
    case 'invrot': if (N.inv.length && !N.ivcf) { N.ivcf = true; return draw(); }
      return run(async () => { const had = N.inv.length; N.ivcf = false; const r = await N.sb.rpc('invite_rotate', {p_group: N.gid}); if (r.error) throw r.error; await loadGroup(); toast(had ? 'Novo link gerado. O anterior não funciona mais.' : 'Link criado'); });
    case 'lpnew': { const n = (N.f.lp_name || '').trim(); if (!n) return toast('Dê um nome para o celular (ex.: Celular do campo)');
      return run(async () => { const r = await N.sb.rpc('live_pair_new', {p_group: N.gid, p_name: n}); if (r.error) throw r.error; N.lpc = r.data; N.f.lp_name = ''; }); }
    case 'lpcancel': return run(async () => { const r = await N.sb.rpc('live_pair_cancel', {p_group: N.gid}); if (r.error) throw r.error; N.lpc = null; });
    case 'lpcopy': return N.lpc && copyText(N.lpc.code);
    case 'lpshare': return N.lpc && shareText('Celular do ao vivo do grupo ' + N.g.name + ' no DAZUM: abra ' + BASE + '?aovivo=' + N.lpc.code + ' (código ' + N.lpc.code + ', vale até ' + hm(N.lpc.expires_at) + ').');
    case 'ldrem': if (N.ldcf !== d.id) { N.ldcf = d.id; return draw(); }
      return run(async () => { N.ldcf = null; const r = await N.sb.rpc('live_device_remove', {p_member: d.id}); if (r.error) throw r.error; await loadGroup(); toast('Celular removido'); });
    case 'devmode': N.mode = 'dev'; N.msg = ''; return draw();
    case 'devpair': { const c = String(N.f.dcode || '').replace(/\D/g, ''); if (c.length !== 6) return toast('Digite os 6 números do código');
      return run(async () => {
        if (!N.uid) { const a = await N.sb.auth.signInAnonymously(); if (a.error) throw new Error('Não deu para entrar sem conta agora. Peça ao dono do app para ligar a entrada sem conta no Supabase.'); N.dev = true; }
        const q = await N.sb.rpc('live_pair', {p_code: c});
        if (q.error || (q.data && q.data.error)) { const m = q.error ? q.error.message : q.data.error;
          if (!N.groups.length) { try { await N.sb.rpc('live_device_leave'); } catch (e) {} await N.sb.auth.signOut(); }
          N.msg = m; return draw(); }
        N.f.dcode = ''; localStorage.removeItem('dazum-aovivo'); await loadGroups();
        if (q.data.tablet) { await loadTablet(); toast('Tablet conectado ao campo'); return; }
        toast('Celular conectado ao grupo');
        const g0 = q.data.group_id; setTimeout(() => act('open', {dataset: {id: g0}}), 0); }); }
    case 'devleave': if (!N.devcf) { N.devcf = true; return draw(); }
      return run(async () => { N.devcf = false; try { await N.sb.rpc('live_device_leave'); } catch (e) {} await N.sb.auth.signOut(); });
    case 'invshare': return shareText('Entre no grupo ' + N.g.name + ' no DAZUM: ' + BASE + '?convite=' + d.v);
    case 'invcopy': return copyText(BASE + '?convite=' + d.v);
    case 'invoff': return run(async () => { const r = await N.sb.from('group_invites').update({active: false}).eq('id', d.id); if (r.error) throw r.error; await loadGroup(); toast('Link desativado'); });
    case 'fturf': f.turf = d.v; return draw();
    case 'ftipo': if (f.field_type !== d.v) { f.field_type = d.v; f.ol = DEFL[d.v] || 6; } return draw();
    case 'gsave': return run(async () => {
      const n = (f.name || '').trim(); if (n.length < 2) return toast('Digite o nome do grupo');
      const up = {name: n, field_type: f.field_type, ranking_open: !!f.ranking_open, rank_monthly: !!f.rank_monthly && !f.ranking_open, cash_visible: !!f.cash_visible};
      if (isTime()) Object.assign(up, {category: f.category || null, short: (f.short || '').trim() || null, resp_member: f.resp_member || null});
      if (f.g_city !== (N.g.city || '') || f.g_uf !== (N.g.uf || '')) { const cv = cityVal('g'); if (cv === undefined) return; const code = cityCode('g'); Object.assign(up, code ? {city_ibge: code, uf: f.g_uf, city: cityFind(f.g_uf, f.g_city)[1]} : {city: cv, city_ibge: null, uf: cv ? f.g_uf : null}); }
      const posBefore = f.field_type !== N.g.field_type ? N.mem.map(m => [m.id, m.display_name, m.position]) : null;
      if (f.field_type !== N.g.field_type) up.draw_opts = Object.assign({}, opts(), {linha: DEFL[f.field_type] || 6});
      if ((f.turf || 'preto') !== (opts().turf === 'verde' ? 'verde' : 'preto')) up.draw_opts = Object.assign({}, up.draw_opts || opts(), {turf: f.turf === 'verde' ? 'verde' : 'preto'});   // novo tipo: jogadores de linha no padrão (pode mudar em Partida e sorteio)
      const r = await N.sb.from('groups').update(up).eq('id', N.gid); if (r.error) throw r.error;
      await loadGroup(); await loadGroups(); setCfg();
      if (posBefore) { N.posch = posBefore.map(([id, nm, p0]) => { const m = N.mem.find(x => x.id === id); return m && m.position !== p0 ? [nm, p0, m.position] : null; }).filter(Boolean); }
      toast(posBefore && N.posch.length ? 'Grupo salvo. ' + N.posch.length + ' posições convertidas.' : 'Grupo salvo');
    });
    case 'poschx': N.posch = null; return draw();
    case 'rmcrest': return run(async () => {
      const old = N.g.crest_path; const r = await N.sb.from('groups').update({crest_path: null}).eq('id', N.gid); if (r.error) throw r.error;
      if (old) await N.sb.storage.from('crests').remove([old]); await loadGroup(); await loadGroups();
    });
    case 'gdel': if (!N.gdcf) { N.gdcf = true; return draw(); } N.gdcf = false; return run(async () => {
      const ls = await N.sb.storage.from('crests').list(N.gid); if (ls.data && ls.data.length) await N.sb.storage.from('crests').remove(ls.data.map(x => N.gid + '/' + x.name));
      const r = await N.sb.from('groups').delete().eq('id', N.gid); if (r.error) throw r.error;
      N.v = null; N.g = null; await loadGroups(); toast('Grupo excluído');
    });
  }
}
const FORMS = {campo: ['c_name', 'c_uf', 'c_city', 'c_addr', 'c_maps', 'c_wa', 'c_about', 'c_amen', 'c_hours_j', 'c_pub', 'c_pix', 'c_pixn', 'c_due', 'c_prepay', 'c_ph', 'c_pp', 'c_bairro', 'c_lat', 'c_lng', 'c_search', 'c_price'], aval: ['rt_on', 'rt_h', 'ac_d', 'ac_t'], grupo: ['name', 'field_type', 'turf', 'ranking_open', 'rank_monthly', 'cash_visible', 'category', 'g_uf', 'g_city', 'short', 'resp_member'], agenda: ['gw', 'gt', 'ow', 'ot', 'cw', 'ct', 'll', 'gl', 'auto', 'ln', 'lu', 'lo'],
  partida: ['rm', 'al', 'dc0', 'dc1', 'dc2', 'oh', 'oo', 'ol'], lemb: ['rr_rate', 'rr_list', 'rr_mens', 'rr_bbq', 'rr_bbqd'], dest: ['aw_crq', 'aw_gk', 'aw_pos', 'aw_art', 'aw_gar', 'aw_par', 'aw_per'], perfil: ['full_name', 'nickname', 'position', 'whatsapp', 'birth', 'wa_teams']};
N.sv = {};
const snap = k => JSON.stringify(FORMS[k].map(x => N.f[x] == null ? '' : String(N.f[x])));
const isDirty = k => N.sv[k] !== snap(k);
const markSaved = (...ks) => ks.forEach(k => N.sv[k] = snap(k));
const saveBtn = (k, label, act) => { const d = isDirty(k); return `<button class="${d ? 'pri' : ''}" style="width:100%;margin-top:14px" data-sv="${k}" data-lbl="${esc(label)}" data-a="n:${act}" ${d ? '' : 'disabled'}>${d ? esc(label) : '✓ Salvo'}</button>`; };
function updSave() { document.querySelectorAll('[data-sv]').forEach(b => { const d = isDirty(b.dataset.sv); b.disabled = !d; b.classList.toggle('pri', d); b.textContent = d ? b.dataset.lbl : '✓ Salvo'; }); }
function setCfg() {
  const g = N.g; if (!g) return;
  if (!N.rko || N.rkoG !== N.gid) { N.rko = {ln: rkOrder('ln').slice(), gk: rkOrder('gk').slice()}; N.rkoG = N.gid; }
  const t = x => x ? String(x).slice(0, 5) : '', w = x => x == null ? '' : String(x);
  N.f = {name: g.name, short: g.short || '', resp_member: g.resp_member || '', category: g.category || 'Livre', g_uf: g.uf || '', g_city: g.city || '', field_type: g.field_type, turf: (g.draw_opts && g.draw_opts.turf) === 'verde' ? 'verde' : 'preto', ranking_open: g.ranking_open, rank_monthly: !!g.rank_monthly && !g.ranking_open, cash_visible: g.cash_visible,
    ln: g.field_name || '', lu: g.field_url || '', lo: g.field_obs || '',
    gw: w(g.game_weekday), gt: t(g.game_time), ow: w(g.open_weekday), ot: t(g.open_time), cw: w(g.close_weekday), ct: t(g.close_time),
    ll: g.line_limit, gl: g.gk_limit, auto: g.auto_pelada,
    rm: g.record_mode || 'completo', al: g.alarm_seconds ? (g.alarm_seconds % 60 ? mmss(g.alarm_seconds / 60) : String(g.alarm_seconds / 60)) : g.alarm_minutes, oh: opts().hist, oo: opts().ordem, ol: opts().linha};
  defColors().forEach((c, i) => { const k = COLORS.findIndex(x => x.c === c.c); N.f['dc' + i] = k < 0 ? 0 : k; });
  Object.assign(N.f, {rt_on: !!g.ratings_on, rt_h: g.rating_hours || 24, ac_d: g.auto_close_day == null ? '' : String(g.auto_close_day), ac_t: t(g.auto_close_time)});
  const RR = remCfg(), AW = awCfg();
  Object.assign(N.f, {rr_rate: String(RR.rate), rr_list: String(RR.list), rr_mens: String(RR.mens), rr_bbq: String(RR.bbq), rr_bbqd: String(RR.bbqd)});
  AW_K.forEach(([k]) => N.f['aw_' + k] = !!AW[k]);
  markSaved('grupo', 'agenda', 'partida', 'aval', 'lemb', 'dest');
}
// 2.5.0: lembretes automáticos (groups.reminders) e destaques da rodada (groups.awards)
const REM_DEF = {rate: 2, list: 3, mens: 2, bbq: 3, bbqd: 1};
const remCfg = () => Object.assign({}, REM_DEF, (N.g && N.g.reminders) || {});
const AW_K = [['crq', 'Craque da rodada', 'maior média de notas'], ['gk', 'Melhor goleiro', 'maior média entre os goleiros, mesmo sem ter vencido'], ['pos', 'Melhor por posição', 'zagueiro, meia, atacante… pela posição na pelada'],
  ['art', 'Artilheiro da rodada', 'mais gols'], ['gar', 'Garçom da rodada', 'mais assistências'], ['par', 'Paredão da rodada', 'goleiro com mais defesas difíceis'], ['per', 'Pereba da rodada', 'menor média de notas']];
const awCfg = () => Object.assign({crq: true, gk: true, pos: true, art: true, gar: true, par: true, per: true}, (N.g && N.g.awards) || {});
const awMin = () => ({Futsal: 3, Campo: 7})[N.g && N.g.field_type] || 5;
function remCfgHtml() {
  const f = N.f, g = N.g, sel = (k, lab, opts, unit) => `<label for="rr-${k}">${lab}</label><select id="rr-${k}" data-nd="rr_${k}">${opts.map(v => `<option value="${v}" ${String(f['rr_' + k]) === String(v) ? 'selected' : ''}>${v === 0 ? 'Desligado' : v + ' ' + (unit === 'd' ? (v === 1 ? 'dia antes' : 'dias antes') : (v === 1 ? 'hora antes' : 'horas antes'))}</option>`).join('')}</select>`;
  return `<h2>Lembretes automáticos</h2><div class="card">
  <p class="mut" style="margin-top:0">Cada lembrete sai uma vez só e vai apenas para quem ainda não fez a ação. Cada jogador pode desligar os lembretes no próprio perfil, em "Escolher quais avisos receber".</p>
  ${g.ratings_on ? sel('rate', 'Avaliações: antes de fecharem (para quem ainda não avaliou todos)', [0, 1, 2, 3, 6, 12], 'h') : ''}
  ${sel('list', 'Lista: antes do fechamento da lista (para mensalistas que ainda não responderam)', [0, 1, 2, 3, 6, 12, 24], 'h')}
  ${g.fin_enabled ? sel('mens', 'Mensalidade e cobranças: antes do vencimento (a partir das 10h)', [0, 1, 2, 3, 5], 'd') : ''}
  ${g.bbq_on ? sel('bbq', 'Churrasco: antes do horário, para quem está com pagamento pendente', [0, 1, 2, 3, 6, 12, 24], 'h') : ''}
  ${g.bbq_on ? `<label for="rr-bbqd">Churrasco: no dia seguinte, com a lista ainda aberta (a partir das 10h)</label><select id="rr-bbqd" data-nd="rr_bbqd"><option value="1" ${String(f.rr_bbqd) === '1' ? 'selected' : ''}>Ligado: lembra quem não pagou e, se todos já pagaram, avisa os organizadores para encerrar</option><option value="0" ${String(f.rr_bbqd) === '0' ? 'selected' : ''}>Desligado</option></select>` : ''}
  ${saveBtn('lemb', 'Salvar lembretes', 'remsave')}</div>
  ${g.ratings_on ? `<h2>Destaques da rodada</h2><div class="card">
  <p class="mut" style="margin-top:0">Quando as avaliações da pelada fecham, o app escolhe os destaques e avisa o grupo. O quadro fica na aba Pelada até a próxima pelada abrir, com imagem para compartilhar. Prêmios por nota usam só as notas que valem e exigem pelo menos ${awMin()} votos (${esc(g.field_type || 'Society')}: Futsal 3, Society 5, Campo 7). Empate na nota: ganha quem recebeu mais votos, depois quem fez mais pontos no dia; se continuar empatado, o prêmio é dividido. Em gols, assistências e defesas, empate divide o prêmio.</p>
  ${AW_K.map(([k, t, d]) => `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:8px"><input type="checkbox" ${f['aw_' + k] ? 'checked' : ''} data-nd="aw_${k}"><span><b>${t}</b><br><small>${d}</small></span></label>`).join('')}
  ${saveBtn('dest', 'Salvar destaques', 'awsave')}</div>` : ''}`;
}

// 1.23.2: rodapé padrão de todas as imagens: ícone do app + "Imagem gerada pelo DAZUM"
let ICO = null; const icoP = () => ICO || (ICO = loadImg('data:image/svg+xml;utf8,' + encodeURIComponent(hexLogo(128, true).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' style="flex:none"', ''))));
async function stamp(x, W, y, col) { const ic = await icoP(), t = 'Imagem gerada pelo DAZUM', s2 = 36, gap = 10; x.save(); x.font = '700 24px Inter, system-ui, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left';
  const tw = x.measureText(t).width, x0 = (W - tw - s2 - gap) / 2;
  if (ic) x.drawImage(ic, x0, y - s2 / 2, s2, s2);
  x.fillStyle = col || '#8a9a93'; x.fillText(t, x0 + s2 + gap, y + 1); x.restore(); }
// data/hora da pelada (a marcada), usada no topo das imagens de partida
// 2.2.0: local do jogo (pelada pode ter o seu; senão vale o do grupo). Link só para endereços https.
const safeUrl = u => /^https:\/\/[^\s"'<>]+$/i.test(String(u || '').trim()) ? String(u).trim() : '';
const locOf = p => { const own = p && (p.field_name || p.field_url || p.field_obs), g = N.g || {}; const s0 = own ? p : g;
  return s0 && (s0.field_name || s0.field_url) ? {n: s0.field_name || 'Local do jogo', u: safeUrl(s0.field_url), o: s0.field_obs || ''} : null; };
const locTxt = p => { const l = locOf(p); return l ? l.n + (l.o ? ' · ' + l.o : '') : ''; };
const locHtml = p => { const l = locOf(p); if (!l) return '';
  return `<div class="loc">${ico('pin', 16)}${l.u ? `<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.n)}</a>` : `<span>${esc(l.n)}</span>`}${l.o ? `<span class="mut"> · ${esc(l.o)}</span>` : ''}</div>`; };
const pelOf = p => (N.pel || []).find(x => x.id === p.pelada_id) || null;
const pelWhen = p => { const pl = (N.pel || []).find(x => x.id === p.pelada_id) || (N.pidx || []).find(x => x.id === p.pelada_id); return whenShort(pl ? pl.starts_at : (p.started_at || p.created_at)); };
const shuf = a => a.map(x => [Math.random(), x]).sort((u, v) => u[0] - v[0]).map(x => x[1]);

async function onFile(kind, file, cropped) {
  if (!file) return;
  if (kind === 'cfoto') return campoFoto(file);
  if (kind === 'clogo') return campoLogo(file);
  if (!cropped && !/^image\//.test(file.type)) return toast('Escolha uma imagem');
  if (!cropped && kind !== 'crest') return cropOpen(kind, file);
  return run(async () => {
    toast('Enviando imagem…');
    if (kind === 'avatar') {
      const blob = cropped || await shrink(file, 512, true, 'image/jpeg'), path = N.uid + '/' + Date.now() + '.jpg', old = N.me.photo_path;
      const u = await N.sb.storage.from('avatars').upload(path, blob, {contentType: 'image/jpeg'}); if (u.error) throw u.error;
      const r = await N.sb.from('profiles').update({photo_path: path}).eq('id', N.uid); if (r.error) throw r.error;
      N.me.photo_path = path; if (old) await N.sb.storage.from('avatars').remove([old]); toast('Foto atualizada');
    } else if (kind.startsWith('mphoto:')) {
      const mid = kind.slice(7), m = N.mem.find(x => x.id === mid), old = m && m.photo_path;
      const blob = cropped || await shrink(file, 512, true, 'image/jpeg'), path = N.gid + '/jogadores/' + mid + '-' + Date.now() + '.jpg';
      const u = await N.sb.storage.from('crests').upload(path, blob, {contentType: 'image/jpeg'}); if (u.error) throw u.error;
      const r = await N.sb.from('group_members').update({photo_path: path}).eq('id', mid); if (r.error) throw r.error;
      if (old) await N.sb.storage.from('crests').remove([old]); await loadGroup(); toast('Foto do jogador atualizada');
    } else if (kind === 'crest') {
      const blob = await shrink(file, 512, false, 'image/png'), path = N.gid + '/' + Date.now() + '.png', old = N.g.crest_path;
      if (blob.size > 1048576) throw new Error('Imagem muito grande. Use uma imagem menor.');
      const u = await N.sb.storage.from('crests').upload(path, blob, {contentType: 'image/png'}); if (u.error) throw u.error;
      const r = await N.sb.from('groups').update({crest_path: path}).eq('id', N.gid); if (r.error) throw r.error;
      if (old) await N.sb.storage.from('crests').remove([old]); await loadGroup(); await loadGroups(); setCfg(); toast('Escudo atualizado');
    }
  });
}

/* recorte da foto antes de enviar (1.24.0): arrastar, pinça e zoom; envia 512×512 */
function cropOpen(kind, file) {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => cropUi(kind, file, img, url);
  img.onerror = () => { URL.revokeObjectURL(url); toast('Não foi possível abrir esta imagem'); };
  img.src = url;
}
function cropUi(kind, file, img, url) {
  const V = Math.min(300, window.innerWidth - 64), iw = img.naturalWidth, ih = img.naturalHeight, base = V / Math.min(iw, ih), st = {z: 1, x: 0, y: 0}, D = 2;
  const ov = document.createElement('div'); ov.className = 'cropov';
  ov.innerHTML = `<div class="cropbox" role="dialog" aria-modal="true" aria-labelledby="crop-t"><b id="crop-t" style="font-size:18px">Ajuste a foto</b>
    <small>Arraste para posicionar e use o zoom (ou o movimento de pinça). O que fica dentro do círculo é o que aparece no app.</small>
    <canvas class="cropcv" width="${V * D}" height="${V * D}" style="width:${V}px;height:${V}px"></canvas>
    <div class="row" style="flex-wrap:nowrap;align-items:center;gap:10px;width:${V}px"><span aria-hidden="true">−</span><input type="range" class="sp" min="1" max="4" step="0.01" value="1" aria-label="Zoom"><span aria-hidden="true">+</span></div>
    <div class="row" style="width:${V}px"><button class="sp" data-c="x">Cancelar</button><button class="pri sp" data-c="ok">Salvar foto</button></div></div>`;
  document.body.appendChild(ov);
  const cv = ov.querySelector('canvas'), g = cv.getContext('2d'), rng = ov.querySelector('input[type=range]');
  const clamp = () => { const sc = base * st.z, mx = Math.max(0, (iw * sc - V) / 2), my = Math.max(0, (ih * sc - V) / 2); st.x = Math.min(mx, Math.max(-mx, st.x)); st.y = Math.min(my, Math.max(-my, st.y)); };
  const put = (ctx, S) => { const k = S / V, sc = base * st.z * k; ctx.drawImage(img, S / 2 - iw * sc / 2 + st.x * k, S / 2 - ih * sc / 2 + st.y * k, iw * sc, ih * sc); };
  const paint = () => { clamp(); const S = V * D; g.fillStyle = '#000'; g.fillRect(0, 0, S, S); put(g, S);
    g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.rect(0, 0, S, S); g.arc(S / 2, S / 2, S / 2 - 3, 0, Math.PI * 2); g.fill('evenodd');
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 3, 0, Math.PI * 2); g.stroke(); };
  const P = new Map(); let last = null;
  const two = () => { const [a, b] = [...P.values()]; return {d: Math.hypot(a.x - b.x, a.y - b.y)}; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, {x: e.clientX, y: e.clientY}); last = P.size === 2 ? two() : null; });
  cv.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const n = {x: e.clientX, y: e.clientY};
    if (P.size === 1) { st.x += n.x - o.x; st.y += n.y - o.y; } P.set(e.pointerId, n);
    if (P.size === 2 && last) { const t = two(); if (last.d > 0) { st.z = Math.min(4, Math.max(1, st.z * t.d / last.d)); rng.value = st.z; } last = t; }
    paint(); });
  const up = e => { P.delete(e.pointerId); last = P.size === 2 ? two() : null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); st.z = Math.min(4, Math.max(1, st.z * (e.deltaY < 0 ? 1.08 : 0.93))); rng.value = st.z; paint(); }, {passive: false});
  rng.addEventListener('input', () => { st.z = Number(rng.value) || 1; paint(); });
  const close = () => { ov.remove(); URL.revokeObjectURL(url); document.removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', key);
  ov.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return;
    if (b.dataset.c === 'x') return close();
    clamp(); const S = 512, oc = document.createElement('canvas'); oc.width = oc.height = S; const og = oc.getContext('2d'); og.fillStyle = '#fff'; og.fillRect(0, 0, S, S); put(og, S);
    oc.toBlob(bl => { close(); if (bl) onFile(kind, file, bl); else toast('Não foi possível preparar a foto'); }, 'image/jpeg', 0.88); });
  paint(); rng.focus();
}

// 2.6.0: recorte retangular (foto do vencedor): arrastar e zoom/pinça na proporção da moldura; devolve {z, x, y} (x e y em fração da moldura)
function cropRect(img, ar, st0, done) {
  let Vw = Math.min(340, window.innerWidth - 64), Vh = Vw / ar; const maxH = Math.max(220, window.innerHeight * .5); if (Vh > maxH) { Vh = maxH; Vw = Vh * ar; }
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, base = Math.max(Vw / iw, Vh / ih), D = 2, st = {z: (st0 && st0.z) || 1, x: st0 ? st0.x * Vw : 0, y: st0 ? st0.y * Vh : 0};
  const ov = document.createElement('div'); ov.className = 'cropov'; ov.style.zIndex = 60;
  ov.innerHTML = `<div class="cropbox" role="dialog" aria-modal="true" aria-labelledby="cropr-t"><b id="cropr-t" style="font-size:18px">Ajuste a foto</b>
    <small>Arraste para posicionar e use o zoom (ou o movimento de pinça). O que aparece no quadro é o que entra na imagem.</small>
    <canvas class="cropcv" width="${Math.round(Vw * D)}" height="${Math.round(Vh * D)}" style="width:${Vw}px;height:${Vh}px;border-radius:12px"></canvas>
    <div class="row" style="flex-wrap:nowrap;align-items:center;gap:10px;width:${Math.max(Vw, 240)}px"><span aria-hidden="true">−</span><input type="range" class="sp" min="1" max="4" step="0.01" value="${st.z}" aria-label="Zoom"><span aria-hidden="true">+</span></div>
    <div class="row" style="width:${Math.max(Vw, 240)}px"><button class="sp" data-c="x">Cancelar</button><button class="pri sp" data-c="ok">Usar este ajuste</button></div></div>`;
  document.body.appendChild(ov);
  const cv = ov.querySelector('canvas'), g = cv.getContext('2d'), rng = ov.querySelector('input[type=range]');
  const clamp = () => { const sc = base * st.z, mx = Math.max(0, (iw * sc - Vw) / 2), my = Math.max(0, (ih * sc - Vh) / 2); st.x = Math.min(mx, Math.max(-mx, st.x)); st.y = Math.min(my, Math.max(-my, st.y)); };
  const paint = () => { clamp(); const sc = base * st.z * D; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(img, cv.width / 2 - iw * sc / 2 + st.x * D, cv.height / 2 - ih * sc / 2 + st.y * D, iw * sc, ih * sc); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, cv.width - 3, cv.height - 3); };
  const P = new Map(); let last = null;
  const two = () => { const [a, b] = [...P.values()]; return {d: Math.hypot(a.x - b.x, a.y - b.y)}; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, {x: e.clientX, y: e.clientY}); last = P.size === 2 ? two() : null; });
  cv.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const n = {x: e.clientX, y: e.clientY};
    if (P.size === 1) { st.x += n.x - o.x; st.y += n.y - o.y; } P.set(e.pointerId, n);
    if (P.size === 2 && last) { const t = two(); if (last.d > 0) { st.z = Math.min(4, Math.max(1, st.z * t.d / last.d)); rng.value = st.z; } last = t; }
    paint(); });
  const up = e => { P.delete(e.pointerId); last = P.size === 2 ? two() : null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); st.z = Math.min(4, Math.max(1, st.z * (e.deltaY < 0 ? 1.08 : 0.93))); rng.value = st.z; paint(); }, {passive: false});
  rng.addEventListener('input', () => { st.z = Number(rng.value) || 1; paint(); });
  const close = () => { ov.remove(); document.removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', key);
  ov.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return;
    if (b.dataset.c === 'x') return close();
    clamp(); close(); done({z: st.z, x: st.x / Vw, y: st.y / Vh}); });
  paint(); rng.focus();
}

/* ================= Fase 2B: sorteio, partida ao vivo, estatísticas ================= */
const LKEY = 'dazum-live', QKEY = 'dazum-fila';
const uuid4 = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));
const MODE = {placar: 'Só placar', gols: 'Placar + autor do gol', completo: 'Completo (gol, assistência, gol contra e defesas)'};
const hex6 = c => /^#[0-9a-fA-F]{6}$/.test(c || '') ? c : '#888888';
const spDay = ts => spParts(ts).d;
try { N.live = JSON.parse(localStorage.getItem(LKEY) || 'null'); } catch (e) { N.live = null; }
try { N.q = JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch (e) { N.q = []; }
N.jo = {men: true, avu: true, alu: false, ina: false}; N.inacf = false;
document.addEventListener('toggle', e => { const g = e.target && e.target.dataset && e.target.dataset.grp; if (g) N.jo[g] = e.target.open; }, true);
N.parts = []; N.evs = {}; N.ee = null; N.rf = null; N.eedcf = false; N.sel = null; N.nt = null; N.mid = null; N.mdcf = false; N.rk = 'ano'; N.rt2 = 'pts'; N.rvcf = false;

/* ---------- fila de sincronização (funciona sem internet) ---------- */
const saveLive = () => { try { if (N.live) localStorage.setItem(LKEY, JSON.stringify(N.live)); else localStorage.removeItem(LKEY); } catch (e) {} };
const saveQ = () => { try { localStorage.setItem(QKEY, JSON.stringify(N.q)); } catch (e) {} };
const pushQ = op => { N.q.push(op); saveQ(); flush(); };
let flushing = false;
async function flush() {
  if (flushing || !N.sb || !N.uid || !N.q.length) return;
  flushing = true;
  try {
    while (N.q.length) {
      const op = N.q[0];
      let r;
      if (op.t === 'm') r = await N.sb.from('partidas').upsert(op.row);
      else if (op.t === 'e') r = await N.sb.from('partida_eventos').upsert(op.row);
      else if (op.t === 'de') r = await N.sb.from('partida_eventos').delete().eq('id', op.id);
      else if (op.t === 'dm') r = await N.sb.from('partidas').delete().eq('id', op.id);
      if (r && r.error) {
        const m = r.error.message || '';
        if (!navigator.onLine || /fetch|network|load failed|timeout/i.test(m) || !r.error.code) break;   // sem internet: tenta depois
        console.error('Operação descartada', op, r.error);
      }
      N.q.shift(); saveQ();
    }
  } catch (e) { /* sem internet */ }
  flushing = false;
  const el = document.getElementById('syncst'); if (el) el.innerHTML = syncTxt();
}
const syncTxt = () => N.q.length ? `📴 ${N.q.length} ${N.q.length > 1 ? 'registros aguardando' : 'registro aguardando'} internet · tudo salvo neste aparelho` : '☁️ Tudo sincronizado';
window.addEventListener('online', flush);
setInterval(() => { if (N.q.length) flush(); }, 15000);

/* ---------- carregamento ---------- */
async function fetchAll(mk) {
  let out = [], from = 0;
  for (;;) { const r = await mk().range(from, from + 999); if (r.error) throw r.error; out = out.concat(r.data || []); if (!r.data || r.data.length < 1000) break; from += 1000; }
  return out;
}
async function loadPartidas() {
  const gid = N.gid;
  const [ps, es] = await Promise.all([
    fetchAll(() => N.sb.from('partidas').select('*').eq('group_id', gid).order('created_at', {ascending: true})),
    fetchAll(() => N.sb.from('partida_eventos').select('id,partida_id,kind,side,member_id,assist_id,at').eq('group_id', gid).order('at', {ascending: true}))
  ]);
  N.parts = ps.sort((a, b) => new Date(a.started_at || a.created_at) - new Date(b.started_at || b.created_at));
  N.evs = {}; es.forEach(e => (N.evs[e.partida_id] = N.evs[e.partida_id] || []).push(e));
}
function subscribe2() {
  if (!N.sb.channel) return;
  unsubscribe2();
  N.rt2c = N.sb.channel('jogo-' + N.gid)
    .on('postgres_changes', {event: '*', schema: 'public', table: 'partidas', filter: 'group_id=eq.' + N.gid}, liveRefresh)
    .on('postgres_changes', {event: '*', schema: 'public', table: 'partida_eventos', filter: 'group_id=eq.' + N.gid}, liveRefresh)
    .subscribe();
}
function liveRefresh() {
  clearTimeout(N.lrT);
  N.lrT = setTimeout(async () => { if (N.v !== 'grupo' || N.busy) return; try { await loadPartidas(); draw(); } catch (e) {} }, 500);
}
function unsubscribe2() { if (N.rt2c) { try { N.sb.removeChannel(N.rt2c); } catch (e) {} N.rt2c = null; } }

/* ---------- placar a partir dos lances ---------- */
const isGoal = e => e.kind === 'gol' || e.kind === 'gc';
const score = evs => { let a = 0, b = 0; (evs || []).forEach(e => { if (isGoal(e)) { if (e.side === 'a') a++; else b++; } }); return [a, b]; };
const bdTag = id => { const b = N.bd && N.bd[id]; if (!b) return '';
  const now = new Date(new Date().toLocaleString('en-US', {timeZone: 'America/Sao_Paulo'}));
  return b[1] === now.getMonth() + 1 ? `<span class="bday" title="Aniversário">🎂 ${String(b[0]).padStart(2, '0')}/${String(b[1]).padStart(2, '0')}</span>` : ''; };
const nameOf = (id, p) => { const m = N.mem.find(x => x.id === id); return m ? m.display_name : (p && p.info && p.info.nm && p.info.nm[id]) || '?'; };
const presPos = id => { const r = N.pres.find(x => x.member_id === id); return r && r.position; };
const posOf = (id, p) => (p && p.info && p.info.ps && p.info.ps[id]) || presPos(id) || (N.mem.find(x => x.id === id) || {}).position;
function evLine(e, p, nm) {
  // 1.16.0: horário do lance (para achar o replay) + tempo de jogo entre parênteses
  const tq = e.at && p && p.info && p.info.per ? tempoOf(e.at, p.info.per) : null;
  const n = id => esc(nm ? nm(id) : nameOf(id, p)), t = e.at ? `<b>${hhmm(e.at)}</b>${tq ? ` <span class="mut">(${tq.min}' ${tq.n}ºT)</span>` : p && p.started_at ? ` <span class="mut">(${fmtT(new Date(e.at) - new Date(p.started_at))})</span>` : ''} · ` : '';
  const team = e.side === 'a' ? (p.name_a || p.na) : (p.name_b || p.nb);
  // 1.15.0: bolinha na cor do time do lance (gol: quem marcou; gol contra: quem ganhou o gol; defesa: time do goleiro)
  const col = e.side === 'a' ? (p.color_a || p.ca) : (p.color_b || p.cb), dot = col ? `<i class="evdot" style="background:${esc(col)}" title="${esc(team || '')}" aria-label="${esc(team || '')}"></i>` : '';
  if (e.kind === 'gol') return `${dot}<small>${t}</small>⚽ ${e.member_id ? n(e.member_id) : 'Gol do ' + esc(team)}${e.assist_id ? ` <small>(assist. ${n(e.assist_id)})</small>` : ''}`;
  if (e.kind === 'gc') return `${dot}<small>${t}</small>🔴 ${e.member_id ? n(e.member_id) + ' <small>(Gol contra)</small>' : 'Gol contra' + (p && (p.name_a || p.na) ? ' do ' + esc(e.side === 'a' ? (p.name_b || p.nb) : (p.name_a || p.na)) : '')}`;
  if (e.kind === 'am') return `${dot}<small>${t}</small>🟨 ${e.member_id ? n(e.member_id) : esc(team)} <small>cartão amarelo</small>`;
  if (e.kind === 'vm') return `${dot}<small>${t}</small>🟥 ${e.member_id ? n(e.member_id) : esc(team)} <small>cartão vermelho</small>`;
  return `${dot}<small>${t}</small>🧤 ${n(e.member_id)} <small>defesa difícil</small>`;
}

/* ---------- sorteio (mesmo algoritmo do app atual) ---------- */
function histTeams() {
  const days = {};
  N.parts.filter(p => p.status === 'encerrada').forEach(p => { const d = spDay(p.started_at || p.created_at); days[d] = days[d] || new Set(); [p.team_a, p.team_b].forEach(t => days[d].add([...t].sort().join(','))); });
  return Object.keys(days).sort().reverse().slice(0, 5).map((d, i) => ({w: [1, .8, .6, .45, .3][i], teams: [...days[d]].map(k => new Set(k.split(',')))}));
}
function lastNums() {
  const days = {};
  N.parts.forEach(p => { const o = p.info && p.info.ord; if (!o) return; const d = spDay(p.started_at || p.created_at); days[d] = Object.assign(days[d] || {}, o); });
  return Object.keys(days).sort().reverse().slice(0, 3).map(d => days[d]);
}
// algum time com banco (mais jogadores de linha que o número em campo)? Só então a ordem de trocas faz sentido
const hasBench = p => { const pl = plMap(p.teams || []), n = opts().linha || 6; return (p.teams || []).some(t => t.filter(id => pl[id] && pl[id].pos !== 'GK').length > n); };
function ordenar(team, pl, linha) {
  // 1.23.2: prioridade para jogar: mensalistas em dia, depois mensalistas atrasados liberados (late), por último os avulsos (começam no banco primeiro)
  const hist = lastNums(), ln = team.filter(id => pl[id].pos !== 'GK'), men = ln.filter(id => pl[id].mensal), lt = ln.filter(id => !pl[id].mensal && pl[id].late), av = ln.filter(id => !pl[id].mensal && !pl[id].late);
  const Nn = ln.length, B = Math.max(0, Nn - (linha || 6));
  if (B === 0) return null;   // 1.15.0: time sem banco não precisa de ordem de trocas
  const blk = n => B > 1 ? Math.floor((n - 1) / B) : -n;
  const cost = ord => { let c = 0; const seen = {};
    ord.forEach((id, i) => { const n = i + 1, k = blk(n) + '|' + pl[id].pos; if (B > 1 && seen[k]) c += 100; seen[k] = 1;
      [6, 4, 2].forEach((w, j) => { const h = hist[j], pn = h && h[id]; if (!pn) return; if (pn === n) c += w; if (B > 0 && pn <= B && n <= B) c += w * 0.5; }); });
    return c; };
  let best = null, bc = 1e12;
  for (let t = 0; t < 200 && bc > 0; t++) {
    const ord = [...shuf(men), ...shuf(lt), ...shuf(av)], grp = i => i < men.length ? 0 : i < men.length + lt.length ? 1 : 2; let c = cost(ord), imp = true;
    while (imp) { imp = false; for (let i = 0; i < ord.length; i++) for (let j = i + 1; j < ord.length; j++) {
      if (grp(i) !== grp(j)) continue;
      [ord[i], ord[j]] = [ord[j], ord[i]]; const c2 = cost(ord); if (c2 < c) { c = c2; imp = true; } else [ord[i], ord[j]] = [ord[j], ord[i]]; } }
    if (c < bc) { bc = c; best = [...ord]; }
  }
  return best || ln;
}
function sortear(pres, nt, useHist) {
  const by = {}; pres.forEach(x => by[x.id] = x);
  const H = useHist ? histTeams() : [];
  const gen = () => {
    const T = Array.from({length: nt}, () => []), sum = Array(nt).fill(0), C = Array.from({length: nt}, () => ({})), AV = Array(nt).fill(0);
    const put = x => { const av = x.mensal ? 0 : 1; let k = 0; const key = i => x.pos === 'GK' ? [C[i].GK || 0, av ? AV[i] : 0, T[i].length, sum[i] + Math.random() * 0.02] : [av ? AV[i] : 0, C[i][x.pos] || 0, T[i].length, sum[i] + Math.random() * 0.02];   // goleiro: sempre um por time
      for (let i = 1; i < nt; i++) { const a = key(i), b = key(k); for (let z = 0; z < 4; z++) { if (a[z] !== b[z]) { if (a[z] < b[z]) k = i; break; } } }
      T[k].push(x.id); sum[k] += x.nota; C[k][x.pos] = (C[k][x.pos] || 0) + 1; if (av) AV[k]++; };
    posList().forEach(ps => pres.filter(x => x.pos === ps).map(x => [x.nota + (Math.random() - .5) * 1.6, x]).sort((u, v) => v[0] - u[0]).forEach(([, x]) => put(x)));
    return T; };
  const cost = T => {
    let c = 0; const avg = T.map(t => t.reduce((s, id) => s + by[id].nota, 0) / (t.length || 1)); c += 12 * (Math.max(...avg) - Math.min(...avg));
    const sz = T.map(t => t.length); c += 60 * Math.max(0, Math.max(...sz) - Math.min(...sz) - 1);
    posList().forEach(ps => { const n = T.map(t => t.filter(id => by[id].pos === ps).length); c += 3 * (Math.max(...n) - Math.min(...n)); });
    { const g = T.map(t => t.filter(id => by[id].pos === 'GK').length); c += 1000 * (Math.max(...g) - Math.min(...g)); }
    const av = T.map(t => t.filter(id => !by[id].mensal).length); c += 200 * Math.max(0, Math.max(...av) - Math.min(...av) - 1);
    H.forEach(h => T.forEach(t => h.teams.forEach(P => { let k = 0; t.forEach(id => { if (P.has(id)) k++; }); c += h.w * k * (k - 1); })));
    return c; };
  let best = null, bc = 1e12;
  for (let n = 0; n < 800; n++) { const T = gen(), c = cost(T); if (c < bc) { bc = c; best = T; } }
  return best;
}
const opts = () => Object.assign({hist: true, ordem: false, linha: 6}, (N.g && N.g.draw_opts) || {});
// 1.17.0: nota usada no sorteio = 70% nota do administrador + 30% média dos colegas (só com 5 avaliações ou mais)
const notaS = id => { const a = N.rat[id] || 3, q = N.peer && N.peer[id]; return q && q.avg != null ? Math.round((a * 0.7 + q.avg * 0.3) * 10) / 10 : a; };
const defColors = () => { const d = N.g && N.g.default_colors; return Array.isArray(d) && d.length >= 3 ? d : [COLORS[3], COLORS[1], COLORS[4]]; };
function plMap(T) {
  const out = {};
  T.flat().forEach(id => { const m = N.mem.find(x => x.id === id) || {}, r = N.pres.find(x => x.member_id === id) || {};
    out[id] = {id, nota: notaS(id), pos: r.position || m.position || defPos(), mensal: r.kind ? r.kind === 'mensalista' : m.mensalista !== false, late: r.kind === 'avulso' && m.mensalista === true}; });
  return out;
}
// confirmado de verdade: reservado aguardando pagamento ainda não entra no sorteio
// mensalidade em aberto que vence antes do dia da pelada (referência: vencimento e data da pelada)
const mensBefore = (mid, p) => { if (!N.fin || !finOn() || !p) return null; const pd = spDay(p.starts_at);
  return (N.fin.ch || []).filter(x => x.member_id === mid && x.kind === 'mensal' && x.status === 'aberta' && x.due_date < pd).sort((a, b) => a.due_date.localeCompare(b.due_date))[0] || null; };
const dm = d => d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4);
const inGame = r => r.status === 'confirmado' && !r.hold_until;
const hhmm = t => new Date(t).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo'}) + 'h';
function confPlayers(p) {
  const out = {};
  N.pres.filter(inGame).forEach(r => { const m = N.mem.find(x => x.id === r.member_id); if (m) out[m.id] = {id: m.id, nota: notaS(m.id), pos: r.position || m.position, mensal: r.kind === 'mensalista'}; });
  return out;
}
async function saveTeams(p, teams, colors, ordem, fixed) {
  if (ordem && !ordem.some(x => x && x.length)) ordem = null;   // nenhum time com banco: sem ordem
  const up = {teams, colors, ordem}; if (fixed !== undefined) up.fixed_gk = fixed && fixed.length ? fixed : null;
  const r = await N.sb.from('peladas').update(up).eq('id', p.id); if (r.error) throw r.error;
  Object.assign(p, up);
}
const fixedGk = p => (p && p.teams && p.teams.length === 3 && p.fixed_gk && p.fixed_gk.length === 2) ? p.fixed_gk : null;
function teamList(p) {
  const o = opts(), L = ['*' + N.g.name + '*', whenLong(p.starts_at)].concat(locTxt(p) ? ['📍 ' + locTxt(p)] : []);
  if (fixedGk(p)) L.push('🧤 Goleiros fixos: ' + nameOf(p.fixed_gk[0]) + ' e ' + nameOf(p.fixed_gk[1]));
  p.teams.forEach((t, i) => {
    const c = (p.colors || [])[i] || {n: 'Time ' + (i + 1)}, gks = t.filter(id => posOf(id) === 'GK'), ln = t.filter(id => posOf(id) !== 'GK');
    const ord = o.ordem && p.ordem && p.ordem[i] ? [...p.ordem[i].filter(id => ln.includes(id)), ...ln.filter(id => !p.ordem[i].includes(id))] : ln.sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'pt-BR'));
    L.push('', '*Time ' + c.n + '*'); gks.forEach(id => L.push(nameOf(id) + ' (GK)')); ord.forEach((id, k) => L.push((o.ordem && p.ordem && p.ordem[i] ? (k + 1) + '. ' : '') + nameOf(id)));
  });
  return L.join('\n');
}
const SIL = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#d9dfdc"/><circle cx="32" cy="25" r="12" fill="#8f9a95"/><path d="M9 64c1-15 11-23 23-23s22 8 23 23z" fill="#8f9a95"/></svg>');
// foto no grupo: a escolhida pelo administrador tem prioridade sobre a do perfil
const memPhoto = m => !m ? '' : m.photo_path ? pub('crests', m.photo_path) : m.profiles && m.profiles.photo_path ? pub('avatars', m.profiles.photo_path) : '';
const photoOf = id => memPhoto(N.mem.find(x => x.id === id));
function teamLayout(p, i) {
  const o = opts(), t = p.teams[i], ln = t.filter(id => posOf(id) !== 'GK'), gk = t.filter(id => posOf(id) === 'GK');
  let field = ln.slice(0, o.linha || 6), bench = ln.slice(o.linha || 6); const num = {}, pos = {};
  if (o.ordem && p.ordem && p.ordem[i]) {
    const ord = [...p.ordem[i].filter(id => ln.includes(id)), ...ln.filter(id => !p.ordem[i].includes(id))];
    ord.forEach((id, k) => num[id] = k + 1); field = ord.slice(0, o.linha || 6); bench = ord.slice(o.linha || 6);
  }
  t.forEach(id => pos[id] = posOf(id) || defPos());
  return {gk, field, bench, num, pos};
}
// posições (em % do campo) de um time; top = time de cima
// fileiras do time: até 8 de linha em 2 fileiras (2, 3 ou 4 por fileira); acima disso, 3 fileiras (ex.: 10 → 4-3-3)
function rowsOf(n) {
  if (n <= 8) { const c = n <= 4 ? 2 : n <= 6 ? 3 : 4, R = Math.ceil(n / c); return Array.from({length: R}, (_, k) => Math.min(c, n - k * c)); }
  const R = Math.ceil(n / 4), b = Math.floor(n / R), x = n % R; return Array.from({length: R}, (_, k) => b + (k < x ? 1 : 0));
}
// fileiras por posição: ZAG na frente do goleiro, depois MEI, depois ATA; fileira cheia passa o excedente para a vizinha
function posRows(lay) {
  const F = lay.field, n = F.length; if (!n) return [];
  const RB = ROWBY[N.g && N.g.field_type] || ROWBY.Society, cap = Math.max(...rowsOf(n), N.g && N.g.field_type === 'Campo' ? 4 : 0), rows = [[], [], []];   // no Campo, a linha de defesa comporta 4
  F.forEach(id => { const k = RB.findIndex(r => r.includes(lay.pos[id])); rows[k < 0 ? 1 : k].push(id); });
  const wide = id => lay.pos[id] === 'LAT' || lay.pos[id] === 'ALA', byN = (a, b) => nameOf(a).localeCompare(nameOf(b), 'pt-BR');
  rows.forEach((r, k) => { const w = r.filter(wide).sort(byN), c = r.filter(id => !wide(id)).sort(byN), h2 = Math.ceil(w.length / 2); rows[k] = [...w.slice(0, h2), ...c, ...w.slice(h2)]; });
  for (let guard = 0; guard < 20; guard++) {
    const k = rows.findIndex(r => r.length > cap); if (k < 0) break;
    const to = [k - 1, k + 1, k - 2, k + 2].filter(j => j >= 0 && j < 3 && rows[j].length < cap).sort((a, b) => Math.abs(a - k) - Math.abs(b - k) || rows[a].length - rows[b].length)[0];
    if (to == null) break;
    if (to < k) rows[to].push(rows[k].shift()); else rows[to].unshift(rows[k].pop());
  }
  return rows.filter(r => r.length);
}
const tallOf = lays => lays.some(l => l && posRows(l).length >= 3);
// posições (em % da altura do campo) de um time; top = time de cima
function spots(lay, top) {
  const out = [], Y = y => top ? y : 100 - y, rows = posRows(lay), R = rows.length;
  lay.gk.forEach((id, j) => out.push({id, x: (j + 1) / (lay.gk.length + 1) * 100, y: Y(R >= 3 ? 7.5 : 9)}));
  const y0 = R >= 3 ? 19.5 : 24, y1 = R >= 3 ? 44 : 42;
  rows.forEach((row, k) => { const y = R === 1 ? 30 : y0 + (y1 - y0) * k / (R - 1);
    row.forEach((id, j) => out.push({id, x: (j + 1) / (row.length + 1) * 100, y: Y(y)})); });
  return out;
}
// desenho do campo (grama) ou da quadra (futsal); H = altura na escala em que a largura vale 100
function fieldSvg(H, quadra) {
  const m = H / 2, s = H / 150, line = quadra ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.75)';
  const area = top => quadra
    ? (top ? `<path d="M22 3 A 20 ${20 * s} 0 0 0 78 3"/><line x1="44" y1="1" x2="56" y2="1" stroke-width="1.6"/><circle cx="50" cy="${3 + 18 * s}" r=".7" fill="${line}"/>`
           : `<path d="M22 ${H - 3} A 20 ${20 * s} 0 0 1 78 ${H - 3}"/><line x1="44" y1="${H - 1}" x2="56" y2="${H - 1}" stroke-width="1.6"/><circle cx="50" cy="${H - 3 - 18 * s}" r=".7" fill="${line}"/>`)
    : (top ? `<rect x="25" y="3" width="50" height="${20 * s}"/><rect x="38" y="3" width="24" height="${8 * s}"/>`
           : `<rect x="25" y="${H - 3 - 20 * s}" width="50" height="${20 * s}"/><rect x="38" y="${H - 3 - 8 * s}" width="24" height="${8 * s}"/>`);
  return `<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><g fill="none" stroke="${line}" stroke-width=".6"><rect x="3" y="3" width="94" height="${H - 6}" rx="1"/><line x1="3" y1="${m}" x2="97" y2="${m}"/><circle cx="50" cy="${m}" r="${quadra ? 10 : 12}"/>${area(true)}${area(false)}</g><circle cx="50" cy="${m}" r=".9" fill="${line}"/></svg>`;
}
// 1.25.0: diferença entre os times sorteados e a lista de confirmados de agora
function teamDiff(p) {
  if (!p || !p.teams) return {out: [], inn: []};
  const conf = Object.keys(confPlayers(p)), inT = [...p.teams.flat(), ...(fixedGk(p) || [])];
  return {out: inT.filter(id => !conf.includes(id)), inn: conf.filter(id => !inT.includes(id))};
}
function teamDiffHtml(p) {
  const D = teamDiff(p); if (!D.out.length && !D.inn.length) return '';
  const where = id => { const i = p.teams.findIndex(t => t.includes(id)); if (i < 0) return 'goleiro fixo'; const n = teamLayout(p, i).num[id]; return 'Time ' + ((p.colors || [])[i] || COLORS[i]).n + (n ? ' · nº ' + n : ''); };
  const chip = (id, sub) => `<button class="chip ${N.sel === id ? 'on' : ''}" data-a="n:tsel" data-id="${id}">${esc(nameOf(id))}${sub ? ` <small>· ${esc(sub)}</small>` : ''}</button>`;
  return `<div class="card warnbox"><b>A lista mudou depois do sorteio</b>
    ${D.out.length ? `<div style="margin-top:8px"><small>Saíram da lista e continuam nos times:</small><div class="row" style="gap:6px;margin-top:4px">${D.out.map(id => chip(id, where(id)) + (p.teams.some(t => t.includes(id)) ? `<button class="ghost dng" style="min-height:36px" data-a="n:trm" data-id="${id}">Tirar do time</button>` : '')).join('')}</div></div>` : ''}
    ${D.inn.length ? `<div style="margin-top:8px"><small>Entraram na lista e ainda não estão em nenhum time:</small><div class="row" style="gap:6px;margin-top:4px">${D.inn.map(id => chip(id)).join('')}</div></div>` : ''}
    <small style="display:block;margin-top:8px">${D.inn.length && D.out.length ? 'Para colocar no lugar: toque em quem entrou e depois em quem saiu (aqui ou no campinho). Ele fica no mesmo time e com o mesmo número.' : D.inn.length ? 'Toque em quem entrou e depois em "+ Mover para cá" no time escolhido, ou sorteie de novo.' : 'Toque em "Tirar do time" ou coloque outro jogador no lugar.'}</small></div>`;
}
function fieldHtml(p, adm) {
  const o = opts(), T = p.teams, gone = adm ? teamDiff(p).out : [];
  const pl = (id, c, num, sm) => { const ph = photoOf(id), sel = adm && N.sel === id, tag = adm ? 'button' : 'div';
    return `<${tag} class="fp${sm ? ' sm' : ''}${sel ? ' sel' : ''}${gone.includes(id) ? ' gone' : ''}" ${adm ? `data-a="n:tsel" data-id="${id}"` : ''} style="--tc:${c}"><span class="fpi"><img src="${esc(ph || SIL)}" alt="" onerror="this.src='${SIL}'"><b class="fpos">${esc(posOf(id) || defPos())}</b>${num ? `<i style="background:${c};color:${ink(c)}" aria-label="troca ${num}">${num}</i>` : ''}</span><span class="fpn">${esc(nameOf(id))}</span></${tag}>`; };
  const head = i => { const c = (p.colors || [])[i] || COLORS[i], t = T[i], avg = t.length ? (t.reduce((s, id) => s + notaS(id), 0) / t.length).toFixed(1).replace('.', ',') : '–';
    return `<div class="fh" style="--tc:${hex6(c.c)}"><span class="fdot" style="background:${hex6(c.c)}"></span><b>Time ${esc(c.n)}</b> <small>${t.length} jogadores${adm ? ' · nota média ' + avg : ''}</small>
    ${adm ? `<div class="swrow">${COLORS.map((cc, k) => `<button class="sw ${c.c === cc.c ? 'on' : ''}" style="background:${cc.c}" data-a="n:tcor" data-t="${i}" data-k="${k}" aria-label="Cor ${cc.n}"></button>`).join('')}</div>${N.sel && !t.includes(N.sel) && !gone.includes(N.sel) ? `<div class="row" style="margin:4px 0 2px"><button class="pc" data-a="n:tmove" data-t="${i}">+ Mover para cá</button></div>` : ''}` : ''}</div>`; };
  const bench = (i, lay) => lay.bench.length ? `<div class="bench"><small>Banco</small>${lay.bench.map(id => pl(id, hex6(((p.colors || [])[i] || {}).c), lay.num[id], 1)).join('')}</div>` : '';
  const half = (i, top, only) => { const lay = teamLayout(p, i), c = hex6(((p.colors || [])[i] || {}).c); return {lay, html: spots(lay, top).map(sp => `<div class="fs" style="left:${sp.x}%;top:${only ? sp.y * 2 : sp.y}%">${pl(sp.id, c, lay.num[sp.id])}</div>`).join('')}; };
  let h = '';
  for (let i = 0; i < T.length; i += 2) {
    const only = i + 1 >= T.length, A = half(i, true, only), B = only ? null : half(i + 1, false);
    const tall = tallOf([A.lay, B && B.lay]), H = tall ? 178 : 150, q = isQuadra();
    h += head(i) + bench(i, A.lay) + `<div class="field${B ? '' : ' halfonly'}${tall ? ' tall' : ''}${' tf-' + turf()}">${B ? fieldSvg(H, q) : ''}${A.html}${B ? B.html : ''}</div>` + (B ? bench(i + 1, B.lay) + head(i + 1) : '');
  }
  return `<div class="fwrap">${h}</div>`;
}
function teamsHtml(p, adm) {
  if (!p.teams) return '';
  setTimeout(() => prepImg(p), 50);
  return `<h2>Times${adm ? '' : ' sorteados'}</h2>${adm ? `<small>Toque em dois jogadores de times diferentes para trocá-los de time (cada um fica com o número do outro).${opts().ordem ? ' No mesmo time, toque em dois jogadores (inclusive do banco) para trocar a ordem deles.' : ' No mesmo time, toque num titular e num reserva para escolher quem começa.'}</small>` : ''}` + (fixedGk(p) ? `<div class="note">🧤 <b>Goleiros fixos:</b> ${esc(nameOf(p.fixed_gk[0]))} (lado 1) e ${esc(nameOf(p.fixed_gk[1]))} (lado 2). Ficam no gol e defendem o time que estiver jogando daquele lado.</div>` : '') + fieldHtml(p, adm) + teamsHtmlRest(p, adm);
}
function teamsHtmlRest(p, adm) {
  const o = opts(); let h = '';
  h += `<div class="row" style="margin:8px 0"><button class="sp pri" data-a="n:tshare">📤 Compartilhar</button><button class="sp" data-a="n:tdown">⬇ Baixar imagem</button><button class="sp" data-a="n:tcopy">📋 Copiar lista</button></div>${adm && o.ordem && hasBench(p) ? '<button style="width:100%" data-a="n:treord">Reordenar trocas</button>' : ''}`;
  return h;
}
// início das partidas (topo da aba Sorteio)
function startHtml(p) {
  if (!p.teams) return `<h2>Iniciar partida</h2><button class="pri big" style="width:100%" disabled>▶ Iniciar partida</button><small>Sorteie os times abaixo para liberar.</small>`;
  const pairs = []; for (let i = 0; i < p.teams.length; i++) for (let j = i + 1; j < p.teams.length; j++) pairs.push([i, j]);
  return `<h2>Iniciar partida</h2>` + (p.teams.length === 3 ? rodSetup(p, pairs) : pairs.map(([i, j]) => `<button class="pri big" style="width:100%;margin:4px 0" data-a="n:lstart" data-i="${i}" data-j="${j}">▶ ${esc(p.colors[i].n)} × ${esc(p.colors[j].n)}</button>`).join(''));
}
// publicação dos times para os jogadores
function publishHtml(p) {
  if (!p.teams) return '';
  return p.teams_published ? `<div class="note">📢 <b>Times publicados.</b> Todos do grupo veem os times no app.</div>`
    : `<div class="card warnbox"><b>Só os administradores estão vendo estes times.</b><br><small>Quando estiverem prontos, publique: os jogadores passam a ver os times e quem está confirmado recebe um aviso.</small><button class="sec" style="width:100%;margin-top:8px" data-a="n:tpub">📢 Publicar times</button></div>`;
}
// pelada em andamento (só pode haver uma)
const openPel = () => N.pel.find(x => x.id === N.pid && x.status === 'ativa') || N.pel.find(x => x.status === 'ativa');
function sorTab() {
  const adm = isAdm(), p = openPel();
  if (!p) return '<div class="note">Nenhuma pelada em andamento.</div>';
  let h = liveCards() + `<div class="card pcard"><div class="big2">${esc(whenLong(p.starts_at))}</div>${locHtml(p)}<small>${N.pres.filter(inGame).length} confirmados</small></div>`;
  const held = N.pres.filter(r => r.status === 'confirmado' && r.hold_until);
  if (held.length) h += `<div class="note">💰 ${held.map(r => esc(memName(r.member_id))).join(', ')} ${held.length > 1 ? 'estão reservados' : 'está reservado'} aguardando pagamento e ${held.length > 1 ? 'ficam' : 'fica'} fora do sorteio até o pagamento ser confirmado.</div>`;
  if (!adm && canLive()) return h + (p.teams && p.teams_published ? `<div class="note">📡 Você pode fazer o ao vivo: inicie a partida e marque os lances. O sorteio continua com os administradores.</div>` + startHtml(p) + teamsHtml(p, false) : '<div class="note">Os times ainda não foram publicados. O ao vivo começa depois que um administrador publicar os times.</div>');
  if (!adm) return h + (p.teams && p.teams_published ? teamsHtml(p, false) : '<div class="note">Os times ainda não foram publicados.</div>');
  h += startHtml(p);
  if (N.pres.some(inGame)) h += sorteioHtml(p); else h += '<div class="note">Ninguém confirmado ainda para sortear.</div>';
  return h + publishHtml(p) + (p.teams ? teamDiffHtml(p) : '') + teamsHtml(p, true);
}
const imgCache = {};
function loadImg(url) {
  if (!url) return Promise.resolve(null);
  if (imgCache[url]) return imgCache[url];
  return imgCache[url] = new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = url; });
}
async function drawTeams(p) {
  const T = p.teams, W = 1080, pad = 40, FW = W - pad * 2, halves = T.length >= 2 ? 2 : 1;
  const lays = T.map((t, i) => teamLayout(p, i)), benchH = i => lays[i] && lays[i].bench.length ? 120 : 0, headH = 64;
  const tall = tallOf(lays), RAT = tall ? 1.78 : 1.5, quadra = isQuadra(), TF = turf(), FH = Math.round(FW * RAT * (halves === 2 ? 1 : 0.5)), H3 = Math.round(FW * RAT / 2);
  const extra = T.length === 3 ? headH + benchH(2) + H3 + 30 : 0;
  const H = 150 + headH + benchH(0) + FH + benchH(1) + (T.length >= 2 ? headH : 0) + extra + 70 + 56;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const F = (w, sz) => `${w} ${sz}px Inter, system-ui, sans-serif`;
  x.fillStyle = '#0B192C'; x.fillRect(0, 0, W, H);
  const crest = N.g.crest_path ? await loadImg(pub('crests', N.g.crest_path)) : null;
  let tx = pad;
  if (crest) { x.save(); x.beginPath(); x.arc(pad + 48, 75, 48, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip(); const k = Math.min(80 / crest.width, 80 / crest.height); x.drawImage(crest, pad + 48 - crest.width * k / 2, 75 - crest.height * k / 2, crest.width * k, crest.height * k); x.restore(); tx = pad + 116; }
  x.fillStyle = '#fff'; x.font = F(800, 44); x.textBaseline = 'alphabetic'; x.fillText(N.g.name, tx, 68);
  x.fillStyle = '#94A3B8'; { const st = whenLong(p.starts_at) + (locTxt(p) ? ' · ' + locTxt(p) : ''), mw = W - tx - pad; let fz = 30; x.font = F(600, fz); while (fz > 20 && x.measureText(st).width > mw) { fz -= 2; x.font = F(600, fz); } x.fillText(st, tx, 112); }
  const sil = await loadImg(SIL);
  const photos = {}; await Promise.all(T.flat().map(async id => { photos[id] = (await loadImg(photoOf(id))) || sil; }));
  const player = (id, cx, cy, r, c, num, nameSz) => {
    x.save(); x.beginPath(); x.arc(cx, cy, r + 9, 0, 7); x.fillStyle = '#fff'; x.fill();
    x.beginPath(); x.arc(cx, cy, r + 6, 0, 7); x.fillStyle = c; x.fill();
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); const im = photos[id];
    if (im) { const s2 = Math.min(im.width, im.height); x.drawImage(im, (im.width - s2) / 2, (im.height - s2) / 2, s2, s2, cx - r, cy - r, r * 2, r * 2); } x.restore();
    { const ps = posOf(id) || defPos(), fs = Math.round(r * .34); x.font = F(800, fs); const tw = x.measureText(ps).width + fs * .8, ph2 = fs * 1.45, px = cx - r * .72 - tw / 2, py = cy - r * .95;
      x.beginPath(); x.roundRect ? x.roundRect(px, py, tw, ph2, ph2 / 2) : x.rect(px, py, tw, ph2); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 3; x.strokeStyle = c; x.stroke();
      x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ps, px + tw / 2, py + ph2 / 2 + 1); }
    if (num) { x.beginPath(); x.arc(cx + r * .82, cy + r * .7, r * .34, 0, 7); x.fillStyle = c; x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = ink(c); x.font = F(800, Math.round(r * .38)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(num, cx + r * .82, cy + r * .72); }
    let nm = nameOf(id); x.font = F(800, nameSz); x.textAlign = 'center'; x.textBaseline = 'top';
    while (x.measureText(nm).width > r * 3.4 && nm.length > 4) nm = nm.slice(0, -2) + '…';
    x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = 'rgba(0,0,0,.55)'; x.strokeText(nm, cx, cy + r + 20); x.fillStyle = '#fff'; x.fillText(nm, cx, cy + r + 20); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  };
  const headRow = (i, y) => { const c = (p.colors || [])[i] || COLORS[i]; x.beginPath(); x.arc(pad + 16, y + 30, 16, 0, 7); x.fillStyle = hex6(c.c); x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke();
    x.fillStyle = '#fff'; x.font = F(800, 36); x.fillText('Time ' + c.n, pad + 46, y + 43); return y + headH; };
  const benchRow = (i, y) => { const L = lays[i]; if (!L.bench.length) return y; const c = hex6(((p.colors || [])[i] || {}).c);
    x.fillStyle = '#94A3B8'; x.font = F(700, 24); x.fillText('BANCO', pad, y + 58); L.bench.forEach((id, k) => player(id, pad + 170 + k * 150, y + 40, 32, c, L.num[id], 22)); return y + benchH(i); };
  const field = (y, h, list) => {
    const C0 = {quadra: ['#2b6cb0', '#245d99'], preto: ['#262928', '#1a1c1b'], verde: ['#2f8f46', '#24763a'], natural: ['#3d9638', '#2c742a']}[TF];
    const g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, C0[0]); g.addColorStop(1, C0[1]); x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(pad, y, FW, h, 18) : x.rect(pad, y, FW, h); x.fill();
    x.save(); x.clip();
    if (TF === 'natural') {   // faixas de corte mais marcadas + textura de grama (sempre igual, para a imagem não mudar a cada geração)
      for (let k = 0; k < 14; k++) if (k % 2) { x.fillStyle = 'rgba(0,40,0,.16)'; x.fillRect(pad, y + k * h / 14, FW, h / 14); }
      let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 9000; k++) { const px = pad + rnd() * FW, py = y + rnd() * h, l = 4 + rnd() * 7;
        x.strokeStyle = rnd() < .5 ? 'rgba(255,255,210,.07)' : 'rgba(0,30,0,.12)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - .5) * 3, py - l); x.stroke(); }
    } else if (TF !== 'quadra') for (let k = 0; k < 10; k++) { if (k % 2) { x.fillStyle = TF === 'preto' ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.05)'; x.fillRect(pad, y + k * h / 10, FW, h / 10); } }
    x.restore();
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 4; const X = v => pad + v / 100 * FW, Y = v => y + v / 100 * h, full = list.length === 2;
    x.strokeRect(X(3), Y(2), X(97) - X(3), Y(full ? 98 : 100) - Y(2));
    if (full) { x.beginPath(); x.moveTo(X(3), Y(50)); x.lineTo(X(97), Y(50)); x.stroke(); x.beginPath(); x.arc(X(50), Y(50), FW * .12, 0, 7); x.stroke(); }
    const bh = (full ? 13 : 26) / 100 * h * 1.5 / RAT, sh = (full ? 5 : 10) / 100 * h * 1.5 / RAT, bot = Y(full ? 98 : 100);
    if (quadra) { const rx = FW * .28, ry = bh * 1.05;
      x.beginPath(); x.ellipse(X(50), Y(2), rx, ry, 0, 0, Math.PI); x.stroke();
      if (full) { x.beginPath(); x.ellipse(X(50), bot, rx, ry, 0, Math.PI, 2 * Math.PI); x.stroke(); } }
    else { x.strokeRect(X(25), Y(2), X(75) - X(25), bh); x.strokeRect(X(38), Y(2), X(62) - X(38), sh);
      if (full) { x.strokeRect(X(25), bot - bh, X(75) - X(25), bh); x.strokeRect(X(38), bot - sh, X(62) - X(38), sh); } }
    list.forEach(([i, top]) => { const c = hex6(((p.colors || [])[i] || {}).c), L = lays[i];
      spots(L, top).forEach(sp => { const yy = full ? sp.y : (top ? sp.y * 2 : (sp.y - 50) * 2); player(sp.id, X(sp.x), Y(yy) - 16, 52, c, L.num[sp.id], 28); }); });
  };
  let y = 150;
  y = headRow(0, y); y = benchRow(0, y);
  if (T.length >= 2) { field(y, FH, [[0, true], [1, false]]); y += FH; y = benchRow(1, y); y = headRow(1, y); }
  else { field(y, FH, [[0, true]]); y += FH; }
  if (T.length === 3) { y += 30; y = headRow(2, y); y = benchRow(2, y); field(y, H3, [[2, true]]); y += H3; }
  await stamp(x, W, H - 34);
  return await new Promise(r => cv.toBlob(r, 'image/png'));
}
const imgKey = p => JSON.stringify([N.g && N.g.field_type, turf(), p.id, p.teams, p.colors, p.ordem, opts(), (p.teams || []).flat().map(photoOf), N.g && N.g.crest_path]);
async function prepImg(p) {
  if (!p || !p.teams) return; const k = imgKey(p);
  if (N.timg && N.timg.key === k) return; if (N.tprep === k) return; N.tprep = k;
  try { const blob = await drawTeams(p); N.timg = {key: k, blob}; } catch (e) { console.error(e); } finally { if (N.tprep === k) N.tprep = null; }
}
async function downTeams(p) {
  const k = imgKey(p); let blob = N.timg && N.timg.key === k ? N.timg.blob : null;
  if (!blob) { toast('Preparando a imagem…'); try { blob = await drawTeams(p); N.timg = {key: k, blob}; } catch (e) { return toast('Não foi possível gerar a imagem'); } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'times-' + spParts(p.starts_at).d + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Imagem baixada');
}
async function shareTeams(p) {
  const text = teamList(p), k = imgKey(p);
  let blob = N.timg && N.timg.key === k ? N.timg.blob : null;
  if (!blob) { toast('Preparando a imagem…'); try { blob = await drawTeams(p); N.timg = {key: k, blob}; } catch (e) { blob = null; } }
  if (blob) {
    const file = new File([blob], 'times-' + spParts(p.starts_at).d + '.png', {type: 'image/png'});
    if (navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], text}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Imagem baixada. A lista foi copiada para colar junto.'); } catch (e) {}
  }
  copyText(text);
}
// goleiros confirmados decidem quantos times dá para sortear (um goleiro por time)
function gkRule(p) {
  const g = Object.values(confPlayers(p)).filter(x => x.pos === 'GK').length;
  if (g === 1) return {g, teams: [], msg: 'Só 1 goleiro confirmado. Para sortear, confirme mais um goleiro (dá para adicionar um avulso ou um goleiro de aluguel).'};
  if (g === 2) return {g, teams: [2, 3], fix: true};
  if (g === 3) return {g, teams: [3]};
  if (g > 3) return {g, teams: [], msg: g + ' goleiros confirmados. O sorteio aceita 2 ou 3 times, um goleiro em cada. Mude a posição de algum goleiro nesta pelada para jogar na linha.'};
  return {g, teams: [2, 3]};
}
function sorteioHtml(p) {
  const conf = N.pres.filter(inGame).length, G = gkRule(p), nt0 = N.nt || (p.teams ? p.teams.length : 2), nt = G.teams.includes(nt0) ? nt0 : (G.teams[0] || nt0);
  if (G.msg) return `<h2>Sorteio de times</h2><div class="note">🧤 ${esc(G.msg)}</div>`;
  return `<h2>Sorteio de times</h2><div class="row"><label for="ntsel" style="margin:0">Times</label><select id="ntsel" style="width:auto" data-np="nt" ${G.teams.length < 2 ? 'disabled' : ''}>${G.teams.map(v => `<option value="${v}" ${nt === v ? 'selected' : ''}>${v}</option>`).join('')}</select><button class="${p.teams ? 'sec ' : 'pri '}sp" data-a="n:tdraw" ${conf < nt * 2 ? 'disabled' : ''}>${p.teams ? 'Sortear de novo' : 'Sortear times'}</button></div>${G.g === 2 ? `<small>2 goleiros confirmados: com 2 times, um em cada; com 3 times, os goleiros ficam fixos, um em cada lado, e defendem quem estiver jogando.</small><br>` : G.g === 3 ? '<small>3 goleiros confirmados: 3 times, um goleiro em cada.</small><br>' : ''}
  <small>Usa os confirmados. Equilibra por posição e nota, espalha os avulsos${opts().hist ? ' e evita repetir os times dos últimos jogos' : ''}. Na ordem de trocas, quem começa no banco primeiro são os avulsos, depois os mensalistas com mensalidade atrasada que foram liberados. Opções em Ajustes.</small>`;
}

/* ---------- partida ao vivo (aparelho que registra) ---------- */
function startLive(p, i, j) {
  if (N.live && N.live.status !== 'fim') { toast('Já existe uma partida em andamento neste aparelho'); return goLive(); }
  const info = {nm: {}, ps: {}, ord: {}}, o = opts(), fx = fixedGk(p);
  [...p.teams[i], ...p.teams[j], ...(fx || [])].forEach(id => { info.nm[id] = nameOf(id); info.ps[id] = posOf(id); });
  if (o.ordem && p.ordem) [i, j].forEach(t => (p.ordem[t] || []).forEach((id, k) => info.ord[id] = k + 1));
  const inj = injPel(p.id).filter(id => p.teams[i].includes(id) || p.teams[j].includes(id));
  if (inj.length) { info.injPre = inj; info.inj = inj.slice(); info.injSide = {}; inj.forEach(id => info.injSide[id] = p.teams[i].includes(id) ? 'a' : 'b'); }
  N.live = {linha: o.ordem && p.ordem ? (o.linha || 6) : null, nl: o.linha || 6, id: uuid4(), gid: N.gid, gname: N.g.name, pid: p.id, a: p.teams[i].filter(id => !inj.includes(id)).concat(fx ? [fx[0]] : []), b: p.teams[j].filter(id => !inj.includes(id)).concat(fx ? [fx[1]] : []), na: p.colors[i].n, nb: p.colors[j].n, ca: hex6(p.colors[i].c), cb: hex6(p.colors[j].c),
    mode: N.g.record_mode || 'completo', counts: true, alarm: N.g.alarm_seconds ? N.g.alarm_seconds / 60 : (N.g.alarm_minutes || null), start: null, ev: [], step: null, cf: false, lastAlarm: 0, info, shift: shiftOf(p)};
  saveLive(); pushQ({t: 'm', row: liveRow()}); goLive();
}
// pelada de data passada: os horários da partida ficam no dia da pelada
const shiftOf = p => { const t = new Date(p.starts_at).getTime(); return t < Date.now() - 6 * 3600e3 ? t - Date.now() : 0; };
const lnow = (ms) => new Date((ms || Date.now()) + ((N.live && N.live.shift) || 0)).toISOString();
const liveRow = (extra) => { const L = N.live; return Object.assign({id: L.id, group_id: L.gid, pelada_id: L.pid, status: 'andamento', mode: L.mode, counts: L.counts,
  started_at: L.start ? lnow(L.start) : null, ended_at: null, team_a: L.a, team_b: L.b, name_a: L.na, name_b: L.nb, color_a: L.ca, color_b: L.cb, info: L.info, created_by: N.uid}, extra || {}); };
const evRow = e => ({id: e.id, partida_id: N.live.id, group_id: N.live.gid, kind: e.kind, side: e.side, member_id: e.member_id || null, assist_id: e.assist_id || null, at: e.at});
function goLive() { unsubscribe(); unsubscribe2(); N.v = 'live'; draw(); keepAwake(); }
async function keepAwake() { try { if (N.v === 'live' && N.live && N.live.start && navigator.wakeLock && document.visibilityState === 'visible') N.wl = await navigator.wakeLock.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', keepAwake);
function alarmOn(min, msg) {
  alarmOff();
  N.alarm = {min, msg, t0: Date.now()};
  beep(); N.alarmT = setInterval(() => { if (!N.alarm || Date.now() - N.alarm.t0 > 120000) return alarmOff(); beep(); }, 1600);
  if (N.v !== 'live' && N.live) goLive(); else draw();
}
function alarmOff() { clearInterval(N.alarmT); N.alarmT = null; const had = !!N.alarm; N.alarm = null; try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(0); } catch (e) {} if (had) draw(); }
function beep() {
  try {
    const ac = N.ac || (N.ac = new (window.AudioContext || window.webkitAudioContext)()); if (ac.state === 'suspended') ac.resume();
    [0, 0.35, 0.7].forEach(t => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 880; g.gain.value = 0.25;
      o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.22); });
  } catch (e) {}
  try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) {}
}
setInterval(() => {
  const L = N.live;
  if (L && L.start) {
    const el = document.getElementById('lclock'); if (el) el.textContent = tPer(L) ? fmtT(tMs(L)) : fmtT((L.endAt || Date.now()) - L.start);
    if (L.rod && !L.rod.end && !L.rod.noTime && Date.now() - L.start >= L.rod.mins * 60000) rodEnd('tempo');
    if (L.alarm && !L.rod && tPer(L)) { const P = tPer(L), k = Math.floor(tMs(L) / (L.alarm * 60000)), key = P.length * 1000 + k; if (k > 0 && tRun(L) && key > (L.lastAlarm || 0)) { L.lastAlarm = key; saveLive(); alarmOn(k * L.alarm, null); } }
    else if (L.alarm && !L.rod) { const k = Math.floor((Date.now() - L.start) / (L.alarm * 60000)); if (k > (L.lastAlarm || 0)) { L.lastAlarm = k; saveLive();
      // 1.16.1: o alarme é das trocas; se nenhum time tem banco (desde o início ou por machucados), não toca. Volta a tocar quando algum time voltar a ter banco.
      const msg = trocaMsg(L, k); if (isOpp(L)) alarmOn(k * L.alarm, null); else if (msg || (!hasOrd(L) && benchOn(L))) alarmOn(k * L.alarm, msg); } }
  }
  document.querySelectorAll('[data-since]').forEach(e => { e.textContent = fmtT(Date.now() - Number(e.dataset.since)); });
}, 500);

// Fila das trocas: sai quem está em campo há mais tempo, entra quem está fora há mais tempo.
// Trocas antecipadas (L.subs) e machucados entram na conta; sem elas, a sequência é a mesma da ordem do sorteio.
function rotation(team, L, k) {
  const ln = team.filter(id => L.info.ps[id] !== 'GK'), num = ln.filter(id => L.info.ord[id]).sort((a, b) => L.info.ord[a] - L.info.ord[b]);
  const pre = L.info.injPre || [], late = L.info.late || [];
  const base = [...num, ...ln.filter(id => !L.info.ord[id])].filter(id => !pre.includes(id));
  const all = base.filter(id => !late.includes(id)).concat(base.filter(id => late.includes(id))), n = L.linha || 6;
  let field = all.slice(0, n), bench = all.slice(n);
  const inj = [], subs = (L.subs || []).filter(x => team.includes(x.out || x.back));
  const man = i => subs.filter(x => x.sk === i && !x.fix).forEach(x => {
    if (x.back) { const j = inj.indexOf(x.back); if (j >= 0) { inj.splice(j, 1); bench.push(x.back); } return; }
    if (!field.includes(x.out) || !bench.includes(x.inn)) return;
    field = field.filter(id => id !== x.out); bench = bench.filter(id => id !== x.inn); field.push(x.inn);
    if (x.inj) inj.push(x.out); else bench.push(x.out); });
  const step = () => { const B = Math.min(bench.length, field.length); if (!B) return; const out = field.splice(0, B), inn = bench.splice(0, B); field.push(...inn); bench.push(...out); };
  // "Saiu outro?" no alarme: quem saiu de verdade vai para o banco no lugar do previsto, que continua em campo como o próximo a sair
  const fix = i => subs.filter(x => x.fix && x.ak === i).forEach(x => { const a = field.indexOf(x.out), b = bench.indexOf(x.planned); if (a < 0 || b < 0) return; field[a] = x.planned; bench[b] = x.out; field.splice(field.indexOf(x.planned), 1); field.unshift(x.planned); });
  for (let i = 0; i < k; i++) { man(i); step(); fix(i + 1); }
  man(k);
  const B = Math.min(bench.length, field.length);
  return {field, bench, inj, B, next: B ? {out: field.slice(0, B), inn: bench.slice(0, B)} : null};
}
const alarmK = L => L.start && L.alarm ? Math.floor(((L.endAt || Date.now()) - L.start) / (L.alarm * 60000)) : 0;
const injOf = L => [...rotation(L.a, L, alarmK(L)).inj, ...rotation(L.b, L, alarmK(L)).inj, ...(L.info.injPre || [])];
// machucados da pelada: guardados no aparelho e na partida (info.inj); vale o registro mais recente
const IKEY = 'dazum_inj';
const injSave = L => { try { const m = JSON.parse(localStorage.getItem(IKEY) || '{}'); m[L.pid] = {ids: injOf(L), t: Date.now()}; localStorage.setItem(IKEY, JSON.stringify(m)); } catch (e) {} };
const injPel = pid => { let loc = null; try { loc = JSON.parse(localStorage.getItem(IKEY) || '{}')[pid] || null; } catch (e) {}
  const last = N.parts.filter(x => x.pelada_id === pid && x.info && x.info.inj).sort((a, b) => new Date(b.started_at || b.created_at) - new Date(a.started_at || a.created_at))[0];
  const lt = last ? new Date(last.started_at || last.created_at).getTime() : 0;
  return loc && loc.t >= lt ? loc.ids : last ? last.info.inj : []; };
// tempo em minutos (pode ter fração) → "8:30"
const mmss = m => { const t = Math.round(m * 60); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const minTxt = m => Math.abs(m - Math.round(m)) < 1e-9 ? m + (m === 1 ? ' minuto' : ' minutos') : mmss(m);
function trocasHtml(L) {
  if (!L.linha || !Object.keys(L.info.ord || {}).length) return '';
  const nm = id => L.info.nm[id] || nameOf(id);
  const k = alarmK(L), act = L.start && !L.endAt, nextAt = L.alarm ? (k + 1) * L.alarm : null;
  const box = (side, ids, nmT, c) => { const r = rotation(ids, L, k), sty = `--tc:${c};background:${c};color:${ink(c)}`;
    return `<div class="card team" style="--tc:${c}"><b>${esc(nmT)}</b>
    ${r.next ? `<div style="margin-top:4px">${nextAt && act ? `<small>Troca aos ${mmss(nextAt)}</small><br>` : ''}<span class="nxo">${r.next.out.length > 1 ? 'Saem' : 'Sai'} ${r.next.out.map(id => esc(nm(id))).join(', ')}</span></div>` : '<div><small>Sem banco</small></div>'}
    ${r.inj.length ? `<div><small>🤕 ${r.inj.map(id => `${esc(nm(id))} <button class="lnk" data-a="n:swback" data-id="${id}">voltou</button>`).join(' · ')}</small></div>` : ''}
    <div class="row" style="margin-top:8px;gap:6px">${act && r.bench.length ? `<button class="swb sp" style="${sty}" data-a="n:sws" data-v="${side}">🔁 Troca</button>` : ''}<button class="sp" data-a="n:ordv" data-v="${side}">Ver ordem</button></div></div>`; };
  const pre = L.info.injPre || [];
  let h = `<h3>Trocas</h3><div class="${isOpp(L) ? '' : 'cols'}">${box('a', L.a, L.na, L.ca)}${isOpp(L) ? '' : box('b', L.b, L.nb, L.cb)}</div>${pre.length ? `<p><small>🤕 Fora desta partida (machucado antes): ${pre.map(id => `${esc(nm(id))} <button class="lnk" data-a="n:swback" data-id="${id}">voltou a jogar</button>`).join(' · ')}</small></p>` : ''}`;
  // pop-up "Ver ordem"
  if (N.ordv) { const side = N.ordv, ids = side === 'a' ? L.a : L.b, c = side === 'a' ? L.ca : L.cb, r = rotation(ids, L, k), gk = ids.filter(id => L.info.ps[id] === 'GK');
    const n = id => (L.info.ord[id] ? L.info.ord[id] + '. ' : '') + nm(id);
    h += `<div class="ov" style="z-index:35"><div class="box" style="max-width:420px"><div class="th" style="background:${c};color:${ink(c)};border-radius:10px;padding:8px 10px;font-weight:800">${esc(side === 'a' ? L.na : L.nb)} · ordem das trocas</div>
      ${gk.length ? `<p><small>🧤 ${gk.map(id => esc(nm(id))).join(', ')}</small></p>` : ''}
      <p><b>Em ${cq()}</b><br>${r.field.map(id => esc(n(id))).join('<br>')}</p>${r.bench.length ? `<p><b>Banco</b> <small>(entra primeiro quem está fora há mais tempo)</small><br>${r.bench.map(id => esc(n(id))).join('<br>')}</p>` : ''}
      ${r.inj.length ? `<p><b>🤕 Machucado</b><br>${r.inj.map(id => esc(nm(id))).join('<br>')}</p>` : ''}<small>O número é a ordem do sorteio. Sai primeiro quem está em ${cq()} há mais tempo.</small>
      <button style="width:100%;margin-top:12px" data-a="n:ordx">Fechar</button></div></div>`; }
  // pop-up da troca
  const W = N.lsw; if (W && act) { const side = W.side, ids = side === 'a' ? L.a : L.b, c = side === 'a' ? L.ca : L.cb, r = rotation(ids, L, k);
    const inn = W.inn && r.bench.includes(W.inn) ? W.inn : r.bench[0];
    h += `<div class="ov" style="z-index:35"><div class="box" style="max-width:420px"><div class="th" style="background:${c};color:${ink(c)};border-radius:10px;padding:8px 10px;font-weight:800">🔁 Troca · ${esc(side === 'a' ? L.na : L.nb)}</div>
      <p style="margin:12px 0 6px"><b>Quem saiu?</b></p><div class="chips">${r.field.map(id => `<button class="chip ${W.out === id ? 'on' : ''}" data-a="n:swo" data-id="${id}">${esc(nm(id))}</button>`).join('')}</div>
      ${r.bench.length > 1 ? `<p style="margin:12px 0 6px"><b>Quem entrou?</b></p><div class="chips">${r.bench.map(id => `<button class="chip ${inn === id ? 'on' : ''}" data-a="n:swin" data-id="${id}">${esc(nm(id))}</button>`).join('')}</div>` : `<p style="margin:12px 0 0"><small>Entra: <b>${esc(nm(inn))}</b></small></p>`}
      <label style="display:flex;gap:8px;align-items:center;font-weight:400;margin-top:12px"><input type="checkbox" data-np="swinj" ${W.inj ? 'checked' : ''}> 🤕 Saiu machucado <small>(não volta mais nesta pelada)</small></label>
      <div class="row" style="margin-top:14px"><button class="sp" data-a="n:swx">Cancelar</button><button class="sp pri" data-a="n:swok" ${W.out ? '' : 'disabled'}>Confirmar</button></div></div></div>`; }
  return h;
}
// "Saiu outro?": corrigir no próprio aviso quem saiu de verdade
function altFix(x) {
  const L = N.live, F = N.afix; if (!L || !x.side || !x.ids) return '';
  const nm = id => L.info.nm[id] || nameOf(id);
  if (!F || F.side !== x.side) return `<button class="lnk afo" data-a="n:afo" data-v="${x.side}">Saiu outro?</button>`;
  if (!F.planned) return `<div class="afp"><small>Quem ficou em campo?</small>${x.ids.map(id => `<button class="chip" data-a="n:afp" data-id="${id}">${esc(nm(id))}</button>`).join('')}<button class="lnk" data-a="n:afx">cancelar</button></div>`;
  const k = Math.round(N.alarm.min / L.alarm), team = x.side === 'a' ? L.a : L.b;
  const cand = rotation(team, L, k).field.filter(id => !x.inn.includes(id));
  return `<div class="afp"><small>Quem saiu no lugar de ${esc(nm(F.planned))}?</small>${cand.map(id => `<button class="chip" data-a="n:afr" data-id="${id}">${esc(nm(id))}</button>`).join('')}<button class="lnk" data-a="n:afx">cancelar</button></div>`;
}
// com ordem de trocas o app sabe quem está no banco; sem ela, o alarme é só um cronômetro e toca sempre
const hasOrd = L => !!(L.linha && Object.keys(L.info.ord || {}).length);
// algum time tem banco agora? Com ordem de trocas, pela fila; sem ordem (grupo sem ordem de trocas, ou ninguém no banco no sorteio),
// contando os jogadores de linha de cada time contra os jogadores de linha em campo dos Ajustes (L.nl, guardado ao iniciar).
// Partida iniciada antes da 1.16.1 (sem L.nl): não dá para saber e conta como sim.
const benchOn = L => { if (hasOrd(L)) { const k = alarmK(L); return rotation(L.a, L, k).B > 0 || rotation(L.b, L, k).B > 0; }
  if (!L.nl) return true; const pre = L.info.injPre || [], ln = t => t.filter(id => L.info.ps[id] !== 'GK' && !pre.includes(id)).length;
  return ln(L.a) > L.nl || ln(L.b) > L.nl; };
function trocaMsg(L, k) {
  if (!hasOrd(L)) return null;
  const nm = id => L.info.nm[id] || nameOf(id);
  const T = [['a', L.a, L.na, L.ca], ['b', L.b, L.nb, L.cb]].map(([side, ids, t, c]) => { const r = rotation(ids, L, k - 1); return r.next ? {side, t, c, ids: r.next.out.slice(), inn: r.next.inn.slice(), out: r.next.out.map(nm)} : null; }).filter(Boolean);
  return T.length ? T : null;
}
function liveView() {
  const L = N.live; if (!L) return null;
  const nm = id => L.info.nm[id] || nameOf(id), [sa, sb] = score(L.ev), on = !!L.start;
  const sty = c => `--tc:${c};background:${c};color:${ink(c)}`;
  const gkOf = ids => ids.filter(id => L.info.ps[id] === 'GK');
  let h = `<header><button class="ib" data-a="n:lexit" aria-label="Sair">‹</button><h1>Ao vivo · ${esc(L.gname || '')}</h1></header><main class="wide">
  <div class="clock"><b id="lclock">${on ? (tPer(L) ? fmtT(tMs(L)) : fmtT((L.endAt || Date.now()) - L.start)) : '00:00'}</b>${on ? `<small>${tPer(L) ? (L.info.tBrk ? 'Intervalo · ' : tPer(L).length + 'º tempo' + (tRun(L) ? '' : ' · ⏸ pausado') + ' · ') : ''}${L.rod ? '🔄 partida ' + L.rod.num + ' do rodízio · ' : ''}${L.alarm ? (isOpp(L) || benchOn(L) ? '⏰ alarme a cada ' + mmss(L.alarm) + ' · ' : '⏰ alarme pausado: nenhum time tem banco · ') : ''}${L.counts ? 'conta para o ranking' : 'amistoso: não conta para o ranking'}</small>` : ''}</div>`;
  if (on && tPer(L)) h += tCtl(L);
  if (!on) h += `<div class="card"><label for="lmode" style="margin-top:0">Registro desta partida</label><select id="lmode" data-np="lmode">${Object.keys(MODE).map(k => `<option value="${k}" ${L.mode === k ? 'selected' : ''}>${MODE[k]}</option>`).join('')}</select>
    <label style="display:flex;gap:10px;align-items:center;font-weight:400;margin-top:12px"><input type="checkbox" data-np="lcounts" ${L.counts ? 'checked' : ''}> Conta para o ranking <small>(desmarque para amistoso ou jogo festivo)</small></label>
    <button class="pri big" style="width:100%;margin-top:12px" data-a="n:lgo">▶ INICIAR PARTIDA</button></div>`;
  h += `<div class="mhead"><div class="sc" style="${sty(L.ca)}"><small>${esc(L.na)}</small><strong>${sa}</strong></div><div class="x">×</div><div class="sc" style="${sty(L.cb)}"><small>${esc(L.nb)}</small><strong>${sb}</strong></div></div>`;
  if (L.mode === 'placar') h += `<div class="g2"><button class="big" style="${sty(L.ca)}" data-a="n:lgoal" data-s="a" ${on ? '' : 'disabled'}>⚽ GOL ${esc(L.na)}</button><button class="big" style="${sty(L.cb)}" data-a="n:lgoal" data-s="b" ${on ? '' : 'disabled'}>⚽ GOL ${esc(L.nb)}</button></div>`;
  else if (isOpp(L)) h += oppButtons(L, on);
  else h += `<div class="g2"><button class="big goal" data-a="n:lstep" data-k="gol" ${on ? '' : 'disabled'}>⚽ GOL</button><button class="big" data-a="n:lstep" data-k="gc" ${on ? '' : 'disabled'}>↩️ Gol contra</button></div>`;
  if (L.mode === 'completo') {
    const side = (ids, c, n) => { const g = gkOf(ids); return `<div><h3 style="margin-top:0">🧤 ${esc(n)}</h3>${g.length ? `<div class="grid">${g.map(id => `<button class="gk" style="${sty(c)}" data-a="n:ldef" data-p="${id}" ${on ? '' : 'disabled'}>${esc(nm(id))}<span>${L.ev.filter(e => e.kind === 'def' && e.member_id === id).length}</span></button>`).join('')}</div>` : '<small>Sem goleiro neste time.</small>'}</div>`; };
    h += `<h3>Defesas difíceis <small style="font-weight:400">(toque no goleiro só nas defesas importantes)</small></h3><div class="${isOpp(L) ? '' : 'cols'}">${side(L.a, L.ca, L.na)}${isOpp(L) ? '' : side(L.b, L.cb, L.nb)}</div>`;
  }
  h += L.rod ? rodWaitHtml(L) : isOpp(L) ? oppBench(L) : trocasHtml(L);
  const fake = {started_at: L.start, name_a: L.na, name_b: L.nb, color_a: L.ca, color_b: L.cb, info: L.info};
  h += `<h3>Lances${L.ev.length ? ' · ' + L.ev.length : ''}</h3><small>Toque em um lance para corrigir.</small><div class="log${L.ev.length > 10 ? ' scr' : ''}" data-ks="lv">${L.ev.length ? [...L.ev].reverse().map(e => `<div><button class="ghost" style="width:100%;text-align:left;min-height:36px;padding:4px 6px;border:0;font-weight:400" data-a="n:eedit" data-c="live" data-id="${e.id}">${evLine(e, fake, nm)} <span class="mut">✎</span></button></div>`).join('') : '<small>Nenhum lance registrado.</small>'}</div>
  <div class="note" id="syncst">${syncTxt()}</div>
  <div class="row" style="margin-top:10px"><button class="sp" data-a="n:lundo" ${L.ev.length ? '' : 'disabled'}>↶ Desfazer último</button><button class="sp ${L.cf ? 'pri' : ''}" data-a="n:lend">${L.rod && on ? 'Encerrar esta partida' : L.cf ? (on ? 'Toque de novo para encerrar' : 'Toque de novo para cancelar') : (on ? 'Encerrar partida' : 'Cancelar partida')}</button></div>
  <button class="ghost" style="width:100%;margin-top:8px" data-a="n:lexit">Sair e continuar depois</button><small>Tudo fica salvo neste aparelho, mesmo se fechar o app, atualizar a página ou ficar sem internet.</small></main>`;
  if (N.ee && N.ee.ctx === 'live') h += `<div class="ov"><div class="box">${eeForm()}</div></div>`;
  if (L.rod && L.rod.end && !N.ee) h += rodOverlay(L);
  if (N.alarm) h += `<div class="ov" style="z-index:40"><div class="box" style="text-align:center"><div style="font-size:64px;line-height:1">⏰</div><h2 style="margin:8px 0">${minTxt(N.alarm.min)} de jogo</h2>${Array.isArray(N.alarm.msg) ? `<div class="altr">${N.alarm.msg.map(x => `<div class="alt" style="--tc:${x.c}"><div class="altn" style="background:${x.c};color:${ink(x.c)}">${esc(x.t)}</div><div class="alo"><small>${x.out.length > 1 ? 'SAEM' : 'SAI'}</small>${x.out.map(n => `<b>${esc(n)}</b>`).join('')}${altFix(x)}</div></div>`).join('')}</div>` : ''}<button class="pri big" style="width:100%;margin-top:10px" data-a="n:astop">Parar alarme</button></div></div>`;
  if (L.step) {
    const k = L.step.k, sp = L.step.p, teams = isOpp(L) ? ['a'] : k === 'ast' ? [L.a.includes(sp) ? 'a' : 'b'] : ['a', 'b'];
    const colm = s => { let ids = [...(s === 'a' ? L.a : L.b)].sort((x, y) => nm(x).localeCompare(nm(y), 'pt-BR')); if (k === 'ast') ids = ids.filter(id => id !== sp); const c = s === 'a' ? L.ca : L.cb;
      return `<div><div class="th" style="${sty(c)}">Time ${esc(s === 'a' ? L.na : L.nb)}</div><div class="grid">${ids.map(id => `<button class="pl" style="${sty(c)}" data-a="n:lpick" data-p="${id}">${esc(nm(id))}</button>`).join('')}</div></div>`; };
    const tt = k === 'gol' ? 'Quem fez o gol?' : k === 'gc' ? 'Quem fez o gol contra?' : k === 'am' ? '🟨 Quem levou o cartão amarelo?' : k === 'vm' ? '🟥 Quem levou o cartão vermelho?' : `Quem deu a assistência para o gol de ${esc(nm(sp))}?`;
    h += `<div class="ov"><div class="box bw"><h2 style="margin-top:0">${tt}</h2>${k === 'ast' ? '<button class="pl" style="width:100%;margin-bottom:10px" data-a="n:lpick" data-p="">Sem assistência</button>' : ''}<div class="${teams.length > 1 ? 'cols' : ''}">${teams.map(colm).join('')}</div><button class="ghost" style="width:100%;margin-top:12px" data-a="n:lcancel">Cancelar</button></div></div>`;
  }
  return h;
}
function liveAct(a, d) {
  const L = N.live; if (!L) return;
  const add = e => { e.id = uuid4(); e.at = e.at || lnow(); L.ev.push(e); L.cf = false; saveLive(); pushQ({t: 'e', row: evRow(e)});
    if (L.rod && L.rod.goals && (e.kind === 'gol' || e.kind === 'gc') && Math.max(...score(L.ev)) >= L.rod.goals) setTimeout(() => rodEnd('gols'), 0); };
  switch (a) {
    case 'lgo': if (!L.start) { L.start = Date.now(); L.lastAlarm = 0; if (isOpp(L)) { L.info.per = [[[tNow(L), null]]]; L.info.tBrk = false; } saveLive(); pushQ({t: 'm', row: liveRow()}); try { N.ac = N.ac || new (window.AudioContext || window.webkitAudioContext)(); N.ac.resume(); } catch (e) {} keepAwake(); } break;
    case 'lgoal': add({kind: 'gol', side: d.s}); break;
    case 'lstep': L.step = {k: d.k, at: lnow()}; break;
    case 'lcancel': L.step = null; break;
    case 'lpick': { const s = L.step; if (!s) break;
      const sideOf = id => L.a.includes(id) ? 'a' : 'b', other = x => x === 'a' ? 'b' : 'a';
      if (s.k === 'am' || s.k === 'vm') { L.step = null; add({kind: s.k, side: sideOf(d.p), member_id: d.p, at: s.at}); break; }
      if (s.k === 'gol' && L.mode === 'completo') { L.step = {k: 'ast', p: d.p, at: s.at}; break; }
      if (s.k === 'gol' || s.k === 'ast') { const pid = s.k === 'ast' ? s.p : d.p; L.step = null; add({kind: 'gol', side: sideOf(pid), member_id: pid, assist_id: s.k === 'ast' ? (d.p || null) : null, at: s.at}); }
      else { L.step = null; add({kind: 'gc', side: other(sideOf(d.p)), member_id: d.p, at: s.at}); }
      break; }
    case 'ldef': add({kind: 'def', side: L.a.includes(d.p) ? 'a' : 'b', member_id: d.p}); break;
    case 'lopp': add(d.k === 'gc' ? {kind: 'gc', side: 'a'} : {kind: d.k, side: 'b'}); toast(d.k === 'gol' ? 'Gol do ' + L.nb : d.k === 'gc' ? 'Gol contra do ' + L.nb + ': gol nosso' : 'Cartão vermelho para o ' + L.nb); break;
    case 'tsw': N.tsw = {}; break;
    case 'tswo': if (N.tsw) N.tsw.out = d.id; break;
    case 'tswi': if (N.tsw) N.tsw.inn = d.id; break;
    case 'tswx': N.tsw = null; break;
    case 'tswok': { const T = N.tsw, on = L.info.on; if (!T || !on || !T.out || !T.inn) break; const i = on.indexOf(T.out); if (i < 0 || on.includes(T.inn)) break;
      on[i] = T.inn; (L.info.subs = L.info.subs || []).push({out: T.out, inn: T.inn, at: lnow()}); N.tsw = null; pushQ({t: 'm', row: liveRow()});
      toast('Troca: sai ' + (L.info.nm[T.out] || nameOf(T.out)) + ', entra ' + (L.info.nm[T.inn] || nameOf(T.inn))); break; }
    case 'lundo': { const e = L.ev.pop(); if (e) { pushQ({t: 'de', id: e.id}); saveLive(); toast('Último lance desfeito'); } L.cf = false; break; }
    case 'lend':
      if (L.rod && L.start) { rodEnd('manual'); return; }
      if (!L.cf) { L.cf = true; break; }
      if (!L.start) { pushQ({t: 'dm', id: L.id}); N.live = null; saveLive(); toast('Partida cancelada'); return leaveLive(false, L.gid); }
      if (tRun(L)) { const P = tPer(L), S = P[P.length - 1]; S[S.length - 1][1] = tNow(L); }
      pushQ({t: 'm', row: liveRow({status: 'encerrada', ended_at: lnow()})});
      { const [sa, sb] = score(L.ev); toast(`Partida encerrada: ${L.na} ${sa} × ${sb} ${L.nb}`); }
      N.live = null; saveLive(); try { N.wl && N.wl.release(); } catch (e) {}
      return leaveLive(true, L.gid);
    case 'lexit': return leaveLive();
    case 'ltp': { const P = tPer(L); if (!P) break; const S = P[P.length - 1]; if (tRun(L)) S[S.length - 1][1] = tNow(L); else S.push([tNow(L), null]); L.tcf = null; pushQ({t: 'm', row: liveRow()}); break; }
    case 'ltend': { const P = tPer(L); if (!P) break; if (L.tcf !== 'end') { L.tcf = 'end'; break; } const S = P[P.length - 1]; if (tRun(L)) S[S.length - 1][1] = tNow(L); L.info.tBrk = true; L.tcf = null; pushQ({t: 'm', row: liveRow()}); toast('Fim do ' + P.length + 'º tempo'); break; }
    case 'ltnew': { const P = tPer(L); if (!P) break; P.push([[tNow(L), null]]); L.info.tBrk = false; L.tcf = null; pushQ({t: 'm', row: liveRow()}); toast(P.length + 'º tempo começou'); break; }
    case 'ltrs': { const P = tPer(L); if (!P) break; if (L.tcf !== 'rs') { L.tcf = 'rs'; break; } L.info.tBrk = false; L.tcf = null; P[P.length - 1].push([tNow(L), null]); break; }
    case 'ltzero': { const P = tPer(L); if (!P) break; if (L.tcf !== 'zero') { L.tcf = 'zero'; break; } P[P.length - 1] = [[tNow(L), null]]; L.lastAlarm = P.length * 1000; L.tcf = null; pushQ({t: 'm', row: liveRow()}); break; }
  }
  saveLive(); draw();
}
function leaveLive(ended, g) {
  const gid = g || (N.live && N.live.gid) || N.gid;
  N.v = 'grupo'; N.gid = gid; N.tab = ended ? 'est' : 'pel'; N.mid = null; N.g = null; draw();
  run(async () => { await flush(); await loadGroups(); await loadGroup(); setCfg(); subscribe(); });
}


/* ================= 2C.4: rodízio com 3 times ================= */
N.rc = null;
const rodCfg = () => N.rc || (N.rc = {mins: N.g && N.g.alarm_minutes || 10, gon: true, goals: 2, tie: 'novo', first: '0-1'});
function rodSetup(p, pairs) {
  const c = rodCfg(), nmT = i => esc(p.colors[i].n);
  return `<div class="card" data-sc="rod"><b>🔄 Rodízio com 3 times</b><br><small>Começam dois times; quem ganha fica e o terceiro entra. Cada partida é registrada separada.</small>
  <label for="rd-m">Duração de cada partida</label><div class="row" style="flex-wrap:nowrap"><input type="number" id="rd-m" min="1" max="90" style="width:90px" value="${c.mins}" data-np="rdm"><span>minutos</span></div>
  <label style="display:flex;gap:10px;align-items:center;font-weight:400;margin-top:10px"><input type="checkbox" data-np="rdgon" ${c.gon ? 'checked' : ''}> Também termina com <input type="number" min="1" max="20" style="width:64px;margin:0 4px" value="${c.goals}" data-np="rdg" aria-label="Gols para terminar"> gols</label>
  <label>Se empatar</label><div class="chips">${[['novo', 'Fica quem acabou de entrar'], ['primeiro', 'Fica quem marcou primeiro']].map(([k, l]) => `<button class="chip ${c.tie === k ? 'on' : ''}" data-a="n:rdtie" data-v="${k}">${l}</button>`).join('')}</div>
  <small>Sem como aplicar a regra (ex.: primeiro jogo, ou 0 × 0), o app sorteia quem sai.</small>
  <label>Primeiro jogo</label><div class="chips">${pairs.map(([i, j]) => `<button class="chip ${c.first === i + '-' + j ? 'on' : ''}" data-a="n:rdfirst" data-v="${i}-${j}">${nmT(i)} × ${nmT(j)}</button>`).join('')}</div>
  <button class="pri big" style="width:100%;margin-top:12px" data-a="n:rdstart">▶ Começar rodízio</button></div>
  <details style="margin-top:6px"><summary><small>Partida avulsa entre dois times (sem rodízio)</small></summary>${pairs.map(([i, j]) => `<button style="width:100%;margin:4px 0" data-a="n:lstart" data-i="${i}" data-j="${j}">▶ ${nmT(i)} × ${nmT(j)}</button>`).join('')}</details>`;
}
// monta a partida de um confronto do rodízio
function rodMatch(base, R) {
  const [i, j] = R.cur, side = (k, s) => R.t[k].concat(R.gk ? [R.gk[s]] : []);
  return Object.assign({}, base, {id: uuid4(), a: side(i, 0), b: side(j, 1), na: R.n[i], nb: R.n[j], ca: R.c[i], cb: R.c[j], start: null, ev: [], step: null, cf: false, lastAlarm: 0, endAt: null, rod: R});
}
function startRod(p) {
  if (N.live && N.live.status !== 'fim') { toast('Já existe uma partida em andamento neste aparelho'); return goLive(); }
  const c = rodCfg(), [i, j] = c.first.split('-').map(Number), k = [0, 1, 2].find(x => x !== i && x !== j), fx = fixedGk(p);
  const info = {nm: {}, ps: {}, ord: {}, rod: uuid4()};
  [...p.teams.flat(), ...(fx || [])].forEach(id => { info.nm[id] = nameOf(id); info.ps[id] = posOf(id); });
  const injR = injPel(p.id), R = {t: p.teams.map(t => t.filter(id => !injR.includes(id))), n: p.colors.map(x => x.n), c: p.colors.map(x => hex6(x.c)), cur: [i, j], wait: k, lastIn: null, num: 1,
    mins: Math.max(1, Number(c.mins) || 10), goals: c.gon ? Math.max(1, Number(c.goals) || 2) : 0, tie: c.tie, gk: fx, end: null};
  const base = {linha: null, gid: N.gid, gname: N.g.name, pid: p.id, mode: N.g.record_mode || 'completo', counts: true, alarm: null, info, shift: shiftOf(p)};
  N.live = rodMatch(base, R); saveLive(); pushQ({t: 'm', row: liveRow()}); goLive();
}
// fim de um confronto: decide quem sai
function rodEnd(why) {
  const L = N.live, R = L && L.rod; if (!R || R.end) return;
  const [sa, sb] = score(L.ev), [i, j] = R.cur; let out = null, how = '';
  if (sa !== sb) { out = sa > sb ? j : i; how = 'Perdeu'; }
  else {
    const first = L.ev.find(e => e.kind === 'gol' || e.kind === 'gc');
    if (R.tie === 'novo' && R.lastIn != null && R.cur.includes(R.lastIn)) { out = R.cur.find(x => x !== R.lastIn); how = 'Empate: fica quem acabou de entrar'; }
    else if (first) { out = first.side === 'a' ? j : i; how = 'Empate: fica quem marcou primeiro'; }
  }
  R.end = {why, sa, sb, out, how}; L.endAt = Date.now(); L.cf = false; saveLive(); beep(); draw();
}
function rodOverlay(L) {
  const R = L.rod, E = R.end, nT = k => esc(R.n[k]);
  const motivo = E.why === 'tempo' ? '⏱️ Acabou o tempo' : E.why === 'gols' ? '⚽ Chegou a ' + R.goals + ' gols' : '🏁 Partida encerrada';
  let h = `<div class="ov" style="z-index:45"><div class="box" style="text-align:center"><h2 style="margin:4px 0">${motivo}</h2><div class="mhead" style="margin:10px 0"><div class="sc" style="--tc:${L.ca};background:${L.ca};color:${ink(L.ca)}"><small>${esc(L.na)}</small><strong>${E.sa}</strong></div><div class="x">×</div><div class="sc" style="--tc:${L.cb};background:${L.cb};color:${ink(L.cb)}"><small>${esc(L.nb)}</small><strong>${E.sb}</strong></div></div>`;
  if (E.out == null) h += `<p><b>Empate sem critério para desempatar.</b><br><small>O app sorteia quem sai.</small></p><button class="pri big" style="width:100%" data-a="n:rdraw">🎲 Sortear quem sai</button>`;
  else { const stay = R.cur.find(x => x !== E.out);
    h += `<div class="card" style="text-align:left"><b>Sai: ${nT(E.out)}</b><br><small>${esc(E.how)}</small><br><b>Próxima partida: ${nT(stay)} × ${nT(R.wait)}</b></div><button class="pri big" style="width:100%" data-a="n:rnext">▶ Preparar a próxima partida</button>`; }
  h += `<div class="row" style="margin-top:8px"><button class="sp" data-a="n:rback">Voltar para esta partida</button><button class="sp sec ${L.rcf ? 'pri' : ''}" data-a="n:rstop">${L.rcf ? 'Toque de novo para encerrar' : 'Encerrar o rodízio'}</button></div></div></div>`;
  return h;
}
function rodWaitHtml(L) {
  const R = L.rod, k = R.wait, nm = id => L.info.nm[id] || nameOf(id);
  return `<h3>Na espera</h3><div class="card team" style="--tc:${R.c[k]}"><b>${esc(R.n[k])}</b> <small>· partida ${R.num} do rodízio${R.goals ? ' · até ' + R.mins + ' min ou ' + R.goals + ' gols' : ' · ' + R.mins + ' min'}</small><div><small>${R.t[k].map(id => esc(nm(id))).join(' · ')}</small></div></div>
  ${R.gk ? `<small>🧤 Goleiros fixos: ${esc(nm(R.gk[0]))} (lado ${esc(L.na)}) e ${esc(nm(R.gk[1]))} (lado ${esc(L.nb)}).</small>` : ''}`;
}
// Resumo do rodízio: classificação (3 pontos por vitória, 1 por empate) e campeão
// Rodízios de uma pelada, montados a partir das partidas salvas (ficam registrados para sempre).
// Partidas marcadas com info.rod formam cada rodízio; peladas antigas sem a marca: todas as partidas, se houver 3 ou mais times.
function rodsOf(pid) {
  const P = N.parts.filter(x => x.pelada_id === pid && x.status === 'encerrada' && x.counts !== false).sort((a, b) => new Date(a.started_at) - new Date(b.started_at));
  const by = {}; P.forEach(x => { const k = x.info && x.info.rod; if (k) (by[k] = by[k] || []).push(x); });
  let G = Object.values(by);
  if (!G.length && new Set(P.flatMap(x => [x.name_a, x.name_b])).size >= 3) G = [P];
  return G.map(L => { const n = [], c = [], ix = (nm, cl) => { let k = n.indexOf(nm); if (k < 0) { n.push(nm); c.push(cl); k = n.length - 1; } return k; };
    const res = L.map(x => { const [ga, gb] = score(N.evs[x.id]); return {i: ix(x.name_a, x.color_a), j: ix(x.name_b, x.color_b), ga, gb}; });
    return n.length >= 3 ? {n, c, res, pid} : null; }).filter(Boolean);
}
function rodChampion(S) { const T = rodTable(S); const top = T.filter(x => x.p === T[0].p && x.v === T[0].v && x.sg === T[0].sg && x.gp === T[0].gp); return top; }
function rodBtns(pid) { return rodsOf(pid).map((S, k) => { const top = rodChampion(S);
  return `<button class="card pmatch" data-a="n:rsumo" data-v="${k}"><span class="sp">🏆 <b>Rodízio${rodsOf(pid).length > 1 ? ' ' + (k + 1) : ''}: ${top.length === 1 ? 'campeão ' + esc(top[0].n) : 'empate no topo'}</b><br><small>${S.res.length} partidas · toque para ver a classificação</small></span><span aria-hidden="true">›</span></button>`; }).join(''); }
// Imagem do resumo do rodízio (para baixar ou compartilhar)
async function drawRodSum(S) {
  const T = rodTable(S), top = rodChampion(S), W = 1080, rowH = 74, H = 420 + T.length * rowH + 60 + S.res.length * 44 + 90 + 56;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#0B192C'; g.fillRect(0, 0, W, H);
  const pl = N.pel.find(x => x.id === S.pid);
  g.textAlign = 'center'; g.fillStyle = '#94a3b8'; g.font = '600 34px Inter, system-ui, sans-serif';
  g.fillText(((N.g && N.g.name) || 'DAZUM') + (pl ? ' · ' + whenShort(pl.starts_at) : ''), W / 2, 70);
  g.font = '110px system-ui'; g.fillText('🏆', W / 2, 200);
  g.fillStyle = '#fbbf24'; g.font = '800 58px Inter, system-ui, sans-serif';
  g.fillText(top.length === 1 ? 'Campeão: ' + top[0].n : 'Empate: ' + top.map(x => x.n).join(' e '), W / 2, 290);
  g.fillStyle = '#94a3b8'; g.font = '500 30px Inter, system-ui, sans-serif'; g.fillText('Rodízio · ' + S.res.length + ' partidas', W / 2, 340);
  const cols = [[80, 'left', ''], [150, 'left', 'Time'], [560, 'center', 'P'], [640, 'center', 'J'], [720, 'center', 'V'], [800, 'center', 'E'], [880, 'center', 'D'], [1030, 'right', 'Gols']];
  let y = 400; g.font = '700 28px Inter, system-ui, sans-serif'; g.fillStyle = '#64748b'; cols.forEach(([x, a, t]) => { g.textAlign = a; g.fillText(t, x, y); });
  T.forEach((x, i) => { y += rowH; if (top.includes(x)) { g.fillStyle = 'rgba(251,191,36,.15)'; g.fillRect(50, y - 50, W - 100, rowH - 6); }
    g.fillStyle = x.c; g.beginPath(); g.arc(165, y - 12, 16, 0, 7); g.fill();
    g.fillStyle = '#f8fafc'; g.font = '700 36px Inter, system-ui, sans-serif'; g.textAlign = 'left'; g.fillText((i + 1) + 'º', 80, y); g.fillText(x.n, 196, y);
    g.textAlign = 'center'; g.font = '800 38px Inter, system-ui, sans-serif'; g.fillText(String(x.p), 560, y); g.font = '500 36px Inter, system-ui, sans-serif';
    [[640, x.j], [720, x.v], [800, x.e], [880, x.d]].forEach(([cx, v]) => g.fillText(String(v), cx, y)); g.textAlign = 'right'; g.fillText(x.gp + ':' + x.gc, 1030, y); });
  y += 80; g.textAlign = 'left'; g.fillStyle = '#94a3b8'; g.font = '700 30px Inter, system-ui, sans-serif'; g.fillText('Partidas', 80, y);
  g.font = '500 30px Inter, system-ui, sans-serif'; g.fillStyle = '#e2e8f0';
  S.res.forEach((r, k) => { y += 44; g.fillText((k + 1) + '. ' + S.n[r.i] + '  ' + r.ga + ' × ' + r.gb + '  ' + S.n[r.j], 80, y); });
  g.textAlign = 'center'; g.fillStyle = '#475569'; g.font = '500 26px Inter, system-ui, sans-serif'; g.fillText('Vitória 3 pts · empate 1', W / 2, H - 92); await stamp(g, W, H - 36);
  return await new Promise(r => cv.toBlob(r, 'image/png'));
}
const rodText = S => { const T = rodTable(S), top = rodChampion(S); return `🏆 ${top.length === 1 ? 'Campeão: ' + top[0].n : 'Empate no topo: ' + top.map(x => x.n).join(' e ')}\n` + T.map((x, i) => `${i + 1}º ${x.n} · ${x.p} pts (${x.v}V ${x.e}E ${x.d}D, gols ${x.gp}:${x.gc})`).join('\n'); };
async function rodShare(S, down) {
  let blob; try { blob = await drawRodSum(S); } catch (e) { return toast('Não foi possível gerar a imagem'); }
  const pl = N.pel.find(x => x.id === S.pid), file = new File([blob], 'rodizio-' + (pl ? spParts(pl.starts_at).d : 'pelada') + '.png', {type: 'image/png'});
  if (!down && navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], text: rodText(S)}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  if (!down) copyText(rodText(S)); toast(down ? 'Imagem baixada' : 'Imagem baixada. A classificação foi copiada para colar no WhatsApp.');
}
function rodTable(S) {
  const T = S.n.map((n, k) => ({k, n, c: S.c[k], j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0}));
  S.res.forEach(r => { const A = T[r.i], B = T[r.j]; A.j++; B.j++; A.gp += r.ga; A.gc += r.gb; B.gp += r.gb; B.gc += r.ga;
    if (r.ga > r.gb) { A.v++; B.d++; } else if (r.ga < r.gb) { B.v++; A.d++; } else { A.e++; B.e++; } });
  T.forEach(x => { x.p = x.v * 3 + x.e; x.sg = x.gp - x.gc; });
  return T.sort((a, b) => b.p - a.p || b.v - a.v || b.sg - a.sg || b.gp - a.gp);
}
function rodSumHtml() {
  const S = N.rsum; if (!S) return '';
  const T = rodTable(S), top = T.filter(x => x.p === T[0].p && x.v === T[0].v && x.sg === T[0].sg && x.gp === T[0].gp);
  return `<div class="ov" style="z-index:40"><div class="box" style="max-width:440px;text-align:center"><div style="font-size:44px">🏆</div>
    <small>Rodízio encerrado · ${S.res.length} ${S.res.length > 1 ? 'partidas' : 'partida'}</small>
    <h2 style="margin:6px 0 12px">${top.length === 1 ? `Campeão: <span style="color:${top[0].c}">●</span> ${esc(top[0].n)}` : 'Empate no topo: ' + top.map(x => esc(x.n)).join(' e ')}</h2>
    <div style="overflow-x:auto"><table class="rtab"><tr><th></th><th>Time</th><th title="Pontos">P</th><th title="Jogos">J</th><th title="Vitórias">V</th><th title="Empates">E</th><th title="Derrotas">D</th><th title="Gols">Gols</th></tr>
    ${T.map((x, i) => `<tr${top.includes(x) ? ' class="win"' : ''}><td>${i + 1}º</td><td style="text-align:left"><span style="color:${x.c}">●</span> ${esc(x.n)}</td><td><b>${x.p}</b></td><td>${x.j}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.gp}:${x.gc}</td></tr>`).join('')}</table></div>
    <details style="text-align:left;margin-top:10px"><summary><small>Partidas</small></summary>${S.res.map((r, k) => `<div><small>${k + 1}. ${esc(S.n[r.i])} <b>${r.ga} × ${r.gb}</b> ${esc(S.n[r.j])}</small></div>`).join('')}</details>
    <small style="display:block;margin-top:8px">Vitória vale 3 pontos e empate 1. Desempate: vitórias, saldo de gols e gols marcados.</small>
    <div class="row" style="margin-top:12px"><button class="sp" data-a="n:rsumsh">📤 Compartilhar</button><button class="sp" data-a="n:rsumdl">⬇️ Baixar imagem</button></div>
    <small style="display:block;margin-top:6px">A classificação fica guardada na pelada: dá para abrir de novo depois.</small>
    <button style="width:100%;margin-top:10px" data-a="n:rsumx">Fechar</button></div></div>`;
}
function rodAct(a, d) {
  const L = N.live, R = L && L.rod; if (!R) return;
  switch (a) {
    case 'rdraw': if (R.end && R.end.out == null) { R.end.out = R.cur[Math.random() < .5 ? 0 : 1]; R.end.how = 'Empate: saiu no sorteio'; } break;
    case 'rback': if (R.end && R.end.why === 'tempo') R.noTime = true; R.end = null; L.endAt = null; L.rcf = false; break;   // voltou depois do tempo: encerra pelo botão
    case 'rnext': {
      if (!R.end || R.end.out == null) break;
      const out = R.end.out, stay = R.cur.find(x => x !== out), inn = R.wait, cur = R.cur.map(x => x === out ? inn : x);   // quem entra ocupa o lado de quem saiu
      pushQ({t: 'm', row: liveRow({status: 'encerrada', ended_at: lnow(L.endAt)})});
      const base = {linha: null, gid: L.gid, gname: L.gname, pid: L.pid, mode: L.mode, counts: L.counts, alarm: null, info: L.info, shift: L.shift || 0};
      const sc0 = score(L.ev), R2 = Object.assign({}, R, {cur, wait: out, lastIn: inn, num: R.num + 1, end: null, noTime: false, res: (R.res || []).concat([{i: R.cur[0], j: R.cur[1], ga: sc0[0], gb: sc0[1], c: L.counts !== false}])});
      N.live = rodMatch(base, R2); saveLive(); pushQ({t: 'm', row: liveRow()});
      toast('Partida ' + R2.num + ': ' + R.n[cur[0]] + ' × ' + R.n[cur[1]]); return draw(); }
    case 'rstop': {
      if (!L.rcf) { L.rcf = true; break; }
      if (L.start) pushQ({t: 'm', row: liveRow({status: 'encerrada', ended_at: lnow(L.endAt)})}); else pushQ({t: 'dm', id: L.id});
      { const sc1 = score(L.ev), res = (R.res || []).concat(L.start ? [{i: R.cur[0], j: R.cur[1], ga: sc1[0], gb: sc1[1]}] : []); if (res.length) N.rsum = {n: R.n.slice(), c: R.c.slice(), res, pid: L.pid}; }
      toast('Rodízio encerrado: ' + R.num + (R.num > 1 ? ' partidas' : ' partida')); N.live = null; saveLive(); try { N.wl && N.wl.release(); } catch (e) {}
      return leaveLive(true, L.gid); }
  }
  saveLive(); draw();
}

/* ---------- acompanhamento ao vivo (quem não está registrando) ---------- */
function liveCards() {
  const ps = N.parts.filter(p => p.status === 'andamento');
  if (!ps.length && !(N.live && N.live.gid === N.gid)) return '';
  let h = '';
  if (N.live && N.live.gid === N.gid) h += `<button class="resume" data-a="n:lresume"><span>▶ Continuar registrando a partida</span><small>${esc(N.live.na)} ${score(N.live.ev).join(' × ')} ${esc(N.live.nb)}${N.live.start ? '' : ' · não iniciada'}</small></button>`;
  ps.filter(p => !(N.live && N.live.id === p.id)).forEach(p => {
    const [a, b] = score(N.evs[p.id]), last = (N.evs[p.id] || []).slice(-3).reverse();
    h += `<div class="card" style="border-left:6px solid var(--b)"><div class="row"><b class="sp">🔴 AO VIVO</b>${p.started_at ? `<b data-since="${new Date(p.started_at).getTime()}">${fmtT(Date.now() - new Date(p.started_at))}</b>` : '<small>vai começar</small>'}</div>
    <div class="mhead" style="margin-top:8px"><div class="sc" style="--tc:${p.color_a};background:${p.color_a};color:${ink(p.color_a)}"><small>${esc(p.name_a)}</small><strong style="font-size:44px">${a}</strong></div><div class="x">×</div><div class="sc" style="--tc:${p.color_b};background:${p.color_b};color:${ink(p.color_b)}"><small>${esc(p.name_b)}</small><strong style="font-size:44px">${b}</strong></div></div>
    ${last.length ? `<div class="log" style="margin-top:6px">${last.map(e => `<div>${evLine(e, p)}</div>`).join('')}</div>` : ''}</div>`;
  });
  return h;
}

/* ---------- estatísticas ---------- */
function tally(evs) {
  const S = {}, s = id => S[id] || (S[id] = {g: 0, a: 0, d: 0, c: 0, y: 0, r: 0});
  (evs || []).forEach(e => { if (!e.member_id) return; if (e.kind === 'gol') { s(e.member_id).g++; if (e.assist_id) s(e.assist_id).a++; } else if (e.kind === 'gc') s(e.member_id).c++; else if (e.kind === 'am') s(e.member_id).y++; else if (e.kind === 'vm') s(e.member_id).r++; else s(e.member_id).d++; });
  return S;
}
function eeCtx() {
  const c = N.ee.ctx;
  if (c === 'live') { const L = N.live; return {mode: L.mode, a: L.a, b: L.b, na: L.na, nb: L.nb, start: L.start, nm: id => L.info.nm[id] || nameOf(id)}; }
  const p = N.parts.find(x => x.id === c); return {mode: p.mode, a: p.team_a, b: p.team_b, na: p.name_a, nb: p.name_b, start: new Date(p.started_at || p.created_at).getTime(), nm: id => nameOf(id, p), p};
}
function eeForm() {
  const e = N.ee, C = eeCtx(), opp = !C.b.length, kinds = (C.mode === 'placar' ? [['gol', '⚽ Gol']] : C.mode === 'gols' ? [['gol', '⚽ Gol'], ['gc', '↩️ Gol contra']] : [['gol', '⚽ Gol'], ['gc', '↩️ Gol contra'], ['def', '🧤 Defesa']]).concat(opp && C.mode !== 'placar' ? [['am', '🟨 Cartão amarelo'], ['vm', '🟥 Cartão vermelho']] : []);
  const opt = (ids, sel, skip) => ids.filter(id => id !== skip).map(id => `<option value="${id}" ${sel === id ? 'selected' : ''}>${esc(C.nm(id))}</option>`).join('');
  const team = id => C.a.includes(id) ? 'a' : C.b.includes(id) ? 'b' : null;
  const needP = C.mode !== 'placar';
  return `<h2 style="margin-top:0">${e.id ? 'Corrigir lance' : 'Novo lance'}</h2>
  <label style="margin-top:0">Tipo</label><select data-nd="ee.kind">${kinds.map(([k, l]) => `<option value="${k}" ${e.kind === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
  ${needP ? `<label>${e.kind === 'gc' ? 'Quem fez o gol contra' : e.kind === 'def' ? 'Goleiro' : e.kind === 'am' || e.kind === 'vm' ? 'Quem levou o cartão' : 'Quem fez o gol'}</label><select data-nd="ee.member_id"><option value="">Escolha…</option><optgroup label="${esc(C.na)}">${opt(C.a, e.member_id)}</optgroup>${opp ? (e.kind !== 'def' && e.kind !== 'am' ? `<option value="@opp" ${e.member_id === '@opp' ? 'selected' : ''}>${esc(C.nb)} (adversário)</option>` : '') : `<optgroup label="${esc(C.nb)}">${opt(C.b, e.member_id)}</optgroup>`}</select>`
    : `<label>Gol de qual time</label><select data-nd="ee.side"><option value="a" ${e.side === 'a' ? 'selected' : ''}>${esc(C.na)}</option><option value="b" ${e.side === 'b' ? 'selected' : ''}>${esc(C.nb)}</option></select>`}
  ${C.mode === 'completo' && e.kind === 'gol' && e.member_id ? `<label>Assistência</label><select data-nd="ee.assist_id"><option value="">Sem assistência</option>${opt(team(e.member_id) === 'a' ? C.a : C.b, e.assist_id, e.member_id)}</select>` : ''}
  <label>Minuto do jogo</label><input type="text" inputmode="numeric" value="${esc(e.min == null ? '' : e.min)}" data-nd="ee.min" placeholder="ex.: 12">
  <div class="row" style="margin-top:14px"><button class="pri sp" data-a="n:eesave">Salvar lance</button><button class="sp" data-a="n:eex">Cancelar</button></div>
  ${e.id ? `<button class="dng ${N.eedcf ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:eedel">${N.eedcf ? 'Toque de novo para apagar o lance' : 'Apagar este lance'}</button>` : ''}`;
}
async function eeSave() {
  const e = N.ee, C = eeCtx();
  const team = id => C.a.includes(id) ? 'a' : 'b', other = x => x === 'a' ? 'b' : 'a';
  if (C.mode !== 'placar' && !e.member_id) return toast('Escolha o jogador');
  const min = Math.max(0, parseFloat(String(e.min || '0').replace(',', '.')) || 0);
  const op = e.member_id === '@opp';
  if (op && (e.kind === 'def' || e.kind === 'am')) return toast('Escolha um jogador do time');
  const side = C.mode === 'placar' ? (e.side || 'a') : op ? (e.kind === 'gc' ? 'a' : 'b') : e.kind === 'gc' ? other(team(e.member_id)) : team(e.member_id);
  const row = {id: e.id || uuid4(), kind: e.kind, side, member_id: C.mode === 'placar' || op ? null : e.member_id, assist_id: C.mode === 'completo' && e.kind === 'gol' ? (e.assist_id || null) : null, at: new Date(C.start + min * 60000).toISOString()};
  if (e.ctx === 'live') {
    const L = N.live, i = L.ev.findIndex(x => x.id === row.id);
    if (i > -1) L.ev[i] = Object.assign(L.ev[i], row); else L.ev.push(row);
    L.ev.sort((x, y) => new Date(x.at) - new Date(y.at)); saveLive(); pushQ({t: 'e', row: evRow(row)}); N.ee = null; toast('Lance salvo'); return draw();
  }
  await run(async () => { const r = await N.sb.from('partida_eventos').upsert(Object.assign({partida_id: e.ctx, group_id: N.gid}, row)); if (r.error) throw r.error; N.ee = null; await loadPartidas(); toast('Lance salvo'); });
}
async function eeDel() {
  const e = N.ee;
  if (e.ctx === 'live') { const L = N.live; L.ev = L.ev.filter(x => x.id !== e.id); saveLive(); pushQ({t: 'de', id: e.id}); N.ee = null; toast('Lance apagado'); return draw(); }
  await run(async () => { const r = await N.sb.from('partida_eventos').delete().eq('id', e.id); if (r.error) throw r.error; N.ee = null; await loadPartidas(); toast('Lance apagado'); });
}
function eeOpen(ctx, id) {
  let ev = null, start;
  if (ctx === 'live') { ev = N.live.ev.find(x => x.id === id); start = N.live.start; }
  else { const p = N.parts.find(x => x.id === ctx); ev = (N.evs[ctx] || []).find(x => x.id === id); start = new Date(p.started_at || p.created_at).getTime(); }
  N.eedcf = false;
  N.ee = ev ? {ctx, id: ev.id, kind: ev.kind, member_id: ev.member_id || '', assist_id: ev.assist_id || '', side: ev.side, min: start ? Math.max(0, Math.round((new Date(ev.at) - start) / 60000)) : 0}
    : {ctx, id: null, kind: 'gol', member_id: '', assist_id: '', side: 'a', min: ''};
  if (ev && !ev.member_id && ev.kind !== 'def' && !eeCtx().b.length) N.ee.member_id = '@opp';
  draw();
}
function retroForm(p) {
  const f = N.rf, pr = p.teams.map((t, i) => i);
  return `<div class="card" data-sc="rf"><h3 style="margin-top:0">Lançar partida já jogada</h3><small>Para registrar depois um jogo que não foi anotado ao vivo. Depois de criar, adicione os lances.</small>
  <label>Times</label><select data-nd="rf.pair">${pr.flatMap(i => pr.filter(j => j > i).map(j => `<option value="${i}-${j}" ${f.pair === i + '-' + j ? 'selected' : ''}>${esc(p.colors[i].n)} × ${esc(p.colors[j].n)}</option>`)).join('')}</select>
  <div class="row"><div class="sp"><label>Início</label><div class="row" style="flex-wrap:nowrap"><input type="date" value="${esc(f.d)}" data-nd="rf.d"><input type="time" value="${esc(f.t)}" data-nd="rf.t" style="width:118px;flex:none"></div></div><div style="width:110px"><label>Duração (min)</label><input type="text" inputmode="numeric" value="${esc(f.dur)}" data-nd="rf.dur"></div></div>
  <label>Registro</label><select data-nd="rf.mode">${Object.keys(MODE).map(k => `<option value="${k}" ${f.mode === k ? 'selected' : ''}>${MODE[k]}</option>`).join('')}</select>
  <label style="display:flex;gap:10px;align-items:center;font-weight:400;margin-top:12px"><input type="checkbox" data-nd="rf.counts" ${f.counts ? 'checked' : ''}> Conta para o ranking</label>
  <div class="row" style="margin-top:12px"><button class="pri sp" data-a="n:rsave">Criar e lançar os lances</button><button class="sp" data-a="n:rx">Cancelar</button></div></div>`;
}
function faltaHtml(p) {
  if (!isAdm() || !p.pelada_id) return '';
  const ids = [...p.team_a, ...p.team_b], fx = (p.info && p.info.faltou) || {};
  const marked = Object.keys(fx);
  return `<h3>Faltas</h3><small>Quem estava no time mas não foi. A falta tira o jogador desta partida (e das outras da mesma pelada), fica no histórico dele e não gera cobrança de avulso.</small>
  ${marked.length ? marked.map(id => `<div class="card row"><span class="sp"><b>${esc(nameOf(id, p))}</b> ${bd('faltou', 'st-late')}</span><button data-a="n:fx" data-id="${id}" data-v="0">Desfazer</button></div>`).join('') : ''}
  <div class="row" style="margin-top:6px"><select id="fx-sel" class="sp" aria-label="Jogador que faltou"><option value="">Escolha quem faltou…</option>${ids.map(id => `<option value="${id}">${esc(nameOf(id, p))}</option>`).join('')}</select><button class="dng" data-a="n:fx" data-v="1">Marcar falta</button></div>`;
}
async function setFalta(p, id, on) {
  const same = N.parts.filter(x => x.pelada_id === p.pelada_id);
  if (on) {
    const evs = same.flatMap(x => (N.evs[x.id] || []).filter(e => e.member_id === id || e.assist_id === id));
    if (evs.length) return toast(`${nameOf(id, p)} tem ${evs.length} ${evs.length > 1 ? 'lances registrados' : 'lance registrado'} nesta pelada. Corrija ${evs.length > 1 ? 'os lances' : 'o lance'} antes de marcar a falta.`);
  }
  await run(async () => {
    const r = await N.sb.rpc('set_absent', {p_pelada: p.pelada_id, p_member: id, p_absent: on}); if (r.error) throw r.error;
    for (const x of same) {
      const info = Object.assign({}, x.info || {}), fx = Object.assign({}, info.faltou || {}); let A = [...x.team_a], B = [...x.team_b];
      if (on) { if (A.includes(id)) { fx[id] = 'a'; A = A.filter(y => y !== id); } else if (B.includes(id)) { fx[id] = 'b'; B = B.filter(y => y !== id); } else continue; }
      else { if (!fx[id]) continue; if (fx[id] === 'a') A.push(id); else B.push(id); delete fx[id]; }
      info.faltou = fx;
      const q = await N.sb.from('partidas').update({team_a: A, team_b: B, info}).eq('id', x.id); if (q.error) throw q.error;
      Object.assign(x, {team_a: A, team_b: B, info});
    }
    await loadPeladas(); toast(on ? 'Falta registrada' : 'Falta desfeita');
  });
}
function matchDetail(p) {
  const adm = isAdm(), evs = N.evs[p.id] || [], [sa, sb] = score(evs), S = tally(evs), mode = p.mode;
  const head = mode === 'placar' ? ['Jogador', 'GS'] : mode === 'gols' ? ['Jogador', '⚽', 'GS'] : ['Jogador', '⚽', '🅰️', '🧤', 'GS'];
  const blk = (ids, nm, col, ga) => `<div class="card team" style="--tc:${col}"><b>Time ${esc(nm)}</b><table><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr>${[...ids].sort((x, y) => (posOf(x, p) === 'GK' ? -1 : 0) - (posOf(y, p) === 'GK' ? -1 : 0) || nameOf(x, p).localeCompare(nameOf(y, p), 'pt-BR')).map(id => { const s = S[id] || {g: 0, a: 0, d: 0};
    const gk = posOf(id, p) === 'GK', cells = mode === 'placar' ? [] : mode === 'gols' ? [s.g] : [s.g, s.a, gk || s.d ? s.d : '–']; return `<tr><td>${esc(nameOf(id, p))}</td>${cells.map(c => `<td>${c}</td>`).join('')}<td>${posOf(id, p) === 'GK' ? ga : '–'}</td></tr>`; }).join('')}</table></div>`;
  const when = p.started_at || p.created_at, dur = p.started_at && p.ended_at ? fmtT(new Date(p.ended_at) - new Date(p.started_at)) : '';
  return `<button class="ghost" data-a="n:mback">‹ Voltar</button><h2>${esc(p.name_a)} ${sa} × ${sb} ${esc(p.name_b)}</h2><small>${esc(whenShort(when))}${dur ? ' · duração ' + dur : ''} · ${p.counts ? 'conta para o ranking' : 'amistoso (não conta para o ranking)'}</small>
  ${blk(p.team_a, p.name_a, p.color_a, sb)}${blk(p.team_b, p.name_b, p.color_b, sa)}
  <h3>Lances${evs.length ? ' · ' + evs.length : ''}</h3>${adm ? '<small>Toque em um lance para corrigir.</small>' : ''}<div class="log${evs.length > 10 ? ' scr' : ''}" data-ks="lg-${p.id}" data-ks-end="1">${evs.map(e => adm ? `<div><button class="ghost" style="width:100%;text-align:left;min-height:36px;padding:4px 6px;border:0;font-weight:400" data-a="n:eedit" data-c="${p.id}" data-id="${e.id}">${evLine(e, p)} <span class="mut">✎</span></button></div>` : `<div>${evLine(e, p)}</div>`).join('') || '<small>Nenhum lance registrado.</small>'}</div>
  ${adm ? `<button style="width:100%;margin-top:8px" data-a="n:eedit" data-c="${p.id}" data-id="">＋ Adicionar lance</button>` : ''}
  ${N.ee && N.ee.ctx === p.id ? `<div class="card" data-sc="ee-${N.ee.id || 'novo'}">${eeForm()}</div>` : ''}
  ${faltaHtml(p)}
  <button class="pri cta" style="width:100%;margin-top:14px" data-a="n:mshare" data-id="${p.id}">📤 Compartilhar resumo da partida</button>
  <div class="row" style="margin-top:8px;flex-wrap:nowrap"><button class="sp" data-a="n:mdl" data-id="${p.id}">⬇️ Baixar imagem</button><button class="sp" data-a="n:mcopy" data-id="${p.id}">📋 Copiar texto</button></div>
  <button style="width:100%;margin-top:8px" data-a="n:wim" data-id="${p.id}">📸 Imagem com a foto do ${sa === sb ? 'time' : 'vencedor'}</button>
  ${adm ? `<button style="width:100%;margin-top:8px" data-a="n:mcount" data-id="${p.id}">${p.counts ? 'Tornar amistoso (não contar para o ranking)' : 'Voltar a contar para o ranking'}</button>
  <button class="dng ${N.mdcf ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:mdel" data-id="${p.id}">${N.mdcf ? 'Toque de novo para excluir esta partida' : 'Excluir partida'}</button>` : ''}`;
}
// 1.16.0: resumo curto — placar, gols com horário (para achar o replay) e defesas difíceis somadas por goleiro
function matchText(p) {
  const evs = N.evs[p.id] || [], [sa, sb] = score(evs), tn = sd => p[sd === 'a' ? 'name_a' : 'name_b'];
  const L = ['*' + N.g.name + '* · ' + whenShort(p.started_at || p.created_at) + (pelOf(p) && locTxt(pelOf(p)) ? ' · ' + locTxt(pelOf(p)) : ''), '*' + p.name_a + ' ' + sa + ' × ' + sb + ' ' + p.name_b + '*' + (p.counts ? '' : ' (amistoso)')];
  if (p.mode !== 'placar') {
    const gl = evs.filter(isGoal), cd = evs.filter(e => e.kind === 'am' || e.kind === 'vm');
    if (cd.length) { L.push(''); cd.forEach(e => L.push((e.kind === 'am' ? '🟨 ' : '🟥 ') + hhmm(e.at) + ' ' + (e.member_id ? nameOf(e.member_id, p) : tn(e.side)))); }
    if (gl.length) { L.push(''); gl.forEach(e => L.push((e.kind === 'gol' ? '⚽ ' : '🔴 ') + hhmm(e.at) + ' ' + (e.kind === 'gol' ? (e.member_id ? nameOf(e.member_id, p) : 'Gol') + (e.assist_id ? ' (assist. ' + nameOf(e.assist_id, p) + ')' : '') + ' · ' + tn(e.side) : (e.member_id ? nameOf(e.member_id, p) + ' (Gol contra)' : 'Gol contra') + ' · a favor do ' + tn(e.side)))); }
    const D = {}; evs.filter(e => e.kind === 'def' && e.member_id).forEach(e => { D[e.member_id] = (D[e.member_id] || 0) + 1; });
    const dl = Object.entries(D).sort((a, b) => b[1] - a[1]).map(([id, n]) => nameOf(id, p) + ' ' + n);
    if (dl.length) { L.push(''); L.push('🧤 Defesas difíceis: ' + dl.join(', ')); }
  }
  return L.join('\n');
}
async function drawMatch(p) {
  const evs = N.evs[p.id] || [], [sa, sb] = score(evs), S = tally(evs), mode = p.mode, W = 1080, F = 'Inter, system-ui, sans-serif';
  const gl = mode === 'placar' ? [] : evs.filter(isGoal);
  const D = {}; evs.filter(e => e.kind === 'def' && e.member_id).forEach(e => { D[e.member_id] = (D[e.member_id] || 0) + 1; });
  const dl = mode === 'completo' ? Object.entries(D).sort((a, b) => b[1] - a[1]) : [];
  const ord = ids => [...ids].sort((x, y) => (posOf(x, p) === 'GK' ? -1 : 0) - (posOf(y, p) === 'GK' ? -1 : 0) || ((S[y] || {}).g || 0) - ((S[x] || {}).g || 0) || nameOf(x, p).localeCompare(nameOf(y, p), 'pt-BR'));
  const A = ord(p.team_a), B = ord(p.team_b), rows = Math.max(A.length, B.length), rowH = 50;
  const H = 400 + (gl.length ? 70 + gl.length * 50 : 0) + (dl.length ? 80 : 0) + 120 + rows * rowH + 100 + 56;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const fit = (t, w) => { t = String(t); if (g.measureText(t).width <= w) return t; while (t.length > 1 && g.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; };
  g.fillStyle = '#0B192C'; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.fillStyle = '#94a3b8'; g.font = '600 32px ' + F; g.fillText(fit(((N.g && N.g.name) || 'DAZUM') + ' · ' + pelWhen(p) + (pelOf(p) && locTxt(pelOf(p)) ? ' · ' + locTxt(pelOf(p)) : ''), W - 120), W / 2, 66);
  const dot = (x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.stroke(); };
  // placar
  g.font = '700 40px ' + F; g.fillStyle = '#f8fafc'; g.fillText(fit(p.name_a, 360), 250, 160); g.fillText(fit(p.name_b, 360), 830, 160);
  dot(250, 200, p.color_a, 18); dot(830, 200, p.color_b, 18);
  g.font = '800 140px ' + F; g.fillStyle = '#f8fafc'; g.fillText(sa + ' × ' + sb, W / 2, 250);
  const dur = p.started_at && p.ended_at ? fmtT(new Date(p.ended_at) - new Date(p.started_at)) : '';
  g.font = '500 28px ' + F; g.fillStyle = '#94a3b8'; g.fillText([dur ? 'duração ' + dur : '', p.counts ? '' : 'amistoso'].filter(Boolean).join(' · '), W / 2, 310);
  let y = 380; g.textAlign = 'left';
  if (gl.length) {
    g.fillStyle = '#94a3b8'; g.font = '700 30px ' + F; g.fillText('Gols', 80, y); y += 10;
    gl.forEach(e => { y += 50; dot(96, y - 10, e.side === 'a' ? p.color_a : p.color_b, 12);
      g.fillStyle = '#fbbf24'; g.font = '700 30px ' + F; g.fillText(hhmm(e.at), 124, y);
      g.fillStyle = '#f8fafc'; g.font = '500 30px ' + F;
      const txt = e.kind === 'gol' ? '⚽ ' + (e.member_id ? nameOf(e.member_id, p) : 'Gol') + (e.assist_id ? '  (assist. ' + nameOf(e.assist_id, p) + ')' : '') : '🔴 ' + (e.member_id && nameOf(e.member_id, p) ? nameOf(e.member_id, p) + ' (Gol contra)' : 'Gol contra') + ' · a favor do ' + (e.side === 'a' ? p.name_a : p.name_b);
      g.fillText(fit(txt, W - 300), 230, y); });
    y += 60;
  }
  if (dl.length) { g.fillStyle = '#94a3b8'; g.font = '700 30px ' + F; g.fillText('🧤 Defesas difíceis', 80, y); g.fillStyle = '#f8fafc'; g.font = '500 30px ' + F; g.fillText(fit(dl.map(([id, n]) => nameOf(id, p) + ' ' + n).join(' · '), W - 160), 80, y + 44); y += 110; }
  // tabelas dos times lado a lado
  const cols = mode === 'placar' ? [] : mode === 'gols' ? [['⚽', 'g']] : [['⚽', 'g'], ['🅰️', 'a'], ['🧤', 'd']];
  const tbl = (x0, ids, nm, col, ga) => { const w = 470, cx = cols.map((c, k) => x0 + w - 40 - (cols.length - k) * 62);
    dot(x0 + 14, y - 12, col, 14); g.textAlign = 'left'; g.fillStyle = '#f8fafc'; g.font = '700 32px ' + F; g.fillText(fit(nm, w - 60), x0 + 40, y);
    g.font = '600 24px ' + F; g.fillStyle = '#64748b'; g.textAlign = 'center'; cols.forEach((c, k) => g.fillText(c[0], cx[k], y + 46)); g.fillText('GS', x0 + w - 40, y + 46);
    ids.forEach((id, i) => { const yy = y + 46 + (i + 1) * rowH, s = S[id] || {g: 0, a: 0, d: 0}, gk = posOf(id, p) === 'GK';
      if (i % 2 === 0) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(x0, yy - 34, w, rowH); }
      g.textAlign = 'left'; g.fillStyle = '#e2e8f0'; g.font = (s.g ? '700' : '500') + ' 28px ' + F; g.fillText(fit(nameOf(id, p), cx.length ? cx[0] - x0 - 40 : w - 90), x0 + 12, yy);
      g.textAlign = 'center'; g.font = '500 28px ' + F;
      cols.forEach((c, k) => { const v = c[1] === 'd' && !gk && !s.d ? '–' : s[c[1]] || 0; g.fillStyle = v && v !== '–' ? '#f8fafc' : '#475569'; g.fillText(String(v), cx[k], yy); });
      g.fillStyle = gk ? '#f8fafc' : '#475569'; g.fillText(gk ? String(ga) : '–', x0 + w - 40, yy); }); };
  tbl(50, A, p.name_a, p.color_a, sb); tbl(560, B, p.name_b, p.color_b, sa);
  g.textAlign = 'center'; g.fillStyle = '#475569'; g.font = '500 24px ' + F; g.fillText('⚽ gols · 🅰️ assistências · 🧤 defesas difíceis · GS gols sofridos · 🔴 Gol contra', W / 2, H - 90); await stamp(g, W, H - 36);
  return await new Promise(r => cv.toBlob(r, 'image/png'));
}
async function matchShare(p, down) {
  if (!p) return;
  let blob; try { blob = await drawMatch(p); } catch (e) { return toast('Não foi possível gerar a imagem'); }
  const file = new File([blob], 'partida-' + spParts(new Date(p.started_at || p.created_at).getTime()).d + '-' + hhmm(p.started_at || p.created_at).replace(':', 'h').replace(/h$/, '') + '.png', {type: 'image/png'});
  if (!down && navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], text: matchText(p)}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  if (!down) copyText(matchText(p)); toast(down ? 'Imagem baixada' : 'Imagem baixada. O resumo foi copiado para colar no WhatsApp.');
}
// 1.18.0: cartinha do jogador (estilo "seleção do ano"): overall = média dos colegas x 20 (5+ avaliações), estatísticas do ano
// 1.19.0: divulgação mensal do ranking (ranking fechado): vale até começar a próxima pelada (rank_release_active no banco)
// 1.21.0: critérios de desempate configuráveis (groups.rank_order {ln:[...], gk:[...]}); pontos sempre primeiro, nome por último
const RK_CRIT = {ln: [['v', 'Vitórias', 1], ['j', 'Jogos (partidas)', 1], ['apv', 'Aproveitamento (%)', 1], ['sg', 'Saldo de gols (SG)', 1], ['gp', 'Gols pró (GP)', 1], ['gc', 'Menos gols contra (GC)', -1], ['g', 'Gols (individuais)', 1], ['a', 'Assistências', 1], ['l', 'Menos derrotas', -1], ['e', 'Empates', 1]],
  gk: [['v', 'Vitórias', 1], ['j', 'Jogos (partidas)', 1], ['apv', 'Aproveitamento (%)', 1], ['gs', 'Menos gols sofridos (GS)', -1], ['def', 'Defesas difíceis', 1], ['l', 'Menos derrotas', -1], ['e', 'Empates', 1]]};
const RK_DEF = {ln: ['v', 'j', 'apv', 'sg', 'gp', 'g', 'a'], gk: ['v', 'j', 'apv', 'gs', 'def']};
const rkOrder = k => { const o = N.g && N.g.rank_order && Array.isArray(N.g.rank_order[k]) ? N.g.rank_order[k].filter(c => RK_CRIT[k].some(x => x[0] === c)) : null; return o || RK_DEF[k]; };
const rkVal = (s, c) => c === 'apv' ? (s.j ? s.pts / (3 * s.j) : 0) : c === 'sg' ? s.gp - s.gc : c === 'gs' ? s.gc : s[c] || 0;
const rkTxt = k => ['pontos'].concat(rkOrder(k).map(c => (l => l[0].toLowerCase() + l.slice(1))(RK_CRIT[k].find(x => x[0] === c)[1]))).join(' › ');
// 2.4.0: craque do período = 1º goleiro × 1º de linha: pontos e depois os critérios comuns (na ordem da linha)
const RK_COMMON = ['v', 'j', 'apv', 'l', 'e'];
function crqPick(G, L) { const g0 = G[0], l0 = L[0]; if (!g0 || !l0) return g0 ? topIds(G, true) : topIds(L, false);
  const O = rkOrder('ln').filter(c => RK_COMMON.includes(c)), C = (O.length ? O : ['v', 'j', 'apv']).map(c => [c, RK_CRIT.ln.find(x => x[0] === c)[2]]);
  const d = (l0.pts - g0.pts) || C.reduce((r, [c, k]) => r || k * (rkVal(l0, c) - rkVal(g0, c)), 0);
  return d > 0 ? topIds(L, false) : d < 0 ? topIds(G, true) : topIds(G, true).concat(topIds(L, false)); }
const selN = () => Math.max(1, opts().linha || 6);
// 2.5.3: empate em tudo repete a posição (1, 2, 2, 4…); nunca desempata por nome
const tieRank = (arr, same) => { const r = []; arr.forEach((x, i) => r.push(i && same(arr[i - 1], x) ? r[i - 1] : i + 1)); return r; };
const rkSame = gk => { const O = rkOrder(gk ? 'gk' : 'ln'); return (a, b) => a.pts === b.pts && O.every(c => rkVal(a, c) === rkVal(b, c)); };
const topIds = (A, gk) => A.length ? A.filter(x => rkSame(gk)(A[0], x)).map(x => x.id) : [];
function rkSort(arr, gk) { const k = gk ? 'gk' : 'ln', O = rkOrder(k).map(c => [c, RK_CRIT[k].find(x => x[0] === c)[2]]);
  return arr.map(x => ({...x, sg: x.gp - x.gc})).sort((x, y) => (y.pts - x.pts) || O.reduce((r, [c, d]) => r || d * (rkVal(y, c) - rkVal(x, c)), 0) || x.n.localeCompare(y.n, 'pt-BR')); }
function rkCfgHtml() {
  const R = N.rko, lab = (k, c) => RK_CRIT[k].find(x => x[0] === c)[1], bs = 'min-width:42px;padding:6px 0';
  const box = (k, t) => { const on = R[k], off = RK_CRIT[k].filter(c => !on.includes(c[0]));
    return `<b>${t}</b><div style="margin:6px 0 2px"><small class="mut">1º Pontos (fixo)</small></div>${on.map((c, i) => `<div class="row" style="flex-wrap:nowrap;margin:4px 0"><span class="sp">${i + 2}º ${esc(lab(k, c))}</span><button style="${bs}" ${i ? '' : 'disabled'} data-a="n:rko" data-k="${k}" data-c="${c}" data-v="up" aria-label="Subir">↑</button><button style="${bs}" ${i < on.length - 1 ? '' : 'disabled'} data-a="n:rko" data-k="${k}" data-c="${c}" data-v="dn" aria-label="Descer">↓</button><button style="${bs}" data-a="n:rko" data-k="${k}" data-c="${c}" data-v="rm" aria-label="Tirar">✕</button></div>`).join('')}
      ${off.length ? `<small>Não usados (toque para incluir no fim):</small><div class="chips" style="margin:4px 0 12px">${off.map(c => `<button class="chip" data-a="n:rko" data-k="${k}" data-c="${c[0]}" data-v="add">＋ ${esc(c[1])}</button>`).join('')}</div>` : '<div style="height:10px"></div>'}`; };
  const dirty = JSON.stringify(R) !== JSON.stringify({ln: rkOrder('ln'), gk: rkOrder('gk')});
  return `<h2>Critérios de desempate do ranking</h2><div class="card"><small>Valem para o ranking por Pontos, as posições nas cartas e a Seleção do mês. Primeiro contam os pontos; empatou, o app usa os critérios abaixo, na ordem; se ainda empatar, a ordem alfabética.</small>
    <div style="margin-top:10px">${box('ln', 'Jogadores de linha')}</div><div>${box('gk', 'Goleiros')}</div>
    <div class="row"><button class="sp" data-a="n:rkodef">Voltar ao padrão</button><button class="sp ${dirty ? 'pri' : ''}" data-a="n:rkosave">${dirty ? 'Salvar' : '✓ Salvo'}</button></div></div>`;
}
const relOn = () => !!(N.g && !N.g.ranking_open && N.g.rank_monthly && N.rel && N.g.rank_month);
const relMine = mk => !!(mk && relOn() && mk === N.g.rank_month);
const rankVis = mk => isAdm() || !!(N.g && N.g.ranking_open) || relMine(mk);
const canCard = (id, mk) => rankVis(mk) || (N.mem.find(m => m.id === id) || {}).user_id === N.uid;
const MESC = k => { const [y, m] = k.split('-'); return MESES[+m - 1] + ' ' + y; };
async function loadCardY(y) { if (N.cardY[y]) return; const L = {}; try { const r = await N.sb.rpc('card_year', {p_group: N.gid, p_year: y}); (r.data || []).forEach(x => L[x.member_id] = x.overall); } catch (e) {} N.cardY[y] = L; }
async function loadCardM(mk) { if (N.cardM[mk]) return; const L = {}; try { const r = await N.sb.rpc('card_month', {p_group: N.gid, p_month: mk}); (r.data || []).forEach(x => L[x.member_id] = x.overall); } catch (e) {} N.cardM[mk] = L; }
function rankHead(adm, mos, nowK) {
  const g = N.g, mlab = k => MESC(k).toLowerCase();
  if (g.ranking_open) return '';
  if (!adm) return relOn() ? `<div class="note">🏆 <b>Ranking de ${esc(mlab(g.rank_month))} divulgado.</b> Fica visível até o início da próxima pelada. Toque num nome para ver a carta do mês.</div>`
    : `<div class="note">🔒 O ranking completo está fechado${g.rank_monthly ? ' e os administradores divulgam o ranking de cada mês' : ' e será revelado pelos administradores'}. Aqui você vê só os seus números.</div>`;
  let h = `<div class="card warnbox"><b>🔒 Ranking fechado para os jogadores</b><br><small>${g.rank_monthly ? 'Eles veem só os próprios números, menos o mês que você divulgar.' : 'Eles veem só os próprios números. Você vê tudo.'}</small>`;
  if (g.rank_monthly && mos.length) {
    const prev = (() => { const [y, m] = nowK.split('-').map(Number); return m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0'); })();
    const sel = mos.includes(N.relm) ? N.relm : mos.includes(prev) ? prev : mos[0];
    if (relOn()) h += `<div class="note" style="margin-top:8px"><b>Ranking de ${esc(mlab(g.rank_month))} divulgado.</b> Todos veem esse mês (classificação e cartas) até o início da próxima pelada.<button class="dng ${N.rxcf ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:relx">${N.rxcf ? 'Confirmar: encerrar a divulgação' : 'Encerrar a divulgação agora'}</button></div>`;
    else h += `<label for="rel-m">Mês para divulgar</label><select id="rel-m" data-np="relm">${mos.map(k => `<option value="${k}" ${k === sel ? 'selected' : ''}>${MESC(k)}</option>`).join('')}</select>
      <button class="sec ${N.rlcf ? 'pri' : ''}" style="width:100%;margin-top:8px" data-a="n:rel" data-m="${sel}">${N.rlcf ? 'Toque de novo para divulgar e avisar todos' : `📣 Divulgar ranking de ${esc(mlab(sel))}`}</button>`;
  }
  return h + `<button style="width:100%;margin-top:8px" class="${N.rvcf ? 'pri' : ''}" data-a="n:reveal">${N.rvcf ? 'Toque de novo para divulgar o ranking completo' : '🏆 Divulgar o ranking completo para todos'}</button></div>`;
}
function cardYear() { const ys = [...new Set(N.parts.filter(p => p.status === 'encerrada' && p.counts).map(p => spDay(p.started_at || p.created_at).slice(0, 4)))].sort().reverse(), y = spDay(Date.now()).slice(0, 4); return ys.includes(y) ? y : (ys[0] || y); }
function cardData(id, mk) {
  const rod = mk && mk.startsWith('p:') ? mk.slice(2) : null, rp = rod && N.pel.find(x => x.id === rod);
  const y = rod ? spDay(rp ? rp.starts_at : Date.now()).slice(0, 4) : mk ? mk.slice(0, 4) : cardYear(), lbl = rod ? 'Rodada de ' + (rp ? dmy(rp.starts_at) : '') : mk ? MESC(mk) : y;
  const PP = N.parts.filter(p => p.status === 'encerrada' && (rod ? p.pelada_id === rod : p.counts && (mk ? spDay(p.started_at || p.created_at).slice(0, 7) === mk : spDay(p.started_at || p.created_at).slice(0, 4) === y)));
  const S = {}, R = {ln: {}, gk: {}};
  PP.forEach(p => { const t = tally(N.evs[p.id]), [sa, sb] = score(N.evs[p.id]);
    [[p.team_a, sa, sb], [p.team_b, sb, sa]].forEach(([ids, gp, gc]) => (ids || []).forEach(mid => { const gk = posOf(mid, p) === 'GK', q = t[mid];
      const add = s => { s.j++; s.gp += gp; s.gc += gc; if (gp > gc) { s.v++; s.pts += 3; } else if (gp === gc) { s.e++; s.pts += 1; } else s.l++; if (q) { s.g += q.g; s.a += q.a; s.def += q.d; } };
      const s = S[mid] || (S[mid] = {j: 0, v: 0, e: 0, l: 0, pts: 0, gp: 0, gc: 0, g: 0, a: 0, def: 0, gkj: 0, gkc: 0, pel: new Set()}); add(s); s.pel.add(p.pelada_id || p.id); if (gk) { s.gkj++; s.gkc += gc; }
      const mm = N.mem.find(x => x.id === mid); if (!mm || !mm.mensalista) return;
      const k = gk ? 'gk' : 'ln'; add(R[k][mid] || (R[k][mid] = {id: mid, n: mm.display_name, j: 0, v: 0, e: 0, l: 0, pts: 0, gp: 0, gc: 0, g: 0, a: 0, def: 0})); })); });
  const m = N.mem.find(x => x.id === id) || {display_name: '?', position: 'MEI'}, s = S[id] || {j: 0, v: 0, e: 0, l: 0, pts: 0, gp: 0, gc: 0, g: 0, a: 0, def: 0, gkj: 0, gkc: 0, pel: new Set()};
  const gk = s.j ? s.gkj * 2 >= s.j : m.position === 'GK';
  let rank = null;
  if (!rod && rankVis(mk)) { const k = gk ? 'gk' : 'ln', L = rkSort(Object.values(R[k]), gk);
    const i = L.findIndex(x => x.id === id); if (i >= 0) rank = tieRank(L, rkSame(gk))[i]; }
  const OV = rod ? {} : mk ? (N.cardM && N.cardM[mk]) || {} : (N.cardY && N.cardY[y]) || {}, ov = OV[id] != null ? OV[id] : null;
  const crq = !rod && rankVis(mk) ? crqPick(rkSort(Object.values(R.gk), true), rkSort(Object.values(R.ln), false)) : [];   // 2.7.1: especial = craque do mês/ano
  const tier = crq.includes(id) ? 'esp' : ov == null ? 'base' : ov >= 80 ? 'ouro' : ov >= 65 ? 'prata' : 'bronze';
  // 1.21.0: 6 números (3 de cada lado); JOGOS = partidas (V + E + D = JOGOS)
  const PL = (s1, s2, v) => [v === 0 || v === 1 ? s1 : s2, v];
  const st = (gk ? [PL('JOGO', 'JOGOS', s.j), PL('DEFESA', 'DEFESAS', s.def), PL('GOL SOF.', 'GOLS SOF.', s.gkc)] : [PL('JOGO', 'JOGOS', s.j), PL('GOL', 'GOLS', s.g), PL('ASSIST.', 'ASSIST.', s.a)]).concat([PL('VITÓRIA', 'VITÓRIAS', s.v), PL('EMPATE', 'EMPATES', s.e), PL('DERROTA', 'DERROTAS', s.l)]);
  if (rod && PP.length === 1 && s.j === 1) { const res = s.v ? (s.gp - s.gc > 0 ? 'VITÓRIA' : 'VITÓRIA') : s.e ? 'EMPATE' : 'DERROTA', pl = s.gp + '×' + s.gc;
    st.length = 0; st.push([res, pl]); if (gk) st.push(PL('DEFESA', 'DEFESAS', s.def)); else st.push(PL('GOL', 'GOLS', s.g), PL('ASSIST.', 'ASSIST.', s.a)); }
  return {raw: s, nPP: PP.length, m, y, mk, lbl, ov, rank, tier, gk, st, pos: gk ? 'GK' : (m.position === 'GK' ? 'MEI' : m.position || 'MEI'), wide: rank != null && R[gk ? 'gk' : 'ln'] ? Object.keys(R[gk ? 'gk' : 'ln']).length : 0};
}
const CARD_T = {ouro: ['#8a6410', '#f6dc7a', '#fff1b8', '#3a2804', '#7a5a0d'], prata: ['#7d8a93', '#e6ebee', '#ffffff', '#1f2a33', '#5c6a73'], bronze: ['#6e3f1c', '#d39a63', '#f3c99c', '#2e1607', '#6e3f1c'],
  esp: ['#050505', '#1c1c1c', '#3d3216', '#f2cf63', '#c9a43e'], base: ['#1f3a30', '#4f7566', '#9cc2b2', '#ffffff', '#2f5a4a']};
// 2.7.0: carta do mês/ano no estilo das cartas atuais dos jogos de futebol (desenho próprio).
// Bronze/prata/ouro/base: metálica, foto grande no topo, nome e 6 números em linha. Especial (líder): escura com raios dourados e moldura ornamentada.
const ST3 = {JOGO: 'JOG', JOGOS: 'JOG', GOL: 'GOL', GOLS: 'GOL', 'ASSIST.': 'AST', 'VITÓRIA': 'VIT', 'VITÓRIAS': 'VIT', EMPATE: 'EMP', EMPATES: 'EMP', 'DERROTA': 'DER', 'DERROTAS': 'DER', DEFESA: 'DEF', DEFESAS: 'DEF', 'GOL SOF.': 'GS', 'GOLS SOF.': 'GS'};
async function drawCard(id, mk, A) {
  const D0 = cardData(id, mk); if (A) { D0.ov = A.ov != null ? A.ov : null; D0.rank = null; D0.tier = A.tier || 'ouro'; if (A.pos) D0.pos = A.pos; }
  const esp = D0.tier === 'esp', [c1, c2, c3, ink, line] = CARD_T[D0.tier], W = 1080, H = 1480, x0 = 110, y0 = 40, w = 860, h = 1330;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const F = (wt, sz) => `${wt} ${sz}px Inter, system-ui, sans-serif`, fit = (t, sz, wt, max, min) => { g.font = F(wt, sz); while (g.measureText(t).width > max && sz > (min || 20)) { sz -= 2; g.font = F(wt, sz); } return sz; };
  if (!(A && A.cv)) { const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0B192C'); bg.addColorStop(1, '#13243B'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const gl = g.createRadialGradient(W / 2, H * .42, 40, W / 2, H * .42, 640); gl.addColorStop(0, (esp ? '#f2cf63' : line) + '40'); gl.addColorStop(1, '#00000000'); g.fillStyle = gl; g.fillRect(0, 0, W, H); }
  // formato: cantos de cima recortados para dentro, laterais retas e base em escudo
  const shape = ix => { const a = x0 + ix, b = y0 + ix, ww = w - ix * 2, hh = h - ix * 2, r = 92 - ix * .6;
    g.beginPath(); g.moveTo(a + r, b); g.lineTo(a + ww / 2 - 70, b); g.quadraticCurveTo(a + ww / 2, b + 26, a + ww / 2 + 70, b); g.lineTo(a + ww - r, b);
    g.arc(a + ww, b, r, Math.PI, Math.PI / 2, true); g.lineTo(a + ww, b + hh - 250);
    g.bezierCurveTo(a + ww, b + hh - 120, a + ww * .62, b + hh - 40, a + ww / 2, b + hh); g.bezierCurveTo(a + ww * .38, b + hh - 40, a, b + hh - 120, a, b + hh - 250);
    g.lineTo(a, b + r); g.arc(a, b, r, Math.PI / 2, 0, true); g.closePath(); };
  // fundo da carta
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 50; g.shadowOffsetY = 16; shape(0);
  if (esp) { const gr = g.createLinearGradient(x0, y0, x0 + w, y0 + h); gr.addColorStop(0, '#26200f'); gr.addColorStop(.5, '#0d0c0a'); gr.addColorStop(1, '#1c1608'); g.fillStyle = gr; }
  else { const gr = g.createLinearGradient(x0, y0, x0 + w * .8, y0 + h); gr.addColorStop(0, c3); gr.addColorStop(.35, c2); gr.addColorStop(.7, c3); gr.addColorStop(1, c1); g.fillStyle = gr; }
  g.fill(); g.restore();
  g.save(); shape(0); g.clip();
  if (esp) { // raios dourados saindo de trás da foto
    const cx = x0 + 290 + (w - 354) / 2, cy = y0 + 380; for (let k = 0; k < 28; k++) { const a0 = k * Math.PI * 2 / 28, a1 = a0 + .07; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 1600, cy + Math.sin(a0) * 1600); g.lineTo(cx + Math.cos(a1) * 1600, cy + Math.sin(a1) * 1600); g.closePath(); g.fillStyle = k % 2 ? 'rgba(242,207,99,.07)' : 'rgba(242,207,99,.025)'; g.fill(); }
    const gl = g.createRadialGradient(cx, cy, 20, cx, cy, 520); gl.addColorStop(0, 'rgba(242,207,99,.38)'); gl.addColorStop(1, 'rgba(242,207,99,0)'); g.fillStyle = gl; g.fillRect(x0, y0, w, h);
    g.strokeStyle = 'rgba(242,207,99,.18)'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x0 - 100 + k * 60, y0 + h * .78 + k * 22); g.lineTo(x0 + w + 100, y0 + h * .42 + k * 22); g.stroke(); } }
  else { // faixas metálicas em diagonal e linhas finas geométricas
    for (let k = -4; k < 12; k++) { g.fillStyle = k % 3 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)'; g.beginPath(); g.moveTo(x0 + k * 140, y0); g.lineTo(x0 + k * 140 + 46, y0); g.lineTo(x0 + k * 140 - 520, y0 + h); g.lineTo(x0 + k * 140 - 566, y0 + h); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; [[.15, .52], [.08, .6], [.9, .22]].forEach(([fx, fy]) => { g.beginPath(); g.moveTo(x0 + w * fx - 300, y0 + h * fy + 160); g.lineTo(x0 + w * fx + 300, y0 + h * fy - 160); g.stroke(); });
    const sh = g.createLinearGradient(x0, y0, x0 + w, y0 + h * .5); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(.4, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(x0, y0, w, h); }
  g.restore();
  // foto numa moldura arredondada, com borda suave e sombra (topo da foto preservado: rosto em cima)
  const im = (await loadImg(photoOf(id))) || (await loadImg(SIL)), PX = x0 + 290, PY = y0 + 96, PW = w - 290 - 64, PH = 600, PR = 44;
  const prr = () => { g.beginPath(); g.roundRect ? g.roundRect(PX, PY, PW, PH, PR) : g.rect(PX, PY, PW, PH); };
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 30; g.shadowOffsetY = 10; prr(); g.fillStyle = esp ? '#1a1206' : c2; g.fill(); g.restore();
  if (im) { g.save(); prr(); g.clip(); const k = Math.max(PW / im.width, PH / im.height); g.drawImage(im, PX + (PW - im.width * k) / 2, PY + Math.min(0, (PH - im.height * k) * .15), im.width * k, im.height * k);
    const fd = g.createLinearGradient(0, PY + PH * .72, 0, PY + PH); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = fd; g.fillRect(PX, PY, PW, PH); g.restore(); }
  prr(); g.lineWidth = 7; g.strokeStyle = esp ? '#e9c25a' : line; g.globalAlpha = .9; g.stroke(); g.globalAlpha = 1;
  g.beginPath(); g.roundRect ? g.roundRect(PX + 9, PY + 9, PW - 18, PH - 18, PR - 8) : g.rect(PX + 9, PY + 9, PW - 18, PH - 18); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.45)'; g.stroke();
  g.save(); shape(0); g.clip();
  g.restore();
  // molduras
  if (esp) { shape(0); g.lineWidth = 10; const gb = g.createLinearGradient(x0, y0, x0 + w, y0 + h); gb.addColorStop(0, '#fff1b8'); gb.addColorStop(.3, '#c9a43e'); gb.addColorStop(.6, '#f6dc7a'); gb.addColorStop(1, '#8a6410'); g.strokeStyle = gb; g.stroke();
    shape(22); g.lineWidth = 3; g.strokeStyle = 'rgba(242,207,99,.7)'; g.stroke(); shape(32); g.lineWidth = 1.5; g.strokeStyle = 'rgba(242,207,99,.35)'; g.stroke(); }
  else { shape(0); g.lineWidth = 6; g.strokeStyle = line; g.stroke(); shape(20); g.lineWidth = 2.5; g.globalAlpha = .55; g.strokeStyle = line; g.stroke(); g.globalAlpha = 1; }
  const tx = esp ? '#f2cf63' : ink;
  if (esp) { const lb = '★ CRAQUE ' + (D0.mk ? 'DO MÊS' : 'DO ANO') + ' ★'; g.font = F(900, 32); const lw = g.measureText(lb).width + 64, ly = PY + PH - 4;
    g.beginPath(); g.roundRect ? g.roundRect(PX + PW / 2 - lw / 2, ly - 30, lw, 60, 30) : g.rect(PX + PW / 2 - lw / 2, ly - 30, lw, 60);
    const rb = g.createLinearGradient(0, ly - 30, 0, ly + 30); rb.addColorStop(0, '#f6dc7a'); rb.addColorStop(1, '#b8860b'); g.fillStyle = rb; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1a1206'; g.stroke();
    g.fillStyle = '#1a1206'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lb, PX + PW / 2, ly + 2); g.textBaseline = 'alphabetic'; }
  // overall, posição e escudo (coluna da esquerda)
  g.textAlign = 'center'; g.fillStyle = tx; const cx0 = x0 + 150;
  if (esp) { g.save(); g.shadowColor = 'rgba(242,207,99,.55)'; g.shadowBlur = 24; }
  g.font = F(900, D0.ov == null ? 150 : 176); g.fillText(D0.ov == null ? (A ? '★' : '–') : String(D0.ov), cx0, y0 + 270); if (esp) g.restore();
  g.font = F(800, 64); g.fillText(D0.pos, cx0, y0 + 350);
  g.globalAlpha = .7; g.fillRect(cx0 - 52, y0 + 380, 104, 4); g.globalAlpha = 1;
  const crest = N.g.crest_path ? await loadImg(pub('crests', N.g.crest_path)) : null;
  if (crest) { const cy = y0 + 470; g.save(); g.beginPath(); g.arc(cx0, cy, 58, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = esp ? '#c9a43e' : line; g.stroke(); g.clip(); const k = Math.min(92 / crest.width, 92 / crest.height); g.drawImage(crest, cx0 - crest.width * k / 2, cy - crest.height * k / 2, crest.width * k, crest.height * k); g.restore(); }
  if (D0.rank) { const rt = D0.rank + 'º', cy = y0 + 590; g.font = F(900, 40); const rw = Math.max(96, g.measureText(rt).width + 40); g.beginPath(); g.roundRect ? g.roundRect(cx0 - rw / 2, cy - 30, rw, 60, 30) : g.rect(cx0 - rw / 2, cy - 30, rw, 60);
    g.fillStyle = esp ? '#f2cf63' : ink; g.fill(); g.fillStyle = esp ? '#1a1206' : c3; g.textBaseline = 'middle'; g.fillText(rt, cx0, cy + 2); g.textBaseline = 'alphabetic'; g.font = F(800, 22); g.fillStyle = tx; g.fillText('NO RANKING', cx0, cy + 58); }
  // nome
  const nm = (D0.m.display_name || '').toUpperCase(); g.fillStyle = tx; fit(nm, 96, 900, w - 140, 46);
  if (esp) { g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 18; } g.fillText(nm, x0 + w / 2, y0 + 830); if (esp) g.restore();
  // 6 números em linha: sigla em cima, valor embaixo
  const SX = x0 + 70, SW = w - 140, n = D0.st.length, cw = SW / n, sy = y0 + 900;
  if (esp) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.roundRect ? g.roundRect(SX - 20, sy - 10, SW + 40, 170, 26) : g.rect(SX - 20, sy - 10, SW + 40, 170); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(242,207,99,.5)'; g.stroke(); }
  else { g.globalAlpha = .4; g.fillStyle = line; g.fillRect(SX, sy - 18, SW, 3); g.globalAlpha = 1; }
  D0.st.forEach(([lb, v], i) => { const cx = SX + cw * i + cw / 2, lab = ST3[lb] || String(lb).slice(0, 3), val = typeof v === 'string' ? v : String(v);
    g.fillStyle = esp ? 'rgba(242,207,99,.85)' : tx; g.globalAlpha = esp ? 1 : .8; g.font = F(800, 30); g.fillText(lab, cx, sy + 44); g.globalAlpha = 1;
    g.fillStyle = esp ? '#fff' : tx; fit(val, 74, 900, cw - 10, 36); g.fillText(val, cx, sy + 128); });
  // rodapé: período e grupo
  g.fillStyle = tx; g.globalAlpha = .45; g.fillRect(x0 + w / 2 - 160, y0 + 1100, 320, 3); g.globalAlpha = 1;
  g.font = F(800, 36); g.fillText(D0.mk ? D0.lbl : `Temporada ${D0.y}`, x0 + w / 2, y0 + 1160);
  g.font = F(600, 28); g.globalAlpha = .85; let gn = N.g.name; while (g.measureText(gn).width > w - 300 && gn.length > 6) gn = gn.slice(0, -2) + '…'; g.fillText(gn, x0 + w / 2, y0 + 1204); g.globalAlpha = 1;
  if (A && A.cv) return cv;
  await stamp(g, W, H - 30);
  return await new Promise(r => cv.toBlob(r, 'image/png'));
}
// 2.5.0: imagens dos destaques: individual (a carta do premiado) e coletiva (todas as cartas); sem nota
// 2.6.0: carta própria dos destaques, com tema e número principal de cada prêmio (sem bronze/prata/ouro)
const AW_TH = {
  crq: {bg: ['#2a1d05', '#0a0806'], ac: '#f2cf63', gl: '★', hero: 'ov'},
  gk: {bg: ['#06403d', '#03181a'], ac: '#5eead4', gl: '🧤', hero: 'ov'},
  pos: {bg: ['#17307a', '#0a1236'], ac: '#93c5fd', gl: '⭐', hero: 'ov'},
  art: {bg: ['#6b1a08', '#1f0702'], ac: '#ff8a4c', gl: '⚽', hero: 'g'},
  gar: {bg: ['#45177a', '#14072a'], ac: '#c9a7ff', gl: '🅰️', hero: 'a'},
  par: {bg: ['#22313f', '#0b1118'], ac: '#9fd3ff', gl: '🧱', hero: 'def'},
  per: {bg: ['#4d3d17', '#1a1408'], ac: '#e2c97a', gl: '🥴', hero: 'ov'}};
const awPos = a => a.k === 'pos' ? a.pos : a.k === 'gk' || a.k === 'par' ? 'GK' : null;
// 2.7.0: melhor por posição com cor e símbolo de cada posição (society, campo e futsal)
const AW_POS = {ZAG: {bg: ['#17307a', '#0a1236'], ac: '#93c5fd', gl: '🛡️'}, FIXO: {bg: ['#17307a', '#0a1236'], ac: '#93c5fd', gl: '🛡️'},
  LAT: {bg: ['#0b4a6e', '#04192a'], ac: '#67e8f9', gl: '⚡'}, VOL: {bg: ['#312e81', '#11102e'], ac: '#a5b4fc', gl: '⚙️'},
  MEI: {bg: ['#14532d', '#05200f'], ac: '#86efac', gl: '🧠'}, ALA: {bg: ['#3f6212', '#152306'], ac: '#d9f99d', gl: '💨'},
  'PIVÔ': {bg: ['#831843', '#2a0716'], ac: '#f9a8d4', gl: '🎯'}, ATA: {bg: ['#7f1d1d', '#260707'], ac: '#fca5a5', gl: '🔥'}};
async function awCardCv(a, id) {
  const T = a.k === 'pos' ? Object.assign({hero: 'ov'}, AW_POS[a.pos] || AW_TH.pos) : AW_TH[a.k] || AW_TH.pos, D = cardData(id, 'p:' + N.aw.pid), s0 = D.raw, ovr = N.aw.ov && N.aw.ov[id], ov = ovr == null ? null : Number(ovr);
  const W = 1080, H = 1480, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const F = (w, sz) => `${w} ${sz}px Inter, system-ui, sans-serif`, fit = (t, sz, wt, max, min) => { x.font = F(wt, sz); while (x.measureText(t).width > max && sz > (min || 20)) { sz -= 2; x.font = F(wt, sz); } return sz; };
  const rr = (a0, b0, w0, h0, r0) => { x.beginPath(); x.roundRect ? x.roundRect(a0, b0, w0, h0, r0) : x.rect(a0, b0, w0, h0); };
  // fundo da carta: gradiente do tema, faixas diagonais e o símbolo do prêmio bem grande, apagado
  x.save(); rr(24, 24, W - 48, H - 48, 64); x.clip();
  const bg = x.createLinearGradient(0, 0, W * .4, H); bg.addColorStop(0, T.bg[0]); bg.addColorStop(1, T.bg[1]); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(W / 2, 600, 40, W / 2, 600, 620); glow.addColorStop(0, T.ac + '55'); glow.addColorStop(1, T.ac + '00'); x.fillStyle = glow; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.035)'; [[-200, 0], [260, 0], [720, 0]].forEach(([ox]) => { x.beginPath(); x.moveTo(ox, H); x.lineTo(ox + 170, H); x.lineTo(ox + 170 + 700, 0); x.lineTo(ox + 700, 0); x.closePath(); x.fill(); });
  x.save(); x.globalAlpha = .10; x.translate(W - 170, H - 300); x.rotate(-.22); x.font = F(400, 520); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = T.ac; x.fillText(T.gl, 0, 0); x.restore();
  x.restore();
  rr(24, 24, W - 48, H - 48, 64); x.lineWidth = 8; x.strokeStyle = T.ac; x.stroke();
  rr(48, 48, W - 96, H - 96, 46); x.lineWidth = 2; x.strokeStyle = T.ac + '66'; x.stroke();
  // topo: escudo, grupo e data
  const crest = N.g.crest_path ? await loadImg(pub('crests', N.g.crest_path)) : null, tx = crest ? 196 : 96;
  if (crest) { x.save(); x.beginPath(); x.arc(136, 128, 46, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip(); const k = Math.min(74 / crest.width, 74 / crest.height); x.drawImage(crest, 136 - crest.width * k / 2, 128 - crest.height * k / 2, crest.width * k, crest.height * k); x.restore(); }
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = 'rgba(255,255,255,.72)'; fit(N.g.name.toUpperCase(), 30, 800, W - tx - 96); x.fillText(N.g.name.toUpperCase(), tx, 118);
  x.fillStyle = T.ac; x.font = F(800, 28); x.fillText('DESTAQUES DA RODADA · ' + dmy(N.aw.at), tx, 160);
  // título do prêmio
  const tt = a.t.toUpperCase(); x.textAlign = 'center'; x.fillStyle = '#fff'; fit(tt, 88, 900, W - 160, 44); x.fillText(tt, W / 2, 284);
  x.fillStyle = T.ac; x.fillRect(W / 2 - 70, 308, 140, 8);
  // foto num círculo com anel do tema e a posição
  const cy = 610, R = 250, sil = await loadImg(SIL), im = (await loadImg(photoOf(id))) || sil;
  x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 40; x.beginPath(); x.arc(W / 2, cy, R + 16, 0, 7); x.fillStyle = T.ac; x.fill(); x.restore();
  x.beginPath(); x.arc(W / 2, cy, R + 6, 0, 7); x.fillStyle = T.bg[1]; x.fill();
  x.save(); x.beginPath(); x.arc(W / 2, cy, R, 0, 7); x.clip(); if (im) { const s2 = Math.min(im.width, im.height); x.drawImage(im, (im.width - s2) / 2, (im.height - s2) / 2, s2, s2, W / 2 - R, cy - R, R * 2, R * 2); } x.restore();
  const ps = awPos(a) || D.pos; if (ps) { x.font = F(900, 38); const pw = x.measureText(ps).width + 56; rr(W / 2 - pw / 2, cy + R - 10, pw, 64, 32); x.fillStyle = T.ac; x.fill(); x.fillStyle = T.bg[1]; x.textBaseline = 'middle'; x.fillText(ps, W / 2, cy + R + 23); x.textBaseline = 'alphabetic'; }
  // nome
  const nm = (N.mem.find(m => m.id === id) || {display_name: '?'}).display_name.toUpperCase(); x.fillStyle = '#fff'; fit(nm, 96, 900, W - 160, 44); x.fillText(nm, W / 2, 1000);
  // número principal do prêmio
  const one = D.nPP === 1 && s0.j === 1, PL = (n, a1, b1) => n + ' ' + (n === 1 ? a1 : b1);
  let hv, hl;
  if (T.hero === 'ov') { hv = ov != null ? String(ov) : '★'; hl = ov != null ? 'NOTA DA RODADA' : 'DESTAQUE'; }
  else { const n = a.qt != null ? a.qt : (s0[T.hero] || 0); hv = String(n); hl = {g: n === 1 ? 'GOL NA RODADA' : 'GOLS NA RODADA', a: n === 1 ? 'ASSISTÊNCIA' : 'ASSISTÊNCIAS', def: n === 1 ? 'DEFESA DIFÍCIL' : 'DEFESAS DIFÍCEIS'}[T.hero]; }
  x.save(); x.shadowColor = T.ac + '88'; x.shadowBlur = 30; x.fillStyle = T.ac; x.font = F(900, 210); x.fillText(hv, W / 2, 1222); x.restore();
  x.fillStyle = 'rgba(255,255,255,.88)'; x.font = F(800, 36); x.fillText(hl, W / 2, 1276);
  // complementos: resultado da partida (ou jogos do rodízio) e os números que não são o principal
  const res = s0.v ? 'VITÓRIA' : s0.e ? 'EMPATE' : 'DERROTA', chips = [];
  if (s0.j) chips.push(one ? `${s0.gp}×${s0.gc} ${res}` : `${PL(s0.j, 'JOGO', 'JOGOS')} · ${s0.v}V ${s0.e}E ${s0.l}D`);
  const gk = awPos(a) === 'GK' || D.gk;
  if (gk) { const p2 = []; if (T.hero !== 'def') p2.push(PL(s0.def, 'DEFESA', 'DEFESAS')); p2.push(PL(s0.gkc || 0, 'GOL SOF.', 'GOLS SOF.')); chips.push(p2.join(' · ')); }
  else { const p2 = []; if (T.hero !== 'g') p2.push(PL(s0.g, 'GOL', 'GOLS')); if (T.hero !== 'a') p2.push(PL(s0.a, 'ASSIST.', 'ASSIST.')); if (p2.length) chips.push(p2.join(' · ')); }
  if (T.hero !== 'ov' && ov != null) chips.push('NOTA ' + ov);
  x.font = F(800, 30); const cw = chips.map(c => x.measureText(c).width + 48), gap = 16; let tot = cw.reduce((q, w0) => q + w0, 0) + gap * (chips.length - 1), sc = Math.min(1, (W - 140) / tot);
  let cx0 = W / 2 - tot * sc / 2; chips.forEach((c, i) => { const w0 = cw[i] * sc; rr(cx0, 1318, w0, 66, 33); x.fillStyle = 'rgba(255,255,255,.10)'; x.fill(); x.lineWidth = 2; x.strokeStyle = T.ac + '99'; x.stroke();
    x.fillStyle = '#fff'; x.font = F(800, Math.round(30 * sc)); x.textBaseline = 'middle'; x.fillText(c, cx0 + w0 / 2, 1352); x.textBaseline = 'alphabetic'; cx0 += w0 + gap * sc; });
  return cv;
}
async function drawAwOne(a, id) {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const T = AW_TH[a.k] || AW_TH.pos, bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0B192C'); bg.addColorStop(1, '#13243B'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 700); glow.addColorStop(0, T.ac + '33'); glow.addColorStop(1, T.ac + '00'); x.fillStyle = glow; x.fillRect(0, 0, W, H);
  const c = await awCardCv(a, id), ch = 1250, cw = c.width * ch / c.height; x.drawImage(c, (W - cw) / 2, 18, cw, ch);
  await stamp(x, W, H - 40);
  return await new Promise(r => cv.toBlob(r, 'image/png'));
}
async function drawAwAll() {
  const L = awList(), cells = []; L.forEach(a => (a.ids || []).forEach(id => cells.push([a, id])));
  const W = 1080, cols = cells.length <= 4 ? 2 : 3, cw = cols === 2 ? 470 : 320, chh = Math.round(cw * 1480 / 1080), gap = 22, rows = Math.ceil(cells.length / cols);
  const H = 210 + rows * (chh + gap) + 100, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0B192C'); bg.addColorStop(1, '#13243B'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.textAlign = 'center'; x.fillStyle = '#94A3B8'; x.font = '700 30px Inter, system-ui, sans-serif'; x.fillText(N.g.name.toUpperCase(), W / 2, 72);
  x.fillStyle = '#fff'; x.font = '900 60px Inter, system-ui, sans-serif'; x.fillText('DESTAQUES DA RODADA', W / 2, 140);
  x.fillStyle = '#f2cf63'; x.font = '800 32px Inter, system-ui, sans-serif'; x.fillText(whenShort(N.aw.at), W / 2, 184);
  const C = await Promise.all(cells.map(([a, id]) => awCardCv(a, id)));
  cells.forEach((c0, i) => { const r = Math.floor(i / cols), k = i % cols, n = Math.min(cols, cells.length - r * cols), x0 = (W - (n * cw + (n - 1) * gap)) / 2 + k * (cw + gap), y0 = 210 + r * (chh + gap);
    x.drawImage(C[i], x0, y0, cw, chh); });
  await stamp(x, W, H - 44);
  return await new Promise(r => cv.toBlob(r, 'image/png'));
}
function awiClose() { if (N.awi && N.awi.url) URL.revokeObjectURL(N.awi.url); N.awi = null; }
function awiHtml() {
  const c = N.awi; if (!c) return '';
  return `<div class="ov" style="z-index:40"><div class="box" style="max-width:420px;text-align:center">${c.url ? `<img src="${c.url}" alt="${esc(c.title)}" style="width:100%;border-radius:14px">` : '<p style="margin:40px 0">Gerando a imagem…</p>'}
    <div class="row" style="margin-top:10px"><button class="pri cta sp" data-a="n:awish" ${c.url ? '' : 'disabled'}>📤 Compartilhar</button><button class="sp" data-a="n:awidl" ${c.url ? '' : 'disabled'}>⬇️ Baixar</button></div>
    <button style="width:100%;margin-top:8px" data-a="n:awix">Fechar</button></div></div>`;
}
function cardClose() { if (N.card && N.card.url) URL.revokeObjectURL(N.card.url); N.card = null; }
function cardHtml() {
  const c = N.card; if (!c) return ''; const D0 = cardData(c.id, c.mk);
  return `<div class="ov" style="z-index:40"><div class="box" style="max-width:420px;text-align:center">${c.url ? `<img src="${c.url}" alt="Carta de ${esc(D0.m.display_name)}" style="width:100%;border-radius:14px">` : '<p style="margin:40px 0">Gerando a carta…</p>'}
    <div class="row" style="margin-top:10px"><button class="pri cta sp" data-a="n:cardsh" ${c.url ? '' : 'disabled'}>📤 Compartilhar</button><button class="sp" data-a="n:carddl" ${c.url ? '' : 'disabled'}>⬇️ Baixar</button></div>
    <button style="width:100%;margin-top:8px" data-a="n:cardx">Fechar</button>
    <small style="display:block;margin-top:8px;text-align:left">O número grande é a média das avaliações dos colegas (de 1 a 5) vezes 20, ${D0.mk ? 'só nas peladas do mês' : 'nas peladas do ano'}, a partir de 5 avaliações (notas fora do padrão não contam); sem isso aparece "–". A cor vem do número: bronze até 64, prata de 65 a 79 e ouro a partir de 80; o 1º do ranking ganha a carta especial. Estatísticas de ${esc(D0.mk ? D0.lbl.toLowerCase() : D0.y)} (só o que conta no ranking): jogos = partidas jogadas (vitórias + empates + derrotas).</small></div></div>`;
}
// 1.19.0: Seleção do mês (imagem para o Instagram, feed 1080x1350 e story 1080x1920): goleiro líder + os N primeiros do ranking de linha
// 1.22.0: estatísticas de um período (ano 'AAAA' ou mês 'AAAA-MM'), só mensalistas e partidas que contam
const perLab = k => k.length === 4 ? k : MESC(k);
function periodRank(key) {
  const PP = N.parts.filter(p => p.status === 'encerrada' && p.counts && spDay(p.started_at || p.created_at).slice(0, key.length) === key);
  const R = {ln: {}, gk: {}}, A = {}, pc = {};
  PP.forEach(p => { const t = tally(N.evs[p.id]), [sa, sb] = score(N.evs[p.id]), pid = p.pelada_id || p.id;
    [[p.team_a, sa, sb], [p.team_b, sb, sa]].forEach(([ids, gp, gc]) => (ids || []).forEach(id => {
      const m = N.mem.find(x => x.id === id); if (!m || !m.mensalista) return;
      const ps = posOf(id, p), k = ps === 'GK' ? 'gk' : 'ln', s = R[k][id] || (R[k][id] = {id, n: m.display_name, j: 0, v: 0, e: 0, l: 0, pts: 0, gp: 0, gc: 0, g: 0, a: 0, def: 0, pel: new Set()});
      if (ps && ps !== 'GK') { const c = pc[id] || (pc[id] = {}); c[ps] = (c[ps] || 0) + 1; }
      s.pel.add(pid); s.j++; s.gp += gp; s.gc += gc; if (gp > gc) { s.v++; s.pts += 3; } else if (gp === gc) { s.e++; s.pts += 1; } else s.l++;
      const q = t[id]; if (q) { s.g += q.g; s.a += q.a; s.def += q.d; }
      const ag = A[id] || (A[id] = {id, n: m.display_name, j: 0, g: 0, a: 0, pel: new Set()}); ag.j++; ag.pel.add(pid); if (q) { ag.g += q.g; ag.a += q.a; } })); });
  Object.values(R.ln).concat(Object.values(R.gk), Object.values(A)).forEach(s => s.np = s.pel.size);
  const posM = id => { const c = pc[id]; if (c) return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; const m = N.mem.find(x => x.id === id); return m && m.position && m.position !== 'GK' ? m.position : defPos(); };
  return {PP, NP: new Set(PP.map(p => p.pelada_id || p.id)).size, ln: rkSort(Object.values(R.ln), false), gk: rkSort(Object.values(R.gk), true), A: Object.values(A), posM, hasG: PP.some(p => p.mode !== 'placar'), hasA: PP.some(p => p.mode === 'completo')};
}
const monthRank = periodRank;
// notas da Seleção: mês = média do mês (card_month); ano = média dos últimos 12 meses (card_ratings)
const selOV = key => key.length === 4 ? (N.cardY && N.cardY[key]) || {} : (N.cardM && N.cardM[key]) || {};
async function drawSel(mk, fmt) {
  const M = periodRank(mk), yr = mk.length === 4, TIT = yr ? 'SELEÇÃO DO ANO' : 'SELEÇÃO DO MÊS'; if (!M.PP.length || !(M.ln.length || M.gk.length)) return null;
  const story = fmt === 'story', W = 1080, H = story ? 1920 : 1350, n = Math.max(1, opts().linha || 6), OV = selOV(mk);
  const lR = tieRank(M.ln, rkSame(false)), gR = tieRank(M.gk, rkSame(true)), gks = M.gk.filter((s, i) => gR[i] === 1), gk = gks[0], line = M.ln.filter((s, i) => lR[i] <= n);
  const lay = {gk: gks.map(s => s.id), field: line.map(s => s.id), bench: [], num: {}, pos: {}};
  line.forEach(s => lay.pos[s.id] = M.posM(s.id)); gks.forEach(s => lay.pos[s.id] = 'GK');
  const ptsOf = {}; line.concat(gks).forEach(s => ptsOf[s.id] = s.pts);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const F = (w, sz) => `${w} ${sz}px Inter, system-ui, sans-serif`, GOLD = '#f2cf63';
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0B192C'); bg.addColorStop(1, '#13243B'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const crest = N.g.crest_path ? await loadImg(pub('crests', N.g.crest_path)) : null;
  const crestAt = (cx, cy, r) => { if (!crest) return; x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip(); const k = Math.min(r * 1.6 / crest.width, r * 1.6 / crest.height); x.drawImage(crest, cx - crest.width * k / 2, cy - crest.height * k / 2, crest.width * k, crest.height * k); x.restore(); };
  const fit = (t, sz, wt, max) => { x.font = F(wt, sz); while (x.measureText(t).width > max && sz > 18) { sz -= 2; x.font = F(wt, sz); } return sz; };
  let px0, FW, fy, fh, f0, bh;
  x.textBaseline = 'alphabetic';
  if (story) { crestAt(W / 2, 140, 64); x.textAlign = 'center'; x.fillStyle = '#94A3B8'; fit(N.g.name.toUpperCase(), 32, 700, 960); x.fillText(N.g.name.toUpperCase(), W / 2, 254);
    x.fillStyle = '#fff'; fit(TIT, 90, 900, 1000); x.fillText(TIT, W / 2, 352); x.fillStyle = GOLD; x.font = F(800, 44); x.fillText(perLab(mk).toUpperCase(), W / 2, 418);
    px0 = 20; FW = W - 40; fy = 452; fh = 1206; f0 = 0; bh = 170; }
  else { const tx = crest ? 186 : 40; crestAt(98, 110, 62); x.textAlign = 'left'; x.fillStyle = '#94A3B8'; fit(N.g.name.toUpperCase(), 28, 700, W - tx - 40); x.fillText(N.g.name.toUpperCase(), tx, 64);
    x.fillStyle = '#fff'; fit(TIT, 66, 900, W - tx - 40); x.fillText(TIT, tx, 144); x.fillStyle = GOLD; x.font = F(800, 34); x.fillText(perLab(mk).toUpperCase(), tx, 198);
    px0 = 24; FW = W - 48; fy = 224; fh = 912; f0 = .36; bh = 132; }
  // campo: parte visível de um campo inteiro (de f0 até o gol de baixo; o goleiro fica embaixo)
  const TF = turf(), q = isQuadra();
  const C0 = {quadra: ['#2b6cb0', '#245d99'], preto: ['#262928', '#1a1c1b'], verde: ['#2f8f46', '#24763a'], natural: ['#3d9638', '#2c742a']}[TF] || ['#2f8f46', '#24763a'];
  const fg = x.createLinearGradient(0, fy, 0, fy + fh); fg.addColorStop(0, C0[0]); fg.addColorStop(1, C0[1]); x.fillStyle = fg; x.beginPath(); x.roundRect ? x.roundRect(px0, fy, FW, fh, 22) : x.rect(px0, fy, FW, fh); x.fill();
  const m = 28, L0 = px0 + m, L1 = px0 + FW - m, LW = L1 - L0, T = fy + m, B = fy + fh - m, V = v => T + (v - f0) / (1 - f0) * (B - T), VL = (B - T) / (1 - f0);
  x.save(); x.beginPath(); x.roundRect ? x.roundRect(px0, fy, FW, fh, 22) : x.rect(px0, fy, FW, fh); x.clip();
  if (TF !== 'quadra') for (let k = 0; k < 14; k++) if (k % 2) { const a = V(k / 14), b = V((k + 1) / 14); if (b > fy) { x.fillStyle = 'rgba(255,255,255,.045)'; x.fillRect(px0, Math.max(fy, a), FW, b - Math.max(fy, a)); } }
  x.strokeStyle = 'rgba(255,255,255,.78)'; x.lineWidth = 4;
  x.beginPath(); x.moveTo(L0, f0 > 0 ? fy : T); x.lineTo(L0, B); x.lineTo(L1, B); x.lineTo(L1, f0 > 0 ? fy : T); if (!f0) x.lineTo(L0, T); x.stroke();
  x.beginPath(); x.moveTo(L0, V(.5)); x.lineTo(L1, V(.5)); x.stroke(); x.beginPath(); x.arc(L0 + LW / 2, V(.5), LW * .14, 0, 7); x.stroke();
  x.beginPath(); x.arc(L0 + LW / 2, V(.5), 6, 0, 7); x.fillStyle = 'rgba(255,255,255,.85)'; x.fill();
  const area = (top) => { const yb = top ? V(0) : V(1), dir = top ? 1 : -1;
    if (q) { x.beginPath(); x.ellipse(L0 + LW / 2, yb, LW * .26, VL * .15, 0, top ? 0 : Math.PI, top ? Math.PI : 2 * Math.PI); x.stroke(); return; }
    x.strokeRect(L0 + LW * .2, top ? yb : yb - VL * .16, LW * .6, VL * .16); x.strokeRect(L0 + LW * .36, top ? yb : yb - VL * .055, LW * .28, VL * .055);
    x.beginPath(); x.arc(L0 + LW / 2, yb + dir * VL * .11, 5, 0, 7); x.fillStyle = 'rgba(255,255,255,.85)'; x.fill(); };
  area(false); if (!f0) area(true);
  x.restore();
  // jogadores espalhados pelo campo visível (fileiras do ataque, em cima, até o goleiro, embaixo)
  const sil = await loadImg(SIL), all = lay.gk.concat(lay.field), photos = {};
  await Promise.all(all.map(async id => { photos[id] = (await loadImg(photoOf(id))) || sil; }));
  const rowsL = posRows(lay).filter(r0 => r0.length).slice().reverse(), slots = rowsL.concat(lay.gk.length ? [lay.gk] : []);
  const widest = Math.max(1, ...slots.map(r0 => r0.length)), yTop = fy + (story ? 130 : 112), yBot = fy + fh - (story ? 160 : 150), step = slots.length > 1 ? (yBot - yTop) / (slots.length - 1) : 0;
  const r = Math.max(42, Math.min(story ? 96 : 84, slots.length > 1 ? (step - 34) / 2.5 : 90, (LW / widest - 70) / 2));
  const player = (id, cx, cy) => {
    x.save(); x.beginPath(); x.arc(cx, cy, r + 9, 0, 7); x.fillStyle = GOLD; x.fill(); x.beginPath(); x.arc(cx, cy, r + 3, 0, 7); x.fillStyle = '#fff'; x.fill();
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); const im = photos[id]; if (im) { const s2 = Math.min(im.width, im.height); x.drawImage(im, (im.width - s2) / 2, (im.height - s2) / 2, s2, s2, cx - r, cy - r, r * 2, r * 2); } x.restore();
    const ps = lay.pos[id] || defPos(), fs = Math.round(r * .3); x.font = F(800, fs); const tw = x.measureText(ps).width + fs * .8, ph = fs * 1.45, bx = cx - r * .78 - tw / 2, by = cy - r * .98;
    x.beginPath(); x.roundRect ? x.roundRect(bx, by, tw, ph, ph / 2) : x.rect(bx, by, tw, ph); x.fillStyle = '#fff'; x.fill(); x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ps, bx + tw / 2, by + ph / 2 + 1);
    const ov = OV[id]; if (ov != null) { const rr = r * .4, ox = cx + r * .82, oy = cy - r * .74; x.beginPath(); x.arc(ox, oy, rr, 0, 7); x.fillStyle = '#111'; x.fill(); x.lineWidth = 4; x.strokeStyle = GOLD; x.stroke();
      x.fillStyle = GOLD; x.font = F(900, Math.round(rr * 1.05)); x.fillText(String(ov), ox, oy + 2); }
    let nm = nameOf(id).toUpperCase(); x.font = F(900, Math.round(r * .42)); x.textBaseline = 'top'; while (x.measureText(nm).width > r * 3.3 && nm.length > 4) nm = nm.slice(0, -2) + '…';
    x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = 'rgba(0,0,0,.6)'; x.strokeText(nm, cx, cy + r + 14); x.fillStyle = '#fff'; x.fillText(nm, cx, cy + r + 14);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
  slots.forEach((row, k) => row.forEach((id, j) => player(id, L0 + LW * (j + 1) / (row.length + 1), slots.length > 1 ? yTop + k * step : fy + fh / 2)));
  // destaques
  const top = (k) => { const L = M.A.filter(s => s[k] > 0).sort((a, b) => b[k] - a[k] || a.j - b.j || a.n.localeCompare(b.n, 'pt-BR')); if (!L.length) return null; const t = L.filter(s => s[k] === L[0][k]);
    return {n: t.length > 2 ? t[0].n + ' e mais ' + (t.length - 1) : t.map(s => s.n).join(' e '), v: L[0][k]}; };
  const boxes = [];
  if (M.ln[0]) boxes.push(['🏆 DESTAQUE', M.ln[0].n, M.ln[0].pts + ' pontos']);
  const ar = M.hasG && top('g'); if (ar) boxes.push(['⚽ ARTILHEIRO', ar.n, ar.v + (ar.v > 1 ? ' gols' : ' gol')]);
  const ga = M.hasA && top('a'); if (ga) boxes.push(['🅰️ GARÇOM', ga.n, ga.v + (ga.v > 1 ? ' assistências' : ' assistência')]);
  if (boxes.length < 3 && gk) boxes.push(['🧤 GOLEIRO', gk.n, gk.gc + ' gols sofridos']);
  if (boxes.length < 3) boxes.push(['📅 PARTIDAS', String(M.PP.length), yr ? 'no ano' : 'no mês']);
  const by0 = fy + fh + 16, gap = 16, nb = Math.min(3, boxes.length), bw = (W - 2 * px0 - gap * (nb - 1)) / nb;
  boxes.slice(0, 3).forEach(([lb, nm, v], i) => { const bx = px0 + i * (bw + gap); x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.roundRect ? x.roundRect(bx, by0, bw, bh, 20) : x.rect(bx, by0, bw, bh); x.fill();
    x.textAlign = 'center'; x.fillStyle = '#94A3B8'; x.font = F(800, story ? 26 : 22); x.fillText(lb, bx + bw / 2, by0 + (story ? 46 : 36));
    x.fillStyle = '#fff'; fit(nm, story ? 42 : 34, 900, bw - 28); x.fillText(nm, bx + bw / 2, by0 + (story ? 108 : 82)); x.fillStyle = GOLD; x.font = F(800, story ? 30 : 26); x.fillText(v, bx + bw / 2, by0 + (story ? 154 : 118)); });
  await stamp(x, W, H - 30);
  return await new Promise(res => cv.toBlob(res, 'image/png'));
}
// 1.22.0: imagens dos rankings para compartilhar (cada ranking ou todos), com foto do jogador
const RSH_T = {pts: 'Pontos', ass: 'Assiduidade', art: 'Artilharia', gar: 'Garçom', gk: 'Goleiros · menos vazado'};
const rshTabs = key => { const M = periodRank(key); return ['pts', 'ass'].concat(M.hasG ? ['art'] : [], M.hasA ? ['gar'] : [], ['gk']); };
function rankSections(key, tab) {
  const M = periodRank(key), f2 = n => n.toFixed(2).replace('.', ','), sgf = n => (n > 0 ? '+' : '') + n, apv = s => s.j ? Math.round(100 * s.pts / (3 * s.j)) + '%' : '–', nm_ = (a, b) => a.n.localeCompare(b.n, 'pt-BR');
  const rows = (arr, f, same) => { const R = tieRank(arr, same || (() => false)); return arr.map((s, i) => ({id: s.id, n: s.n, c: f(s), rk: R[i]})); };
  if (tab === 'pts') { const per = key.length === 4 ? 'do ano' : 'do mês', sn = selN();
    const lR0 = tieRank(M.ln, rkSame(false)), nSel = lR0.filter(r0 => r0 <= sn).length, nGk = tieRank(M.gk, rkSame(true)).filter(r0 => r0 === 1).length, tAt = lR0[sn - 1];
    const leg = 'Legenda: P pontos · J jogos · V vitórias · E empates · D derrotas · GP gols pró · GC gols contra · SG saldo de gols · % aproveitamento · GS gols sofridos' + (M.hasA ? ' · 🧤 defesas difíceis' : '') + (M.hasG ? ' · ⚽ gols' : '') + (M.hasA ? ' · 🅰️ assistências' : '') + '.';
    return {M, crq: crqPick(M.gk, M.ln), secs: [
    {t: 'Goleiros', sel: 1, head: ['P', 'J', 'V', 'E', 'D', '%', 'GS'].concat(M.hasA ? ['🧤'] : []), rows: rows(M.gk, s => [s.pts, s.j, s.v, s.e, s.l, apv(s), s.gc].concat(M.hasA ? [s.def] : []), rkSame(true))},
    {t: 'Jogadores de linha', sel: sn, head: ['P', 'J', 'V', 'E', 'D', 'GP', 'GC', 'SG', '%'].concat(M.hasG ? ['⚽'] : [], M.hasA ? ['🅰️'] : []), rows: rows(M.ln, s => [s.pts, s.j, s.v, s.e, s.l, s.gp, s.gc, sgf(s.sg), apv(s)].concat(M.hasG ? [s.g] : [], M.hasA ? [s.a] : []), rkSame(false))}].filter(x => x.rows.length),
    note: ['Posições em dourado: seleção ' + per + ' (1º goleiro e ' + sn + ' primeiros de linha).' + (nSel > sn || nGk > 1 ? ' Empate' + (nGk > 1 ? ' entre ' + nGk + ' goleiros' : '') + (nGk > 1 && nSel > sn ? ' e' : '') + (nSel > sn ? ' no ' + tAt + 'º lugar da linha' : '') + ': a seleção fica com ' + nGk + ' goleiro' + (nGk > 1 ? 's' : '') + ' e ' + Math.max(nSel, sn) + ' de linha.' : ''),
      leg, 'Desempate:', '· Goleiros: ' + rkTxt('gk') + '.', '· Linha: ' + rkTxt('ln') + '.']}; }
  if (tab === 'ass') return {M, secs: [{t: '', head: ['Peladas', '%'], rows: rows(M.A.slice().sort((x, y) => y.np - x.np || nm_(x, y)), s => [s.np, Math.round(100 * s.np / M.NP) + '%'], (a, b) => a.np === b.np)}].filter(x => x.rows.length), note: [`Percentual sobre as ${M.NP} pelada(s) do período.`, 'Empate: mesma posição.']};
  if (tab === 'art' || tab === 'gar') { const f = tab === 'art' ? 'g' : 'a';
    return {M, secs: [{t: '', head: [tab === 'art' ? 'Gols' : 'Assist.', 'Peladas', 'Média'], rows: rows(M.A.filter(s => s[f] > 0).sort((x, y) => y[f] - x[f] || x.np - y.np || nm_(x, y)), s => [s[f], s.np, f2(s[f] / s.np)], (a, b) => a[f] === b[f] && a.np === b.np)}].filter(x => x.rows.length), note: ['Média por pelada.', 'Desempate: quem jogou menos peladas fica na frente; se empatar também nisso, mesma posição.']}; }
  const yr = key.length === 4, mn = Math.floor(M.NP / 2) + 1, L = M.gk.filter(s => !yr || s.np >= mn).map(s => ({...s, med: s.gc / s.np})).sort((x, y) => x.med - y.med || y.def - x.def || nm_(x, y));
  return {M, secs: [{t: '', head: ['Média GS', 'Peladas', 'GS'].concat(M.hasA ? ['🧤'] : []), rows: rows(L, s => [f2(s.med), s.np, s.gc].concat(M.hasA ? [s.def] : []), (a, b) => a.med === b.med && a.def === b.def)}].filter(x => x.rows.length),
    note: ['Média de gols sofridos por pelada jogada na posição de goleiro.' + (yr ? ' No ano, entra quem jogou no gol em mais da metade das peladas (mínimo de ' + mn + ').' : '')].concat(M.hasA ? ['Desempate: mais defesas difíceis (🧤); se empatar também nisso, mesma posição.'] : [])};
}
async function drawRankImg(key, tab) {
  const {secs, note, crq} = rankSections(key, tab); if (!secs.length) return null;
  const W = 1080, RH = 80, HH = 250, SH = 66, TH = 52, F = (w, sz) => `${w} ${sz}px Inter, system-ui, sans-serif`, GOLD = '#f2cf63';
  const cv = document.createElement('canvas'); cv.width = W; const x0c = cv.getContext('2d'); x0c.font = F(600, 22);
  // legenda: um parágrafo por assunto, cada um quebrando linha sozinho
  const NL = []; [].concat(note).forEach((par, pi) => { let ln = '', first = true; const push = t => { NL.push([t, first && pi && !/^·/.test(par) ? 12 : 0]); first = false; };
    par.split(' ').forEach(wd => { const t = ln ? ln + ' ' + wd : wd; if (x0c.measureText(t).width > W - 80) { push(ln); ln = wd; } else ln = t; }); if (ln) push(ln); });
  const NH = NL.reduce((a, [, g]) => a + 30 + g, 0);
  const body = secs.reduce((h, s) => h + (s.t ? SH : 14) + TH + s.rows.length * RH + 22, 0), H = Math.max(1080, HH + body + 40 + NH + 80);
  cv.height = H; const x = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0B192C'); bg.addColorStop(1, '#13243B'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); };
  const fit = (t, sz, wt, max) => { x.font = F(wt, sz); while (x.measureText(t).width > max && sz > 16) { sz -= 2; x.font = F(wt, sz); } return sz; };
  const crest = N.g.crest_path ? await loadImg(pub('crests', N.g.crest_path)) : null, tx = crest ? 196 : 44;
  if (crest) { x.save(); x.beginPath(); x.arc(104, 122, 66, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip(); const k = Math.min(106 / crest.width, 106 / crest.height); x.drawImage(crest, 104 - crest.width * k / 2, 122 - crest.height * k / 2, crest.width * k, crest.height * k); x.restore(); }
  x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  x.fillStyle = '#94A3B8'; fit(N.g.name.toUpperCase(), 28, 700, W - tx - 40); x.fillText(N.g.name.toUpperCase(), tx, 74);
  const tt = 'RANKING · ' + RSH_T[tab].toUpperCase(); x.fillStyle = '#fff'; fit(tt, 56, 900, W - tx - 40); x.fillText(tt, tx, 146);
  x.fillStyle = GOLD; x.font = F(800, 34); x.fillText(perLab(key).toUpperCase(), tx, 198);
  const sil = await loadImg(SIL), photos = {};
  await Promise.all([...new Set(secs.flatMap(s => s.rows.map(r => r.id)))].map(async id => { photos[id] = (await loadImg(photoOf(id))) || sil; }));
  let y = HH;
  secs.forEach(sec => {
    if (sec.t) { x.fillStyle = GOLD; x.font = F(900, 32); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(sec.t.toUpperCase(), 40, y + 44); y += SH; } else y += 14;
    const wt = sec.head.map(h => /^(%|SG|Média.*|Peladas)$/.test(h) ? 1.4 : 1), sw = wt.reduce((a, b) => a + b, 0), base = Math.min(130, Math.max(52, (W - 70 - 420) / sw)), CW = wt.map(w2 => w2 * base);
    const cx0 = W - 40 - CW.reduce((a, b) => a + b, 0), ccx = k => cx0 + CW.slice(0, k).reduce((a, b) => a + b, 0) + CW[k] / 2;
    x.fillStyle = 'rgba(255,255,255,.09)'; rr(30, y, W - 60, TH, 14); x.fill();
    x.fillStyle = '#94A3B8'; x.font = F(800, 22); x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText('#', 70, y + TH / 2);
    x.textAlign = 'left'; x.fillText('JOGADOR', 170, y + TH / 2); x.textAlign = 'center'; sec.head.forEach((h, i) => x.fillText(h.toUpperCase(), ccx(i), y + TH / 2));
    y += TH;
    sec.rows.forEach((r, i) => { const cy = y + RH / 2;
      if (i % 2) { x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(30, y, W - 60, RH); }
      const rk = r.rk, isC = crq && crq.includes(r.id), med = sec.sel ? (rk <= sec.sel ? GOLD : null) : ['#f2cf63', '#d5dbe0', '#d39a63'][rk - 1];
      if (isC) { x.fillStyle = 'rgba(242,207,99,.16)'; x.fillRect(30, y, W - 60, RH); x.fillStyle = GOLD; x.fillRect(30, y, 6, RH); }
      if (med) { x.beginPath(); x.arc(70, cy, 22, 0, 7); x.fillStyle = med; x.fill(); x.fillStyle = '#111'; } else x.fillStyle = '#94A3B8';
      x.font = F(900, 24); x.textAlign = 'center'; x.fillText(String(rk), 70, cy + 1);
      const im = photos[r.id]; x.save(); x.beginPath(); x.arc(132, cy, 29, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(132, cy, 27, 0, 7); x.clip();
      if (im) { const s2 = Math.min(im.width, im.height); x.drawImage(im, (im.width - s2) / 2, (im.height - s2) / 2, s2, s2, 105, cy - 27, 54, 54); } x.restore();
      let nm = r.n; x.font = F(800, 30); x.textAlign = 'left'; x.fillStyle = '#fff'; while (x.measureText(nm).width > cx0 - 182 && nm.length > 3) nm = nm.slice(0, -2) + '…'; x.fillText(nm, 172, isC ? cy - 9 : cy + 1);
      if (isC) { x.fillStyle = GOLD; x.font = F(900, 18); x.fillText('★ CRAQUE ' + (key.length === 4 ? 'DO ANO' : 'DO MÊS'), 172, cy + 22); }
      x.textAlign = 'center'; r.c.forEach((c, k) => { x.fillStyle = k ? '#e8eeeb' : GOLD; x.font = F(k ? 700 : 900, k ? 27 : 31); x.fillText(String(c), ccx(k), cy + 1); });
      y += RH; });
    y += 22; });
  // legenda
  x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = '#7f8f88'; x.font = F(600, 22);
  let ly = y + 24; NL.forEach(([t, g2]) => { ly += g2; x.fillText(t, 40, ly); ly += 30; });
  await stamp(x, W, H - 34);
  return await new Promise(res => cv.toBlob(res, 'image/png'));
}
function rshClose() { const S = N.rsh; if (S) Object.values(S.imgs).forEach(v => v && URL.revokeObjectURL(v.url)); N.rsh = null; }
async function rshGen() {
  const S = N.rsh; if (!S) return; const need = (S.tab === 'todos' ? rshTabs(S.key) : [S.tab]).filter(t => !(t in S.imgs)); draw();
  for (const t of need) { let b = null; try { b = await drawRankImg(S.key, t); } catch (e) {} if (N.rsh !== S) return; S.imgs[t] = b ? {blob: b, url: URL.createObjectURL(b)} : false; draw(); }
}
function rshHtml() {
  const S = N.rsh; if (!S) return ''; const tabs = rshTabs(S.key), list = S.tab === 'todos' ? tabs : [S.tab], ready = list.every(t => t in S.imgs), ims = list.filter(t => S.imgs[t]);
  return `<div class="ov" style="z-index:40"><div class="box" style="max-width:460px;text-align:center;max-height:92vh;overflow:auto"><b>📤 Ranking de ${esc(perLab(S.key).toLowerCase())}</b>
    <div class="chips" style="margin:8px 0;justify-content:center">${tabs.map(t => `<button class="chip ${S.tab === t ? 'on' : ''}" data-a="n:rsht" data-v="${t}">${RSH_T[t].split(' ·')[0]}</button>`).join('')}<button class="chip ${S.tab === 'todos' ? 'on' : ''}" data-a="n:rsht" data-v="todos">Todos</button></div>
    ${ims.map(t => `<img src="${S.imgs[t].url}" alt="Ranking ${esc(RSH_T[t])}" style="width:100%;border-radius:12px;margin-bottom:8px">`).join('')}
    ${!ready ? '<p style="margin:30px 0">Gerando…</p>' : ims.length ? '' : '<p class="mut" style="margin:30px 0">Nada para mostrar neste ranking no período.</p>'}
    <div class="row" style="margin-top:6px"><button class="pri cta sp" data-a="n:rshsh" ${ready && ims.length ? '' : 'disabled'}>📤 Compartilhar${ims.length > 1 ? ` (${ims.length})` : ''}</button><button class="sp" data-a="n:rshdl" ${ready && ims.length ? '' : 'disabled'}>⬇️ Baixar</button></div>
    <button style="width:100%;margin-top:8px" data-a="n:rshx">Fechar</button></div></div>`;
}
function selClose() { const S = N.selx; if (S) ['feed', 'story'].forEach(k => S[k] && URL.revokeObjectURL(S[k].url)); N.selx = null; }
function selHtml() {
  const S = N.selx; if (!S) return ''; const im = S[S.fmt];
  return `<div class="ov" style="z-index:40"><div class="box" style="max-width:440px;text-align:center"><b>📸 Seleção de ${esc(perLab(S.mk).toLowerCase())}</b>
    <div class="row" style="margin:8px 0;justify-content:center"><button class="chip ${S.fmt === 'feed' ? 'on' : ''}" data-a="n:self" data-v="feed">Feed (4:5)</button><button class="chip ${S.fmt === 'story' ? 'on' : ''}" data-a="n:self" data-v="story">Story (9:16)</button></div>
    ${im ? `<img src="${im.url}" alt="Seleção" style="width:${S.fmt === 'story' ? '70%' : '100%'};border-radius:12px">` : '<p style="margin:40px 0">Gerando as imagens…</p>'}
    <div class="row" style="margin-top:10px"><button class="pri cta sp" data-a="n:selsh" ${im ? '' : 'disabled'}>📤 Compartilhar</button><button class="sp" data-a="n:seldl" ${im ? '' : 'disabled'}>⬇️ Baixar</button></div>
    <button style="width:100%;margin-top:8px" data-a="n:selx">Fechar</button>
    <small style="display:block;margin-top:8px;text-align:left">Goleiro líder e os ${Math.max(1, opts().linha || 6)} primeiros do ranking de linha ${S.mk.length === 4 ? 'do ano' : 'do mês'}, nas posições em que mais jogaram. A nota no círculo dourado é a média dos colegas × 20 (com 5 avaliações ou mais): ${S.mk.length === 4 ? 'nas peladas do ano' : 'nas peladas do mês'}. Só mensalistas, como no ranking.</small></div></div>`;
}
// 1.23.0: lista de churrasco (opcional por grupo; separada do futebol e do caixa)
const brl2 = brl;
async function loadBbq() {
  const r = await N.sb.from('bbq_lists').select('*').eq('group_id', N.gid).order('created_at', {ascending: false}).limit(11);
  if (r.error) throw r.error;
  const L = (r.data || []).slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 11);
  let E = []; if (L.length) { const e = await N.sb.from('bbq_entries').select('*').in('list_id', L.map(x => x.id)); if (e.error) throw e.error; E = (e.data || []).slice().sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))); }
  N.bbq = {lists: L, ent: E};
}
const bbqMe = () => (N.mem.find(m => m.user_id === N.uid) || {}).id;
const bbqMgr = l => isAdm() || (l.organizers || []).includes(bbqMe());
// confirma pagamento (1.24.0): só os organizadores; administrador só se a lista não tiver organizador ativo com conta
const bbqConf = l => (l.organizers || []).includes(bbqMe()) || (isAdm() && !(l.organizers || []).some(id => N.mem.some(m => m.id === id && m.status === 'ativo' && m.user_id)));
const bbqNm = e => e.guest_name || (N.mem.find(m => m.id === e.member_id) || {}).display_name || '?';
const mnm = id => (N.mem.find(m => m.id === id) || {}).display_name || '?';
function bqInit() {
  const f = N.f, last = N.bbq && N.bbq.lists[0], op = N.pel && openPel(), a = spParts(op ? op.starts_at : Date.now());
  if (f.bq_g === N.gid) return; f.bq_g = N.gid;
  f.bq_t = 'Churrasco'; f.bq_d = a.d; f.bq_h = op ? a.t : '21:00'; f.bq_v = last ? String(last.price).replace('.', ',') : ''; f.bq_p = last ? last.pix_key || '' : ''; f.bq_f = last ? last.pix_name || '' : ''; f.bq_n = '';
}
const bqNum = v => { const n = Number(String(v == null ? '' : v).trim().replace(/\./g, '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null; };
const bqForm = (k) => { const f = N.f; return `<label for="${k}t">Nome (ex.: Churrasco, Hambúrguer)</label><input type="text" id="${k}t" maxlength="60" value="${esc(f[k + 't'] || '')}" data-nd="${k}t">
  <div class="row" style="flex-wrap:nowrap"><div class="sp"><label for="${k}d">Dia</label><input type="date" id="${k}d" value="${esc(f[k + 'd'] || '')}" data-nd="${k}d"></div><div class="sp"><label for="${k}h">Hora</label><input type="time" id="${k}h" value="${esc(f[k + 'h'] || '')}" data-nd="${k}h"></div></div>
  <label for="${k}v">Valor por pessoa (R$)</label><input type="text" id="${k}v" inputmode="decimal" placeholder="ex.: 30 ou 27,50" value="${esc(f[k + 'v'] || '')}" data-nd="${k}v">
  <label for="${k}p">Chave PIX para pagar</label><input type="text" id="${k}p" maxlength="140" value="${esc(f[k + 'p'] || '')}" data-nd="${k}p">
  <label for="${k}f">Favorecido (nome de quem recebe o PIX)</label><input type="text" id="${k}f" maxlength="80" placeholder="ex.: Luiz Felippe Antunes" value="${esc(f[k + 'f'] || '')}" data-nd="${k}f">
  <label for="${k}n">Observação</label><textarea id="${k}n" maxlength="500" rows="3" placeholder="ex.: Hambúrguer artesanal; cada um leva a sua bebida" data-nd="${k}n">${esc(f[k + 'n'] || '')}</textarea>`; };
function bbqNewHtml() {
  const help = `<p class="mut">Qualquer pessoa do grupo pode abrir uma lista. Quem abre vira organizador e já entra na lista; todos do grupo recebem um aviso no celular. Os pagamentos do churrasco não têm nenhuma ligação com o caixa da pelada.</p>`;
  if (!N.bqnew) return `<div class="card" style="border-left:6px solid #c0392b"><div><b style="font-size:18px">Nenhuma lista de churrasco aberta</b></div>${help}<button class="big cta" style="width:100%;margin-top:10px" data-a="n:bqnew">Abrir nova lista</button></div>`;
  return `<div class="card" style="border-left:6px solid #c0392b"><div><b style="font-size:18px">Nova lista de churrasco</b></div>${help}
    ${bqForm('bq_')}<div class="row" style="margin-top:12px"><button class="sp" data-a="n:bqnewx">Cancelar</button><button class="pri sp" data-a="n:bqopen">Abrir lista</button></div></div>`;
}
function bbqText(l) {
  const E = N.bbq.ent.filter(e => e.list_id === l.id), pg = E.filter(e => e.paid === 'pago').length;
  return ['🍖 *' + l.title + '*' + (l.event_at ? ' · ' + whenShort(l.event_at) : '') + ' · ' + N.g.name, brl2(l.price) + ' por pessoa' + (l.pix_key ? ' · PIX: ' + l.pix_key + (l.pix_name ? ' (' + l.pix_name + ')' : '') : '')]
    .concat(l.note ? [l.note] : [], [''], E.map((e, i) => (i + 1) + '. ' + bbqNm(e) + (e.guest_name ? ' (convidado de ' + mnm(e.added_by) + ')' : '') + (e.paid === 'pago' ? ' ✅' : e.paid === 'informado' ? ' ⏳' : '')),
      ['', 'Total: ' + E.length + (E.length === 1 ? ' pessoa' : ' pessoas') + ' · ' + brl2(E.reduce((t, e) => t + (e.paid === 'pago' ? bqPaid(e, l) : bqDue(e, l)), 0)) + ' · pago ' + brl2(E.filter(e => e.paid === 'pago').reduce((t, e) => t + bqPaid(e, l), 0)), '✅ pago · ⏳ pagamento informado', 'Confirme pelo app DAZUM: ' + BASE]).join('\n');
}
// 2.9.0: valor de cada pessoa — combinado (due) ou preço; pago (amount) ou o combinado
const bqDue = (e, l) => e.due != null ? Number(e.due) : Number(l.price) || 0;
const bqPaid = (e, l) => e.amount != null ? Number(e.amount) : bqDue(e, l);
function bqValEd(e, l, mode) {   // editor do valor: 'informado' (Já paguei), 'pago' (confirmar/marcar), 'due' (valor combinado)
  const tt = mode === 'due' ? 'Valor combinado' : mode === 'informado' ? 'Quanto você pagou?' : 'Valor recebido';
  return `<div class="bqval" style="flex-basis:100%;margin-top:6px"><label for="bq-val" style="margin-top:0">${tt}</label><div class="row" style="flex-wrap:nowrap"><input type="text" inputmode="decimal" id="bq-val" class="sp" value="${esc(N.f.bq_val || '')}" data-nd="bq_val">
    <button class="pri" data-a="n:bqvok">${mode === 'due' ? 'Salvar' : mode === 'informado' ? 'Informar' : 'Confirmar'}</button><button data-a="n:bqvx">Cancelar</button></div>
    ${mode === 'due' && e.due != null ? `<button style="margin-top:6px" data-a="n:bqvdel">Voltar ao preço da lista (${brl2(l.price)})</button>` : ''}
    <small>${mode === 'due' ? 'Ex.: aniversariante paga R$ 50. Já vem preenchido no "Já paguei" da pessoa.' : mode === 'informado' ? 'Já vem com o valor da lista (ou o combinado). Troque se pagou outro valor.' : 'Confira com o que entrou na conta e corrija se precisar.'}</small></div>`;
}
const bqTag = (e, l) => { const pr = Number(l.price) || 0;
  if (e.paid === 'pago' && bqPaid(e, l) !== pr) return `<small>pagou ${brl2(bqPaid(e, l))}</small>`;
  if (e.paid === 'informado' && bqPaid(e, l) !== pr) return `<small>informou ${brl2(bqPaid(e, l))}</small>`;
  if (e.paid === 'pendente' && e.due != null) return `<small>combinado ${brl2(e.due)}</small>`;
  return ''; };
function bbqOpenHtml(l) {
  const E = N.bbq.ent.filter(e => e.list_id === l.id), me = bbqMe(), mine = E.find(e => e.member_id === me), mg = bbqMgr(l), cf = bbqConf(l), pr = Number(l.price) || 0;
  const n = E.length, pg = E.filter(e => e.paid === 'pago').length, inf = E.filter(e => e.paid === 'informado').length;
  const vPago = E.filter(e => e.paid === 'pago').reduce((t, e) => t + bqPaid(e, l), 0), vFalta = E.filter(e => e.paid !== 'pago').reduce((t, e) => t + bqDue(e, l), 0), V = N.bqv;
  const box = (v, t, c) => `<div class="bqbox"><b class="${c || ''}">${v}</b><small>${t}</small></div>`;
  const pill = s => s === 'pago' ? '<span class="badge" style="background:#0a9a5c;color:#fff">✔ pago</span>' : s === 'informado' ? '<span class="badge" style="background:#e0a100;color:#111">⏳ informou</span>' : '<span class="badge">a pagar</span>';
  let h = `<div class="card" style="border-left:6px solid #c0392b"><b style="font-size:19px">${esc(l.title)}</b><br><small>${l.event_at ? esc(whenShort(l.event_at)) + ' · ' : ''}${brl2(pr)} por pessoa · organização: ${esc((l.organizers || []).map(mnm).join(', ') || '–')}</small>
    ${l.note ? `<p style="margin:8px 0 0;white-space:pre-wrap">${esc(l.note)}</p>` : ''}
    <div class="bqsum">${box(n, n === 1 ? 'pessoa' : 'pessoas')}${box(brl2(vPago + vFalta), 'total')}${box(brl2(vPago), 'pago', pg ? 'pos' : '')}${box(brl2(vFalta), 'falta', vFalta ? 'neg' : '')}</div>
    ${l.pix_key ? `<div class="row" style="margin-top:10px;flex-wrap:nowrap"><span class="sp"><small>Chave PIX</small><br><b style="word-break:break-all">${esc(l.pix_key)}</b>${l.pix_name ? ` <span class="mut" style="white-space:nowrap">· ${esc(l.pix_name)}</span>` : ''}</span><button data-a="n:bqpix">📋 Copiar</button></div>` : ''}
    <div class="note" style="margin-top:10px">${mine ? `<b>Você está na lista.</b> ${pill(mine.paid)} ${bqTag(mine, l)}${mine.paid === 'pendente' && mine.due != null ? `<br><small>Seu valor combinado: ${brl2(mine.due)}</small>` : ''}${mine.paid === 'informado' ? '<br><small>Aguardando o organizador confirmar o pagamento.</small>' : ''}
      ${V && V.id === mine.id && V.mode === 'informado' ? bqValEd(mine, l, 'informado') : ''}
      <div class="row" style="margin-top:8px">${mine.paid === 'pendente' && !(V && V.id === mine.id) ? `<button class="pri sp" data-a="n:bqpay" data-id="${mine.id}" data-v="informado">Já paguei</button>` : ''}${mine.paid !== 'pago' ? `<button class="sp ${N.bqrc === 'me' ? 'dng on' : ''}" data-a="n:bqjoin" data-v="0">${N.bqrc === 'me' ? 'Toque de novo para sair' : 'Sair da lista'}</button>` : ''}</div>`
      : `<b>Você ainda não está na lista.</b><button class="pri" style="width:100%;margin-top:8px" data-a="n:bqjoin" data-v="1">Vou participar</button>`}</div></div>`;
  h += `<h3>Na lista · ${n}${inf && cf ? ` <span class="badge" style="background:#e0a100;color:#111">${inf} para confirmar</span>` : ''}</h3><div class="card">${E.length ? E.map((e, i) => {
      const canRm = mg || e.added_by === me || e.member_id === me, act = [];
      if (V && V.id === e.id) return `<div class="bqrow"><span class="bqn">${i + 1}</span><span class="bqw"><b>${esc(bbqNm(e))}</b> ${pill(e.paid)} ${bqTag(e, l)}</span>${bqValEd(e, l, V.mode)}</div>`;
      if (cf) { if (e.paid === 'informado') act.push(`<button class="pri" data-a="n:bqpay" data-id="${e.id}" data-v="pago">Confirmar pagamento</button><button data-a="n:bqpay" data-id="${e.id}" data-v="pendente">Não recebi</button>`);
        else if (e.paid === 'pendente') act.push(`<button data-a="n:bqpay" data-id="${e.id}" data-v="pago">Marcar como pago</button><button data-a="n:bqdue" data-id="${e.id}">Valor</button>`); else act.push(`<button data-a="n:bqpay" data-id="${e.id}" data-v="pendente">Desfazer pagamento</button>`); }
      else if (mg && e.paid === 'pendente') act.push(`<button data-a="n:bqdue" data-id="${e.id}">Valor</button>`);
      else if (e.paid === 'pendente' && ((e.guest_name && e.added_by === me) || (mg && e.added_by === me))) act.push(`<button data-a="n:bqpay" data-id="${e.id}" data-v="informado">Já paguei</button>`);
      if (canRm && e.member_id !== me && (e.paid !== 'pago' || cf)) act.push(`<button class="dng ${N.bqrc === e.id ? 'on' : ''}" data-a="n:bqrm" data-id="${e.id}">${N.bqrc === e.id ? 'Confirmar retirada' : 'Tirar da lista'}</button>`);
      return `<div class="bqrow"><span class="bqn">${i + 1}</span><span class="bqw"><b>${esc(bbqNm(e))}</b> ${pill(e.paid)} ${bqTag(e, l)}${e.guest_name ? `<small>convidado de ${esc(mnm(e.added_by))}</small>` : e.added_by && e.added_by !== e.member_id ? `<small>adicionado por ${esc(mnm(e.added_by))}</small>` : ''}</span>${act.length ? `<span class="bqa">${act.join('')}</span>` : ''}</div>`; }).join('') : '<p class="mut">Ninguém na lista ainda.</p>'}</div>`;
  const out = N.mem.filter(m => m.status === 'ativo' && !E.some(e => e.member_id === m.id)).sort((a, b) => a.display_name.localeCompare(b.display_name, 'pt-BR'));
  h += `<details class="card" style="margin-top:8px"${N.bqadd ? ' open' : ''} data-dk="bqadd"><summary><b>＋ Adicionar outra pessoa</b></summary>
    ${out.length ? `<label for="bq-am">Alguém do grupo</label><div class="row" style="flex-wrap:nowrap"><select id="bq-am" class="sp" data-nd="bq_am"><option value="">Escolha…</option>${out.map(m => `<option value="${m.id}" ${N.f.bq_am === m.id ? 'selected' : ''}>${esc(m.display_name)}</option>`).join('')}</select><button data-a="n:bqadd" data-v="m">Adicionar</button></div>` : ''}
    <label for="bq-an">Convidado de fora do grupo (nome)</label><div class="row" style="flex-wrap:nowrap"><input type="text" id="bq-an" class="sp" maxlength="60" value="${esc(N.f.bq_an || '')}" data-nd="bq_an"><button data-a="n:bqadd" data-v="g">Adicionar</button></div>
    <small>Quem adicionou pode tirar a pessoa e informar o pagamento dela.</small></details>
    <button style="width:100%;margin-top:8px" data-a="n:bqshare">📤 Compartilhar lista</button>`;
  if (mg) {
    const cand = N.mem.filter(m => m.status === 'ativo' && m.user_id).sort((a, b) => a.display_name.localeCompare(b.display_name, 'pt-BR'));
    h += `<h3>Organização</h3><div class="card"><small>${(l.organizers || []).includes(me) ? 'Você organiza esta lista: muda os dados, confirma os pagamentos e encerra a lista.' : cf ? 'Como administrador, você cuida desta lista: ela está sem organizador ativo, então você também confirma os pagamentos.' : 'Como administrador, você pode mudar os dados e os organizadores e encerrar a lista. Os pagamentos são confirmados só pelos organizadores.'}</small>
      ${N.bqed ? bqForm('bqe_') + `<label>Organizadores (fazem as compras, confirmam pagamentos)</label><div class="chips">${cand.map(m => `<button class="chip ${N.bqo.includes(m.id) ? 'on' : ''}" data-a="n:bqorg" data-id="${m.id}">${esc(m.display_name)}</button>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="sp" data-a="n:bqedx">Cancelar</button><button class="pri sp" data-a="n:bqsave">Salvar</button></div>`
        : `<button style="width:100%;margin-top:8px" data-a="n:bqedit">✏️ Editar a lista e os organizadores</button>`}
      <div class="row" style="margin-top:8px"><button class="sp sec ${N.bqcf === 'end' ? 'pri' : ''}" data-a="n:bqclose" data-v="end">${N.bqcf === 'end' ? 'Toque de novo para encerrar' : '🏁 Encerrar lista'}</button><button class="sp ${N.bqcf === 'cancel' ? 'dng on' : ''}" data-a="n:bqclose" data-v="cancel">${N.bqcf === 'cancel' ? 'Toque de novo para cancelar' : 'Cancelar lista'}</button></div>
      <small>Confirme os pagamentos antes de encerrar: encerrada, a lista vai para "Listas anteriores" (só consulta) e outra pode ser aberta.</small></div>`;
  }
  return h;
}
function bbqTab() {
  const B = N.bbq; if (!B) return '<p class="mut">Carregando a lista…</p>';
  const open = B.lists.find(l => l.status === 'aberta'), old = B.lists.filter(l => l.status !== 'aberta');
  let h = open ? bbqOpenHtml(open) : bbqNewHtml();
  if (old.length) h += `<details style="margin-top:14px" ${dk('bqold', false)}><summary><b>📜 Listas anteriores · ${old.length}</b></summary>${old.map(l => { const E = B.ent.filter(e => e.list_id === l.id), pg = E.filter(e => e.paid === 'pago').length, pr = Number(l.price) || 0;
    return `<div class="card"><b>${esc(l.title)}</b>${l.event_at ? ' · ' + esc(whenShort(l.event_at)) : ''}<br><small>${l.status === 'cancelada' ? 'Cancelada' : 'Encerrada'} · ${E.length} ${E.length === 1 ? 'pessoa' : 'pessoas'} · ${brl2(pr)} cada · pagaram ${pg} de ${E.length} (${brl2(pg * pr)} de ${brl2(E.length * pr)})</small>${isAdm() ? `<div class="row" style="margin-top:8px"><button class="sp" data-a="n:bqreat" data-id="${l.id}" ${open ? 'disabled' : ''}>↺ Reativar</button><button class="sp dng ${N.bqdcf === l.id ? 'on' : ''}" data-a="n:bqdel" data-id="${l.id}">${N.bqdcf === l.id ? 'Confirmar exclusão' : 'Excluir'}</button></div>` : ''}</div>`; }).join('')}${isAdm() && open ? '<small>Para reativar uma lista anterior, encerre ou cancele a lista aberta.</small>' : ''}</details>`;
  return h;
}
// 1.23.0: imagem do vencedor (foto do time escolhida no celular; a foto não é enviada para o app)
const WINFR = {};   // 2.6.0: tamanho da moldura da foto em cada formato (para o recorte)
async function drawWin(p, fmt, photo, crop) {
  const story = fmt === 'story', W = 1080, H = story ? 1920 : 1350, evs = N.evs[p.id] || [], [sa, sb] = score(evs), S = tally(evs), F = (w, sz) => `${w} ${sz}px Inter, system-ui, sans-serif`, GOLD = '#f2cf63';
  const win = sa > sb ? 'a' : sb > sa ? 'b' : null, wn = win ? p['name_' + win] : null;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0B192C'); bg.addColorStop(1, '#13243B'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); };
  const fit = (t, sz, wt, max) => { x.font = F(wt, sz); while (x.measureText(t).width > max && sz > 16) { sz -= 2; x.font = F(wt, sz); } return sz; };
  const crest = N.g.crest_path ? await loadImg(pub('crests', N.g.crest_path)) : null;
  // cabeçalho
  const cy0 = story ? 150 : 96, tx = crest ? (story ? 0 : 176) : 40;
  if (crest) { const cx = story ? W / 2 : 92, cr = story ? 62 : 56; x.save(); x.beginPath(); x.arc(cx, cy0, cr, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip(); const k = Math.min(cr * 1.6 / crest.width, cr * 1.6 / crest.height); x.drawImage(crest, cx - crest.width * k / 2, cy0 - crest.height * k / 2, crest.width * k, crest.height * k); x.restore(); }
  const ttl = win ? 'VITÓRIA DO ' + wn.toUpperCase() : 'EMPATE', sub = pelWhen(p) + (pelOf(p) && locTxt(pelOf(p)) ? ' · ' + locTxt(pelOf(p)) : '') + (p.counts ? '' : ' · amistoso');
  x.textBaseline = 'alphabetic';
  if (story) { x.textAlign = 'center'; x.fillStyle = '#94A3B8'; fit(N.g.name.toUpperCase(), 32, 700, 960); x.fillText(N.g.name.toUpperCase(), W / 2, 262);
    x.fillStyle = '#fff'; fit(ttl, 84, 900, 1000); x.fillText(ttl, W / 2, 352); x.fillStyle = GOLD; fit(sub, 38, 700, 1000); x.fillText(sub, W / 2, 412); }
  else { x.textAlign = 'left'; x.fillStyle = '#94A3B8'; fit(N.g.name.toUpperCase(), 28, 700, W - tx - 40); x.fillText(N.g.name.toUpperCase(), tx, 62);
    x.fillStyle = '#fff'; fit(ttl, 62, 900, W - tx - 40); x.fillText(ttl, tx, 130); x.fillStyle = GOLD; fit(sub, 32, 700, W - tx - 40); x.fillText(sub, tx, 178); }
  // resumo agrupado por jogador: nome + ⚽N 🅰️N 🧤N; gol contra em vermelho (🔴), no time que ganhou o gol
  const GL = {a: [], b: []};
  if (p.mode !== 'placar') ['a', 'b'].forEach(sd => { const ids = p['team_' + sd] || [], st = id => S[id] || {};
    ids.filter(id => st(id).g || (p.mode === 'completo' && (st(id).a || st(id).d)))
      .sort((m1, m2) => (st(m2).g || 0) - (st(m1).g || 0) || (st(m2).a || 0) - (st(m1).a || 0) || (st(m2).d || 0) - (st(m1).d || 0))
      .forEach(id => { const q = st(id), t = [q.g ? '⚽' + q.g : '', p.mode === 'completo' && q.a ? '🅰️' + q.a : '', p.mode === 'completo' && q.d ? '🧤' + q.d : ''].filter(Boolean).join('  '); GL[sd].push(nameOf(id, p) + '  ' + t); });
    const og = {}; evs.filter(e => e.kind === 'gc' && e.side === sd).forEach(e => { const k = e.member_id ? nameOf(e.member_id, p) : ''; og[k] = (og[k] || 0) + 1; });
    Object.entries(og).forEach(([k, n2]) => GL[sd].push('🔴' + n2 + '  Gol contra' + (k ? ' (' + k + ')' : ''))); });
  const fsG = story ? 36 : 30, lhG = Math.round(fsG * 1.4), nl = Math.min(story ? 9 : 6, Math.max(GL.a.length, GL.b.length)), gH = nl ? nl * lhG + 24 : 0;
  // foto
  const px = 24, pw = W - 48, py = story ? 450 : 206, sh = story ? 170 : 150, gap = story ? 36 : 24, ph = H - py - gap - sh - gap - gH - 84;
  WINFR[fmt] = [pw, ph];
  x.save(); rr(px, py, pw, ph, 28); x.clip();
  if (photo) { const c = crop || {z: 1, x: 0, y: 0}, k = Math.max(pw / photo.width, ph / photo.height) * c.z;
    x.drawImage(photo, px + (pw - photo.width * k) / 2 + c.x * pw, py + (ph - photo.height * k) / 2 + c.y * ph, photo.width * k, photo.height * k);
    const fd = x.createLinearGradient(0, py + ph * .7, 0, py + ph); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = fd; x.fillRect(px, py, pw, ph); }
  else { x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(px, py, pw, ph); }
  x.restore();
  if (!photo) { x.save(); x.setLineDash([18, 14]); x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.35)'; rr(px + 2, py + 2, pw - 4, ph - 4, 26); x.stroke(); x.restore();
    x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,.55)'; x.font = F(800, 40); x.fillText('📷 FOTO DO ' + (win ? 'TIME VENCEDOR' : 'TIME'), W / 2, py + ph / 2); x.font = F(600, 26); x.fillText('coloque a foto aqui', W / 2, py + ph / 2 + 46); }
  const col = win ? p['color_' + win] : null; if (col) { x.lineWidth = 8; x.strokeStyle = col; rr(px, py, pw, ph, 28); x.stroke(); }
  // placar
  const sy = py + ph + gap;
  x.fillStyle = 'rgba(255,255,255,.07)'; rr(px, sy, pw, sh, 24); x.fill();
  const team = (sd, cx) => { const c = p['color_' + sd], nm = p['name_' + sd]; x.beginPath(); x.arc(cx, sy + 46, 16, 0, 7); x.fillStyle = c; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.6)'; x.stroke();
    x.textAlign = 'center'; x.fillStyle = win === sd ? GOLD : '#fff'; fit(nm.toUpperCase(), 40, 900, 300); x.fillText(nm.toUpperCase(), cx, sy + 112); };
  team('a', px + 190); team('b', W - px - 190);
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = F(900, story ? 120 : 108); x.fillText(sa + ' × ' + sb, W / 2, sy + (story ? 128 : 114));
  // gols e assistências: cada time na sua coluna, embaixo do nome
  const gy = sy + sh + gap + fsG;
  [['a', px + 20, 'left'], ['b', W - px - 20, 'right']].forEach(([sd, gx, al]) => { x.textAlign = al; x.font = F(700, fsG); x.fillStyle = '#e8eeeb';
    GL[sd].slice(0, nl).forEach((t, k) => { let tt = t; while (x.measureText(tt).width > pw / 2 - 40 && tt.length > 4) tt = tt.slice(0, -2) + '…'; x.fillText(tt, gx, gy + k * lhG); });
    if (GL[sd].length > nl) { x.font = F(600, fsG - 6); x.fillStyle = '#94A3B8'; x.fillText('e mais ' + (GL[sd].length - nl), gx, gy + nl * lhG); } });
  await stamp(x, W, H - 34);
  return await new Promise(res => cv.toBlob(res, 'image/png'));
}
function wimClose() { const S = N.wim; if (S) ['feed', 'story'].forEach(k => S[k] && URL.revokeObjectURL(S[k].url)); if (S && S.purl) URL.revokeObjectURL(S.purl); N.wim = null; }
async function wimGen() {
  const S = N.wim; if (!S) return; const p = N.parts.find(x => x.id === S.pid); if (!p) return;
  ['feed', 'story'].forEach(k => { if (S[k]) URL.revokeObjectURL(S[k].url); S[k] = null; }); draw();
  try { const [a, b] = await Promise.all([drawWin(p, 'feed', S.photo, S.crop && S.crop.feed), drawWin(p, 'story', S.photo, S.crop && S.crop.story)]); if (N.wim !== S) return;
    S.feed = {blob: a, url: URL.createObjectURL(a)}; S.story = {blob: b, url: URL.createObjectURL(b)}; } catch (e) { toast('Não foi possível gerar a imagem'); }
  draw();
}
function wimHtml() {
  const S = N.wim; if (!S) return ''; const im = S[S.fmt];
  return `<div class="ov" style="z-index:40"><div class="box" style="max-width:440px;text-align:center"><b>📸 Imagem do vencedor</b>
    <div class="row" style="margin:8px 0;justify-content:center"><button class="chip ${S.fmt === 'feed' ? 'on' : ''}" data-a="n:wimf" data-v="feed">Feed (4:5)</button><button class="chip ${S.fmt === 'story' ? 'on' : ''}" data-a="n:wimf" data-v="story">Story (9:16)</button></div>
    ${im ? `<img src="${im.url}" alt="Imagem do vencedor" style="width:${S.fmt === 'story' ? '70%' : '100%'};border-radius:12px">` : '<p style="margin:40px 0">Gerando…</p>'}
    <div class="row" style="margin-top:8px"><label class="sp" style="margin:0;display:flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--bd);border-radius:12px;min-height:44px;cursor:pointer;font-weight:700">📷 ${S.photo ? 'Trocar a foto' : 'Escolher a foto'}<input type="file" accept="image/*" data-np="wimp" style="display:none"></label>${S.photo ? '<button class="sp" data-a="n:wimrm">Sem foto</button>' : ''}</div>
    ${S.photo ? `<button style="width:100%;margin-top:8px" data-a="n:wimcrop">✂️ Ajustar a foto no ${S.fmt === 'story' ? 'story' : 'feed'}</button>` : ''}
    <div class="row" style="margin-top:8px"><button class="pri cta sp" data-a="n:wimsh" ${im ? '' : 'disabled'}>📤 Compartilhar</button><button class="sp" data-a="n:wimdl" ${im ? '' : 'disabled'}>⬇️ Baixar</button></div>
    <button style="width:100%;margin-top:8px" data-a="n:wimx">Fechar</button>
    <small style="display:block;margin-top:8px;text-align:left">Tire a foto do time vencedor (ou de todos, no empate) e escolha aqui: a imagem fica pronta com o placar, os gols e as assistências. Depois de escolher, ajuste o enquadramento (o feed e o story têm molduras diferentes: use "Ajustar a foto" em cada um). A foto não é enviada para o app, fica só neste celular. Sem foto, a imagem sai com o espaço vazio para você colocar a foto em outro app.</small></div></div>`;
}
const cardMes = k => { const t = MESC(k); return window.matchMedia && matchMedia('(max-width: 360px)').matches ? t.slice(0, 3) + ' ' + t.split(' ').pop() : t; };
function estTab() { const me = N.mem.find(m => m.user_id === N.uid), h = (N.mid ? '' : (me ? `<button class="card gbtn" data-a="n:card" data-id="${me.id}"><svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true" style="flex:none"><path d="M4 5h8l5-3 5 3h8v27c0 3.5-6.5 6.5-13 9.2C10.5 38.5 4 35.5 4 32z" fill="#E2B33C" stroke="#A07A16" stroke-width="1.6" stroke-linejoin="round"/><circle cx="17" cy="15.5" r="4.8" fill="#7A5A0E"/><path d="M9.6 27.5c1.1-3.9 4-5.9 7.4-5.9s6.3 2 7.4 5.9z" fill="#7A5A0E"/><path d="M10.5 31.5h13" stroke="#7A5A0E" stroke-width="1.6" stroke-linecap="round"/></svg><span class="sp"><b>Minha carta (${esc(cardYear())})</b></span><span class="mut">›</span></button>` + (relOn() ? `<button class="card gbtn" data-a="n:card" data-id="${me.id}" data-m="${N.g.rank_month}"><span style="font-size:30px">🏆</span><span class="sp"><b>Minha carta (${esc(cardMes(N.g.rank_month))})</b><br><small>Números e nota do mês divulgado</small></span><span class="mut">›</span></button>` : '') + `<p class="mut">Toque em "Minha carta" para ver, compartilhar ou baixar a sua carta com os números do ano. No ranking, toque no nome de um colega para ver a carta dele.</p>` : '') + myRatCard()) + estTab0(); return isAdm() && !N.mid ? h + absBoard() : h; }
// Quadro de faltas e desistências depois do prazo (só administradores)
function absBoard() {
  const A = N.abs || [], yNow = spDay(Date.now()).slice(0, 4);
  const yrs = [...new Set(A.map(x => spDay(x.starts_at).slice(0, 4)).concat([yNow]))].sort().reverse();
  const ay = yrs.includes(N.ay) ? N.ay : yNow, am = N.am || '';
  const rows = A.filter(x => { const d = spDay(x.starts_at); return d.slice(0, 4) === ay && (!am || d.slice(5, 7) === am); });
  const per = {};
  rows.forEach(x => { const r = per[x.member_id] || (per[x.member_id] = {id: x.member_id, f: [], d: []}); r[x.kind === 'falta' ? 'f' : 'd'].push(x.starts_at); });
  const L = Object.values(per).sort((a, b) => (b.f.length + b.d.length) - (a.f.length + a.d.length) || b.f.length - a.f.length || nameOf(a.id).localeCompare(nameOf(b.id), 'pt-BR'));
  const dts = a => a.sort().map(t => spDay(t).split('-').reverse().join('/')).join(', ');
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  return `<details class="absb" style="margin-top:18px" ${dk('absb', false)}><summary><b>Faltas e desistências</b> <small>(só administradores)</small></summary>
    <div class="row" style="margin:8px 0"><select data-np="absy" aria-label="Ano" style="width:auto">${yrs.map(y => `<option ${y === ay ? 'selected' : ''}>${y}</option>`).join('')}</select>
    <select data-np="absm" aria-label="Mês" class="sp"><option value="">Ano inteiro</option>${MES.map((m, i) => { const v = String(i + 1).padStart(2, '0'); return `<option value="${v}" ${v === am ? 'selected' : ''}>${m}</option>`; }).join('')}</select></div>
    ${L.length ? `<div style="overflow-x:auto"><table><tr><th>Jogador</th><th>Faltas</th><th>Desistências</th></tr>${L.map(r => `<tr><td><b>${esc(nameOf(r.id))}</b>${r.f.length ? `<br><small>Faltas: ${dts(r.f)}</small>` : ''}${r.d.length ? `<br><small>Desistências: ${dts(r.d)}</small>` : ''}</td><td>${r.f.length}</td><td>${r.d.length}</td></tr>`).join('')}</table></div>` : '<p class="mut">Nenhuma falta ou desistência neste período.</p>'}
    <small>Falta: estava confirmado e não foi (marcada pelo administrador). Desistência: saiu da lista depois do prazo. A etiqueta em Jogadores conta só as faltas do ano.</small></details>`;
}
function estTab0() {
  const adm = isAdm();
  if (N.mid) { const p = N.parts.find(x => x.id === N.mid); if (p) return matchDetail(p); N.mid = null; }
  const done = N.parts.filter(p => p.status === 'encerrada');
  if (!done.length) return `<p class="mut">Nenhum${isTime() ? ' jogo encerrado' : 'a partida encerrada'} ainda.</p>`;
  if (isTime()) return estTime(done) + estParts(done);
  const mk = p => spDay(p.started_at || p.created_at).slice(0, 7), uniq = a => [...new Set(a)].sort().reverse();
  const counted = done.filter(p => p.counts), yrs = uniq(counted.map(p => mk(p).slice(0, 4))), mos = uniq(counted.map(mk)), nowK = spDay(Date.now()).slice(0, 7);
  const relV = relOn() && !adm, mode = relV || N.rk === 'mes' ? 'mes' : 'ano', ry = yrs.includes(N.ry) ? N.ry : yrs[0], rm = relV ? N.g.rank_month : mos.includes(N.rm) ? N.rm : (mos.includes(nowK) ? nowK : mos[0]);
  const PP = counted.filter(p => mode === 'mes' ? mk(p) === rm : mk(p).slice(0, 4) === ry);
  const mlabel = k => { const [y, m] = k.split('-'); return new Date(+y, +m - 1, 1).toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'}); };
  const MF = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const small = window.matchMedia && matchMedia('(max-width: 600px)').matches;
  const mopt = k => { const [y, m] = k.split('-'); const n = MF[+m - 1]; return (small ? n.slice(0, 3) : n) + ' ' + y; };
  const open = N.g.ranking_open || (relOn() && mode === 'mes' && rm === N.g.rank_month), me = N.mem.find(m => m.user_id === N.uid), cm = mode === 'mes' ? rm : '';
  const R = {ln: {}, gk: {}}, A = {};
  PP.forEach(p => { const t = tally(N.evs[p.id]), [sa, sb] = score(N.evs[p.id]);
    [[p.team_a, sa, sb], [p.team_b, sb, sa]].forEach(([ids, gp, gc]) => ids.forEach(id => {
      const m = N.mem.find(x => x.id === id); if (!m || !m.mensalista) return;
      const k = posOf(id, p) === 'GK' ? 'gk' : 'ln', s = R[k][id] || (R[k][id] = {id, n: m.display_name, j: 0, v: 0, e: 0, l: 0, pts: 0, gp: 0, gc: 0, g: 0, a: 0, def: 0, pel: new Set()});
      s.pel.add(p.pelada_id || p.id); s.j++; s.gp += gp; s.gc += gc; if (gp > gc) { s.v++; s.pts += 3; } else if (gp === gc) { s.e++; s.pts += 1; } else s.l++;
      const q = t[id]; if (q) { s.g += q.g; s.a += q.a; s.def += q.d; }
      const ag = A[id] || (A[id] = {id, n: m.display_name, j: 0, g: 0, a: 0, pel: new Set()}); ag.j++; ag.pel.add(p.pelada_id || p.id); if (q) { ag.g += q.g; ag.a += q.a; } })); });
  const srt = rkSort, NP = new Set(PP.map(p => p.pelada_id || p.id)).size;
  Object.values(R.ln).concat(Object.values(R.gk), Object.values(A)).forEach(s => s.np = s.pel.size);
  const sgf = n => (n > 0 ? '+' : '') + n, f2 = n => n.toFixed(2).replace('.', ','), nm_ = (a, b) => a.n.localeCompare(b.n, 'pt-BR');
  const hasG = PP.some(p => p.mode !== 'placar'), hasA = PP.some(p => p.mode === 'completo');
  const mine = r => !open && !adm ? r.filter(x => me && x[0] === me.id) : r;
  // hl: 'top3' (medalhas) | {sel: n, crq: id} (ranking de pontos: seleção e craque) | null; a linha do próprio jogador fica destacada (só na tela)
  const tbl = (head, rows, hl) => { rows = mine(rows); const rk = open || adm;
    const badge = r => { if (!rk) return ''; if (hl === 'top3') return r.rank <= 3 ? `<span class="rkb m${r.rank}">${r.rank}</span>` : r.rank;
      if (hl && hl.crq.includes(r[0])) return `<span class="rkb c" title="Craque">${r.rank}</span>`; if (hl && r.rank <= hl.sel) return `<span class="rkb s" title="Seleção">${r.rank}</span>`; return r.rank; };
    return rows.length ? `<div style="overflow-x:auto"><table><tr>${rk ? '<th>#</th>' : ''}<th>Jogador</th>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr${me && r[0] === me.id ? ' class="rkme"' : ''}>${rk ? `<td>${badge(r)}</td>` : ''}<td>${canCard(r[0], cm) ? `<span role="button" tabindex="0" data-a="n:card" data-id="${r[0]}" data-m="${cm}" style="cursor:pointer;font-weight:600;text-decoration:underline dotted;text-underline-offset:3px">${esc(r[1])}</span>` : esc(r[1])}${rk && hl && hl.crq && hl.crq.includes(r[0]) ? '<span class="crq">Craque</span>' : ''}${rk && r.tie ? '<small class="mut" style="margin-left:6px">empate</small>' : ''}</td>${r.slice(2).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>` : '<p class="mut">Você não aparece neste ranking no período.</p>'; };
  const rows = (arr, f, same) => { const R = tieRank(arr, same || (() => false)); return arr.map((s, i) => { const r = [s.id, s.n, ...f(s)]; r.rank = R[i]; r.tie = (i && R[i - 1] === R[i]) || (i + 1 < arr.length && R[i + 1] === R[i]); return r; }); };
  const none = t => `<p class="mut">${t}</p>`;
  const lnA = Object.values(R.ln), gkA = Object.values(R.gk), AA = Object.values(A);
  const tabs = [['pts', 'Pontos'], ['ass', 'Assiduidade']].concat(hasG ? [['art', 'Artilharia']] : []).concat(hasA ? [['gar', 'Garçom']] : []).concat([['gk', 'Goleiros']]);
  const rt = tabs.find(x => x[0] === N.rt2) ? N.rt2 : 'pts';
  let h = '';
  h += rankHead(adm, mos, nowK);
  if (PP.length) {
    const pk = mode === 'mes' ? rm : ry, plab = mode === 'mes' ? MF[+rm.split('-')[1] - 1] + ' ' + rm.split('-')[0] : ry, per = mode === 'mes' ? 'mensal' : 'anual';
    const showSel = adm, showSh = open || adm;
    h += (showSel ? `<button class="card gbtn" data-a="n:sel" data-m="${pk}"><span style="font-size:28px">📸</span><span class="sp"><b>Seleção ${mode === 'mes' ? 'do mês' : 'do ano'}</b><br><small>${esc(plab)}</small></span><span class="mut">›</span></button>` : '') +
      (showSh ? `<button class="card gbtn" data-a="n:rsh" data-m="${pk}" data-v="${rt}"><span style="font-size:28px">📤</span><span class="sp"><b>Compartilhar ranking ${per}</b><br><small>${esc(plab)}</small></span><span class="mut">›</span></button>` : '') +
      (showSel || showSh ? `<p class="mut">${showSel ? `Seleção: imagem com os melhores ${mode === 'mes' ? 'do mês' : 'do ano'} para o Instagram, nos formatos feed e story. ` : ''}${showSh ? 'Compartilhar ranking: imagem com a tabela e as fotos, de um ranking ou de todos. ' : ''}O período segue o filtro escolhido logo abaixo.</p>` : '') +
      (relV ? `<h2>Ranking de ${esc(mlabel(rm))}</h2>` : `<div class="row" style="margin:6px 0"><button class="chip ${mode === 'mes' ? 'on' : ''}" data-a="n:rk" data-v="mes">Mensal</button><button class="chip ${mode === 'ano' ? 'on' : ''}" data-a="n:rk" data-v="ano">Anual</button><select class="sp" data-np="rkp" aria-label="Período">${(mode === 'mes' ? mos : yrs).map(k => `<option value="${k}" ${k === (mode === 'mes' ? rm : ry) ? 'selected' : ''}>${mode === 'mes' ? mopt(k) : k}</option>`).join('')}</select></div>`) + `
    <div class="chips" style="margin:6px 0">${tabs.map(([k, l]) => `<button class="chip ${rt === k ? 'on' : ''}" data-a="n:rt" data-v="${k}">${l}</button>`).join('')}</div>`;
    if (rt === 'pts') {
      const apv = s => s.j ? Math.round(100 * s.pts / (3 * s.j)) + '%' : '–', gkH = ['P', 'J', 'V', 'E', 'D', '%', 'GS'].concat(hasA ? ['🧤'] : []);
      const lnH = ['P', 'J', 'V', 'E', 'D', 'GP', 'GC', 'SG', '%'].concat(hasG ? ['⚽'] : []).concat(hasA ? ['🅰️'] : []);
      const GS = srt(gkA, true), LS = srt(lnA, false), crq = crqPick(GS, LS), sn = selN(), per = mode === 'mes' ? 'do mês' : 'do ano';
      const lnR = tieRank(LS, rkSame(false)), nSel = lnR.filter(r0 => r0 <= sn).length, nGk = tieRank(GS, rkSame(true)).filter(r0 => r0 === 1).length, tAt = lnR[sn - 1];
      h += `<h2>Goleiros</h2>` + (gkA.length ? tbl(gkH, rows(GS, s => [`<b>${s.pts}</b>`, s.j, s.v, s.e, s.l, apv(s), s.gc].concat(hasA ? [s.def] : []), rkSame(true)), {sel: 1, crq}) : none('Nenhum goleiro mensalista jogou neste período.')) +
        `<h2>Jogadores de linha</h2>` + (lnA.length ? tbl(lnH, rows(LS, s => [`<b>${s.pts}</b>`, s.j, s.v, s.e, s.l, s.gp, s.gc, sgf(s.sg), apv(s)].concat(hasG ? [s.g] : []).concat(hasA ? [s.a] : []), rkSame(false)), {sel: sn, crq}) : none('Nenhum jogador de linha mensalista jogou neste período.')) +
        (open || adm ? `<p class="row" style="gap:6px 14px;margin:8px 0 0"><small><span class="rkb c">1</span> Craque ${per}</small><small><span class="rkb s">2</span> Seleção ${per}: 1º goleiro e ${sn} primeiros de linha</small></p>${nSel > sn || nGk > 1 ? `<p style="margin:4px 0 0"><small>Empate${nGk > 1 ? ` entre ${nGk} goleiros no 1º lugar` : ''}${nGk > 1 && nSel > sn ? ' e' : ''}${nSel > sn ? ` no ${tAt}º lugar da linha` : ''}: a seleção fica com ${nGk} goleiro${nGk > 1 ? 's' : ''} e ${Math.max(nSel, sn)} de linha.</small></p>` : ''}` : '') +
        `<p><small>P pontos (3 por vitória, 1 por empate) · J jogos (partidas) · V vitórias · E empates · D derrotas · GP gols pró e GC gols contra do time nas partidas do jogador · SG saldo de gols (GP − GC) · % aproveitamento (pontos ganhos sobre os possíveis) · GS gols sofridos pelo goleiro${hasG ? ' · ⚽ gols' : ''}${hasA ? ' · 🅰️ assistências · 🧤 defesas difíceis' : ''}. Deslize a tabela para o lado para ver todas as colunas.<br><b>Desempate</b> · goleiros: ${esc(rkTxt('gk'))} · linha: ${esc(rkTxt('ln'))}.</small></p>`;
    } else if (rt === 'ass') {
      h += `<h2>Assiduidade</h2>` + tbl(['Peladas', '% das peladas'], rows(AA.sort((x, y) => y.np - x.np || nm_(x, y)), s => [`<b>${s.np}</b>`, Math.round(100 * s.np / NP) + '%'], (a, b) => a.np === b.np), 'top3') + `<p><small>Percentual sobre as ${NP} pelada(s) do período com partidas que contam (no rodízio com 3 times, a pelada conta uma vez só).</small></p>`;
    } else if (rt === 'art' || rt === 'gar') {
      const f = rt === 'art' ? 'g' : 'a', L = AA.filter(s => s[f] > 0).sort((x, y) => y[f] - x[f] || x.np - y.np || nm_(x, y));
      h += `<h2>${rt === 'art' ? 'Artilharia' : 'Garçom'}</h2>` + (L.length ? tbl([rt === 'art' ? '⚽' : '🅰️', 'Peladas', 'Média'], rows(L, s => [`<b>${s[f]}</b>`, s.np, f2(s[f] / s.np)], (a, b) => a[f] === b[f] && a.np === b.np), 'top3') : none('Ninguém pontuou neste período.')) + `<p><small>Média por pelada. Em caso de empate, quem jogou menos peladas fica na frente.</small></p>`;
    } else {
      const mn = Math.floor(NP / 2) + 1, L = gkA.filter(s => mode === 'mes' || s.np >= mn).map(s => ({...s, med: s.gc / s.np})).sort((x, y) => x.med - y.med || y.def - x.def || nm_(x, y));
      h += `<h2>Goleiros · menos vazado</h2>` + (L.length ? tbl(['Média GS/pelada', 'Peladas', 'GS'].concat(hasA ? ['🧤'] : []), rows(L, s => [`<b>${f2(s.med)}</b>`, s.np, s.gc].concat(hasA ? [s.def] : []), (a, b) => a.med === b.med && a.def === b.def), 'top3') : none(mode === 'mes' ? 'Nenhum goleiro mensalista jogou neste mês.' : `Nenhum goleiro jogou mais de 50% das peladas do ano (mínimo de ${mn}).`)) + `<p><small>Média de gols sofridos por pelada jogada na posição de goleiro.${mode === 'mes' ? '' : ' No ano, entra quem jogou no gol em mais da metade das peladas.'}</small></p>`;
    }
    h += `<p><small>Só mensalistas entram nos rankings. Amistosos não contam.</small></p>`;
  }
  return h + estParts(done);
}
function estParts(done) {
  const mk = p => spDay(p.started_at || p.created_at).slice(0, 7), mlabel = k => { const [y, m] = k.split('-'); return new Date(+y, +m - 1, 1).toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'}); };
  let h = '';
  const pm = [...new Set(done.map(mk))].sort().reverse(), pf = pm.includes(N.pmf) ? N.pmf : '';
  const PL = [...done].reverse().filter(p => (!pf || mk(p) === pf) && (!N.pam || p.counts)), lim = N.plim || 5;
  h += `<details style="margin-top:18px" ${dk('parts', false)}><summary><b>Partidas</b> <small>(${done.length})</small></summary><div class="row" style="margin:6px 0"><select class="sp" data-np="pmf" aria-label="Mês das partidas"><option value="">Todos os meses</option>${pm.map(k => `<option value="${k}" ${pf === k ? 'selected' : ''}>${mlabel(k)}</option>`).join('')}</select><button class="chip ${N.pam ? 'on' : ''}" data-a="n:pam">Sem amistosos</button></div>`;
  h += (PL.length ? '' : '<p class="mut">Nenhuma partida com esse filtro.</p>') + PL.slice(0, lim).map(p => { const [a, b] = score(N.evs[p.id]);
    return `<button class="card" style="width:100%;text-align:left" data-a="n:mdet" data-id="${p.id}"><b><span style="color:${p.color_a}">●</span> ${esc(p.name_a)} ${a} × ${b} ${esc(p.name_b)} <span style="color:${p.color_b}">●</span></b>${p.counts ? '' : ' ' + bd('amistoso')}<br><small>${esc(whenShort(p.started_at || p.created_at))}</small></button>`; }).join('');
  if (PL.length > lim) h += `<button style="width:100%" data-a="n:pmore">Ver mais partidas (${PL.length - lim})</button>`;
  return h + '</details>';
}

/* ---------- importar partidas do app antigo ---------- */

/* ================= Notificações no celular ================= */
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
N.push = {st: 'checando'};
async function pushCheck() {
  if (!pushOk()) { N.push.st = isIOS && !standalone() ? 'ios-instalar' : 'sem-suporte'; return; }
  if (Notification.permission === 'denied') { N.push.st = 'bloqueado'; return; }
  try { const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); N.push.st = sub ? 'ativo' : 'inativo'; }
  catch (e) { N.push.st = 'inativo'; }
}
const fromB64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); s += '='.repeat((4 - s.length % 4) % 4); return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
async function pushOn() {
  if (!pushOk()) return toast(isIOS ? 'No iPhone, instale o app na tela de início e abra por ele para ativar.' : 'Este navegador não aceita notificações.');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { N.push.st = perm === 'denied' ? 'bloqueado' : 'inativo'; draw(); return toast('Permissão de notificação não concedida.'); }
  await run(async () => {
    const reg = await navigator.serviceWorker.ready;
    const k = await N.sb.functions.invoke('push', {body: {action: 'key'}});
    if (k.error || !k.data || !k.data.key) throw new Error('As notificações ainda não foram configuradas no servidor.');
    let sub = await reg.pushManager.getSubscription();
    if (sub) { const cur = sub.options && sub.options.applicationServerKey ? btoaKey(sub.options.applicationServerKey) : null; if (cur && cur !== k.data.key) { await sub.unsubscribe(); sub = null; } }
    sub = sub || await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: fromB64u(k.data.key)});
    const j = sub.toJSON();
    const r = await N.sb.rpc('save_push_sub', {p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_ua: navigator.userAgent});
    if (r.error) throw r.error;
    N.push.st = 'ativo'; localStorage.setItem('dazum-push-ask', 'feito'); toast('🔔 Notificações ativadas neste aparelho');
  });
}
const btoaKey = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function pushOff() {
  await run(async () => {
    const reg = await navigator.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription();
    if (sub) { await N.sb.from('push_subs').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); }
    N.push.st = 'inativo'; toast('Notificações desativadas neste aparelho');
  });
}
function pushCard() {
  const st = N.push.st;
  const txt = {ativo: '🔔 Ativadas neste aparelho.', inativo: 'Desativadas neste aparelho.', bloqueado: 'Bloqueadas nas configurações do navegador. Para liberar: toque no cadeado ao lado do endereço (ou nas configurações do app) → Notificações → Permitir.',
    'ios-instalar': 'No iPhone, as notificações só funcionam com o app instalado: Safari → Compartilhar → Adicionar à Tela de Início, e abra o DAZUM pelo ícone.', 'sem-suporte': 'Este navegador não aceita notificações. No Android, use o Chrome.', checando: 'Verificando…'}[st] || '';
  return `<h2>Notificações</h2><div class="card"><small>Avisos de pedidos para entrar e desistências (administradores), aprovação no grupo, vaga confirmada, pelada cancelada e financeiro (vencimento, atraso e pagamentos).</small><p style="margin:8px 0 0">${txt}</p>
  ${st === 'inativo' ? '<button class="pri" style="width:100%;margin-top:10px" data-a="n:pushon">🔔 Ativar notificações</button>' : st === 'ativo' ? '<button style="width:100%;margin-top:10px" data-a="n:pushoff">Desativar neste aparelho</button>' : ''}${pushPrefs()}</div>`;
}


/* ================= 2C.2: navegação, rolagem e preferências ================= */
// Seções recolhíveis que lembram se estavam abertas
N.dk = {};
const dk = (k, def) => `data-dk="${esc(k)}" ${(k in N.dk ? N.dk[k] : def) ? 'open' : ''}`;
document.addEventListener('toggle', e => { const t = e.target; if (t && t.dataset && t.dataset.dk != null) N.dk[t.dataset.dk] = t.open; }, true);

// Antes/depois de redesenhar: mantém a rolagem das listas e leva a tela até o que acabou de abrir
function preDraw() {
  const ks = {}; document.querySelectorAll('[data-ks]').forEach(e => ks[e.dataset.ks] = e.scrollTop);
  const tb = document.querySelector('.tabs');
  return {ks, tabsL: tb ? tb.scrollLeft : 0, sc: new Set([...document.querySelectorAll('[data-sc]')].map(e => e.dataset.sc))};
}
function postDraw(st) {
  // abas: se não couberem na tela, a barra rola para o lado e a aba aberta fica visível
  const tb = document.querySelector('.tabs'); if (tb) { tb.classList.remove('tsc'); if (tb.scrollWidth > tb.clientWidth + 2 || [...tb.children].some(b => b.scrollWidth > b.clientWidth + 1)) { tb.classList.add('tsc'); const on = tb.querySelector('.on'); if (on) { tb.scrollLeft = st.tabsL || 0; const r = on.offsetLeft + on.offsetWidth - tb.clientWidth; if (on.offsetLeft < tb.scrollLeft || r > tb.scrollLeft) tb.scrollLeft = Math.max(0, r > 0 ? r + 24 : 0); } } }
  document.querySelectorAll('[data-ks]').forEach(e => { const v = st.ks[e.dataset.ks]; if (v != null) e.scrollTop = v; else if (e.dataset.ksEnd) e.scrollTop = e.scrollHeight; });
  const nw = [...document.querySelectorAll('[data-sc]')].find(e => !st.sc.has(e.dataset.sc));
  if (nw) requestAnimationFrame(() => {
    const t = nw.offsetHeight ? nw : (nw.nextElementSibling || nw.parentElement), r = t.getBoundingClientRect(), vh = window.innerHeight;
    if (r.top < 80 || r.bottom > vh - 10) t.scrollIntoView({behavior: 'smooth', block: r.height > vh - 120 ? 'start' : 'center'});
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); try { t.focus({preventScroll: true}); } catch (e) {}
  });
  navSync();
}

// Botão "voltar" do celular: fecha o que estiver aberto, depois volta ao início
function navLevel() {
  if (N.gate || N.off) return 0;
  return N.pub || N.v === 'grupo' || N.v === 'perfil' || N.v === 'live' || N.v === 'convite' || N.v === 'campo' || N.v === 'dono' ? 1 : 0;
}
N.hist = false;
function navSync() { try { if (navLevel() > 0 && !N.hist) { history.pushState({dz: 1}, ''); N.hist = true; } } catch (e) {} }
function goBack() {
  if (N.menu) { N.menu = false; return draw(); }
  if (N.pub) { if (N.pub.req || N.pub.wait) { N.pub.req = null; N.pub.wait = null; return draw(); } if (N.uid) return act('pubx', {dataset: {}}); return false; }
  if (N.v === 'campo') { if (N.cntfo) { N.cntfo = false; return draw(); } if (N.ced) { N.ced = null; return draw(); } if (N.cqe) { N.cqe = null; return draw(); } if (N.ctab !== 'ag') { N.ctab = 'ag'; return draw(); } }
  if (N.avs) { N.avs = false; return draw(); }
  if (N.rsum) { N.rsum = null; return draw(); }
  if (N.card) { cardClose(); return draw(); }
  if (N.awi) { awiClose(); return draw(); }
  if (N.selx) { selClose(); return draw(); }
  if (N.rsh) { rshClose(); return draw(); }
  if (N.wim) { wimClose(); return draw(); }
  if (N.bqed) { N.bqed = false; return draw(); }
  if (N.rcm) { N.rcm = false; return draw(); }
  if (N.v === 'grupo' && N.ro && N.tab === 'pel') { N.ro = false; N.pid = curPelId(); run(async () => { await loadPres(); await loadAw(); }); return; }
  if (N.v === 'live') { if (N.ee) { N.ee = null; return draw(); } if (N.lsw || N.ordv || N.tsw) { N.lsw = null; N.ordv = null; N.tsw = null; return draw(); } return leaveLive(); }
  if (N.ee) { N.ee = null; return draw(); }
  if (N.ed) { N.ed = null; N.inacf = false; return draw(); }
  if (N.pa) { N.pa = null; return draw(); }
  if (N.fx) { N.fx = null; N.fcf = null; return draw(); }
  if (N.fe && N.fe.lk) { N.fe.lk = null; return draw(); }
  if (N.rf) { N.rf = null; return draw(); }
  if (N.pform) { N.pform = null; return draw(); }
  if (N.sel) { N.sel = null; return draw(); }
  if (N.mid) { N.mid = null; N.mdcf = false; return draw(); }
  if (N.v === 'grupo' && N.tab !== 'pel') { N.tab = 'pel'; return draw(); }
  if (N.v) return act('home', {dataset: {}});
  return false;
}
window.addEventListener('popstate', () => {
  N.hist = false; cfOff(false);
  if (navLevel() === 0) { try { history.back(); } catch (e) {} return; }   // na tela inicial: o voltar sai do app normalmente
  goBack();
});

// Tipos de notificação, por função no grupo
const PUSHK = [['Administrador', [['pedido', 'Pedidos para entrar no grupo'], ['aviso', 'Avisos da pelada (ex.: desistência depois do prazo)'], ['avaliacao_adm', 'Todos já avaliaram a pelada (para encerrar as avaliações)']]],
  ['Tesoureiro', [['pag_informado', 'Pagamento informado por um jogador', 'Administradores também recebem quando o grupo não tem tesoureiro.']]],
  ['Jogador', [['lista', 'Lista aberta da pelada (na hora da abertura)'], ['lembrete', 'Lembretes (avaliações, lista, vencimento e churrasco)'], ['destaques', 'Destaques da rodada (prêmios da pelada)'], ['ranking', 'Ranking do mês divulgado'], ['avaliacao', 'Avaliações abertas depois da pelada'], ['vaga', 'Vaga confirmada na pelada'], ['times', 'Times publicados'], ['aniversario', 'Aniversários dos colegas de grupo (no dia)'], ['cancelada', 'Pelada cancelada'], ['cobranca', 'Cobranças (nova cobrança, vence hoje, atrasada e multas)'], ['pag_resultado', 'Pagamento confirmado ou recusado'], ['entrada', 'Aprovação ao entrar num grupo'], ['churrasco', 'Lista de churrasco aberta'], ['churrasco_pag', 'Churrasco: pagamento informado (para quem organiza)']]]];
function pushPrefs() {
  const off = (N.me && N.me.push_off) || [];
  return `<details style="margin-top:12px" ${dk('npref', false)}><summary><b>Escolher quais avisos receber</b></summary><small>Vale para todos os seus aparelhos e grupos. Cada aviso só chega para quem tem a função correspondente no grupo.</small>
  ${PUSHK.map(([g, L]) => `<h3>${g}</h3>` + L.map(([k, l, sub]) => `<label class="npref"><input type="checkbox" data-np="pushk" data-k="${k}" ${off.includes(k) ? '' : 'checked'}><span>${esc(l)}${sub ? '<br><small>' + esc(sub) + '</small>' : ''}</span></label>`).join('')).join('')}</details>`;
}
async function setPushPref(k, on) {
  const cur = new Set((N.me && N.me.push_off) || []); if (on) cur.delete(k); else cur.add(k);
  const v = [...cur], r = await N.sb.from('profiles').update({push_off: v}).eq('id', N.uid); if (r.error) throw r.error;
  N.me.push_off = v; toast(on ? 'Aviso ligado' : 'Aviso desligado');
}

// Campo, society e quadra
const DEFL = {Society: 6, Futsal: 4, Campo: 10};
const isQuadra = () => !!(N.g && N.g.field_type === 'Futsal');
// piso do campinho: quadra (Futsal), grama natural (Campo), sintético preto ou verde (Society; padrão preto)
const turf = () => { const t = N.g && N.g.field_type; return t === 'Futsal' ? 'quadra' : t === 'Campo' ? 'natural' : (opts().turf === 'verde' ? 'verde' : 'preto'); };
const cq = () => isQuadra() ? 'quadra' : 'campo';


/* ================= 3.0.0 / 3.1.0: planos, uso, painel do dono e campos ================= */
// Funções Pro (por trás dos panos: com a chave "tudo liberado" ligada, todos usam tudo)
const PRO = new Set(['fin', 'aval', 'dest', 'cartas', 'selecao', 'divulgar', 'lembretes', 'aovivo_cel', 'historico']);
N.flags = {free_all: true};
const planOk = g => !!(g && g.plan === 'pro' && (!g.plan_until || g.plan_until >= today()));
const proOk = f => !PRO.has(f) || N.flags.free_all !== false || planOk(N.g);
const proCard = (t) => `<div class="card" style="text-align:center;padding:24px 16px"><h2 style="margin:0 0 6px">${esc(t)}</h2><small>Esta é uma função do plano Pro do grupo. Fale com o DAZUM para liberar.</small></div>`;
async function loadFlags() { try { const r = await N.sb.rpc('app_flags'); if (!r.error && r.data) N.flags = r.data; } catch (e) {} }
// contador de uso (por grupo e função), sem atrapalhar o app
const TRKA = {tdraw: 'sorteio', tpub: 'publicar', lstart: 'aovivo', rdstart: 'rodizio', lgoal: 'lance', lend: 'partida_fim', tshare: 'img_times', tdown: 'img_times',
  mshare: 'img_partida', wim: 'img_vencedor', card: 'carta', sel: 'selecao', rsh: 'img_ranking', awimg: 'img_destaque', awall: 'img_destaque', rate: 'avaliar',
  rel: 'divulgar', bqopen: 'churrasco_lista', bqpay: 'churrasco_pag', pyes: 'presenca', pno: 'presenca', hist: 'historico', invrot: 'convite', lpnew: 'aovivo_cel'};
const trkLast = {};
function trk(f) {
  if (!N.sb || !N.uid || !N.gid || N.dev || !f) return;
  const k = N.gid + f, now = Date.now(); if (trkLast[k] && now - trkLast[k] < 20000) return; trkLast[k] = now;
  try { N.sb.rpc('track', {p_group: N.gid, p_feature: f}).then(() => {}, () => {}); } catch (e) {}
}

/* ---------- painel do dono ---------- */
N.own = null;
async function loadOwner() {
  const [g, u, c, lp, ob] = await Promise.all([N.sb.rpc('owner_groups'), N.sb.rpc('owner_usage', {p_days: N.ownDays || 30}), N.sb.from('campos').select('*').order('name'), N.sb.rpc('owner_loc_pending'), N.sb.rpc('owner_bairros')]);
  if (g.error) throw g.error;
  N.own = {groups: g.data || [], usage: (u && u.data) || [], campos: (c && c.data) || [], pend: (lp && lp.data) || [], bairros: (ob && ob.data) || []};
}
const FEATL = {sorteio: 'Sorteio', publicar: 'Publicar times', aovivo: 'Ao vivo', rodizio: 'Rodízio', lance: 'Lances', partida_fim: 'Partidas encerradas', img_times: 'Imagem dos times',
  img_partida: 'Imagem da partida', img_vencedor: 'Imagem do vencedor', carta: 'Cartas', selecao: 'Seleção', img_ranking: 'Imagem do ranking', img_destaque: 'Imagens dos destaques',
  avaliar: 'Avaliações', divulgar: 'Divulgar ranking', churrasco_lista: 'Abrir churrasco', churrasco_pag: 'Pagamentos do churrasco', presenca: 'Presença', historico: 'Peladas anteriores',
  convite: 'Convite', aovivo_cel: 'Celular do ao vivo', tab_pel: 'Aba Pelada', tab_sor: 'Aba Sorteio', tab_bbq: 'Aba Churrasco', tab_est: 'Aba Ranking', tab_fin: 'Aba Financeiro',
  tab_jog: 'Aba Jogadores', tab_niv: 'Aniversariantes', tab_conv: 'Convites', tab_cfg: 'Ajustes'};
function ownerView() {
  const O = N.own, f = N.f;
  if (!O) return head('Painel do dono', 'home') + '<main><p class="mut">Carregando…</p></main>';
  const byG = {}; O.usage.forEach(u => { (byG[u.group_id] = byG[u.group_id] || {name: u.group_name, plan: u.plan, L: []}).L.push(u); });
  return head('Painel do dono', 'home') + `<main>
  <h2>Planos</h2><div class="card"><label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin:0"><input type="checkbox" ${N.flags.free_all !== false ? 'checked' : ''} data-a="n:ownfree"><span><b>Tudo liberado</b><br><small>Ligado: todos os grupos usam todas as funções (fase de testes). Desligado: só os grupos Pro usam as funções Pro.</small></span></label></div>
  ${O.groups.map(g => `<div class="card mrow"><span class="sp"><b>${esc(g.name)}</b><span class="bdg">${bd(g.plan === 'pro' ? 'Pro' : 'Grátis', g.plan === 'pro' ? 'st-tes' : '')}${g.plan === 'pro' && g.plan_until ? bd('até ' + dBR(g.plan_until)) : ''}${bd(g.members + ' jogadores')}</span></span>
    <select aria-label="Plano de ${esc(g.name)}" data-ch="ownplan" data-id="${g.id}" style="width:auto"><option value="gratis" ${g.plan !== 'pro' ? 'selected' : ''}>Grátis</option><option value="pro" ${g.plan === 'pro' ? 'selected' : ''}>Pro</option></select></div>`).join('')}
  <small>Pro sem data de fim. Para dar Pro por um tempo, escolha Pro e depois a data abaixo.</small>
  <div class="row" style="margin-top:6px"><input type="date" class="sp" aria-label="Pro até" value="${esc(f.own_until || '')}" data-nd="own_until"><small class="sp">Data usada no próximo "Pro" escolhido (vazio = sem fim)</small></div>
  <h2>Uso das funções</h2><div class="chips">${[7, 30, 90].map(d => `<button class="chip ${(N.ownDays || 30) === d ? 'on' : ''}" data-a="n:owndays" data-v="${d}">${d} dias</button>`).join('')}</div>
  ${Object.keys(byG).length ? Object.values(byG).map(G => `<div class="card"><b>${esc(G.name)}</b><table class="ust" style="width:100%;margin-top:6px;font-size:14px;border-collapse:collapse"><tr><th style="text-align:left">Função</th><th>Usos</th><th>Pessoas</th><th>Dias</th></tr>
    ${G.L.map(u => `<tr><td>${esc(FEATL[u.feature] || u.feature)}${PRO.has(u.feature) ? ' <small class="mut">(Pro)</small>' : ''}</td><td style="text-align:center">${u.uses}</td><td style="text-align:center">${u.people}</td><td style="text-align:center">${u.days}</td></tr>`).join('')}</table></div>`).join('') : '<p class="mut">Ainda sem uso registrado neste período.</p>'}
  <h2>Campos</h2>${O.campos.map(c => `<button class="card gbtn" data-a="n:copen" data-id="${c.id}">${cLogo(c, 30)}<span class="sp"><b>${esc(c.name)}</b><br><small>${esc(c.city || '')} · ${esc(BASE + '?campo=' + c.slug)}</small></span><span class="mut">›</span></button>`).join('') || '<p class="mut">Nenhum campo cadastrado.</p>'}
  <div class="card"><b>Cadastrar campo</b>
    <label for="oc-n">Nome</label><input type="text" id="oc-n" maxlength="60" placeholder="Ex.: Arena F10" value="${esc(f.oc_name || '')}" data-nd="oc_name">
    <label for="oc-s">Endereço curto do link</label><input type="text" id="oc-s" maxlength="40" placeholder="ex.: f10" value="${esc(f.oc_slug || '')}" data-nd="oc_slug"><small>Só letras minúsculas, números e hífen. O link fica ${esc(BASE)}?campo=<b>${esc(f.oc_slug || '…')}</b></small>
    ${ufCity('oc')}
    <label for="oc-w">WhatsApp do campo</label><input type="text" inputmode="tel" id="oc-w" maxlength="20" placeholder="(48) 99999-0000" value="${esc(f.oc_wa || '')}" data-nd="oc_wa">
    <button class="okb" style="width:100%;margin-top:10px" data-a="n:ocreate">Cadastrar campo</button><small>Você entra na equipe do campo e pode adicionar o gestor pelo e-mail em Ajustes do campo.</small></div>
  ${ownerLocHtml()}
  </main>`;
}

/* ---------- campos: carregar ---------- */
N.camps = []; N.cid = null; N.cv = null; N.ctab = 'ag';
async function loadCamps() {
  try { const r = await N.sb.from('campo_staff').select('campo_id,campos(id,name,slug,city,logo_path)').eq('user_id', N.uid); N.camps = ((r && r.data) || []).filter(x => x.campos).map(x => x.campos); } catch (e) { N.camps = []; }
  N.pendC = {}; try { const p = await N.sb.rpc('my_campo_pending'); ((p && p.data) || []).forEach(x => { N.pendC[x.campo_id] = Number(x.pedidos) + Number(x.pagamentos) + Number(x.times) + Number(x.espera); }); } catch (e) {}
}
async function loadCampo() {
  const id = N.cid, d0 = today();
  const [c, q, r, p, g, s, pe, fe, ft, dv, tp, qf, es, ci] = await Promise.all([
    N.sb.from('campos').select('*').eq('id', id).single(),
    N.sb.from('quadras').select('*').eq('campo_id', id).order('sort'),
    N.sb.from('campo_reservas').select('*').eq('campo_id', id),
    N.sb.from('campo_pedidos').select('*').eq('campo_id', id).order('created_at', {ascending: false}).limit(60),
    N.sb.rpc('campo_groups', {p_campo: id}),
    N.sb.rpc('campo_staff_list', {p_campo: id}),
    N.sb.rpc('campo_peladas', {p_campo: id, p_from: d0, p_to: isoAdd(d0, 15)}),
    N.sb.from('campo_fechamentos').select('*').eq('campo_id', id).gte('day_to', d0).order('day_from'),
    N.sb.from('campo_fotos').select('*').eq('campo_id', id).order('sort'),
    N.sb.rpc('campo_device_list', {p_campo: id}),
    N.sb.rpc('campo_tablet_pending', {p_campo: id}),
    N.sb.from('quadra_faixas').select('*'),
    N.sb.from('campo_espera').select('*').eq('campo_id', id).order('created_at'),
    N.sb.from('campo_cobrancas').select('id').eq('campo_id', id).eq('status', 'informada')]);
  if (c.error) throw c.error;
  N.cv = {c: c.data, q: q.data || [], r: r.data || [], p: p.data || [], g: (g && g.data) || [], s: (s && s.data) || [], pel: (pe && pe.data) || [],
    fe: (fe && fe.data) || [], ft: (ft && ft.data) || [], dv: (dv && dv.data) || [], tp: (tp && tp.data) || null, esp: (es && es.data) || [], qf: ((qf && qf.data) || []).filter(x => ((q && q.data) || []).some(y => y.id === x.quadra_id)), av: N.cv && N.cv.av, cob: N.cv && N.cv.cob, cinf: ((ci && ci.data) || []).length};
}
// linha do tempo do dia de funcionamento (fecha depois da meia-noite: vai até o dia seguinte)
const t2m = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const m2t = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const isoAdd = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const dow = d => new Date(d + 'T12:00:00Z').getUTCDay();
const dLbl = d => WD[dow(d)].slice(0, 3) + ' ' + d.slice(8, 10) + '/' + d.slice(5, 7);
// 3.4.1: com mensagem, abre direto o endereço oficial (o wa.me estragava os emojis no computador)
const waTxt = (n, t) => { if (!t) return waLink(n); const w = waLink(n); return w ? 'https://api.whatsapp.com/send?phone=' + w.split('/').pop() + '&text=' + encodeURIComponent(t) : ''; };
// reservas que valem num dia e numa quadra
const resOn = (R, q, d) => R.filter(r => r.quadra_id === q && (r.kind === 'fixo' ? r.weekday === dow(d) && r.valid_from <= d && (!r.valid_until || r.valid_until >= d) : r.day === d))
  .sort((a, b) => t2m(a.start_time) - t2m(b.start_time) || (a.kind === 'bloqueio' ? -1 : 1));
// linha do tempo do dia: blocos ocupados e horários livres
// valor da tabela (quadra + faixa de horário)
const KLBL = {fixo: 'Fixo', avulso: 'Avulso', bloqueio: 'Fechado'};
const grpName = id => { const g = N.cv && N.cv.g.find(x => x.id === id); return g ? g.name : 'Time'; };
// 3.3.0: grade de cada quadra, dias de funcionamento, logo, feriados e calendários
const qc = (q, c) => ({open_time: (q && q.slot_start) || c.open_time, close_time: (q && q.slot_end) || c.close_time, slot_min: (q && q.slot_min) || c.slot_min || 60});
const ODAYS = c => (c && c.open_days) || [0, 1, 2, 3, 4, 5, 6];
// 3.4.0: horário por dia da semana (campo) e horário próprio da quadra
const HRS = c => { if (c && c.hours) return c.hours; const o = {}; for (let i = 0; i < 7; i++) o[i] = ODAYS(c).includes(i) ? [[String((c && c.open_time) || '18:00').slice(0, 5), String((c && c.close_time) || '23:00').slice(0, 5)]] : []; return o; };
const qHrs = (q, c) => (q && q.hours) || HRS(c);
const dayIv = (q, c, d) => qHrs(q, c)[dow(d)] || [];
const openDay = (c, d, Q) => (HRS(c)[dow(d)] || []).length > 0 || (Q || []).some(q => q.hours && (q.hours[dow(d)] || []).length);
const hrsTxt = L => L && L.length ? L.map(([a, b]) => a + '–' + b).join(', ') : 'Fechado';
const hrsTable = H => `<table class="hrs">${[1, 2, 3, 4, 5, 6, 0].map(i => `<tr class="${i === dow(today()) ? 'hoje' : ''}"><td>${WD[i]}</td><td>${esc(hrsTxt(H[i]))}</td></tr>`).join('')}</table>`;
const hrsCopy = H => { const o = {}; for (let i = 0; i < 7; i++) o[i] = ((H && H[i]) || []).map(x => [String(x[0] || '').slice(0, 5), String(x[1] || '').slice(0, 5)]); return o; };
const hrsClean = H => { const o = {}; for (let i = 0; i < 7; i++) o[i] = ((H && H[i]) || []).filter(x => x[0] && x[1] && x[0] !== x[1]).map(x => [x[0].slice(0, 5), x[1].slice(0, 5)]); return o; };
// grade de um dia de uma quadra: um bloco por período (o que passa da meia-noite pega a madrugada do dia seguinte)
function daySlots(c, q, d, get) {
  const IV = dayIv(q, c, d); if (!IV.length) return null;
  let out = [];
  IV.forEach(([a, b], i) => {
    const cc = {open_time: a, close_time: b, slot_min: (q && q.slot_min) || c.slot_min || 60}, o = t2m(a), cl = closeM(cc);
    if (i) out.push({gap: true, a: closeM({open_time: IV[i - 1][0], close_time: IV[i - 1][1]}), b: o});
    out = out.concat(timeline(cc, dayBusy(cc, get, q.id, d).filter(x => x.s < cl && x.s + x.m > o), q));
  });
  return out;
}
function gridTimes(c, q, d) {
  const T = [], st = (q && q.slot_min) || c.slot_min || 60;
  dayIv(q, c, d).forEach(([a, b]) => { const o = t2m(a), cl = closeM({open_time: a, close_time: b}), b0 = q && q.slot_start ? t2m(q.slot_start) : o;
    let t = b0 + Math.ceil((o - b0) / st) * st; if (t - st >= o) t -= st; for (; t + 30 <= cl; t += st) T.push(t); });
  return T;
}
function hoursEd(sc, H) {
  return `<div class="hed">${[1, 2, 3, 4, 5, 6, 0].map(i => { const L = H[i] || [];
    return `<div class="hedr"><b>${WD[i].slice(0, 3)}</b><div class="sp">${L.length ? L.map(([a, b], j) => `<div class="hedi"><input type="time" value="${esc(a)}" data-nd="hr.${sc}.${i}.${j}.0" aria-label="${WD[i]}: abre"><span>–</span><input type="time" value="${esc(b)}" data-nd="hr.${sc}.${i}.${j}.1" aria-label="${WD[i]}: fecha"><button class="ib2 dng" data-a="n:hrdel" data-v="${sc}" data-d="${i}" data-j="${j}" aria-label="Tirar período">✕</button></div>`).join('') : '<span class="mut hedc">Fechado</span>'}<button class="hedadd" data-a="n:hradd" data-v="${sc}" data-d="${i}" aria-label="Adicionar período: ${WD[i]}">+ período</button></div></div>`; }).join('')}
    <div class="row" style="margin-top:8px"><button class="sp" data-a="n:hrcopy" data-v="${sc}" data-d="uteis">Copiar segunda para terça a sexta</button><button class="sp" data-a="n:hrcopy" data-v="${sc}" data-d="todos">Copiar segunda para todos</button></div></div>`;
}
const daysTxt = c => { const D = ODAYS(c).slice().sort(), s = D.join(''); return s === '0123456' ? 'Todos os dias' : s === '12345' ? 'Segunda a sexta' : s === '123456' ? 'Segunda a sábado' : D.map(i => WD[i].slice(0, 3)).join(', '); };
const cLogo = (c, s) => c && c.logo_path ? `<img class="clogo" src="${esc(pub('crests', c.logo_path))}" alt="" width="${s}" height="${s}" style="width:${s}px;height:${s}px">` : ico('pel', s);
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = (h + l - 7 * m + 114) % 31 + 1;
  return y + '-' + String(mo).padStart(2, '0') + '-' + String(da).padStart(2, '0');
}
// feriados nacionais (e as vésperas de Natal e Ano Novo): só sugestão, o campo decide se fecha
function holidays(y) {
  const E = easter(y), F = (md, n) => [y + '-' + md, n];
  return [F('01-01', 'Confraternização Universal'), [isoAdd(E, -48), 'Carnaval (segunda)'], [isoAdd(E, -47), 'Carnaval (terça)'], [isoAdd(E, -2), 'Sexta-feira Santa'],
    F('04-21', 'Tiradentes'), F('05-01', 'Dia do Trabalho'), [isoAdd(E, 60), 'Corpus Christi'], F('09-07', 'Independência'), F('10-12', 'Nossa Senhora Aparecida'),
    F('11-02', 'Finados'), F('11-15', 'Proclamação da República'), F('11-20', 'Consciência Negra'), F('12-24', 'Véspera de Natal'), F('12-25', 'Natal'), F('12-31', 'Véspera de Ano Novo')]
    .sort((a, b) => a[0].localeCompare(b[0]));
}
// calendário de um mês; f(d) devolve {off, cls, txt (html), lbl}
function calMonth(m, sel, act, f, nav, lim) {
  const pad = dow(m + '-01'), n = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).getUTCDate();
  const L = lim || {};
  let h = `<div class="cal"><div class="calhd">${nav ? `<button data-a="n:${nav}" data-v="-1" aria-label="Mês anterior" ${L.min && m <= L.min ? 'disabled' : ''}>‹</button>` : '<span></span>'}<b>${mesLbl(m)}</b>${nav ? `<button data-a="n:${nav}" data-v="1" aria-label="Próximo mês" ${L.max && m >= L.max ? 'disabled' : ''}>›</button>` : '<span></span>'}</div>
    <div class="calg">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<span class="calw">${x}</span>`).join('')}${'<span></span>'.repeat(pad)}`;
  for (let i = 1; i <= n; i++) {
    const d = m + '-' + String(i).padStart(2, '0'), x = f(d) || {};
    h += `<button class="cald ${x.cls || ''}${d === sel ? ' on' : ''}${d === today() ? ' hoje' : ''}" data-a="n:${act}" data-v="${d}" ${x.off ? 'disabled' : ''} aria-label="${dLbl(d)}${x.lbl ? ' · ' + esc(x.lbl) : ''}"><span>${i}</span>${x.txt ? `<small>${x.txt}</small>` : ''}</button>`;
  }
  return h + '</div></div>';
}
const LEG = (y) => `<div class="leg"><span class="free">Livre</span>${y ? '<span class="part">Parcial</span><span class="busy">Lotado</span>' : '<span class="busy">Reservado</span><span class="wait">Aguardando pagamento</span>'}<span class="off">Fechado</span></div>`;
// um dia de uma quadra na agenda do campo
function qDay(V, q, d) {
  const c = V.c, get = (qq, dd) => resOn(V.r, qq, dd).map(r => ({s: t2m(r.start_time), m: r.minutes, r, dd})), TL = daySlots(c, q, d, get);
  if (!TL) return {off: 'Não abre'};
  const cl = closedOn(V.fe, q.id, d); if (cl) return {off: cl.note || 'Fechado', fe: cl};
  return {TL};
}
const resNm = r => r.kind === 'bloqueio' ? (r.note || 'Fechado') : r.group_id ? grpName(r.group_id) : (r.label || r.contact_name || 'Reservado');
const holdTxt = r => dmy(r.hold_until).slice(0, 5) + ' às ' + hm(r.hold_until);
function dayRows(V, q, d) {
  const x = qDay(V, q, d);
  if (x.off) return `<p class="mut" style="margin:8px 0">${x.fe ? 'Fechado neste dia' + (x.fe.note ? ' · ' + esc(x.fe.note) : '') : 'Sem horário neste dia da semana.'}</p>`;
  const qq = Object.assign({}, q, {faixas: V.qf.filter(f => f.quadra_id === q.id)});
  return x.TL.map(s => {
    if (s.gap) return `<div class="slot gapr"><span class="st">${hm2(s.a)}</span><span class="sp stx">Fechado até ${hm2(s.b)}</span></div>`;
    if (s.free) { const pr = qPrice(qq, s.s, 'avulso'); return `<button class="slot free" data-a="n:cnew" data-v="${slotDay(d, s.s)}" data-q="${q.id}" data-s="${hm2(s.s)}" data-m="${s.m}"><span class="st">${hm2(s.s)}</span><span class="sp stx">Livre${pr ? ' · ' + brl(pr) : ''}</span><span class="sact">+</span></button>`; }
    const r = s.busy.r, pl = r.group_id && V.pel.find(p => p.group_id === r.group_id && p.day === s.busy.dd), w = r.status === 'aguardando';
    return `<button class="slot busy k-${r.kind}${w ? ' wait' : ''}" data-a="n:cedit" data-id="${r.id}"><span class="st">${hm2(s.busy.s)}</span><span class="sp stx"><b>${esc(resNm(r))}</b> <small>até ${hm2(s.busy.s + s.busy.m)}</small>${w ? '<br><small>Aguardando pagamento até ' + holdTxt(r) + '</small>' : ''}${pl ? '<br>' + PELS(pl) : ''}</span>${bd(w ? 'Aguardando' : KLBL[r.kind], w ? 'st-wait' : r.kind === 'fixo' ? 'st-ok' : r.kind === 'bloqueio' ? 'st-late' : 'st-live')}</button>`;
  }).join('');
}
function wkCell(q, d, I, t, st) {
  if (I.off) return '<span class="wkc off"></span>';
  const b = I.TL.find(x => x.busy && x.busy.s <= t && x.busy.s + x.busy.m > t) || I.TL.find(x => x.busy && x.busy.s > t && x.busy.s < t + st);
  if (b) { const r = b.busy.r, nm = resNm(r); return `<button class="wkc busy k-${r.kind}${r.status === 'aguardando' ? ' wait' : ''}" data-a="n:cedit" data-id="${r.id}" title="${esc(nm + ' · ' + hm2(b.busy.s))}">${b.busy.s >= t ? esc(nm) : ''}</button>`; }
  const f = I.TL.find(x => x.free && x.s <= t && x.s + x.m > t);
  if (f) return `<button class="wkc free" data-a="n:cnew" data-v="${slotDay(d, t)}" data-q="${q.id}" data-s="${hm2(t)}" data-m="${Math.min(st, f.s + f.m - t)}" aria-label="Livre ${dLbl(d)} ${hm2(t)}"></button>`;
  return '<span class="wkc off"></span>';
}
const dayStat = I => { if (I.off) return {cls: 'off'}; const fr = I.TL.filter(x => x.free).length, bu = I.TL.filter(x => x.busy && x.busy.r.kind !== 'bloqueio').length, wa = I.TL.filter(x => x.busy && x.busy.r.status === 'aguardando').length;
  return {fr, bu, wa, cls: !fr && !bu ? 'off' : !fr ? 'full' : bu ? 'part' : 'free'}; };
function miniMonth(V, q, m) {
  const pad = dow(m + '-01'), n = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).getUTCDate();
  let h = `<button class="ym" data-a="n:cmmes" data-v="${m}"><b>${MESES[Number(m.slice(5, 7)) - 1]}</b><span class="ymg">${'<i></i>'.repeat(pad)}`;
  for (let i = 1; i <= n; i++) { const d = m + '-' + String(i).padStart(2, '0'); h += `<i class="${dayStat(qDay(V, q, d)).cls}${d === today() ? ' hoje' : ''}"></i>`; }
  return h + '</span></button>';
}
function timeline(c, busy, q) {
  const o = t2m(c.open_time), cl = closeM(c), step = (q && q.slot_min) || c.slot_min || 60, out = [];
  const b0 = q && q.slot_start ? t2m(q.slot_start) : o, snap = x => { const k = Math.ceil((x - b0) / step); return b0 + k * step; };
  let t = snap(o); if (t - step >= o) t -= step;
  const first = busy.find(x => x.s < t && x.s + x.m > o); if (first) t = Math.min(t, first.s);
  while (t < cl) {
    const b = busy.find(x => x.s <= t && x.s + x.m > t) || busy.find(x => x.s > t && x.s < t + step);
    if (b && b.s <= t) {
      out.push({busy: b}); t = b.s + b.m; const n = Math.min(snap(t), cl);
      // sobra entre o fim de uma reserva e o próximo horário da grade (ex.: 22:15–23:00)
      if (n > t && !busy.some(x => x.s >= t && x.s < n)) { if (n - t >= 30) out.push({free: true, s: t, m: n - t}); t = n; }
      continue;
    }
    const end = b ? b.s : Math.min(t + step, cl);
    if (end - t >= 30) out.push({free: true, s: t, m: end - t});
    t = end;
  }
  return out;
}
function cAgTab() {
  const V = N.cv, Q = V.q.filter(q => q.active), vw = N.cview || 'dia', d = N.cday || today();
  if (N.ced) return resForm();
  if (N.cfe) return fechForm();
  let h = cxDoneHtml() + `<h2 style="margin-bottom:6px">Agenda</h2><div class="row" style="margin-bottom:8px"><button class="sp" data-a="n:cfenew">Fechar período</button><button class="okb sp" data-a="n:cnew" data-v="${d}">+ Reserva</button></div>
    <div class="chips seg">${[['dia', 'Dia'], ['sem', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']].map(([k, l]) => `<button class="chip ${vw === k ? 'on' : ''}" data-a="n:cview" data-v="${k}">${l}</button>`).join('')}</div>`;
  if (!Q.length) return h + '<p class="mut">Cadastre as quadras em Ajustes.</p>';
  const q = Q.find(x => x.id === N.cq) || Q[0], w0 = isoAdd(d, -dow(d));
  const nav = vw === 'dia' ? WD[dow(d)] + ', ' + dBR(d) : vw === 'sem' ? dBR(w0).slice(0, 5) + ' a ' + dBR(isoAdd(w0, 6)).slice(0, 5) : vw === 'mes' ? mesLbl(d.slice(0, 7)) : d.slice(0, 4);
  h += `<div class="calnav"><button data-a="n:cnav" data-v="-1" aria-label="Anterior">‹</button><b class="sp">${nav}</b><button data-a="n:cnav" data-v="1" aria-label="Próximo">›</button><button class="ghost" data-a="n:cday" data-v="${today()}">Hoje</button></div>`;
  const qchips = all => (Q.length > 1 ? `<div class="chips">${all ? `<button class="chip ${!N.cq ? 'on' : ''}" data-a="n:cq" data-v="">Todas</button>` : ''}${Q.map(x => `<button class="chip ${(all ? N.cq : q.id) === x.id ? 'on' : ''}" data-a="n:cq" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>` : '');
  if (vw === 'dia') {
    h += qchips(true);
    V.fe.filter(x => x.day_from <= d && x.day_to >= d).forEach(x => { h += `<div class="note" data-hx="1">🔒 <b>${x.quadra_id ? esc((V.q.find(y => y.id === x.quadra_id) || {}).name || '') + ' fechada' : 'Campo fechado'}</b> de ${dBR(x.day_from)} a ${dBR(x.day_to)}${x.note ? ' · ' + esc(x.note) : ''} <button class="dng ${N.fdcf2 === x.id ? 'on' : ''}" style="margin-left:6px" data-a="n:cfedel" data-id="${x.id}">${N.fdcf2 === x.id ? 'Confirmar' : 'Tirar'}</button></div>`; });
    (N.cq && Q.some(x => x.id === N.cq) ? Q.filter(x => x.id === N.cq) : Q).forEach(qq => { h += `<h3 class="qh">${esc(qq.name)}</h3><div class="card" style="padding:4px 8px">${dayRows(V, qq, d)}</div>`; });
    return h + LEG() + '<small>Toque num horário livre para reservar, ou numa reserva para ver, editar ou cancelar. Os times do DAZUM mostram a situação da lista de cada semana.</small>';
  }
  h += qchips(false);
  if (vw === 'sem') {
    const days = Array.from({length: 7}, (_, i) => isoAdd(w0, i)), I = days.map(dd => qDay(V, q, dd)), st = q.slot_min || V.c.slot_min || 60;
    const T = [...new Set(days.flatMap(dd => gridTimes(V.c, q, dd)))].sort((a, b) => a - b);
    if (!T.length) return h + '<p class="mut">Essa quadra não tem horário nesta semana.</p>';
    h += `<div class="wk"><span></span>${days.map(dd => `<button class="wkh${dd === today() ? ' hoje' : ''}" data-a="n:cmday" data-v="${dd}">${WD[dow(dd)].slice(0, 3)}<b>${dd.slice(8, 10)}</b></button>`).join('')}`;
    T.forEach(t => { h += `<span class="wkt">${hm2(t)}</span>` + days.map((dd, i) => wkCell(q, dd, I[i], t, st)).join(''); });
    return h + '</div>' + LEG() + '<small>Toque num horário para reservar ou abrir a reserva; toque no dia para ver a lista do dia.</small>';
  }
  if (vw === 'mes') {
    const seg = (c, n) => n ? `<i class="${c}" style="flex:${n}"></i>` : '';
    h += calMonth(d.slice(0, 7), d, 'cmday', dd => { const I = qDay(V, q, dd); if (I.off) return {cls: 'off', txt: I.fe ? 'Fechado' : '', lbl: I.fe ? 'Fechado' : 'Não abre'}; const s = dayStat(I);
      return {cls: s.cls, txt: `<i class="mbar">${seg('b', s.bu - s.wa)}${seg('w', s.wa)}${seg('f', s.fr)}</i>${s.fr ? s.fr + (s.fr > 1 ? ' livres' : ' livre') : 'Lotado'}`, lbl: s.fr + ' livres, ' + s.bu + ' reservados'}; });
    return h + LEG() + '<small>Toque no dia para ver os horários.</small>';
  }
  const y = d.slice(0, 4);
  return h + '<div class="yr">' + Array.from({length: 12}, (_, i) => y + '-' + String(i + 1).padStart(2, '0')).map(m => miniMonth(V, q, m)).join('') + '</div>' + LEG(1) + '<small>Cada dia na cor da ocupação dessa quadra. Toque no mês para abrir.</small>';
}
function cxDoneHtml() {
  const x = N.cxDone; if (!x) return '';
  return `<div class="note" data-hx="1" style="border-left:6px solid var(--b)">✔ <b>Reserva${x.name ? ' de ' + esc(x.name) : ''} cancelada.</b> O horário ficou livre.${x.paid ? ' Já havia pagamento: combine a devolução.' : ''}${x.wait ? ` <b>${x.wait === 1 ? 'Há 1 interessado' : 'Há ' + x.wait + ' interessados'} na lista de espera desse horário</b> (aba Pedidos).` : ''}${x.phone ? `<a class="lbtn" style="display:flex;margin-top:8px" href="${esc(cancelWa(x))}" target="_blank" rel="noopener" data-a="n:cxdonex">Avisar o cliente no WhatsApp</a>` : ''}<button class="ghost" style="margin-top:6px" data-a="n:cxdonex">Fechar</button></div>`;
}
function cancelWa(x) {
  const c = N.cv.c, L = ['Olá, ' + x.name + '! Sua reserva no *' + c.name + '*' + (x.day ? ' de ' + WD[dow(x.day)].toLowerCase() + ', ' + dBR(x.day) + ' às ' + x.start + 'h' : '') + ' foi cancelada.',
    x.note ? 'Motivo: ' + x.note : null, x.paid ? 'Vamos combinar a devolução do valor pago.' : null, '', 'Qualquer dúvida, é só chamar por aqui.'];
  return waTxt(x.phone, L.filter(v => v != null).join('\n'));
}
function payWa(x, r) {
  const c = N.cv.c, q = N.cv.q.find(y => y.id === r.quadra_id), pc = c.prepay_pct || 100, amt = r.price != null ? Math.round(Number(r.price) * pc) / 100 : null;
  const L = ['Olá, ' + x.name + '! Recebemos o seu pedido no *' + c.name + '* 🙌', '', '📅 ' + WD[dow(r.day)] + ', ' + dBR(r.day) + ' às ' + r.start_time.slice(0, 5) + 'h', q ? '🏟️ ' + q.name : null, '',
    'Para confirmar a reserva, faça o PIX' + (amt ? ' de *' + brl(amt) + '*' + (pc < 100 ? ' (sinal de ' + pc + '%)' : '') : '') + ' até ' + holdTxt(r) + ':',
    c.pix_key ? '💳 ' + c.pix_key + (c.pix_name ? ' (' + c.pix_name + ')' : '') : null, '', 'Depois, mande o comprovante por aqui. Sem o pagamento no prazo, o horário é liberado.'];
  return waTxt(x.phone, L.filter(v => v != null).join('\n'));
}
function fitWa(x) {
  const c = N.cv.c, q = N.cv.q.find(y => y.id === x.quadra_id);
  if (x.day) return waTxt(x.phone, ['Olá, ' + x.name + '! O horário que você queria no *' + c.name + '* vagou e está reservado para você ✅', '', '📅 ' + WD[dow(x.day)] + ', ' + dBR(x.day) + ' às ' + x.start + 'h', q ? '🏟️ ' + q.name : null,
    x.price ? '💰 ' + brl(x.price) : null, c.pix_key ? '💳 PIX: ' + c.pix_key + (c.pix_name ? ' (' + c.pix_name + ')' : '') : null, '', 'Confirma pra gente? Qualquer dúvida, é só chamar por aqui.'].filter(v => v != null).join('\n'));
  const L = ['Olá, ' + x.name + '! Abriu uma vaga de horário fixo no *' + c.name + '* ✅', '', '📅 Toda ' + WD[x.weekday].toLowerCase() + ' às ' + x.start + 'h, a partir de ' + dBR(x.valid_from), q ? '🏟️ ' + q.name : null,
    x.price ? '💰 ' + brl(x.price) + ' por mês' : null, c.pix_key ? '💳 PIX: ' + c.pix_key + (c.pix_name ? ' (' + c.pix_name + ')' : '') : null, '', 'Qualquer dúvida, é só chamar por aqui.'];
  return waTxt(x.phone, L.filter(v => v != null).join('\n'));
}
function cPedTab() {
  if (N.cwfit) return fitForm();
  const V = N.cv, P = V.p, nov = P.filter(x => x.status === 'novo'), old = P.filter(x => x.status !== 'novo').slice(0, 30), qn = id => (V.q.find(q => q.id === id) || {}).name || 'Qualquer quadra';
  const dur = m => m >= 60 ? (m / 60).toString().replace('.', ',') + ' h' : m + ' min', rv = x => x.reserva_id && V.r.find(r => r.id === x.reserva_id);
  const ST = {aceito: ['Aceito', 'st-ok'], recusado: ['Recusado', 'st-late'], cancelado: ['Cancelado', 'st-late'], expirado: ['Expirou sem pagamento', 'st-late']};
  const row = x => { const r = rv(x), w = r && r.status === 'aguardando', s = ST[x.status] || ['', ''];
    return `<div class="card"><div class="hhrow" style="align-items:flex-start;gap:6px"><span class="sp"><b>${esc(x.name)}</b> ${bd(x.kind === 'mensal' ? 'Quer ser mensalista' : 'Jogo avulso', x.kind === 'mensal' ? 'st-tes' : '')} ${x.status !== 'novo' ? bd(w ? 'Aguardando pagamento' : s[0], w ? 'st-wait' : s[1]) : ''}</span>${x.status !== 'novo' ? `<button class="ib2 dng ${N.pddcf === x.id ? 'on' : ''}" data-a="n:pddel" data-id="${x.id}" aria-label="Excluir o pedido" title="Excluir o pedido">${N.pddcf === x.id ? '✓' : '✕'}</button>` : ''}</div>
    <small>${x.kind === 'mensal' ? 'Toda ' + WD[dow(x.day)].toLowerCase() + ', a partir de ' + dBR(x.day) : dLbl(x.day)} às ${x.start_time.slice(0, 5)}h · ${dur(x.minutes)} · ${esc(qn(x.quadra_id))}</small>${x.note ? `<br><small>“${esc(x.note)}”</small>` : ''}${x.cancel_note ? `<br><small>Motivo: ${esc(x.cancel_note)}</small>` : ''}${w ? `<br><small>Pagamento até ${holdTxt(r)}</small>` : ''}
    ${x.status === 'novo' ? `<div class="row" style="margin-top:8px"><button class="okb2 sp ${N.pdok === x.id ? 'on' : ''}" data-a="n:pdok" data-id="${x.id}">${N.pdok === x.id ? 'Confirmar: aceitar' : 'Aceitar'}</button></div>
      <div class="row" style="margin-top:6px"><a class="lbtn sp" href="${esc(waTxt(x.phone, 'Olá ' + x.name + ', sobre o seu pedido de horário no ' + V.c.name + ' em ' + dBR(x.day) + ' às ' + x.start_time.slice(0, 5) + 'h:'))}" target="_blank" rel="noopener">WhatsApp</a><button class="dng sp ${N.pdcf2 === x.id ? 'on' : ''}" data-a="n:pdno" data-id="${x.id}">${N.pdcf2 === x.id ? 'Confirmar: recusar' : 'Recusar'}</button></div>`
      : x.status === 'aceito' ? `<div class="row" style="margin-top:8px"><a class="lbtn sp" href="${esc(w ? payWa(x, r) : confirmWa(x))}" target="_blank" rel="noopener">${w ? 'Enviar dados do pagamento' : 'Enviar confirmação'}</a>${r && r.kind === 'avulso' ? `<button class="dng sp ${N.pdxcf === x.id ? 'on' : ''}" data-a="n:pdcx" data-id="${x.id}">${N.pdxcf === x.id ? 'Confirmar cancelamento' : 'Cancelar reserva'}</button>` : ''}</div>`
      : `<div class="row" style="margin-top:8px"><a class="lbtn sp" href="${esc(waTxt(x.phone))}" target="_blank" rel="noopener">WhatsApp</a></div>`}</div>`; };
  let h = cxDoneHtml();
  if (N.pdDone && (V.p.find(y => y.id === N.pdDone.id) || {}).status === 'aceito') { const x = V.p.find(y => y.id === N.pdDone.id), r = rv(x), w = r && r.status === 'aguardando';
    h += `<div class="note" data-hx="1" style="border-left:6px solid ${w ? '#d97706' : 'var(--ok)'}">✔ <b>${w ? 'Reserva de ' + esc(x.name) + ' aguardando pagamento' : 'Reserva de ' + esc(x.name) + ' confirmada'}.</b> ${w ? 'O horário fica guardado até ' + holdTxt(r) + '. Mande o valor e o PIX:' : 'Avise o cliente:'}<a class="lbtn" style="display:flex;margin-top:8px;background:var(--ok);color:#fff;border-color:var(--ok)" href="${esc(w ? payWa(x, r) : confirmWa(x))}" target="_blank" rel="noopener" data-a="n:pddonex">${w ? 'Enviar dados do pagamento no WhatsApp' : 'Enviar confirmação no WhatsApp'}</a></div>`; }
  if (N.fitDone) { const x = N.fitDone; h += `<div class="note" data-hx="1" style="border-left:6px solid var(--ok)">✔ <b>${esc(x.name)} encaixado:</b> ${x.day ? WD[dow(x.day)].toLowerCase() + ', ' + dBR(x.day) : 'toda ' + WD[x.weekday].toLowerCase()} às ${x.start}h. Avise:<a class="lbtn" style="display:flex;margin-top:8px;background:var(--ok);color:#fff;border-color:var(--ok)" href="${esc(fitWa(x))}" target="_blank" rel="noopener" data-a="n:fitdonex">Enviar no WhatsApp</a></div>`; }
  h += `<h2>Pedidos de horário</h2><small data-hh="1">Chegam pela página pública do campo, de quem não usa o app (time de fora, jogo de empresa, quem quer virar mensalista). Aceitar cria a reserva na agenda (avulsa, ou horário fixo para quem quer ser mensalista) e deixa pronta a mensagem do WhatsApp. Com o pagamento antecipado ligado, o jogo avulso fica aguardando o pagamento.</small>` +
    (nov.length ? nov.map(row).join('') : '<p class="mut">Nenhum pedido novo.</p>');
  const E = (V.esp || []).filter(x => x.status === 'ativo' && !x.day);
  if (E.length) {
    const qs = [...new Set(E.map(x => x.quadra_id || ''))], EF = E.filter(x => !N.ceq || (x.quadra_id || '') === N.ceq), key = x => (x.quadra_id || '') + '|' + x.weekday + '|' + x.start_time.slice(0, 5), G = {};
    const qi = id => { const i = V.q.findIndex(q => q.id === id); return i < 0 ? 99 : i; };
    EF.forEach(x => { (G[key(x)] = G[key(x)] || []).push(x); });
    const GS = Object.values(G).sort((a, b) => qi(a[0].quadra_id) - qi(b[0].quadra_id) || a[0].weekday - b[0].weekday || a[0].start_time.localeCompare(b[0].start_time));
    h += `<details ${dk('cesp', true)}><summary><b>Lista de espera para horário fixo (${E.length})</b></summary>` +
      (qs.length > 1 ? `<div class="chips"><button class="chip ${!N.ceq ? 'on' : ''}" data-a="n:ceq" data-v="">Todas</button>${qs.map(id => `<button class="chip ${N.ceq === id ? 'on' : ''}" data-a="n:ceq" data-v="${id}">${esc(qn(id))}</button>`).join('')}</div>` : '') +
      GS.map(L => { L.sort((a, b) => a.sort - b.sort); return `<div class="card" style="padding:8px 12px"><b>${WD[L[0].weekday]} às ${L[0].start_time.slice(0, 5)}h</b> <small>· ${esc(qn(L[0].quadra_id))}</small>` +
        L.map((x, i) => `<div class="wrow"><span class="sp"><small>${i + 1}º</small> <b>${esc(x.name)}</b>${N.cwNew && N.cwNew.has(x.id) ? ' ' + bd('Novo', 'st-wait') : ''}${x.note ? `<br><small class="mut">${esc(x.note)}</small>` : ''}</span><span class="wbtns">
          <a class="lbtn ib2" href="${esc(waTxt(x.phone, 'Olá ' + x.name + ', aqui é do ' + V.c.name + '. Sobre o seu interesse no horário de ' + WD[x.weekday].toLowerCase() + ' às ' + x.start_time.slice(0, 5) + 'h:'))}" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp">💬</a>
          ${L.length > 1 ? `<button class="ib2" data-a="n:cwmv" data-id="${x.id}" data-v="-1" ${i ? '' : 'disabled'} aria-label="Subir na fila">↑</button><button class="ib2" data-a="n:cwmv" data-id="${x.id}" data-v="1" ${i < L.length - 1 ? '' : 'disabled'} aria-label="Descer na fila">↓</button>` : ''}
          <button class="ib2 okb2" data-a="n:cwfit" data-id="${x.id}" aria-label="Encaixar num horário fixo" title="Encaixar num horário fixo">✓</button><button class="ib2 dng ${N.cwcf === x.id ? 'on' : ''}" data-a="n:cwrm" data-id="${x.id}" aria-label="Tirar da lista" title="Tirar da lista">${N.cwcf === x.id ? '?' : '✕'}</button></span></div>`).join('') + '</div>'; }).join('') +
      `<small>✓ encaixa o interessado num horário fixo (o que ele pediu ou outro combinado). ↑ ↓ mudam a prioridade. ✕ tira da lista.</small></details>`;
  }
  // 3.6.0: espera de jogo avulso (um dia e horário)
  const EA = (V.esp || []).filter(x => x.status === 'ativo' && x.day && x.day >= today());
  if (EA.length) {
    const GA = {}; EA.forEach(x => { const k = x.day + '|' + x.start_time.slice(0, 5) + '|' + (x.quadra_id || ''); (GA[k] = GA[k] || []).push(x); });
    const busyA = L => V.r.some(r => r.kind !== 'fixo' && r.day === L[0].day && r.quadra_id === L[0].quadra_id && r.start_time.slice(0, 5) === L[0].start_time.slice(0, 5));
    h += `<details ${dk('cespa', true)}><summary><b>Lista de espera para jogo avulso (${EA.length})</b></summary>` +
      Object.values(GA).sort((a, b) => a[0].day.localeCompare(b[0].day) || a[0].start_time.localeCompare(b[0].start_time)).map(L => { L.sort((a, b) => a.sort - b.sort); const oc = busyA(L);
        return `<div class="card" style="padding:8px 12px"><b>${WD[dow(L[0].day)]}, ${dBR(L[0].day)} às ${L[0].start_time.slice(0, 5)}h</b> <small>· ${esc(qn(L[0].quadra_id))}</small> ${oc ? bd('Ainda reservado', 'st-wait') : bd('Vagou', 'st-ok')}` +
        L.map((x, i) => `<div class="wrow"><span class="sp"><small>${i + 1}º</small> <b>${esc(x.name)}</b>${N.cwNew && N.cwNew.has(x.id) ? ' ' + bd('Novo', 'st-wait') : ''}${x.note ? `<br><small class="mut">${esc(x.note)}</small>` : ''}</span><span class="wbtns">
          <a class="lbtn ib2" href="${esc(waTxt(x.phone, 'Olá ' + x.name + ', aqui é do ' + V.c.name + '. Sobre o seu interesse no horário de ' + dBR(x.day) + ' às ' + x.start_time.slice(0, 5) + 'h:'))}" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp">💬</a>
          ${L.length > 1 ? `<button class="ib2" data-a="n:cwmv" data-id="${x.id}" data-v="-1" ${i ? '' : 'disabled'} aria-label="Subir na fila">↑</button><button class="ib2" data-a="n:cwmv" data-id="${x.id}" data-v="1" ${i < L.length - 1 ? '' : 'disabled'} aria-label="Descer na fila">↓</button>` : ''}
          <button class="ib2 okb2 ${N.cwfdcf === x.id ? 'on' : ''}" data-a="n:cwfitd" data-id="${x.id}" ${oc ? 'disabled' : ''} aria-label="Reservar para ele" title="${oc ? 'O horário ainda está reservado' : 'Reservar o horário para ele'}">${N.cwfdcf === x.id ? '?' : '✓'}</button><button class="ib2 dng ${N.cwcf === x.id ? 'on' : ''}" data-a="n:cwrm" data-id="${x.id}" aria-label="Tirar da lista" title="Tirar da lista">${N.cwcf === x.id ? '?' : '✕'}</button></span></div>`).join('') + '</div>'; }).join('') +
      `<small>Quem quer um horário que já está reservado para jogo avulso. Se a reserva for cancelada ou expirar sem pagamento, o horário aparece como "Vagou": ✓ reserva para o primeiro da fila e deixa pronta a mensagem do WhatsApp.</small></details>`;
  }
  const EH = (V.esp || []).filter(x => x.status !== 'ativo').sort((a, b) => String(b.done_at || b.created_at).localeCompare(String(a.done_at || a.created_at))).slice(0, 30);
  if (EH.length) h += `<details ${dk('cesph')}><summary><b>Lista de espera: respondidos</b></summary>${EH.map(x => { const r = x.reserva_id && V.r.find(y => y.id === x.reserva_id);
    return `<div class="card"><div class="hhrow" style="align-items:flex-start;gap:6px"><span class="sp"><b>${esc(x.name)}</b> ${bd(x.status === 'atendido' ? 'Encaixado' : x.status === 'expirado' ? 'Passou a data' : 'Retirado', x.status === 'atendido' ? 'st-ok' : 'st-late')}</span><button class="ib2 dng ${N.cwdcf === x.id ? 'on' : ''}" data-a="n:cwdel" data-id="${x.id}" aria-label="Excluir" title="Excluir">${N.cwdcf === x.id ? '✓' : '✕'}</button></div>
      <small>Pediu ${x.day ? 'jogo avulso ' + dBR(x.day) : WD[x.weekday].toLowerCase()} às ${x.start_time.slice(0, 5)}h${r && r.kind !== 'fixo' ? ' · reservado' : r ? ' · entrou ' + WD[r.weekday].toLowerCase() + ' às ' + r.start_time.slice(0, 5) + 'h (' + esc(qn(r.quadra_id)) + ') a partir de ' + dBR(r.valid_from) : ''}${x.done_at ? ' · ' + dmy(x.done_at) : ''}</small></div>`; }).join('')}</details>`;
  if (old.length) h += `<details ${dk('pedold')}><summary><b>Pedidos respondidos</b></summary>${old.map(row).join('')}</details>`;
  return h + `<div class="card"><b>Link da página do campo</b><div class="lnk">${esc(BASE + '?campo=' + V.c.slug)}</div><div class="row" style="margin-top:8px"><button class="sp" data-a="n:cplink">Compartilhar</button><button class="sp" data-a="n:cpcopy">Copiar</button><button class="sp" data-a="n:cpview">Ver página</button></div></div>`;
}
function fitForm() {
  const V = N.cv, F = N.cwfit, e = (V.esp || []).find(x => x.id === F.id) || {}, Q = V.q.filter(q => q.active), q = Q.find(x => x.id === F.quadra_id) || Q[0], wd = Number(F.weekday);
  let d0 = F.valid_from || today(); for (let i = 0; i < 7 && dow(d0) !== wd; i++) d0 = isoAdd(d0, 1);
  const I = q ? qDay(V, q, d0) : {off: 1}, FR = I.TL ? I.TL.filter(x => x.free) : [], ts = t2m(F.start_time || '00:00');
  const bz = I.TL && I.TL.find(x => x.busy && x.busy.s <= ts && x.busy.s + x.busy.m > ts);
  const qq = q && Object.assign({}, q, {faixas: V.qf.filter(f => f.quadra_id === q.id)}), tp = qq && F.start_time ? qPrice(qq, ts, 'mensal') : null;
  return `<h2>Encaixar ${esc(e.name || '')}</h2><div class="card"><small>Pediu ${e.weekday != null ? WD[e.weekday].toLowerCase() : ''} às ${(e.start_time || '').slice(0, 5)}h. Escolha o horário fixo: o pedido ou outro combinado com o time.</small>${e.note ? `<br><small>“${esc(e.note)}”</small>` : ''}
    <div class="row"><div class="sp"><label for="cw-q">Quadra</label><select id="cw-q" data-nd="cwf.quadra_id">${Q.map(x => `<option value="${x.id}" ${q && x.id === q.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="sp"><label for="cw-w">Dia</label><select id="cw-w" data-nd="cwf.weekday">${WD.map((w, i) => `<option value="${i}" ${wd === i ? 'selected' : ''}>${w}</option>`).join('')}</select></div></div>
    <label>Livres ${WD[wd].toLowerCase()}, ${dBR(d0)}${q ? ', ' + esc(q.name) : ''}</label>${I.off ? '<p class="mut">Fechado nesse dia.</p>' : FR.length ? `<div class="chips">${FR.map(x => `<button class="chip ${hm2(x.s) === F.start_time ? 'on' : ''}" data-a="n:cwfset" data-v="${hm2(x.s)}">${hm2(x.s)}</button>`).join('')}</div>` : '<p class="mut">Nenhum horário livre nesse dia.</p>'}
    <div class="row"><div class="sp"><label for="cw-s">Início</label><input type="time" id="cw-s" value="${esc(F.start_time || '')}" data-nd="cwf.start_time"></div>
      <div class="sp"><label for="cw-m">Duração</label><select id="cw-m" data-nd="cwf.minutes">${[30, 45, 60, 75, 90, 120, 150, 180].map(m => `<option value="${m}" ${Number(F.minutes) === m ? 'selected' : ''}>${m >= 60 ? (m / 60).toString().replace('.', ',') + ' h' : m + ' min'}</option>`).join('')}</select></div></div>
    ${bz ? `<div class="note" data-hx="1">⚠ Às ${hm2(ts)} está ocupado nesse dia (${esc(resNm(bz.busy.r))}${bz.busy.r.kind === 'fixo' && bz.busy.r.valid_until ? ', até ' + dBR(bz.busy.r.valid_until) : ''}). Escolha outro horário ou comece depois.</div>` : ''}
    <label for="cw-vf">A partir de</label><input type="date" id="cw-vf" value="${esc(F.valid_from || today())}" data-nd="cwf.valid_from">
    <label for="cw-p">Valor por mês</label><input type="text" inputmode="decimal" id="cw-p" placeholder="${tp != null ? 'Tabela: ' + brl(tp) : 'Ex.: 600,00'}" value="${esc(F.price || '')}" data-nd="cwf.price"><small>Vazio = valor da tabela da quadra.</small>
    <div class="row" style="margin-top:12px"><button class="okb sp" data-a="n:cwfitok">Encaixar no horário fixo</button><button class="sp" data-a="n:cwfitx">Voltar</button></div></div>`;
}
function cCfgTab() {
  const V = N.cv, c = V.c, f = N.f, am = f.c_amen || [], pp = [[100, 'Valor inteiro'], [50, 'Sinal de 50%'], [30, 'Sinal de 30%']];
  if (f.c_pp && !pp.some(x => x[0] === Number(f.c_pp))) pp.push([Number(f.c_pp), 'Sinal de ' + f.c_pp + '%']);
  const qTags = q => { const n = V.qf.filter(x => x.quadra_id === q.id).length;
    return [bd(q.kind === 'futsal' ? 'Futsal' : q.kind === 'campo' ? 'Campo' : 'Society'), q.price != null ? bd('Avulso ' + brl(q.price)) : '', q.price_mensal != null ? bd('Mensal ' + brl(q.price_mensal)) : '',
      bd((q.hours ? 'Horário próprio' : 'Horário do campo') + ' · ' + (q.slot_min || c.slot_min || 60) + ' min' + (q.slot_start && q.slot_start.slice(3, 5) !== '00' ? ' · jogos no :' + q.slot_start.slice(3, 5) : '')),
      n ? bd('+' + n + (n > 1 ? ' faixas de preço' : ' faixa de preço')) : '', q.active ? '' : bd('Inativa', 'st-late')].join(''); };
  return `<h2>Campo</h2><div class="card">
    <div class="row" style="align-items:center;flex-wrap:nowrap;margin-bottom:6px">${c.logo_path ? cLogo(c, 64) : `<span class="clogo cl0">${ico('pel', 30)}</span>`}<div class="sp"><label class="pc" style="display:inline-flex;align-items:center;cursor:pointer;margin:0;font-weight:600;border:1px solid var(--bd);background:var(--card2);min-height:40px">${c.logo_path ? 'Trocar logo' : 'Adicionar logo'}<input type="file" accept="image/*" data-nf="clogo" style="display:none"></label>${c.logo_path ? ` <button class="ghost" data-a="n:clogodel">Tirar</button>` : ''}<br><small>Aparece no topo do campo, na página pública e na tela inicial.</small></div></div>
    <label for="cc-n">Nome</label><input type="text" id="cc-n" maxlength="60" value="${esc(f.c_name || '')}" data-nd="c_name">
    ${ufCity('c')}${bairroField(cityCode('c'))}
    <label for="cc-a">Endereço</label><input type="text" id="cc-a" maxlength="160" value="${esc(f.c_addr || '')}" data-nd="c_addr">
    <label for="cc-m">Link do Google Maps</label><input type="text" inputmode="url" id="cc-m" maxlength="2000" placeholder="https://maps.app.goo.gl/…" value="${esc(f.c_maps || '')}" data-nd="c_maps">
    <small style="display:block" data-hx="1">📍 ${f.c_lat ? `Ponto do campo no mapa da busca de campos e no "perto de mim": <a href="${esc(mapsHref({lat: f.c_lat, lng: f.c_lng}))}" target="_blank" rel="noopener">conferir</a>.` : 'O campo ainda não tem ponto no mapa da busca de campos.'} O ponto sai sozinho ao salvar: do link completo do Google Maps (copiado da barra do navegador no computador) ou, sem ele, do endereço, bairro e cidade. O link curto (maps.app.goo.gl) funciona no "Como chegar", mas ainda não traz o ponto.${f.c_addr || f.c_bairro ? ' <button class="lnk" data-a="n:cgeoaddr">Atualizar o ponto pelo endereço</button>' : ''}</small>
    <label for="cc-w">WhatsApp do campo</label><input type="text" inputmode="tel" id="cc-w" maxlength="20" value="${esc(f.c_wa || '')}" data-nd="c_wa">
    <label for="cc-ab">Sobre o campo</label><textarea id="cc-ab" maxlength="600" rows="3" data-nd="c_about">${esc(f.c_about || '')}</textarea>
    <label>Estrutura do campo</label><small style="display:block">Iluminação, replay, placar, cobertura e piso ficam em cada quadra (Quadras → Editar).</small><div class="chips">${AMEN.map(a => `<button class="chip ${am.includes(a) ? 'on' : ''}" data-a="n:camen" data-v="${esc(a)}">${esc(a)}</button>`).join('')}</div>
    <label>Horário de funcionamento</label><small style="display:block" data-hx="1">Cada dia com um ou mais períodos (ex.: 09:00 às 12:00 e 14:00 às 00:00); pode passar da meia-noite (18:00 às 02:00). Dia sem período = fechado. Aparece na página pública, e as quadras seguem esse horário, a não ser que tenham horário próprio.</small>
    ${hoursEd('c', f.c_hours || {})}
    <label for="cc-px">Chave PIX do campo</label><input type="text" id="cc-px" maxlength="100" value="${esc(f.c_pix || '')}" data-nd="c_pix">
    <div class="row"><div class="sp"><label for="cc-pn">Favorecido</label><input type="text" id="cc-pn" maxlength="60" value="${esc(f.c_pixn || '')}" data-nd="c_pixn"></div><div class="sp"><label for="cc-dd">Vencimento da mensalidade (dia)</label><input type="text" inputmode="numeric" maxlength="2" id="cc-dd" value="${esc(f.c_due || '')}" data-nd="c_due"></div></div>
    <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:12px"><input type="checkbox" ${f.c_prepay ? 'checked' : ''} data-nd="c_prepay"><span><b>Jogo avulso só com pagamento antecipado</b><br><small>Evita furos: a reserva só fica confirmada depois do pagamento.</small></span></label>
    ${f.c_prepay ? `<div class="row"><div class="sp"><label for="cc-ph">Prazo para pagar</label><select id="cc-ph" data-nd="c_ph">${[1, 2, 6, 12, 24, 48, 72].map(x => `<option value="${x}" ${Number(f.c_ph) === x ? 'selected' : ''}>${x} ${x > 1 ? 'horas' : 'hora'}</option>`).join('')}</select></div>
      <div class="sp"><label for="cc-pp">Cobrar antes</label><select id="cc-pp" data-nd="c_pp">${pp.map(([v, l]) => `<option value="${v}" ${Number(f.c_pp) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
      <small>Ao aceitar um pedido de jogo avulso, a reserva fica "aguardando pagamento" (o horário fica guardado) e a cobrança entra no Financeiro. A mensagem do WhatsApp leva o valor, o PIX e o prazo. Confirmando o pagamento no Financeiro, a reserva fica confirmada; sem pagamento no prazo, ela é cancelada e o horário liberado.</small>` : ''}
    <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:12px"><input type="checkbox" ${f.c_pub ? 'checked' : ''} data-nd="c_pub"><span><b>Página pública ligada</b><br><small>Qualquer pessoa com o link vê os horários livres e pede um horário, sem conta.</small></span></label>
    <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:12px"><input type="checkbox" ${f.c_search ? 'checked' : ''} data-nd="c_search"><span><b>Aparecer na busca de campos do DAZUM</b><br><small>Com a página pública ligada, o campo aparece para quem procura horário em …/?campos.</small></span></label>
    <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:12px"><input type="checkbox" ${f.c_price ? 'checked' : ''} data-nd="c_price"><span><b>Mostrar os preços</b><br><small>Na página do campo e na busca. Desmarcado, o cliente vê só os horários.</small></span></label>
    ${saveBtn('campo', 'Salvar', 'csavecfg')}</div>
  <h2>Fotos</h2><small data-hh="1">Fotos do campo, das quadras e da estrutura (até 12). Aparecem pequenas na página do campo; tocando, abrem grandes. Ao escolher, dá para recortar.</small>
  <div class="fstrip">${V.ft.map((p, i) => `<div class="fcell"><button class="fth" data-a="n:fview" data-i="${i}" aria-label="Ver foto ${i + 1}"><img src="${esc(pub('crests', p.path))}" alt="${esc(p.caption || 'Foto do campo')}"></button>
      <div class="row" style="gap:4px;flex-wrap:nowrap;margin-top:4px"><button data-a="n:fmove" data-id="${p.id}" data-v="-1" aria-label="Para a esquerda" ${i ? '' : 'disabled'}>‹</button><button data-a="n:fcap" data-id="${p.id}" aria-label="Legenda">✎</button><button data-a="n:fmove" data-id="${p.id}" data-v="1" aria-label="Para a direita" ${i < V.ft.length - 1 ? '' : 'disabled'}>›</button><button class="dng ${N.ffcf === p.id ? 'on' : ''}" data-a="n:fdel" data-id="${p.id}" aria-label="Excluir">${N.ffcf === p.id ? '✓' : '✕'}</button></div>
      ${N.fcap === p.id ? `<div class="row" style="flex-wrap:nowrap;margin-top:4px"><input type="text" class="sp" maxlength="80" placeholder="Legenda" value="${esc(f.fcap_v || '')}" data-nd="fcap_v"><button class="okb" data-a="n:fcapok">OK</button></div>` : p.caption ? `<small>${esc(p.caption)}</small>` : ''}</div>`).join('')}
    ${V.ft.length < 12 ? `<label class="fcell fadd">+<span>Adicionar foto</span><input type="file" accept="image/*" data-nf="cfoto" hidden></label>` : ''}</div>
  <h2>Quadras</h2>${V.q.map(q => N.cqe === q.id ? quadraForm(q) : `<div class="card mrow"><span class="sp"><b>${esc(q.name)}</b><span class="bdg">${qTags(q)}</span></span><button data-a="n:cqedit" data-id="${q.id}">Editar</button></div>`).join('')}
  ${N.cqe === 'new' ? quadraForm({}) : `<button style="width:100%" data-a="n:cqedit" data-id="new">+ Adicionar quadra</button>`}
  ${holHtml()}
  <h2>Tablet do campo</h2><small data-hh="1">Um tablet (ou celular) que fica no campo, perto do placar, para os times marcarem os jogos sem usar o próprio celular. Ele entra com um código, sem conta. Aparecem nele os times ligados ao campo que definiram uma senha do tablet nos Ajustes do grupo; cada time abre o ao vivo com a sua senha.</small>
  ${V.dv.map(d => `<div class="card mrow"><span class="sp"><b>${esc(d.name)}</b><br><small>${d.groups} ${d.groups === 1 ? 'time liberado' : 'times liberados'} · desde ${dmy(d.created_at)}</small></span><button class="dng ${N.dvcf === d.user_id ? 'on' : ''}" data-a="n:cdvrm" data-id="${d.user_id}">${N.dvcf === d.user_id ? 'Confirmar' : 'Remover'}</button></div>`).join('')}
  ${V.tp && new Date(V.tp.expires_at) > new Date() ? `<div class="card" style="text-align:center"><b>Código para "${esc(V.tp.name)}"</b><div class="lpcode">${esc(V.tp.code)}</div><small>Vale até ${hm(V.tp.expires_at)} e só uma vez. No tablet: abra o app, toque em "Conectar dispositivo exclusivo do ao vivo" e digite o código.</small><div class="row" style="margin-top:8px"><button class="sp" data-a="n:ctbref">Já usei o código</button></div></div>`
    : `<div class="row" style="flex-wrap:nowrap"><input type="text" class="sp" maxlength="40" placeholder="Nome (ex.: Tablet do Campo 1)" aria-label="Nome do tablet" value="${esc(f.ctb_name || '')}" data-nd="ctb_name"><button class="okb" data-a="n:ctbnew">Gerar código</button></div>`}
  <h2>Equipe do campo</h2>${V.s.map(s => `<div class="card mrow"><span class="sp"><b>${esc(s.name)}</b><br><small>${esc(s.email || '')}</small></span>${V.s.length > 1 ? `<button class="dng ${N.cscf === s.user_id ? 'on' : ''}" data-a="n:csrm" data-id="${s.user_id}">${N.cscf === s.user_id ? 'Confirmar' : 'Tirar'}</button>` : ''}</div>`).join('')}
  <div class="row" style="flex-wrap:nowrap"><input type="text" inputmode="email" autocomplete="email" class="sp" placeholder="E-mail da conta no DAZUM" aria-label="E-mail" value="${esc(f.c_staff || '')}" data-nd="c_staff"><button class="okb" data-a="n:csadd">Adicionar</button></div><small>A pessoa precisa ter entrado no DAZUM uma vez.</small>`;
}
function holHtml() {
  const V = N.cv, y = Number(today().slice(0, 4)), Y = N.choly || y, L = holidays(Y).filter(([d]) => d >= today());
  return `<h2>Feriados</h2><small data-hh="1">Sugestão dos feriados nacionais (e das vésperas de Natal e Ano Novo). Nada fecha sozinho: toque em "Fechar" só nos dias em que o campo não abre. Fechar avisa os times com horário fixo e impede a lista automática deles. Feriados do estado e da cidade: use "Fechar período" na Agenda.</small>
    <div class="chips">${[y, y + 1].map(v => `<button class="chip ${Y === v ? 'on' : ''}" data-a="n:choly" data-v="${v}">${v}</button>`).join('')}</div>
    <div class="card" style="padding:2px 12px">${L.map(([d, n]) => { const fe = V.fe.find(x => !x.quadra_id && x.day_from === d && x.day_to === d), cov = !fe && closedOn(V.fe, '-', d), no = !openDay(V.c, d);
      return `<div class="wrow hol"><span class="sp"><b>${dLbl(d)}</b> · ${esc(n)}${no ? ' <small class="mut">(o campo não abre nesse dia da semana)</small>' : ''}</span>${fe ? bd('Fechado', 'st-late') + `<button class="ib2 ${N.hocf === fe.id ? 'okb2 on' : ''}" data-a="n:cholopen" data-id="${fe.id}">${N.hocf === fe.id ? 'Confirmar' : 'Abrir'}</button>`
        : cov ? bd('Fechado (período)', 'st-late') : no ? '' : `<button class="ib2 dng ${N.hcf === d ? 'on' : ''}" data-a="n:chol" data-v="${d}" data-n="${esc(n)}">${N.hcf === d ? 'Confirmar' : 'Fechar'}</button>`}</div>`; }).join('') || '<p class="mut">Nenhum feriado pela frente neste ano.</p>'}</div>`;
}
function quadraForm(q) {
  const f = N.f, FX = f.q_fx || [], c = N.cv.c;
  return `<div class="card"><label for="qq-n">Nome</label><input type="text" id="qq-n" maxlength="40" value="${esc(f.q_name || '')}" data-nd="q_name">
    <label>Tipo</label><div class="chips">${[['society', 'Society'], ['campo', 'Campo'], ['futsal', 'Futsal']].map(([k, l]) => `<button class="chip ${f.q_kind === k ? 'on' : ''}" data-a="n:cqkind" data-v="${k}">${l}</button>`).join('')}</div>
    <label>Características da quadra</label><div class="chips">${(BFEAT[f.q_kind] || []).map(x => `<button class="chip ${(f.q_feat || []).includes(x) ? 'on' : ''}" data-a="n:cqfeat" data-v="${esc(x)}">${esc(x === 'Coberta' ? 'Quadra coberta' : x)}</button>`).join('')}</div>
    ${f.q_kind === 'futsal' ? `<label for="qq-fl">Piso</label><select id="qq-fl" data-nd="q_floor"><option value="">Não informar</option>${Object.keys(FLOOR).map(k => `<option value="${k}" ${f.q_floor === k ? 'selected' : ''}>${FLOOR[k].replace('Piso de ', '').replace('Piso ', '').replace(/^./, m => m.toUpperCase())}</option>`).join('')}</select>` : ''}
    <div class="row"><div class="sp"><label for="qq-sm">Horários de</label><select id="qq-sm" data-nd="q_sm">${[30, 45, 60, 75, 90, 120].map(m => `<option value="${m}" ${Number(f.q_sm || c.slot_min || 60) === m ? 'selected' : ''}>${m} min</option>`).join('')}</select></div>
      <div class="sp"><label for="qq-ss">Começo dos jogos</label><select id="qq-ss" data-nd="q_ss"><option value="">Na abertura</option>${['00', '15', '30', '45'].map(m => `<option value="00:${m}" ${f.q_ss === '00:' + m ? 'selected' : ''}>No minuto :${m}</option>`).join('')}</select></div></div>
    <small>"No minuto :15" deixa os jogos às 19:15, 20:15… "Na abertura" começa na hora em que abre cada período.</small>
    <label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:10px"><input type="checkbox" ${f.q_own ? 'checked' : ''} data-a="n:qown"><span><b>Horário próprio</b><br><small>Desmarcado, a quadra segue o horário de funcionamento do campo.</small></span></label>
    ${f.q_own ? hoursEd('q', f.q_hours || {}) : ''}
    <div class="row"><div class="sp"><label for="qq-p">Valor do jogo avulso</label><input type="text" inputmode="decimal" id="qq-p" placeholder="Ex.: 200,00" value="${esc(f.q_price || '')}" data-nd="q_price"></div>
      <div class="sp"><label for="qq-pm">Valor mensal</label><input type="text" inputmode="decimal" id="qq-pm" placeholder="Ex.: 700,00" value="${esc(f.q_pm || '')}" data-nd="q_pm"></div></div>
    <label>Horários com outro valor (ex.: horário nobre)</label>
    ${FX.map((x, i) => x._ed ? `<div class="fxbox"><div class="fxg"><label>De<input type="time" value="${esc(x.from_time || '')}" data-nd="q_fx.${i}.from_time"></label><label>Até<input type="time" value="${esc(x.to_time || '')}" data-nd="q_fx.${i}.to_time"></label>
      <label>Avulso<input type="text" inputmode="decimal" placeholder="R$" value="${esc(x.price_avulso || '')}" data-nd="q_fx.${i}.price_avulso"></label><label>Mensal<input type="text" inputmode="decimal" placeholder="R$" value="${esc(x.price_mensal || '')}" data-nd="q_fx.${i}.price_mensal"></label></div>
      <div class="row" style="margin-top:6px"><button class="okb sp" data-a="n:cqfxok" data-v="${i}">OK</button><button class="dng sp" data-a="n:cqfxdel" data-v="${i}">Tirar faixa</button></div></div>`
      : `<div class="fxrow2"><span class="sp"><b>${esc(x.from_time)}h às ${esc(x.to_time)}h</b> · ${x.price_avulso ? 'R$ ' + esc(x.price_avulso) : '–'} / ${x.price_mensal ? 'R$ ' + esc(x.price_mensal) : '–'}</span><button class="ib2" data-a="n:cqfxed" data-v="${i}" aria-label="Editar faixa">✎</button><button class="ib2 dng ${N.fxcf === i ? 'on' : ''}" data-a="n:cqfxdel" data-v="${i}" aria-label="Tirar faixa">${N.fxcf === i ? '✓' : '✕'}</button></div>`).join('')}
    <button data-a="n:cqfxadd">+ Faixa de horário</button><small style="display:block">Avulso / mensal. Vale para os horários que começam dentro da faixa: 18:00 às 20:00 vale para os jogos das 18:00 e das 19:00. Pode passar da meia-noite (ex.: 22:00 às 01:00).</small>
    ${q.id ? `<label style="display:flex;gap:10px;align-items:center;font-weight:400"><input type="checkbox" ${f.q_active ? 'checked' : ''} data-nd="q_active"> Quadra ativa</label>` : ''}
    <div class="row" style="margin-top:10px"><button class="okb sp" data-a="n:cqsave">Salvar</button><button class="sp" data-a="n:cqx">Cancelar</button></div></div>`;
}
function campoSetCfg() {
  const c = N.cv.c;
  Object.assign(N.f, {c_name: c.name, c_uf: c.uf || '', c_city: c.city || '', c_addr: c.address || '', c_maps: c.maps_url || '', c_wa: c.whatsapp || '', c_about: c.about || '',
    c_amen: (c.amenities || []).slice(), c_hours: hrsCopy(HRS(c)), c_pub: c.public_on !== false,
    c_pix: c.pix_key || '', c_pixn: c.pix_name || '', c_due: c.due_day || 10, c_prepay: !!c.prepay, c_ph: c.prepay_hours || 12, c_pp: c.prepay_pct || 100,
    c_bairro: c.bairro || '', c_lat: c.lat != null ? String(c.lat) : '', c_lng: c.lng != null ? String(c.lng) : '', c_search: c.in_search !== false, c_price: c.show_price !== false});
  N.f.c_hours_j = JSON.stringify(N.f.c_hours);
  markSaved('campo');
}
function campoLogo(file) {
  if (!file || !/^image\//.test(file.type)) return toast('Escolha uma imagem');
  const img = new Image(), u = URL.createObjectURL(file), old = N.cv && N.cv.c.logo_path;
  img.onload = () => cropRect(img, 1, null, c => run(async () => {
    toast('Enviando logo…'); const blob = await cropRender(img, 1, c, 512); URL.revokeObjectURL(u);
    const path = 'campos/' + N.cid + '/logo-' + Date.now() + '.jpg';
    const up = await N.sb.storage.from('crests').upload(path, blob, {contentType: 'image/jpeg'}); if (up.error) throw up.error;
    const r = await N.sb.rpc('campo_save', {p_campo: N.cid, p: {logo_path: path}}); if (r.error) { await N.sb.storage.from('crests').remove([path]); throw r.error; }
    if (old) N.sb.storage.from('crests').remove([old]).then(() => {}, () => {});
    await loadCampo(); await loadCamps(); toast('Logo salva');
  }));
  img.onerror = () => toast('Não deu para abrir a imagem');
  img.src = u;
}
const pubOpen = (c, d) => d >= today() && d <= isoAdd(today(), 366) && openDay(c, d, c.quadras) && !(c.closed || []).some(x => !x.q && x.from <= d && x.to >= d);
async function loadPub(m) {
  const P = N.pub; if (!P) return;
  const t = today(), mm = m || P.month || (P.day || t).slice(0, 7), from = mm + '-01' < t ? t : mm + '-01';
  const r = await N.sb.rpc('campo_public', {p_slug: P.slug, p_from: from, p_days: 42});
  P.data = r.error ? null : r.data; P.loaded = true; P.month = mm;
  if (P.data && !P.dayPicked) { let d = P.day && P.day >= from && P.day.slice(0, 7) === mm ? P.day : from; for (let i = 0; i < 40 && !pubOpen(P.data, d); i++) d = isoAdd(d, 1); P.day = d; }
}
function pubView() {
  const P = N.pub, c = P.data, back = P.fromSearch ? `<button class="ghost" data-a="n:pubx">‹ Voltar à busca</button>` : N.uid && !P.link ? `<button class="ghost" data-a="n:pubx">‹ Voltar ao app</button>` : '', lg = `<a href="${esc(BASE)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit" aria-label="Conhecer o DAZUM, o app da pelada">${lockup(20)}</a>`;
  if (!P.loaded) return `<main><p class="mut">Carregando…</p></main>`;
  if (!c) return `<main><div class="hero">${lockup(26)}<p>Campo não encontrado ou página desligada.</p></div>${back}</main>`;
  const d = P.day || today(), m = P.month || d.slice(0, 7);
  let h = `<main><div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0">${lg}${back}</div>
    <div class="pubhd">${c.logo_path ? cLogo(c, 64) : ''}<span class="sp"><h1 style="margin:6px 0 2px">${esc(c.name)}</h1><small>${esc([c.address, c.bairro, c.city].filter(Boolean).join(' · '))}</small></span></div>
    <details class="hrsd"><summary>🕒 Hoje: ${esc(hrsTxt(HRS(c)[dow(today())]))}</summary>${hrsTable(HRS(c))}</details>
    ${(c.fotos || []).length ? `<div class="fstrip pub">${c.fotos.map((p, i) => `<button class="fth" data-a="n:pubfoto" data-i="${i}" aria-label="Ver foto ${i + 1}"><img src="${esc(pub('crests', p.path))}" alt="${esc(p.caption || 'Foto do campo')}" loading="lazy"></button>`).join('')}</div>` : ''}
    ${c.about ? `<p style="margin:8px 0;white-space:pre-line">${esc(c.about)}</p>` : ''}${(c.amenities || []).length ? `<div class="bdg" style="margin:6px 0">${c.amenities.map(a => bd(a)).join('')}</div>` : ''}
    <div class="row" style="margin:8px 0">${c.whatsapp ? `<a class="lbtn sp" href="${esc(waTxt(c.whatsapp, 'Olá! Vi o ' + c.name + ' no DAZUM.'))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${c.maps_url ? `<a class="lbtn sp" href="${esc(c.maps_url)}" target="_blank" rel="noopener">Como chegar</a>` : ''}</div>`;
  if (P.req) return h + pubReqForm(c) + '</main>' + fotoBox();
  if (P.wait) return h + pubWaitForm(c) + '</main>' + fotoBox();
  if (P.done) h += `<div class="note" data-hx="1">✔ ${P.doneW ? 'Você entrou na lista de espera desse horário (' + esc(P.doneW) + '). O campo vai chamar pelo WhatsApp quando abrir uma vaga.' : 'Pedido enviado! O campo vai responder pelo WhatsApp.'} ${c.whatsapp ? `<a href="${esc(waTxt(c.whatsapp, 'Olá! Acabei de ' + (P.doneW ? 'entrar na lista de espera do horário fixo' : 'pedir um horário') + ' pelo DAZUM: ' + P.done))}" target="_blank" rel="noopener">Avisar o campo agora</a>` : ''}</div>`;
  h += `<h2>Horários</h2><div class="note pubhint" data-hx="1">💡 Escolha o dia no calendário e toque em "Solicitar reserva" num horário livre. Horário ocupado? Toque em "Tenho interesse" para entrar na lista de espera: no mensalista, para o horário fixo; no avulso, para o caso de o jogo ser cancelado.</div>`;
  h += calMonth(m, d, 'pubday', dd => pubOpen(c, dd) ? {} : {off: 1, cls: dd >= today() ? 'off' : ''}, 'pubcal', {min: today().slice(0, 7), max: isoAdd(today(), 366).slice(0, 7)});
  h += `<h3 style="margin-top:14px">${WD[dow(d)]}, ${dBR(d)}</h3>`;
  const nowM = d === today() ? t2m(spParts(Date.now()).t || '00:00') : -1;
  const get = (q, dd) => c.busy.filter(b => b.q === q && b.day === dd).map(b => ({s: t2m(b.start), m: b.min, b, dd}));
  const QD = c.quadras.filter(q => dayIv(q, c, d).length);
  if (!QD.length) return h + '<p class="mut">O campo não abre neste dia.</p>' + pubFoot();
  QD.forEach(q => {
    const cl = closedOn(c.closed, q.id, d);
    h += `<h3 class="qh">${esc(q.name)} <small class="mut" style="font-weight:400">· ${esc(qTags(q).join(' · '))}</small></h3><div class="card" style="padding:4px 8px">`;
    if (cl) { h += `<p class="mut" style="margin:8px 0">Fechado neste dia${cl.note ? ' · ' + esc(cl.note) : ''}.</p></div>`; return; }
    const TL = (daySlots(c, q, d, get) || []).filter(x => !(x.free && x.s + x.m <= nowM) && !(x.busy && x.busy.s + x.busy.m <= nowM) && !(x.gap && x.b <= nowM));
    h += (TL.some(x => !x.gap) ? '' : '<p class="mut" style="margin:8px 0">Sem horários neste dia.</p>') + TL.map(x => {
      if (x.gap) return `<div class="slot gapr"><span class="st">${hm2(x.a)}</span><span class="sp stx">Fechado até ${hm2(x.b)}</span></div>`;
      if (x.free) { const pr = qPrice(q, x.s, 'avulso'); return `<button class="slot free" data-a="n:pubreq" data-q="${q.id}" data-d="${slotDay(d, x.s)}" data-s="${hm2(x.s)}" data-m="${x.m}"><span class="st">${hm2(x.s)}</span><span class="sp stx">Livre${pr ? '<br><small>' + brl(pr) + '</small>' : ''}</span><span class="sact">Solicitar reserva</span></button>`; }
      const b = x.busy.b;
      return `<div class="slot busy k-${b.kind}"><span class="st">${hm2(x.busy.s)}</span><span class="sp stx">${b.kind === 'bloqueio' ? 'Fechado' : b.kind === 'fixo' ? 'Ocupado (Mensalista)' : 'Ocupado (Avulso)'}</span>${b.kind !== 'bloqueio' ? `<button class="lbtn" style="min-height:34px;padding:4px 10px;font-size:13px" data-a="n:pubwait" data-q="${q.id}" data-d="${x.busy.dd}" data-s="${b.start}" data-k="${b.kind === 'fixo' ? 'fixo' : 'avulso'}" data-m="${b.min || ''}">Tenho interesse</button>` : ''}</div>`;
    }).join('') + '</div>';
  });
  return h + pubFoot();
}
const pubFoot = () => `<div class="leg" style="margin-top:8px"><span class="free">Livre</span><span class="busy">Ocupado</span><span class="off">Fechado</span></div><p style="text-align:center;margin:20px 0"><small>Horários feitos com o <a href="${esc(BASE)}" target="_blank" rel="noopener"><b>DAZUM</b></a> · o app da pelada</small><br><small><a href="${esc(BASE + '?campos')}" target="_blank" rel="noopener">🔎 Buscar outros campos</a></small></p></main>` + fotoBox();
function pubReqForm(c) {
  const R = N.pub.req, f = N.f, q = c.quadras.find(x => x.id === R.q) || {}, k = f.pr_kind || 'avulso', pr = q.id ? qPrice(q, t2m(R.s), k) : null;
  return `<h2>Solicitar reserva</h2><div class="card"><b>${esc(q.name || '')} · ${dLbl(R.d)} às ${R.s}h</b>
    <div class="chips" style="margin-top:8px"><button class="chip ${k === 'avulso' ? 'on' : ''}" data-a="n:prkind" data-v="avulso">Jogo avulso (só esse dia)</button><button class="chip ${k === 'mensal' ? 'on' : ''}" data-a="n:prkind" data-v="mensal">Quero ser mensalista</button></div>
    ${pr ? `<small>Valor: <b>${brl(pr)}</b>${k === 'mensal' ? ' por mês' : ''} (confirme com o campo)</small>` : ''}${k === 'mensal' ? `<small style="display:block">Horário fixo toda ${WD[dow(R.d)].toLowerCase()} às ${R.s}h, a partir de ${dBR(R.d)}.</small>` : ''}
    <label for="pr-m">Duração</label><select id="pr-m" data-nd="pr_min">${[60, 90, 120, 180].map(m => `<option value="${m}" ${Number(f.pr_min || 60) === m ? 'selected' : ''}>${m / 60 % 1 ? (m / 60).toString().replace('.', ',') : m / 60} h</option>`).join('')}</select>
    <label for="pr-n">Seu nome</label><input type="text" id="pr-n" maxlength="60" autocomplete="name" value="${esc(f.pr_name || '')}" data-nd="pr_name">
    <label for="pr-w">WhatsApp</label><input type="text" inputmode="tel" id="pr-w" maxlength="20" autocomplete="tel" placeholder="(48) 99999-0000" value="${esc(f.pr_wa || '')}" data-nd="pr_wa">
    <label for="pr-o">Observação (opcional)</label><input type="text" id="pr-o" maxlength="300" placeholder="Ex.: jogo da empresa, 14 pessoas" value="${esc(f.pr_note || '')}" data-nd="pr_note">
    <small style="display:block;margin-top:8px">Seu nome e WhatsApp vão só para o campo, para combinar o horário. O pedido não garante a reserva até o campo confirmar.</small>
    <div class="row" style="margin-top:10px"><button class="pri cta sp" data-a="n:pubsend">Enviar pedido</button><button class="sp" data-a="n:pubrx">Voltar</button></div>${N.msg ? `<div class="note">${esc(N.msg)}</div>` : ''}</div>`;
}
function qPrice(q, s, k) {
  const t = hm2(s), fr = f => f.from || (f.from_time || '').slice(0, 5), to = f => f.to || (f.to_time || '').slice(0, 5);
  const F = (q.faixas || q.quadra_faixas || []).filter(f => fr(f) < to(f) ? t >= fr(f) && t < to(f) : t >= fr(f) || t < to(f));
  const f = F.sort((a, b) => fr(b) > fr(a) ? 1 : -1).find(x => (k === 'mensal' ? (x.mensal ?? x.price_mensal) : (x.avulso ?? x.price_avulso)) != null);
  const v = f ? (k === 'mensal' ? (f.mensal ?? f.price_mensal) : (f.avulso ?? f.price_avulso)) : (k === 'mensal' ? q.price_mensal : q.price);
  return v == null ? null : Number(v);
}

/* ---------- campos: telas da equipe ---------- */
function campoView() {
  const V = N.cv;
  if (!V) return head('Carregando…', 'home') + '<main><p class="mut">Carregando o campo…</p></main>';
  const c = V.c, pn = V.p.filter(x => x.status === 'novo').length + (V.esp || []).filter(x => x.status === 'ativo' && !x.seen_at).length, gn = V.g.filter(x => x.status === 'pendente').length, t = N.ctab;
  const TABS = [['ag', 'Agenda', 'pel'], ['ped', 'Pedidos', 'sino'], ['times', 'Times', 'jog'], ['cfin', 'Financeiro', 'fin'], ['ccfg', 'Ajustes', 'cfg']];
  const fn = V.cinf || 0, cnt = {ped: pn, times: gn, cfin: fn}, un = (N.cntf || []).filter(x => !x.read_at).length;
  const body = t === 'ped' ? cPedTab() : t === 'times' ? cTimesTab() : t === 'cfin' ? cFinTab() : t === 'ccfg' ? cCfgTab() : cAgTab();
  return `<header class="tb"><span class="ib" aria-hidden="true"></span>${lockup(21, true)}<button class="ib bell" data-a="n:cntf" aria-label="Avisos do campo${un ? ': ' + un : ''}">${ico('sino', 25)}${un ? `<span class="tcnt2">${un > 99 ? '99+' : un}</span>` : ''}</button></header>
    <main class="gm"><div class="gsub">${cLogo(c, 36)}<span class="sp"><b>${esc(c.name)}</b><br><small>Campo${c.city ? ' · ' + esc(c.city) : ''}</small></span><button class="ghost" data-a="n:home">${ico('trocar', 16)} Trocar</button></div>${body}</main>${fotoBox()}${N.cntfo ? cntfBox() : ''}
    <nav class="bnav n5" aria-label="Seções do campo">${TABS.map(([k, l, i]) => `<button class="${t === k ? 'on' : ''}" data-a="n:ctab" data-v="${k}" ${t === k ? 'aria-current="page"' : ''}>${ico(i, 24, t === k ? 2.1 : 1.7)}<span>${l}</span>${cnt[k] ? `<span class="tcnt2">${cnt[k]}</span>` : ''}</button>`).join('')}</nav>`;
}
function dayChips(d0, sel, act) {
  return `<div class="chips dchips">${Array.from({length: 14}, (_, i) => isoAdd(d0, i)).map(d => `<button class="chip ${d === sel ? 'on' : ''}" data-a="n:${act}" data-v="${d}" style="white-space:nowrap">${i0(d, d0)}</button>`).join('')}</div>`;
}
const i0 = (d, d0) => d === d0 ? 'Hoje' : d === isoAdd(d0, 1) ? 'Amanhã' : dLbl(d);
function resForm() {
  const V = N.cv, e = N.ced, Q = V.q.filter(q => q.active || q.id === e.quadra_id), G = V.g.filter(g => g.status === 'aceito');
  const dur = [30, 60, 90, 120, 150, 180, 240];
  return `<h2>${e.id ? 'Reserva' : 'Nova reserva'}</h2><div class="card">
    ${e.auto ? '<div class="note">Horário criado pela agenda do time no DAZUM. Se o time mudar o dia ou a hora no app, a reserva acompanha.</div>' : ''}
    <label>Tipo</label><div class="chips">${['avulso', 'fixo', 'bloqueio'].map(k => `<button class="chip ${e.kind === k ? 'on' : ''}" data-a="n:ckind" data-v="${k}" ${e.auto ? 'disabled' : ''}>${k === 'avulso' ? 'Avulso (um dia)' : k === 'fixo' ? 'Fixo (toda semana)' : 'Fechar horário'}</button>`).join('')}</div>
    <label for="cr-q">Quadra</label><select id="cr-q" data-nd="ced.quadra_id">${Q.map(q => `<option value="${q.id}" ${q.id === e.quadra_id ? 'selected' : ''}>${esc(q.name)}</option>`).join('')}</select>
    ${e.kind === 'fixo' ? `<label for="cr-w">Dia da semana</label><select id="cr-w" data-nd="ced.weekday" ${e.auto ? 'disabled' : ''}>${WD.map((w, i) => `<option value="${i}" ${Number(e.weekday) === i ? 'selected' : ''}>${w}</option>`).join('')}</select>
      <label for="cr-vf">A partir de</label><input type="date" id="cr-vf" value="${esc(e.valid_from || today())}" data-nd="ced.valid_from">`
      : `<label for="cr-d">Data</label><input type="date" id="cr-d" value="${esc(e.day || today())}" data-nd="ced.day">`}
    <div class="row"><div class="sp"><label for="cr-s">Início</label><input type="time" id="cr-s" step="1800" value="${esc((e.start_time || '').slice(0, 5))}" data-nd="ced.start_time" ${e.auto ? 'disabled' : ''}></div>
      <div class="sp"><label for="cr-m">Duração</label><select id="cr-m" data-nd="ced.minutes">${dur.map(m => `<option value="${m}" ${Number(e.minutes) === m ? 'selected' : ''}>${m >= 60 ? (m / 60).toString().replace('.', ',') + ' h' : m + ' min'}</option>`).join('')}</select></div></div>
    ${e.kind !== 'bloqueio' ? `<label for="cr-g">Time do DAZUM</label><select id="cr-g" data-nd="ced.group_id" ${e.auto ? 'disabled' : ''}><option value="">— nenhum (escrever o nome) —</option>${G.map(g => `<option value="${g.id}" ${g.id === e.group_id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>
      ${!e.group_id ? `<label for="cr-l">Nome do time ou da reserva</label><input type="text" id="cr-l" maxlength="60" value="${esc(e.label || '')}" data-nd="ced.label">` : ''}
      ${e.kind === 'avulso' && !e.group_id ? `<div class="row"><div class="sp"><label for="cr-cn">Contato</label><input type="text" id="cr-cn" maxlength="60" value="${esc(e.contact_name || '')}" data-nd="ced.contact_name"></div>
        <div class="sp"><label for="cr-cp">WhatsApp</label><input type="text" inputmode="tel" id="cr-cp" maxlength="20" value="${esc(e.contact_phone || '')}" data-nd="ced.contact_phone"></div></div>` : ''}
      <label for="cr-p">${e.kind === 'fixo' ? 'Valor por mês (opcional)' : 'Valor do jogo (opcional)'}</label><input type="text" inputmode="decimal" id="cr-p" placeholder="${(() => { const q0 = V.q.find(q => q.id === e.quadra_id); const tp = q0 && e.start_time ? qPrice(Object.assign({}, q0, {faixas: V.qf.filter(x => x.quadra_id === q0.id)}), t2m(e.start_time), e.kind === 'fixo' ? 'mensal' : 'avulso') : null; return tp != null ? 'Tabela: ' + brl(tp) : 'Ex.: 400,00'; })()}" value="${esc(e.price == null ? '' : String(e.price).replace('.', ','))}" data-nd="ced.price"><small>Vazio = valor da tabela da quadra. 0 = sem cobrança. Com valor, a cobrança entra sozinha no Financeiro do campo${e.kind === 'fixo' ? ' todo mês' : ''}.</small>` : ''}
    <label for="cr-o">${e.kind === 'bloqueio' ? 'Motivo (aparece como "Fechado" para o público)' : 'Observação (só a equipe vê)'}</label><input type="text" id="cr-o" maxlength="300" value="${esc(e.note || '')}" data-nd="ced.note">
    <div class="row" style="margin-top:12px"><button class="okb sp" data-a="n:csave">Salvar</button><button class="sp" data-a="n:cedx">Cancelar</button></div>
    ${e.id && e.kind === 'fixo' ? `<label for="cr-vu">Último dia deste horário fixo</label><div class="row" style="flex-wrap:nowrap"><input type="date" id="cr-vu" class="sp" value="${esc(e.valid_until || '')}" data-nd="ced.valid_until"><button data-a="n:cend">Encerrar</button></div><small>O time deixa de ocupar o horário depois dessa data. O histórico fica guardado.</small>` : ''}
    ${e.id && e.status === 'aguardando' ? `<div class="note" style="margin-top:10px;border-left:6px solid #d97706">⏳ <b>Aguardando pagamento</b> até ${holdTxt(e)}. Sem pagamento no prazo, a reserva é cancelada e o horário liberado. Confirmando o pagamento no Financeiro, ela fica confirmada.<div class="row" style="margin-top:8px"><button class="sp" data-a="n:chold" data-v="12">Mais 12 horas</button><button class="okb sp" data-a="n:chold" data-v="0">Confirmar sem esperar</button></div></div>` : ''}
    ${e.id && e.kind === 'avulso' ? `<label for="cr-cx">Motivo do cancelamento (opcional)</label><input type="text" id="cr-cx" maxlength="200" value="${esc(e.cancel_note || '')}" data-nd="ced.cancel_note"><button class="dng ${N.crcf ? 'on' : ''}" style="width:100%;margin-top:8px" data-a="n:ccx">${N.crcf ? 'Confirmar cancelamento' : 'Cancelar reserva'}</button><small>Libera o horário e cancela a cobrança em aberto. Depois, dá para avisar o cliente no WhatsApp.</small>`
      : e.id ? `<button class="dng ${N.crcf ? 'on' : ''}" style="width:100%;margin-top:10px" data-a="n:cdel">${N.crcf ? 'Confirmar exclusão' : 'Excluir reserva'}</button>` : ''}
    ${e.contact_phone && e.id ? `<a class="lbtn" style="display:flex;margin-top:8px" href="${esc(waTxt(e.contact_phone))}" target="_blank" rel="noopener">WhatsApp do contato</a>` : ''}</div>`;
}
// mensagem pronta de confirmação para o cliente
function cTimesTab() {
  const V = N.cv, f = N.f, Q = V.q.filter(q => q.active), fq = N.ctq || '';
  const qn = id => (V.q.find(q => q.id === id) || {}).name || '—';
  const fix = V.r.filter(r => r.kind === 'fixo' && (!r.valid_until || r.valid_until >= today()));
  const Gs = V.g.filter(g => g.status === 'aceito').map(g => { const r = fix.find(x => x.group_id === g.id); return {t: 'app', id: g.id, name: g.name, crest: g.crest_path, wd: r ? r.weekday : g.weekday, tm: r ? r.start_time.slice(0, 5) : g.game_time, q: r ? r.quadra_id : g.quadra, g, r}; });
  const Ms = fix.filter(r => !r.group_id).map(r => ({t: 'man', id: r.id, name: r.label || 'Time', wd: r.weekday, tm: r.start_time.slice(0, 5), q: r.quadra_id, r}));
  const ord = x => (x.wd == null ? 9 : x.wd) * 1440 + (x.tm ? t2m(x.tm) : 0);
  const L = Gs.concat(Ms).filter(x => !fq || x.q === fq).sort((a, b) => ord(a) - ord(b));
  const P = V.g.filter(g => g.status === 'pendente');
  let h = `<details ${dk('cavall')}><summary><b>Avisar todos os times</b></summary><div class="card"><textarea rows="2" maxlength="300" placeholder="Ex.: Amanhã o campo fecha às 22h por causa da chuva." aria-label="Aviso" data-nd="cav_body">${esc(f.cav_body || '')}</textarea>
    <label style="display:flex;gap:10px;align-items:center;font-weight:400;margin-top:8px"><input type="checkbox" ${f.cav_all ? 'checked' : ''} data-nd="cav_all"> Para todos os jogadores (sem marcar, só os administradores)</label>
    <button class="okb" style="width:100%;margin-top:8px" data-a="n:cavsend">Enviar para ${Gs.length} ${Gs.length === 1 ? 'time' : 'times'} do DAZUM</button>
    ${(V.av || []).length ? `<details ${dk('cavh')}><summary><small>Avisos enviados</small></summary>${V.av.map(a => `<small style="display:block;margin-top:6px">${dmy(a.created_at)} · ${esc(a.body)}</small>`).join('')}</details>` : ''}</div></details>`;
  h += `<div class="hhrow" style="margin-top:12px"><h2 style="margin:0">Times do campo</h2><button class="okb" data-a="n:ctnew">+ Time fixo</button></div><small data-hh="1">Os times do DAZUM pedem a ligação nos Ajustes do grupo e você aceita aqui escolhendo a quadra; o horário fixo vem da agenda do time e acompanha as mudanças. Times que não usam o app entram em "+ Time fixo" (nome, quadra, horário e valor), e o financeiro fica pelo lado do campo.</small>`;
  if (P.length) h += '<h3>Pedindo para ligar ao campo</h3>' + P.map(g => `<div class="card"><div class="trow">${crest(g.crest_path, g.name, 1)}<span class="sp"><b>${esc(g.name)}</b><br><small>Agenda: ${g.weekday != null && g.game_time ? WD[g.weekday].slice(0, 3) + ' ' + g.game_time + 'h' : 'sem agenda no app'}</small></span></div>
      <div class="row" style="margin-top:6px;align-items:center"><select aria-label="Quadra" data-nd="cgq_${g.id}" style="width:auto">${Q.map(q => `<option value="${q.id}" ${(f['cgq_' + g.id] || (Q[0] || {}).id) === q.id ? 'selected' : ''}>${esc(q.name)}</option>`).join('')}</select><button class="okb2 sp ${N.cgok2 === g.id ? 'on' : ''}" data-a="n:cgok" data-id="${g.id}">${N.cgok2 === g.id ? 'Confirmar' : 'Aceitar'}</button><button class="dng ${N.cgcf === g.id ? 'on' : ''}" data-a="n:cgno" data-id="${g.id}">${N.cgcf === g.id ? 'Confirmar' : 'Recusar'}</button></div></div>`).join('');
  if (Q.length > 1) h += `<div class="chips">${[['', 'Todas']].concat(Q.map(q => [q.id, q.name])).map(([k, l]) => `<button class="chip ${fq === k ? 'on' : ''}" data-a="n:ctq" data-v="${k}">${esc(l)}</button>`).join('')}</div>`;
  h += L.length ? L.map(x => `<div class="card trowc"><div class="trow">${x.t === 'app' ? crest(x.crest, x.name, 1) : avatar(null, x.name)}<span class="sp"><b>${esc(x.name)}</b>${x.t === 'app' ? (x.g.tablet ? ' ' + bd('Tablet', 'st-live') : '') + (x.g.show ? '' : ' ' + bd('Anônimo')) : ' ' + bd('Fora do app')}<br>
      <small>${x.wd != null && x.tm ? WD[x.wd].slice(0, 3) + ' ' + x.tm + 'h' : 'sem horário'} · ${esc(qn(x.q))}${x.r && x.r.price ? ' · ' + brl(x.r.price) + '/mês' : ''}</small></span>
      <span class="tbtns">${x.r ? `<button data-a="n:cedit2" data-id="${x.r.id}" aria-label="Editar horário">✎</button>` : ''}${x.t === 'app' ? `<button data-a="n:ctav" data-id="${x.id}" aria-label="Avisar o time">📢</button>` : ''}<button class="dng ${N.cgcf === x.id ? 'on' : ''}" data-a="${x.t === 'app' ? 'n:cgno' : 'n:ctdel'}" data-id="${x.id}" aria-label="Excluir">${N.cgcf === x.id ? 'Excluir?' : '✕'}</button></span></div>
      ${N.ctav === x.id ? `<div style="margin-top:8px"><textarea rows="2" maxlength="300" placeholder="Aviso só para ${esc(x.name)}" aria-label="Aviso para o time" data-nd="ctav_body">${esc(f.ctav_body || '')}</textarea><label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" ${f.ctav_all ? 'checked' : ''} data-nd="ctav_all"> Para todos os jogadores</label><div class="row" style="margin-top:6px"><button class="okb sp" data-a="n:ctavsend" data-id="${x.id}">Enviar</button><button class="sp" data-a="n:ctavx">Cancelar</button></div></div>` : ''}</div>`).join('')
    : '<p class="mut">Nenhum time fixo ainda.</p>';
  return h;
}
// avisos do campo (sino do modo campo)
const AMEN = ['Vestiário', 'Bar', 'Estacionamento', 'Churrasqueira'];   // 3.7.0: replay, placar, iluminação e arquibancada passaram para cada quadra
// ---- fotos: recorte, galeria e tela cheia ----
/* ---------- página pública do campo ---------- */
N.pub = null;
/* ---------- grupo: ligação com o campo (Ajustes) ---------- */
function campoCfgHtml() {
  const g = N.g, L = N.campList || [], cur = L.find(c => c.id === g.campo_id), X = N.gcx || {ch: []}, ok = g.campo_status === 'aceito';
  let h = `<h2>Campo do DAZUM</h2><small data-hh="1">Se o campo onde vocês jogam usa o DAZUM, ligue o grupo a ele: o horário de vocês entra sozinho na agenda do campo, pelo dia e hora da agenda do grupo. Se a lista for cancelada ou reaberta, o campo é avisado; se o campo fechar num dia (feriado, recesso), vocês são avisados e a lista automática não abre. Vocês escolhem se o nome do time aparece no quadro do campo ou só "Ocupado".</small><div class="card">`;
  if (!g.campo_id) return h + (L.length ? `<label for="gc-c">Campo</label><div class="row" style="flex-wrap:nowrap"><select id="gc-c" class="sp" data-nd="gc_campo"><option value="">Escolha o campo</option>${L.map(c => `<option value="${c.id}" ${N.f.gc_campo === c.id ? 'selected' : ''}>${esc(c.name)}${c.city ? ' · ' + esc(c.city) : ''}</option>`).join('')}</select><button class="okb" data-a="n:gcreq">Pedir</button></div>` : '<p class="mut">Nenhum campo usa o DAZUM ainda.</p>') + '</div>';
  h += `${cur && cur.logo_path ? cLogo(cur, 28) + ' ' : ''}<b>${esc(cur ? cur.name : 'Campo')}</b> ${bd(ok ? 'Ligado' : 'Aguardando o campo aceitar', ok ? 'st-ok' : 'st-wait')}
    ${ok && g.game_weekday != null && g.game_time ? `<br><small>Horário no campo: ${WD[g.game_weekday]} às ${String(g.game_time).slice(0, 5)}h${X.q ? ' · ' + esc(X.q) : ''} (vem da agenda do grupo)</small>` : ok ? '<br><small>Defina o dia e a hora do jogo na Agenda para o horário entrar no campo.</small>' : ''}
    ${cur ? `<div class="row" style="margin-top:8px"><button class="sp" data-a="n:gcview" data-v="${esc(cur.slug)}">Ver página do campo</button><button class="dng sp ${N.gccf ? 'on' : ''}" data-a="n:gcleave">${N.gccf ? 'Confirmar' : 'Desligar do campo'}</button></div>` : ''}</div>`;
  if (!ok) return h;
  h += `<h3>Tablet do campo</h3><div class="card"><small>Se o campo tiver um tablet para marcar os jogos, defina uma senha de 4 a 6 números. No tablet, o time escolhe o grupo e digita a senha para abrir o ao vivo (não sorteia nem vê notas).</small>
    <div class="row" style="flex-wrap:nowrap;margin-top:8px"><input type="text" inputmode="numeric" maxlength="6" class="sp" placeholder="${X.on ? 'Nova senha' : 'Senha (4 a 6 números)'}" aria-label="Senha do tablet" value="${esc(N.f.gtpin || '')}" data-nd="gtpin"><button class="okb" data-a="n:gtpin">Salvar</button></div>
    ${X.on ? `<small style="display:block;margin-top:6px">✔ Senha definida. </small><button class="dng ${N.gtcf ? 'on' : ''}" style="margin-top:6px" data-a="n:gtdel">${N.gtcf ? 'Confirmar' : 'Apagar a senha (tira o tablet do grupo)'}</button>` : ''}</div>`;
  if (isAdm() || myTreas()) h += finOn() ? '<h3>Pagamentos ao campo</h3><p class="mut"><small>Com o financeiro ativo, as cobranças do campo ficam na aba Financeiro.</small></p>' : gcPayHtml(X, true);
  return h;
}
function gcPayHtml(X, can) {
  let h = '';
  const C = X.ch || [], k = C[0];
  h += `<h3>Pagamentos ao campo</h3>` + (C.length ? (k && k.pix_key ? `<div class="card"><small>PIX do campo${k.pix_name ? ' · ' + esc(k.pix_name) : ''}</small><div class="row" style="flex-wrap:nowrap;align-items:center"><b class="sp" style="word-break:break-all">${esc(k.pix_key)}</b><button data-a="n:gcpix" data-v="${esc(k.pix_key)}">Copiar</button></div></div>` : '') +
    C.map(x => `<div class="card mrow"><span class="sp"><b>${esc(x.label)}</b><br><small>vence ${dBR(x.due_date)}</small></span><span style="text-align:right"><b>${brl(x.status === 'paga' ? (x.paid_amount || x.amount) : x.amount)}</b><br>${bd(x.status === 'paga' ? 'Pago' : x.status === 'informada' ? 'Aguardando o campo' : 'Em aberto', x.status === 'paga' ? 'st-ok' : x.status === 'informada' ? 'st-wait' : '')}</span>${x.status === 'aberta' && can ? `<button class="okb" data-a="n:gcpaid" data-id="${x.id}">Já paguei</button>` : ''}</div>`).join('')
    : '<p class="mut">Nenhuma cobrança do campo.</p>');
  return h;
}
async function loadCampList() { try { const r = await N.sb.from('campos').select('id,name,city,slug,logo_path').order('name'); N.campList = (r && r.data) || []; } catch (e) { N.campList = []; } }

const closeM = c => { const o = t2m(c.open_time), x = t2m(c.close_time); return x <= o ? x + 1440 : x; };
function dayBusy(c, get, q, d) {
  const o = t2m(c.open_time), over = closeM(c) > 1440, lim = closeM(c) - 1440;
  const a = get(q, d).filter(x => !over || x.s >= o || x.s + x.m > o);
  const b = over ? get(q, isoAdd(d, 1)).filter(x => x.s < lim).map(x => Object.assign({}, x, {s: x.s + 1440})) : [];
  return a.concat(b);
}
const hm2 = s => m2t(((s % 1440) + 1440) % 1440);
const slotDay = (d, s) => s >= 1440 ? isoAdd(d, 1) : d;
const closedOn = (F, q, d) => (F || []).find(x => (x.day_from || x.from) <= d && (x.day_to || x.to) >= d && (!(x.quadra_id || x.q) || (x.quadra_id || x.q) === q));
const PELS = p => p.status === 'cancelada' ? bd('Time cancelou', 'st-late') : p.status === 'encerrada' ? bd('Jogaram') : bd('Lista: ' + p.confirmed + ' confirmados', 'st-ok');
function fechForm() {
  const V = N.cv, e = N.cfe;
  return `<h2>Fechar período</h2><div class="card"><small>Para recesso, feriado ou reforma. Os times com horário fixo nesses dias recebem um aviso e a lista automática deles não abre. Se a lista já estiver aberta, o administrador do time é avisado.</small>
    <div class="row"><div class="sp"><label for="fe-a">De</label><input type="date" id="fe-a" value="${esc(e.from)}" data-nd="cfe.from"></div><div class="sp"><label for="fe-b">Até</label><input type="date" id="fe-b" value="${esc(e.to)}" data-nd="cfe.to"></div></div>
    <label for="fe-q">Quadras</label><select id="fe-q" data-nd="cfe.q"><option value="">Todas (campo fechado)</option>${V.q.map(q => `<option value="${q.id}" ${e.q === q.id ? 'selected' : ''}>${esc(q.name)}</option>`).join('')}</select>
    <label for="fe-n">Motivo</label><input type="text" id="fe-n" maxlength="120" placeholder="Ex.: Recesso de fim de ano" value="${esc(e.note || '')}" data-nd="cfe.note">
    <div class="row" style="margin-top:12px"><button class="okb sp" data-a="n:cfesave">Fechar e avisar os times</button><button class="sp" data-a="n:cfex">Cancelar</button></div></div>`;
}
const mesLbl = m => MESES[Number(m.slice(5, 7)) - 1] + ' ' + m.slice(0, 4);
const mesAdd = (m, n) => { const d = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1 + n, 1)); return d.toISOString().slice(0, 7); };
async function loadCobs() {
  const m = N.cmes || today().slice(0, 7), m0 = m + '-01', m1 = mesAdd(m, 1) + '-01';
  try { await N.sb.rpc('campo_fin_sync', {p_campo: N.cid, p_month: m0}); } catch (e) {}
  const r = await N.sb.from('campo_cobrancas').select('*').eq('campo_id', N.cid).gte('due_date', m0).lt('due_date', m1).order('due_date');
  const o = await N.sb.from('campo_cobrancas').select('*').eq('campo_id', N.cid).lt('due_date', m0).in('status', ['aberta', 'informada']).order('due_date');
  N.cv.cob = (r.data || []).filter(x => x.status !== 'cancelada'); N.cv.cobOld = o.data || [];
  const ci = await N.sb.from('campo_cobrancas').select('id').eq('campo_id', N.cid).eq('status', 'informada'); N.cv.cinf = ((ci && ci.data) || []).length;
}
function cFinTab() {
  const V = N.cv, m = N.cmes || today().slice(0, 7), L = V.cob || [], O = V.cobOld || [], t0 = today(), f = N.f;
  const sum = a => a.reduce((s, x) => s + Number(x.status === 'paga' ? (x.paid_amount || x.amount) : x.amount), 0);
  const pag = L.filter(x => x.status === 'paga'), ab = L.filter(x => x.status !== 'paga'), late = ab.filter(x => x.status === 'aberta' && x.due_date < t0);
  const box = (v, l, cls) => `<div class="bqbox"><b class="${cls || ''}">${v}</b><small>${l}</small></div>`;
  const row = x => { const P = N.cpay && N.cpay.id === x.id;
    return `<div class="card"><div class="row" style="align-items:flex-start"><span class="sp"><b>${esc(x.label)}</b><br><small>${x.kind === 'mensal' ? 'Mensalidade · ' : x.kind === 'avulso' ? 'Jogo avulso · ' : ''}vence ${dBR(x.due_date)}${x.note ? ' · ' + esc(x.note) : ''}</small></span>
      <span style="text-align:right"><b>${brl(x.status === 'paga' ? (x.paid_amount || x.amount) : x.amount)}</b><br>${bd(x.status === 'paga' ? 'Pago' : x.status === 'informada' ? 'Informou' : x.due_date < t0 ? 'Atrasado' : 'Em aberto', x.status === 'paga' ? 'st-ok' : x.status === 'informada' ? 'st-wait' : x.due_date < t0 ? 'st-late' : '')}</span></div>
      ${P ? `<div class="row" style="margin-top:8px;flex-wrap:nowrap"><input type="text" inputmode="decimal" class="sp" aria-label="Valor recebido" value="${esc(N.cpay.v)}" data-nd="cpay_v"><button class="okb" data-a="n:cpayok">Confirmar</button><button data-a="n:cpayx">Cancelar</button></div>`
        : `<div class="row" style="margin-top:8px">${x.status === 'informada' ? `<button class="okb sp" data-a="n:cpay" data-id="${x.id}">Confirmar pagamento</button><button class="sp" data-a="n:cpno" data-id="${x.id}">Não recebi</button>`
          : x.status === 'aberta' ? `<button class="sp" data-a="n:cpay" data-id="${x.id}">Marcar como pago</button><button class="dng ${N.cccf === x.id ? 'on' : ''}" data-a="n:ccan" data-id="${x.id}">${N.cccf === x.id ? 'Confirmar' : 'Cancelar'}</button>`
          : `<button class="sp" data-a="n:cpno" data-id="${x.id}">Desfazer pagamento</button>`}</div>`}</div>`; };
  let h = `<div class="hhrow"><h2 style="margin:0">Financeiro</h2><span class="row" style="gap:6px;align-items:center"><button data-a="n:cmes" data-v="-1" aria-label="Mês anterior">‹</button><b>${mesLbl(m)}</b><button data-a="n:cmes" data-v="1" aria-label="Próximo mês">›</button></span></div>
    <div class="bqsum">${box(brl(sum(L)), 'a receber no mês')}${box(brl(sum(pag)), 'recebido', 'pos')}${box(brl(sum(ab)), 'em aberto', ab.length ? 'neg' : '')}${box(late.length, late.length === 1 ? 'atrasado' : 'atrasados', late.length ? 'neg' : '')}</div>
    <small data-hh="1">As mensalidades dos horários fixos com valor e os jogos avulsos com valor entram sozinhos (o valor fica na reserva). O vencimento das mensalidades é o dia escolhido em Ajustes. Os administradores dos times do DAZUM veem a cobrança nos Ajustes do grupo, com o PIX do campo, e tocam em "Já paguei"; você confirma aqui.</small>`;
  const inf = L.concat(O).filter(x => x.status === 'informada');
  if (inf.length) h += '<h3>Para confirmar</h3>' + inf.map(row).join('');
  if (O.filter(x => x.status === 'aberta').length) h += '<h3>Em aberto de meses anteriores</h3>' + O.filter(x => x.status === 'aberta').map(row).join('');
  h += '<h3>Cobranças do mês</h3>' + (L.filter(x => x.status !== 'informada').map(row).join('') || '<p class="mut">Nenhuma cobrança neste mês.</p>');
  const G = V.g.filter(g => g.status === 'aceito');
  h += N.cadd ? `<div class="card"><b>Nova cobrança</b><label for="ca-g">Time</label><select id="ca-g" data-nd="ca_g"><option value="">— outro (escrever) —</option>${G.map(g => `<option value="${g.id}" ${f.ca_g === g.id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>
      <label for="ca-l">Descrição</label><input type="text" id="ca-l" maxlength="80" placeholder="Ex.: Churrasqueira, bolas" value="${esc(f.ca_l || '')}" data-nd="ca_l">
      <div class="row"><div class="sp"><label for="ca-v">Valor</label><input type="text" inputmode="decimal" id="ca-v" value="${esc(f.ca_v || '')}" data-nd="ca_v"></div><div class="sp"><label for="ca-d">Vencimento</label><input type="date" id="ca-d" value="${esc(f.ca_d || today())}" data-nd="ca_d"></div></div>
      <div class="row" style="margin-top:10px"><button class="okb sp" data-a="n:caddok">Lançar</button><button class="sp" data-a="n:caddx">Cancelar</button></div></div>` : `<button style="width:100%" data-a="n:cadd">+ Nova cobrança</button>`;
  return h;
}
function cropRender(img, ar, c, W) {
  const H = Math.round(W / ar), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, sc = Math.max(W / iw, H / ih) * (c.z || 1);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.drawImage(img, W / 2 - iw * sc / 2 + (c.x || 0) * W, H / 2 - ih * sc / 2 + (c.y || 0) * H, iw * sc, ih * sc);
  return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.85));
}
function campoFoto(file) {
  if (!file || !/^image\//.test(file.type)) return toast('Escolha uma imagem');
  const img = new Image(), u = URL.createObjectURL(file);
  img.onload = () => cropRect(img, 4 / 3, null, c => run(async () => {
    toast('Enviando foto…'); const blob = await cropRender(img, 4 / 3, c, 1280); URL.revokeObjectURL(u);
    const path = 'campos/' + N.cid + '/' + Date.now() + '.jpg';
    const up = await N.sb.storage.from('crests').upload(path, blob, {contentType: 'image/jpeg'}); if (up.error) throw up.error;
    const r = await N.sb.rpc('foto_add', {p_campo: N.cid, p_path: path, p_caption: null}); if (r.error) { await N.sb.storage.from('crests').remove([path]); throw r.error; }
    await loadCampo(); toast('Foto adicionada');
  }));
  img.onerror = () => toast('Não deu para abrir a imagem');
  img.src = u;
}
N.fv = null;   // {L: [{path, caption}], i}
function fotoBox() {
  const F = N.fv; if (!F) return '';
  const p = F.L[F.i];
  return `<div class="fvov" role="dialog" aria-modal="true" aria-label="Foto ${F.i + 1} de ${F.L.length}"><button class="fvx" data-a="n:fvx" aria-label="Fechar">✕</button>
    <div class="fvimg"><img src="${esc(pub('crests', p.path))}" alt="${esc(p.caption || 'Foto do campo')}" id="fvimg"></div>
    <div class="fvbar">${F.L.length > 1 ? `<button data-a="n:fvgo" data-v="-1" aria-label="Anterior">‹</button>` : '<span></span>'}<span>${p.caption ? esc(p.caption) + ' · ' : ''}${F.i + 1}/${F.L.length}</span>${F.L.length > 1 ? `<button data-a="n:fvgo" data-v="1" aria-label="Próxima">›</button>` : '<span></span>'}</div></div>`;
}
function fotoZoom() {
  const im = document.getElementById('fvimg'); if (!im || im.dataset.z) return; im.dataset.z = 1;
  const st = {z: 1, x: 0, y: 0}, P = new Map(); let last = null;
  const ap = () => { im.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.z})`; };
  const two = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  im.addEventListener('pointerdown', e => { im.setPointerCapture(e.pointerId); P.set(e.pointerId, {x: e.clientX, y: e.clientY}); last = P.size === 2 ? two() : null; });
  im.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const n = {x: e.clientX, y: e.clientY};
    if (P.size === 1 && st.z > 1) { st.x += n.x - o.x; st.y += n.y - o.y; } P.set(e.pointerId, n);
    if (P.size === 2 && last) { const t = two(); st.z = Math.min(5, Math.max(1, st.z * t / last)); last = t; if (st.z === 1) { st.x = 0; st.y = 0; } } ap(); });
  const up = e => { P.delete(e.pointerId); last = P.size === 2 ? two() : null; }; im.addEventListener('pointerup', up); im.addEventListener('pointercancel', up);
  im.addEventListener('wheel', e => { e.preventDefault(); st.z = Math.min(5, Math.max(1, st.z * (e.deltaY < 0 ? 1.12 : 0.9))); if (st.z === 1) { st.x = 0; st.y = 0; } ap(); }, {passive: false});
  im.addEventListener('dblclick', () => { st.z = st.z > 1 ? 1 : 2.5; st.x = 0; st.y = 0; ap(); });
}
async function loadGcx() {
  const g = N.g; N.gcx = {on: false, ch: [], q: null};
  if (!g || g.campo_status !== 'aceito') return;
  const [t, ch, q] = await Promise.all([N.sb.rpc('group_tablet_on', {p_group: N.gid}), isAdm() || myTreas() ? N.sb.rpc('group_campo_charges', {p_group: N.gid}) : Promise.resolve({data: []}),
    g.campo_quadra ? N.sb.from('quadras').select('name').eq('id', g.campo_quadra).maybeSingle() : Promise.resolve({data: null})]);
  N.gcx = {on: !!(t && t.data), ch: (ch && ch.data) || [], q: q && q.data ? q.data.name : null};
}
/* ---------- tablet do campo (no aparelho) ---------- */
N.tbl = null; N.tbg = null;
async function loadTablet() { try { const r = await N.sb.rpc('my_tablet'); N.tbl = (r && r.data) || null; } catch (e) { N.tbl = null; } }
function tabletHome() {
  const G = N.groups.filter(x => x.status === 'ativo' && x.tablet_campo), sel = G.find(x => x.group_id === N.tbg);
  let h = `<div class="note">📟 <b>Tablet do ${esc(N.tbl.campo)}</b><br><small>Escolha o seu time e digite a senha do tablet (o administrador do time define em Ajustes → Campo do DAZUM). Ao terminar, toque em "Trocar" para travar de novo.</small></div>`;
  if (sel) return h + `<div class="card" style="text-align:center">${crest(sel.groups.crest_path, sel.groups.name)}<h2 style="margin:8px 0">${esc(sel.groups.name)}</h2>
    <input type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="Senha do time" aria-label="Senha do time" value="${esc(N.f.tbpin || '')}" data-nd="tbpin" style="font-size:24px;letter-spacing:.3em;text-align:center">
    <div class="row" style="margin-top:10px"><button class="pri cta sp" data-a="n:tbunlock">Abrir</button><button class="sp" data-a="n:tbx">Voltar</button></div>${N.msg ? `<div class="note">${esc(N.msg)}</div>` : ''}</div>`;
  h += '<h2>Times</h2>' + (G.length ? G.map(x => `<button class="card gbtn" data-a="n:tbopen" data-id="${x.group_id}">${crest(x.groups.crest_path, x.groups.name)}<span class="sp"><b>${esc(x.groups.name)}</b><br><small>${esc(x.groups.field_type || '')}</small></span><span class="mut">›</span></button>`).join('')
    : '<p class="mut">Nenhum time liberou o tablet ainda. O administrador do time liga o grupo ao campo e define a senha do tablet em Ajustes.</p>');
  return h + `<button class="ghost" style="width:100%;margin-top:12px" data-a="n:tbref">Atualizar a lista</button>
    <button class="dng ${N.devcf ? 'on' : ''}" style="width:100%;margin-top:16px" data-a="n:devleave">${N.devcf ? 'Toque de novo para desconectar este tablet' : 'Desconectar este tablet'}</button>`;
}

function confirmWa(x) {
  const V = N.cv, c = V.c, q = V.q.find(y => y.id === x.quadra_id), dur = x.minutes >= 60 ? (x.minutes / 60).toString().replace('.', ',') + ' h' : x.minutes + ' min';
  const qq = q ? Object.assign({}, q, {faixas: V.qf.filter(f => f.quadra_id === q.id)}) : null, pr = qq ? qPrice(qq, t2m(x.start_time), x.kind === 'mensal' ? 'mensal' : 'avulso') : null;
  const L = ['Olá, ' + x.name + '! Sua reserva no *' + c.name + '* está confirmada ✅', '',
    x.kind === 'mensal' ? '📅 Toda ' + WD[dow(x.day)].toLowerCase() + ' às ' + x.start_time.slice(0, 5) + 'h, a partir de ' + dBR(x.day) + ' (' + dur + ')' : '📅 ' + WD[dow(x.day)] + ', ' + dBR(x.day) + ' às ' + x.start_time.slice(0, 5) + 'h (' + dur + ')',
    q ? '🏟️ ' + q.name : null, pr ? '💰 ' + brl(pr) + (x.kind === 'mensal' ? ' por mês' : '') : null,
    c.pix_key ? '💳 PIX: ' + c.pix_key + (c.pix_name ? ' (' + c.pix_name + ')' : '') : null,
    [c.address, c.city].filter(Boolean).length ? '📍 ' + [c.address, c.city].filter(Boolean).join(' · ') : null, c.maps_url ? c.maps_url : null, '', 'Qualquer dúvida, é só chamar por aqui.'];
  return waTxt(x.phone, L.filter(v => v != null).join('\n'));
}
async function loadCntf() { try { const r = await N.sb.from('notifications').select('id,title,body,tag,created_at,read_at').eq('campo_id', N.cid).order('created_at', {ascending: false}).limit(60); N.cntf = (r && r.data) || []; } catch (e) { N.cntf = []; } }
function cntfBox() {
  const L = N.cntf || [];
  return `<div class="ovl" role="dialog" aria-modal="true" aria-label="Avisos do campo"><div class="ovc"><div class="hhrow"><h2 style="margin:0">Avisos do campo</h2><button data-a="n:cntfx" aria-label="Fechar">✕</button></div>
    <div class="row" style="margin:8px 0"><button class="sp" data-a="n:cntfall">Ler todos</button><button class="dng sp ${N.cnfcf ? 'on' : ''}" data-a="n:cntfdel">${N.cnfcf ? 'Confirmar' : 'Excluir os lidos'}</button></div>
    ${L.length ? L.map(x => `<button class="card gbtn" style="text-align:left" data-a="n:cntfgo" data-id="${x.id}">${x.read_at ? '' : '<span style="width:10px;height:10px;border-radius:50%;background:var(--pri);flex:none"></span>'}<span class="sp"><b>${esc(x.title)}</b><br><small>${esc(x.body)}</small><br><small class="mut">${dmy(x.created_at)} ${hm(x.created_at)}</small></span></button>`).join('') : '<p class="mut">Nenhum aviso ainda.</p>'}</div></div>`;
}
function pubWaitForm(c) {
  const W = N.pub.wait, f = N.f, q = c.quadras.find(x => x.id === W.q) || {}, av = W.k === 'avulso', pr = q.id ? qPrice(q, t2m(W.s), av ? 'avulso' : 'mensal') : null;
  return `<h2>Lista de espera</h2><div class="card"><b>${esc(q.name || '')} · ${av ? WD[dow(W.d)] + ', ' + dBR(W.d) : 'toda ' + WD[dow(W.d)].toLowerCase()} às ${W.s}h</b><br><small>${av ? 'Esse horário já está reservado para um jogo avulso. Deixe seu contato: se ele vagar (desistência ou falta de pagamento), o campo chama quem está na fila, pela ordem.' + (pr ? ' Valor do jogo: ' + brl(pr) + '.' : '') : 'Esse horário tem um time fixo. Deixe seu contato: se a vaga abrir, o campo chama quem está na fila, pela ordem.' + (pr ? ' Valor mensal: ' + brl(pr) + '.' : '')}</small>
    <label for="pw-n">Seu nome ou do time</label><input type="text" id="pw-n" maxlength="60" value="${esc(f.pr_name || '')}" data-nd="pr_name">
    <label for="pw-w">WhatsApp</label><input type="text" inputmode="tel" id="pw-w" maxlength="20" placeholder="(48) 99999-0000" value="${esc(f.pr_wa || '')}" data-nd="pr_wa">
    <label for="pw-o">Observação (opcional)</label><input type="text" id="pw-o" maxlength="300" placeholder="Ex.: aceitamos outro horário perto" value="${esc(f.pr_note || '')}" data-nd="pr_note">
    <small style="display:block;margin-top:8px">Seu nome e WhatsApp vão só para o campo.</small>
    <div class="row" style="margin-top:10px"><button class="pri cta sp" data-a="n:pubwsend">Entrar na lista de espera</button><button class="sp" data-a="n:pubwx">Voltar</button></div>${N.msg ? `<div class="note">${esc(N.msg)}</div>` : ''}</div>`;
}
/* ---------- ações do 3.0.0 ---------- */
async function campoAct(a, el) {
  const d = el.dataset, f = N.f, V = N.cv;
  switch (a) {
    case 'owner': N.v = 'dono'; N.own = null; draw(); return run(async () => { await loadFlags(); await loadOwner(); });
    case 'ownfree': return run(async () => { const v = !(N.flags.free_all !== false); const r = await N.sb.rpc('owner_set_flag', {p_key: 'free_all', p_value: v}); if (r.error) throw r.error; N.flags.free_all = v; toast(v ? 'Tudo liberado' : 'Só grupos Pro usam as funções Pro'); });
    case 'ownplan': return run(async () => { const r = await N.sb.rpc('owner_set_plan', {p_group: d.id, p_plan: el.value, p_until: el.value === 'pro' ? (f.own_until || null) : null}); if (r.error) throw r.error; await loadOwner(); toast('Plano salvo'); });
    case 'owndays': N.ownDays = Number(d.v); return run(loadOwner);
    case 'ocreate': { const n = (f.oc_name || '').trim(), s = (f.oc_slug || '').trim().toLowerCase();
      if (n.length < 2) return toast('Escreva o nome do campo'); if (!/^[a-z0-9-]{3,40}$/.test(s)) return toast('Endereço curto: 3 a 40 letras minúsculas, números ou hífen');
      const ocity = cityVal('oc'); if (ocity === undefined) return;
      return run(async () => { const r = await N.sb.rpc('owner_campo_create', {p_name: n, p_slug: s, p_city: ocity, p_whatsapp: f.oc_wa || null}); if (r.error) throw r.error;
        Object.assign(f, {oc_name: '', oc_slug: '', oc_uf: '', oc_city: '', oc_wa: ''}); await loadCamps(); await loadOwner(); toast('Campo cadastrado'); }); }
    case 'copen': N.cid = d.id; N.v = 'campo'; N.ctab = 'ag'; N.cv = null; N.ced = null; N.cday = today(); N.f = {}; N.cntf = []; N.cntfo = false; N.pdDone = null; N.cxDone = null; N.fitDone = null; N.cwfit = null; N.cwNew = null; N.cview = 'dia'; N.cq = ''; draw(); loadCntf().then(() => { if (N.v === 'campo') draw(); });
      return run(async () => { await loadCampo(); campoSetCfg(); });
    case 'ctab': N.ctab = d.v; N.ced = null; N.cqe = null; N.cfe = null; N.cpay = null; N.cadd = false; N.fcap = null; N.cwfit = null;
      return run(async () => { await loadCampo(); if (d.v === 'ccfg') campoSetCfg(); if (d.v === 'cfin') await loadCobs();
        if (d.v === 'ped') { const nw = (N.cv.esp || []).filter(x => x.status === 'ativo' && !x.seen_at); N.cwNew = new Set(nw.map(x => x.id)); if (nw.length) { await N.sb.rpc('campo_seen', {p_campo: N.cid}); const t0 = new Date().toISOString(); nw.forEach(x => { x.seen_at = t0; }); loadCamps(); } }
        if (d.v === 'times') { const a = await N.sb.from('campo_avisos').select('*').eq('campo_id', N.cid).order('created_at', {ascending: false}).limit(10); N.cv.av = a.data || []; } });
    case 'cday': N.cday = d.v; return draw();
    case 'cnew': { const q = d.q || N.cq || ((V.q.find(x => x.active) || {}).id); if (!q) return toast('Cadastre uma quadra em Ajustes'); const q0 = V.q.find(x => x.id === q) || {}, sm = q0.slot_min || V.c.slot_min || 60;
      N.ced = {kind: 'avulso', quadra_id: q, day: d.v || N.cday || today(), weekday: dow(d.v || N.cday || today()), valid_from: d.v || today(), start_time: d.s || ((dayIv(q0, V.c, d.v || N.cday || today())[0] || [String(V.c.open_time).slice(0, 5)])[0]), minutes: Number(d.m) >= sm ? sm : Number(d.m) >= 30 ? Number(d.m) : sm, group_id: '', label: ''}; return draw(); }
    case 'cedit': { const r = V.r.find(x => x.id === d.id); N.ced = Object.assign({}, r, {start_time: r.start_time.slice(0, 5), group_id: r.group_id || '', valid_until: r.valid_until || ''}); return draw(); }
    case 'ckind': N.ced.kind = d.v; if (d.v === 'fixo') N.ced.weekday = dow(N.ced.day || today()); return draw();
    case 'cedx': N.ced = null; return draw();
    case 'csave': { const e = N.ced; if (!e.start_time) return toast('Escolha o horário de início');
      const p = {id: e.id || '', quadra_id: e.quadra_id, kind: e.kind, weekday: Number(e.weekday), day: e.day, start_time: e.start_time, minutes: Number(e.minutes), group_id: e.group_id || '', label: e.label || '', contact_name: e.contact_name || '', contact_phone: e.contact_phone || '', note: e.note || '', valid_from: e.valid_from || today(), valid_until: e.valid_until || '', price: ''};
      if (e.kind === 'fixo' && !p.group_id && !p.label.trim()) return toast('Escolha o time ou escreva um nome');
      if (e.price != null && String(e.price).trim() !== '') { const v = money(e.price); if (!(v >= 0)) return toast('Valor inválido'); p.price = String(v); }
      return run(async () => { const r = await N.sb.rpc('reserva_save', {p_campo: N.cid, p}); if (r.error) throw r.error; N.ced = null; await loadCampo(); toast('Reserva salva'); }); }
    case 'cend': { const e = N.ced; if (!e.valid_until) return toast('Escolha o último dia'); return run(async () => { const r = await N.sb.rpc('reserva_end', {p_id: e.id, p_last: e.valid_until}); if (r.error) throw r.error; N.ced = null; await loadCampo(); toast('Horário fixo encerrado'); }); }
    case 'cdel': if (!N.crcf) { N.crcf = true; return draw(); } return run(async () => { N.crcf = false; const r = await N.sb.rpc('reserva_delete', {p_id: N.ced.id}); if (r.error) throw r.error; N.ced = null; await loadCampo(); toast('Reserva excluída'); });
    case 'pdok': if (N.pdok !== d.id) { N.pdok = d.id; return draw(); } N.pdok = null;
      return run(async () => { const x = V.p.find(y => y.id === d.id); const r = await N.sb.rpc('pedido_answer', {p_id: d.id, p_accept: true}); if (r.error) throw r.error; N.pdDone = x; await loadCampo(); toast(x.kind === 'mensal' ? 'Pedido aceito: horário fixo criado' : 'Pedido aceito e reservado na agenda'); });
    case 'pddonex': N.pdDone = null; setTimeout(draw, 300); return null;
    case 'cwok': return run(async () => { const r = await N.sb.rpc('campo_wait_set', {p_id: d.id, p_status: 'atendido'}); if (r.error) throw r.error; await loadCampo(); toast('Marcado como atendido'); });
    case 'cwrm': if (N.cwcf !== d.id) { N.cwcf = d.id; return draw(); } return run(async () => { N.cwcf = null; const r = await N.sb.rpc('campo_wait_set', {p_id: d.id, p_status: 'removido'}); if (r.error) throw r.error; await loadCampo(); toast('Tirado da lista de espera'); });
    case 'ctq': N.ctq = d.v; return draw();
    case 'ctnew': { const q = (V.q.find(x => x.active) || {}).id; if (!q) return toast('Cadastre uma quadra em Ajustes'); N.ctab = 'ag';
      const q0 = V.q.find(x => x.id === q) || {}; N.ced = {kind: 'fixo', quadra_id: q, weekday: dow(today()), valid_from: today(), day: today(), start_time: (dayIv(q0, V.c, today())[0] || [String(V.c.open_time).slice(0, 5)])[0], minutes: q0.slot_min || V.c.slot_min || 60, group_id: '', label: ''}; return draw(); }
    case 'cedit2': { const r = V.r.find(x => x.id === d.id); N.ctab = 'ag'; N.ced = Object.assign({}, r, {start_time: r.start_time.slice(0, 5), group_id: r.group_id || '', valid_until: r.valid_until || ''}); return draw(); }
    case 'ctdel': if (N.cgcf !== d.id) { N.cgcf = d.id; return draw(); } return run(async () => { N.cgcf = null; const r = await N.sb.rpc('reserva_end', {p_id: d.id, p_last: isoAdd(today(), -1)}); if (r.error) throw r.error; await loadCampo(); toast('Time fixo encerrado (o histórico fica guardado)'); });
    case 'ctav': N.ctav = d.id; f.ctav_body = ''; f.ctav_all = false; return draw();
    case 'ctavx': N.ctav = null; return draw();
    case 'ctavsend': { const b = (f.ctav_body || '').trim(); if (b.length < 2) return toast('Escreva o aviso');
      return run(async () => { const r = await N.sb.rpc('campo_aviso_group', {p_campo: N.cid, p_group: d.id, p_body: b, p_all: !!f.ctav_all}); if (r.error) throw r.error; N.ctav = null; toast('Aviso enviado ao time'); }); }
    case 'cntf': N.cntfo = true; draw(); return loadCntf().then(draw);
    case 'cntfx': N.cntfo = false; return draw();
    case 'cntfall': return run(async () => { const ids = (N.cntf || []).filter(x => !x.read_at).map(x => x.id); if (ids.length) { const r = await N.sb.from('notifications').update({read_at: new Date().toISOString()}).in('id', ids); if (r.error) throw r.error; } await loadCntf(); });
    case 'cntfdel': if (!N.cnfcf) { N.cnfcf = true; return draw(); } return run(async () => { N.cnfcf = false; const ids = (N.cntf || []).filter(x => x.read_at).map(x => x.id); if (ids.length) { const r = await N.sb.from('notifications').delete().in('id', ids); if (r.error) throw r.error; } await loadCntf(); });
    case 'cntfgo': { const x = (N.cntf || []).find(y => y.id === d.id); if (x && !x.read_at) { x.read_at = new Date().toISOString(); N.sb.from('notifications').update({read_at: x.read_at}).eq('id', x.id).then(() => {}, () => {}); }
      const k = ((x && x.tag) || '').split(':')[2] || ''; N.cntfo = false; return act('ctab', {dataset: {v: k === 'pedido' || k === 'espera' ? 'ped' : k === 'cob' ? 'cfin' : k === 'time' ? 'times' : 'ag'}}); }
    case 'pdno': if (N.pdcf2 !== d.id) { N.pdcf2 = d.id; return draw(); } return run(async () => { N.pdcf2 = null; const r = await N.sb.rpc('pedido_answer', {p_id: d.id, p_accept: false}); if (r.error) throw r.error; await loadCampo(); toast('Pedido recusado'); });
    case 'cplink': return shareText('Veja os horários do ' + V.c.name + ' e peça o seu: ' + BASE + '?campo=' + V.c.slug);
    case 'cpcopy': return copyText(BASE + '?campo=' + V.c.slug);
    case 'cpview': case 'gcview': N.pub = {slug: d.v || V.c.slug, day: today()}; draw(); return run(loadPub);
    case 'cgok': if (N.cgok2 !== d.id) { N.cgok2 = d.id; return draw(); } N.cgok2 = null; return run(async () => { const r = await N.sb.rpc('campo_group_answer', {p_campo: N.cid, p_group: d.id, p_accept: true, p_quadra: f['cgq_' + d.id] || ((V.q.find(q => q.active) || {}).id) || null});
      if (!r.error && r.data === 'choque') toast('Time ligado, mas o horário dele está ocupado nessa quadra. Ajuste na agenda.'); if (r.error) throw r.error; await loadCampo(); toast('Time ligado ao campo'); });
    case 'cgno': if (N.cgcf !== d.id) { N.cgcf = d.id; return draw(); } return run(async () => { N.cgcf = null; const r = await N.sb.rpc('campo_group_answer', {p_campo: N.cid, p_group: d.id, p_accept: false}); if (r.error) throw r.error; await loadCampo(); toast('Time desligado'); });
    case 'camen': { const s = new Set(f.c_amen || []); s.has(d.v) ? s.delete(d.v) : s.add(d.v); f.c_amen = AMEN.filter(a => s.has(a)); return draw(); }
    case 'csavecfg': { if (f.c_maps && !/^https:\/\//.test(f.c_maps)) return toast('O link do mapa precisa começar com https://'); if (!Object.values(hrsClean(f.c_hours)).some(L => L.length)) return toast('Coloque o horário de pelo menos um dia'); if (Object.values(f.c_hours || {}).some(L => L.some(x => !x[0] || !x[1] || x[0] === x[1]))) return toast('Confira os horários (início e fim de cada período)');
      const cc = N.cv.c, cityS = f.c_city === (cc.city || '') && f.c_uf === (cc.uf || '') ? (cc.city && cc.uf ? cc.city + ' - ' + cc.uf : cc.city) : cityVal('c'); if (cityS === undefined) return;
      return run(async () => { await campoGeo(f); const r = await N.sb.rpc('campo_save', {p_campo: N.cid, p: {name: f.c_name, city: cityS || '', address: f.c_addr, maps_url: f.c_maps, whatsapp: f.c_wa, about: f.c_about, amenities: f.c_amen || [], hours: hrsClean(f.c_hours), public_on: !!f.c_pub, pix_key: f.c_pix, pix_name: f.c_pixn, due_day: Math.min(28, Math.max(1, Number(f.c_due) || 10)), prepay: !!f.c_prepay, prepay_hours: Number(f.c_ph) || 12, prepay_pct: Number(f.c_pp) || 100, bairro: f.c_bairro || '', lat: f.c_lat || '', lng: f.c_lng || '', in_search: !!f.c_search, show_price: !!f.c_price}}); if (r.error) throw r.error; await loadCampo(); await loadCamps(); campoSetCfg(); toast('✓ Salvo'); }); }
    case 'cqedit': { N.cqe = d.id; const q = V.q.find(x => x.id === d.id) || {}, c2 = v => v != null ? String(v).replace('.', ',') : '';
      Object.assign(f, {q_name: q.name || 'Campo ' + (V.q.length + 1), q_kind: q.kind || 'society', q_feat: (q.features || []).slice(), q_floor: q.floor || '', q_price: c2(q.price), q_pm: c2(q.price_mensal), q_ss: q.slot_start ? '00:' + q.slot_start.slice(3, 5) : '', q_own: !!q.hours, q_hours: q.hours ? hrsCopy(q.hours) : null, q_sm: q.slot_min || V.c.slot_min || 60, q_active: q.active !== false,
        q_fx: V.qf.filter(x => x.quadra_id === q.id).sort((a, b) => a.from_time.localeCompare(b.from_time)).map(x => ({from_time: x.from_time.slice(0, 5), to_time: x.to_time.slice(0, 5), price_avulso: c2(x.price_avulso), price_mensal: c2(x.price_mensal), _ed: false}))}); N.fxcf = null; return draw(); }
    case 'cqfxadd': f.q_fx = (f.q_fx || []).concat([{from_time: '20:00', to_time: '22:00', price_avulso: '', price_mensal: '', _ed: true}]); return draw();
    case 'cqfxdel': { const i = Number(d.v), x = f.q_fx[i]; if (x && !x._ed && N.fxcf !== i) { N.fxcf = i; return draw(); } N.fxcf = null; f.q_fx.splice(i, 1); return draw(); }
    case 'cqfxed': f.q_fx[Number(d.v)]._ed = true; return draw();
    case 'cqfxok': { const x = f.q_fx[Number(d.v)]; if (!x.from_time || !x.to_time || x.from_time === x.to_time) return toast('Confira os horários da faixa'); x._ed = false; return draw(); }
    case 'cqkind': f.q_kind = d.v; f.q_feat = (f.q_feat || []).filter(x => (BFEAT[d.v] || []).includes(x)); if (d.v !== 'futsal') f.q_floor = ''; return draw();
    case 'cqfeat': { const S = new Set(f.q_feat || []); S.has(d.v) ? S.delete(d.v) : S.add(d.v); f.q_feat = (BFEAT[f.q_kind] || []).filter(x => S.has(x)); return draw(); }
    case 'cgeoaddr': return run(async () => { const f = N.f, old = [f.c_lat, f.c_lng]; await campoGeo(f, true); if (!f.c_lat) { f.c_lat = old[0]; f.c_lng = old[1]; return; }
      const r = await N.sb.rpc('campo_save', {p_campo: N.cid, p: {lat: f.c_lat, lng: f.c_lng}}); if (r.error) throw r.error; if (N.cv && N.cv.c) { N.cv.c.lat = Number(f.c_lat); N.cv.c.lng = Number(f.c_lng); } toast('Ponto atualizado pelo endereço. Toque em "conferir" para ver.'); });
    case 'cgeo': if (!navigator.geolocation) return toast('Seu navegador não informa a localização');
      navigator.geolocation.getCurrentPosition(p => { f.c_lat = p.coords.latitude.toFixed(6); f.c_lng = p.coords.longitude.toFixed(6); draw(); updSave(); toast('Localização marcada. Confira no mapa e salve.'); }, () => toast('Não foi possível pegar a localização'), {enableHighAccuracy: true, timeout: 15000});
      return null;
    case 'cmapll': { const x = mapsLL(f.c_maps); if (!x) return toast('O link não traz o ponto'); f.c_lat = x.lat.toFixed(6); f.c_lng = x.lng.toFixed(6); draw(); updSave(); return null; }
    case 'cqx': N.cqe = null; return draw();
    case 'cqsave': { if (!(f.q_name || '').trim()) return toast('Escreva o nome da quadra');
      const mv = v => { if (v == null || String(v).trim() === '') return ''; const x = money(v); return x >= 0 ? String(x) : NaN; };
      const pr = mv(f.q_price), pm = mv(f.q_pm), FX = (f.q_fx || []).map(x => ({from_time: x.from_time, to_time: x.to_time, price_avulso: mv(x.price_avulso), price_mensal: mv(x.price_mensal)}));
      if ([pr, pm].concat(FX.flatMap(x => [x.price_avulso, x.price_mensal])).some(v => Number.isNaN(v))) return toast('Valor inválido');
      if (FX.some(x => !x.from_time || !x.to_time || x.to_time === x.from_time)) return toast('Confira os horários das faixas');
      if (f.q_own && !Object.values(hrsClean(f.q_hours)).some(L => L.length)) return toast('Coloque o horário de pelo menos um dia (ou desmarque "Horário próprio")');
      return run(async () => { const r = await N.sb.rpc('quadra_save', {p_campo: N.cid, p_id: N.cqe === 'new' ? null : N.cqe, p: {name: f.q_name, kind: f.q_kind, price: pr, price_mensal: pm, slot_start: f.q_ss || '', hours: f.q_own ? hrsClean(f.q_hours) : null, slot_min: f.q_sm ? String(f.q_sm) : '', active: N.cqe === 'new' ? true : !!f.q_active, faixas: FX, features: f.q_feat || [], floor: f.q_kind === 'futsal' ? (f.q_floor || '') : ''}}); if (r.error) throw r.error; N.cqe = null; await loadCampo(); toast('Quadra salva'); }); }
    case 'csadd': return run(async () => { const r = await N.sb.rpc('campo_staff_add', {p_campo: N.cid, p_email: f.c_staff || ''}); if (r.error) throw r.error; f.c_staff = ''; await loadCampo(); toast('Adicionado à equipe'); });
    case 'csrm': if (N.cscf !== d.id) { N.cscf = d.id; return draw(); } return run(async () => { N.cscf = null; const r = await N.sb.rpc('campo_staff_remove', {p_campo: N.cid, p_user: d.id}); if (r.error) throw r.error; await loadCampo(); toast('Tirado da equipe'); });
    // página pública
    case 'pubx': { const fs = N.pub && N.pub.fromSearch; N.pub = null; N.msg = ''; if (!fs) history.replaceState(null, '', BASE); return draw(); }
    case 'pubday': { const P = N.pub; P.day = d.v; P.dayPicked = true; P.done = null; const w0 = P.data && P.data.from; if (w0 && (d.v < w0 || d.v > isoAdd(w0, 40))) return run(() => loadPub(d.v.slice(0, 7))); return draw(); }
    case 'pubcal': { const P = N.pub, m = mesAdd(P.month || today().slice(0, 7), Number(d.v)); P.dayPicked = false; P.day = m + '-01' < today() ? today() : m + '-01'; P.done = null; return run(() => loadPub(m)); }
    case 'pubreq': N.pub.req = {q: d.q, d: d.d || N.pub.day || today(), s: d.s}; N.f.pr_kind = N.f.pr_kind || 'avulso'; N.msg = ''; N.f.pr_min = N.f.pr_min || 60; return draw();
    case 'pubrx': N.pub.req = null; N.msg = ''; return draw();
    case 'pubsend': { const R = N.pub.req, nm = (f.pr_name || '').trim(), ph = String(f.pr_wa || '').replace(/\D/g, '');
      if (nm.length < 2) return toast('Escreva o seu nome'); if (ph.length < 10) return toast('WhatsApp com DDD');
      return run(async () => { const r = await N.sb.rpc('campo_request', {p_slug: N.pub.slug, p_quadra: R.q, p_day: R.d, p_start: R.s, p_minutes: Number(f.pr_min || 60), p_name: nm, p_phone: ph, p_note: f.pr_note || null, p_kind: f.pr_kind || 'avulso'});
        if (r.error) throw r.error; if (r.data && r.data.error) { N.msg = r.data.error; return; }
        N.pub.done = (f.pr_kind === 'mensal' ? 'mensalista, a partir de ' : '') + dBR(R.d) + ' às ' + R.s + 'h'; N.pub.doneW = null; N.pub.req = null; N.msg = ''; f.pr_note = ''; }); }
    case 'prkind': f.pr_kind = d.v; return draw();
    case 'pubwait': N.pub.wait = {q: d.q, d: d.d, s: d.s, k: d.k || 'fixo', m: Number(d.m) || null}; N.msg = ''; return draw();
    case 'pubwx': N.pub.wait = null; N.msg = ''; return draw();
    case 'pubwsend': { const W = N.pub.wait, nm = (f.pr_name || '').trim(), ph = String(f.pr_wa || '').replace(/\D/g, '');
      if (nm.length < 2) return toast('Escreva o seu nome'); if (ph.length < 10) return toast('WhatsApp com DDD');
      return run(async () => { const av = W.k === 'avulso', r = await N.sb.rpc('campo_wait_join', {p_slug: N.pub.slug, p_quadra: W.q, p_weekday: dow(W.d), p_start: W.s, p_name: nm, p_phone: ph, p_note: f.pr_note || null, p_day: av ? W.d : null, p_minutes: av ? W.m : null});
        if (r.error) throw r.error; if (r.data && r.data.error) { N.msg = r.data.error; return; }
        N.pub.doneW = (av ? 'jogo avulso de ' + WD[dow(W.d)].toLowerCase() + ', ' + dBR(W.d) : WD[dow(W.d)].toLowerCase()) + ' às ' + W.s + 'h · ' + r.data.pos + 'º da fila'; N.pub.done = N.pub.doneW; N.pub.wait = null; N.msg = ''; f.pr_note = ''; }); }
    // grupo
    case 'gcreq': if (!f.gc_campo) return toast('Escolha o campo');
      return run(async () => { const r = await N.sb.rpc('group_campo_request', {p_group: N.gid, p_campo: f.gc_campo}); if (r.error) throw r.error; await loadGroup(); toast('Pedido enviado ao campo'); });
    case 'gcleave': if (!N.gccf) { N.gccf = true; return draw(); } return run(async () => { N.gccf = false; const r = await N.sb.rpc('group_campo_request', {p_group: N.gid, p_campo: null}); if (r.error) throw r.error; await loadGroup(); toast('Grupo desligado do campo'); });
    // fechar período
    case 'cfenew': N.cfe = {from: N.cday || today(), to: N.cday || today(), q: '', note: ''}; return draw();
    case 'cfex': N.cfe = null; return draw();
    case 'cfesave': { const e = N.cfe; if (!e.from || !e.to || e.to < e.from) return toast('Confira as datas');
      return run(async () => { const r = await N.sb.rpc('fechamento_save', {p_campo: N.cid, p_quadra: e.q || null, p_from: e.from, p_to: e.to, p_note: e.note || null}); if (r.error) throw r.error;
        N.cfe = null; await loadCampo(); toast(r.data ? 'Fechado. ' + r.data + (r.data === 1 ? ' aviso enviado aos times.' : ' avisos enviados aos times.') : 'Período fechado'); }); }
    case 'cfedel': if (N.fdcf2 !== d.id) { N.fdcf2 = d.id; return draw(); } return run(async () => { N.fdcf2 = null; const r = await N.sb.rpc('fechamento_delete', {p_id: d.id}); if (r.error) throw r.error; await loadCampo(); toast('Fechamento retirado'); });
    // financeiro do campo
    case 'cmes': N.cmes = mesAdd(N.cmes || today().slice(0, 7), Number(d.v)); N.cpay = null; return run(loadCobs);
    case 'cpay': { const x = (V.cob || []).concat(V.cobOld || []).find(y => y.id === d.id); N.cpay = {id: d.id, v: String(x.amount).replace('.', ',')}; f.cpay_v = N.cpay.v; return draw(); }
    case 'cpayx': N.cpay = null; return draw();
    case 'cpayok': { const v = money(f.cpay_v != null ? f.cpay_v : N.cpay.v); if (!(v > 0)) return toast('Valor inválido');
      return run(async () => { const r = await N.sb.rpc('cobranca_set', {p_id: N.cpay.id, p_status: 'paga', p_amount: v}); if (r.error) throw r.error; N.cpay = null; await loadCobs(); toast('✔ Pagamento confirmado'); }); }
    case 'cpno': return run(async () => { const r = await N.sb.rpc('cobranca_set', {p_id: d.id, p_status: 'aberta', p_amount: null}); if (r.error) throw r.error; await loadCobs(); toast('Voltou para em aberto'); });
    case 'ccan': if (N.cccf !== d.id) { N.cccf = d.id; return draw(); } return run(async () => { N.cccf = null; const r = await N.sb.rpc('cobranca_set', {p_id: d.id, p_status: 'cancelada', p_amount: null}); if (r.error) throw r.error; await loadCobs(); toast('Cobrança cancelada'); });
    case 'cadd': N.cadd = true; Object.assign(f, {ca_g: '', ca_l: '', ca_v: '', ca_d: today()}); return draw();
    case 'caddx': N.cadd = false; return draw();
    case 'caddok': { const v = money(f.ca_v); if (!(v > 0)) return toast('Valor inválido'); if (!f.ca_g && !(f.ca_l || '').trim()) return toast('Escolha o time ou escreva a descrição');
      return run(async () => { const r = await N.sb.rpc('cobranca_add', {p_campo: N.cid, p_group: f.ca_g || null, p_label: f.ca_l || null, p_amount: v, p_due: f.ca_d || today(), p_note: null}); if (r.error) throw r.error; N.cadd = false; await loadCobs(); toast('Cobrança lançada'); }); }
    // avisos e times
    case 'cavsend': { const b = (f.cav_body || '').trim(); if (b.length < 2) return toast('Escreva o aviso');
      return run(async () => { const r = await N.sb.rpc('campo_aviso_send', {p_campo: N.cid, p_body: b, p_all: !!f.cav_all}); if (r.error) throw r.error; f.cav_body = '';
        const a = await N.sb.from('campo_avisos').select('*').eq('campo_id', N.cid).order('created_at', {ascending: false}).limit(10); N.cv.av = a.data || []; toast('Aviso enviado para ' + r.data + (r.data === 1 ? ' time' : ' times')); }); }
    case 'cgquad': return run(async () => { const r = await N.sb.rpc('campo_group_quadra', {p_campo: N.cid, p_group: d.id, p_quadra: el.value}); if (r.error) throw r.error; await loadCampo(); toast(r.data === 'choque' ? 'Esse horário está ocupado nessa quadra' : 'Quadra do time alterada'); });
    // fotos
    case 'fview': N.fv = {L: V.ft, i: Number(d.i)}; return draw();
    case 'pubfoto': N.fv = {L: N.pub.data.fotos, i: Number(d.i)}; return draw();
    case 'fvx': N.fv = null; return draw();
    case 'fvgo': N.fv.i = (N.fv.i + Number(d.v) + N.fv.L.length) % N.fv.L.length; return draw();
    case 'fmove': return run(async () => { const x = V.ft.find(y => y.id === d.id); const r = await N.sb.rpc('foto_edit', {p_id: d.id, p_caption: x.caption, p_move: Number(d.v)}); if (r.error) throw r.error; await loadCampo(); });
    case 'fcap': N.fcap = d.id; f.fcap_v = (V.ft.find(y => y.id === d.id) || {}).caption || ''; return draw();
    case 'fcapok': return run(async () => { const r = await N.sb.rpc('foto_edit', {p_id: N.fcap, p_caption: f.fcap_v || '', p_move: 0}); if (r.error) throw r.error; N.fcap = null; await loadCampo(); });
    case 'fdel': if (N.ffcf !== d.id) { N.ffcf = d.id; return draw(); } return run(async () => { N.ffcf = null; const r = await N.sb.rpc('foto_del', {p_id: d.id}); if (r.error) throw r.error; if (r.data) await N.sb.storage.from('crests').remove([r.data]); await loadCampo(); toast('Foto excluída'); });
    // tablet do campo (equipe)
    case 'ctbnew': return run(async () => { const r = await N.sb.rpc('campo_tablet_new', {p_campo: N.cid, p_name: f.ctb_name || ''}); if (r.error) throw r.error; f.ctb_name = ''; await loadCampo(); });
    case 'ctbref': return run(loadCampo);
    case 'cdvrm': if (N.dvcf !== d.id) { N.dvcf = d.id; return draw(); } return run(async () => { N.dvcf = null; const r = await N.sb.rpc('campo_device_remove', {p_campo: N.cid, p_user: d.id}); if (r.error) throw r.error; await loadCampo(); toast('Tablet removido'); });
    // grupo: senha do tablet e pagamentos ao campo
    case 'gtpin': { const v = String(f.gtpin || '').trim(); if (!/^[0-9]{4,6}$/.test(v)) return toast('A senha precisa ter de 4 a 6 números');
      return run(async () => { const r = await N.sb.rpc('group_tablet_set', {p_group: N.gid, p_pin: v}); if (r.error) throw r.error; f.gtpin = ''; await loadGcx(); toast('Senha do tablet salva'); }); }
    case 'gtdel': if (!N.gtcf) { N.gtcf = true; return draw(); } return run(async () => { N.gtcf = false; const r = await N.sb.rpc('group_tablet_set', {p_group: N.gid, p_pin: null}); if (r.error) throw r.error; await loadGcx(); toast('Senha apagada. O tablet saiu do grupo.'); });
    case 'gcpix': return copyText(d.v);
    case 'gcpaid': return run(async () => { const r = await N.sb.rpc('cobranca_inform', {p_id: d.id}); if (r.error) throw r.error; await loadGcx(); toast('Pagamento informado ao campo'); });
    // tablet (aparelho)
    case 'tbopen': N.tbg = d.id; N.msg = ''; N.f.tbpin = ''; return draw();
    case 'tbx': N.tbg = null; return draw();
    case 'tbref': return run(async () => { await loadGroups(); await loadTablet(); });
    case 'tbunlock': { const v = String(N.f.tbpin || '').trim(); if (!v) return toast('Digite a senha do time');
      return run(async () => { const r = await N.sb.rpc('tablet_unlock', {p_group: N.tbg, p_pin: v}); if (r.error) throw r.error; if (r.data && r.data.error) { N.msg = r.data.error; return; }
        const g0 = N.tbg; N.tbg = null; N.f.tbpin = ''; setTimeout(() => act('open', {dataset: {id: g0}}), 0); }); }
    // 3.3.0: agenda em calendário, cancelar, pagamento antecipado, espera, logo e feriados
    case 'cview': N.cview = d.v; return draw();
    case 'cq': N.cq = d.v; return draw();
    case 'cnav': { const n = Number(d.v), x = N.cday || today(), vw = N.cview || 'dia';
      N.cday = vw === 'dia' ? isoAdd(x, n) : vw === 'sem' ? isoAdd(x, 7 * n) : vw === 'mes' ? mesAdd(x.slice(0, 7), n) + '-01' : (Number(x.slice(0, 4)) + n) + x.slice(4, 7) + '-01'; return draw(); }
    case 'cmday': N.cday = d.v; N.cview = 'dia'; if (N.cq === undefined) N.cq = ''; return draw();
    case 'cmmes': N.cday = d.v + '-01'; N.cview = 'mes'; return draw();
    case 'chold': return run(async () => { const r = await N.sb.rpc('reserva_hold', {p_id: N.ced.id, p_hours: Number(d.v)}); if (r.error) throw r.error; N.ced = null; await loadCampo(); toast(Number(d.v) ? 'Prazo estendido' : 'Reserva confirmada'); });
    case 'ccx': if (!N.crcf) { N.crcf = true; return draw(); } return run(async () => { N.crcf = false; const e = N.ced; const r = await N.sb.rpc('reserva_cancel', {p_id: e.id, p_note: e.cancel_note || null}); if (r.error) throw r.error;
      N.cxDone = Object.assign({}, r.data, {note: e.cancel_note || ''}); N.ced = null; N.pdDone = null; await loadCampo(); toast('Reserva cancelada'); });
    case 'cxdonex': N.cxDone = null; setTimeout(draw, 300); return null;
    case 'pdcx': if (N.pdxcf !== d.id) { N.pdxcf = d.id; return draw(); } return run(async () => { N.pdxcf = null; const x = V.p.find(y => y.id === d.id); const r = await N.sb.rpc('reserva_cancel', {p_id: x.reserva_id, p_note: null}); if (r.error) throw r.error;
      N.cxDone = Object.assign({}, r.data, {note: ''}); N.pdDone = null; await loadCampo(); toast('Reserva cancelada'); });
    case 'pddel': if (N.pddcf !== d.id) { N.pddcf = d.id; return draw(); } return run(async () => { N.pddcf = null; const r = await N.sb.rpc('pedido_delete', {p_id: d.id}); if (r.error) throw r.error; await loadCampo(); toast('Pedido excluído'); });
    case 'cwfit': { const e = V.esp.find(x => x.id === d.id), q = V.q.find(x => x.id === e.quadra_id && x.active) || V.q.find(x => x.active); if (!q) return toast('Cadastre uma quadra em Ajustes');
      N.cwfit = {id: e.id, quadra_id: q.id, weekday: e.weekday, start_time: e.start_time.slice(0, 5), minutes: q.slot_min || V.c.slot_min || 60, valid_from: today(), price: ''}; return draw(); }
    case 'cwfitx': N.cwfit = null; return draw();
    case 'cwfset': N.cwfit.start_time = d.v; return draw();
    case 'cwfitok': { const F = N.cwfit, e = V.esp.find(x => x.id === F.id); if (!F.start_time) return toast('Escolha o horário'); let pr = '';
      if (F.price != null && String(F.price).trim() !== '') { const v = money(F.price); if (!(v >= 0)) return toast('Valor inválido'); pr = String(v); }
      return run(async () => { const r = await N.sb.rpc('campo_wait_fit', {p_id: F.id, p: {quadra_id: F.quadra_id, weekday: Number(F.weekday), start_time: F.start_time, minutes: Number(F.minutes), valid_from: F.valid_from || today(), price: pr}}); if (r.error) throw r.error;
        N.cwfit = null; await loadCampo(); const rr = V.r.find(x => x.id === r.data) || (N.cv.r.find(x => x.id === r.data)) || {};
        N.fitDone = {name: e.name, phone: e.phone, weekday: Number(F.weekday), start: F.start_time, valid_from: F.valid_from || today(), quadra_id: F.quadra_id, price: rr.price}; toast('Horário fixo criado'); }); }
    case 'fitdonex': N.fitDone = null; setTimeout(draw, 300); return null;
    case 'cwfitd': if (N.cwfdcf !== d.id) { N.cwfdcf = d.id; return draw(); } return run(async () => { N.cwfdcf = null; const e = V.esp.find(x => x.id === d.id);
      const r = await N.sb.rpc('campo_wait_fit_day', {p_id: d.id}); if (r.error) throw r.error; await loadCampo(); const rr = (N.cv.r || []).find(x => x.id === r.data) || {};
      N.fitDone = {name: e.name, phone: e.phone, day: e.day, start: e.start_time.slice(0, 5), quadra_id: e.quadra_id, price: rr.price}; toast('Horário reservado'); });
    case 'cwmv': return run(async () => { const r = await N.sb.rpc('campo_wait_move', {p_id: d.id, p_dir: Number(d.v)}); if (r.error) throw r.error; await loadCampo(); });
    case 'cwdel': if (N.cwdcf !== d.id) { N.cwdcf = d.id; return draw(); } return run(async () => { N.cwdcf = null; const r = await N.sb.rpc('campo_wait_delete', {p_id: d.id}); if (r.error) throw r.error; await loadCampo(); toast('Excluído'); });
    case 'ceq': N.ceq = d.v; return draw();
    case 'cdays': { const i = Number(d.v), S = new Set(f.c_days || []); S.has(i) ? S.delete(i) : S.add(i); f.c_days = [...S].sort(); updSave(); return draw(); }
    case 'clogodel': return run(async () => { const old = V.c.logo_path; const r = await N.sb.rpc('campo_save', {p_campo: N.cid, p: {logo_path: ''}}); if (r.error) throw r.error; if (old) await N.sb.storage.from('crests').remove([old]); await loadCampo(); await loadCamps(); toast('Logo retirada'); });
    case 'choly': N.choly = Number(d.v); return draw();
    case 'hradd': case 'hrdel': case 'hrcopy': { const H = d.v === 'c' ? f.c_hours : f.q_hours; if (!H) return null; const i = Number(d.d);
      if (a === 'hradd') { const L = H[i] = H[i] || []; const last = L[L.length - 1]; L.push(last ? [last[1], last[1] < '23:00' ? '23:00' : '00:00'] : ['18:00', '23:00']); }
      else if (a === 'hrdel') H[i].splice(Number(d.j), 1);
      else (d.d === 'uteis' ? [2, 3, 4, 5] : [0, 2, 3, 4, 5, 6]).forEach(x => { H[x] = (H[1] || []).map(y => y.slice()); });
      if (d.v === 'c') { f.c_hours_j = JSON.stringify(f.c_hours); updSave(); } return draw(); }
    case 'qown': f.q_own = !f.q_own; if (f.q_own && !f.q_hours) f.q_hours = hrsCopy(HRS(V.c)); return draw();
    case 'chol': if (N.hcf !== d.v) { N.hcf = d.v; return draw(); } return run(async () => { N.hcf = null; const r = await N.sb.rpc('fechamento_save', {p_campo: N.cid, p_quadra: null, p_from: d.v, p_to: d.v, p_note: d.n || 'Feriado'}); if (r.error) throw r.error; await loadCampo(); toast('Fechado em ' + dBR(d.v) + (r.data ? '. ' + r.data + (r.data === 1 ? ' aviso enviado.' : ' avisos enviados.') : '')); });
    case 'cholopen': if (N.hocf !== d.id) { N.hocf = d.id; return draw(); } return run(async () => { N.hocf = null; const r = await N.sb.rpc('fechamento_delete', {p_id: d.id}); if (r.error) throw r.error; await loadCampo(); toast('Dia aberto de novo'); });
    case 'gcshow': return run(async () => { const v = !N.g.campo_show; const r = await N.sb.from('groups').update({campo_show: v}).eq('id', N.gid); if (r.error) throw r.error; N.g.campo_show = v; toast(v ? 'O nome do time aparece no quadro do campo' : 'O quadro do campo mostra só "Ocupado"'); });
  }
  return null;
}
const CAMPO_ACTS = new Set(['cqfeat', 'cgeoaddr', 'cgeo', 'cmapll', 'cwfitd', 'owner', 'ownfree', 'ownplan', 'owndays', 'ocreate', 'copen', 'ctab', 'cday', 'cnew', 'cedit', 'ckind', 'cedx', 'csave', 'cend', 'cdel', 'pdok', 'pdno', 'cplink', 'cpcopy', 'cpview', 'gcview',
  'cgok', 'cgno', 'camen', 'csavecfg', 'cqedit', 'cqkind', 'cqx', 'cqsave', 'csadd', 'csrm', 'pubx', 'pubday', 'pubreq', 'pubrx', 'pubsend', 'gcreq', 'gcleave', 'gcshow',
  'cfenew', 'cfex', 'cfesave', 'cfedel', 'cmes', 'cpay', 'cpayx', 'cpayok', 'cpno', 'ccan', 'cadd', 'caddx', 'caddok', 'cavsend', 'cgquad', 'fview', 'pubfoto', 'fvx', 'fvgo', 'fmove', 'fcap', 'fcapok', 'fdel',
  'ctbnew', 'ctbref', 'cdvrm', 'gtpin', 'gtdel', 'gcpix', 'gcpaid', 'tbopen', 'tbx', 'tbunlock', 'tbref',
  'pddonex', 'cwok', 'cwrm', 'ctq', 'ctnew', 'cedit2', 'ctdel', 'ctav', 'ctavx', 'ctavsend', 'cntf', 'cntfx', 'cntfall', 'cntfdel', 'cntfgo', 'cqfxadd', 'cqfxdel', 'prkind', 'pubwait', 'pubwx', 'pubwsend',
  'cview', 'cq', 'cnav', 'cmday', 'cmmes', 'chold', 'ccx', 'cxdonex', 'pdcx', 'pddel', 'cwfit', 'cwfitx', 'cwfset', 'cwfitok', 'fitdonex', 'cwmv', 'cwdel', 'ceq', 'cdays', 'clogodel', 'choly', 'chol', 'cholopen', 'cqfxed', 'cqfxok', 'pubcal', 'hradd', 'hrdel', 'hrcopy', 'qown']);

/* ---------------- 4.0.0: times completos (escalação, ao vivo contra o adversário, rankings) ---------------- */
const T_US = '#ff5a1f', T_OPP = '#6b7280';
const tShort = () => (N.g && (N.g.short || N.g.name)) || '';
const isOpp = L => !!(L && (L.opp || (L.info && L.info.opp)));
const luOf = p => (p && p.lineup && p.lineup.spots) || {};
const luConf = () => N.pres.filter(inGame).map(r => r.member_id);
function timeMatchHtml(p) {
  if (!p || p.status !== 'ativa') return '';
  const j = jogoOf(p);
  const played = N.parts.filter(x => x.pelada_id === p.id && x.status === 'encerrada');
  return (canLive() ? `<h2>Ao vivo</h2><button class="pri big" style="width:100%;margin:4px 0" data-a="n:tlstart">▶ Iniciar ao vivo: ${esc(tShort())} x ${esc(j ? j.opp_name : 'Adversário')}</button>
    <small data-hx="1">Entram no ao vivo todos os confirmados. Com escalação, quem está no campinho começa em campo e os outros ficam no banco; as trocas são feitas à mão, quando acontecerem (o app não sugere trocas).</small>` : '') + lineupHtml(p)
    + (isAdm() && played.length ? `<button class="sec ${N.pecf ? 'pri' : ''}" style="width:100%;margin-top:18px" data-a="n:pend">${N.pecf ? 'Toque de novo para encerrar o jogo' : '🏁 Encerrar jogo'}</button><small>Encerre depois de registrar todos os lances da partida.</small>` : '');
}
function lineupHtml(p) {
  const adm = isAdm(), conf = luConf();
  if (adm && (!N.lu || N.lu.pid !== p.id)) N.lu = {pid: p.id, spots: JSON.parse(JSON.stringify(luOf(p))), sel: null, dirty: false};
  const D = adm ? N.lu.spots : luOf(p), on = Object.keys(D).filter(id => conf.includes(id)), sel = adm && N.lu.sel;
  if (!adm && !on.length) return '';
  const fp = (id, sm) => `<div class="fp${sm ? ' sm' : ''}${sel === id ? ' sel' : ''}" ${adm ? `data-lp="${id}"` : ''} style="--tc:${T_US}"><span class="fpi"><img draggable="false" src="${esc(photoOf(id) || SIL)}" alt="" onerror="this.src='${SIL}'"><b class="fpos">${esc(posOf(id) || defPos())}</b></span><span class="fpn">${esc(nameOf(id))}</span></div>`;
  const out = conf.filter(id => !D[id]).sort((a, b) => (posOf(a) === 'GK' ? -1 : 0) - (posOf(b) === 'GK' ? -1 : 0) || nameOf(a).localeCompare(nameOf(b), 'pt-BR'));
  let h = `<h2>Escalação${adm ? ' <small style="font-weight:400">(opcional)</small>' : ''}</h2>`;
  if (adm) h += `<small data-hx="1">Arraste os confirmados para o campinho (ou toque no jogador e depois no lugar). Quem fica fora é reserva. Para tirar do campinho, arraste de volta para a lista ou toque nele e depois na lista.</small>`;
  h += `<div class="field lufield tf-${turf()}" data-luf="1">${fieldSvg(150, isQuadra())}${on.map(id => `<div class="fs" style="left:${D[id][0]}%;top:${D[id][1]}%">${fp(id)}</div>`).join('')}</div>`;
  if (adm) h += `<div class="lulist" data-lul="1"><small>Confirmados fora do campinho${out.length ? ' (' + out.length + ')' : ''}</small><div class="lurow">${out.length ? out.map(id => fp(id, 1)).join('') : '<small class="mut">Todos os confirmados estão no campinho.</small>'}</div></div>
    <div class="row" style="margin-top:8px"><button class="sp" data-a="n:luclr" ${on.length ? '' : 'disabled'}>Limpar campinho</button><button class="sp ${N.lu.dirty ? 'pri' : ''}" data-a="n:lusave" ${N.lu.dirty ? '' : 'disabled'}>${N.lu.dirty ? 'Salvar escalação' : 'Escalação salva'}</button></div>`;
  else if (out.length) h += `<p><small><b>Reservas:</b> ${out.map(id => esc(nameOf(id))).join(', ')}</small></p>`;
  return h;
}
// arrastar (ou tocar e tocar) os jogadores da escalação
(function luDrag() {
  let D = null;
  const place = (id, x, y) => { const f = document.querySelector('[data-luf]'); if (!f || !N.lu) return; const r = f.getBoundingClientRect();
    const px = Math.min(92, Math.max(8, (x - r.left) / r.width * 100)), py = Math.min(94, Math.max(6, (y - r.top) / r.height * 100));
    N.lu.spots[id] = [Math.round(px * 10) / 10, Math.round(py * 10) / 10]; N.lu.dirty = true; N.lu.sel = null; draw(); };
  const drop = id => { if (N.lu && N.lu.spots[id]) { delete N.lu.spots[id]; N.lu.dirty = true; } if (N.lu) N.lu.sel = null; draw(); };
  document.addEventListener('pointerdown', e => { const t = e.target.closest && e.target.closest('[data-lp]'); D = t && N.lu ? {id: t.dataset.lp, x: e.clientX, y: e.clientY, el: t, mv: false} : null; if (D) e.preventDefault(); });
  document.addEventListener('pointermove', e => {
    if (!D) return;
    if (!D.mv && Math.hypot(e.clientX - D.x, e.clientY - D.y) > 8) { D.mv = true; D.gh = D.el.cloneNode(true); D.gh.classList.add('lughost'); document.body.appendChild(D.gh); }
    if (D.mv) { D.gh.style.left = e.clientX + 'px'; D.gh.style.top = e.clientY + 'px'; }
  });
  document.addEventListener('pointercancel', () => { if (D && D.gh) D.gh.remove(); D = null; });
  document.addEventListener('pointerup', e => {
    const d = D; D = null; if (d && d.gh) d.gh.remove();
    if (!N.lu || N.v !== 'grupo') return;
    const under = d && d.mv ? document.elementFromPoint(e.clientX, e.clientY) : e.target, fld = under && under.closest && under.closest('[data-luf]'), lst = under && under.closest && under.closest('[data-lul]');
    if (d && d.mv) { if (fld) place(d.id, e.clientX, e.clientY); else drop(d.id); return; }
    if (d) { N.lu.sel = N.lu.sel === d.id ? null : d.id; return draw(); }
    if (N.lu.sel && fld) return place(N.lu.sel, e.clientX, e.clientY);
    if (N.lu.sel && lst) return drop(N.lu.sel);
  });
})();
/* 4.1.0: cronômetro por tempos no ao vivo do time (pausar, continuar, encerrar o tempo, iniciar o próximo, reiniciar) */
const tNow = L => Date.now() + ((L && L.shift) || 0);
const tPer = L => (L && L.info && L.info.per) || null;
const tSegMs = (S, now) => S.reduce((t, x) => t + ((x[1] || now) - x[0]), 0);
const tMs = L => { const P = tPer(L); return P && P.length ? tSegMs(P[P.length - 1], L.endAt ? L.endAt + (L.shift || 0) : tNow(L)) : 0; };
const tRun = L => { const P = tPer(L); if (!P || !P.length) return false; const S = P[P.length - 1]; return !!S.length && !S[S.length - 1][1]; };
function tempoOf(at, per) {
  const t = new Date(at).getTime();
  for (let i = per.length - 1; i >= 0; i--) { const S = per[i]; if (!S.length || t < S[0][0]) continue; let ms = 0;
    for (const x of S) { if (t < x[0]) break; ms += Math.min(t, x[1] || t) - x[0]; } return {n: i + 1, min: Math.floor(ms / 60000) + 1}; }
  return null;
}
function tCtl(L) {
  const P = tPer(L); if (!P || L.endAt) return ''; const n = P.length, run = tRun(L), brk = L.info.tBrk;
  if (brk) return `<div class="fz-2"><button class="pri" data-a="n:ltnew">▶ Iniciar ${n + 1}º tempo</button><button class="${L.tcf === 'rs' ? 'dng on' : ''}" data-a="n:ltrs">${L.tcf === 'rs' ? 'Confirmar: voltar ao ' + n + 'º tempo' : 'Voltar ao ' + n + 'º tempo'}</button></div>`;
  return `<div class="fz-2"><button data-a="n:ltp">${run ? '⏸ Pausar' : '▶ Continuar'}</button><button class="sec ${L.tcf === 'end' ? 'pri' : ''}" data-a="n:ltend">${L.tcf === 'end' ? 'Confirmar fim do ' + n + 'º tempo' : 'Encerrar ' + n + 'º tempo'}</button></div>
    <button class="lnk ${L.tcf === 'zero' ? 'neg' : ''}" style="width:100%" data-a="n:ltzero">${L.tcf === 'zero' ? 'Toque de novo para zerar o cronômetro deste tempo' : 'Zerar o cronômetro deste tempo'}</button>`;
}
function startTimeLive(p) {
  if (N.live && N.live.status !== 'fim') { toast('Já existe uma partida em andamento neste aparelho'); return goLive(); }
  const j = jogoOf(p), conf = luConf(), S = luOf(p);
  if (!conf.length) return toast('Ninguém confirmado na lista do jogo');
  const info = {nm: {}, ps: {}, ord: {}, opp: true}; conf.forEach(id => { info.nm[id] = nameOf(id); info.ps[id] = posOf(id); });
  const st = conf.filter(id => S[id]); if (st.length) { info.on = st; info.subs = []; }
  N.live = {linha: null, nl: st.length || 6, id: uuid4(), gid: N.gid, gname: N.g.name, pid: p.id, a: conf, b: [], na: tShort().slice(0, 40), nb: (j ? j.opp_name : 'Adversário').slice(0, 40), ca: T_US, cb: T_OPP, opp: true,
    mode: N.g.record_mode || 'completo', counts: true, alarm: N.g.alarm_seconds ? N.g.alarm_seconds / 60 : (N.g.alarm_minutes || null), start: null, ev: [], step: null, cf: false, lastAlarm: 0, info, shift: shiftOf(p)};
  saveLive(); pushQ({t: 'm', row: liveRow()}); goLive();
}
// em campo e banco (só com escalação): troca manual, sem sugestão; as trocas ficam guardadas com o horário (info.subs)
function oppBench(L) {
  const on = L.info.on; if (!on) return '';
  const nm = id => L.info.nm[id] || nameOf(id), act = L.start && !L.endAt, bench = L.a.filter(id => !on.includes(id)), T = N.tsw;
  const ch = (id, a, sel) => `<button class="chip ${sel ? 'on' : ''}" ${a ? `data-a="n:${a}" data-id="${id}"` : 'disabled'}>${esc(nm(id))}</button>`;
  let h = `<h3>Em campo e banco</h3><div class="card"><small>Em campo (${on.length})</small><div class="chips" style="margin:4px 0 8px">${on.map(id => ch(id)).join('')}</div>
    <small>Banco (${bench.length})</small><div class="chips" style="margin-top:4px">${bench.length ? bench.map(id => ch(id)).join('') : '<small class="mut">Ninguém no banco</small>'}</div>
    ${act && bench.length ? `<button style="width:100%;margin-top:10px" data-a="n:tsw">🔁 Fazer troca</button>` : ''}</div>`;
  if (T && act) h += `<div class="ov" style="z-index:35"><div class="box" style="max-width:420px"><h2 style="margin-top:0">🔁 Troca</h2>
    <p style="margin:6px 0"><b>Quem saiu?</b></p><div class="chips">${on.map(id => ch(id, 'tswo', T.out === id)).join('')}</div>
    <p style="margin:12px 0 6px"><b>Quem entrou?</b></p><div class="chips">${bench.map(id => ch(id, 'tswi', T.inn === id)).join('')}</div>
    <div class="row" style="margin-top:14px"><button class="sp" data-a="n:tswx">Cancelar</button><button class="sp pri" data-a="n:tswok" ${T.out && T.inn ? '' : 'disabled'}>Confirmar</button></div></div></div>`;
  return h;
}
// botões do ao vivo contra o adversário (nosso lado: gol, gol contra e cartões; adversário: gol, gol contra e vermelho)
function oppButtons(L, on) {
  const dis = on ? '' : 'disabled';
  return `<div class="g2"><button class="big goal" data-a="n:lstep" data-k="gol" ${dis}>⚽ GOL</button><button class="big" data-a="n:lstep" data-k="gc" ${dis}>↩️ Gol contra</button></div>
    <div class="g2" style="margin-top:8px"><button class="big cdy" data-a="n:lstep" data-k="am" ${dis}>🟨 Cartão amarelo</button><button class="big cdr" data-a="n:lstep" data-k="vm" ${dis}>🟥 Cartão vermelho</button></div>
    <h3 style="margin-bottom:6px">${esc(L.nb)}</h3><div class="g3"><button class="oppb" data-a="n:lopp" data-k="gol" ${dis}>⚽ Gol</button><button class="oppb" data-a="n:lopp" data-k="gc" ${dis}>↩️ Gol contra <small>(nosso gol)</small></button><button class="oppb cdr" data-a="n:lopp" data-k="vm" ${dis}>🟥 Vermelho</button></div>`;
}

/* rankings do time: estatísticas do time e individuais */
function estTime(done) {
  const C = done.filter(p => p.counts), yk = p => spDay(p.started_at || p.created_at).slice(0, 4), yrs = [...new Set(C.map(yk))].sort().reverse();
  const yr = N.tyr === 'all' ? 'all' : yrs.includes(N.tyr) ? N.tyr : (yrs[0] || 'all'), PP = C.filter(p => yr === 'all' || yk(p) === yr).sort((a, b) => new Date(a.started_at || a.created_at) - new Date(b.started_at || b.created_at));
  const T = {j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, am: 0, vm: 0, ovm: 0}, P = {}, form = [];
  PP.forEach(p => { const ev = N.evs[p.id] || [], [a, b] = score(ev), r = a > b ? 'v' : a === b ? 'e' : 'd', t = tally(ev);
    T.j++; T.gp += a; T.gc += b; T[r]++; form.push(r);
    ev.forEach(e => { if (e.kind === 'am' && e.side === 'a') T.am++; if (e.kind === 'vm') T[e.side === 'a' ? 'vm' : 'ovm']++; });
    (p.team_a || []).forEach(id => { const m = N.mem.find(x => x.id === id); if (!m) return;
      const s = P[id] || (P[id] = {id, n: m.display_name, j: 0, pts: 0, g: 0, a: 0, y: 0, r: 0}); s.j++; s.pts += r === 'v' ? 3 : r === 'e' ? 1 : 0;
      const q = t[id]; if (q) { s.g += q.g; s.a += q.a; s.y += q.y; s.r += q.r; } }); });
  const f2 = n => n.toFixed(2).replace('.', ','), pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '–', me = N.mem.find(m => m.user_id === N.uid), nm_ = (a, b) => a.n.localeCompare(b.n, 'pt-BR');
  const tabs = [['time', 'Time'], ['art', 'Artilharia'], ['gar', 'Garçom'], ['ass', 'Assiduidade'], ['cart', 'Cartões']], rt = tabs.find(x => x[0] === N.trt) ? N.trt : 'time';
  const table = (head, arr, cells, same) => { if (!arr.length) return '<p class="mut">Ninguém neste ranking ainda.</p>'; const R = tieRank(arr, same);
    return `<div style="overflow-x:auto"><table><tr><th>#</th><th>Jogador</th>${head.map(x => `<th>${x}</th>`).join('')}</tr>${arr.map((s, i) => `<tr${me && s.id === me.id ? ' class="rkme"' : ''}><td>${R[i] <= 3 ? `<span class="rkb m${R[i]}">${R[i]}</span>` : R[i]}</td><td>${esc(s.n)}</td>${cells(s).map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`; };
  let h = `<div class="chips" style="margin:6px 0">${yrs.map(y => `<button class="chip ${yr === y ? 'on' : ''}" data-a="n:tyr" data-v="${y}">${y}</button>`).join('')}<button class="chip ${yr === 'all' ? 'on' : ''}" data-a="n:tyr" data-v="all">Tudo</button></div>
    <div class="chips" style="margin:6px 0">${tabs.map(([k, l]) => `<button class="chip ${rt === k ? 'on' : ''}" data-a="n:trt" data-v="${k}">${l}</button>`).join('')}</div>`;
  if (!PP.length) return h + '<p class="mut">Nenhum jogo que conta para o ranking neste período.</p>';
  const L = Object.values(P);
  if (rt === 'time') {
    const pts = 3 * T.v + T.e, sg = T.gp - T.gc, box = (v, l) => `<div class="tst"><b>${v}</b><small>${l}</small></div>`;
    h += `<h2>${esc(N.g.name)}</h2><div class="tstats">${box(pts, 'Pontos')}${box(T.j, 'Jogos')}${box(T.v, 'Vitórias')}${box(T.e, 'Empates')}${box(T.d, 'Derrotas')}${box(T.gp, 'Gols pró')}${box(T.gc, 'Gols contra')}${box((sg > 0 ? '+' : '') + sg, 'Saldo')}${box(pc(pts, 3 * T.j), 'Aproveitamento')}${box(f2(T.gp / T.j), 'Gols por jogo')}</div>
      <p style="margin:10px 0 4px"><b>Últimos jogos</b></p><div class="row" style="gap:6px">${form.slice(-5).map(r => `<span class="tfm ${r}">${r === 'v' ? 'V' : r === 'e' ? 'E' : 'D'}</span>`).join('')}</div>
      <p style="margin:12px 0 4px"><b>Cartões</b></p><small>Nosso time: 🟨 ${T.am} · 🟥 ${T.vm}${T.ovm ? ` · Adversários: 🟥 ${T.ovm}` : ''}</small>
      <p><small>Pontos: 3 por vitória e 1 por empate. Aproveitamento: pontos conquistados ÷ pontos disputados. Amistosos não contam.</small></p>`;
  } else if (rt === 'art' || rt === 'gar') {
    const k = rt === 'art' ? 'g' : 'a', A = L.filter(s => s[k] > 0).sort((x, y) => y[k] - x[k] || x.j - y.j || nm_(x, y));
    h += `<h2>${rt === 'art' ? 'Artilharia' : 'Garçom'}</h2>` + table([rt === 'art' ? '⚽' : '🅰️', 'Jogos', 'Média'], A, s => [`<b>${s[k]}</b>`, s.j, f2(s[k] / s.j)], (a, b) => a[k] === b[k] && a.j === b.j);
  } else if (rt === 'ass') {
    const A = L.sort((x, y) => y.j - x.j || y.pts - x.pts || nm_(x, y));
    h += `<h2>Assiduidade</h2>` + table(['Jogos', '% dos jogos', 'Aproveitamento'], A, s => [`<b>${s.j}</b>`, pc(s.j, T.j), pc(s.pts, 3 * s.j)], (a, b) => a.j === b.j && a.pts === b.pts)
      + `<p><small>% dos jogos: jogos em que o jogador esteve ÷ jogos do time (${T.j}). Aproveitamento: pontos do time nos jogos dele ÷ pontos disputados.</small></p>`;
  } else {
    const A = L.filter(s => s.y + s.r > 0).map(s => Object.assign({}, s, {md: (s.y + s.r) / s.j})).sort((x, y) => y.r - x.r || y.y - x.y || y.md - x.md || nm_(x, y));
    h += `<h2>Cartões</h2>` + table(['🟥', '🟨', 'Jogos', 'Média'], A, s => [`<b>${s.r}</b>`, s.y, s.j, f2(s.md)], (a, b) => a.r === b.r && a.y === b.y && a.md === b.md)
      + `<p><small>Ordem: mais vermelhos, depois mais amarelos e depois a média de cartões por jogo.</small></p>`;
  }
  return h + `<p><small>Nos rankings do time entram todos os jogadores do time. Amistosos não contam.</small></p>`;
}

/* ---------------- 4.0.0: estado e cidade (lista do IBGE) e bairros ---------------- */
const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];
N.IBGE = null; N.bairros = {};
let cidP = null;
function cidLoad() {
  if (N.IBGE || cidP) return cidP;
  cidP = fetch('cidades.json').then(r => r.ok ? r.json() : Promise.reject(new Error('x'))).then(j => { N.IBGE = j; draw(); })
    .catch(() => { cidP = null; N.cidErr = true; toast('Não foi possível carregar a lista de cidades. Confira a internet.'); });
  return cidP;
}
const txtKey = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const cityFind = (uf, name) => { const L = N.IBGE && N.IBGE[uf]; if (!L || !name) return null; const k = txtKey(name); return L.find(c => txtKey(c[1]) === k) || null; };
const cityCode = pfx => { const c = cityFind(N.f[pfx + '_uf'], N.f[pfx + '_city']); return c ? c[0] : null; };
// estado (lista fixa) + cidade (lista do estado, filtra enquanto digita)
function ufCity(pfx, lab) {
  const f = N.f, uf = f[pfx + '_uf'] || '', nm = f[pfx + '_city'] || '', L = uf && N.IBGE ? N.IBGE[uf] || [] : [];
  if (uf && !N.IBGE && !N.cidErr) cidLoad();
  const bad = uf && nm && N.IBGE && !cityFind(uf, nm), noUf = !uf && nm;
  return `<div class="row" style="flex-wrap:nowrap"><div style="flex:0 0 92px"><label for="${pfx}-uf">Estado</label><select id="${pfx}-uf" data-ch="ufch" data-p="${pfx}"><option value="">UF</option>${UFS.map(u => `<option ${uf === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
    <div class="sp"><label for="${pfx}-ci">${lab || 'Cidade'}</label><input type="text" id="${pfx}-ci" list="${pfx}-dl" autocomplete="off" maxlength="60" ${uf ? 'placeholder="Digite e escolha na lista"' : 'placeholder="Escolha o estado antes"'} value="${esc(nm)}" data-nd="${pfx}_city" data-ch="cich" data-p="${pfx}"><datalist id="${pfx}-dl">${L.map(c => `<option value="${esc(c[1])}">`).join('')}</datalist></div></div>
    ${bad ? `<small class="warnt" data-hx="1">⚠️ "${esc(nm)}" não está na lista de ${uf}. Escolha a cidade na lista.</small>` : noUf ? `<small class="warnt" data-hx="1">⚠️ Escolha o estado e depois a cidade na lista.</small>` : ''}`;
}
// valor para gravar: "Nome - UF" (o banco liga ao código do IBGE); null = sem cidade; undefined = inválido (já avisou)
function cityVal(pfx) {
  const f = N.f, uf = f[pfx + '_uf'], n = (f[pfx + '_city'] || '').trim();
  if (!n) return null; if (!uf) { toast('Escolha o estado da cidade'); return undefined; }
  if (!N.IBGE) return n + ' - ' + uf;
  const c = cityFind(uf, n); if (!c) { toast('Escolha a cidade na lista de ' + uf); return undefined; }
  return c[1] + ' - ' + uf;
}
function bairrosLoad(code) {
  if (!code || N.bairros[code]) return; N.bairros[code] = [];
  try { N.sb.rpc('bairros_of', {p_ibge: code}).then(r => { N.bairros[code] = (r && r.data) || []; draw(); }, () => {}); } catch (e) {}
}
const tri = s => { const x = '  ' + txtKey(s) + ' ', S = new Set(); for (let i = 0; i + 3 <= x.length; i++) S.add(x.slice(i, i + 3)); return S; };
const txtSim = (a, b) => { const A = tri(a), B = tri(b); let n = 0; A.forEach(t => { if (B.has(t)) n++; }); const u = A.size + B.size - n; return u ? n / u : 0; };
// bairro: grafia já usada na cidade (sem acento e maiúscula) ou aviso "Você quis dizer…?"
const bairroSame = (code, v) => (N.bairros[code] || []).find(x => txtKey(x.n) === txtKey(v));
function bairroHint(code, v) {
  if (!code || !v || bairroSame(code, v)) return '';
  const best = (N.bairros[code] || []).map(x => ({n: x.n, s: txtSim(x.n, v)})).sort((a, b) => b.s - a.s)[0];
  return best && best.s >= 0.45 ? `<small class="warnt" data-hx="1">Você quis dizer <button class="lnk" data-a="n:bsug" data-v="${esc(best.n)}">${esc(best.n)}</button>? Outros campos da cidade usam esse nome.</small>` : '';
}
function bairroField(code) {
  const f = N.f; bairrosLoad(code);
  return `<label for="cc-b">Bairro</label><input type="text" id="cc-b" maxlength="60" list="cc-bl" autocomplete="off" value="${esc(f.c_bairro || '')}" data-nd="c_bairro" data-ch="bach"><datalist id="cc-bl">${(N.bairros[code] || []).map(x => `<option value="${esc(x.n)}">`).join('')}</datalist>${bairroHint(code, f.c_bairro)}`;
}
function locAct(a, el) {
  const d = el.dataset, f = N.f;
  switch (a) {
    case 'ufch': { const p = d.p; f[p + '_uf'] = el.value; if (f[p + '_city'] && N.IBGE && !cityFind(el.value, f[p + '_city'])) f[p + '_city'] = ''; if (p === 'b') f.b_bairro = ''; updSave(); return setTimeout(draw, 0); }
    case 'cich': { const p = d.p; f[p + '_city'] = el.value; const c = cityFind(f[p + '_uf'], el.value); if (c) f[p + '_city'] = c[1]; if (p === 'b') f.b_bairro = ''; updSave(); return setTimeout(draw, 0); }
    case 'bach': { f.c_bairro = el.value.replace(/\s+/g, ' ').trim(); const s = bairroSame(cityCode('c'), f.c_bairro); if (s) f.c_bairro = s.n; updSave(); return setTimeout(draw, 0); }
    case 'bsug': f.c_bairro = d.v; updSave(); return draw();
    case 'olfix': { const r = (N.own.pend || []).find(x => x.id === d.id), code = cityCode('o' + d.id.slice(0, 8)); if (!code) return toast('Escolha o estado e a cidade na lista');
      return run(async () => { const q = await N.sb.rpc('owner_loc_fix', {p_kind: r.kind, p_id: r.id, p_ibge: code}); if (q.error) throw q.error; await loadOwner(); toast('Cidade corrigida'); }); }
    case 'olclr': { const r = (N.own.pend || []).find(x => x.id === d.id); if (N.olcf !== d.id) { N.olcf = d.id; return draw(); }
      return run(async () => { const q = await N.sb.rpc('owner_loc_fix', {p_kind: r.kind, p_id: r.id, p_ibge: null}); if (q.error) throw q.error; N.olcf = null; await loadOwner(); toast('Cidade apagada'); }); }
    case 'obtog': { const k = d.k, S = N.obsel[k] || (N.obsel[k] = {}); S[d.v] = S[d.v] === false; return draw(); }
    case 'obmerge': { const cl = (N.obcl || [])[Number(d.i)]; if (!cl) return; const S = N.obsel[cl.k] || {}, from = cl.names.filter(n => S[n] !== false), to = (f['obn_' + cl.k] || '').trim();
      if (from.length < 2) return toast('Marque pelo menos duas grafias'); if (to.length < 2) return toast('Escreva o nome certo do bairro');
      return run(async () => { const q = await N.sb.rpc('owner_bairro_merge', {p_ibge: cl.ibge, p_from: from, p_to: to}); if (q.error) throw q.error; N.bairros = {}; await loadOwner(); toast(q.data + ' campo(s) atualizados'); }); }
  }
  return null;
}
const LOC_ACTS = new Set(['ufch', 'cich', 'bach', 'bsug', 'olfix', 'olclr', 'obtog', 'obmerge']);
// painel do dono: cidades que não bateram com a lista e bairros escritos de jeitos diferentes
function ownerLocHtml() {
  const O = N.own, P = O.pend || [];
  let h = `<h2>Cidades para conferir</h2>`;
  if (!P.length) h += '<p class="mut">Todas as cidades de grupos, times e campos estão ligadas à lista do IBGE.</p>';
  else h += '<small data-hx="1">Cidades digitadas antes da lista padronizada que o app não conseguiu reconhecer sozinho. Escolha o estado e a cidade certa.</small>' + P.map(r => { const px = 'o' + r.id.slice(0, 8);
    if (N.f[px + '_uf'] === undefined) { N.f[px + '_uf'] = r.uf || ''; N.f[px + '_city'] = ''; }
    return `<div class="card"><b>${esc(r.name)}</b> ${bd(r.kind === 'campo' ? 'Campo' : 'Grupo')}<br><small>Digitado: "${esc(r.city)}"</small>${ufCity(px)}
      <div class="row" style="margin-top:8px"><button class="sp dng ${N.olcf === r.id ? 'on' : ''}" data-a="n:olclr" data-id="${r.id}">${N.olcf === r.id ? 'Confirmar: apagar cidade' : 'Apagar cidade'}</button><button class="sp pri" data-a="n:olfix" data-id="${r.id}">Salvar cidade</button></div></div>`; }).join('');
  // grupos de grafias parecidas por cidade
  N.obsel = N.obsel || {}; const CL = [];
  (O.bairros || []).forEach(c => { const B = c.bairros || [], seen = new Set();
    B.forEach(b => { if (seen.has(b.n) || !(b.similar || []).length) return; const grp = new Set([b.n]); let add = true;
      while (add) { add = false; B.filter(x => grp.has(x.n)).forEach(x => (x.similar || []).forEach(s => { if (!grp.has(s)) { grp.add(s); add = true; } })); }
      grp.forEach(n => seen.add(n)); const names = [...grp].sort(), cnt = n => ((B.find(x => x.n === n) || {}).campos || []).length;
      CL.push({k: c.ibge + ':' + names.join('|').slice(0, 40).replace(/[^\w]/g, ''), ibge: c.ibge, city: c.city + ' - ' + c.uf, names, best: [...names].sort((a, b) => cnt(b) - cnt(a) || (/[^\x00-\x7f]/.test(b) ? 1 : 0) - (/[^\x00-\x7f]/.test(a) ? 1 : 0))[0], B}); }); });
  N.obcl = CL;
  h += `<h2>Bairros parecidos</h2>`;
  if (!CL.length) return h + '<p class="mut">Nenhum bairro escrito de jeitos diferentes.</p>';
  return h + '<small data-hx="1">Bairros da mesma cidade com grafias parecidas. Marque as que são o mesmo bairro, confira o nome certo e junte: os campos passam a usar esse nome.</small>' + CL.map((cl, i) => {
    if (N.f['obn_' + cl.k] === undefined) N.f['obn_' + cl.k] = cl.best; const S = N.obsel[cl.k] || {};
    return `<div class="card"><b>${esc(cl.city)}</b>${cl.names.map(n => { const cs = (cl.B.find(x => x.n === n) || {}).campos || [];
      return `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:8px"><input type="checkbox" ${S[n] !== false ? 'checked' : ''} data-a="n:obtog" data-k="${cl.k}" data-v="${esc(n)}"><span><b>${esc(n)}</b><br><small>${cs.map(esc).join(', ')}</small></span></label>`; }).join('')}
      <label for="obn-${i}">Nome certo</label><input type="text" id="obn-${i}" maxlength="60" value="${esc(N.f['obn_' + cl.k])}" data-nd="obn_${cl.k}">
      <button class="pri" style="width:100%;margin-top:8px" data-a="n:obmerge" data-i="${i}">Juntar bairros</button></div>`; }).join('');
}

/* ---------------- 3.8.0: times (grupo do tipo "Time") ---------------- */
const isTime = () => !!(N.g && N.g.kind === 'time');
const CATS = ['Livre', 'Veterano 40+', 'Master 50+', 'Sub-20', 'Feminino'];
const VENUE = {casa: 'Casa', fora: 'Fora', neutro: 'Neutro'};
const jogoOf = p => p && p.jogo_id ? (N.jogos || []).find(j => j.id === p.jogo_id) : null;
async function loadJogos() {
  if (!isTime()) { N.jogos = []; return; }
  const r = await N.sb.from('time_jogos').select('*').eq('group_id', N.gid).order('starts_at'); N.jogos = r.error ? [] : (r.data || []);
}
function jogoBanner(p) {
  const j = jogoOf(p); if (!j) return '';
  return `<div class="card" data-hx="1" style="border-left:6px solid var(--a)"><b style="font-size:17px">⚽ ${esc(N.g.name)} x ${esc(j.opp_name)}</b><br><small>${esc(whenLong(j.starts_at))} · ${VENUE[j.venue] || ''}${j.field_name ? ' · ' + esc(j.field_name) + (j.field_obs ? ' (' + esc(j.field_obs) + ')' : '') : ''}</small></div>`;
}
function timeIdle() {
  const nx = (N.jogos || []).filter(j => j.status === 'marcado' && new Date(j.starts_at).getTime() > Date.now() - 4 * 3600e3)[0];
  return `<div class="card">${nx ? `<b>Próximo jogo: ${esc(N.g.name)} x ${esc(nx.opp_name)}</b><br><small data-hx="1">${esc(whenLong(nx.starts_at))} · ${VENUE[nx.venue] || ''}. A lista abre pela agenda do time (Ajustes → Agenda e lista de presença).</small>`
    : `<b>Nenhum jogo marcado</b><br><small data-hx="1">A lista de presença só abre quando há jogo marcado.${isAdm() ? ' Marque o próximo na aba Agenda.' : ''}</small>`}
    <button style="width:100%;margin-top:10px" data-a="n:tab" data-v="jogos">Ver a agenda de jogos</button></div>`;
}
// 4.1.0: agenda do time em calendário (mês e ano): jogos e dias livres pelo dia preferido
function jogosCal(J) {
  const g = N.g, adm = isAdm(), td = today(), pref = g.game_weekday != null ? Number(g.game_weekday) : null, MN = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const byDay = {}; J.forEach(j => { const d = spDay(j.starts_at); (byDay[d] = byDay[d] || []).push(j); });
  const cm = N.jcm || td.slice(0, 7), [y, m] = cm.split('-').map(Number);
  const nav = (lab, prev, next, yr) => `<div class="jc-nav"><button data-a="n:jcm" data-v="${prev}" aria-label="Anterior">‹</button><b>${lab}</b><button data-a="n:jcm" data-v="${next}" aria-label="Próximo">›</button><button class="chip ${yr ? 'on' : ''}" data-a="n:jcy">${yr ? 'Mês' : 'Ano'}</button></div>`;
  if (N.jcy) {
    return nav(String(y), (y - 1) + '-' + String(m).padStart(2, '0'), (y + 1) + '-' + String(m).padStart(2, '0'), true) + `<div class="jc-year">${MN.map((n, i) => { const k = y + '-' + String(i + 1).padStart(2, '0');
      const js = J.filter(j => spDay(j.starts_at).slice(0, 7) === k && j.status !== 'cancelado'); let free = 0;
      if (pref != null) { let d = k + '-01'; while (d.slice(0, 7) === k) { if (dow(d) === pref && d >= td && !byDay[d]) free++; d = isoAdd(d, 1); } }
      return `<button class="jc-m" data-a="n:jcm" data-v="${k}" data-mo="1"><b>${n.slice(0, 3)}</b><small>${js.length ? js.length + ' jogo' + (js.length > 1 ? 's' : '') : '–'}</small>${free ? `<small class="pos">${free} livre${free > 1 ? 's' : ''}</small>` : ''}</button>`; }).join('')}</div>`;
  }
  const pm = m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0'), nm = m === 12 ? (y + 1) + '-01' : y + '-' + String(m + 1).padStart(2, '0');
  const first = cm + '-01', lead = dow(first); let d = first, cells = '';
  for (let i = 0; i < lead; i++) cells += '<span></span>';
  while (d.slice(0, 7) === cm) { const js = byDay[d] || [], j = js.find(x => x.status !== 'cancelado') || js[0], free = !j && pref != null && dow(d) === pref && d >= td;
    const cls = j ? (j.status === 'cancelado' ? 'can' : j.status === 'realizado' || d < td ? 'done' : 'mark') : free ? 'free' : '';
    const act = j && adm && j.status === 'marcado' ? `data-a="n:jedit" data-id="${j.id}"` : !j && adm && d >= td ? `data-a="n:jnew" data-v="${d}"` : 'disabled';
    cells += `<button class="jc-d ${cls}${d === td ? ' today' : ''}" ${act} aria-label="${dBR(d)}${j ? ': jogo contra ' + esc(j.opp_name) : free ? ': livre' : ''}"><b>${Number(d.slice(8))}</b>${j ? `<small>${esc((j.opp_name || '').slice(0, 7))}</small>` : free ? '<small>livre</small>' : ''}</button>`;
    d = isoAdd(d, 1); }
  return nav(MN[m - 1] + ' ' + y, pm, nm, false) + `<div class="jc-grid">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<span class="jc-wd">${x}</span>`).join('')}${cells}</div>
    <div class="jc-leg"><span><i class="mark"></i>Jogo marcado</span><span><i class="done"></i>Realizado</span><span><i class="can"></i>Cancelado</span>${pref != null ? '<span><i class="free"></i>Livre (dia preferido)</span>' : ''}</div>
    ${adm ? '<small>Toque num dia livre para marcar um jogo, ou num jogo marcado para editar.</small>' : ''}`;
}
function jogosTab() {
  const g = N.g, adm = isAdm(), f = N.f, J = N.jogos || [], now = Date.now();
  const fut = J.filter(j => j.status === 'marcado' && new Date(j.starts_at).getTime() > now - 4 * 3600e3), past = J.filter(j => !fut.includes(j)).reverse();
  let h = `<h2>Agenda de jogos</h2>`;
  if (g.game_weekday != null && g.game_time) h += `<p class="mut" style="margin-top:0">Dia preferido: ${WD[g.game_weekday].toLowerCase()} às ${String(g.game_time).slice(0, 5)}h${g.field_name ? ' · campo de casa: ' + esc(g.field_name) : ''}</p>`;
  if (!N.jf) h += jogosCal(J);
  if (adm && !N.jf) h += `<button class="pri cta" style="width:100%;margin-top:10px" data-a="n:jnew">＋ Marcar jogo</button>`;
  if (adm && N.jf) {
    const ed = N.jf !== 'new', fee = f.j_fee || '';
    h += `<div class="card"><h3 style="margin-top:0">${ed ? 'Editar jogo' : 'Marcar jogo'}</h3>
      <div class="row"><div class="sp"><label for="j-d">Data</label><input type="date" id="j-d" value="${esc(f.j_day || '')}" data-nd="j_day"></div><div class="sp"><label for="j-t">Hora</label><input type="time" id="j-t" value="${esc(f.j_time || '')}" data-nd="j_time"></div></div>
      <label for="j-o">Adversário</label><input type="text" id="j-o" maxlength="60" placeholder="Nome do time adversário" value="${esc(f.j_opp || '')}" data-nd="j_opp">
      <label>Mando</label><div class="chips">${Object.keys(VENUE).map(k => `<button class="chip ${f.j_venue === k ? 'on' : ''}" data-a="n:jven" data-v="${k}">${VENUE[k]}</button>`).join('')}</div>
      <label for="j-ln">Local</label><input type="text" id="j-ln" maxlength="80" placeholder="Nome do campo" value="${esc(f.j_fn || '')}" data-nd="j_fn">
      <div class="row" style="margin-top:6px"><div class="sp"><input type="text" id="j-lo" maxlength="80" placeholder="Observação (ex.: Campo 3)" aria-label="Observação do local" value="${esc(f.j_fo || '')}" data-nd="j_fo"></div></div>
      <input type="text" id="j-lu" style="margin-top:6px" maxlength="500" inputmode="url" placeholder="Link do Google Maps" aria-label="Link do Google Maps" value="${esc(f.j_fu || '')}" data-nd="j_fu">
      <label>Valor do jogo</label><div class="row"><select class="sp" id="j-fd" aria-label="Quem paga" data-nd="j_fdir" data-ch="jfd"><option value="pagar" ${f.j_fdir === 'pagar' || !f.j_fdir ? 'selected' : ''}>Nós pagamos</option><option value="receber" ${f.j_fdir === 'receber' ? 'selected' : ''}>Nós recebemos</option><option value="dividido" ${f.j_fdir === 'dividido' ? 'selected' : ''}>Dividido</option></select>
        ${f.j_fdir === 'dividido' ? '' : `<input type="text" class="sp" id="j-fv" inputmode="decimal" placeholder="R$ (vazio = sem valor)" aria-label="Valor" value="${esc(fee)}" data-nd="j_fee">`}</div>
      ${f.j_fdir === 'dividido' ? `<div class="row"><div class="sp"><label for="j-ft">Valor total (opcional)</label><input type="text" id="j-ft" inputmode="decimal" placeholder="R$" value="${esc(f.j_ftot || '')}" data-nd="j_ftot"></div><div class="sp"><label for="j-fv">Nossa parte</label><input type="text" id="j-fv" inputmode="decimal" placeholder="R$" value="${esc(fee)}" data-nd="j_fee"></div></div>
      <small>Dividido: cada time paga a sua parte ao juiz e/ou ao campo. Entra sempre como "a pagar".</small>` : ''}
      <small data-hx="1">Ex.: o visitante paga a taxa com árbitro e campo. ${g.fin_enabled ? 'O valor entra no Financeiro do time (a pagar ou a receber) logo depois do horário do jogo.' : 'Com o financeiro ativo, o valor entra no Financeiro do time depois do jogo.'}</small>
      <label for="j-n">Observação</label><input type="text" id="j-n" maxlength="300" placeholder="Opcional (ex.: uniforme branco)" value="${esc(f.j_note || '')}" data-nd="j_note">
      <div class="row" style="margin-top:12px"><button class="sp ghost" data-a="n:jx">Cancelar</button><button class="sp pri" data-a="n:jgsave">${ed ? 'Salvar' : 'Marcar jogo'}</button></div></div>`;
  }
  if (!fut.length && !N.jf) h += `<p class="mut">Nenhum jogo marcado.${adm ? ' Marque o próximo jogo: a lista de presença abre pela agenda do time (Ajustes).' : ''}</p>`;
  fut.forEach(j => {
    const op = j.pelada_id && (N.pel || []).some(p => p.id === j.pelada_id && p.status === 'ativa');
    h += `<div class="card"><b>${esc(N.g.name)} x ${esc(j.opp_name)}</b> ${bd(VENUE[j.venue] || '', j.venue === 'casa' ? 'st-ok' : 'st-wait')}<br><small>${esc(whenLong(j.starts_at))}${j.field_name ? ' · ' + (j.field_url ? `<a href="${esc(j.field_url)}" target="_blank" rel="noopener">${esc(j.field_name)}</a>` : esc(j.field_name)) + (j.field_obs ? ' (' + esc(j.field_obs) + ')' : '') : ''}</small>
      ${j.fee ? `<br><small>${j.fee_dir === 'receber' ? 'A receber' : j.fee_dir === 'dividido' ? 'Dividido · nossa parte' : 'A pagar'}: ${brl(j.fee)}${j.fee_dir === 'dividido' && j.fee_total ? ' de ' + brl(j.fee_total) : ''}</small>` : ''}${j.note ? `<br><small class="mut">${esc(j.note)}</small>` : ''}
      <br><small>${op ? '✅ Lista aberta (aba Jogo)' : '⏳ A lista abre pela agenda do time'}</small>
      ${adm ? `<div class="row" style="margin-top:8px"><button class="sp" data-a="n:jedit" data-id="${j.id}">Editar</button><button class="sp dng ${N.jccf === j.id ? 'on' : ''}" data-a="n:jcancel" data-id="${j.id}">${N.jccf === j.id ? 'Confirmar cancelamento' : 'Cancelar jogo'}</button></div>
        ${N.jccf === j.id ? `<input type="text" style="margin-top:6px" maxlength="160" placeholder="Motivo (opcional, vai para os jogadores)" aria-label="Motivo do cancelamento" value="${esc(f.j_cn || '')}" data-nd="j_cn">` : ''}` : ''}</div>`;
  });
  if (past.length) h += `<details ${dk('jpast')}><summary>Jogos anteriores (${past.length})</summary>` + past.map(j => `<div class="card" style="padding:8px 12px"><b>${esc(N.g.name)} x ${esc(j.opp_name)}</b> ${bd(j.status === 'cancelado' ? 'Cancelado' : j.status === 'realizado' ? 'Realizado' : 'Não aconteceu', j.status === 'cancelado' ? 'st-late' : 'st-ok')}<br><small>${esc(whenShort(j.starts_at))} · ${VENUE[j.venue] || ''}${j.cancel_note ? ' · ' + esc(j.cancel_note) : ''}</small>${adm && j.status !== 'realizado' ? ` <button class="ib2 dng ${N.jdcf === j.id ? 'on' : ''}" data-a="n:jdel" data-id="${j.id}" aria-label="Excluir" title="Excluir">${N.jdcf === j.id ? '?' : '✕'}</button>` : ''}</div>`).join('') + '</details>';
  return h;
}
function timeAct(a, el) {
  const d = el.dataset, f = N.f, g = N.g;
  switch (a) {
    case 'jnew': { const t = g.game_time ? String(g.game_time).slice(0, 5) : '';
      let day = today(); if (d.v && /^\d{4}-\d{2}-\d{2}$/.test(d.v)) day = d.v; else if (g.game_weekday != null) { while (dow(day) !== Number(g.game_weekday)) day = isoAdd(day, 1); }
      Object.assign(f, {j_day: day, j_time: t, j_opp: '', j_venue: 'casa', j_fn: g.field_name || '', j_fo: g.field_obs || '', j_fu: g.field_url || '', j_fdir: 'pagar', j_fee: '', j_ftot: '', j_note: ''}); N.jf = 'new'; return draw(); }
    case 'jedit': { const j = N.jogos.find(x => x.id === d.id), p = spParts(new Date(j.starts_at).getTime());
      Object.assign(f, {j_day: p.d, j_time: p.t, j_opp: j.opp_name, j_venue: j.venue, j_fn: j.field_name || '', j_fo: j.field_obs || '', j_fu: j.field_url || '', j_fdir: j.fee_dir, j_fee: j.fee ? String(j.fee).replace('.', ',') : '', j_ftot: j.fee_total ? String(j.fee_total).replace('.', ',') : '', j_note: j.note || ''}); N.jf = d.id; window.scrollTo(0, 0); return draw(); }
    case 'jx': N.jf = null; return draw();
    case 'jven': f.j_venue = d.v; if (d.v === 'casa' && !f.j_fn) { f.j_fn = g.field_name || ''; f.j_fo = g.field_obs || ''; f.j_fu = g.field_url || ''; } return draw();
    case 'jgsave': { if (!f.j_day || !f.j_time) return toast('Escolha a data e a hora'); if ((f.j_opp || '').trim().length < 2) return toast('Escreva o nome do adversário');
      const fee = String(f.j_fee || '').replace(/\./g, '').replace(',', '.').trim(); if (fee && !(Number(fee) >= 0)) return toast('Valor inválido');
      const ftot = f.j_fdir === 'dividido' ? String(f.j_ftot || '').replace(/\./g, '').replace(',', '.').trim() : ''; if (ftot && !(Number(ftot) > 0)) return toast('Valor total inválido');
      return run(async () => { const r = await N.sb.rpc('jogo_save', {p_group: N.gid, p_id: N.jf === 'new' ? null : N.jf, p: {day: f.j_day, time: f.j_time, opp_name: f.j_opp.trim(), venue: f.j_venue || 'casa', field_name: f.j_fn || '', field_url: f.j_fu || '', field_obs: f.j_fo || '', fee: fee, fee_dir: f.j_fdir || 'pagar', fee_total: ftot, note: f.j_note || ''}});
        if (r.error) throw r.error; const nw = N.jf === 'new'; N.jf = null; await loadPeladas(); toast(nw ? 'Jogo marcado' : 'Jogo atualizado'); }); }
    case 'jcancel': if (N.jccf !== d.id) { N.jccf = d.id; f.j_cn = ''; return draw(); }
      return run(async () => { const r = await N.sb.rpc('jogo_cancel', {p_id: d.id, p_note: f.j_cn || null}); if (r.error) throw r.error; N.jccf = null; await loadPeladas(); toast('Jogo cancelado'); });
    case 'jdel': if (N.jdcf !== d.id) { N.jdcf = d.id; return draw(); }
      return run(async () => { const r = await N.sb.rpc('jogo_delete', {p_id: d.id}); if (r.error) throw r.error; N.jdcf = null; await loadPeladas(); toast('Jogo excluído'); });
    case 'jfd': f.j_fdir = el.value; return setTimeout(draw, 0);
    case 'jcm': N.jcm = d.v; if (d.mo) N.jcy = false; return draw();
    case 'jcy': N.jcy = !N.jcy; return draw();
    case 'tlstart': { const p = N.pel.find(x => x.id === N.pid); if (!p) return; trk('lstart'); return startTimeLive(p); }
    case 'luclr': if (N.lu) { N.lu.spots = {}; N.lu.dirty = true; N.lu.sel = null; } return draw();
    case 'lusave': { const p = N.pel.find(x => x.id === N.pid); if (!p || !N.lu) return; const spots = Object.assign({}, N.lu.spots);
      return run(async () => { const r = await N.sb.from('peladas').update({lineup: Object.keys(spots).length ? {spots} : null}).eq('id', p.id); if (r.error) throw r.error; p.lineup = Object.keys(spots).length ? {spots} : null; N.lu.dirty = false; toast('Escalação salva'); }); }
    case 'tyr': N.tyr = d.v; return draw();
    case 'trt': N.trt = d.v; return draw();
    // criar (dono do app): pelada, time ou campo
    case 'gnew': N.cnew = {k: null}; return draw();
    case 'gnewx': N.cnew = null; return draw();
    case 'gnewk': if (d.v === 'campo') { N.cnew = null; return act0('owner', el); } N.cnew = {k: d.v}; Object.assign(f, {cn_name: '', cn_ft: 'Society', cn_cat: 'Livre', cn_uf: '', cn_city: ''}); return draw();
    case 'gnewgo': { const n = (f.cn_name || '').trim(); if (n.length < 2) return toast('Digite o nome'); const city = cityVal('cn'); if (city === undefined) return;
      return run(async () => { const k = N.cnew.k, r = await N.sb.rpc('create_group', {p_name: n, p_field_type: f.cn_ft || 'Society', p_kind: k, p_category: k === 'time' ? f.cn_cat || null : null, p_city: city}); if (r.error) throw r.error;
        N.cnew = null; await loadGroups(); N.gid = r.data; N.v = 'grupo'; N.tab = 'cfg'; await loadGroup(); setCfg(); toast(k === 'time' ? 'Time criado' : 'Pelada criada'); }); }
  }
  return null;
}
const TIME_ACTS = new Set(['jfd', 'jcm', 'jcy', 'jnew', 'jedit', 'jx', 'jven', 'jgsave', 'jcancel', 'jdel', 'gnew', 'gnewx', 'gnewk', 'gnewgo', 'tlstart', 'luclr', 'lusave', 'tyr', 'trt']);
function createCard() {
  const c = N.cnew, f = N.f;
  if (!c) return `<button class="pri" style="width:100%;margin-top:8px" data-a="n:gnew">＋ Criar</button>`;
  if (!c.k) return `<div class="card"><b>O que você quer criar?</b>
    <button class="card gbtn" style="margin-top:8px" data-a="n:gnewk" data-v="pelada"><span class="sp"><b>Pelada</b><br><small>Grupo que confirma presença e sorteia os times.</small></span><span class="mut">›</span></button>
    <button class="card gbtn" data-a="n:gnewk" data-v="time"><span class="sp"><b>Time</b><br><small>Time fixo que marca jogos contra outros times.</small></span><span class="mut">›</span></button>
    <button class="card gbtn" data-a="n:gnewk" data-v="campo"><span class="sp"><b>Campo</b><br><small>Seu campo ou quadra, com agenda e página pública.</small></span><span class="mut">›</span></button>
    <button class="ghost" style="width:100%" data-a="n:gnewx">Cancelar</button></div>`;
  return `<div class="card"><b>${c.k === 'time' ? 'Novo time' : 'Nova pelada'}</b>
    <label for="cn-n">Nome</label><input type="text" id="cn-n" maxlength="60" value="${esc(f.cn_name || '')}" data-nd="cn_name">
    <div class="row"><div class="sp"><label for="cn-f">Modalidade</label><select id="cn-f" data-nd="cn_ft">${['Society', 'Campo', 'Futsal'].map(x => `<option ${f.cn_ft === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      ${c.k === 'time' ? `<div class="sp"><label for="cn-c">Categoria</label><select id="cn-c" data-nd="cn_cat">${CATS.map(x => `<option ${f.cn_cat === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>` : ''}</div>
    ${ufCity('cn')}
    <div class="row" style="margin-top:12px"><button class="sp ghost" data-a="n:gnewx">Cancelar</button><button class="sp pri" data-a="n:gnewgo">Criar ${c.k === 'time' ? 'time' : 'pelada'}</button></div></div>`;
}

/* ---------------- 3.7.0: busca de campos (…/?campos) ---------------- */
const KNAME = {society: 'Society', futsal: 'Futsal', campo: 'Campo'};
const BFEAT = {futsal: ['Coberta', 'Iluminação', 'Replay', 'Placar eletrônico', 'Arquibancada'], society: ['Coberta', 'Iluminação', 'Replay', 'Placar eletrônico'], campo: ['Iluminação', 'Replay', 'Placar eletrônico', 'Arquibancada']};
const FLOOR = {taco: 'Piso de taco', emborrachada: 'Piso emborrachado', concreto: 'Piso de concreto'};
const BQF = ['Iluminação', 'Replay', 'Placar eletrônico', 'Arquibancada'];
const qTags = q => [KNAME[q.kind] || q.kind].concat(q.features || [], q.floor ? [FLOOR[q.floor]] : []);
const mapsHref = c => c.maps_url || (c.lat != null ? 'https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng : '');
const kmTo = (a, c) => { if (!a || c.lat == null) return null; const r = x => x * Math.PI / 180, dl = r(c.lat - a.lat), dg = r(c.lng - a.lng);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(c.lat)) * Math.sin(dg / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const kmTxt = k => k == null ? '' : k < 1 ? Math.round(k * 1000) + ' m' : k.toFixed(k < 10 ? 1 : 0).replace('.', ',') + ' km';
// coordenadas que vêm no próprio link do Google Maps (quando o link é o comprido)
const mapsLL = u => { const pin = [...String(u || '').matchAll(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g)].pop(); if (pin) return {lat: Number(pin[1]), lng: Number(pin[2])};
  const m = String(u || '').match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || String(u || '').match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/); return m ? {lat: Number(m[1]), lng: Number(m[2])} : null; };

// mapa (Leaflet + OpenStreetMap), carregado só quando aparece um mapa na tela
let LFP = null;
function leaflet() {
  if (window.L && window.L.map) return Promise.resolve(window.L); if (LFP) return LFP;
  LFP = new Promise((ok, no) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l);
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'; s.onload = () => ok(window.L); s.onerror = () => { LFP = null; no(new Error('mapa')); }; document.head.appendChild(s); });
  return LFP;
}
function mapsAfter() {
  const el = document.getElementById('bmap') || document.getElementById('cmap'); if (!el || el._map) return;
  leaflet().then(L => {
    if (!el.isConnected || el._map) return; const pts = JSON.parse(el.dataset.pts || '[]'), pick = el.id === 'cmap';
    const m = L.map(el, {scrollWheelZoom: false}); el._map = m;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19, attribution: '© OpenStreetMap'}).addTo(m);
    if (pick) {
      const p = pts[0]; let mk = p ? L.marker([p.lat, p.lng]).addTo(m) : null; m.setView(p ? [p.lat, p.lng] : [-27.59, -48.55], p ? 16 : 11);
      m.on('click', e => { if (mk) mk.setLatLng(e.latlng); else mk = L.marker(e.latlng).addTo(m); N.f.c_lat = e.latlng.lat.toFixed(6); N.f.c_lng = e.latlng.lng.toFixed(6);
        const o = document.getElementById('cmapv'); if (o) o.textContent = '📍 Marcado no mapa'; updSave(); });
    } else {
      const P = []; pts.forEach(p => { L.marker([p.lat, p.lng]).addTo(m).bindPopup(`<b>${esc(p.n)}</b>${p.t ? '<br>' + esc(p.t) : ''}<br><a href="#bc-${esc(p.id)}">Ver horários</a>`); P.push([p.lat, p.lng]); });
      const me = N.busca && N.busca.me; if (me) { L.circleMarker([me.lat, me.lng], {radius: 7, color: '#FF5A1F', fillOpacity: 0.9}).addTo(m).bindPopup('Você está aqui'); P.push([me.lat, me.lng]); }
      if (P.length > 1) m.fitBounds(P, {padding: [30, 30], maxZoom: 15}); else if (P.length) m.setView(P[0], 15);
    }
    setTimeout(() => m.invalidateSize(), 150);
  }, () => { el.innerHTML = '<p class="mut" style="padding:12px">Não foi possível carregar o mapa.</p>'; });
}

// 3.8.0: localização do campo sem marcar à mão (link do Maps com o ponto → endereço no OpenStreetMap)
async function campoGeo(f, byAddr) {
  const c = N.cv && N.cv.c, ll = byAddr ? null : mapsLL(f.c_maps); if (ll) { f.c_lat = ll.lat.toFixed(6); f.c_lng = ll.lng.toFixed(6); return; }
  const adr = [f.c_addr, f.c_bairro, f.c_city].map(x => (x || '').trim()).filter(Boolean);
  const same = c && (c.address || '') === (f.c_addr || '') && (c.bairro || '') === (f.c_bairro || '') && (c.city || '') === (f.c_city || '') && (c.maps_url || '') === (f.c_maps || '');
  if (!adr.length || (!byAddr && same && f.c_lat)) return;
  const q = async parts => { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 5000); const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&countrycodes=br&accept-language=pt-BR&q=' + encodeURIComponent(parts.concat('Brasil').join(', ')), {signal: ac.signal}).finally(() => clearTimeout(tm)); const j = r.ok ? await r.json() : []; const a = j && j[0] && j[0].address; return j && j[0] ? {lat: Number(j[0].lat), lng: Number(j[0].lon), bairro: a ? a.suburb || a.neighbourhood || a.quarter || a.city_district || '' : ''} : null; };
  try { const x = (f.c_addr ? await q(adr) : null) || (f.c_bairro || f.c_city ? await q([f.c_bairro, f.c_city].filter(Boolean)) : null);
    if (x) { f.c_lat = x.lat.toFixed(6); f.c_lng = x.lng.toFixed(6);
      if (!f.c_bairro && x.bairro && f.c_addr) { const sm = bairroSame(cityCode('c'), x.bairro); f.c_bairro = sm ? sm.n : x.bairro; toast('Bairro preenchido pelo endereço: ' + f.c_bairro + '. Confira em Ajustes.'); } } else { f.c_lat = ''; f.c_lng = ''; toast('Não achamos o endereço no mapa. O campo aparece na busca, mas fora do mapa.'); }
  } catch (e) { /* sem internet para o mapa: mantém o que havia */ }
}
function bInit(pre) {
  const t = today(), g = pre || {};
  N.busca = Object.assign({dir: null, loaded: false, month: t.slice(0, 7), dates: [t], wds: [], kinds: [], am: [], qf: [], me: null, res: null}, g.busca || {});
  Object.assign(N.f, {b_mode: g.mode || 'avulso', b_from: g.from || '18:00', b_to: g.to || '22:00', b_dur: g.dur || '60', b_uf: '', b_city: '', b_bairro: '', b_cov: false, b_floor: ''});
}
async function loadDir() {
  const B = N.busca; if (!B) return; const r = await N.sb.rpc('campo_directory'); B.dir = r.error ? [] : (r.data || []); B.loaded = true;
  const U = [...new Set(B.dir.map(c => c.uf).filter(Boolean))], C = [...new Set(B.dir.map(c => c.city).filter(Boolean))];
  if (U.length === 1 && !N.f.b_uf) N.f.b_uf = U[0]; if (C.length === 1 && !N.f.b_city) N.f.b_city = C[0];
}
// horários livres de uma quadra num dia (início que cabe a duração pedida)
function bFree(c, q, d, dur) {
  if (!pubOpen(c, d) || closedOn(c.closed, q.id, d) || !dayIv(q, c, d).length) return {free: [], busy: []};
  const get = (qq, dd) => c.busy.filter(b => b.q === qq && b.day === dd).map(b => ({s: t2m(b.start), m: b.min, b, dd}));
  const nowM = d === today() ? t2m(spParts(Date.now()).t || '00:00') : -1, TL = daySlots(c, q, d, get) || [];
  const F = TL.filter(x => x.free && x.s < 1440 && x.s > nowM).sort((a, b) => a.s - b.s), IV = [];
  F.forEach(x => { const L = IV[IV.length - 1]; if (L && L[1] === x.s) L[1] = x.s + x.m; else IV.push([x.s, x.s + x.m]); });
  return {free: F.map(x => x.s).filter(s => IV.some(([a, b]) => a <= s && s + dur <= b)),
    busy: TL.filter(x => x.busy && x.busy.b.kind !== 'bloqueio' && x.busy.s < 1440).map(x => ({s: x.busy.s, k: x.busy.b.kind === 'fixo' ? 'fixo' : 'avulso', m: x.busy.m}))};
}
function bQOk(q) {
  const B = N.busca, f = N.f, F = q.features || [];
  return (!B.kinds.length || B.kinds.includes(q.kind)) && (!f.b_cov || F.includes('Coberta')) && B.qf.every(x => F.includes(x)) && (!f.b_floor || q.floor === f.b_floor);
}
async function bSearch() {
  const B = N.busca, f = N.f, mode = f.b_mode, dur = Number(f.b_dur) || 60, w0 = t2m(f.b_from || '00:00'), w1 = Math.max(w0, t2m(f.b_to || f.b_from || '23:59'));
  if (mode === 'avulso' && !B.dates.length) throw new Error('Escolha pelo menos um dia');
  if (mode === 'mensal' && !B.wds.length) throw new Error('Escolha pelo menos um dia da semana');
  let C = B.dir.filter(c => (!f.b_uf || c.uf === f.b_uf) && (!f.b_city || txtKey(c.city) === txtKey(f.b_city)) && (!f.b_bairro || txtKey(c.bairro) === txtKey(f.b_bairro)) && (!B.kinds.length || B.kinds.some(k => (c.kinds || []).includes(k))) && B.am.every(a => (c.amenities || []).includes(a)));
  if (B.me) C = C.map(c => Object.assign({}, c, {km: kmTo(B.me, c)})).sort((a, b) => (a.km == null ? 1e9 : a.km) - (b.km == null ? 1e9 : b.km));
  C = C.slice(0, 25);
  // dias: avulso = os escolhidos; mensalista = as próximas 4 semanas de cada dia da semana
  const occ = {}; B.wds.forEach(w => { let d = today(); while (dow(d) !== w) d = isoAdd(d, 1); occ[w] = [0, 1, 2, 3].map(i => isoAdd(d, 7 * i)); });
  const D = (mode === 'avulso' ? B.dates.slice() : Object.values(occ).flat()).sort(), wins = [];
  D.forEach(d => { const W = wins[wins.length - 1]; if (W && d < isoAdd(W, 40)) return; wins.push(d); });
  const datas = await Promise.all(C.map(async c => {
    const R = await Promise.all(wins.map(w => N.sb.rpc('campo_public', {p_slug: c.slug, p_from: w, p_days: 42})));
    const ok = R.filter(r => !r.error && r.data).map(r => r.data); if (!ok.length) return null;
    return Object.assign({}, ok[0], {busy: ok.flatMap(x => x.busy || []), closed: ok.flatMap(x => x.closed || []), km: c.km});
  }));
  const inW = s => s >= w0 && s <= w1, nearW = s => s >= w0 - 120 && s <= w1 + 120 && !inW(s), dist = s => s < w0 ? w0 - s : s - w1;
  const out = datas.filter(Boolean).map(c => {
    const Q = c.quadras.filter(bQOk); if (!Q.length) return null;
    let items;
    if (mode === 'avulso') items = B.dates.slice().sort().map(d => ({d, lbl: WD[dow(d)] + ', ' + dBR(d), qs: Q.map(q => { const X = bFree(c, q, d, dur), ok = X.free.filter(inW);
      return {q, ok: ok.slice(0, 8).map(s => ({s, d, pr: qPrice(q, s, 'avulso')})), near: ok.length ? [] : X.free.filter(nearW).sort((a, b) => dist(a) - dist(b)).slice(0, 3).sort((a, b) => a - b).map(s => ({s, d, pr: qPrice(q, s, 'avulso')})),
        wait: ok.length ? null : X.busy.filter(b => inW(b.s))[0] || null}; })}));
    else items = B.wds.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(w => { const O = occ[w];
      return {w, lbl: 'Toda ' + WD[w].toLowerCase(), qs: Q.map(q => { const X = O.map(d => bFree(c, q, d, dur)), S = [...new Set(X.flatMap(x => x.free))].sort((a, b) => a - b);
        const ev = S.map(s => { const fl = X.map(x => x.free.includes(s)); let i = 4; while (i > 0 && fl[i - 1]) i--; return {s, i}; }).filter(x => x.i < 4);
        const pick = L => L.map(x => ({s: x.s, d: O[x.i], from: x.i ? O[x.i] : null, pr: qPrice(q, x.s, 'mensal')}));
        const ok = ev.filter(x => inW(x.s)).sort((a, b) => a.i - b.i || a.s - b.s);
        const fixo = X[0].busy.filter(b => b.k === 'fixo' && inW(b.s))[0];
        return {q, ok: pick(ok.slice(0, 8)).sort((a, b) => a.s - b.s), near: ok.length ? [] : pick(ev.filter(x => nearW(x.s)).sort((a, b) => dist(a.s) - dist(b.s)).slice(0, 3)).sort((a, b) => a.s - b.s),
          wait: ok.length || !fixo ? null : Object.assign({d: O[0]}, fixo)}; })}; });
    const any = items.some(it => it.qs.some(x => x.ok.length || x.near.length || x.wait));
    return {c, items, any, hits: items.reduce((n, it) => n + it.qs.reduce((m, x) => m + x.ok.length, 0), 0)};
  }).filter(Boolean);
  out.sort((a, b) => (b.any - a.any) || (B.me ? 0 : b.hits - a.hits));
  B.res = {list: out, mode, dur, at: Date.now()};
}
function bCtas() {
  return `<div class="cards2" style="display:grid;gap:10px;margin:14px 0">
    <div class="card" style="margin:0"><b>Organize sua pelada no DAZUM</b><br><small data-hx="1">Lista de presença, sorteio, placar ao vivo, ranking e mensalidade, de graça para começar.</small><div class="row" style="margin-top:8px"><a class="lbtn sp" href="${esc(BASE)}" target="_blank" rel="noopener">Criar meu grupo</a></div></div>
    <div class="card" style="margin:0"><b>Tem um campo ou quadra?</b><br><small data-hx="1">Coloque o seu campo no DAZUM: agenda, pedidos de horário, lista de espera e cobrança dos mensalistas, e apareça nesta busca.</small><div class="row" style="margin-top:8px"><a class="lbtn sp" href="https://instagram.com/dazumapp" target="_blank" rel="noopener">Falar com o DAZUM</a></div></div></div>`;
}
function buscaView() {
  const B = N.busca, f = N.f, back = N.uid && !B.link ? `<button class="ghost" data-a="n:bx">‹ Voltar ao app</button>` : '';
  let h = `<main><div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><a href="${esc(BASE)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit" aria-label="Conhecer o DAZUM, o app da pelada">${lockup(20)}</a>${back}</div>
    <h1 style="margin:6px 0 2px">Buscar campos</h1><p class="mut" style="margin:0 0 10px">Ache horário livre para jogo avulso ou para ser mensalista e peça direto ao campo.</p>`;
  if (!B.loaded) return h + '<p class="mut">Carregando…</p></main>';
  const av = f.b_mode !== 'mensal', uniqK = a => { const M = new Map(); a.filter(Boolean).forEach(x => { if (!M.has(txtKey(x))) M.set(txtKey(x), x); }); return [...M.values()].sort((x, y) => x.localeCompare(y, 'pt-BR')); };
  const ufs = uniqK(B.dir.map(c => c.uf)), cities = uniqK(B.dir.filter(c => !f.b_uf || c.uf === f.b_uf).map(c => c.city)), bairros = uniqK(B.dir.filter(c => (!f.b_uf || c.uf === f.b_uf) && (!f.b_city || txtKey(c.city) === txtKey(f.b_city))).map(c => c.bairro));
  const chip = (a, v, l, on) => `<button class="chip ${on ? 'on' : ''}" data-a="n:${a}" data-v="${esc(v)}">${esc(l)}</button>`;
  h += `<div class="card"><div class="chips">${chip('bmode', 'avulso', 'Jogo avulso', av)}${chip('bmode', 'mensal', 'Quero ser mensalista', !av)}</div>`;
  if (av) h += `<label>Dias <small class="mut">(toque para marcar até 7)</small></label>` + calMonth(B.month, null, 'bday', d => d < today() || d > isoAdd(today(), 366) ? {off: 1} : B.dates.includes(d) ? {cls: 'on'} : {}, 'bcal', {min: today().slice(0, 7), max: isoAdd(today(), 366).slice(0, 7)}) +
    (B.dates.length ? `<div class="bdg" style="margin-top:6px">${B.dates.slice().sort().map(d => `<button class="chip on" data-a="n:bday" data-v="${d}" aria-label="Tirar ${dLbl(d)}">${dLbl(d)} ✕</button>`).join('')}</div>` : '');
  else h += `<label>Dias da semana <small class="mut">(pode marcar mais de um)</small></label><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(w => chip('bwd', w, WD[w].slice(0, 3), B.wds.includes(w))).join('')}</div>`;
  h += `<div class="row"><div class="sp"><label for="b-f">Começando entre</label><input type="time" id="b-f" value="${esc(f.b_from || '')}" data-nd="b_from"></div><div class="sp"><label for="b-t">e</label><input type="time" id="b-t" value="${esc(f.b_to || '')}" data-nd="b_to"></div>
      <div class="sp"><label for="b-d">Duração</label><select id="b-d" data-nd="b_dur">${[60, 90, 120].map(m => `<option value="${m}" ${Number(f.b_dur) === m ? 'selected' : ''}>${m === 60 ? '1 hora' : m === 90 ? '1h30' : '2 horas'}</option>`).join('')}</select></div></div>
    <div class="row"><div style="flex:0 0 92px"><label for="b-u">Estado</label><select id="b-u" data-ch="buf" data-nd="b_uf"><option value="">Todos</option>${ufs.map(x => `<option ${f.b_uf === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div><div class="sp"><label for="b-c">Cidade</label><select id="b-c" data-ch="bcity" data-nd="b_city"><option value="">Todas</option>${cities.map(x => `<option ${f.b_city === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div></div><div class="row">
      <div class="sp"><label for="b-b">Bairro</label><select id="b-b" data-nd="b_bairro"><option value="">Todos</option>${bairros.map(x => `<option ${f.b_bairro === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div></div>
    <button style="width:100%;margin-top:8px" data-a="n:bgeo">${B.me ? '📍 Perto de você ✓ (toque para tirar)' : '📍 Mostrar os mais perto de mim'}</button>
    <label>Modalidade</label><div class="chips">${Object.keys(KNAME).map(k => chip('bkind', k, KNAME[k], B.kinds.includes(k))).join('')}</div>
    <label style="display:flex;gap:10px;align-items:center;font-weight:400;margin-top:10px"><input type="checkbox" ${f.b_cov ? 'checked' : ''} data-nd="b_cov"> Só quadra coberta</label>
    <details ${dk('bmore', B.am.length || B.qf.length || f.b_floor)}><summary>Mais filtros</summary>
      <label>Estrutura do campo</label><div class="chips">${AMEN.map(a => chip('bam', a, a, B.am.includes(a))).join('')}</div>
      <label>Na quadra</label><div class="chips">${BQF.map(a => chip('bqf', a, a, B.qf.includes(a))).join('')}</div>
      <label for="b-p">Piso (futsal)</label><select id="b-p" data-nd="b_floor"><option value="">Qualquer</option>${Object.keys(FLOOR).map(k => `<option value="${k}" ${f.b_floor === k ? 'selected' : ''}>${FLOOR[k].replace('Piso de ', '').replace('Piso ', '')}</option>`).join('')}</select></details>
    <button class="pri cta" style="width:100%;margin-top:12px" data-a="n:bgo">Buscar</button></div>`;
  if (N.msg) h += `<div class="note">${esc(N.msg)}</div>`;
  const R = B.res; if (!R) return h + (B.dir.length ? `<p class="mut">${B.dir.length === 1 ? '1 campo' : B.dir.length + ' campos'} no DAZUM até agora.</p>` : '') + bCtas() + '</main>';
  const L = R.list.filter(x => x.any);
  if (!L.length) return h + `<div class="note" data-hx="1" style="border-left:6px solid var(--acc,#FF5A1F)"><b>Nenhum horário encontrado nessa busca.</b><br>Tente outros dias, uma faixa de horário maior ou outro bairro. O DAZUM está chegando aos campos agora: novos campos entram aqui toda semana.</div>` + bCtas() + '</main>';
  const pts = L.filter(x => x.c.lat != null).map(x => ({id: x.c.id, n: x.c.name, t: [x.c.bairro, x.c.city].filter(Boolean).join(' · '), lat: Number(x.c.lat), lng: Number(x.c.lng)}));
  h += `<h2>${L.length === 1 ? '1 campo' : L.length + ' campos'} com horário</h2>`;
  if (pts.length) h += `<div id="bmap" class="bmap" style="height:260px;border-radius:14px;overflow:hidden;margin:8px 0 12px;background:var(--bg2,#e5e9ef)" data-pts="${esc(JSON.stringify(pts))}"></div>`;
  const sl = (c, q, x, k, near) => `<button class="chip ${near ? '' : 'on'}" style="${near ? 'border-style:dashed' : ''}" data-a="n:bslot" data-c="${esc(c.slug)}" data-q="${q.id}" data-d="${x.d}" data-s="${hm2(x.s)}" data-k="${k}">${hm2(x.s)}${x.pr ? ' · ' + brl(x.pr) : ''}${x.from ? ' · a partir de ' + dBR(x.from).slice(0, 5) : ''}</button>`;
  L.forEach(({c, items}) => {
    h += `<div class="card" id="bc-${c.id}"><div class="pubhd" style="gap:10px">${c.logo_path ? cLogo(c, 48) : `<span class="clogo cl0">${ico('pel', 26)}</span>`}<span class="sp"><b style="font-size:17px">${esc(c.name)}</b><br><small>${esc([c.bairro, c.city].filter(Boolean).join(' · '))}${c.km != null ? ' · ' + kmTxt(c.km) : ''}</small></span></div>
      ${(c.amenities || []).length ? `<div class="bdg" style="margin:6px 0">${c.amenities.map(a => bd(a)).join('')}</div>` : ''}`;
    items.forEach(it => {
      const QS = it.qs.filter(x => x.ok.length || x.near.length || x.wait); if (!QS.length) { h += `<p class="mut" style="margin:8px 0 2px"><b>${esc(it.lbl)}</b> · sem horário nessa faixa</p>`; return; }
      h += `<p style="margin:10px 0 2px"><b>${esc(it.lbl)}</b></p>`;
      QS.forEach(x => {
        h += `<div style="margin:4px 0 6px"><small><b>${esc(x.q.name)}</b> · ${esc(qTags(x.q).join(' · '))}</small><div class="chips" style="margin-top:4px">` +
          (x.ok.length ? x.ok.map(y => sl(c, x.q, y, R.mode, false)).join('') : x.near.length ? `<small class="mut" style="width:100%">Nada nessa faixa. Perto:</small>` + x.near.map(y => sl(c, x.q, y, R.mode, true)).join('') : '') +
          (x.wait && !x.ok.length ? `<button class="chip" data-a="n:bwait" data-c="${esc(c.slug)}" data-q="${x.q.id}" data-d="${x.wait.d || it.d}" data-s="${hm2(x.wait.s)}" data-k="${x.wait.k}" data-m="${x.wait.m || ''}">${hm2(x.wait.s)} ocupado · Tenho interesse</button>` : '') + '</div></div>';
      });
    });
    h += `<div class="row" style="margin-top:8px"><button class="sp" data-a="n:bpage" data-c="${esc(c.slug)}" data-d="${items[0] && (items[0].d || (items[0].qs[0] && items[0].qs[0].ok[0] && items[0].qs[0].ok[0].d)) || ''}">Ver página do campo</button>${mapsHref(c) ? `<a class="lbtn sp" href="${esc(mapsHref(c))}" target="_blank" rel="noopener">Como chegar</a>` : ''}</div></div>`;
  });
  h += `<small class="mut" style="display:block">Toque num horário para pedir ao campo. O campo responde pelo WhatsApp. Horários com borda tracejada estão fora da faixa que você escolheu.</small>`;
  return h + bCtas() + '</main>';
}
// abre a página do campo a partir da busca (já no dia, e com o pedido pronto quando veio de um horário)
function bOpen(d, pre) {
  N.pub = {slug: d.c, day: d.d || today(), dayPicked: !!d.d, month: (d.d || today()).slice(0, 7), fromSearch: true}; N.msg = ''; draw();
  return run(async () => { await loadPub((d.d || today()).slice(0, 7)); const P = N.pub; if (!P || !P.data) return; if (d.d) P.day = d.d;
    const me = N.me || {}; if (!N.f.pr_name && me.nickname) N.f.pr_name = me.full_name || me.nickname; if (!N.f.pr_wa && me.whatsapp) N.f.pr_wa = me.whatsapp;
    if (pre === 'req') { P.req = {q: d.q, d: d.d, s: d.s}; N.f.pr_kind = d.k === 'mensal' ? 'mensal' : 'avulso'; N.f.pr_min = Number(N.f.b_dur) || 60; }
    if (pre === 'wait') P.wait = {q: d.q, d: d.d, s: d.s, k: d.k === 'fixo' ? 'fixo' : 'avulso', m: Number(d.m) || null};
    window.scrollTo(0, 0); });
}
function buscaAct(a, el) {
  const d = el.dataset, B = N.busca, f = N.f;
  switch (a) {
    case 'busca': { const g = N.g, pre = {}; if (g && d.v === 'g') { const t = g.game_time ? String(g.game_time).slice(0, 5) : null; Object.assign(pre, {mode: 'mensal', from: t || '19:00', to: t || '22:00', busca: {wds: g.game_weekday != null ? [Number(g.game_weekday)] : [], kinds: g.field_type ? [String(g.field_type).toLowerCase()] : []}}); }
      N.menu = false; bInit(pre); N.msg = ''; draw(); window.scrollTo(0, 0); return run(loadDir); }
    case 'bx': N.busca = null; N.msg = ''; history.replaceState(null, '', BASE); return draw();
    case 'bmode': f.b_mode = d.v; B.res = null; return draw();
    case 'bday': { const i = B.dates.indexOf(d.v); if (i >= 0) B.dates.splice(i, 1); else { if (B.dates.length >= 7) return toast('Até 7 dias por busca'); B.dates.push(d.v); } return draw(); }
    case 'bcal': { const [y, m] = B.month.split('-').map(Number), x = new Date(Date.UTC(y, m - 1 + Number(d.v), 1)); B.month = x.toISOString().slice(0, 7); return draw(); }
    case 'bwd': { const w = Number(d.v), i = B.wds.indexOf(w); i >= 0 ? B.wds.splice(i, 1) : B.wds.push(w); return draw(); }
    case 'bkind': { const i = B.kinds.indexOf(d.v); i >= 0 ? B.kinds.splice(i, 1) : B.kinds.push(d.v); return draw(); }
    case 'bam': { const i = B.am.indexOf(d.v); i >= 0 ? B.am.splice(i, 1) : B.am.push(d.v); return draw(); }
    case 'bqf': { const i = B.qf.indexOf(d.v); i >= 0 ? B.qf.splice(i, 1) : B.qf.push(d.v); return draw(); }
    case 'bcity': f.b_city = el.value; f.b_bairro = ''; return draw();
    case 'buf': f.b_uf = el.value; f.b_city = ''; f.b_bairro = ''; return draw();
    case 'bgeo': if (B.me) { B.me = null; return draw(); }
      if (!navigator.geolocation) return toast('Seu navegador não informa a localização');
      navigator.geolocation.getCurrentPosition(p => { B.me = {lat: p.coords.latitude, lng: p.coords.longitude}; f.b_uf = ''; f.b_city = ''; f.b_bairro = ''; draw(); toast('Mostrando os mais perto de você'); }, () => toast('Não foi possível pegar a sua localização'), {enableHighAccuracy: false, timeout: 10000, maximumAge: 600000});
      return null;
    case 'bgo': N.msg = ''; return run(async () => { await bSearch(); setTimeout(() => { const e = document.querySelector('#bmap, main h2'); if (e) e.scrollIntoView({behavior: 'smooth', block: 'start'}); }, 80); });
    case 'bslot': return bOpen(d, 'req');
    case 'bwait': return bOpen(d, 'wait');
    case 'bpage': return bOpen(d, null);
  }
  return null;
}
const BUSCA_ACTS = new Set(['busca', 'bx', 'bmode', 'bday', 'bcal', 'bwd', 'bkind', 'bam', 'bqf', 'bcity', 'buf', 'bgeo', 'bgo', 'bslot', 'bwait', 'bpage']);

/* ---------------- integração com o app ---------------- */
window.NV = {
  view() {
    if (N.off) return null;
    if (N.pub) return pubView();
    if (N.busca) return buscaView();
    if (N.v === 'live' && N.live) return liveView();
    if (N.gate === 'loading') return `<main><div class="hero"><img src="icones/icon-192-v2.png" alt="DAZUM" width="96" height="96"><h1>DAZUM</h1><p>Carregando…</p></div></main>`;
    if (N.gate === 'recovery') return recoveryView();
    if (N.gate === 'login') return loginView();
    if (N.gate === 'cadastro') return cadastroView();
    if (N.v === 'perfil') return perfilView();
    if (N.v === 'convite') return conviteView();
    if (N.v === 'grupo') return grupoView();
    if (N.v === 'campo') return campoView();
    if (N.v === 'dono') return ownerView();
    return null;
  },
  home: homeBlock,
  ver: '4.1.2',
  _img: () => N.timg ? N.timg.blob.size : 0,
  _imgB64: async () => N.timg ? await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(N.timg.blob); }) : '',
  uid: () => N.uid,
  act: (a, el) => { act(a, el); },
};

const keep = t => { const k = t.dataset && t.dataset.nd; if (!k) return; const v = t.type === 'checkbox' ? t.checked : t.value;
  if (k.startsWith('q_fx.')) { const [, i, fld] = k.split('.'); if (N.f.q_fx && N.f.q_fx[i]) N.f.q_fx[i][fld] = v; return; }
  if (k.startsWith('cfe.')) { if (N.cfe) N.cfe[k.slice(4)] = v; return; }
  if (k.startsWith('hr.')) { const [, sc, i, j, x] = k.split('.'), H = sc === 'c' ? N.f.c_hours : N.f.q_hours; if (H && H[i] && H[i][j]) H[i][j][x] = v; if (sc === 'c') { N.f.c_hours_j = JSON.stringify(N.f.c_hours); updSave(); } return; }
  if (k.startsWith('cwf.')) { if (N.cwfit) { N.cwfit[k.slice(4)] = v; if (t.tagName === 'SELECT' || t.type === 'date') draw(); } return; }
  if (k.startsWith('ced.')) { if (N.ced) { N.ced[k.slice(4)] = v; if (k === 'ced.group_id' || k === 'ced.day') draw(); } return; }
  if (k.startsWith('pf.')) N.pf[k.slice(3)] = v; else if (k.startsWith('ee.')) N.ee[k.slice(3)] = v; else if (k.startsWith('rf.')) N.rf[k.slice(3)] = v;
  else if (k.startsWith('fe.')) { N.fe[k.slice(3)] = v; if (t.type === 'checkbox' || t.tagName === 'SELECT') draw(); else { const b = document.querySelector('[data-a="n:fincfg"]'), dt = N.fe0 !== JSON.stringify(Object.assign({}, N.fe, {lk: undefined})); if (b) { b.disabled = !dt; b.classList.toggle('pri', dt); b.textContent = dt ? 'Salvar configurações' : '✓ Salvo'; } } return; }
  else N.f[k] = v;
  if (k === 'ranking_open') { N.f.rank_monthly = false; updSave(); return draw(); }
  updSave(); if (k === 'ee.member_id' || k === 'ee.kind' || k === 'c_prepay') draw(); };
document.addEventListener('input', e => keep(e.target));
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.ch) { act(e.target.dataset.ch, e.target); return; }
  const t = e.target; keep(t);
  if (t.dataset && t.dataset.nf) { onFile(t.dataset.nf, t.files[0]); t.value = ''; }
  if (t.dataset && t.dataset.np === 'sel') { N.pid = t.value; N.pform = null; N.pa = null; run(loadPres); }
  if (t.dataset && t.dataset.np === 'wimp' && N.wim) { const fl = t.files && t.files[0]; t.value = ''; if (!fl || !/^image\//.test(fl.type)) { if (fl) toast('Escolha uma imagem'); }
    else { const S = N.wim, u = URL.createObjectURL(fl), im = new Image(); im.onload = () => { if (N.wim !== S) return URL.revokeObjectURL(u); if (S.purl) URL.revokeObjectURL(S.purl); S.photo = im; S.purl = u; S.crop = null; wimGen().then(() => { if (N.wim === S && S.photo === im) act('wimcrop', {dataset: {}}); }); }; im.onerror = () => toast('Não foi possível abrir a foto'); im.src = u; } }
  if (t.dataset && t.dataset.np === 'phy') { N.hy = t.value; N.hm = ''; draw(); }
  if (t.dataset && t.dataset.np === 'phm') { N.hm = t.value; draw(); }
  if (t.dataset && t.dataset.np === 'nt') { N.nt = Number(t.value); draw(); }
  if (t.dataset && t.dataset.np === 'pushk') { const k = t.dataset.k, on = t.checked; run(() => setPushPref(k, on)); }
  if (t.dataset && t.dataset.np === 'fmes') { N.fmes = t.value; N.fx = null; draw(); }
  if (t.dataset && t.dataset.np === 'fxm') { N.fxm = t.value; N.fx = null; draw(); }
  if (t.dataset && t.dataset.np === 'pmf') { N.pmf = t.value; N.plim = 5; draw(); }
  if (t.dataset && t.dataset.np === 'swinj') { N.lsw = Object.assign({}, N.lsw, {inj: t.checked}); return; }
  if (t.dataset && t.dataset.np === 'absy') { N.ay = t.value; draw(); }
  if (t.dataset && t.dataset.np === 'absm') { N.am = t.value; draw(); }
  if (t.dataset && t.dataset.np === 'relm') { N.relm = t.value; N.rlcf = false; draw(); }
  if (t.dataset && t.dataset.np === 'rkp') { if (N.rk === 'mes') N.rm = t.value; else N.ry = t.value; draw(); }
  if (t.dataset && t.dataset.np === 'rdm') rodCfg().mins = Number(t.value) || 10;
  if (t.dataset && t.dataset.np === 'rdg') rodCfg().goals = Number(t.value) || 2;
  if (t.dataset && t.dataset.np === 'rdgon') rodCfg().gon = t.checked;
  if (t.dataset && t.dataset.np === 'lmode' && N.live && !N.live.start) { N.live.mode = t.value; saveLive(); pushQ({t: 'm', row: liveRow()}); draw(); }
  if (t.dataset && t.dataset.np === 'lcounts' && N.live) { N.live.counts = t.checked; saveLive(); pushQ({t: 'm', row: liveRow()}); }
  if (t.dataset && t.dataset.np === 'tcor') { const p = N.pel.find(x => x.id === N.pid), C = p.colors.map(c => Object.assign({}, c)); C[Number(t.dataset.t)] = {n: 'Personalizado', c: t.value}; run(() => saveTeams(p, p.teams, C, p.ordem)); }
  if (t.dataset && t.dataset.np === 'pos') run(async () => { const r = await N.sb.rpc('admin_presence', {p_pelada: N.pid, p_member: t.dataset.id, p_status: null, p_position: t.value}); if (r.error) throw r.error; await loadPres(); });
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'lp' || e.target.id === 'le') && N.gate === 'login') { const b = document.querySelector('[data-a="n:signin"],[data-a="n:signup"],[data-a="n:reset"]'); b && b.click(); } });

function init() {
  const q = new URLSearchParams(location.search), code = q.get('convite');
  if (code) localStorage.setItem('dazum-convite', code.slice(0, 40));
  const lv0 = (q.get('aovivo') || '').replace(/\D/g, '').slice(0, 6); if (lv0.length === 6) { N.mode = 'dev'; N.f = Object.assign(N.f || {}, {dcode: lv0}); }
  const gq = q.get('g'); if (gq && /^[0-9a-f-]{36}$/i.test(gq)) N.openG = gq;
  const cc0 = q.get('c'); if (cc0 && /^[0-9a-f-]{36}$/i.test(cc0)) N.openC = cc0;
  const cq0 = (q.get('campo') || '').toLowerCase(); if (/^[a-z0-9-]{3,40}$/.test(cq0)) N.pub = {slug: cq0, day: null, link: true};
  if (!N.pub && q.has('campos')) bInit({busca: {link: true}});
  pushCheck().then(() => { if (N.uid) draw(); });
  if (!window.supabase || !window.supabase.createClient) { N.off = true; N.gate = null; draw(); return; }
  N.sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce'}});
  N.skip = false; localStorage.removeItem('dazum-skip');   // uso sem conta foi descontinuado
  if (N.pub) loadPub().then(draw, draw);
  if (N.busca) loadDir().then(draw, draw);
  let cur = null;
  N.sb.auth.onAuthStateChange((ev, s) => {
    setTimeout(async () => {
      if (ev === 'PASSWORD_RECOVERY') { N.gate = 'recovery'; N.f = {}; draw(); return; }
      if (!s) { if (cur || N.gate === 'loading') { cur = null; Object.assign(N, {uid: null, me: null, groups: [], v: null, g: null}); N.gate = N.skip ? null : 'login'; N.f = {}; draw(); } return; }
      if (s.user.id === cur) return;
      cur = s.user.id;
      if (location.search) history.replaceState(null, '', location.pathname + (N.pub && N.pub.link ? '?campo=' + N.pub.slug : N.busca && N.busca.link ? '?campos' : '') + location.hash);
      try { await afterLogin(s.user); N.offline = false; } catch (e) { fail(e, 'Sem conexão com a nuvem agora. Partidas em andamento continuam funcionando.'); N.gate = null; N.uid = s.user.id; N.offline = true; }
      flush();
      draw();
    }, 0);
  });
}
init();
})();
