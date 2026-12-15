/* Código común de las tres apps. Cada index.html define window.APP = 'planta' | 'cambios' | 'personal'. */
const APPS={
  planta:  {tabs:['planta','admin'],def:'planta',tv:[],notif:['plpend','planta'],adm:['plpend','cuentas','planta','permisos']},
  cambios: {tabs:['turnos','equipo','admin'],def:'turnos',tv:['mes','cuad'],notif:['camb','aus','avisos','jefe'],adm:['pills','cpend','cuentas','usuarios','correos','chist','permisos']},
  personal:{tabs:['turnos','variables','nomina'],def:'turnos',tv:['mes','anio'],notif:[],adm:[]}
};
const APP=APPS[window.APP]?window.APP:'planta',A=APPS[APP];

/* Selector de apps: botón de cuadrícula en la barra superior para pasar de una app a otra. */
(function(){
  const S=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const L=[['planta','Planta','Equipos, válvulas, croquis y teléfonos',S('<path d="M3 20V9l6 3V9l6 3V5h3v15z"/><path d="M3 20h18"/>')],
    ['cambios','Turnos','Tu mes, los 7 turnos y el equipo: cambios, vacaciones, permisos y art. 13',S('<path d="M7 7h11l-3-3M17 17H6l3 3"/>')],
    ['personal','Mi espacio','Tu turno, variables y nómina',S('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-3.6 3.8-5.5 7-5.5s6 1.9 7 5.5"/>')]];
  const r=document.querySelector('.ab-r');if(!r)return;
  const b=document.createElement('button');b.type='button';b.className='icb';b.id='apps';b.setAttribute('aria-label','Cambiar de app');b.setAttribute('aria-haspopup','true');b.setAttribute('aria-expanded','false');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>';
  r.prepend(b);let m=null;
  const close=()=>{if(m){m.remove();m=null;b.setAttribute('aria-expanded','false')}};
  b.onclick=e=>{e.stopPropagation();if(m){close();return}
    m=document.createElement('nav');m.className='apps-m';m.setAttribute('aria-label','Apps');
    m.innerHTML=L.filter(([k])=>k===APP||!window.NUBE||!NUBE.tieneApp||NUBE.tieneApp(k)).map(([k,n,d,i])=>`<a href="../${k}/" ${k===APP?'aria-current="page"':''}><i>${i}</i><span><b>${n}</b><small>${d}</small></span></a>`).join('')+
      `<hr><a href="../"><i>${S('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>')}</i><span><b>Inicio</b><small>Portada con las tres apps</small></span></a>`;
    document.body.append(m);b.setAttribute('aria-expanded','true');const cur=m.querySelector('[aria-current]')||m.querySelector('a');cur.focus()};
  document.addEventListener('click',e=>{if(m&&!m.contains(e.target))close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m){close();b.focus()}});
})();
const CAL=["___I__MMTTNNN_RRRRRRRIMMTTTNN__","FFFFF__MMMTTNNCCCCC__IIIMMTT___","NNN_RRRRRRRIMMTTTNN__III____MMM","TTNNCCCCC__IIIMMTTNNN_RRRRRRRI_","MMTTTNN__IIIII__MMMTTNNCCCCC__I","IIMMTTNNN_RRRRRRRIMMTTTNN__III_","II__MMMTTNNCCCCC__IIIMMTTNNN_RR","RRRRRIMMTTTNN__IIIII__MMMTTNNCC","CCC__IIIMMTTNNN_RRRRRRR_MMTTTN_","N__FFFFF__MMMTTNNCCCCC__IIIMMTT","NNN_RRRRRRRIMMTTTNN__IIIII__MM_","MTTNNCCCCC__IIIMMTTNNN_RRRRRRR_"];
let YEAR=2027;
const YEARS=[2026,2027,2028];
/* ciclo de 7 semanas del Turno 3, derivado del cuadrante 2027 (día 0 = 1 ene 2027) */
const CYCLE="C__IIIMMTTNNN_RRRRRRRIMMTTTNN__IIIII__MMMTTNNCCCC";
const BASE0=Date.UTC(2027,0,1);
/* desfase de cada turno de operación en el ciclo (cuadrante oficial 2027) */
const OFF={1:21,2:42,3:0,4:7,5:35,6:14,7:28};
function teamCode(t,m,d){if(t===3&&YEAR===2027)return CAL[m][d-1];
  const n=Math.round((Date.UTC(YEAR,m,d)-BASE0)/864e5);const c=CYCLE[(((n+OFF[t])%49)+49)%49];
  return 'IC'.includes(c)&&isFest(m,d)?'_':c}
function baseCode(m,d){return teamCode(TEAM,m,d)}
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
/* calendario laboral oficial de C.N. Vandellòs II (mes 0 = enero) */
const FEST_EMPRESA={2027:{'0-1':'Año Nuevo','0-5':'Fiesta convenio ANAV','0-6':'Reyes','2-25':'Fiesta convenio ANAV','2-26':'Viernes Santo','2-29':'Lunes de Pascua','4-1':'Fiesta del Trabajo','5-24':'Sant Joan','5-25':'Fiesta sustitutoria','7-13':'Fiesta convenio ANAV','7-15':'Asunción','7-16':'Fiesta local','8-10':'Fiesta sustitutoria','8-11':'Diada de Catalunya','8-24':'Fiesta local','9-11':'Fiesta convenio ANAV','9-12':'Fiesta Nacional de España','10-1':'Todos los Santos','11-6':'Día de la Constitución','11-7':'Fiesta sustitutoria','11-8':'Inmaculada Concepción','11-24':'Fiesta convenio ANAV','11-25':'Navidad','11-26':'Sant Esteve','11-31':'Fiesta convenio ANAV'}};
function festNac(y){if(FEST_EMPRESA[y])return FEST_EMPRESA[y];
  const o={'0-1':'Año Nuevo','0-6':'Reyes','4-1':'Fiesta del Trabajo','5-24':'Sant Joan','7-15':'Asunción','8-11':'Diada de Catalunya','9-12':'Fiesta Nacional de España','10-1':'Todos los Santos','11-6':'Día de la Constitución','11-8':'Inmaculada Concepción','11-25':'Navidad','11-26':'Sant Esteve'};
  const e=easter(y),vs=new Date(e),lp=new Date(e);vs.setDate(e.getDate()-2);lp.setDate(e.getDate()+1);
  o[vs.getMonth()+'-'+vs.getDate()]='Viernes Santo';o[lp.getMonth()+'-'+lp.getDate()]='Lunes de Pascua';return o}
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const LEG={M:"Mañana",T:"Tarde",N:"Noche",R:"Retén",I:"Jornada intensiva",C:"Compensación",F:"Formación",V:"Vacaciones",P:"Permiso/otros","_":"Libre"};
const HORAS={M:8,T:8,N:8,I:7.4167,F:7.4167};
const HOR={M:'06:00 – 14:00',T:'14:00 – 22:00',N:'22:00 – 06:00'};

/* almacenamiento local, tolerante a fallos */
const LOCAL_ONLY=['tab','sub','year','rec_electri','rec_valvulas','rec_telefonos'];
const cloud={db:null,uid:null,t:{},state:'local'};
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){} if(!LOCAL_ONLY.includes(k))cloud.push(k,v)}};
cloud.push=function(k,v){ if(!this.db)return; clearTimeout(this.t[k]);
  this.t[k]=setTimeout(async()=>{try{await this.db.doc('data/users/'+this.uid+'/'+k).set({v:JSON.stringify(v)});this.state='ok'}catch(e){this.state='error'}setSync()},600)};
