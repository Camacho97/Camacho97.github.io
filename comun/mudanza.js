/* la app se ha mudado: aviso en la direccion antigua. Antes de ir a la nueva se sube lo que falte y se dan de baja las notificaciones de aqui, para que no lleguen dos veces */
(()=>{const NUEVA='https://appoperacioncnv.github.io/',hub=!window.APP,raiz=hub?'./':'../',ua=navigator.userAgent,ios=/iPhone|iPad/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,and=/Android/.test(ua),
 deApp=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,
 /* el movil abre las direcciones de fuera en una ventana dentro de esta app. En iPhone este enlace abre Safari; si no lo admite, queda copiarla o abrirla aqui (marcada, para que la nueva sepa que no esta instalada) */
 dir=and&&deApp,saf=ios&&deApp,NAV='Safari',IR=saf?'x-safari-'+NUEVA:and&&deApp?NUEVA+'?antigua=1':NUEVA,W=ms=>new Promise(r=>setTimeout(r,ms));
 const ptes=()=>{try{return Object.keys(JSON.parse(localStorage.getItem('sinsubir')||'null')||{}).length}catch(e){return 0}};
 const css=document.createElement('style');css.textContent=`.mud{box-sizing:border-box;margin:0 0 16px;padding:20px;border-radius:24px;background:var(--surface);color:var(--fg);box-shadow:0 0 0 2px var(--pri),0 10px 30px rgba(0,0,0,.22);font-size:1rem;line-height:1.45}.mud h2{margin:0 0 6px;font:800 1.35rem/1.2 var(--sans)}.mud p{margin:0 0 10px}.mud b{overflow-wrap:anywhere}.mud button,.mud a.ir{display:block;box-sizing:border-box;width:100%;min-height:50px;padding:12px 18px;border:0;border-radius:18px;background:var(--accent);color:#fff;font:600 1.02rem var(--sans);text-align:center;text-decoration:none;cursor:pointer}.mud .saf{margin-top:14px}.mud ol.pa{margin:0 0 14px}.mud .saf p{margin:0}.mud a.ir{display:flex;align-items:center;justify-content:center;margin-top:8px}.mud a.s{display:flex;align-items:center;justify-content:center;font:600 1.02rem var(--sans);text-decoration:none}.mud button.s,.mud a.s{min-height:46px;margin-top:8px;background:none;color:var(--pri)}.mud button:disabled{opacity:.6}.mud summary{min-height:44px;display:flex;align-items:center;margin-top:8px;color:var(--pri);font-weight:600;cursor:pointer}.mud ol{margin:0;padding-left:22px}.mud li{margin:0 0 8px}.mud [role=status]:empty{display:none}.mud [role=status]{margin:10px 0 0}
  .mudv{position:fixed;inset:0;z-index:90;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.5)}.mudv .mud{width:100%;max-width:560px;max-height:92vh;overflow:auto;margin:0;border-radius:28px 28px 0 0;box-shadow:none;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}@media (min-width:760px){.mudv{align-items:center}.mudv .mud{border-radius:28px}}#mudl{max-width:560px;margin:0 auto;padding:max(20px,env(safe-area-inset-top)) 16px 0}#mudl .mud{margin:0}`;document.head.append(css);
 const pasos=[`Pulsa «Ir a la app nueva»${saf?'. Se abre en '+NAV:dir?' y, en la ventana que sale, ⋮ → «Abrir en Chrome»':''}.`,'Entra con el mismo correo y la misma contraseña.',ios||and?'Sigue los «Primeros pasos»: ahí se instala en el móvil y se activan las notificaciones.':'Sigue los «Primeros pasos». Si la usas también en el móvil, haz allí lo mismo.',deApp?'Cuando la nueva te funcione, borra este icono antiguo.':'Si tenías esta dirección en favoritos, cámbiala por la nueva.'];
 /* Android: desde una app instalada, Chrome no deja abrir el navegador (carga la pagina en la misma ventana, pida lo que pida el enlace). Lo unico que vale es el menu
    de esa ventana, «Abrir en Chrome»: se explica aqui y en la nueva. Las notificaciones de aqui se quitan a la vez;
    si no da tiempo, se quitan al volver a abrir esta app */
 const BAJA='mudbaja',baja=async()=>{try{localStorage.setItem(BAJA,'1');if(NUBE.uid()&&navigator.onLine){await NUBE.fueraPush(true);localStorage.removeItem(BAJA)}}catch(e){}};
 /* en la pantalla de inicio no esta el codigo que sube: se abre una seccion oculta, que lo hace al arrancar */
 const sube=async()=>{let f=null;if(hub&&NUBE.uid()){const s=['personal','cambios','planta'].find(NUBE.tieneApp);if(s){f=document.createElement('iframe');f.hidden=true;f.title='';f.src=raiz+s+'/?mud=1';document.body.append(f)}}
  for(let i=0;i<40&&ptes();i++)await W(500);if(f)f.remove();return !ptes()};
 function tarjeta(cierra){const d=document.createElement('section');d.className='mud';d.setAttribute('aria-label','La app se ha mudado');
  d.innerHTML=`<h2>La app se ha mudado</h2><p>Ahora está en <b>appoperacioncnv.github.io</b>. Tus datos ya están allí.</p>${dir?`<ol class="pa"><li>Pulsa el botón. Se abre una ventana.</li><li>En esa ventana, pulsa los <b>tres puntos (⋮)</b> de arriba a la derecha.</li><li>Pulsa <b>Abrir en Chrome</b> (o «Abrir en el navegador»).</li></ol><a class="ir" data-ir target="_blank" href="${IR}">Ir a la app nueva</a>`:'<button type="button" data-ir>Ir a la app nueva</button>'}<p role="status"></p><div class="saf" hidden><p>${dir?'¿No te sale? Copia la dirección, abre Chrome y pégala arriba.':`¿No se abre ${NAV}? Copia la dirección, abre ${NAV} y pégala arriba.`}</p><button type="button" class="s" data-co>Copiar la dirección nueva</button>${dir?'':`<a class="s" href="${NUEVA}?antigua=1">Abrirla aquí mismo</a>`}</div><details><summary>Cómo hacer el cambio</summary><ol>${pasos.map(x=>`<li>${x}</li>`).join('')}</ol>${saf||dir?'':'<button type="button" class="s" data-co>Copiar la dirección nueva</button>'}</details>${cierra?'<button type="button" class="s" data-no>Ahora no</button>':''}`;
  const q=s=>d.querySelector(s),di=t=>{q('[role=status]').textContent=t},enlace=t=>{di(t);const a=document.createElement('a');a.className='ir';a.href=IR;a.textContent=saf?'Abrir en '+NAV:'Abrir la app nueva';q('[role=status]').after(a);if(saf)q('.saf').hidden=false};
  q('[data-co]').onclick=async()=>{try{await navigator.clipboard.writeText(NUEVA);q('[data-co]').textContent='Copiada'}catch(e){q('[data-co]').textContent='appoperacioncnv.github.io'}};if(cierra)q('[data-no]').onclick=cierra;
  if(dir){let va=null;q('[data-ir]').onclick=async e=>{const a=q('[data-ir]');
    if(ptes()){e.preventDefault();if(va)return;di('Guardando tus últimos cambios…');va=sube();const ok=await va;va=null;
     di(ok?'Guardado. Ya puedes abrir la nueva.':'Aún quedan cambios tuyos sin guardar en la nube. Prueba otra vez con cobertura. Si vas ahora, lo último que apuntaste sin conexión no estará en la nueva hasta que vuelvas a abrir esta.');if(!ok)q('.saf').hidden=false;return}
    baja();setTimeout(()=>{q('.saf').hidden=false},1500)};return d}
  q('[data-ir]').onclick=async()=>{const b=q('[data-ir]'),v=d.querySelector('a.ir');if(v)v.remove();b.disabled=true;
   try{if(ptes()){di('Guardando tus últimos cambios…');
     await sube();
     if(ptes()){b.disabled=false;b.textContent='Volver a intentarlo';enlace('Aún quedan cambios tuyos sin guardar en la nube. Prueba otra vez con cobertura. Si vas ahora, lo último que apuntaste sin conexión no estará en la nueva hasta que vuelvas a abrir esta.');return}}
    di('Abriendo…');if(NUBE.uid()&&navigator.onLine)await Promise.race([NUBE.fueraPush(true),W(5000)]);
    b.disabled=false;enlace(saf?`Si no se abre ${NAV} solo, pulsa aquí:`:'Si no se abre sola, pulsa aquí:');if(saf)b.style.display='none';location.href=IR}
   catch(e){b.disabled=false;enlace('Pulsa aquí para abrirla:')}};
  return d}
 const cuando=(si,fn)=>{const t=setInterval(()=>{if(si()){clearInterval(t);fn()}},200)};
 /* dentro del iframe que sube los datos no se avisa */
 if(window.top!==window)return;
 /* Android: se sube lo pendiente nada mas abrir, para que el primer toque ya vaya directo */
 if(dir)cuando(()=>NUBE.uid(),()=>{let q='';try{q=localStorage.getItem(BAJA)}catch(e){}if(q)baja();if(hub&&ptes()&&navigator.onLine)sube()});
 if(hub){const l=document.createElement('div');l.id='mudl';l.append(tarjeta());document.body.prepend(l);cuando(()=>!document.getElementById('hub').hidden,()=>{document.getElementById('cuerpo').prepend(l.firstChild);l.remove()})}
 else{const hoy=new Date().toDateString();let vi='';try{vi=localStorage.getItem('mudvisto')||''}catch(e){}
  /* desde una notificacion no se tapa lo que se viene a ver (la app ya ha quitado el ?ir de la direccion) */
  if(vi===hoy||/[?&]ir=/.test((performance.getEntriesByType('navigation')[0]||{}).name||''))return;
  cuando(()=>NUBE.uid()&&!document.body.classList.contains('gate')&&!document.querySelector('.gate'),()=>{const v=document.createElement('div');v.className='mudv';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','La app se ha mudado');
   const fuera=()=>{try{localStorage.setItem('mudvisto',hoy)}catch(e){}v.remove()};v.append(tarjeta(fuera));v.onkeydown=e=>{if(e.key==='Escape')fuera()};document.body.append(v);v.querySelector('[data-ir]').focus({preventScroll:true})})}
})();
