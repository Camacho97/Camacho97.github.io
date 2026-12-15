/* Conexión de la app con Supabase. Sustituye a la de Claude: cuentas, base de datos compartida e imágenes.
   Ofrece window.claude.use('user'|'db'|'assets') con la misma forma que usaba la app y window.NUBE para lo propio.
   Los permisos reales los aplica Supabase (supabase/schema.sql); aquí solo se decide qué se muestra. */
(function(){
  const cfg=window.APP_CONFIG||{};
  const on=!!(cfg.supabaseUrl&&cfg.supabaseAnonKey&&window.supabase);
  /* enlace del correo «restablecer contraseña»: se lee antes de que Supabase limpie la dirección */
  const HASH=new URLSearchParams(location.hash.slice(1));
  let RECOVERY=HASH.get('type')==='recovery';
  const LINKERR=HASH.get('error_description');
  const sb=on?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true}}):null;
  if(sb)sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')RECOVERY=true});
  const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const SYNC=/^(edits|nom|var|prices|fest|team|puesto|fav_|nseen)/;
  const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const ROLES={admin:['editor'],colaborador:['contributor'],lector:['viewer']};
  const NOMBRE={pendiente:'Pendiente',lector:'Lector',colaborador:'Colaborador',admin:'Administrador'};
  const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let me=null,prof=null;
  /* portada (web/index.html): este archivo está en web/comun/, así que la portada es la carpeta de arriba */
  const INICIO=(()=>{try{return new URL('../',document.currentScript.src).href}catch(e){return '/'}})();

  /* ---------- copia en el dispositivo para usar sin conexión (Cache Storage) ----------
     op-datos: colecciones compartidas · op-planta: equipos, válvulas, teléfonos · op-img: imágenes.
     Se borra todo al cerrar sesión o al entrar con otra cuenta. */
  const CK={datos:'op-datos',planta:'op-planta',img:'op-img'},OFFK='nube_off';
  const ckey=k=>new Request(new URL('/__op/'+encodeURIComponent(k),document.baseURI).href);
  async function cput(c,k,body,type){try{await (await caches.open(c)).put(ckey(k),new Response(body,{headers:{'Content-Type':type||'application/json'}}))}catch(e){}}
  async function cget(c,k){try{return (await (await caches.open(c)).match(ckey(k)))||null}catch(e){return null}}
  async function borrarCopia(){for(const c of Object.values(CK)){try{await caches.delete(c)}catch(e){}}try{localStorage.removeItem(OFFK)}catch(e){}}
  async function pool(items,n,fn){let i=0;await Promise.all(Array.from({length:Math.min(n,items.length)},async()=>{while(i<items.length)await fn(items[i++])}))}
  const deRed=e=>!navigator.onLine||/fetch|network|load failed|retryable/i.test(String(e&&(e.name+' '+e.message)||e));
  let OFFLINE=false;

  /* datos personales de otra cuenta en este navegador: se quitan antes de sincronizar */
  function limpiar(){try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&SYNC.test(k))ks.push(k)}ks.forEach(k=>localStorage.removeItem(k))}catch(e){}}
  const ready=(async()=>{if(!sb)return;try{
    let off=null;try{off=JSON.parse(localStorage.getItem(OFFK)||'null')}catch(e){}
    const {data,error}=await sb.auth.getSession();me=data.session?data.session.user:null;
    if(!me){ /* sin cobertura y con la sesión caducada: se usa la última cuenta aprobada en este dispositivo */
      if(off&&(!navigator.onLine||(error&&deRed(error)))){me={id:off.uid,email:off.email};prof={role:off.role,name:off.name,apps:off.apps||['planta','cambios','personal']};OFFLINE=true}
      return}
    try{const last=localStorage.getItem('nube_uid');if(last&&last!==me.id){limpiar();await borrarCopia();off=null}localStorage.setItem('nube_uid',me.id)}catch(e){}
    const r=await sb.from('profiles').select('user_id,name,role,apps').eq('user_id',me.id).maybeSingle();
    if(r.error&&off&&off.uid===me.id&&deRed(r.error)){prof={role:off.role,name:off.name,apps:off.apps||['planta','cambios','personal']};OFFLINE=true}
    else{prof=r.data||{role:'pendiente',name:'',apps:[]};
      try{if(['lector','colaborador','admin'].includes(prof.role))localStorage.setItem(OFFK,JSON.stringify({uid:me.id,email:me.email,role:prof.role,name:prof.name||'',apps:prof.apps||[]}));else localStorage.removeItem(OFFK)}catch(e){}}
  }catch(e){console.warn('Supabase:',e.message||e)}})();
  const miembro=()=>!!prof&&['lector','colaborador','admin'].includes(prof.role);
  const escribe=()=>!!prof&&['colaborador','admin'].includes(prof.role);
  /* a qué apps entra la cuenta (lo da un administrador; los administradores entran en todas). Supabase lo aplica también a los datos. */
  const APPN={planta:'Planta',cambios:'Turnos',personal:'Mi espacio'};
  const tieneApp=a=>miembro()&&(prof.role==='admin'||(prof.apps||[]).includes(a));
  const fail=e=>{throw new Error(e&&e.message||String(e))};
  const avatar=n=>{const c=h((String(n||'?').trim()[0]||'?').toUpperCase());
    return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#0b6e7f"/><text x="20" y="26" font-family="sans-serif" font-size="18" text-anchor="middle" fill="#fff">${c}</text></svg>`)};

  /* ---------- base de datos: colecciones y documentos sobre la tabla docs ---------- */
  const split=p=>{const a=String(p).split('/');return {col:a.slice(0,-1).join('/'),id:a[a.length-1]}};
  const db={
    doc(p){const {col,id}=split(p);return {async set(data){const {error}=await sb.from('docs').upsert({col,id,data},{onConflict:'col,id'});if(error)fail(error)}}},
    collection(col){
      /* los datos personales (data/users/…) no se sirven de la copia: así no pisan cambios hechos sin conexión */
      const copia=!col.startsWith('data/users/'),wrap=out=>({docs:out.map(r=>({id:r.id,data:()=>r.data}))});
      const get=async()=>{try{const out=[];for(let i=0;;i+=1000){const {data,error}=await sb.from('docs').select('id,data').eq('col',col).order('id').range(i,i+999);if(error)fail(error);out.push(...data);if(data.length<1000)break}
          if(copia)cput(CK.datos,'col:'+col,JSON.stringify(out));return wrap(out)}
        catch(e){const r=copia&&deRed(e)?await cget(CK.datos,'col:'+col):null;if(r)return wrap(await r.json());throw e}};
      return {get,onSnapshot(cb,err){let alive=true,t=null;
        const run=()=>get().then(s=>{if(alive)cb(s)},e=>{if(alive&&err)err(e)});
        const later=()=>{clearTimeout(t);t=setTimeout(run,400)};
        const ch=sb.channel('c-'+col.replace(/\W/g,'-')+'-'+Math.random().toString(36).slice(2)).on('postgres_changes',{event:'*',schema:'public',table:'docs',filter:'col=eq.'+col},later).subscribe();
        const iv=setInterval(run,60000);run();
        return ()=>{alive=false;clearInterval(iv);clearTimeout(t);sb.removeChannel(ch)}}}}
  };
  const user={
    id:async()=>me.id,
    canEdit:async()=>prof.role==='admin',
    me:async()=>{const n=prof.name||me.email;return {name:n,avatarUrl:avatar(n)}},
    async profiles(ids){ids=[...new Set(ids)].filter(x=>UUID.test(String(x)));if(!ids.length)return {};
      const {data,error}=await sb.from('profiles').select('user_id,name,role').in('user_id',ids);
      let rows=data;const c=await cget(CK.datos,'perfiles');const known=c?await c.json():{};
      if(error){if(!deRed(error))fail(error);rows=ids.filter(i=>known[i]).map(i=>known[i])}
      else{for(const r of rows)known[r.user_id]=r;cput(CK.datos,'perfiles',JSON.stringify(known))}
      const o={};for(const r of rows)o[r.user_id]={name:r.name||'Sin nombre',avatarUrl:avatar(r.name),roles:ROLES[r.role]||[]};return o}
  };
  const assets={async upload(blob){const t=blob.type||'image/jpeg',ext=t==='image/png'?'png':t==='image/webp'?'webp':'jpg',id=crypto.randomUUID()+'.'+ext;
    const {error}=await sb.storage.from('img').upload(id,blob,{contentType:t,upsert:false});if(error)fail(error);return {id}}};
  window.claude={async use(n){await ready;if(!me||!miembro())return null;
    return n==='user'?user:n==='db'?db:n==='assets'&&escribe()?assets:null}};

  /* ---------- imágenes privadas: <img data-blob="id"> se sirve de la copia del dispositivo;
     si no está, se descarga con una dirección firmada temporal y se guarda para la próxima vez ---------- */
  const urls={},tried=new Set(),pend=new Set();let tm=null;
  async function bajarImgs(ids,onOne){
    for(let i=0;i<ids.length;i+=100){const part=ids.slice(i,i+100);let signed=[];
      try{const {data}=await sb.storage.from('img').createSignedUrls(part,3600);signed=(data||[]).filter(d=>d.signedUrl&&d.path)}catch(e){}
      await pool(signed,4,async d=>{let ok=false;try{const res=await fetch(d.signedUrl);if(res.ok){const b=await res.blob();await cput(CK.img,d.path,b,b.type||'image/jpeg');if(!urls[d.path])urls[d.path]=URL.createObjectURL(b);ok=true}}catch(e){}if(onOne)onOne(ok)});
      if(onOne)for(let k=signed.length;k<part.length;k++)onOne(false)}}
  async function resolver(){tm=null;const ids=[...pend];pend.clear();const falta=[];
    await Promise.all(ids.map(async id=>{const r=await cget(CK.img,id);if(r)urls[id]=URL.createObjectURL(await r.blob());else falta.push(id)}));
    if(falta.length&&!navigator.onLine)for(const id of falta)urls[id]=NOIMG;
    aplicar(document);if(falta.length&&sb&&navigator.onLine){await bajarImgs(falta);aplicar(document)}}
  const NOIMG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="200" viewBox="0 0 640 200"><rect width="640" height="200" fill="#1F2A3C"/><text x="320" y="92" font-family="sans-serif" font-size="22" fill="#E2ECFC" text-anchor="middle">Sin conexión: este croquis no está guardado</text><text x="320" y="126" font-family="sans-serif" font-size="16" fill="#A3AFBD" text-anchor="middle">Se verá cuando vuelva la cobertura</text></svg>');
  function aplicar(root){if(!root||!root.querySelectorAll)return;
    root.querySelectorAll('img[data-blob]').forEach(im=>{const id=im.dataset.blob,u=urls[id];
      if(u){if(im.getAttribute('src')!==u)im.src=u}else if(sb&&!tried.has(id)){tried.add(id);pend.add(id);if(!tm)tm=setTimeout(resolver,30)}})}
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)aplicar(n.matches('img[data-blob]')?n.parentNode:n)})
    .observe(document.documentElement,{childList:true,subtree:true});
  /* aviso de «sin conexión» y reintento de imágenes al volver la cobertura */
  function marcaRed(){document.documentElement.classList.toggle('offline',!navigator.onLine)}
  addEventListener('offline',marcaRed);addEventListener('online',()=>{marcaRed();for(const id of [...tried])if(!urls[id]||urls[id]===NOIMG){delete urls[id];tried.delete(id)}aplicar(document)});marcaRed();

  /* ---------- entrada, registro y estado de la cuenta ---------- */
  function sel0(){document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected','false'));const y=document.getElementById('ysel');if(y)y.hidden=true}
  function loginView(target){sel0();const v=target&&target.nodeType===1?target:document.getElementById('view');
    for(const id of ['title','sub']){const e=document.getElementById(id);if(e)e.textContent=''}
    if(me){v.innerHTML=`<div class="login"><div class="lbrand"><span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg></span><div><b>Operación</b><small>C.N. Vandellòs II · Acceso</small></div></div><div class="chf"><h3>Cuenta pendiente de aprobar</h3><div class="meta">Has entrado como <b>${h(me.email)}</b>. Un administrador tiene que aprobar tu cuenta antes de que puedas usar las apps. Cuando lo haga, pulsa «Comprobar de nuevo».</div>
      <button class="go" type="button" id="nrec">Comprobar de nuevo</button><button type="button" id="nout" style="margin-top:8px">Cerrar sesión</button></div></div>`;
      v.querySelector('#nrec').onclick=()=>location.reload();v.querySelector('#nout').onclick=logout;return}
    v.innerHTML=`<div class="login"><div class="lbrand"><span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg></span><div><b>Operación</b><small>C.N. Vandellòs II · Acceso</small></div></div>
     <form class="chf" id="nlf" autocomplete="on"><h3>Iniciar sesión</h3>
      <label>Correo<input type="email" id="nle" autocomplete="email" required></label>
      <label>Contraseña<input type="password" id="nlp" autocomplete="current-password" minlength="8" required></label>
      <label id="nlnw" hidden>Tu nombre (lo verán tus compañeros)<input id="nln" maxlength="60" autocomplete="name"></label>
      <button class="go" type="submit" id="nlb">Entrar</button>
      <button type="button" id="nlt" style="margin-top:8px">Crear cuenta nueva</button>
      <button type="button" id="nlr" class="lnk">¿Has olvidado la contraseña?</button><div class="msg" id="nlm" role="alert"></div></form>
     <div class="foot">Acceso restringido a personal autorizado</div></div>`;
    let alta=false;const $$=s=>v.querySelector(s),msg=t=>{$$('#nlm').textContent=t};
    if(LINKERR)msg('El enlace del correo no es válido o ha caducado. Pide uno nuevo con «¿Has olvidado la contraseña?».');
    $$('#nlr').onclick=async()=>{const em=$$('#nle').value.trim();if(!em||!$$('#nle').checkValidity()){msg('Escribe arriba tu correo y vuelve a pulsar «¿Has olvidado la contraseña?».');$$('#nle').focus();return}
      $$('#nlr').disabled=true;msg('Enviando…');
      const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:INICIO});$$('#nlr').disabled=false;
      msg(error?(/rate|seconds/i.test(error.message)?'Has pedido demasiados correos seguidos. Espera un rato y vuelve a intentarlo.':'No se pudo enviar: '+error.message)
        :'Si ese correo tiene cuenta, te llegará un enlace para poner una contraseña nueva. Revisa también la carpeta de correo no deseado.')};
    $$('#nlt').onclick=()=>{alta=!alta;$$('#nlf h3').textContent=alta?'Crear cuenta':'Iniciar sesión';$$('#nlr').hidden=alta;$$('#nlnw').hidden=!alta;$$('#nln').required=alta;$$('#nlb').textContent=alta?'Crear cuenta':'Entrar';$$('#nlt').textContent=alta?'Ya tengo cuenta':'Crear cuenta nueva';
      $$('#nlp').autocomplete=alta?'new-password':'current-password';msg('')};
    $$('#nlf').onsubmit=async e=>{e.preventDefault();const em=$$('#nle').value.trim(),pw=$$('#nlp').value;$$('#nlb').disabled=true;msg(alta?'Creando cuenta…':'Entrando…');
      try{if(alta){const {data,error}=await sb.auth.signUp({email:em,password:pw,options:{data:{name:$$('#nln').value.trim()}}});if(error)throw error;
          if(!data.session){msg('Cuenta creada. Revisa tu correo para confirmarla y después entra.');$$('#nlb').disabled=false;return}}
        else{const {error}=await sb.auth.signInWithPassword({email:em,password:pw});if(error)throw error}
        location.replace(location.pathname+location.search)} /* se queda en la app donde estás: salir de su carpeta saca de la app instalada */
      catch(err){msg(/invalid login/i.test(err.message)?'Correo o contraseña incorrectos.':deRed(err)?'Sin conexión. Para entrar hace falta cobertura; después la app funciona sin ella.':err.message);$$('#nlb').disabled=false}}}
  async function logout(){try{await sb.auth.signOut()}catch(e){}limpiar();await borrarCopia();try{localStorage.removeItem('nube_uid')}catch(e){}location.reload()}
  /* Puerta de entrada: sin una cuenta aprobada no se muestra nada; en su lugar, inicio de sesión o aviso de cuenta pendiente. */
  function nuevaClave(v){
    v.innerHTML=`<div class="login"><div class="lbrand"><span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg></span><div><b>Operación</b><small>C.N. Vandellòs II · Acceso</small></div></div>
     <form class="chf" id="ncf"><h3>Nueva contraseña</h3><div class="meta">Cuenta: <b>${h(me.email)}</b></div>
      <label>Nueva contraseña (mínimo 8 caracteres)<input type="password" id="nc1" autocomplete="new-password" minlength="8" required></label>
      <label>Repítela<input type="password" id="nc2" autocomplete="new-password" minlength="8" required></label>
      <button class="go" type="submit" id="ncb">Guardar contraseña</button><div class="msg" id="ncm" role="alert"></div></form></div>`;
    const $$=s=>v.querySelector(s),msg=t=>{$$('#ncm').textContent=t};
    $$('#ncf').onsubmit=async e=>{e.preventDefault();if($$('#nc1').value!==$$('#nc2').value){msg('Las dos contraseñas no coinciden.');return}
      $$('#ncb').disabled=true;msg('Guardando…');const {error}=await sb.auth.updateUser({password:$$('#nc1').value});
      if(error){msg(/different|same/i.test(error.message)?'La nueva contraseña tiene que ser distinta de la anterior.':'No se pudo guardar: '+error.message);$$('#ncb').disabled=false;return}
      msg('Contraseña cambiada. Entrando…');location.replace(location.pathname+location.search)}}
  async function gate(target){await ready;
    if(!on){const v=target||document.getElementById('view');v.innerHTML='<div class="empty"><b>Falta configurar las cuentas</b>Rellena config.js con los datos de Supabase (ver LEEME).</div>';return false}
    if(RECOVERY&&me){sel0();nuevaClave(target||document.getElementById('view'));return false}
    if(me&&miembro()){if(!window.APP||tieneApp(window.APP))return true;sinAcceso(target||document.getElementById('view'),window.APP);return false}
    loginView(target);return false}
  function sinAcceso(v,app){sel0();for(const id of ['title','sub']){const e=document.getElementById(id);if(e)e.textContent=''}
    const otras=Object.keys(APPN).filter(tieneApp);
    v.innerHTML=`<div class="login"><div class="lbrand"><span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg></span><div><b>Operación</b><small>C.N. Vandellòs II · Acceso</small></div></div><div class="chf"><h3>Sin acceso a ${h(APPN[app]||app)}</h3>
      <div class="meta">Tu cuenta (<b>${h(me.email)}</b>) no tiene acceso a esta app. Pídeselo a un administrador; cuando te lo dé, pulsa «Comprobar de nuevo».</div>
      <button class="go" type="button" id="nrec">Comprobar de nuevo</button>${otras.length?`<a class="lnk" href="${h(INICIO)}" style="display:block;margin-top:10px;text-align:center">Ir a mis apps: ${otras.map(a=>h(APPN[a])).join(', ')}</a>`:''}<button type="button" id="nout" style="margin-top:8px">Cerrar sesión</button></div></div>`;
    v.querySelector('#nrec').onclick=()=>location.reload();v.querySelector('#nout').onclick=logout}

  /* ---------- administración de cuentas ---------- */
  async function usersUI(box,prev){if(!box||!sb)return;box.innerHTML=prev||'<div class="pad meta">Cargando…</div>'; /* se deja lo anterior mientras carga: así no salta la pantalla */
    const {data,error}=await sb.rpc('admin_users');if(error){box.innerHTML=`<div class="pad meta">No se pudo cargar la lista: ${h(error.message)}</div>`;return}
    data.sort((a,b)=>(a.role==='pendiente'?0:1)-(b.role==='pendiente'?0:1)||String(a.name||a.email).localeCompare(String(b.name||b.email),'es'));
    const np=data.filter(u=>u.role==='pendiente').length;
    const appsH=u=>u.role==='admin'?'<div class="meta uapps">Todas las apps (administrador)</div>'
      :`<div class="uapps" role="group" aria-label="Apps de ${h(u.name||u.email)}">${Object.keys(APPN).map(a=>`<button type="button" class="chip" data-ua="${h(u.user_id)}" data-app="${a}" aria-pressed="${(u.apps||[]).includes(a)}">${APPN[a]}</button>`).join('')}</div>`;
    box.innerHTML=(np?`<div class="pad meta"><b>${np}</b> cuenta${np===1?'':'s'} pendiente${np===1?'':'s'} de aprobar.</div>`:'')+data.map(u=>`<div class="urow" style="grid-template-columns:minmax(0,1fr) auto"><div style="min-width:0"><div class="nm">${h(u.name||'Sin nombre')}${u.user_id===me.id?' (tú)':''}</div><div class="meta">${h(u.email||'')}</div>${appsH(u)}</div>
      <select data-u="${h(u.user_id)}" aria-label="Rol de ${h(u.name||u.email)}" style="width:auto" ${u.user_id===me.id?'disabled':''}>${Object.keys(NOMBRE).map(k=>`<option value="${k}" ${k===u.role?'selected':''}>${NOMBRE[k]}</option>`).join('')}</select></div>`).join('')+'<div class="pad meta" id="nusm" role="status"></div>';
    box.querySelectorAll('select[data-u]').forEach(s=>s.onchange=async()=>{s.disabled=true;const {error}=await sb.rpc('set_role',{p_user:s.dataset.u,p_role:s.value});
      box.querySelector('#nusm').textContent=error?'No se pudo cambiar: '+error.message:'Rol guardado.';s.disabled=false;if(!error)usersUI(box,box.innerHTML)});
    box.querySelectorAll('[data-ua]').forEach(b=>b.onclick=async()=>{const uid=b.dataset.ua,u=data.find(x=>x.user_id===uid);if(!u)return;
      const on=b.getAttribute('aria-pressed')!=='true',nuevo=Object.keys(APPN).filter(a=>a===b.dataset.app?on:(u.apps||[]).includes(a));
      b.disabled=true;const {error}=await sb.rpc('set_apps',{p_user:uid,p_apps:nuevo});b.disabled=false;
      if(!error){u.apps=nuevo;b.setAttribute('aria-pressed',String(on))}
      box.querySelector('#nusm').textContent=error?'No se pudo cambiar: '+error.message:`${u.name||u.email}: ${nuevo.length?'acceso a '+nuevo.map(a=>APPN[a]).join(', '):'sin acceso a ninguna app'}.`})}

  /* ---------- datos de planta (almacén privado) ---------- */
  const COLS={electri:18,valvulas:10,telefonos:3};
  async function planta(name){await ready;if(!sb||!miembro())fail('Sin sesión');
    try{const {data,error}=await sb.storage.from('planta').download(name+'.json');if(error)fail(error);const t=await data.text();await cput(CK.planta,name,t);return JSON.parse(t)}
    catch(e){const r=await cget(CK.planta,name);if(r)return JSON.parse(await r.text());throw e}}

  /* ---------- «Disponible sin conexión»: estado y descarga completa ---------- */
  const fmtMB=b=>(b/1048576).toLocaleString('es-ES',{maximumFractionDigits:b<10485760?1:0})+' MB';
  async function guardadas(ids){let n=0;try{const ks=new Set((await (await caches.open(CK.img)).keys()).map(r=>decodeURIComponent(new URL(r.url).pathname.slice(6))));for(const id of ids)if(ks.has(id))n++}catch(e){}return n}
  async function offlineUI(box,ids){if(!box||!sb)return;ids=[...new Set(ids.filter(Boolean))];
    box.innerHTML=`<h3>Sin conexión</h3><div class="meta" id="offst">Comprobando…</div>
      <div class="btns"><button type="button" id="offdl">Descargar planta para usar sin conexión</button></div><div class="prog" id="offpg" hidden><i></i></div><div class="meta" id="offm" role="status"></div>
      <p class="note">Cada croquis que abres se guarda solo. Con el botón se guardan todos de una vez (mejor con wifi). Al cerrar sesión se borra todo lo guardado.</p>`;
    const $$=s=>box.querySelector(s);
    const estado=async()=>{const n=await guardadas(ids);const d=(await cget(CK.planta,'electri'))&&(await cget(CK.planta,'valvulas'))&&(await cget(CK.planta,'telefonos'));let uso='';
      try{const e=await navigator.storage.estimate();uso=' · ocupa unos '+fmtMB(e.usage||0)}catch(e){}
      $$('#offst').textContent=`${d?'Datos de equipos, válvulas y teléfonos guardados':'Datos de planta aún sin guardar'} · ${n} de ${ids.length} imágenes guardadas en este dispositivo${uso}.`;return n};
    let n=await estado();if(n>=ids.length&&ids.length)$$('#offdl').textContent='Actualizar copia sin conexión';
    /* las listas de equipos, válvulas y teléfonos (2,4 MB) se guardan siempre en segundo plano */
    if(navigator.onLine)(async()=>{for(const x of ['electri','valvulas','telefonos'])if(!(await cget(CK.planta,x)))try{await planta(x)}catch(e){}if(box.isConnected)estado()})();
    $$('#offdl').onclick=async()=>{const b=$$('#offdl'),pg=$$('#offpg'),bar=$$('#offpg i'),m=$$('#offm');
      if(!navigator.onLine){m.textContent='Sin conexión: conéctate (mejor con wifi) para descargar.';return}
      b.disabled=true;pg.hidden=false;bar.style.width='0';m.textContent='Preparando…';
      try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch(e){}
      try{for(const x of ['electri','valvulas','telefonos'])await planta(x)}catch(e){m.textContent='No se pudieron guardar los datos de planta: '+(e.message||e);b.disabled=false;pg.hidden=true;return}
      let ks=new Set();try{ks=new Set((await (await caches.open(CK.img)).keys()).map(r=>decodeURIComponent(new URL(r.url).pathname.slice(6))))}catch(e){}
      const falta=ids.filter(id=>!ks.has(id));let hechas=0,mal=0;const tot=falta.length;
      const paso=ok=>{hechas++;if(!ok)mal++;bar.style.width=(tot?hechas/tot*100:100)+'%';m.textContent=`Descargando imágenes: ${hechas} de ${tot}…`};
      if(tot)await bajarImgs(falta,paso);
      pg.hidden=true;b.disabled=false;
      m.textContent=mal?`Terminado, pero ${mal} imágenes no se pudieron descargar. Vuelve a pulsar el botón para reintentarlo.`:`Listo: la planta está disponible sin conexión en este dispositivo.`;
      n=await estado();if(n>=ids.length)b.textContent='Actualizar copia sin conexión'}}
  async function subirPlanta(files){const ok=[];
    for(const f of files){const n=f.name.replace(/\.json$/i,'');
      if(!COLS[n])fail('Nombre no válido: '+f.name+'. Usa electri.json, valvulas.json o telefonos.json');
      let d;try{d=JSON.parse(await f.text())}catch(e){fail(f.name+' no es un JSON válido')}
      if(!Array.isArray(d)||!d.length||d.some(r=>!Array.isArray(r)||r.length!==COLS[n]))fail(f.name+' no tiene el formato esperado');
      const {error}=await sb.storage.from('planta').upload(n+'.json',new Blob([JSON.stringify(d)],{type:'application/json'}),{upsert:true,contentType:'application/json'});if(error)fail(error);
      ok.push(n+' ('+d.length.toLocaleString('es-ES')+')')}
    return 'Datos cargados: '+ok.join(', ')}

  window.NUBE={on,BLANK,ready,miembro,gate,tieneApp,inicio:INICIO,login:loginView,logout,usersUI,planta,subirPlanta,offlineUI,
    sinConexion:()=>OFFLINE||!navigator.onLine,
    email:()=>me?me.email:'',
    async setName(n){if(!sb||!me)return;const {error}=await sb.rpc('set_my_name',{p_name:n});if(!error&&prof)prof.name=n},
    lockHTML(){return !on?`<div class="empty"><b>Planta necesita las cuentas</b>Configura Supabase en config.js (ver LEEME).</div>`
      :`<div class="empty"><b>${me?'Cuenta pendiente de aprobar':'Inicia sesión para ver la planta'}</b>Los datos de equipos, válvulas, croquis y teléfonos solo los ven las cuentas aprobadas.</div><div class="btns" style="justify-content:center"><button class="go" type="button" id="nlk">${me?'Ver estado de mi cuenta':'Entrar'}</button></div>`},
    mountLock(v){const b=v.querySelector('#nlk');if(b)b.onclick=loginView}};
})();