function setSync(){const e=$('#syncst');if(e)e.textContent=cloud.state==='ok'?'guardado en la nube':cloud.state==='error'?'error al guardar':cloud.db?'sincronizado':'solo este dispositivo'}
/* imágenes */
const imgMap={}; const byBase={}; const NSH=20; const shardData={};
const slug=x=>String(x).toLowerCase().replace(/[^a-z0-9_\-]/g,'_');
function keyFor(dir,base){return slug(dir)+'|'+slug(base)}
function keyOfPath(p){const a=String(p).split('/');const base=a[a.length-1].replace(/\.[^.]+$/,'');return {k:keyFor(a.length>1?a[a.length-2]:'',base),b:slug(base)}}
const shardOf=k=>{let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))%NSH;return 's'+h};
function addImg(k,id){imgMap[k]=id;const b=k.split('|')[1];if(!byBase[b])byBase[b]=id}
function imgId(p){if(!p)return null;const {k,b}=keyOfPath(p);return imgMap[k]||byBase[b]||null}
function imgBtn(p,label){if(!p)return '';const id=imgId(p);const n=String(p).split('/').pop();
  return id?`<button class="chip" data-img="${esc(id)}" data-cap="${esc(label+' · '+n)}">Ver ${label}</button>`:`<span class="noimg">${label}: ${esc(n)} (sin imagen)</span>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-img]');if(!b)return;openImg(b.dataset.img,b.dataset.cap)});
function openImg(id,cap){const o=el(`<div id="ov"><div class="bar"><span>${esc(cap)}</span><button>Cerrar</button></div><div class="pane"><img alt="${esc(cap)}" src="${NUBE.BLANK}" data-blob="${esc(id)}"></div></div>`);
  document.body.append(o);const close=()=>{o.remove();document.removeEventListener('keydown',kd)};const kd=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',kd);
  o.querySelector('button').onclick=close;o.querySelector('img').onclick=()=>o.classList.toggle('zoom')}
async function initCloud(){
  try{
    const [user,db]=await Promise.all([claude.use('user'),claude.use('db')]);
    if(!db||!user)return; cloud.uid=await user.id(); if(!cloud.uid)return; cloud.db=db; DEK=true; cloud.user=user; subCambios();
    const done=(async()=>{
      let snap;try{snap=await db.collection('data/users/'+cloud.uid).get()}catch(e){snap={docs:[]}} const remote={};
      snap.docs.forEach(d=>{try{remote[d.id]=JSON.parse(d.data().v)}catch(e){}});
      for(const k in remote){try{localStorage.setItem(k,JSON.stringify(remote[k]))}catch(e){}}
      const ed=remote['edits'+YEAR]; if(ed)edits=ed; if(remote['fest'+YEAR])festOv=remote['fest'+YEAR]; if(remote.team){TEAM=remote.team;VIEW=TEAM} if(remote.puesto)PUESTO=remote.puesto;
      try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&!LOCAL_ONLY.includes(k)&&!(k in remote)&&/^(edits|nom|var|prices|fest|team|puesto|fav_|nseen)/.test(k))cloud.push(k,JSON.parse(localStorage.getItem(k)))}}catch(e){}
      const sh=await db.collection('imgmap').get(); imgRaw=sh.docs.map(d=>({id:d.id,v:d.data()||{}}));
      try{const so=await db.collection('plantaov').get();ovRaw=so.docs.map(d=>({id:d.id,v:d.data()||{}}))}catch(e){} await loadImgs();
    })();
    await Promise.race([done,new Promise((_,rej)=>setTimeout(()=>rej('t'),10000))]);
    cloud.state='ok'; go(tab);
  }catch(e){cloud.db=cloud.db}
}

const $=s=>document.querySelector(s);
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=n=>n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

let data={}, tab=store.get('tab_'+APP,A.def), sub=store.get('sub','electri');
let TEAM=store.get('team',3), VIEW=TEAM, PUESTO=store.get('puesto','');
const PUESTOS=['Auxiliar Mecánico A','Auxiliar Mecánico B','Auxiliar Mecánico C','Auxiliar Mecánico D','Auxiliar Eléctrico','Supervisor de Auxiliares','Jefe de Equipo'];
YEAR=(()=>{const y=store.get('year',null);if(YEARS.includes(y))return y;const n=new Date().getFullYear();return YEARS.includes(n)?n:2027})();
const fkey=()=>'fest'+YEAR;
let festOv=store.get(fkey(),{});
function festName(m,d){const k=m+'-'+d,o=festOv[k];if(o===false)return '';if(typeof o==='string')return o;return festNac(YEAR)[k]||''}
const isFest=(m,d)=>!!festName(m,d);
const isWE=(m,d)=>{const w=new Date(YEAR,m,d).getDay();return w===0||w===6};
function festList(){const out=[];for(let m=0;m<12;m++)for(let d=1;d<=dim(m);d++){const n=festName(m,d);if(n)out.push({m,d,n,own:festOv[m+'-'+d]!==undefined})}return out}
function toggleFest(m,d){const k=m+'-'+d,nac=festNac(YEAR)[k];
  if(isFest(m,d)){if(nac)festOv[k]=false;else delete festOv[k]}else{if(nac)delete festOv[k];else festOv[k]='Festivo local'}
  store.set(fkey(),festOv)}
function ponerAnio(y){YEAR=y;store.set('year',y);edits=store.get('edits'+YEAR,{});festOv=store.get(fkey(),{});const ys=$('#ysel');if(ys)ys.value=String(y)}
function setYear(y){ponerAnio(y);
  const n=new Date(),cm=n.getFullYear()===YEAR?n.getMonth():0;mon=cm;nm=cm;vm=cm;sel=null;vd=null;go(tab)}
/* Flechas de mes de todos los calendarios: de diciembre pasa a enero del año siguiente y de enero a
   diciembre del anterior, dentro de los años que tiene la app. Devuelve la función para moverse (para deslizar). */
function navMes(get,set,pinta){
  const ir=d=>{let m=get()+d,y=YEAR;if(m>11){m=0;y++}else if(m<0){m=11;y--}
    if(!YEARS.includes(y))return;const cambia=y!==YEAR;if(cambia)ponerAnio(y);set(m);pinta(cambia)};
  const pv=$('#pv'),nx=$('#nx');
  if(pv){pv.onclick=()=>ir(-1);pv.disabled=get()===0&&YEAR===YEARS[0]}
  if(nx){nx.onclick=()=>ir(1);nx.disabled=get()===11&&YEAR===YEARS[YEARS.length-1]}
  return ir}
async function copyText(txt,btn,box){let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(e){}
  if(ok){const t=btn.textContent;btn.textContent='Copiado ✓';setTimeout(()=>btn.textContent=t,1800);if(box)box.innerHTML='';return}
  if(box){box.innerHTML='<div class="copybox"><p class="note">Tu navegador no deja copiar automáticamente. Selecciona todo el texto y cópialo.</p><textarea readonly></textarea></div>';const ta=box.querySelector('textarea');ta.value=txt;ta.focus();ta.select()}}
const nx=x=>String(x).replace('.',',');
async function load(name){ if(data[name])return data[name]; if(!DEK)return null; try{data[name]=await NUBE.planta(name);applyOv(name)}catch(e){data[name]=null} return data[name]}
/* ---- cifrado de Planta: los datos van cifrados (AES-GCM); la clave de datos se guarda envuelta con la contraseña en cfg/planta ---- */
let DEK=null,DEKraw=null,imgRaw=[],migrated=false;
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const ub64=u=>{u=new Uint8Array(u);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
async function setDEK(raw){DEKraw=new Uint8Array(raw);DEK=await crypto.subtle.importKey('raw',DEKraw,'AES-GCM',false,['encrypt','decrypt'])}
async function decJSON(o){const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(o.iv)},DEK,b64(o.ct));
  return JSON.parse(await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
async function encStr(str){return str}
async function decStr(o){return typeof o==='string'?o:''}
async function getCfg(){const sn=await cloud.db.collection('cfg').get();const d=sn.docs.find(x=>x.id==='planta');return d?d.data():null}
async function kekFrom(pw,c){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(c.salt),iterations:c.it,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function unlock(pw){const c=await getCfg();if(!c)throw new Error('nocfg');const kek=await kekFrom(pw,c);
  await setDEK(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(c.iv)},kek,b64(c.w)))}
async function rewrap(pw){const c={salt:ub64(crypto.getRandomValues(new Uint8Array(16))),it:600000};const kek=await kekFrom(pw,c);
  const iv=crypto.getRandomValues(new Uint8Array(12));c.iv=ub64(iv);c.w=ub64(await crypto.subtle.encrypt({name:'AES-GCM',iv},kek,DEKraw));await cloud.db.doc('cfg/planta').set(c)}
async function loadImgs(){if(!DEK)return;await loadOv();refreshPro();for(const {id,v} of imgRaw){let m;if(v.x){try{m=JSON.parse(await decStr(v.x))}catch(e){continue}}else m=v.m||{};
  shardData[id]={...m};for(const k in m)addImg(k,m[k])}
  if(!migrated&&cloud.user&&await cloud.user.canEdit().catch(()=>false)){migrated=true;
    for(const it of imgRaw)if(it.v.m&&!it.v.x){try{const x=await encStr(JSON.stringify(it.v.m));await cloud.db.doc('imgmap/'+it.id).set({x});it.v={x}}catch(e){}}}}
function lockPlanta(){DEK=null;DEKraw=null;data={};for(const k in imgMap)delete imgMap[k];for(const k in byBase)delete byBase[k];try{localStorage.removeItem('plk')}catch(e){}plantaView()}

function lockView(){const v=$('#view');$('#sub').textContent='';v.innerHTML=NUBE.lockHTML();NUBE.mountLock(v)}

/* ============ PLANTA ============ */
function plantaView(){
  const v=$('#view'); $('#title').textContent='Equipos de planta';
  if(!DEK){lockView();return}
  v.innerHTML=`<div class="seg" role="tablist">
    <button data-s="electri" aria-selected="${sub==='electri'}">Eléctrico</button>
    <button data-s="valvulas" aria-selected="${sub==='valvulas'}">Válvulas</button>
    <button data-s="telefonos" aria-selected="${sub==='telefonos'}">Teléfonos</button></div><div id="psub"></div>`;
  v.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{sub=b.dataset.s;store.set('sub',sub);plantaView()});
  ({electri:electriView,valvulas:valvView,telefonos:telView})[sub]();
  v.append(el('<div class="adm" id="adm"></div>')); admView();
}
async function admView(){
  const box=$('#adm'); if(!box)return; const n=Object.keys(imgMap).length;
  const assets=window.claude?await claude.use('assets').catch(()=>null):null;
  box.innerHTML=`<h3>Imágenes de croquis</h3><div class="meta">${n} imágenes cargadas${cloud.db?'':' · inicia sesión para verlas'}.</div><div class="sync" id="syncst"></div>
   ${isAdmin?'<div class="btns"><button id="badm">Usuarios y permisos</button></div>':''}`;
  setSync(); if($('#badm'))$('#badm').onclick=()=>go('admin');
  if(cloud.db){const ob=el('<div class="offbox" id="offbox"></div>');box.append(ob);
    const fotos=[];for(const l in OV)for(const i in OV[l])(OV[l][i].f||[]).forEach(x=>fotos.push(x));
    NUBE.offlineUI(ob,[...Object.values(imgMap),...fotos])}
  if(!assets||!cloud.db||!isAdmin){box.append(el('<p class="note">Solo un administrador puede subir imágenes y datos de planta.</p>'));return}
  box.append(el(`<div><p class="note" style="margin-top:8px">Elige la carpeta de tu PC que contiene las subcarpetas (Croquis_Images, TEI_Images, Ubicaciones_Images, Telefonos_Images). Se suben una sola vez, los .bmp se convierten a .jpg y se enlazan por nombre de archivo.</p>
   <input id="fdir" type="file" webkitdirectory multiple style="display:none"><input id="ffil" type="file" accept="image/*" multiple style="display:none">
   <div class="btns"><button id="bdir">Subir carpeta</button><button id="bfil">Subir archivos sueltos</button><button id="bchk">Comprobar qué falta</button><button id="bdat">Cargar datos de planta (JSON)</button></div><input id="fdat" type="file" accept=".json,application/json" multiple style="display:none">
   <div class="prog" id="pg" hidden><i></i></div><div class="meta" id="pgt"></div><div id="rep" class="meta" style="margin-top:6px"></div></div>`));
  $('#bdir').onclick=()=>$('#fdir').click(); $('#bfil').onclick=()=>$('#ffil').click();
  $('#fdir').onchange=e=>subir([...e.target.files],assets); $('#ffil').onchange=e=>subir([...e.target.files],assets);
  $('#bchk').onclick=comprobar;
  $('#bdat').onclick=()=>$('#fdat').click();
  $('#fdat').onchange=async e=>{const t=$('#pgt');t.textContent='Cargando datos…';let m;try{m=await NUBE.subirPlanta([...e.target.files])}catch(err){m='No se pudieron cargar: '+(err.message||err)}e.target.value='';data={};alert(m);plantaView()};
}
async function aJpg(f){
  const url=URL.createObjectURL(f);
  try{const im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=url});
    const sc=Math.min(1,2200/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*sc);c.height=Math.round(im.naturalHeight*sc);
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    return await new Promise(ok=>c.toBlob(ok,'image/jpeg',.85))}finally{URL.revokeObjectURL(url)}
}
async function subir(files,assets){
  const imgs=files.filter(f=>/\.(bmp|jpe?g|png|gif|webp)$/i.test(f.name)); const pg=$('#pg'),bar=$('#pg i'),t=$('#pgt');
  const todo=imgs.map(f=>{const parts=(f.webkitRelativePath||f.name).split('/');const base=parts[parts.length-1].replace(/\.[^.]+$/,'');return {f,k:keyFor(parts.length>1?parts[parts.length-2]:'',base)}}).filter(x=>!imgMap[x.k]);
  if(!todo.length){t.textContent='No hay imágenes nuevas.';return}
  pg.hidden=false;let done=0,fail=[];const dirty=new Set();
  const flush=async()=>{for(const sh of [...dirty]){try{await cloud.db.doc('imgmap/'+sh).set({x:await encStr(JSON.stringify(shardData[sh]))})}catch(e){fail.push('guardado '+sh)}}dirty.clear()};
  let i=0;const worker=async()=>{while(i<todo.length){const {f,k}=todo[i++];
    try{const b=/\.(bmp)$/i.test(f.name)||f.size>3e6?await aJpg(f):f;const r=await assets.upload(b);addImg(k,r.id);const sh=shardOf(k);(shardData[sh]=shardData[sh]||{})[k]=r.id;dirty.add(sh)}
    catch(e){fail.push(f.name)}
    done++;bar.style.width=(100*done/todo.length)+'%';t.textContent=`Subiendo ${done} de ${todo.length}…`;
    if(dirty.size&&done%15===0)await flush()}};
  await Promise.all([worker(),worker(),worker()]); await flush();
  t.textContent=`Listo: ${todo.length-fail.length} subidas${fail.length?`, ${fail.length} con error (${fail.slice(0,5).join(', ')}…)`:''}.`;
  plantaView();
}
async function comprobar(){
  const out=$('#rep');out.textContent='Comprobando…';
  const [e,v,t]=await Promise.all([load('electri'),load('valvulas'),load('telefonos')]);
  if(!e||!v||!t){out.textContent='Primero carga los datos de planta (JSON).';return}
  const refs=new Set();const add=p=>{if(p)refs.add(p)};
  e.forEach(r=>{add(r[16]);add(r[17])});v.forEach(r=>{add(r[6]);add(r[8])});t.forEach(r=>add(r[2]));
  const miss=[...refs].filter(p=>!imgId(p));
  out.innerHTML=`${refs.size-miss.length} de ${refs.size} imágenes referenciadas están subidas.`+(miss.length?`<br>Faltan, por ejemplo: ${miss.slice(0,12).map(p=>esc(p.split('/').pop())).join(', ')}`:'')}
function listUI(root,cfg){
  const {items,filters,render,placeholder,searchOf,limit=60,state,needQuery,rec,fid}=cfg;
  const fkey='fav_'+rec.replace('rec_',''),favs=()=>store.get(fkey,[]);
  const nAct=()=>filters.filter(f=>state[f.key]).length;
  root.innerHTML=`<div class="sbar"><input id="q" type="search" placeholder="${placeholder}" value="${esc(state.q||'')}" aria-label="Buscar" enterkeyhint="search" autocomplete="off"><button class="fbtn" id="ftg" aria-expanded="${nAct()>0}">Filtros${nAct()?`<span class="badge">${nAct()}</span>`:''}</button></div>
  <div class="recent" style="margin-top:8px"><button id="fvb" class="fvb" aria-pressed="${!!state.fav}">★ Favoritos <span id="fvn"></span></button></div>
  <div class="filters" id="fl" ${nAct()?'':'hidden'}>${filters.map(f=>`<select data-f="${f.key}" aria-label="${f.label}"><option value="">${f.label}: todos</option>${f.opts.map(o=>`<option ${state[f.key]===String(o)?'selected':''}>${esc(o)}</option>`).join('')}</select>`).join('')}</div>
  <div class="count" id="cnt"></div><div id="rc"></div><div class="list" id="lst"></div><div id="mr"></div>`;
  let shown=limit;
  const recents=()=>store.get(rec,[]);
  const paintFav=()=>{const n=favs().length;$('#fvn').textContent=n?'('+n+')':''};
  const run=()=>{
    const q=norm(state.q||'').split(/\s+/).filter(Boolean);
    const l=$('#lst'); l.innerHTML='';
    const idle=needQuery&&!q.length&&!nAct()&&!state.fav;
    if(idle){
      $('#cnt').textContent='';
      const r=recents();
      $('#rc').innerHTML=r.length?`<div class="recent"><span class="meta">Recientes</span>${r.map(x=>`<button data-r="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:'';
      $('#mr').innerHTML='';
      l.innerHTML=`<div class="empty"><b>Escribe para buscar</b>Por válvula (AB47A), cubículo (X-2-1), TEI o texto de las observaciones.</div>`;
      $('#rc').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{state.q=b.dataset.r;$('#q').value=state.q;run()});
      return}
    $('#rc').innerHTML='';
    const FV=favs();const res=items.filter(it=>(!state.fav||FV.includes(fid(it)))&&filters.every(f=>!state[f.key]||String(f.get(it))===state[f.key])&&q.every(t=>searchOf(it).includes(t)));
    $('#cnt').textContent=res.length.toLocaleString('es-ES')+' resultado'+(res.length==1?'':'s');
    if(!res.length)l.innerHTML='<div class="empty"><b>Sin resultados</b>Prueba con menos letras o quita algún filtro.</div>';
    res.slice(0,shown).forEach(it=>{const n=el(render(it));if(cfg.open){n.classList.add('tap');n.tabIndex=0;n.setAttribute('role','button');n.onclick=e=>{if(e.target.closest('button,a'))return;cfg.open(it)};n.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target===n){e.preventDefault();cfg.open(it)}}}if(fid){const id=fid(it),on=FV.includes(id),b=document.createElement('button');b.className='star';b.type='button';b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Quitar de favoritos':'Añadir a favoritos');b.textContent=on?'★':'☆';
      b.onclick=()=>{const F=favs();const i=F.indexOf(id);if(i>=0)F.splice(i,1);else F.unshift(id);store.set(fkey,F.slice(0,200));const o=i<0;b.textContent=o?'★':'☆';b.setAttribute('aria-pressed',o);paintFav()};const h=n.querySelector('.head');h&&h.append(b)}l.append(n)});
    l.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{state.q=b.dataset.go;state.reset();listUI(root,cfg);window.scrollTo(0,0)});
    $('#mr').innerHTML=res.length>shown?`<button class="more">Mostrar ${Math.min(limit,res.length-shown)} más (${res.length-shown} restantes)</button>`:'';
    const m=$('#mr button'); if(m) m.onclick=()=>{shown+=limit;run()};
  };
  const saveRec=()=>{const v=(state.q||'').trim();if(v.length<2)return;store.set(rec,[v,...recents().filter(x=>x!==v)].slice(0,6))};
  $('#q').oninput=e=>{state.q=e.target.value;shown=limit;run()};
  $('#fvb').onclick=()=>{state.fav=!state.fav;$('#fvb').setAttribute('aria-pressed',!!state.fav);shown=limit;run()};paintFav();
  $('#q').onchange=saveRec; $('#q').onsearch=saveRec;
  $('#ftg').onclick=()=>{const f=$('#fl');f.hidden=!f.hidden;$('#ftg').setAttribute('aria-expanded',!f.hidden)};
  root.querySelectorAll('select').forEach(sel=>sel.onchange=()=>{state[sel.dataset.f]=sel.value;shown=limit;listUIKeep()});
  const listUIKeep=()=>{const q=state.q;const open=!$('#fl').hidden;listUI(root,cfg);if(open){$('#fl').hidden=false;$('#ftg').setAttribute('aria-expanded','true')}};
  run();
}
const uniq=(a)=>[...new Set(a.filter(x=>x!==''))].sort((x,y)=>String(x).localeCompare(String(y),'es',{numeric:true}));
const pst={electri:{},valvulas:{},telefonos:{}};
for(const k in pst){pst[k].reset=function(){for(const x in this)if(x!=='reset'&&x!=='q'&&x!=='fav')delete this[x]}}

async function electriView(){
  const root=$('#psub'); root.textContent='Cargando…';
  const d=await load('electri'); if(!d){root.textContent='No se pudieron cargar los datos eléctricos.';return}
  $('#sub').textContent=d.length+' equipos';
  listUI(root,{items:d,state:pst.electri,placeholder:'Buscar cuadro, barra, CCM, zona… (ej. 4B5, S-1-14)',
    searchOf:r=>norm(r.slice(1,16).join(' ')),
    filters:[{key:'ed',label:'Edificio',get:r=>r[4],opts:uniq(d.map(r=>r[4]))},{key:'sis',label:'Sistema',get:r=>r[1],opts:uniq(d.map(r=>r[1]))},{key:'pl',label:'Planta (cota)',get:r=>r[5],opts:uniq(d.map(r=>r[5]))}],
    rec:'rec_electri',fid:r=>String(r[3]),open:r=>openFicha('electri',r),
    render:r=>{
      const from=[r[7],r[8],r[9]].filter(Boolean), to=[r[10],r[11],r[12],r[13],r[14]].filter(Boolean);
      const ch=(a)=>a.map(x=>`<button class="chip" data-go="${esc(x)}">${esc(x)}</button>`).join('');
      const imgs=imgBtn(r[16],'croquis')+imgBtn(r[17],'foto')+ovPh('electri',r);
      return `<div class="item"><div class="head"><span class="tag">${esc(r[3])}</span><span class="type">${esc(r[1])}${r[2]?' · '+esc(r[2]):''}</span></div>
      <div class="where"><b>${esc(r[4])}</b><span>Cota ${esc(r[5])}</span>${r[6]?`<span>${esc(r[6])}</span>`:''}</div>
      ${from.length||to.length?`<div class="chain">${from.length?`<span>Se alimenta de</span><div class="chips">${ch(from)}</div>`:''}${to.length?`<span>Alimenta a</span><div class="chips">${ch(to)}</div>`:''}</div>`:''}
      ${r[15]?`<div class="meta" style="margin-top:8px">${esc(r[15])}</div>`:''}
      ${imgs?`<div class="acts">${imgs}</div>`:''}</div>`}
  });
}
async function valvView(){
  const root=$('#psub'); root.textContent='Cargando 16.600 válvulas…';
  const d=await load('valvulas'); if(!d){root.textContent='No se pudieron cargar las válvulas.';return}
  $('#sub').textContent=d.length.toLocaleString('es-ES')+' válvulas';
  listUI(root,{items:d,state:pst.valvulas,placeholder:'Buscar válvula (ej. AB47A), cubículo o texto…',
    searchOf:r=>norm([r[0],r[1],r[3],r[5],r[7],r[9]].join(' ')),
    filters:[{key:'ed',label:'Edificio',get:r=>r[3],opts:uniq(d.map(r=>r[3]))},{key:'tp',label:'Tipo',get:r=>r[1],opts:uniq(d.map(r=>r[1]))},{key:'ct',label:'Cota',get:r=>r[4],opts:uniq(d.map(r=>r[4]))}],
    needQuery:true,rec:'rec_valvulas',fid:r=>String(r[0]),open:r=>openFicha('valvulas',r),
    render:r=>`<div class="item"><div class="head"><span class="tag">${esc(r[0])}</span><span class="type">${esc(r[1])}${r[2]?' · Ø '+esc(r[2]):''}</span></div>
      <div class="where"><b>${esc(r[3])}</b><span>Cota ${esc(r[4])}</span>${r[5]?`<span>${esc(r[5])}</span>`:''}</div>
      ${r[9]?`<div class="meta" style="margin-top:6px">${esc(r[9])}</div>`:''}
      ${r[7]?`<div class="meta" style="margin-top:6px">TEI <span class="tag" style="font-size:.9rem">${esc(r[7])}</span></div>`:''}
      <div class="acts">${imgBtn(r[6],'croquis')}${imgBtn(r[8],'TEI')}${ovPh('valvulas',r)}</div></div>`
  });
}
async function telView(){
  const root=$('#psub'); const d=await load('telefonos'); if(!d){root.textContent='No se pudieron cargar los teléfonos.';return}
  $('#sub').textContent=d.length+' planos';
  listUI(root,{items:d,state:pst.telefonos,placeholder:'Buscar edificio…',searchOf:r=>norm(r[0]+' '+r[1]),limit:100,
    filters:[{key:'ed',label:'Edificio',get:r=>r[0],opts:uniq(d.map(r=>r[0]))}],
    rec:'rec_telefonos',fid:r=>r[0]+'|'+r[1],open:r=>openFicha('telefonos',r),render:r=>`<div class="item"><div class="head"><span class="tag">${esc(r[0])}</span><span class="type">Cota ${esc(r[1])}</span></div><div class="acts">${imgBtn(r[2],'plano de teléfonos')}</div></div>`});
}


/* ============ FICHA DE EQUIPO y propuestas de cambio (validadas por un administrador) ============ */
const FIELDS={electri:[[3,'Equipo'],[1,'Tipo'],[2,'Tensión'],[4,'Edificio'],[5,'Cota'],[6,'Zona / cubículo'],[7,'Se alimenta de (1)'],[8,'Se alimenta de (2)'],[9,'Se alimenta de (3)'],[10,'Alimenta a (1)'],[11,'Alimenta a (2)'],[12,'Alimenta a (3)'],[13,'Alimenta a (4)'],[14,'Alimenta a (5)'],[15,'Observaciones']],
  valvulas:[[0,'Válvula'],[1,'Tipo'],[2,'Diámetro'],[3,'Edificio'],[4,'Cota'],[5,'Cubículo'],[7,'TEI'],[9,'Descripción']],
  telefonos:[[0,'Edificio'],[1,'Cota']]};
const IMGF={electri:[[16,'Ubicación'],[17,'Foto']],valvulas:[[6,'Croquis'],[8,'TEI']],telefonos:[[2,'Plano de teléfonos']]};
const TAGI={electri:3,valvulas:0,telefonos:0},LNAME={electri:'Eléctrico',valvulas:'Válvulas',telefonos:'Teléfonos'};
const OV={electri:{},valvulas:{},telefonos:{}},PRO={},PROD={},APL={};let ovRaw=[];
async function loadOv(){for(const {id,v} of ovRaw){if(!v.x)continue;const l=id.split('-')[0];if(!OV[l])continue;try{Object.assign(OV[l],JSON.parse(await decStr(v.x)))}catch(e){}}for(const l in OV)if(data[l])applyOv(l)}
function applyOv(l){const d=data[l],o=OV[l];if(!d||!o)return;for(const i in o){const r=d[+i];if(!r)continue;const c=o[i].c||{};for(const k in c)r[+k]=c[k]}}
const rowIdx=(l,r)=>data[l]?data[l].indexOf(r):-1;
function ovPh(l,r){const i=rowIdx(l,r),o=i>=0&&OV[l][i];const f=o&&o.f||[];return f.map((id,n)=>`<button class="chip" data-img="${esc(id)}" data-cap="${esc('Foto '+(n+1)+' · '+r[TAGI[l]])}">Foto ${n+1}</button>`).join('')}
async function refreshPro(){if(!DEK){updBell();return}for(const u in PRO){const x=PRO[u].x;if(!x){PROD[u]={};continue}try{PROD[u]=JSON.parse(await decStr(x))}catch(e){PROD[u]={}}}updBell();if(tab==='admin'&&$('#plpend'))fillPl()}
const plSt=(u,id)=>{const a=APL[u]&&APL[u][id];return a&&a.e||'pendiente'};
function myPend(l,i){const me=cloud.uid,P=PROD[me]||{};return Object.keys(P).filter(id=>P[id].l===l&&P[id].i===i&&plSt(me,id)==='pendiente')}
let fiMsg='';
function openFicha(l,r,editing){const i=rowIdx(l,r);if(i<0)return;const old=$('#fi');if(old)old.remove();
  const o=OV[l][i]||{},big=IMGF[l].map(([k,lb])=>{const p=r[k];if(!p)return '';const id=imgId(p);return id?`<figure class="fbig"><figcaption>${esc(lb)}</figcaption><button type="button" data-img="${esc(id)}" data-cap="${esc(lb+' · '+String(p).split('/').pop())}" aria-label="Ampliar ${esc(lb)}"><img alt="${esc(lb)} de ${esc(r[TAGI[l]])}" src="${NUBE.BLANK}" data-blob="${esc(id)}"></button></figure>`:`<span class="noimg">${esc(lb)}: sin imagen</span>`}).join(''),
    imgs=(o.f||[]).map((id,n)=>`<button class="fth" data-img="${esc(id)}" data-cap="${esc('Foto '+(n+1)+' · '+r[TAGI[l]])}"><img alt="Foto ${n+1}" src="${NUBE.BLANK}" data-blob="${esc(id)}" loading="lazy"><span>Foto ${n+1}</span></button>`).join('');
  const pend=myPend(l,i),msg=fiMsg;fiMsg='';
  const val=k=>r[k]===''||r[k]==null?'<span class="meta">—</span>':esc(r[k]);
  const box=el(`<div id="fi" role="dialog" aria-label="Ficha de ${esc(r[TAGI[l]])}"><div class="fbar"><button class="fback" type="button">‹ Volver</button><span class="meta">${LNAME[l]}</span></div><div class="fbody">
    <div class="fhead"><span class="tag">${esc(r[TAGI[l]])}</span><span class="type">${l==='telefonos'?'Cota '+esc(r[1]):esc(r[1])}${l==='electri'&&r[2]?' · '+esc(r[2]):''}${l==='valvulas'&&r[2]?' · Ø '+esc(r[2]):''}</span></div>
    ${msg?`<div class="fmsg">${esc(msg)}</div>`:''}
    ${pend.length?`<div class="fmsg">Tienes ${pend.length===1?'un cambio':pend.length+' cambios'} de esta ficha pendiente${pend.length===1?'':'s'} de validar por un administrador.</div>`:''}
    ${o.t?`<div class="meta" style="margin:6px 0 0">Ficha actualizada el ${new Date(o.t).toLocaleDateString('es-ES')}</div>`:''}
    ${editing?`<form id="ffm" class="chf" autocomplete="off" style="margin-top:12px"><b>Proponer cambios</b><div class="meta">Lo que cambies quedará pendiente hasta que lo valide un administrador.</div>
      ${FIELDS[l].map(([k,lb])=>`<label>${esc(lb)}${k===15||k===9?`<textarea data-k="${k}" rows="3" maxlength="600">${esc(r[k]??'')}</textarea>`:`<input data-k="${k}" maxlength="120" value="${esc(r[k]??'')}">`}</label>`).join('')}
      <label>Añadir fotos<input type="file" id="ffo" accept="image/*" multiple></label><div id="ffp" class="fimgs"></div>
      <label>Comentario para el administrador (opcional)<textarea id="ffn" rows="2" maxlength="300"></textarea></label>
      <div class="btns"><button class="go" type="submit" id="ffs">Enviar a validar</button><button type="button" id="ffc">Cancelar</button></div><div class="msg" id="ffm2"></div></form>`
    :`${big?`<div class="fbigs">${big}</div>`:''}<dl class="fdl">${FIELDS[l].filter(([k,lb])=>!(/\(\d\)/.test(lb)&&(r[k]===''||r[k]==null))).map(([k,lb])=>`<div><dt>${esc(lb)}</dt><dd>${val(k)}</dd></div>`).join('')}</dl>
      ${imgs?`<h3 class="fh3">Fotos</h3><div class="fimgs">${imgs}</div>`:''}
      <div class="btns" style="margin-top:14px">${cloud.db?'<button class="go" id="fed" type="button">Editar o añadir fotos</button>':'<span class="meta">Inicia sesión para proponer cambios.</span>'}</div>`}
  </div></div>`);
  document.body.append(box);document.body.classList.add('noscroll');
  const close=()=>{box.remove();document.body.classList.remove('noscroll');document.removeEventListener('keydown',kd)};const kd=e=>{if(e.key==='Escape'&&!$('#ov'))close()};document.addEventListener('keydown',kd);
  box.querySelector('.fback').onclick=()=>{if(editing){close();openFicha(l,r)}else close()};
  if($('#fed'))$('#fed').onclick=()=>{close();openFicha(l,r,true)};
  if(!editing)return;
  const files=[];$('#ffc').onclick=()=>{close();openFicha(l,r)};
  $('#ffo').onchange=e=>{for(const f of e.target.files)if(files.length<6)files.push(f);e.target.value='';
    $('#ffp').innerHTML=files.map((f,n)=>`<span class="fth"><img alt="" src="${URL.createObjectURL(f)}"><span>${esc(f.name.slice(0,18))}</span></span>`).join('')};
  $('#ffm').onsubmit=async e=>{e.preventDefault();const m=$('#ffm2'),c={};
    box.querySelectorAll('[data-k]').forEach(x=>{const k=+x.dataset.k,nv=x.value.trim(),ov=String(r[k]??'').trim();if(nv!==ov)c[k]=(typeof r[k]==='number'&&nv!==''&&!isNaN(+nv))?+nv:nv});
    if(!Object.keys(c).length&&!files.length){m.textContent='No has cambiado nada.';return}
    $('#ffs').disabled=true;const f=[];
    if(files.length){m.textContent='Subiendo fotos…';const assets=await claude.use('assets').catch(()=>null);
      if(!assets){m.textContent='No tienes permiso para subir fotos. Pide a un administrador que te dé acceso de colaborador.';$('#ffs').disabled=false;return}
      try{for(const x of files){const b=x.size>1.5e6||!/jpe?g|png|webp/i.test(x.type)?await aJpg(x):x;const up=await assets.upload(b);f.push(up.id)}}catch(err){m.textContent='No se pudo subir alguna foto.';$('#ffs').disabled=false;return}}
    m.textContent='Enviando…';const me=cloud.uid,items={...(PROD[me]||{})},id='p'+Date.now().toString(36);
    items[id]={l,i,k:String(r[TAGI[l]]),c,f,n:$('#ffn').value.trim(),t:Date.now(),team:TEAM,pu:PUESTO};
    const ks=Object.keys(items).sort((a,b)=>items[b].t-items[a].t);ks.slice(60).forEach(k=>delete items[k]);
    try{const ids={};for(const k in items)ids[k]=items[k].t;await cloud.db.doc('propl/'+me).set({x:await encStr(JSON.stringify(items)),ids});PROD[me]=items;PRO[me]={x:1,ids};
      fiMsg='Cambios enviados. Un administrador los validará.';close();openFicha(l,r)}catch(err){m.textContent='No se pudo enviar: necesitas permiso de colaborador.';$('#ffs').disabled=false}};
}
async function fillPl(){const box=$('#plpend');if(!box)return;
  const L=[];for(const u in PRO)for(const id in (PRO[u].ids||{}))if(plSt(u,id)==='pendiente')L.push({u,id});
  if(!L.length){box.innerHTML='<div class="meta">No hay cambios de Planta pendientes.</div>';return}
  if(!DEK){box.innerHTML=`<div class="meta">${L.length} cambio${L.length===1?'':'s'} pendiente${L.length===1?'':'s'}. Los datos de Planta están cifrados: desbloquéala para revisarlos.</div><div class="btns"><button id="plgo">Ir a Planta para desbloquear</button></div>`;$('#plgo').onclick=()=>go('planta');return}
  await Promise.all([load('electri'),load('valvulas'),load('telefonos')]);
  const N=await names(L.map(x=>x.u));
  box.innerHTML=L.map(({u,id})=>{const it=PROD[u]&&PROD[u][id];if(!it)return '';const r=data[it.l]&&data[it.l][it.i];const lab=Object.fromEntries(FIELDS[it.l]);
    return `<div class="req"><div class="h"><b>${esc(N[u]&&N[u].name||'Compañero')} <span class="meta">· T${esc(it.team)}${it.pu?' · '+esc(it.pu):''}</span></b><span class="meta">${ago(it.t)}</span></div>
    <div class="ln"><span class="tag">${esc(it.k)}</span> <span class="meta">${LNAME[it.l]}</span></div>
    ${Object.keys(it.c).map(k=>`<div class="ln dif"><span class="meta">${esc(lab[k]||k)}:</span> <s>${esc(r?r[+k]:'')||'—'}</s> → <b>${esc(it.c[k])||'(vacío)'}</b></div>`).join('')}
    ${it.f&&it.f.length?`<div class="fimgs">${it.f.map((p,n)=>`<button class="fth" data-img="${esc(p)}" data-cap="Foto propuesta ${n+1}"><img alt="" src="${NUBE.BLANK}" data-blob="${esc(p)}" loading="lazy"><span>Foto ${n+1}</span></button>`).join('')}</div>`:''}
    ${it.n?`<div class="mt">${esc(it.n)}</div>`:''}
    <div class="btns"><button class="ok" data-pl="${esc(u)}|${esc(id)}|aprobado">Validar</button><button data-pl="${esc(u)}|${esc(id)}|rechazado">Rechazar</button>${r?`<button data-plv="${esc(u)}|${esc(id)}">Ver ficha</button>`:''}</div></div>`}).join('');
  box.querySelectorAll('[data-plv]').forEach(b=>b.onclick=()=>{const[u,id]=b.dataset.plv.split('|');const it=PROD[u][id];openFicha(it.l,data[it.l][it.i])});
  box.querySelectorAll('[data-pl]').forEach(b=>b.onclick=async()=>{const[u,id,e]=b.dataset.pl.split('|');const it=PROD[u]&&PROD[u][id];if(!it)return;
    box.querySelectorAll('button').forEach(x=>x.disabled=true);
    try{if(e==='aprobado'){const o=OV[it.l][it.i]={...(OV[it.l][it.i]||{})};o.c={...(o.c||{}),...it.c};o.f=[...(o.f||[]),...(it.f||[])];o.t=Date.now();o.por=cloud.uid;
        const sh=it.i%16,part={};for(const k in OV[it.l])if(+k%16===sh)part[k]=OV[it.l][k];
        await cloud.db.doc('plantaov/'+it.l+'-'+sh).set({x:await encStr(JSON.stringify(part))});applyOv(it.l)}
      const d={...(APL[u]||{}),[id]:{e,por:cloud.uid,t:Date.now()}};await cloud.db.doc('aprobpl/'+u).set({d});APL[u]=d}catch(err){box.insertAdjacentHTML('afterbegin','<div class="msg">No se pudo guardar la decisión.</div>')}
    updBell();fillPl()});
}

/* ============ TURNOS ============ */
let mon=(()=>{const n=new Date();return n.getFullYear()===YEAR?n.getMonth():0})(), sel=null, tview=A.tv[0]||'mes';
let edits=store.get('edits'+YEAR,{});
const other=()=>tab==='turnos'&&VIEW!==TEAM;
const raw=(m,d)=>{if(other()){const c=teamCode(VIEW,m,d);return c==='_'?'':c}const k=m+'-'+d;if(edits[k]!==undefined)return String(edits[k]).trim();const ap=apMap()[YEAR+'-'+(m+1)+'-'+d];if(ap!==undefined)return ap==='_'?'':ap;const c=baseCode(m,d);return c==='_'?'':c};
const code=(m,d)=>raw(m,d)[0]||'';
const code2=(m,d)=>raw(m,d)[1]||'';
/* turno que tienes tú en tu calendario un día 'aaaa-mm-dd' (con tus ediciones y los cambios autorizados); '' = libre; null = año sin cuadrante */
function myShift(f){if(!f)return null;const[y,m,d]=f.split('-').map(Number);if(!YEARS.includes(y)||!m||!d)return null;
  const sY=YEAR,sE=edits,sF=festOv;
  try{if(y!==YEAR){YEAR=y;edits=store.get('edits'+y,{});festOv=store.get(fkey(),{})}
    const e=edits[(m-1)+'-'+d];if(e!==undefined)return String(e).trim()[0]||'';
    const ap=apMap()[y+'-'+m+'-'+d];if(ap!==undefined)return ap==='_'?'':ap[0];
    const c=baseCode(m-1,d);return c==='_'?'':c}
  finally{YEAR=sY;edits=sE;festOv=sF}}
const shName=c=>c===null?'sin cuadrante':LEG[c||'_'].toLowerCase();
const dim=m=>new Date(YEAR,m+1,0).getDate();
function turnosView(){
  if(A.tv.length&&!A.tv.includes(tview))tview=A.tv[0];
  const v=$('#view'); $('#title').textContent='Turno '+VIEW+' · '+YEAR; $('#sub').textContent=VIEW===TEAM?'el tuyo':'';
  const now=new Date(), isY=now.getFullYear()===YEAR;
  const ref=isY?{m:now.getMonth(),d:now.getDate()}:{m:0,d:1};
  const c=code(ref.m,ref.d);
  const DN=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],DS=['D','L','M','X','J','V','S'];
  const next=(()=>{for(let m=ref.m,d=ref.d+1;m<12;){if(d>dim(m)){m++;d=1;continue}const x=code(m,d);if(x&&'MTN'.includes(x))return `${DN[new Date(YEAR,m,d).getDay()]} ${d} ${MESES[m].slice(0,3)} (${LEG[x].toLowerCase()})`;d++}return '—'})();
  const wk=[];for(let m=ref.m,d=ref.d,i=0;i<7&&m<12;i++,d++){if(d>dim(m)){m++;d=1;if(m>11)break}wk.push({m,d,c:code(m,d),c2:code2(m,d),f:isFest(m,d)})}
  const fn=festName(ref.m,ref.d);
  const hoy=`<div class="hero c-${c||'_'}" style="margin-top:12px"><div class="hk"><span>${isY?'Hoy':'Inicio'} · ${DN[new Date(YEAR,ref.m,ref.d).getDay()]} ${ref.d} ${MESES[ref.m].slice(0,3)}${isY?'':' '+YEAR}</span><span class="hbadge">${c?esc(LEG[c]):'Libre'}</span></div>
   <div class="hbig">${HOR[c]||(c?esc(LEG[c]):'Día libre')}</div><div class="hsub">Próximo turno: ${next}${fn?` · Festivo: ${esc(fn)}`:''}</div></div>
  <h3 class="sec">Esta semana</h3>
  <div class="week">${wk.map((w,i)=>`<div class="wd c-${w.c||'_'} ${i===0&&isY?'now':''} ${w.f?'fest':''}"><small>${DS[new Date(YEAR,w.m,w.d).getDay()]} ${w.d}</small><i>${w.c||'L'}${w.c2?`<sup>${w.c2}</sup>`:''}</i></div>`).join('')}</div>`;
  const teams=`<div class="teams" role="tablist" aria-label="Turno">${[1,2,3,4,5,6,7].map(t=>`<button data-t="${t}" aria-selected="${t===VIEW}">${t}${t===TEAM?'<small>tuyo</small>':''}</button>`).join('')}</div>
  ${VIEW!==TEAM?`<div class="banner" style="margin:0 0 10px">Estás viendo el turno ${VIEW}. Solo lectura: tus cambios y variables siguen en el turno ${TEAM}. <button class="mine" id="mine">Este es mi turno</button></div>`:''}`;
  /* en Turnos la pantalla del mes es solo el calendario; la tarjeta de hoy queda en Mi espacio */
  v.innerHTML=teams+(tview==='cuad'||tview==='camb'||APP==='cambios'?'':hoy)+`<div class="seg" style="margin-top:14px"><button data-v="mes" aria-selected="${tview==='mes'}">Mes</button><button data-v="cuad" aria-selected="${tview==='cuad'}">Los 7 turnos</button><button data-v="anio" aria-selected="${tview==='anio'}">Año</button><button data-v="camb" aria-selected="${tview==='camb'}">Cambios${pendN()?` (${pendN()})`:''}</button></div><div id="tv"></div>`;
  v.querySelectorAll('.seg button').forEach(b=>{if(!A.tv.includes(b.dataset.v))b.remove();else b.onclick=()=>{tview=b.dataset.v;turnosView()}});
  v.querySelectorAll('.teams button').forEach(b=>b.onclick=()=>{VIEW=+b.dataset.t;$('#ed')&&($('#ed').innerHTML='');turnosView()});
  if($('#mine'))$('#mine').onclick=()=>{TEAM=VIEW;store.set('team',TEAM);regDone=false;regUser();turnosView()};
  tview==='mes'?mesView():tview==='cuad'?cuadView():tview==='camb'?cambView():anioView();
  if(YEAR!==2027)v.append(el(`<div class="banner">El cuadrante de ${YEAR} se ha generado repitiendo el ciclo de 7 semanas de 2027. Puede no coincidir con el oficial (formación, ajustes de la empresa): toca un día para corregirlo.</div>`));
  const fl=festList();
  v.append(el(`<details class="flist"><summary>Festivos de ${YEAR}<span class="meta">${fl.length}</span></summary>${fl.map(f=>`<div class="frow"><span>${String(f.d).padStart(2,'0')} ${MESES[f.m].slice(0,3)}</span><b style="font-weight:500;flex:1">${esc(f.n)}</b>${f.own?'<em>añadido por ti</em>':''}</div>`).join('')}<div class="frow"><em>${FEST_EMPRESA[YEAR]?'Calendario laboral oficial de C.N. Vandellòs II.':'Festivos nacionales y de Catalunya; faltan los locales y los del convenio hasta que salga el calendario de la central.'} Para añadir o quitar uno, toca el día en el calendario y pulsa "Marcar festivo".</em></div></details>`));
}
function monthCounts(m){const o={};for(let d=1;d<=dim(m);d++){const c=code(m,d)||'_';o[c]=(o[c]||0)+1;const c2=code2(m,d);if(c2)o[c2]=(o[c2]||0)+1}return o}
function monthHours(m){const o=monthCounts(m);return Object.entries(HORAS).reduce((s,[k,h])=>s+(o[k]||0)*h,0)}
function mesView(){
  const t=$('#tv'); const first=(new Date(YEAR,mon,1).getDay()+6)%7; const o=monthCounts(mon);
  let cells='';for(const d of['L','M','X','J','V','S','D'])cells+=`<div class="dow">${d}</div>`;
  for(let i=0;i<first;i++)cells+='<div class="day blank"></div>';
  const now=new Date();
  for(let d=1;d<=dim(mon);d++){const c=code(mon,d),c2=code2(mon,d),wd=(first+d-1)%7;
    cells+=`<button class="day ${c?'c-'+c:''} ${wd===6?'sun':''} ${now.getFullYear()===YEAR&&now.getMonth()===mon&&now.getDate()===d?'today':''} ${!other()&&edits[mon+'-'+d]?'edited':''} ${!other()&&apMap()[YEAR+'-'+(mon+1)+'-'+d]!==undefined?'swap':''} ${isFest(mon,d)?'fest':''}" data-d="${d}" aria-label="${d} de ${MESES[mon]}: ${LEG[c||'_']}${isFest(mon,d)?', festivo':''}"><b>${d}</b><i>${c}${c2?`<sup class="c-${c2}">${c2}</sup>`:''}</i></button>`}
  let nh=0,fh=0,tn=0;for(let d=1;d<=dim(mon);d++){[code(mon,d),code2(mon,d)].forEach(x=>{if(!x)return;if(x==='N')nh+=8;if('MTN'.includes(x)){tn++;if(isFest(mon,d)||isWE(mon,d))fh+=8}})}
  const DOTS=[['M','Mañana'],['T','Tarde'],['N','Noche'],['R','Retén'],['I','Jornada'],['C','Compens.']];
  t.innerHTML=`<div class="tgrid"><div class="card"><div class="monthnav" style="margin:0 0 12px"><strong style="text-align:left;flex:1">${MESES[mon][0].toUpperCase()+MESES[mon].slice(1)} ${YEAR}</strong><button id="pv" aria-label="Mes anterior">‹</button><button id="nx" aria-label="Mes siguiente">›</button></div>
   <div class="dots">${DOTS.map(([k,l])=>`<span class="c-${k}" style="background:none;color:var(--muted)"><i></i>${l}</span>`).join('')}<span><i class="fz"></i>Festivo</span></div>
   <div class="cal">${cells}</div><div id="ed"></div></div>
   <div style="display:grid;gap:14px"><div class="card"><h3>Resumen de horas</h3><div class="htiles">
    <div class="htile"><span>Trabajadas mes</span><b>${nx(monthHours(mon).toFixed(1))} h</b></div>
    <div class="htile"><span>Nocturnas</span><b class="n">${nx(nh.toFixed(1))} h</b></div>
    <div class="htile"><span>Festivos y fin de semana</span><b class="f">${nx(fh.toFixed(1))} h</b></div>
    <div class="htile"><span>Turnos M · T · N</span><b class="ok">${tn}</b></div></div></div>
   <div class="card"><h3>Vista anual ${YEAR}</h3><div class="ygrid">${MESES.map((x,i)=>`<button data-m="${i}" aria-current="${i===mon}">${x[0].toUpperCase()+x.slice(1,3)}<b>${Math.round(monthHours(i))}h</b></button>`).join('')}</div></div></div></div>
  <p class="note">Toca un día para cambiarlo (cambio de turno, vacaciones, permiso) o marcarlo como festivo, y desliza para cambiar de mes. Los cambios a mano llevan un punto, los festivos un borde azul y los cambios de turno autorizados un borde verde.</p>`;
  t.querySelectorAll('.ygrid button').forEach(b=>b.onclick=()=>{mon=+b.dataset.m;sel=null;mesView()});
  const irMes=navMes(()=>mon,m=>{mon=m;sel=null},cambia=>cambia?turnosView():mesView());
  let sx=null;const cal=t.querySelector('.cal');cal.ontouchstart=e=>{sx=e.touches[0].clientX};cal.ontouchend=e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60)irMes(dx<0?1:-1)};
  t.querySelectorAll('.day[data-d]').forEach(b=>b.onclick=()=>{if(!other())editor(+b.dataset.d)});
}
let second=false;
function editor(d){
  const k=mon+'-'+d, ed=$('#ed'), cur=raw(mon,d), c1=cur[0]||'', c2=cur[1]||'';
  const opts=['M','T','N','R','I','C','F','V','P'];
  ed.innerHTML=`<div class="editor"><button class="x" aria-label="Cerrar">×</button><strong>${d} de ${MESES[mon]}</strong> <span class="meta">· original: ${LEG[baseCode(mon,d)]||'Libre'}${c1?` · ahora: ${c1}${c2?' + '+c2:''}`:''}</span>
  <div class="seg" style="margin:8px 0 0"><button data-m="1" aria-selected="${!second}">1.er turno</button><button data-m="2" aria-selected="${second}">Añadir 2.º turno</button></div>
  <div class="opts">${opts.map(o=>`<button class="c-${o}" data-c="${o}">${o}</button>`).join('')}<button data-c="_" style="background:var(--surface2);color:var(--fg)">Libre</button>${c2?'<button data-c="-2" style="background:none;border:1px solid var(--line);color:var(--fg)">Quitar 2.º</button>':''}${edits[k]!==undefined?'<button data-c="" style="background:none;border:1px solid var(--line);color:var(--fg)">Restaurar</button>':''}</div>
  <button class="fbt" id="ftog">${isFest(mon,d)?'Quitar festivo ('+esc(festName(mon,d))+')':'Marcar festivo'}</button></div>`;
  ed.querySelector('#ftog').onclick=()=>{toggleFest(mon,d);mesView();editor(d)};
  ed.querySelector('.x').onclick=()=>{ed.innerHTML=''};
  ed.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{second=b.dataset.m==='2';editor(d)});
  ed.querySelectorAll('button[data-c]').forEach(b=>b.onclick=()=>{const c=b.dataset.c;let v;
    if(c==='')delete edits[k];
    else{ if(c==='_')v=' '; else if(c==='-2')v=c1||' '; else if(!second)v=c+c2; else v=!c1?c:(c===c2?c1:c1+c);
      edits[k]=v||' '}
    store.set('edits'+YEAR,edits);mesView();editor(d)});
}
function cuadView(){
  const t=$('#tv'),DS=['D','L','M','X','J','V','S'],now=new Date();let rows='';
  const my=(m,d)=>{const v=VIEW;VIEW=TEAM;const r=raw(m,d);VIEW=v;return r};
  for(let d=1;d<=dim(mon);d++){const wd=new Date(YEAR,mon,d).getDay(),f=isFest(mon,d),td=now.getFullYear()===YEAR&&now.getMonth()===mon&&now.getDate()===d;
    const who=k=>[1,2,3,4,5,6,7].filter(x=>(x===TEAM?my(mon,d).includes(k):teamCode(x,mon,d)===k));
    rows+=`<tr class="${td?'td':''}"><th class="${wd===0||wd===6||f?'we':''}">${d} <small>${DS[wd]}</small></th>${[1,2,3,4,5,6,7].map(x=>{const c=x===TEAM?(my(mon,d)[0]||'').trim():teamCode(x,mon,d).replace('_','');const c2=x===TEAM?(my(mon,d)[1]||''):'';return `<td class="${c?'c-'+c:''} ${x===TEAM?'me':''}">${c}${c2?`<sup>${c2}</sup>`:''}</td>`}).join('')}<td class="who">${['M','T','N'].map(k=>who(k).join('')||'–').join(' · ')}</td></tr>`}
  t.innerHTML=`<div class="monthnav"><button id="pv" aria-label="Mes anterior">←</button><strong>${MESES[mon]} ${YEAR}</strong><button id="nx" aria-label="Mes siguiente">→</button></div>
  <div class="cuad"><table><thead><tr><th>Día</th>${[1,2,3,4,5,6,7].map(x=>`<th class="${x===TEAM?'me':''}">T${x}</th>`).join('')}<th class="who">M · T · N</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="note">Tu turno (T${TEAM}) va resaltado e incluye tus cambios. La última columna dice qué turno entra de mañana, tarde y noche, para buscar con quién cambiar. Los días de formación de los demás turnos no están en el cuadrante.</p><div id="cmes"></div>`;
  cambiosMes();
  navMes(()=>mon,m=>{mon=m},cambia=>cambia?turnosView():cuadView());
}
/* ============ CAMBIOS DE TURNO (compartidos) ============ */
/* cambios/{uid} {items:{id:{f,de,a,con,ct,dv,a2,mo,team,t}}}: cada persona escribe solo el suyo.
   aprob/{uid} {d:{id:{e:'aprobado'|'rechazado',por,t}}}: solo administradores. */
const CH={},AP={};let isAdmin=false,chSub=false,chMsg='';
const CODES=['M','T','N','R','I','C','F','V','P','_'];
/* turno que tiene un compañero un día 'aaaa-mm-dd': cuadrante de su turno + sus cambios y ausencias ya autorizados. '' = libre; null = no se sabe */
function partnerShift(uid,team,f){if(!f||!team||!OFF[+team])return null;const[y,m,d]=f.split('-').map(Number);if(!YEARS.includes(y))return null;
  if(uid){for(const id in (CH[uid]||{})){const r=CH[uid][id];if(stOf(uid,id)!=='aprobado')continue;if(r.f===f)return r.a==='_'?'':r.a;if(r.dv===f&&r.a2)return r.a2==='_'?'':r.a2}
    for(const u in CH)for(const id in CH[u]){const r=CH[u][id];if(r.cu!==uid||stOf(u,id)!=='aprobado')continue;if(r.f===f&&r.de)return r.de==='_'?'':r.de;if(r.dv===f&&r.de2)return r.de2==='_'?'':r.de2}
    for(const id in (AUS[uid]||{})){const r=AUS[uid][id];if(ausSt(uid,id)==='aprobado'&&r.desde<=f&&f<=r.hasta)return r.tipo==='A'?(r.turno||'M'):(r.tipo||'V')}}
  const sY=YEAR,sF=festOv;try{if(y!==YEAR){YEAR=y;festOv=store.get(fkey(),{})}const c=teamCode(+team,m-1,d);return c==='_'?'':c}finally{YEAR=sY;festOv=sF}}
/* un cambio es un intercambio: ese día tú haces el turno de tu compañero y él el tuyo. '' si vale, o el motivo */
function swapErr(mine,his,f){if(mine===null)return `No hay cuadrante para el ${fdate(f)}.`;if(his===null)return '';
  if(mine===his)return `El ${fdate(f)} los dos tenéis ${shName(mine)}: no hay nada que cambiar.`;return ''}
const cname=c=>c==='_'?'Libre':LEG[c]||c;
/* estados: espera (falta que acepte el compañero) → pendiente (falta el administrador) → aprobado | rechazado */
const ACC={},REL={},AVI={},AUS={},APA={},CFG={};let apCache=null;
/* ---- Correos de aviso: la lista la gestiona el admin en cfg/correos {items:[{n,e}]} (solo la leen usuarios con cuenta, no va en GitHub).
   Al enviar una solicitud se abre el correo del propio usuario con destinatario, asunto y texto ya escritos. ---- */
const mailList=()=>Array.isArray(CFG.correos)?CFG.correos.filter(x=>x&&x.e):[];
let mailUrl='';
function mailSel(){const L=mailList();if(!L.length)return isAdmin?'<div class="meta">Para avisar por correo, añade direcciones en Administración → Correos de aviso.</div>':'';
  const last=store.get('mailto','');
  return `<label>Avisar por correo a<select id="mto"><option value="">No enviar correo</option>${L.map((x,i)=>`<option value="${i}" ${String(i)===last?'selected':''}>${esc(x.n||x.e)}${x.n?' · '+esc(x.e):''}</option>`).join('')}${L.length>1?`<option value="all" ${last==='all'?'selected':''}>Todos</option>`:''}</select></label>`}
function mailBtn(){if(!mailUrl)return '';const u=mailUrl;mailUrl='';return `<a class="mailbtn" href="${esc(u)}">Si no se ha abierto el correo, pulsa aquí</a>`}
const fLarga=f=>{const[y,m,d]=f.split('-').map(Number);return `${['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][new Date(y,m-1,d).getDay()]} ${d} de ${MESES[m-1].toLowerCase()} de ${y}`};
const turnoTxt=c=>({M:'turno de mañana',T:'turno de tarde',N:'turno de noche',R:'retén',I:'jornada intensiva',C:'compensación',F:'formación',V:'vacaciones',P:'permiso','_':'libre'})[c]||c;
/* lee la elección del desplegable antes de guardar; después de guardar, abre el correo */
function mailPick(){const s=$('#mto');if(!s||!s.value)return null;store.set('mailto',s.value);const L=mailList();
  const to=(s.value==='all'?L:[L[+s.value]]).filter(Boolean).map(x=>x.e).join(',');return to||null}
async function mailOpen(to,subject,lines){if(!to)return;let nm='';try{const me=(await names([cloud.uid]))[cloud.uid];nm=me&&me.name||''}catch(e){}
  const body=['Buenas,','',...lines.filter(Boolean),'','Saludos,',nm||null,`Turno ${TEAM}${PUESTO?' · '+PUESTO:''}`].filter(x=>x!==null).join('\n');
  mailUrl=`mailto:${to.split(',').map(encodeURIComponent).join(',')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  try{location.href=mailUrl}catch(e){}}
const STL={espera:'Espera compañero',espjefe:'Espera jefe de equipo',preaprobado:'Preaprobado',pendiente:'Pendiente',aprobado:'Autorizado',rechazado:'Rechazado'};
const accOf=(u,id)=>{const r=CH[u]&&CH[u][id];return r&&r.cu?(ACC[r.cu]&&ACC[r.cu][u+'|'+id])||null:null};
function stOf(u,id){const a=AP[u]&&AP[u][id];if(a&&a.e)return a.e;const r=CH[u]&&CH[u][id];
  if(r&&r.cu){const c=accOf(u,id);if(!c)return 'espera';if(c.e==='no')return 'rechazado'}return 'pendiente'}
/* Artículo 13: lo pide el trabajador → lo preaprueba un jefe de equipo (se guarda en acept/<jefe> como 'a13|uid|id') → lo autoriza un administrador */
/* Jefe de equipo: no pertenece a ningún turno, lo es de todos. No basta con elegir el puesto en el perfil:
   un administrador lo confirma (cfg/jefes {items:{uid:true}}). */
const JEFE='Jefe de Equipo';
const jefeOk=u=>!!(US[u]&&US[u].puesto===JEFE&&CFG.jefes&&CFG.jefes[u]);
const soyJefe=()=>PUESTO===JEFE&&!!(CFG.jefes&&CFG.jefes[cloud.uid]);
function preOf(u,id){const r=AUS[u]&&AUS[u][id];if(!r)return null;for(const j in ACC){if(j===u)continue;const p=ACC[j]&&ACC[j]['a13|'+u+'|'+id];if(p&&jefeOk(j))return {...p,por:j}}return null}
function ausSt(u,id){const a=APA[u]&&APA[u][id];if(a&&a.e)return a.e;const r=AUS[u]&&AUS[u][id];
  if(r&&r.tipo==='A'&&!jefeOk(u)){const p=preOf(u,id);return !p?'espjefe':p.e==='no'?'rechazado':'preaprobado'}return 'pendiente'}
/* pendiente de que decida un administrador */
const ausAdm=(u,id)=>['pendiente','preaprobado'].includes(ausSt(u,id));
const dkey=f=>{const[a,b,c]=f.split('-').map(Number);return a+'-'+b+'-'+c};
function apMap(){if(apCache)return apCache;const o={},me=cloud.uid;if(!me)return o;
  for(const u in CH)for(const id in CH[u]){const r=CH[u][id];if(stOf(u,id)!=='aprobado')continue;
    if(u===me){if(r.f)o[dkey(r.f)]=r.a;if(r.dv&&r.a2)o[dkey(r.dv)]=r.a2}
    else if(r.cu===me){if(r.f&&r.de)o[dkey(r.f)]=r.de;if(r.dv&&r.de2)o[dkey(r.dv)]=r.de2}}
  const A=AUS[me]||{};for(const id in A){if(ausSt(me,id)!=='aprobado')continue;const r=A[id];if(!r.desde||!r.hasta)continue;
    const d=new Date(r.desde+'T12:00'),e=new Date(r.hasta+'T12:00');for(let n=0;d<=e&&n<400;n++){o[d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()]=r.tipo==='A'?(r.turno||'M'):(r.tipo||'V');d.setDate(d.getDate()+1)}}
  return apCache=o}
function pendN(){let n=0;for(const u in CH)for(const id in CH[u]){const st=stOf(u,id);if(isAdmin&&st==='pendiente')n++;if(st==='espera'&&CH[u][id].cu===cloud.uid)n++}return n}
function subCambios(){if(chSub||!cloud.db)return;chSub=true;
  const rer=()=>{apCache=null;updBell();if(tab==='turnos'&&!$('#chf')&&!($('#ed')&&$('#ed').innerHTML))turnosView();softRender()};
  /* cada colección se vuelve a leer cada minuto: si no ha cambiado nada, no se redibuja (evita parpadeos y saltos de pantalla) */
  const SIG={},same=(col,s)=>{let j='';try{j=JSON.stringify(s.docs.map(d=>[d.id,d.data()]))}catch(e){}if(j&&SIG[col]===j)return true;SIG[col]=j;return false};
  const sub=(col,obj,field)=>{try{cloud.db.collection(col).onSnapshot(s=>{if(same(col,s))return;for(const k in obj)delete obj[k];s.docs.forEach(d=>{const v=d.data();obj[d.id]=v&&v[field]||{}});rer()},()=>{})}catch(e){}};
  sub('acept',ACC,'d');sub('aprobpl',APL,'d');
  try{cloud.db.collection('propl').onSnapshot(s=>{if(same('propl',s))return;for(const k in PRO)delete PRO[k];s.docs.forEach(d=>{PRO[d.id]=d.data()||{}});refreshPro()},()=>{})}catch(e){}sub('avisos',AVI,'items');sub('ausencias',AUS,'items');sub('aprobaus',APA,'d');sub('cfg',CFG,'items');
  $('#bell').hidden=false;
  try{cloud.db.collection('cambios').onSnapshot(s=>{if(same('cambios',s))return;for(const k in CH)delete CH[k];s.docs.forEach(d=>{const v=d.data();CH[d.id]=v&&v.items||{}});rer()},()=>{})}catch(e){}
  try{cloud.db.collection('aprob').onSnapshot(s=>{if(same('aprob',s))return;for(const k in AP)delete AP[k];s.docs.forEach(d=>{const v=d.data();AP[d.id]=v&&v.d||{}});rer()},()=>{})}catch(e){}
  try{cloud.db.collection('usuarios').onSnapshot(s=>{if(same('usuarios',s))return;for(const k in US)delete US[k];s.docs.forEach(d=>{US[d.id]=d.data()||{}});regUser();if(tab==='admin')fillUsers()},()=>{regUser()})}catch(e){}
  setTimeout(regUser,4000);
  cloud.user.canEdit().then(v=>{isAdmin=!!v;const b=document.querySelector('nav [data-tab="admin"]');if(b)b.hidden=!isAdmin;if(tab==='admin')go(isAdmin?'admin':A.def);rer()}).catch(()=>{});
}
/* registro de usuarios: usuarios/{uid} {team,t} lo escribe cada uno; lo leen los administradores */
const US={};let regDone=false;
async function regUser(){if(!cloud.db||!cloud.uid)return;const me=US[cloud.uid];const day=new Date().toDateString();
  const same=me&&me.team===TEAM&&(me.puesto||'')===PUESTO;
  if(regDone&&(!me||same))return;if(same&&me.t&&new Date(me.t).toDateString()===day){regDone=true;return}
  regDone=true;try{await cloud.db.doc('usuarios/'+cloud.uid).set({team:TEAM,puesto:PUESTO,t:Date.now()})}catch(e){}}
const fdate=f=>{if(!f)return '';const[y,m,d]=f.split('-').map(Number);const w=['dom','lun','mar','mié','jue','vie','sáb'][new Date(y,m-1,d).getDay()];return `${w} ${d} ${MESES[m-1].slice(0,3)} ${y}`};
const cchip=c=>`<code class="c-${c==='_'?'V':c}">${c==='_'?'L':esc(c)}</code>`;
function reqHTML(u,id,r,names,admin,partner){const st=stOf(u,id),a=AP[u]&&AP[u][id];const pn=r.cu?(names[r.cu]&&names[r.cu].name||'compañero'):r.con;
  return `<div class="req"><div class="h"><b>${esc(names[u]&&names[u].name||'Compañero')} <span class="meta">· T${esc(r.team)}${r.pu?' · '+esc(r.pu):''}</span></b><span class="st ${st}">${STL[st]||st}</span></div>
  <div class="ln">${fdate(r.f)}: ${r.de?cchip(r.de)+' → ':''}${cchip(r.a)} ${esc(cname(r.a))}${pn?` · cambia con ${esc(pn)}${r.ct?' (T'+esc(r.ct)+')':''}`:''}</div>
  ${partner&&st==='espera'?`<div class="btns"><button class="ok" data-acc="${esc(u)}|${esc(id)}|si">Aceptar cambio</button><button data-acc="${esc(u)}|${esc(id)}|no">Rechazar</button></div>`:''}
  ${r.dv?`<div class="ln">Devolución ${fdate(r.dv)}: ${cchip(r.a2)} ${esc(cname(r.a2))}</div>`:''}
  ${r.mo?`<div class="mt">${esc(r.mo)}</div>`:''}
  ${a&&a.por?`<div class="meta" style="margin-top:4px">${st==='aprobado'?'Autorizado':'Rechazado'} por ${esc(names[a.por]&&names[a.por].name||'un administrador')}</div>`:''}
  ${admin&&st!=='espera'?`<div class="btns">${st!=='aprobado'?`<button class="ok" data-ap="${esc(u)}|${esc(id)}|aprobado">Autorizar</button>`:''}${st!=='rechazado'?`<button data-ap="${esc(u)}|${esc(id)}|rechazado">Rechazar</button>`:''}</div>`:''}
  ${!admin&&!partner&&u===cloud.uid&&(st==='pendiente'||st==='espera')?`<div class="btns"><button data-cancel="${esc(id)}">Cancelar solicitud</button></div>`:''}</div>`}
async function names(ids){try{return cloud.user?await cloud.user.profiles([...new Set(ids)]):{}}catch(e){return {}}}
async function cambView(){
  const t=$('#tv');
  if(!cloud.db){t.innerHTML=`<div class="empty"><b>Hace falta iniciar sesión</b>Las solicitudes de cambio se guardan en la cuenta compartida y las autoriza un administrador.</div>`;return}
  const now=new Date(),td=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  const opt=(sel)=>CODES.map(c=>`<option value="${c}" ${c===sel?'selected':''}>${c==='_'?'Libre':c+' · '+LEG[c]}</option>`).join('');
  t.innerHTML=`<h2 style="margin-top:4px">Pedir un cambio</h2>
  <form class="chf" id="chf" autocomplete="off">
    <label>Día<input type="date" id="cf" required min="${td}" value="${td}"></label>
    <div class="cur" id="ccur"></div>
    <label>Cambio con<select id="ccu"><option value="">Elige compañero…</option><option value="__otro">Otro (no usa la app)</option></select></label>
    <div class="two" id="cotro" hidden><label>Nombre<input id="ccon" maxlength="60" placeholder="Nombre"></label><label>Su turno<select id="cct"><option value="">—</option>${[1,2,3,4,5,6,7].filter(x=>x!==TEAM).map(x=>`<option>${x}</option>`).join('')}</select></label></div>
    <label>Quiero hacer<select id="ca">${opt('_')}</select></label>
    <div class="cur" id="cpar" role="status"></div>
    <label class="ck"><input type="checkbox" id="cdv"> Incluye devolución otro día</label>
    <div id="cdvb" hidden><div class="two"><label>Día de devolución<input type="date" id="cdf" min="${td}"></label><label>Ese día haré<select id="ca2">${opt('M')}</select></label></div><div class="cur" id="cpar2" role="status"></div></div>
    <label>Motivo (opcional)<textarea id="cmo" rows="2" maxlength="300"></textarea></label>
    ${mailSel()}
    <button class="go" type="submit">Enviar solicitud</button>
    <div class="msg" id="cmsg">${esc(chMsg)}</div>${mailBtn()}
  </form>
  <div id="cpidb"></div>
  <h2>Contador con compañeros</h2><div id="cdeb" class="box"></div>
  ${isAdmin?`<h2>Pendientes de autorizar</h2><div id="cpend" class="chlist"></div>`:''}
  <h2>Mis solicitudes</h2><div id="cmine" class="chlist"></div>
  ${isAdmin?`<h2>Historial</h2><div id="chist" class="chlist"></div>`:''}
  <p class="note">${isAdmin?'Eres administrador: puedes autorizar o rechazar las solicitudes de todos.':'Primero la acepta el compañero y después la autoriza un administrador.'} Cuando se autoriza, el cambio aparece en tu calendario con un borde verde y en la vista de los 7 turnos. Si un día ya lo habías cambiado a mano, manda tu cambio manual.</p>`;
  chMsg='';
  const chip=c=>`${cchip(c||'_')} ${esc(cname(c||'_'))}`;
  const cur=()=>{const v=$('#cf').value;if(!v){$('#ccur').textContent='';return}const c=myShift(v);
    $('#ccur').innerHTML=c===null?'<span class="meta">No hay cuadrante para ese año.</span>':`Ese día tienes: ${chip(c)}`};
  /* con quién cambio: uid y turno (de la app o «Otro» con su turno) */
  const who=()=>{const cu=$('#ccu').value;if(cu&&cu!=='__otro')return {uid:cu,team:US[cu]&&US[cu].team};if(cu==='__otro'&&$('#cct').value)return {uid:null,team:+$('#cct').value};return null};
  /* lo que haces tú cada día del cambio es el turno que tiene tu compañero; devuelve el primer error o '' */
  const upd=()=>{const w=who(),btn=$('#chf button.go');let err='';
    const one=(f,sel,box)=>{const mine=f?myShift(f):null,his=w&&f?partnerShift(w.uid,w.team,f):null;
      if(!f||!w||his===null){sel.disabled=false;box.innerHTML=f&&!w?`<span class="meta">${$('#ccu').value==='__otro'?'Pon su turno (1 a 7) y la app pondrá lo que tiene ese día.':'Elige con quién cambias y la app pondrá su turno.'}</span>`:'';return ''}
      sel.value=his||'_';sel.disabled=true;const e=swapErr(mine,his,f);
      box.innerHTML=e?`<span style="color:var(--bad)">${esc(e)}</span>`:`Tu compañero tiene ${chip(his)}: tú harás su ${esc(cname(his||'_').toLowerCase())} y él o ella tu ${esc(cname(mine||'_').toLowerCase())}.`;return e};
    err=one($('#cf').value,$('#ca'),$('#cpar'));
    if($('#cdv').checked){const e2=one($('#cdf').value,$('#ca2'),$('#cpar2'));err=err||e2}
    if(btn)btn.disabled=!!err;return err};
  $('#cf').onchange=()=>{cur();upd()};$('#cf').oninput=$('#cf').onchange;cur();
  $('#cdv').onchange=e=>{$('#cdvb').hidden=!e.target.checked;upd()};
  $('#cdf').onchange=upd;$('#cdf').oninput=upd;$('#cct').onchange=upd;
  (async()=>{const ids=Object.keys(US).filter(u=>u!==cloud.uid);const N=await names(ids);const sel=$('#ccu');if(!sel)return;
    ids.sort((a,b)=>(US[a].team||0)-(US[b].team||0)).forEach(u=>{const o=document.createElement('option');o.value=u;o.textContent=`${N[u]&&N[u].name||'Compañero'} · T${US[u].team||'?'}${US[u].puesto?' · '+US[u].puesto:''}`;sel.insertBefore(o,sel.lastElementChild)})})();
  $('#ccu').onchange=e=>{$('#cotro').hidden=e.target.value!=='__otro';upd()};upd();
  $('#chf').onsubmit=async e=>{e.preventDefault();const f=$('#cf').value;if(!f)return;
    {const er=upd();if(er){$('#cmsg').textContent=er;return}}
    const r={f,a:$('#ca').value,team:TEAM,t:Date.now()};if(PUESTO)r.pu=PUESTO;{const c=myShift(f);if(c!==null)r.de=c||'_'}
    const cu=$('#ccu').value;if(cu&&cu!=='__otro'){r.cu=cu;if(US[cu]&&US[cu].team)r.ct=US[cu].team}else{const con=$('#ccon').value.trim();if(con)r.con=con;if($('#cct').value)r.ct=+$('#cct').value}
    if($('#cdv').checked&&$('#cdf').value){r.dv=$('#cdf').value;r.a2=$('#ca2').value;const c2=myShift(r.dv);if(c2!==null)r.de2=c2||'_'}
    const mo=$('#cmo').value.trim();if(mo)r.mo=mo;
    const id='c'+Date.now().toString(36);const items={...(CH[cloud.uid]||{}),[id]:r};
    $('#chf button.go').disabled=true;const to=mailPick();let ok=false;
    try{await cloud.db.doc('cambios/'+cloud.uid).set({items});CH[cloud.uid]=items;apCache=null;ok=true;chMsg=r.cu?'Solicitud enviada. Ahora tu compañero tiene que aceptarla.':'Solicitud enviada. Queda pendiente de autorizar.'}
    catch(err){chMsg='No se pudo enviar: necesitas permiso de colaborador en esta app. Pídeselo al administrador.'}
    if(ok&&to){let pn=r.con||'';if(r.cu){const N=await names([r.cu]);pn=N[r.cu]&&N[r.cu].name||'mi compañero'}const con=pn?`${pn}${r.ct?` (turno ${r.ct})`:''}`:'';
      await mailOpen(to,`Solicitud de cambio de turno · ${fdate(r.f)}`,[
        `Solicito un cambio de turno para el ${fLarga(r.f)}.`,
        con&&r.de?`Ese día yo haré ${turnoTxt(r.a)} y ${con} hará ${turnoTxt(r.de)}.`:con?`Ese día yo haré ${turnoTxt(r.a)}; el cambio es con ${con}.`:`Ese día haré ${turnoTxt(r.a)}${r.de?` en lugar de ${turnoTxt(r.de)}`:''}.`,
        r.dv?`Como devolución, el ${fLarga(r.dv)} yo haré ${turnoTxt(r.a2)}${con&&r.de2?` y ${con} hará ${turnoTxt(r.de2)}`:''}.`:'',
        r.mo?`Motivo: ${r.mo}`:''])}
    cambView()};
  await fillReqs(t,cambView);
}
async function fillReqs(t,again){
  const all=[];for(const u in CH)for(const id in CH[u])all.push({u,id,r:CH[u][id]});
  all.sort((a,b)=>(b.r.t||0)-(a.r.t||0));
  const ids=[];all.forEach(x=>{ids.push(x.u);if(x.r.cu)ids.push(x.r.cu);const a=AP[x.u]&&AP[x.u][x.id];if(a&&a.por)ids.push(a.por)});
  const N=await names(ids);
  const put=(sel,list,admin,empty)=>{const b=$(sel);if(!b)return;b.innerHTML=list.length?list.map(x=>reqHTML(x.u,x.id,x.r,N,admin)).join(''):`<div class="meta">${empty}</div>`};
  put('#cmine',all.filter(x=>x.u===cloud.uid),false,'No has pedido ningún cambio.');
  put('#cpend',all.filter(x=>stOf(x.u,x.id)==='pendiente'),true,'No hay solicitudes pendientes.');
  put('#chist',all.filter(x=>['aprobado','rechazado'].includes(stOf(x.u,x.id))).slice(0,30),true,'Aún no hay solicitudes resueltas.');
  const pb=$('#cpidb');if(pb){const L=all.filter(x=>x.r.cu===cloud.uid&&stOf(x.u,x.id)==='espera');
    pb.innerHTML=L.length?`<h2>Te piden un cambio</h2><div class="chlist">${L.map(x=>reqHTML(x.u,x.id,x.r,N,false,true)).join('')}</div>`:''}
  const db=$('#cdeb');if(db){const P={};const add=(k,f)=>{P[k]=P[k]||{debo:0,deben:0,dev:0};P[k][f]++};
    all.forEach(x=>{if(stOf(x.u,x.id)!=='aprobado')return;const r=x.r;
      if(x.u===cloud.uid&&(r.cu||r.con))add(r.cu||'n:'+r.con,r.dv?'dev':'debo');
      else if(r.cu===cloud.uid)add(x.u,r.dv?'dev':'deben')});
    const ks=Object.keys(P);db.innerHTML=ks.length?ks.map(k=>`<div class="urow" style="grid-template-columns:minmax(0,1fr) auto"><div class="nm">${esc(k.startsWith('n:')?k.slice(2):(N[k]&&N[k].name||'Compañero'))}</div><div class="meta" style="white-space:nowrap">Le debes <b>${P[k].debo}</b> · Te debe <b>${P[k].deben}</b> · Devueltos <b>${P[k].dev}</b></div></div>`).join(''):'<div class="pad meta">Aún no tienes cambios autorizados con compañeros. Un cambio sin día de devolución cuenta como debido; con devolución, como devuelto.</div>'}
  t.querySelectorAll('[data-acc]').forEach(b=>b.onclick=async()=>{const[u,id,e]=b.dataset.acc.split('|');const d={...(ACC[cloud.uid]||{}),[u+'|'+id]:{e,t:Date.now()}};
    b.disabled=true;try{await cloud.db.doc('acept/'+cloud.uid).set({d});ACC[cloud.uid]=d;apCache=null}catch(err){chMsg='No se pudo guardar tu respuesta.'}again()});
  t.querySelectorAll('[data-ap]').forEach(b=>b.onclick=async()=>{const[u,id,e]=b.dataset.ap.split('|');const d={...(AP[u]||{}),[id]:{e,por:cloud.uid,t:Date.now()}};
    b.disabled=true;try{await cloud.db.doc('aprob/'+u).set({d});AP[u]=d}catch(err){chMsg='No se pudo guardar la decisión.'}again()});
  t.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=async()=>{const items={...(CH[cloud.uid]||{})};delete items[b.dataset.cancel];
    b.disabled=true;try{await cloud.db.doc('cambios/'+cloud.uid).set({items});CH[cloud.uid]=items}catch(err){chMsg='No se pudo cancelar.'}again()});
}
async function cambiosMes(){const box=$('#cmes');if(!box||!cloud.db)return;const L=[];
  for(const u in CH)for(const id in CH[u]){if(stOf(u,id)!=='aprobado')continue;const r=CH[u][id];
    [[r.f,r.a],[r.dv,r.a2]].forEach(([f,a])=>{if(!f)return;const[y,m]=f.split('-').map(Number);if(y===YEAR&&m-1===mon)L.push({u,f,a,r})})}
  if(!L.length)return;L.sort((a,b)=>a.f.localeCompare(b.f));const N=await names(L.map(x=>x.u));
  box.innerHTML=`<h2>Cambios autorizados en ${MESES[mon]}</h2>`+L.map(x=>`<div class="req"><div class="ln" style="margin:0">${fdate(x.f)} · <b>${esc(N[x.u]&&N[x.u].name||'Compañero')}</b> (T${esc(x.r.team)}) hace ${cchip(x.a)} ${esc(cname(x.a))}${x.r.con?` · con ${esc(x.r.con)}${x.r.ct?' (T'+esc(x.r.ct)+')':''}`:''}</div></div>`).join('')}
/* un valor ' ' en edits significa "libre": code() lo devuelve como cadena no vacía */
const _code=code;
function anioView(){
  const t=$('#tv');
  let h='<tr><th></th>'+Array.from({length:31},(_,i)=>`<th>${i+1}</th>`).join('')+'</tr>';
  for(let m=0;m<12;m++){h+=`<tr><th>${MESES[m].slice(0,3)}</th>`;for(let d=1;d<=31;d++){if(d>dim(m)){h+='<td></td>';continue}const c=code(m,d),c2=code2(m,d);h+=`<td class="${c?'c-'+c:''} ${isFest(m,d)?'fest':''}">${c}${c2?`<sup>${c2}</sup>`:''}</td>`}h+='</tr>'}
  let tot={};for(let m=0;m<12;m++){const o=monthCounts(m);for(const k in o)tot[k]=(tot[k]||0)+o[k]}
  const hrs=[...Array(12).keys()].reduce((s,m)=>s+monthHours(m),0);
  t.innerHTML=`<div class="year"><table>${h}</table></div>
  <div class="stats">${[['M','Mañanas'],['T','Tardes'],['N','Noches'],['R','Retenes'],['I','Intensivas'],['C','Compens.'],['F','Formación']].map(([k,l])=>`<div class="stat"><b>${tot[k]||0}</b><span>${l}</span></div>`).join('')}<div class="stat"><b>${Math.round(hrs)}</b><span>Horas del año</span></div></div>
  <p class="note">Horas: 8 h por turno de mañana, tarde o noche y 7,42 h por jornada intensiva o formación, como en tu hoja FTT. Los festivos van subrayados.</p>`;
}

/* ============ NÓMINA ============ */
/* Importes a 0: cada persona pone los suyos en «Precios y porcentajes» y se guardan en su cuenta.
   Solo van de serie los tipos generales de cotización del trabajador. */
const PRICES0={base:0,compl:0,integ:0,disp:0,zona:0,efic:0,turno:0,noct:0,llam:0,he175:0,he100:0,rl:0,rf:0,cfe:0,cll:0,clf:0,extra:0,km:0,dieta:0,luz:0,seguro:0,
  irpf:0,ss:4.7,des:1.55,fp:0.1,mei:0.15,he_ret:4.7,sind:0,pens:0,dietaDed:0};
const CONCEPTOS=[
 ['base','Salario base',1,0],['compl','Salario personal complem.',1,0],['integ','Plus variable integración',1,0],['disp','Plus de disponibilidad',1,0],['zona','Plus de zona',1,0],
 ['efic','Paga eficiencia',0,1],['turno','Turno cerrado',0,1],['noct','Horas nocturnas',0,1],['llam','Plus de llamada',0,1],['he175','Horas extra 175%',0,1],['he100','Horas extra 100%',0,1],
 ['rl','Plus retén laborable',0,1],['rf','Plus retén festivo',0,1],['cfe','Compl. fiestas especiales',0,1],['cll','Compl. llamada laborable',0,1],['clf','Compl. llamada festivo',0,1],['extra','Paga extra',0,1]];
function sugeridas(m){
  const first=(new Date(YEAR,m,1).getDay()+6)%7; let tn=0,nn=0,rl=0,rf=0;
  for(let d=1;d<=dim(m);d++){const wd=(first+d-1)%7;
    [code(m,d),code2(m,d)].filter(Boolean).forEach(c=>{if('MTN'.includes(c)||vacI(m,d,c))tn+=turnMult(m,d); if(c==='N')nn++; if(c==='R'){wd>=5||isFest(m,d)?rf++:rl++}})}
  return {efic:m===9?1:0,turno:tn,noct:nn*8,rl,rf,extra:[1,4,7,10].includes(m)?1:0};
}
let nm=(()=>{const n=new Date();return n.getFullYear()===YEAR?n.getMonth():1})(), showSet=false;
function calcNomina(m,P,U){
  const g=k=>(U[k]??0), L={};
  const F=k=>L[k]=g(k)*P[k];
  const fixed=['base','compl','integ','disp','zona'].map(k=>(L[k]=P[k]));
  ['efic','turno','noct','llam','he175','he100','rl','rf','cfe','cll','clf','extra'].forEach(F);
  L.km=g('km')*P.km; L.dieta=g('dieta')*P.dieta; L.luz=P.luz; L.seguro=2*P.seguro;
  const sum=(...k)=>k.reduce((s,x)=>s+L[x],0);
  const dev=sum('base','compl','integ','disp','zona','efic','turno','noct','llam','he175','he100','rl','rf','cfe','cll','clf','extra','luz','seguro');
  const baseIrpf=sum('base','compl','integ','disp','zona','efic','turno','noct','llam','he175','he100','rl','rf','cfe','cll','clf','extra','km','dieta');
  const rem=sum('base','compl','integ','disp','zona','efic','turno','noct','llam','rl','rf','cfe','cll','clf','km','dieta','luz','seguro');
  const prorr=L.base*5/12, tot=rem+prorr, bcc=Math.min(tot,5101.2);
  const R=[];
  const add=(l,base,rate,imp,eur)=>R.push({l,base,rate,imp,eur});
  add('IRPF',baseIrpf,P.irpf,baseIrpf*P.irpf/100);
  add('Valor retribuciones en especie',1,null,L.luz+L.seguro);
  add('Ingreso a cuenta retrib. especie',L.luz,P.irpf,L.luz*P.irpf/100);
  add('Seguridad Social',bcc,P.ss,bcc*P.ss/100);
  add('Desempleo',bcc,P.des,bcc*P.des/100);
  add('Formación profesional',bcc,P.fp,bcc*P.fp/100);
  add('Horas extra',L.he175,P.he_ret,L.he175*P.he_ret/100);
  add('MEI (equidad intergeneracional)',bcc,P.mei,bcc*P.mei/100);
  const t1=tot<bcc?0:(tot>5611.32?510.12:tot-bcc);
  const t2=(tot-bcc-510.12)<0?0:(tot>7651.8?2040.48:tot-bcc-510.12);
  const t3=(tot-(bcc+510.12+2040.48))<0?0:tot-7651.8;
  add('Exceso 10% base máx.',t1,0.19,t1*.0019);add('Exceso 10–50% base máx.',t2,0.21,t2*.0021);add('Exceso 50% base máx.',t3,0.24,t3*.0024);
  add('Kilometraje (nota de gastos)',g('km'),P.km,L.km,true);
  add('Dieta (nota de gastos)',g('dieta'),P.dietaDed,g('dieta')*P.dietaDed,true);
  add('Cuota sindical UGT',1,P.sind,P.sind,true);
  add('Aportación pensiones',1,P.pens,P.pens,true);
  const ret=R.reduce((s,r)=>s+r.imp,0);
  return {L,dev,R,ret,neto:dev-ret,bcc,tot,baseIrpf};
}
const n2=x=>x.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'});
const openG={var:true,fix:false,ret:false};
/* Qué se cobra en la nómina del mes m de YEAR:
   - lo que sale del calendario (turnos, nocturnas, plus de retén…) del MES ANTERIOR;
   - las entradas de retén solo cuando su parte está aprobado, en la nómina que elegiste (ret.cobro='aaaa-m'). */
const RETK=['llam','he175','turno','noct','dieta','km'];
const rawY=(y,m)=>store.get('var'+y+'-'+m,{});
function withYear(y,fn){if(y===YEAR)return fn();if(!YEARS.includes(y))return null;const sY=YEAR,sE=edits,sF=festOv;
  try{YEAR=y;edits=store.get('edits'+y,{});festOv=store.get(fkey(),{});return fn()}finally{YEAR=sY;edits=sE;festOv=sF}}
const PTN={p:'sin hacer',h:'hecho, esperando aprobación',a:'aprobado'};
const pchip=r=>{const s=parteOf(r);return `<span class="pchip pt-${s}">${s==='a'?(r.cobro?'Nóm. '+MESES[+r.cobro.split('-')[1]].slice(0,3):'Aprob.'):s==='h'?'Hecho':'Sin hacer'}</span>`};
const parteOf=r=>r&&r.parte==='a'?'a':r&&r.parte==='h'?'h':'p';
function allRet(){const L=[];for(const y of [YEAR-1,YEAR,YEAR+1])for(let m=0;m<12;m++){const X=rawY(y,m);for(const d in X)if(X[d]&&X[d].ret)L.push({y,m,d:+d,e:X[d],r:X[d].ret})}return L}
function nomUnits(m){
  const py=m>0?YEAR:YEAR-1,pm=m>0?m-1:11,t={},n={},add=(k,v)=>{if(typeof v!=='number')return;t[k]=(t[k]||0)+v;if(v)n[k]=(n[k]||0)+1};
  const C=withYear(py,()=>({D:veff(pm,true),sug:sugeridas(pm)}))||{D:rawY(py,pm),sug:{}};
  const SHIFT=['turno','noct'],cur=veff(m,true),cs=sugeridas(m);
  /* turnos y nocturnas: del mes anterior; plus de retén y lo demás: del mismo mes */
  for(const d in C.D){const e=C.D[d];for(const k of SHIFT){if(e.ret||!(k in e))continue;add(k,e[k])}}
  for(const d in cur){const e=cur[d];for(const k in e){if(k==='nota'||k==='ret'||SHIFT.includes(k)||(e.ret&&RETK.includes(k)))continue;add(k,e[k])}}
  const cob=YEAR+'-'+m,ap=[],pend=[];
  for(const x of allRet()){const st=parteOf(x.r);if(st==='a'&&x.r.cobro===cob){ap.push(x);RETK.forEach(k=>add(k,x.e[k]||0))}else if(st!=='a')pend.push(x)}
  const s=C.sug||{},sug={turno:s.turno||0,noct:s.noct||0,rl:cs.rl||0,rf:cs.rf||0,efic:m===9?1:0,extra:[1,4,7,10].includes(m)?1:0};
  return {t,n,sug,py,pm,ap,pend}}
function nomMes(m){try{const P={...PRICES0,...store.get('prices',{})};const N=nomUnits(m);const U={...N.sug,...store.get('nom'+YEAR+'-'+m,{}),...N.t};return calcNomina(m,P,U)}catch(e){return null}}
function netoMes(m){const r=nomMes(m);return r?r.neto:0}
let showAnual=false;
function anualHTML(){const rows=[],T={dev:0,irpf:0,ss:0,otr:0,neto:0,sind:0,pens:0,esp:0};
  for(let m=0;m<12;m++){const r=nomMes(m);if(!r)continue;const g=l=>r.R.filter(x=>l.some(p=>x.l.startsWith(p))).reduce((s,x)=>s+x.imp,0);
    const irpf=g(['IRPF','Ingreso a cuenta']),ss=g(['Seguridad Social','Desempleo','Formación profesional','Horas extra','MEI','Exceso']),sind=g(['Cuota sindical']),pens=g(['Aportación pensiones']),esp=g(['Valor retribuciones']);
    const otr=r.ret-irpf-ss;rows.push({m,dev:r.dev,irpf,ss,otr,neto:r.neto});T.dev+=r.dev;T.irpf+=irpf;T.ss+=ss;T.otr+=otr;T.neto+=r.neto;T.sind+=sind;T.pens+=pens;T.esp+=esp}
  const f=x=>n2(x);
  return {T,rows,html:`<div class="card" style="margin-top:12px"><h3>Resumen anual ${YEAR}<span class="meta" style="font:500 .8rem var(--sans)">para la renta</span></h3>
   <div class="htiles"><div class="htile"><span>Rendimientos íntegros</span><b>${f(T.dev)} €</b></div><div class="htile"><span>Retenciones IRPF</span><b class="n">${f(T.irpf)} €</b></div>
   <div class="htile"><span>Cotizaciones Seg. Social</span><b>${f(T.ss)} €</b></div><div class="htile"><span>Cuota sindical</span><b>${f(T.sind)} €</b></div>
   <div class="htile"><span>Aportación a pensiones</span><b>${f(T.pens)} €</b></div><div class="htile"><span>Líquido del año</span><b class="ok">${f(T.neto)} €</b></div></div>
   <div class="scroll" style="margin-top:12px"><table class="atab"><thead><tr><th>Mes</th><th>Devengos</th><th>IRPF</th><th>Seg. Social</th><th>Otras</th><th>Líquido</th></tr></thead><tbody>
   ${rows.map(x=>`<tr><td>${MESES[x.m].slice(0,3)}</td><td>${f(x.dev)}</td><td>${f(x.irpf)}</td><td>${f(x.ss)}</td><td>${f(x.otr)}</td><td>${f(x.neto)}</td></tr>`).join('')}
   <tr class="tot"><td>Total</td><td>${f(T.dev)}</td><td>${f(T.irpf)}</td><td>${f(T.ss)}</td><td>${f(T.otr)}</td><td>${f(T.neto)}</td></tr></tbody></table></div>
   <div class="btns"><button id="cpa">Copiar resumen para Excel</button></div><div id="cpab"></div>
   <p class="note">Es una estimación hecha con tus variables de cada mes. Para la declaración usa siempre el certificado de retenciones de la empresa; este resumen te sirve para comprobarlo. "Otras" son cuota sindical, pensiones, especie y notas de gastos.</p></div>`}}
/* ---- Primeros pasos de la nómina y tablas salariales ----
   Las tablas están en la base de datos privada (colección «nominatab», un documento por año:
   {anio, categorias:[{id,nombre,precios:{base:…,…}}]}); solo las leen las cuentas aprobadas y
   nunca van en el código. Lo que se aplica de una tabla se guarda en tus precios, y «nomtab»
   recuerda año y categoría para avisar cuando salga la tabla de un año nuevo. */
let nomTabs=null,nomTabErr=false,nomStep=null;
async function cargarTablas(){if(nomTabs||!cloud.db)return;
  try{const s=await cloud.db.collection('nominatab').get();nomTabs=s.docs.map(d=>d.data()).filter(t=>t&&t.anio&&Array.isArray(t.categorias)).sort((a,b)=>b.anio-a.anio)}catch(e){nomTabErr=true;nomTabs=[]}
  if(tab==='nomina')nominaView()}
const sinImportes=()=>!(+store.get('prices',{}).base>0);
function aplicarTabla(t,c){store.set('prices',{...store.get('prices',{}),...c.precios});store.set('nomtab',{anio:t.anio,cat:c.id,nombre:c.nombre});store.set('nomskip',false)}
function nomIntroHTML(){
  const elegida=store.get('nomtab',null);
  if(nomStep==='tabla'){
    if(!nomTabs)return `<div class="card nset"><h3>Tablas salariales</h3><p class="note">Cargando tablas…</p></div>`;
    if(!nomTabs.length)return `<div class="card nset"><h3>Tablas salariales</h3><p class="note">${nomTabErr?'No se han podido cargar las tablas. Prueba con conexión.':'Aún no hay tablas salariales cargadas. Mientras tanto puedes poner tus importes a mano.'}</p><div class="btns"><button id="nsman">Poner mis importes</button><button id="nsback">Volver</button></div></div>`;
    const a=+(store.get('nomtabsel',{}).anio)||nomTabs[0].anio,t=nomTabs.find(x=>x.anio===a)||nomTabs[0];
    return `<div class="card nset"><h3>Usar tabla salarial</h3>
     <div class="filters"><label class="meta">Año<select id="nsanio">${nomTabs.map(x=>`<option value="${x.anio}" ${x.anio===t.anio?'selected':''}>${x.anio}</option>`).join('')}</select></label>
     <label class="meta">Categoría<select id="nscat">${t.categorias.map(c=>`<option value="${esc(c.id)}" ${elegida&&elegida.cat===c.id?'selected':''}>${esc(c.nombre)}</option>`).join('')}</select></label></div>
     <div class="btns"><button class="bp" id="nsapl">Aplicar</button><button id="nsback">Volver</button></div>
     <p class="note">Se rellenan los importes de la tabla. Los que son solo tuyos (complemento personal, IRPF, cuota sindical, pensiones) los pones tú en «Editar precios y porcentajes».</p></div>`}
  if(sinImportes()&&!store.get('nomskip',false))return `<div class="card nset"><h3>Configura tu nómina</h3>
     <p class="note" style="margin-top:0">Aún no tienes importes. Elige cómo empezar:</p>
     <div class="nopts"><button class="bp" id="nstab"><b>Usar tabla salarial</b><span>Elige año y categoría y se rellenan solos</span></button>
     <button id="nsman"><b>Poner mis importes</b><span>Los escribes a mano</span></button>
     <button id="nsskip"><b>Más tarde</b><span>Lo harás en otro momento</span></button></div></div>`;
  if(sinImportes())return `<div class="card nset slim"><span>Tu nómina no tiene importes.</span><button id="nsopen">Configurar</button></div>`;
  if(elegida&&nomTabs){const nueva=nomTabs.find(t=>t.anio>elegida.anio&&t.categorias.some(c=>c.id===elegida.cat));
    if(nueva)return `<div class="card nset slim"><span>Ya está la tabla salarial de ${nueva.anio} para ${esc(elegida.nombre||elegida.cat)}.</span><button class="bp" id="nsupd" data-a="${nueva.anio}">Actualizar importes</button></div>`}
  return ''}
function nomIntroWire(){
  const b=id=>$('#'+id);
  if(b('nstab'))b('nstab').onclick=()=>{nomStep='tabla';cargarTablas();nominaView()};
  if(b('nsman'))b('nsman').onclick=()=>{nomStep=null;store.set('nomskip',true);showSet=true;nominaView();setTimeout(()=>$('#set')&&$('#set').scrollIntoView({behavior:'smooth'}),50)};
  if(b('nsskip'))b('nsskip').onclick=()=>{store.set('nomskip',true);nominaView()};
  if(b('nsopen'))b('nsopen').onclick=()=>{store.set('nomskip',false);nominaView()};
  if(b('nsback'))b('nsback').onclick=()=>{nomStep=null;nominaView()};
  if(b('nsanio'))b('nsanio').onchange=e=>{store.set('nomtabsel',{anio:+e.target.value});nominaView()};
  if(b('nsapl'))b('nsapl').onclick=()=>{const t=nomTabs.find(x=>x.anio===+b('nsanio').value),c=t&&t.categorias.find(x=>x.id===b('nscat').value);if(!c)return;
    aplicarTabla(t,c);nomStep=null;showSet=true;nominaView()};
  if(b('nsupd'))b('nsupd').onclick=e=>{const el=store.get('nomtab',{}),t=nomTabs.find(x=>x.anio===+e.target.dataset.a),c=t&&t.categorias.find(x=>x.id===el.cat);if(!c)return;
    if(!confirm(`Se pondrán los importes de la tabla ${t.anio} de ${c.nombre}. Los importes que no vienen en la tabla no se tocan. ¿Seguir?`))return;aplicarTabla(t,c);nominaView()};
}
function nominaView(){
  const v=$('#view'); $('#title').textContent='Nómina estimada'; $('#sub').textContent='';
  if(!nomTabs&&cloud.db)cargarTablas();
  const P={...PRICES0,...store.get('prices',{})};
  const key='nom'+YEAR+'-'+nm; const NU=nomUnits(nm), sug=NU.sug, saved=store.get(key,{});
  const DT=NU;
  const U={...sug,...saved,...DT.t};
  const PEN=NU.pend.filter(x=>x.y*12+x.m<YEAR*12+nm), nPH=PEN.filter(x=>parteOf(x.r)==='h').length;
  const srcH=`<p class="meta nsrc">Se cobran aquí: turnos y nocturnas de <b>${MESES[NU.pm].toLowerCase()} ${NU.py}</b>, plus de retén de <b>${MESES[nm].toLowerCase()}</b>${NU.ap.length?` y <b>${NU.ap.length}</b> entrada${NU.ap.length>1?'s':''} de retén con parte aprobado`:''}.${PEN.length?` <span class="npend">${PEN.length} entrada${PEN.length>1?'s':''} de retén sin aprobar (${nPH} esperando aprobación) no suma${PEN.length>1?'n':''} todavía.</span>`:''}</p>`;
  const r=calcNomina(nm,P,U);
  const VAR=CONCEPTOS.filter(c=>!c[2]);
  const vrow=(k,l,hint)=>`<div class="vrow"><div class="nm">${l}<div class="sub">${n2(P[k])} € × ud.${DT.n[k]?` · de Variables (${DT.n[k]} d.)`:hint}</div></div><input data-u="${k}" type="number" inputmode="decimal" step="any" min="0" value="${U[k]??0}" aria-label="${l}, unidades" ${DT.n[k]?'disabled':''}><div class="amt ${r.L[k]?'':'zero'}">${n2(r.L[k])} €</div></div>`;
  const vars=VAR.map(([k,l])=>{const h=sug[k]!==undefined?(saved[k]!==undefined&&saved[k]!==sug[k]?` · editado (calendario: ${sug[k]})`:` · auto`):'';return vrow(k,l,h)}).join('')+vrow('km','Kilometraje (nota de gastos)','')+vrow('dieta','Dieta (nota de gastos)','');
  const fixRows=[['base','Salario base'],['compl','Salario personal complem.'],['integ','Plus variable integración'],['disp','Plus de disponibilidad'],['zona','Plus de zona']].map(([k,l])=>`<div class="vrow ro"><div class="nm">${l}</div><div class="amt">${n2(r.L[k])} €</div></div>`).join('')
    +`<div class="vrow ro"><div class="nm">Luz (en especie)</div><div class="amt">${n2(r.L.luz)} €</div></div><div class="vrow ro"><div class="nm">Seguro médico ×2 (en especie)</div><div class="amt">${n2(r.L.seguro)} €</div></div>`;
  const fixTot=['base','compl','integ','disp','zona','luz','seguro'].reduce((s,k)=>s+r.L[k],0);
  const varTot=r.dev-fixTot;
  const retRows=r.R.map(x=>`<div class="vrow ro" style="grid-template-columns:1fr auto 92px"><div class="nm">${x.l}${x.base?`<div class="sub">base ${n2(x.base)}</div>`:''}</div><div class="sub">${x.rate==null?'':x.eur?n2(x.rate)+' €':+x.rate.toFixed(2)+' %'}</div><div class="amt ${x.imp?'':'zero'}">${n2(x.imp)} €</div></div>`).join('');
  const pctRet=Math.round(100*r.ret/Math.max(r.dev,1));
  v.innerHTML=`<div class="monthnav"><button id="pv" aria-label="Mes anterior">←</button><strong>${MESES[nm]} ${YEAR}</strong><button id="nx" aria-label="Mes siguiente">→</button></div>
  ${srcH}${nomIntroHTML()}
  <div class="ncols"><div class="nhero"><div class="nh1"><div><span class="lbl">Líquido estimado a percibir</span><b class="big">${n2(r.neto)} €</b></div>${(()=>{if(nm===0)return '';const pv=netoMes(nm-1);if(!pv)return '';const dl=100*(r.neto-pv)/pv;return `<span class="delta ${dl<0?'dn':''}">${dl>=0?'+':''}${nx(dl.toFixed(1))} % vs ${MESES[nm-1].slice(0,3)}</span>`})()}</div>
   <div class="nh2"><div><span>Total devengos</span><b class="pos">${n2(r.dev)} €</b></div><div><span>Total deducciones</span><b class="neg">−${n2(r.ret)} €</b></div></div>
   <div class="nh3"><button class="bp" id="cpn">Copiar para Excel</button><button id="gv">Apuntar día a día</button></div><div id="cpnb"></div></div>
   <div class="card"><h3>Últimos meses <span class="meta" style="font:500 .8rem var(--sans)">Líquido (€)</span></h3>${(()=>{const ms=[];for(let m=Math.max(0,nm-5);m<=nm;m++)ms.push({m,v:netoMes(m)});const mx=Math.max(...ms.map(x=>x.v),1);
     return `<div class="bars" style="grid-template-columns:repeat(${ms.length},minmax(0,1fr))">${ms.map(x=>`<div class="${x.m===nm?'cur':''}"><small>${Math.round(x.v).toLocaleString('es-ES',{useGrouping:'always'})}</small><i style="height:${Math.max(3,Math.round(100*x.v/mx*0.78))}%"></i><span>${MESES[x.m].slice(0,3)}</span></div>`).join('')}</div>`})()}</div></div>
  <details class="grp" data-g="var" ${openG.var?'open':''}><summary>Devengos variables<span>${n2(r.dev-fixTot)} €</span></summary>${vars}</details>
  <details class="grp" data-g="fix" ${openG.fix?'open':''}><summary>Fijos y en especie<span>${n2(fixTot)} €</span></summary>${fixRows}</details>
  <details class="grp" data-g="ret" ${openG.ret?'open':''}><summary>Deducciones<span>−${n2(r.ret)} €</span></summary>${retRows}</details>
  <div class="btns"><button id="anu">${showAnual?'Ocultar':'Ver'} resumen anual</button><button id="rs">Restaurar sugeridas</button><button id="ps">${showSet?'Ocultar':'Editar'} precios y porcentajes</button></div>
  <div id="anb"></div><div id="set"></div>
  <p class="note">Base de cotización: ${n2(r.bcc)} €. Estimación con las fórmulas de tu hoja RESUMEN. Turnos, nocturnas y retenes se sugieren desde tu calendario (un retén en sábado, domingo o festivo marcado en Turnos cuenta como retén festivo). Horas extra, llamadas y complementos los introduces tú.</p>`;
  nomIntroWire();
  navMes(()=>nm,m=>{nm=m},()=>nominaView());
  v.querySelectorAll('details.grp').forEach(d=>d.ontoggle=()=>{openG[d.dataset.g]=d.open});
  v.querySelectorAll('input[data-u]').forEach(i=>i.onchange=()=>{const s=store.get(key,{});s[i.dataset.u]=parseFloat(i.value)||0;store.set(key,s);nominaView()});
  $('#gv').onclick=()=>{vm=nm>0?nm-1:0;go('variables')};
  $('#rs').onclick=()=>{store.set(key,{});nominaView()};
  $('#ps').onclick=()=>{showSet=!showSet;nominaView()};
  $('#anu').onclick=()=>{showAnual=!showAnual;nominaView();if(showAnual)setTimeout(()=>$('#anb')&&$('#anb').scrollIntoView({behavior:'smooth'}),50)};
  if(showAnual){const A=anualHTML();$('#anb').innerHTML=A.html;$('#cpa').onclick=()=>{const f=x=>x.toFixed(2).replace('.',',');
    const L=[`Resumen anual ${YEAR}`,'','Mes\tDevengos\tIRPF\tSeg. Social\tOtras\tLíquido',...A.rows.map(x=>[MESES[x.m],f(x.dev),f(x.irpf),f(x.ss),f(x.otr),f(x.neto)].join('\t')),['Total',f(A.T.dev),f(A.T.irpf),f(A.T.ss),f(A.T.otr),f(A.T.neto)].join('\t'),'',
      `Rendimientos íntegros\t${f(A.T.dev)}`,`Retenciones IRPF\t${f(A.T.irpf)}`,`Cotizaciones Seguridad Social\t${f(A.T.ss)}`,`Cuota sindical\t${f(A.T.sind)}`,`Aportación a pensiones\t${f(A.T.pens)}`];
    copyText(L.join('\n'),$('#cpa'),$('#cpab'))}}
  $('#cpn').onclick=()=>{const f=x=>x.toFixed(2).replace('.',','),L=[`Nómina estimada\t${MESES[nm]} ${YEAR}`,'','Concepto\tUnidades\tPrecio\tImporte'];
    const NM={...Object.fromEntries(CONCEPTOS.map(c=>[c[0],c[1]])),km:'Kilometraje (nota de gastos)',dieta:'Dieta (nota de gastos)'};
    ['base','compl','integ','disp','zona'].forEach(k=>L.push(`${NM[k]}\t\t\t${f(r.L[k])}`));
    [...VAR.map(c=>c[0]),'km','dieta'].forEach(k=>{if(r.L[k])L.push(`${NM[k]}\t${nx(U[k])}\t${f(P[k])}\t${f(r.L[k])}`)});
    L.push(`Luz (en especie)\t\t\t${f(r.L.luz)}`,`Seguro médico ×2 (en especie)\t\t\t${f(r.L.seguro)}`,`Total devengos\t\t\t${f(r.dev)}`,'','Retención\tBase\tTipo\tImporte');
    r.R.forEach(x=>L.push(`${x.l}\t${x.base?f(x.base):''}\t${x.rate==null?'':x.eur?f(x.rate)+' €':nx(+x.rate.toFixed(2))+' %'}\t${f(x.imp)}`));
    L.push(`Total retenciones\t\t\t${f(r.ret)}`,'',`Líquido a percibir\t\t\t${f(r.neto)}`);
    copyText(L.join('\n'),$('#cpn'),$('#cpnb'))};
  if(showSet){const names={base:'Salario base',compl:'Complemento personal',integ:'Plus integración',disp:'Plus disponibilidad',zona:'Plus de zona',efic:'Paga eficiencia',turno:'Turno cerrado',noct:'Hora nocturna',llam:'Plus llamada',he175:'Hora extra 175%',he100:'Hora extra 100%',rl:'Retén laborable',rf:'Retén festivo',cfe:'Comp. fiestas especiales',cll:'Comp. llamada laborable',clf:'Comp. llamada festivo',extra:'Paga extra',km:'Kilometraje €/km',dieta:'Dieta',luz:'Luz',seguro:'Seguro médico (por persona)',irpf:'IRPF %',ss:'Seguridad Social %',des:'Desempleo %',fp:'Formación prof. %',mei:'MEI %',he_ret:'Retención horas extra %',sind:'Cuota sindical',pens:'Aportación pensiones',dietaDed:'Dieta (descuento por unidad)'};
    $('#set').innerHTML='<h2>Precios y porcentajes</h2>'+catHTML()+'<div class="filters">'+Object.keys(names).map(k=>`<label class="meta">${names[k]}<input data-p="${k}" type="number" step="any" value="${P[k]}"></label>`).join('')+'</div><div class="btns"><button id="rp">Borrar todos los precios</button></div>';
    document.querySelectorAll('input[data-p]').forEach(i=>i.onchange=()=>{const s=store.get('prices',{});s[i.dataset.p]=parseFloat(i.value)||0;store.set('prices',s);nominaView()});
    $('#rp').onclick=()=>{if(!confirm('¿Borrar todos tus precios y porcentajes? Tendrás que volver a ponerlos.'))return;store.set('prices',{});nominaView()};
    catWire();
  }
}
/* «Tu categoría» dentro de Precios y porcentajes: grupo y nivel de la tabla salarial (ids g{grupo}n{nivel}) */
let catSel=null;
function catTab(){if(!nomTabs||!nomTabs.length)return null;const a=(catSel&&catSel.anio)||(store.get('nomtab',{}).anio)||nomTabs[0].anio;return nomTabs.find(t=>t.anio===+a)||nomTabs[0]}
function catHTML(){
  if(!nomTabs&&!cloud.db)return '';
  if(!nomTabs){cargarTablas();return '<div class="card nset"><h3>Tu categoría</h3><p class="note">Cargando tablas salariales…</p></div>'}
  const t=catTab();if(!t)return `<div class="card nset"><h3>Tu categoría</h3><p class="note">${nomTabErr?'No se han podido cargar las tablas salariales. Prueba con conexión.':'Aún no hay tablas salariales cargadas.'}</p></div>`;
  const G={};t.categorias.forEach(c=>{const m=/^g(\d+)n(\d+)$/.exec(c.id);if(!m)return;const g=+m[1];(G[g]=G[g]||{nombre:c.nombre.split(' · ').slice(0,2).join(' · '),niv:[]}).niv.push(+m[2])});
  const el=store.get('nomtab',null),m0=el&&/^g(\d+)n(\d+)$/.exec(el.cat||'');
  const gs=Object.keys(G).map(Number).sort((a,b)=>a-b);if(!gs.length)return '';
  const g=(catSel&&catSel.g)||(m0?+m0[1]:gs[0]),n=(catSel&&catSel.n)||(m0?+m0[2]:1),niv=(G[g]||G[gs[0]]).niv.sort((a,b)=>a-b);
  return `<div class="card nset"><h3>Tu categoría</h3>
   ${el?`<p class="note" style="margin-top:0">Ahora tienes aplicada: <b>${esc(el.nombre||el.cat)}</b> (tabla ${esc(el.anio)}).</p>`:'<p class="note" style="margin-top:0">Elige tu grupo y nivel y se ponen los importes de la tabla salarial.</p>'}
   <div class="filters"><label class="meta">Año<select id="ctA">${nomTabs.map(x=>`<option value="${x.anio}" ${x.anio===t.anio?'selected':''}>${x.anio}</option>`).join('')}</select></label>
   <label class="meta">Grupo<select id="ctG">${gs.map(x=>`<option value="${x}" ${x===g?'selected':''}>${esc(G[x].nombre)}</option>`).join('')}</select></label>
   <label class="meta">Nivel<select id="ctN">${niv.map(x=>`<option value="${x}" ${x===n?'selected':''}>Nivel ${x}</option>`).join('')}</select></label></div>
   <div class="btns"><button class="bp" id="ctOk">Aplicar importes de la tabla</button></div>
   <p class="note">Se ponen el salario base, la paga extra y eficiencia, y los pluses de tu grupo y nivel. Lo que es solo tuyo (complemento personal, integración, IRPF, cuota sindical, pensiones…) no se toca.</p></div>`}
function catWire(){const ch=()=>{catSel={anio:+$('#ctA').value,g:+$('#ctG').value,n:+$('#ctN').value};nominaView()};
  if(!$('#ctOk'))return;$('#ctA').onchange=ch;$('#ctG').onchange=ch;$('#ctN').onchange=ch;
  $('#ctOk').onclick=()=>{const t=catTab(),c=t&&t.categorias.find(x=>x.id===`g${$('#ctG').value}n${$('#ctN').value}`);if(!c)return;
    if(!confirm(`Se pondrán los importes de la tabla ${t.anio} de ${c.nombre}. Los importes que no vienen en la tabla no se tocan. ¿Seguir?`))return;
    aplicarTabla(t,c);catSel=null;nominaView()}}


/* ============ VARIABLES DÍA A DÍA ============ */
const DCON=[
 {k:'turno',l:'Turno cerrado',s:'Turno',step:1,max:99},
 {k:'noct',l:'Horas nocturnas',s:'Noct.',step:1,max:16,u:'h'},
 {k:'rl',l:'Retén laborable',s:'Ret. lab.',step:1,max:1},
 {k:'rf',l:'Retén festivo',s:'Ret. fest.',step:1,max:1},
 {k:'llam',l:'Plus de llamada',s:'Llamada',step:1,max:9},
 {k:'he175',l:'Horas extra 175%',s:'HE 175',step:.5,max:24,u:'h'},
 {k:'he100',l:'Horas extra 100%',s:'HE 100',step:.5,max:24,u:'h'},
 {k:'cfe',l:'Compl. fiestas especiales',s:'C. fiestas',step:1,max:1},
 {k:'cll',l:'Compl. llamada laborable',s:'C. llam. lab.',step:1,max:9},
 {k:'clf',l:'Compl. llamada festivo',s:'C. llam. fest.',step:1,max:9},
 {k:'km',l:'Kilometraje',s:'Km',step:1,max:999,u:'km'},
 {k:'dieta',l:'Dieta',s:'Dieta',step:1,max:3}];
const SV=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const VICO=[
 {k:['turno'],l:'Turno cerrado',svg:SV('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16"/>')},
 {k:['noct'],l:'Nocturnas',svg:SV('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>')},
 {k:['rl','rf'],l:'Retén',svg:SV('<path d="M5 21V4h11l-2 4 2 4H5"/>')},
 {k:['llam','cll','clf'],l:'Llamada',svg:SV('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>')},
 {k:['he175','he100'],l:'Horas extra',svg:SV('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>')},
 {k:['km'],l:'Km',svg:SV('<path d="M4 16l2-6h12l2 6v3H4z"/><circle cx="8" cy="16" r="1"/><circle cx="16" cy="16" r="1"/>')},
 {k:['dieta','cfe'],l:'Dieta / fiestas',svg:SV('<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10"/>')}];
const VNOTE=SV('<path d="M4 20h4L19 9l-4-4L4 16z"/>');
/* Variables del día: lo guardado (vraw) son solo tus cambios; lo demás sale solo del calendario (autoDay).
   Un valor guardado manda sobre el del calendario, también un 0. */
const vraw=m=>store.get('var'+YEAR+'-'+m,{});
function veff(m,keep0){const X=vraw(m),o={};
  for(let d=1;d<=dim(m);d++){const a=autoDay(m,d),s=X[d];if(!s&&!Object.keys(a).length)continue;const e={...a,...(s||{})};
    if(!keep0)for(const k in e)if(e[k]===0)delete e[k];o[d]=e}
  return o}
const vget=m=>veff(m,false);
function dailyTotals(m){const D=veff(m,true),t={},n={};
  for(const d in D)for(const k in D[d]){const v=D[d][k];if(k!=='nota'&&typeof v==='number'){t[k]=(t[k]||0)+v;if(v)n[k]=(n[k]||0)+1}}
  return {t,n}}
let vm=(()=>{const n=new Date();return n.getFullYear()===YEAR?n.getMonth():1})(), vd=null;
/* turnos cerrados por turno trabajado: festivo entre semana 3, fin de semana 2, laborable 1 */
const turnMult=(m,d)=>isWE(m,d)?2:isFest(m,d)?3:1;
/* vacaciones pedidas en un día de intensiva: se cobra el turno igual */
const vacI=(m,d,c)=>c==='V'&&baseCode(m,d)==='I';
function autoDay(m,d){const we=isWE(m,d)||isFest(m,d),o={};
  [code(m,d),code2(m,d)].filter(Boolean).forEach(c=>{if('MTN'.includes(c)||vacI(m,d,c))o.turno=(o.turno||0)+turnMult(m,d); if(c==='N')o.noct=(o.noct||0)+8; if(c==='R')o[we?'rf':'rl']=1});return o}
/* Entradas de retén (e.ret={por,t,h,man}):
   - llamada si es sábado, domingo o festivo, o si el día anterior no cubrías a esa misma persona;
   - horas extra: 0,75 h en laborable; en sábado, domingo o festivo, todas las horas trabajadas. */
const retWE=(m,d)=>isWE(m,d)||isFest(m,d);
const retKm=()=>+store.get('varkm',0)||0; /* km ida y vuelta de cada entrada en finde o festivo */
const normP=s=>String(s||'').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function retPrev(m,d){if(d>1)return (vget(m)[d-1]||{}).ret;
  if(m>0)return (vget(m-1)[dim(m-1)]||{}).ret; return (store.get('var'+(YEAR-1)+'-11',{})[31]||{}).ret}
function retAuto(m,d,r){const we=retWE(m,d),p=retPrev(m,d),same=!!(p&&r.por&&normP(p.por)===normP(r.por));
  const h=+r.h||8, tb=turnMult(m,d);
  return {llam:we||!same?1:0,he175:we?h:0.75,turno:h>=12?tb*1.5:tb,tb,noct:r.t==='N'?8:0,dieta:we?1:0,km:we?retKm():0,why:we?'es sábado, domingo o festivo':same?'el día anterior ya cubrías a '+r.por.trim():!p?'el día anterior no entraste de retén':r.por?'el día anterior no cubrías a '+r.por.trim():'escribe por quién entras'}}
function retRecalc(m){const run=mm=>{const X=vraw(mm);let ch=false;
    for(let d=1;d<=dim(mm);d++){const e=X[d];if(!e||!e.ret||e.ret.man)continue;const a=retAuto(mm,d,e.ret);
      if(RETK.some(k=>(e[k]||0)!==a[k])){RETK.forEach(k=>{if(a[k])e[k]=a[k];else delete e[k]});ch=true}}
    if(ch)store.set('var'+YEAR+'-'+mm,X)};
  run(m);if(m<11)run(m+1)}
function variablesView(){
  const v=$('#view'); $('#title').textContent='Variables del mes'; $('#sub').textContent='';
  const D=vget(vm), T=dailyTotals(vm), first=new Date(YEAR,vm,1).getDay();
  const DS=['D','L','M','X','J','V','S'];
  const fmt=(x)=>Number.isInteger(x)?x:x.toFixed(1).replace('.',',');
  const f1=(first+6)%7,now=new Date();
  let cells='';for(const x of['L','M','X','J','V','S','D'])cells+=`<div class="dow">${x}</div>`;
  for(let i=0;i<f1;i++)cells+='<div class="vday blank"></div>';
  for(let d=1;d<=dim(vm);d++){
    const wd=(f1+d-1)%7,c=code(vm,d).trim(),e=D[d]||{};
    const ic=VICO.filter(g=>g.k.some(k=>e[k])).map(g=>`<span class="vi" title="${g.l}">${g.svg}</span>`).join('')+(e.nota?`<span class="vi" title="Nota">${VNOTE}</span>`:'');
    const has=DCON.some(x=>e[x.k])||e.nota;
    cells+=`<button class="vday ${c?'c-'+c:''} ${has?'has':''} ${vd===d?'sel':''} ${wd>=5?'we':''} ${isFest(vm,d)?'fest':''} ${now.getFullYear()===YEAR&&now.getMonth()===vm&&now.getDate()===d?'today':''}" data-d="${d}" aria-label="${d} de ${MESES[vm]}, ${LEG[c||'_']}${has?', con variables':''}"><span class="vh"><b>${d}</b>${e.ret?`<span class="pdot pt-${parteOf(e.ret)}" title="Parte: ${PTN[parteOf(e.ret)]}"></span>`:''}<i>${c}</i></span><span class="vis">${ic}</span></button>`}
  v.innerHTML=`<div class="monthnav"><button id="pv" aria-label="Mes anterior">←</button><strong>${MESES[vm]} ${YEAR}</strong><button id="nx" aria-label="Mes siguiente">→</button></div>
  ${(()=>{const g=k=>T.t[k]||0;const tl=[['Turnos',g('turno')],['Nocturnas',fmt(g('noct'))+' h'],['Retenes',g('rl')+g('rf')],['Llamadas',g('llam')],['H. extra',fmt(g('he175')+g('he100'))],['Km',g('km')],['Dietas',g('dieta')]];
    return `<div class="vtiles">${tl.slice(0,6).map(([l,x])=>`<div class="vtile"><span>${l}</span><b>${x}</b></div>`).join('')}</div>`})()}
 <div class="btns"><button id="gn">Ver en nómina</button><button id="cpv">Copiar para Excel</button></div><div id="cpvb"></div>
  <div class="vcal">${cells}</div>
  <div class="vleg">${VICO.map(g=>`<span><span class="vi">${g.svg}</span>${g.l}</span>`).join('')}<span><span class="vi">${VNOTE}</span>Nota</span></div>
  ${(()=>{const A=allRet().filter(x=>x.y===YEAR),np=A.filter(x=>parteOf(x.r)==='p').length,nh=A.filter(x=>parteOf(x.r)==='h').length;
    return np+nh?`<div class="banner pbann">Partes de retén ${YEAR}: ${np?`<b>${np}</b> sin hacer`:''}${np&&nh?' · ':''}${nh?`<b>${nh}</b> esperando aprobación`:''}. Solo suma en nómina lo aprobado.</div>`:''})()}
  ${(()=>{const RE=Object.keys(D).map(Number).filter(d=>D[d]&&D[d].ret).sort((a,b)=>a-b);let ny=0;for(let mm=0;mm<12;mm++){const X=vget(mm);for(const d in X)if(X[d]&&X[d].ret)ny++}
    const DW=['dom','lun','mar','mié','jue','vie','sáb'];
    const rows=RE.map(d=>{const e=D[d],r=e.ret;return `<tr data-rd="${d}" style="cursor:pointer"><td>${DW[new Date(YEAR,vm,d).getDay()]} ${d}${retWE(vm,d)?' <span class="meta">fest.</span>':''}</td><td style="text-align:left">${esc(r.por||'—')} <span class="meta">${esc(r.t||'')}</span></td><td>${pchip(r)}</td><td>${e.llam?'Sí':'No'}</td><td>${nx(e.he175||0)} h</td><td>${nx(e.turno||0)}${r.man?' ✎':''}</td></tr>`}).join('');
    const tl=RE.reduce((s,d)=>s+(D[d].llam||0),0),th=RE.reduce((s,d)=>s+(D[d].he175||0),0),tt=RE.reduce((s,d)=>s+(D[d].turno||0),0);
    return `<div class="card rcard"><h3>Entradas de retén <span class="meta">${RE.length} este mes · ${ny} en ${YEAR}</span></h3>
    ${RE.length?`<div style="overflow-x:auto"><table class="atab"><tr><th>Día</th><th style="text-align:left">Por quién</th><th>Parte</th><th>Llam.</th><th>H. extra</th><th>Turnos</th></tr>${rows}<tr class="tot"><td>Total</td><td></td><td></td><td>${tl}</td><td>${nx(Math.round(th*100)/100)} h</td><td>${nx(tt)}</td></tr></table></div>`
    :'<p class="meta" style="margin:0">Cuando entres un día de retén, toca ese día (R) en el calendario y marca «He entrado». La llamada y las horas extra se calculan solas.</p>'}</div>`})()}
  <div id="dsh"></div>
  <p class="note">Toca un día del calendario y apunta lo que se debe cobrar con los botones − y +. Las unidades de cada concepto se suman solas en la pestaña Nómina. Cada día sale solo de tu calendario: turnos cerrados (1 en laborable, 2 en sábado o domingo, 3 en festivo entre semana; también en vacaciones pedidas en días de intensiva), nocturnas (8 h en noche) y retenes. Si cambias algo a mano, manda lo tuyo; «Volver a lo del calendario» lo deshace.</p>`;
  navMes(()=>vm,m=>{vm=m;vd=null},()=>variablesView());
  $('#gn').onclick=()=>{nm=Math.min(11,vm+1);go('nomina')};
  $('#cpv').onclick=()=>{const X=vget(vm),DW=['dom','lun','mar','mié','jue','vie','sáb'];
    const L=[['Fecha','Día','Turno','Festivo',...DCON.map(x=>x.l+(x.u?' ('+x.u+')':'')),'Nota'].join('\t')];
    for(let d=1;d<=dim(vm);d++){const e=X[d]||{};L.push([`${String(d).padStart(2,'0')}/${String(vm+1).padStart(2,'0')}/${YEAR}`,DW[new Date(YEAR,vm,d).getDay()],raw(vm,d).trim(),festName(vm,d),...DCON.map(x=>e[x.k]?nx(e[x.k]):''),(e.nota||'').replace(/[\t\n]/g,' ')].join('\t'))}
    L.push(['Total','','','',...DCON.map(x=>T.t[x.k]?nx(T.t[x.k]):''),''].join('\t'));
    copyText(L.join('\n'),$('#cpv'),$('#cpvb'))};
  v.querySelectorAll('.vday[data-d],tr[data-rd]').forEach(b=>b.onclick=()=>{vd=+(b.dataset.d||b.dataset.rd);variablesView()});
  if(vd)sheet();
}
let vScroll=0;
function sheet(){
  const box=$('#dsh'); if(!box||!vd)return; const key='var'+YEAR+'-'+vm;
  const DN=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  const e=(vget(vm)[vd])||{}; const c=code(vm,vd).trim();
  const fmt=(x)=>Number.isInteger(x)?String(x):x.toFixed(2).replace(/0$/,'').replace('.',',');
  const r=e.ret, we=retWE(vm,vd), a=r&&retAuto(vm,vd,r);
  const retH=(c==='R'||r)?`<div class="retbox"><div class="rhead"><b>Entrada de retén</b><button id="rtog" aria-pressed="${!!r}">${r?'✓ He entrado':'He entrado'}</button></div>
   ${r?`<div class="rtwo"><label>Por quién<input id="rpor" list="retpl" maxlength="60" autocomplete="off" value="${esc(r.por||'')}" placeholder="Nombre del compañero"></label>
   <label>Turno que cubres<select id="rt">${['M','T','N'].map(x=>`<option value="${x}" ${r.t===x?'selected':''}>${LEG[x]}</option>`).join('')}</select></label></div>
   <label>Horas trabajadas<input id="rh" type="number" inputmode="decimal" min="0.5" max="24" step="0.5" value="${+r.h||8}"></label><datalist id="retpl"></datalist>
   <p class="rres"><b>${a.llam?'Cuenta como llamada':'No cuenta como llamada'}</b>: ${esc(a.why)}.<br>Horas extra: <b>${fmt(a.he175)} h</b> ${we?'(festivo o fin de semana: todas las horas)':'(laborable: 0,75 h)'}.<br>Turnos cerrados: <b>${fmt(a.turno)}</b> (${a.tb===1?'laborable: 1':a.tb===2?'fin de semana: 2':'festivo entre semana: 3'}${a.turno!==a.tb?', ×1,5 por 12 h':''})${a.noct?` · Nocturnas: <b>${a.noct} h</b>`:''}.${we?`<br>Dieta: <b>1</b> · Kilometraje: <b>${a.km} km</b>${a.km?'':' (pon abajo tus km)'}.`:''}</p>
   ${we?`<label>Km ida y vuelta (se usa en todas tus entradas de fin de semana y festivo)<input id="rkm" type="number" inputmode="numeric" min="0" max="999" step="1" value="${retKm()||''}" placeholder="Ej.: 40"></label>`:''}
   ${(()=>{const st=parteOf(r),opts=[];for(let i=0;i<=7;i++){const mm=vm+i,y=YEAR+Math.floor(mm/12),m2=mm%12;opts.push(`<option value="${y}-${m2}" ${r.cobro===y+'-'+m2?'selected':''}>${MESES[m2]} ${y}</option>`)}
     return `<div class="parte"><span class="meta">Parte en el portal</span><div class="pseg" role="group" aria-label="Estado del parte">${[['p','Sin hacer'],['h','Hecho'],['a','Aprobado']].map(([k,l])=>`<button data-pt="${k}" class="pt-${k}" aria-pressed="${st===k}">${l}</button>`).join('')}</div>
     ${st==='a'?`<label>Aprobado en (se cobra en la nómina de ese mes)<select id="rcob">${opts.join('')}</select></label>`:`<p class="meta" style="margin:6px 0 0">${st==='h'?'Esperando aprobación: no suma en la nómina hasta que lo marques como aprobado.':'Cuando hagas el parte en el portal, márcalo como hecho.'}</p>`}</div>`})()}
   ${r.man?`<p class="rres">Has cambiado la llamada, las horas extra o los turnos a mano. <button id="rrc" class="lnk">Volver al cálculo automático</button></p>`:''}`
   :'<p class="meta" style="margin:6px 0 0">Si te han llamado este día, márcalo: se apuntan solas la llamada y las horas extra.</p>'}</div>`:'';
  box.innerHTML=`<div class="vback"></div><div class="editor dsheet vsheet" role="dialog" aria-label="Variables del día"><div class="grab"></div><button class="x" aria-label="Cerrar">×</button><strong>${DN[new Date(YEAR,vm,vd).getDay()]} ${vd} de ${MESES[vm]}</strong> <span class="meta">· ${LEG[c||'_']}</span>
   ${retH}<div class="srows">${DCON.map(x=>`<div class="srow"><span>${x.l}</span><div class="step"><button data-k="${x.k}" data-a="-" aria-label="Menos ${x.l}">−</button><output>${e[x.k]?fmt(e[x.k]):'0'}${x.u&&e[x.k]?' '+x.u:''}</output><button data-k="${x.k}" data-a="+" aria-label="Más ${x.l}">+</button></div></div>`).join('')}</div>
   <label class="meta" for="dnote" style="display:block;margin-top:8px">Nota del día</label><textarea id="dnote" rows="2" placeholder="Ej.: llamada a las 3:00, cambio con J. Pérez…">${esc(e.nota||'')}</textarea>
   <div class="btns"><button id="sa">Volver a lo del calendario</button><button id="sok" class="ok">Hecho</button></div></div>`;
  const nd=box.querySelector('.vsheet');if(vScroll)nd.scrollTop=vScroll;nd.onscroll=()=>{vScroll=nd.scrollTop};
  box.querySelector('.vback').onclick=box.querySelector('#sok').onclick=()=>{vd=null;vScroll=0;variablesView()};
  const save=(o)=>{const X=vraw(vm);if(Object.keys(o).length)X[vd]=o;else delete X[vd];store.set(key,X);retRecalc(vm);variablesView()};
  box.querySelector('.x').onclick=()=>{vd=null;vScroll=0;variablesView()};
  box.querySelectorAll('.step button').forEach(b=>b.onclick=()=>{const x=DCON.find(y=>y.k===b.dataset.k);const o={...(vraw(vm)[vd]||{})},ef=vget(vm)[vd]||{};
    let val=(ef[x.k]||0)+(b.dataset.a==='+'?x.step:-x.step);val=Math.max(0,Math.min(x.max,Math.round(val*4)/4));if(val||autoDay(vm,vd)[x.k])o[x.k]=val;else delete o[x.k];
    if(o.ret&&RETK.includes(x.k))o.ret={...o.ret,man:true};save(o)});
  if($('#rkm'))$('#rkm').onchange=ev=>{const k=Math.max(0,Math.min(999,Math.round(+ev.target.value||0)));store.set('varkm',k);for(let mm=0;mm<12;mm++)retRecalc(mm);variablesView()};
  const cur=()=>({...(vraw(vm)[vd]||{})});
  const setRet=p=>{const o=cur();o.ret={...o.ret,...p};save(o)};
  if($('#rtog'))$('#rtog').onclick=()=>{const o=cur();
    if(o.ret){if(!confirm('¿Quitar la entrada de retén de este día? Se borran también su llamada, horas extra, turnos, nocturnas, dieta y km.'))return;['ret',...RETK].forEach(k=>delete o[k])}
    else{const t=[...'MTN'].find(x=>x===c)||'M';o.ret={por:'',t,h:8}}
    save(o)};
  if($('#rpor'))$('#rpor').onchange=ev=>setRet({por:ev.target.value.trim()});
  if($('#rt'))$('#rt').onchange=ev=>setRet({t:ev.target.value});
  box.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{const k=b.dataset.pt,o=cur(),r0=o.ret||{};
    if(k==='a'&&!r0.cobro){const now=new Date(),base=Math.max(YEAR*12+vm,now.getFullYear()*12+now.getMonth());setRet({parte:'a',cobro:Math.floor(base/12)+'-'+(base%12)})}
    else setRet({parte:k})});
  if($('#rcob'))$('#rcob').onchange=ev=>setRet({cobro:ev.target.value});
  if($('#rh'))$('#rh').onchange=ev=>{const h=Math.max(.5,Math.min(24,Math.round((+String(ev.target.value).replace(',','.')||8)*4)/4));setRet({h})};
  if($('#rrc'))$('#rrc').onclick=()=>{const o=cur();o.ret={...o.ret};delete o.ret.man;save(o)};
  if($('#retpl')){const seen=new Set(),add=n=>{n=String(n||'').trim();if(n&&!seen.has(normP(n))){seen.add(normP(n));$('#retpl').insertAdjacentHTML('beforeend',`<option value="${esc(n)}">`)}};
    for(let mm=0;mm<12;mm++){const X=vget(mm);for(const d in X)if(X[d]&&X[d].ret)add(X[d].ret.por)}
    if(cloud.db&&typeof names==='function')names(Object.keys(US).filter(u=>u!==cloud.uid)).then(N=>{if(!$('#retpl'))return;for(const u in N)add(N[u]&&N[u].name)}).catch(()=>{})}
  $('#dnote').onchange=ev=>{const o=cur();const t=ev.target.value.trim();if(t)o.nota=t;else delete o.nota;save(o)};
  $('#sa').onclick=()=>{const o=cur(),n={};if(o.ret){n.ret={...o.ret};delete n.ret.man}if(o.nota)n.nota=o.nota;save(n)};
}

/* ============ ADMINISTRACIÓN ============ */
let roleCache={},roleT=0;
function fillMails(msg){const b=$('#mails');if(!b)return;const L=mailList();
  b.innerHTML=`${L.map((x,i)=>`<div class="mrow"><div style="min-width:0"><div class="nm">${esc(x.n||'(sin nombre)')}</div><div class="meta">${esc(x.e)}</div></div><button data-mdel="${i}">Quitar</button></div>`).join('')||'<div class="meta">Aún no hay correos. Añade los de los jefes de turno, supervisión, RR. HH.…</div>'}
  <form class="chf" id="mf" style="margin-top:10px;border:0;padding:0"><div class="two"><label>Nombre o cargo<input id="mn" maxlength="60" placeholder="Jefe de turno 3"></label><label>Correo<input id="me" type="email" required maxlength="120" placeholder="nombre@empresa.com"></label></div>
  <button class="go" type="submit">Añadir correo</button><div class="msg">${esc(msg||'')}</div></form>`;
  const save=async(items,ok)=>{try{await cloud.db.doc('cfg/correos').set({items});CFG.correos=items;fillMails(ok)}catch(e){fillMails('No se pudo guardar.')}};
  $('#mf').onsubmit=e=>{e.preventDefault();const em=$('#me').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return;
    if(mailList().some(x=>x.e.toLowerCase()===em.toLowerCase())){fillMails('Ese correo ya está en la lista.');return}
    save([...mailList(),{n:$('#mn').value.trim(),e:em}],'Correo añadido.')};
  b.querySelectorAll('[data-mdel]').forEach(x=>x.onclick=()=>{const L2=mailList().slice();L2.splice(+x.dataset.mdel,1);save(L2,'Correo quitado.')})}
async function adminView(){
  const v=$('#view');$('#title').textContent='Administración';$('#sub').textContent='';
  if(!isAdmin){v.innerHTML='<div class="empty"><b>Comprobando permisos…</b>Esta pestaña solo está disponible para administradores.</div>';return}
  const uids=Object.keys(US);let pend=0;for(const u in CH)for(const id in CH[u])if(stOf(u,id)==='pendiente')pend++;
  /* al redibujar se conserva la altura y lo ya cargado, para que la pantalla no salte mientras llegan los datos */
  const old={ul:$('#ulist')&&$('#ulist').innerHTML,nube:$('#nubeUsers')&&$('#nubeUsers').innerHTML};if(v.offsetHeight)v.style.minHeight=v.offsetHeight+'px';
  v.innerHTML=`<div class="pills" style="margin-top:0"><span class="pill"><b data-nus>${uids.length}</b> usuarios</span><span class="pill"><b>${pend}</b> cambios pendientes</span><span class="pill"><b>${(()=>{let n=0;for(const u in AUS)for(const id in AUS[u])if(ausAdm(u,id))n++;return n})()}</b> ausencias pendientes</span></div>
  <h2>Cambios de turno pendientes</h2><div id="cpend" class="chlist"></div>
  <h2>Cambios en Planta por validar</h2><div id="plpend" class="chlist"></div>
  <h2>Cuentas y permisos</h2><div class="box" id="nubeUsers"></div>
  <h2>Usuarios activos (<span data-nus>${uids.length}</span>)</h2><div class="box" id="ulist"><div class="pad meta">Cargando…</div></div>
  <div class="btns"><button id="rrol">Actualizar roles</button></div>
  <p class="note">Aparece aquí cada persona que ha entrado, con su turno, su puesto y su último acceso.</p>
  <h2>Correos de aviso</h2><div class="box"><div class="pad" id="mails"></div></div>
  <p class="note">Al pedir un cambio, vacaciones, un permiso o el artículo 13, cada persona elige a cuál de estos correos avisar y se le abre su correo con el mensaje ya escrito. La lista solo la ven usuarios con cuenta.</p>
  <h2>Planta</h2><div class="box"><div class="pad"><div class="meta">${Object.keys(imgMap).length} imágenes de croquis enlazadas. Las imágenes y los datos de planta se cargan desde la pestaña Planta.</div>
   </div></div>
  <h2>Historial de cambios</h2><div id="chist" class="chlist"></div>
  <h2>Permisos por rol</h2><div class="roles"><div><b>Administrador</b><p>Autoriza cambios de turno y ausencias, valida cambios de Planta, sube imágenes y datos, y da roles a las cuentas.</p></div><div><b>Colaborador</b><p>Pide cambios de turno y ausencias, propone cambios en Planta con fotos y publica avisos si es jefe de equipo.</p></div><div><b>Lector</b><p>Solo consulta: planta, cuadrantes y su calendario.</p></div><div><b>Pendiente</b><p>Acaba de crear su cuenta y no ve nada compartido hasta que le des un rol.</p></div></div>
  <p class="note">Cada persona crea su cuenta con el botón Entrar. Las nuevas quedan como Pendiente hasta que les das un rol en Cuentas y permisos.</p>`;
  if($('#gopl'))$('#gopl').onclick=()=>go('planta');
  if($('#blk2'))$('#blk2').onclick=()=>{lockPlanta();go('admin')};
  if($('#bpw'))$('#bpw').onclick=()=>{$('#pwb').innerHTML=`<form class="chf" id="pwf" style="margin-top:8px;border:0;padding:0"><label>Nueva contraseña (mínimo 10 caracteres)<input type="password" id="pw1" minlength="10" required autocomplete="new-password"></label><label>Repítela<input type="password" id="pw2" required autocomplete="new-password"></label><button class="go" type="submit">Guardar contraseña</button><div class="msg" id="pwm"></div></form>`;
    $('#pwf').onsubmit=async e=>{e.preventDefault();const m=$('#pwm');if($('#pw1').value!==$('#pw2').value){m.textContent='No coinciden.';return}
      m.textContent='Guardando…';try{await rewrap($('#pw1').value);m.textContent='Contraseña cambiada. Comunícasela a quien deba entrar; quien la tenía recordada en su dispositivo sigue entrando hasta que pulse Bloquear.'}catch(err){m.textContent='No se pudo guardar.'}}};
  {const keys=['pills','cpend','plpend','cuentas','usuarios','correos','planta','chist','permisos'];let g=0;[...v.children].forEach(n=>{if(n.tagName==='H2')g++;if(!A.adm.includes(keys[g]))n.remove()})}
  if(old.ul&&$('#ulist'))$('#ulist').innerHTML=old.ul;
  if($('#mails'))fillMails();
  if($('#rrol'))$('#rrol').onclick=()=>{roleT=0;adminView()};
  fillPl();NUBE.usersUI($('#nubeUsers'),old.nube);
  await fillReqs(v,adminView);
  await fillUsers();
  v.style.minHeight='';
}
/* lista de usuarios activos: se rellena sin redibujar el resto de la pestaña */
let ulBusy=false,ulAgain=false;
async function fillUsers(){if(!$('#ulist'))return;if(ulBusy){ulAgain=true;return}ulBusy=true;
  try{const uids=Object.keys(US);document.querySelectorAll('[data-nus]').forEach(x=>x.textContent=uids.length);
  const P=await names(uids);
  if(Date.now()-roleT>60000&&uids.length){roleT=Date.now();try{const r=await cloud.user.profiles(uids.slice(0,32),{roles:true});for(const k in r)if(r[k].roles)roleCache[k]=r[k].roles}catch(e){}}
  const roleOf=u=>{if(u===cloud.uid)return 'admin';const r=roleCache[u];if(!r)return '';return r.includes('editor')?'admin':r.includes('contributor')?'colaborador':r.includes('viewer')?'lector':''};
  const fmtT=t=>{if(!t)return '';const d=new Date(t);return d.toLocaleDateString('es-ES',{day:'numeric',month:'short'})};
  const rows=uids.sort((a,b)=>(US[a].team||0)-(US[b].team||0)).map(u=>{const p=P[u]||{},rl=roleOf(u);
    return `<div class="urow"><img alt="" src="${esc(p.avatarUrl||'')}"><div style="min-width:0"><div class="nm">${esc(p.name||'Compañero')}${u===cloud.uid?' (tú)':''}</div><div class="meta">${US[u].puesto===JEFE?'Jefe de Equipo':`Turno ${esc(US[u].team||'?')}${US[u].puesto?' · '+esc(US[u].puesto):''}`} · último acceso ${fmtT(US[u].t)}</div>${US[u].puesto===JEFE?(jefeOk(u)?`<div class="meta jf">Jefe de equipo confirmado · <button type="button" class="lnk" data-jefe="${esc(u)}|0">Quitar</button></div>`:`<div class="meta jf" style="color:var(--warn)">Pide ser jefe de equipo ·<button type="button" class="ok" data-jefe="${esc(u)}|1">Confirmar</button></div>`):''}</div>${rl?`<span class="rl ${rl==='admin'?'adm':''}">${rl==='admin'?'Administrador':rl==='colaborador'?'Colaborador':'Lector'}</span>`:''}</div>`}).join('');
  const html=rows||'<div class="pad meta">Aún no ha entrado nadie más.</div>';const u2=$('#ulist');if(u2&&u2.innerHTML!==html)u2.innerHTML=html;
  if(u2)u2.onclick=async e=>{const b=e.target.closest('[data-jefe]');if(!b)return;const[u,on]=b.dataset.jefe.split('|');const items={...(CFG.jefes||{})};
    if(on==='1')items[u]=true;else delete items[u];b.disabled=true;
    try{await cloud.db.doc('cfg/jefes').set({items});CFG.jefes=items}catch(err){b.insertAdjacentText('afterend',' No se pudo guardar.');return}apCache=null;updBell();fillUsers()}}
  finally{ulBusy=false;if(ulAgain){ulAgain=false;fillUsers()}}
}

/* ============ EQUIPO: avisos y ausencias (compartidos) ============ */
let eview='avisos',relAll=false,eMsg='';
const today=()=>{const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`};
const ago=t=>{const s=(Date.now()-t)/1000;if(s<90)return 'ahora';if(s<3600)return Math.round(s/60)+' min';if(s<86400)return Math.round(s/3600)+' h';const d=new Date(t);return d.getDate()+' '+MESES[d.getMonth()].slice(0,3)};
const canAviso=()=>isAdmin||soyJefe();
const AUSL={V:'Vacaciones',P:'Permiso',A:'Artículo 13'};
const AUSV={vac:'V',perm:'P',a13:'A'},VAUS={V:'vac',P:'perm',A:'a13'};
/* Art. 13: de lunes a viernes mañana o tarde (noches no); sábado y domingo cualquier turno */
const a13Turnos=f=>{if(!f)return ['M','T'];const[y,m,d]=f.split('-').map(Number);const w=new Date(y,m-1,d).getDay();return w===0||w===6?['M','T','N']:['M','T']};
/* el Art. 13 se pide sobre el turno que tienes ese día en tu calendario: '' si se puede, o el motivo por el que no */
function a13Err(f){const c=myShift(f);if(c===null)return 'No hay cuadrante para ese día.';if(a13Turnos(f).includes(c))return '';
  if(!c)return 'Ese día libras: el artículo 13 se pide en un día de turno.';
  if(c==='N')return 'Ese día tienes noche: de lunes a viernes las noches no se pueden pedir.';
  if(c==='I'||c==='R')return `Ese día tienes ${shName(c)}: en intensivas y retenes no se puede pedir el artículo 13.`;
  return `Ese día tienes ${shName(c)}: solo se puede pedir en un día de mañana o tarde (o de noche en fin de semana).`}
/* las vacaciones solo se piden en días de jornada intensiva: '' si todos los días lo son, o el primer día que no */
function vacErr(d,h){if(!d||!h||h<d)return 'Revisa las fechas.';const x=new Date(d+'T12:00'),e=new Date(h+'T12:00');
  for(let n=0;x<=e&&n<400;n++){const f=`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`,c=myShift(f);
    if(c===null)return `No hay cuadrante para el ${fdate(f)}.`;if(c!=='I')return `El ${fdate(f)} tienes ${shName(c)}: las vacaciones solo se pueden pedir en días de jornada intensiva.`;x.setDate(x.getDate()+1)}
  return ''}
function softRender(){const a=document.activeElement;if(a&&a.closest&&a.closest('#view')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;
  if(tab==='equipo'){if(eview==='camb'&&$('#tv')){fillReqs($('#tv'),cambView);return}equipoView()}else if(tab==='notif')notifView();
  else if(tab==='admin'){if($('#cpend'))fillReqs($('#view'),adminView);fillUsers()}}
async function saveOwn(col,obj,items,max){const ks=Object.keys(items).sort((a,b)=>(items[b].t||0)-(items[a].t||0));if(max&&ks.length>max)ks.slice(max).forEach(k=>delete items[k]);
  await cloud.db.doc(col+'/'+cloud.uid).set({items});obj[cloud.uid]=items;apCache=null}
async function equipoView(){
  const v=$('#view');$('#title').textContent='Equipo';$('#sub').textContent='';
  if(!cloud.db){v.innerHTML='<div class="empty"><b>Hace falta iniciar sesión</b>Los avisos, los cambios, las vacaciones, los permisos y el artículo 13 se comparten con todo el departamento.</div>';return}
  if(!['avisos','camb','vac','perm','a13'].includes(eview))eview='avisos';
  const me=cloud.uid,jefe=soyJefe();
  const cnt=k=>{if(k==='avisos')return 0;if(k==='camb')return pendN();const t=AUSV[k];let n=0;
    for(const u in AUS)for(const id in AUS[u]){const r=AUS[u][id];if((r.tipo||'V')!==t)continue;const st=ausSt(u,id);
      if(isAdmin&&ausAdm(u,id))n++;else if(t==='A'&&jefe&&st==='espjefe'&&u!==me)n++}return n};
  const B=[['avisos','Avisos'],['camb','Cambios'],['vac','Vacaciones'],['perm','Permisos'],['a13','Art. 13']];
  v.innerHTML=`<div class="seg seg-scroll" role="tablist">${B.map(([k,l])=>{const n=cnt(k);return `<button data-e="${k}" aria-selected="${eview===k}">${l}${n?` (${n})`:''}</button>`}).join('')}</div>${PUESTO===JEFE&&!jefe?'<p class="note" style="color:var(--warn)">Tu puesto de jefe de equipo está pendiente de que lo confirme un administrador. Hasta entonces no puedes preaprobar el artículo 13 ni publicar avisos.</p>':''}<div id="ev"></div>`;
  v.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{eview=b.dataset.e;equipoView()});
  const sb=v.querySelector('.seg [aria-selected="true"]');if(sb&&sb.scrollIntoView)sb.scrollIntoView({block:'nearest',inline:'nearest'});
  const ev=$('#ev');const msg=eMsg;eMsg='';
  if(eview==='camb'){ev.innerHTML='<div id="tv"></div>';await cambView();return}
  if(eview!=='avisos'){await ausView(ev,AUSV[eview],msg);return}
  {
    const L=[];for(const u in AVI)for(const id in AVI[u])L.push({u,id,r:AVI[u][id]});L.sort((a,b)=>(b.r.pri==='urgente')-(a.r.pri==='urgente')||(b.r.t||0)-(a.r.t||0));
    const N=await names(L.map(x=>x.u));
    ev.innerHTML=`${canAviso()?`<form class="chf" id="avf" style="margin-top:12px"><b>Publicar aviso</b><label>Título<input id="avt" maxlength="100" required></label><label>Texto<textarea id="avx" rows="3" maxlength="1500"></textarea></label><label class="ck"><input type="checkbox" id="avu"> Urgente</label><button class="go" type="submit">Publicar aviso</button><div class="msg">${esc(msg)}</div></form>`:'<p class="note">Los avisos los publican los jefes de equipo y los administradores.</p>'}
      <div class="chlist">${L.slice(0,40).map(x=>`<div class="req" ${x.r.pri==='urgente'?'style="border-color:var(--bad)"':''}><div class="h"><b>${esc(x.r.tit)}</b>${x.r.pri==='urgente'?'<span class="st rechazado" style="text-decoration:none;color:var(--bad)">Urgente</span>':''}</div>${x.r.txt?`<div class="ln" style="white-space:pre-wrap">${esc(x.r.txt)}</div>`:''}<div class="meta" style="margin-top:6px">${esc(N[x.u]&&N[x.u].name||'Jefe de equipo')}${x.r.pu?' · '+esc(x.r.pu):''} · ${ago(x.r.t)}</div>${x.u===cloud.uid?`<div class="btns"><button data-adel="${esc(x.id)}">Borrar</button></div>`:''}</div>`).join('')||'<div class="meta" style="margin-top:10px">No hay avisos publicados.</div>'}</div>`;
    if($('#avf'))$('#avf').onsubmit=async e=>{e.preventDefault();const tit=$('#avt').value.trim();if(!tit)return;const it={...(AVI[cloud.uid]||{})};
      it['a'+Date.now().toString(36)]={tit,txt:$('#avx').value.trim(),pri:$('#avu').checked?'urgente':'normal',pu:PUESTO,t:Date.now()};
      try{await saveOwn('avisos',AVI,it,40);eMsg='Aviso publicado.'}catch(err){eMsg='No se pudo publicar.'}document.activeElement&&document.activeElement.blur();equipoView()};
    ev.querySelectorAll('[data-adel]').forEach(b=>b.onclick=async()=>{const it={...(AVI[cloud.uid]||{})};delete it[b.dataset.adel];try{await saveOwn('avisos',AVI,it)}catch(e){}equipoView()});
  }
}
/* Vacaciones, Permisos y Artículo 13: las tres se guardan en 'ausencias' (tipo V, P o A) y las autoriza un administrador.
   El Art. 13 además lo tiene que preaprobar antes un jefe de equipo (los jefes lo son de todos los turnos). */
async function ausView(ev,tipo,msg){
  const me=cloud.uid,a13=tipo==='A',jefe=soyJefe(),T=today();
  const all=[];for(const u in AUS)for(const id in AUS[u]){const r=AUS[u][id];if((r.tipo||'V')===tipo)all.push({u,id,r})}all.sort((a,b)=>(b.r.t||0)-(a.r.t||0));
  const ids=all.map(x=>x.u);all.forEach(x=>{const a=APA[x.u]&&APA[x.u][x.id];if(a&&a.por)ids.push(a.por);const p=a13&&preOf(x.u,x.id);if(p)ids.push(p.por)});const N=await names(ids);
  const nm=(u,def)=>esc(N[u]&&N[u].name||def||'Compañero');
  const card=(x,mode)=>{const st=ausSt(x.u,x.id),a=APA[x.u]&&APA[x.u][x.id],p=a13?preOf(x.u,x.id):null,r=x.r;
    const when=a13?`${fdate(r.desde)} · ${cchip(r.turno||'M')} ${esc(cname(r.turno||'M'))}`:`${cchip(tipo)} ${fdate(r.desde)}${r.hasta!==r.desde?' → '+fdate(r.hasta):''}`;
    return `<div class="req"><div class="h"><b>${nm(x.u)} <span class="meta">· T${esc(r.team)}${r.pu?' · '+esc(r.pu):''}</span></b><span class="st ${st}">${STL[st]}</span></div>
    <div class="ln">${when}</div>${r.mo?`<div class="mt">${esc(r.mo)}</div>`:''}
    ${p?`<div class="meta" style="margin-top:4px">${p.e==='no'?'Rechazado':'Preaprobado'} por ${nm(p.por,'el jefe de equipo')} (jefe de equipo)</div>`:''}
    ${a&&a.por?`<div class="meta" style="margin-top:4px">${st==='aprobado'?'Autorizado':'Rechazado'} por ${nm(a.por,'un administrador')}</div>`:''}
    ${mode==='jefe'?`<div class="btns"><button class="ok" data-pre="${esc(x.u)}|${esc(x.id)}|si">Preaprobar</button><button data-pre="${esc(x.u)}|${esc(x.id)}|no">Rechazar</button></div>`:''}
    ${mode==='admin'?`<div class="btns">${st!=='aprobado'?`<button class="ok" data-aa="${esc(x.u)}|${esc(x.id)}|aprobado">Autorizar</button>`:''}${st!=='rechazado'?`<button data-aa="${esc(x.u)}|${esc(x.id)}|rechazado">Rechazar</button>`:''}</div>`:''}
    ${mode==='mine'&&['pendiente','espjefe','preaprobado'].includes(st)?`<div class="btns"><button data-acn="${esc(x.id)}">Cancelar solicitud</button></div>`:''}</div>`};
  const list=(l,mode,empty)=>l.map(x=>card(x,mode)).join('')||`<div class="meta">${empty}</div>`;
  const form=a13?`<form class="chf" id="auf" style="margin-top:12px"><b>Pedir un día por el artículo 13</b>
      <label>Día<input type="date" id="aud" required min="${T}" value="${T}"></label>
      <div class="meta" id="a13h" role="status"></div>
      <label>Motivo (opcional)<textarea id="aum" rows="2" maxlength="300"></textarea></label>
      ${mailSel()}<button class="go" type="submit">Enviar al jefe de equipo</button><div class="msg">${esc(msg)}</div>${mailBtn()}</form>`
    :`<form class="chf" id="auf" style="margin-top:12px"><b>${tipo==='V'?'Pedir vacaciones':'Pedir un permiso'}</b>
      <div class="two"><label>Desde<input type="date" id="aud" required value="${T}"></label><label>Hasta<input type="date" id="auh" required value="${T}"></label></div>${tipo==='V'?'<div class="meta" id="vach" role="status"></div>':''}
      <label>${tipo==='P'?'Tipo de permiso o motivo':'Motivo (opcional)'}<textarea id="aum" rows="2" maxlength="300" ${tipo==='P'?'placeholder="Asuntos propios, médico, matrimonio, mudanza…"':''}></textarea></label>
      ${mailSel()}<button class="go" type="submit">Enviar a autorizar</button><div class="msg">${esc(msg)}</div>${mailBtn()}</form>`;
  const word=tipo==='V'?'vacaciones':tipo==='P'?'permisos':'días por el artículo 13';
  const ok=all.filter(x=>ausSt(x.u,x.id)==='aprobado'&&(x.r.hasta||x.r.desde)>=T).sort((a,b)=>a.r.desde.localeCompare(b.r.desde));
  ev.innerHTML=form
    +(a13&&jefe?`<h2>Pendientes de preaprobar</h2><div class="chlist">${list(all.filter(x=>x.u!==me&&ausSt(x.u,x.id)==='espjefe'),'jefe','No hay solicitudes pendientes de preaprobar.')}</div>`:'')
    +(isAdmin?`<h2>Pendientes de autorizar</h2><div class="chlist">${list(all.filter(x=>ausAdm(x.u,x.id)),'admin',a13?'No hay solicitudes preaprobadas pendientes.':'No hay solicitudes pendientes.')}</div>`:'')
    +`<h2>Mis solicitudes</h2><div class="chlist">${list(all.filter(x=>x.u===me),'mine',`No has pedido ${word}.`)}</div>
    <h2>${a13?'Artículo 13 autorizados del equipo':tipo==='V'?'Vacaciones autorizadas del equipo':'Permisos autorizados del equipo'}</h2><div class="chlist">${list(ok,'ver','No hay nada próximo.')}</div>
    <p class="note">${a13?'Se pide sobre el turno que tienes ese día en tu calendario: de lunes a viernes, mañana o tarde (las noches no); el fin de semana, cualquier turno. En intensivas, retenes y días libres no se puede. Primero lo preaprueba un jefe de equipo y después lo autoriza un administrador. Cuando se autoriza, ese turno sale en tu calendario.':`${tipo==='V'?'Las vacaciones solo se pueden pedir en días de jornada intensiva de tu calendario. ':''}Cuando se autoriza, los días salen en tu calendario como ${tipo} (${tipo==='V'?'vacaciones':'permiso'}).`}</p>`;
  const sb=$('#auf button[type="submit"]');
  if(a13){const upd=()=>{const f=$('#aud').value,er=f?a13Err(f):'',h=$('#a13h');
      h.textContent=!f?'':er||`Tu turno ese día: ${LEG[myShift(f)]}. Pedirás el artículo 13 en ese turno.`;h.style.color=er?'var(--bad)':'';sb.disabled=!f||!!er};
    $('#aud').onchange=upd;$('#aud').oninput=upd;upd()}
  if(tipo==='V'){const upd=()=>{const d=$('#aud').value,h=$('#auh').value,er=d&&h?vacErr(d,h):'',x=$('#vach');
      x.textContent=!d||!h?'':er||'Todos los días son de jornada intensiva.';x.style.color=er?'var(--bad)':'';sb.disabled=!d||!h||!!er};
    ['#aud','#auh'].forEach(s=>{$(s).onchange=upd;$(s).oninput=upd});upd()}
  $('#auf').onsubmit=async e=>{e.preventDefault();const d=$('#aud').value,h=a13?d:$('#auh').value;
    if(!d||!h||h<d){eMsg='Revisa las fechas.';equipoView();return}
    const r={tipo,desde:d,hasta:h,mo:$('#aum').value.trim(),team:TEAM,pu:PUESTO,t:Date.now()};
    if(a13){const er=a13Err(d);if(er){eMsg=er;equipoView();return}r.turno=myShift(d)}
    if(tipo==='V'){const er=vacErr(d,h);if(er){eMsg=er;equipoView();return}}
    const it={...(AUS[me]||{})};it[(a13?'a':'v')+Date.now().toString(36)]=r;const to=mailPick();
    const dias=Math.round((new Date(h+'T12:00')-new Date(d+'T12:00'))/864e5)+1,cuando=d===h?`para el ${fLarga(d)}`:`del ${fLarga(d)} al ${fLarga(h)} (${dias} días)`;
    const mail=()=>to&&mailOpen(to,a13?`Solicitud de artículo 13 · ${fdate(d)}`:`Solicitud de ${tipo==='V'?'vacaciones':'permiso'} · ${fdate(d)}${d!==h?' – '+fdate(h):''}`,
      a13?[`Solicito un día por el artículo 13 el ${fLarga(d)}, en ${turnoTxt(r.turno)}.`,r.mo?`Motivo: ${r.mo}`:'']
         :[`Solicito ${tipo==='V'?'vacaciones':'permiso'} ${cuando}.`,r.mo?`Motivo: ${r.mo}`:'']);
    try{await saveOwn('ausencias',AUS,it,80);await mail();eMsg=a13?(jefe?'Solicitud enviada. Como eres jefe de equipo, pasa directamente a autorizar.':'Solicitud enviada. Ahora la tiene que preaprobar un jefe de equipo.'):'Solicitud enviada. Queda pendiente de autorizar.'}
    catch(err){eMsg='No se pudo enviar: necesitas permiso de colaborador.'}document.activeElement&&document.activeElement.blur();equipoView()};
  ev.querySelectorAll('[data-acn]').forEach(b=>b.onclick=async()=>{const it={...(AUS[me]||{})};delete it[b.dataset.acn];try{await saveOwn('ausencias',AUS,it)}catch(e){}equipoView()});
  ev.querySelectorAll('[data-aa]').forEach(b=>b.onclick=async()=>{const[u,id,e]=b.dataset.aa.split('|');const d={...(APA[u]||{}),[id]:{e,por:me,t:Date.now()}};
    b.disabled=true;try{await cloud.db.doc('aprobaus/'+u).set({d});APA[u]=d;apCache=null}catch(err){eMsg='No se pudo guardar la decisión.'}equipoView()});
  ev.querySelectorAll('[data-pre]').forEach(b=>b.onclick=async()=>{const[u,id,e]=b.dataset.pre.split('|');const d={...(ACC[me]||{}),['a13|'+u+'|'+id]:{e,t:Date.now()}};
    b.disabled=true;try{await cloud.db.doc('acept/'+me).set({d});ACC[me]=d;apCache=null}catch(err){eMsg='No se pudo guardar tu decisión.'}equipoView()});
}

/* ============ NOTIFICACIONES (calculadas a partir de los datos compartidos) ============ */
function notifs(){const me=cloud.uid,L=[];if(!me)return L;
  for(const u in CH)for(const id in CH[u]){const r=CH[u][id],st=stOf(u,id);
    if(r.cu===me&&st==='espera')L.push({t:r.t,who:u,txt:`te pide un cambio para el ${fdate(r.f)}`,go:'camb',act:1});
    if(u===me&&r.cu){const c=accOf(u,id);if(c)L.push({t:c.t,who:r.cu,txt:`${c.e==='si'?'ha aceptado':'ha rechazado'} tu cambio del ${fdate(r.f)}`,go:'camb'})}
    const a=AP[u]&&AP[u][id];if(a&&a.t&&(u===me||r.cu===me))L.push({t:a.t,who:a.por,txt:`${a.e==='aprobado'?'ha autorizado':'ha rechazado'} el cambio del ${fdate(r.f)}`,go:'camb'});
    if(isAdmin&&st==='pendiente')L.push({t:r.t,who:u,txt:`pide autorizar un cambio para el ${fdate(r.f)}`,go:'camb',act:1})}
  for(const u in AUS)for(const id in AUS[u]){const r=AUS[u][id],a=APA[u]&&APA[u][id],ev=VAUS[r.tipo||'V']||'vac',qu=r.tipo==='A'?'el artículo 13':r.tipo==='P'?'el permiso':'las vacaciones';
    if(u===me&&a&&a.t)L.push({t:a.t,who:a.por,txt:`${a.e==='aprobado'?'ha autorizado':'ha rechazado'} ${qu} del ${fdate(r.desde)}`,go:'aus',ev});
    if(r.tipo==='A'){const p=preOf(u,id);
      if(u===me&&p&&!a)L.push({t:p.t,who:p.por,txt:`${p.e==='no'?'ha rechazado':'ha preaprobado'} tu artículo 13 del ${fdate(r.desde)}`,go:'aus',ev});
      if(u!==me&&soyJefe()&&ausSt(u,id)==='espjefe')L.push({t:r.t,who:u,txt:`pide preaprobar el artículo 13 del ${fdate(r.desde)}`,go:'aus',ev,act:1})}
    if(isAdmin&&!a&&ausAdm(u,id))L.push({t:r.tipo==='A'&&preOf(u,id)?preOf(u,id).t:r.t,who:u,txt:`pide ${r.tipo==='A'?'el artículo 13':r.tipo==='P'?'un permiso':'vacaciones'} del ${fdate(r.desde)}`,go:'aus',ev,act:1})}
  if(isAdmin)for(const u in US)if(US[u].puesto===JEFE&&!jefeOk(u))L.push({t:US[u].t,who:u,txt:'pide ser jefe de equipo',go:'jefe',act:1});
  for(const u in AVI)for(const id in AVI[u]){if(u===me)continue;const r=AVI[u][id];L.push({t:r.t,who:u,txt:`ha publicado un aviso${r.pri==='urgente'?' urgente':''}: ${r.tit}`,go:'avisos'})}
  for(const u in PRO){const ids=PRO[u].ids||{};for(const id in ids){const a=APL[u]&&APL[u][id],it=PROD[u]&&PROD[u][id],nm=it?' ('+it.k+')':'';
    if(isAdmin&&!a)L.push({t:ids[id],who:u,txt:`propone un cambio en Planta${nm}`,go:'plpend',act:1});
    if(u===me&&a&&a.t)L.push({t:a.t,who:a.por,txt:`${a.e==='aprobado'?'ha validado':'ha rechazado'} tu cambio en Planta${nm}`,go:'planta'})}}
  return L.filter(x=>x.t&&A.notif.includes(x.go)).sort((a,b)=>b.t-a.t).slice(0,50)}
function updBell(){const b=$('#bn');if(!b)return;const seen=store.get('nseen',0);const n=notifs().filter(x=>x.t>seen).length;b.hidden=!n;b.textContent=n>9?'9+':n}
async function notifView(){const v=$('#view');$('#title').textContent='Notificaciones';$('#sub').textContent='';
  const L=notifs(),seen=store.get('nseen',0);const N=await names(L.map(x=>x.who).filter(Boolean));
  v.innerHTML=`<div class="chlist">${L.map((x,i)=>`<button class="req nrow ${x.t>seen?'new':''}" data-n="${i}"><div class="h"><b>${esc(N[x.who]&&N[x.who].name||'Alguien')}</b><span class="meta">${ago(x.t)}</span></div><div class="ln">${esc(x.txt)}</div></button>`).join('')||'<div class="empty"><b>Sin notificaciones</b>Aquí verás cuando te pidan un cambio, te lo autoricen o se publique un aviso.</div>'}</div>`;
  v.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.n];if(x.go==='plpend'||x.go==='jefe'){const id=x.go==='jefe'?'#ulist':'#plpend';go('admin');setTimeout(()=>$(id)&&$(id).scrollIntoView(),600)}else if(x.go==='planta')go('planta');else if(['avisos','aus','camb'].includes(x.go)){eview=x.ev||x.go;go('equipo')}});
  store.set('nseen',Date.now());updBell()}

/* ============ PERFIL (entrada) ============ */
let pfT=null,pfP=null;
async function perfilView(first){
  const v=$('#view');$('#title').textContent=first?'':'Mi perfil';document.body.classList.toggle('gate',!!first);$('#sub').textContent='';
  if(pfT===null)pfT=TEAM;if(pfP===null)pfP=PUESTO;
  let me={name:'',avatarUrl:''};try{if(cloud.user)me=await cloud.user.me()}catch(e){}
  v.innerHTML=`<div class="login">${first?`<div class="lbrand"><span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg></span><div><b>Operación</b><small>C.N. Vandellòs II · Acceso</small></div></div>`:''}<div class="chf">
   ${first?'<h3>Iniciar sesión</h3>':''}
   <div class="who"><img alt="" src="${esc(me.avatarUrl||'')}"><div><b>${esc(me.name||'Tu cuenta')}</b><span class="meta">${esc(NUBE.email())}</span></div></div>
   ${first?'<div class="meta">Antes de empezar, dinos tu turno y tu puesto. Podrás cambiarlos cuando quieras desde el botón Perfil de arriba.</div>':''}
   <label>Tu nombre<input id="pfn" maxlength="60" autocomplete="name" value="${esc(me.name&&me.name!==NUBE.email()?me.name:'')}"></label><label>Tu turno</label><div class="teams" style="margin:0">${[1,2,3,4,5,6,7].map(t=>`<button type="button" data-t="${t}" aria-selected="${t===pfT}">${t}</button>`).join('')}</div>
   <label>Tu puesto de trabajo</label><div class="pgrid">${PUESTOS.map(x=>`<button type="button" data-p="${esc(x)}" aria-pressed="${x===pfP}">${esc(x)}</button>`).join('')}</div><div class="meta" id="pfj"></div>
   <button class="go" id="pfok" type="button">${first?'Entrar':'Guardar'}</button><div class="msg" id="pfm"></div><button type="button" id="pfout" style="margin-top:8px">Cerrar sesión</button></div>${first?'<div class="foot">Acceso restringido a personal autorizado</div>':''}</div>`;
  v.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{pfT=+b.dataset.t;v.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-selected',+x.dataset.t===pfT))});
  const pfj=()=>{const ok=!!(CFG.jefes&&CFG.jefes[cloud.uid]);$('#pfj').textContent=pfP!==JEFE||!A.notif.includes('jefe')?'':ok?'Confirmado como jefe de equipo por un administrador.':'Un administrador tiene que confirmarte como jefe de equipo. Hasta entonces no podrás preaprobar el artículo 13 ni publicar avisos.'};
  v.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pfP=b.dataset.p;v.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.p===pfP));pfj()});
  v.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',pfj));pfj();
  $('#pfout').onclick=()=>NUBE.logout();
  $('#pfok').onclick=()=>{if(!pfP){$('#pfm').textContent='Elige tu puesto.';return}const nn=$('#pfn').value.trim();if(!nn){$('#pfm').textContent='Escribe tu nombre.';return}NUBE.setName(nn);
    const ch=pfT!==TEAM;TEAM=pfT;VIEW=TEAM;PUESTO=pfP;store.set('team',TEAM);store.set('puesto',PUESTO);regDone=false;regUser();pfT=pfP=null;
    document.body.classList.remove('gate');go(first||tab==='perfil'?A.def:tab)};
}

/* ============ ARRANQUE ============ */
function go(t){
  const pb=$('#pbtn');pb.hidden=!cloud.db;$('#absub').textContent=PUESTO?`Turno ${TEAM} · ${PUESTO}`:'C.N. Vandellòs II';
  if(cloud.user&&!pb.dataset.av){pb.dataset.av='1';cloud.user.me().then(me=>{if(me.avatarUrl){pb.innerHTML='';const im=document.createElement('img');im.alt='';im.src=me.avatarUrl;pb.append(im)}else $('#pin').textContent=(me.name||'·').slice(0,1)}).catch(()=>{})}pb.onclick=()=>{document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected','false'));$('#ysel').hidden=true;tab='perfil';perfilView(false)};
  if(cloud.db&&!PUESTO){document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected','false'));$('#ysel').hidden=true;tab='perfil';perfilView(true);return}
  if(!A.tabs.includes(t)&&t!=='notif')t=A.def;
  tab=t;store.set('tab_'+APP,t);
  const ys=$('#ysel');ys.hidden=['planta','admin','equipo','notif'].includes(t);ys.innerHTML=YEARS.map(y=>`<option ${y===YEAR?'selected':''}>${y}</option>`).join('');ys.onchange=()=>setYear(+ys.value);document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));
  ({planta:plantaView,turnos:turnosView,variables:variablesView,nomina:nominaView,admin:adminView,equipo:equipoView,notif:notifView})[t](); window.scrollTo(0,0)}
document.querySelectorAll('nav.tabs button').forEach(b=>{if(!A.tabs.includes(b.dataset.tab))b.remove();else b.onclick=()=>go(b.dataset.tab)});
if(A.tabs.length<2)document.body.classList.add('notabs');
$('#bell').onclick=()=>go('notif');
$('#thm').onclick=()=>{const u=document.documentElement.dataset.ui==='dark'?'light':'dark';document.documentElement.dataset.ui=u;try{localStorage.setItem('ui',u)}catch(e){}};
document.body.classList.add('gate');
NUBE.gate().then(ok=>{if(!ok)return;document.body.classList.remove('gate');go(A.tabs.includes(tab)?tab:A.def);initCloud()});
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
