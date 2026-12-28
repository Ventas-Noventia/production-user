'use strict'
const $=s=>document.getElementById(s),main=$('main'),modal=$('modal'),demo=!!window.isDemo
const times=['08–10','10–12','12–14','15–17'],roles={superadmin:'Super admin',admin:'Admin',revision:'Revisión'},tabs=['Producción','Revisión','Reportes','Personal','Accesos']
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const icon=name=>name?`<i class="fa-solid fa-${name}" aria-hidden="true"></i>`:''
const symbols={'Producción':'layer-group','Revisión':'clipboard-check','Reportes':'chart-column','Personal':'users','Accesos':'user-shield','Actualizar':'rotate','Salir':'arrow-right-from-bracket','Cerrar':'xmark','Reintentar':'rotate','Capturar':'plus','Capturar horario':'plus','Ver detalle':'eye','Ver estatus':'eye','Revisar':'clipboard-check','Registrar empleado':'user-plus','Agregar acceso':'plus','Editar':'pen','Editar nombre':'pen','Cambiar contraseña':'key','Restablecer contraseña':'key','Eliminar acceso':'user-minus','Confirmar eliminación':'user-minus','Está bien':'check','Está mal':'xmark','Marcar corregido':'check-double','Imprimir / PDF':'print','Descargar CSV':'download','Anterior':'chevron-left','Siguiente':'chevron-right'}
const button=(title,click,style='')=>{
 const profile=click==='myProfile()'&&page!==4||click==='myProfile()'&&title!=='Editar nombre'
 const symbol=profile?'circle-user':symbols[title]
 const mini=!profile&&['Cerrar','Actualizar','Salir'].includes(title)
 return `<button type="button" class="${style} ${mini?'mini':''}" aria-label="${esc(title)}" title="${esc(title)}" onclick="${click}">${icon(symbol)}${mini?'':'<span>'+esc(title)+'</span>'}</button>`
}
const options=(arr,value)=>arr.map(([k,v])=>`<option value="${esc(k)}" ${String(k)===String(value)?'selected':''}>${esc(v)}</option>`).join('')
let data,api,logout,day=Core.today(),period='Día',page=Number(document.body.dataset.page),busy=false,serial=0,report,filter='',query=''
const routes=['produccion','revision','reportes','personal','accesos']
const selected=new URLSearchParams(location.search).get('fecha')
if(selected&&/^\d{4}-\d{2}-\d{2}$/.test(selected)&&selected<=Core.today()&&Number.isFinite(Date.parse(selected)))day=selected
function go(i,replace=false){
 const url=routes[i]+'.html?fecha='+encodeURIComponent(day)
 if(replace)location.replace(url)
 else location.assign(url)
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
function range(){
 let a=day,b=day
 const iso=d=>d.toISOString().slice(0,10),t=new Date(day)
 if(page===2&&period==='Semana'){t.setUTCDate(t.getUTCDate()-(t.getUTCDay()+6)%7);a=iso(t);t.setUTCDate(t.getUTCDate()+6);b=iso(t)}
 if(page===2&&period==='Mes'){a=day.slice(0,8)+'01';t.setUTCMonth(t.getUTCMonth()+1,0);b=iso(t)}
 return {start:a,end:b}
}
function notice(msg){
 const el=$('alert');(modal.open?modal:document.body).append(el);el.textContent=msg
 clearTimeout(notice.timer);notice.timer=setTimeout(()=>el.textContent='',5000)
}
modal.onclose=()=>document.body.append($('alert'))
function show(html){
 document.body.append($('alert'));$('alert').textContent=''
 modal.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function topbar(){
 const r=data.role
 $('nav').innerHTML=tabs.map((n,i)=>(r==='revision'?i===1:i!==4||r==='superadmin')?button(n,'go('+i+')',page===i?'on':''):'').join('')
 $('account').innerHTML=demo?`DEMO <select aria-label="Perfil" onchange="switchRole(this.value)">${options(Object.entries(roles),r)}</select>`:button(data.name||roles[r],'myProfile()')+button('Salir','logout()')
}
async function load(n=page){
 const token=++serial;page=n
 main.innerHTML='<p>Cargando…</p>'
 try{
  const res=await api({action:'load',...range()})
  if(token!==serial)return
  data=res;data.days.forEach(Core.prepare)
  if(data.role==='revision'&&page!==1)return go(1,true)
  if(page<0||(page===4&&data.role!=='superadmin'))return go(0,true)
  data.staff.sort((a,b)=>a.name.localeCompare(b.name,'es'))
  if(!demo)window.watchRole(data.uid,data.role)
  topbar();render()
 }catch(e){if(token===serial)main.innerHTML=`<section class="box"><p>${esc(e.message)}</p>${button('Reintentar','load()')} ${demo?'':button('Salir','logout()')}</section>`}
}
async function save(p){
 if(busy)return
 busy=true
 try{
  await api(p);modal.close();await load();notice('Cambios guardados')
 }catch(e){notice(e.message)}finally{busy=false}
}
const admin=()=>data.role!=='revision'
const blank=()=>({slots:Array(4).fill(null),errors:[],version:0})
const record=i=>data.days.find(d=>d.employee===data.staff[i].id)||blank()
function sum(days){
 const gross=days.reduce((s,d)=>s+Core.totals(d).gross,0),errors=days.reduce((s,d)=>s+d.errors.length,0)
 return [gross,errors,gross-errors,gross?((1-errors/gross)*100).toFixed(1)+'%':'—']
}
function metrics(){
 return '<div class="metrics">'+sum(data.days).map((v,i)=>`<div class="box ${i===2?'highlight':''}"><span class="metricIcon">${icon(["boxes-stacked","triangle-exclamation","chart-line","circle-check"][i])}</span><div><small>${['Productos registrados','Errores','Producción neta','Sin errores'][i]}</small><b>${v}</b></div></div>`).join('')+'</div>'
}
function render(){
 const {start,end}=range()
 main.innerHTML=`<div class="line"><div><h1>${['Producción del día','Zona de revisión','Reportes','Personal','Accesos'][page]}</h1></div><div class="line">
 ${page===2?`<select aria-label="Periodo" onchange="period=this.value;load()">${options(['Día','Semana','Mes'].map(x=>[x,x]),period)}</select>`:''}
 ${page<3?`<input aria-label="Fecha" type="date" value="${day}" max="${Core.today()}" onchange="if(this.value&&this.validity.valid){day=this.value;load()}">`:''}
 ${button('Actualizar','load()')}</div></div>`+(page<3?metrics():'')+'<section id="content"></section>'
 if(page===2)return reports(start,end)
 if(page===3)return staff()
 if(page===4)return access()
 $('content').innerHTML=`<div class="line tools"><h2>Equipo <span id="totalStaff"></span></h2><div class="line"><div class="field">${icon("magnifying-glass")}<input id="search" placeholder="Buscar empleado" value="${esc(query)}" oninput="query=this.value;cards()"></div><select aria-label="Estado" onchange="filter=this.value;cards()">${options([['','Todos los estados'],['orange','Pendientes'],['green','Finalizadas en verde'],['red','Más de 10 errores']],filter)}</select></div></div><div class="grid" id="cards"></div>`
 cards()
}
function slots(d){return '<div class="slots">'+times.map((t,i)=>`<div><small>${t} h</small><b>${d.slots[i]??'—'}</b></div>`).join('')+'</div>'}
function cards(){
 $('cards').innerHTML=data.staff.map((s,i)=>{
  const d=record(i),{gross,errors,net,color}=Core.totals(d)
  if((!s.active&&!d.version)||(page===1&&!d.version)||!s.name.toLowerCase().includes(query.toLowerCase())||(filter&&filter!==color))return ''
  return `<article class="box card ${color}"><div class="line"><h3><span class="avatar" aria-hidden="true">${esc(s.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase())}</span>${esc(s.name)}</h3><span class="tag">${icon(color==="red"?"circle-exclamation":color==="green"?"circle-check":"clock")}${errors>10?'Alerta · ':''}${d.closed?'Finalizada':d.version?'En revisión':'Sin captura'}</span></div>${slots(d)}
  <div class="line"><small>Registro <b>${gross}</b></small><small>Errores <b>${errors}</b></small><strong>${net} netos</strong></div>
  <div class="actions">${page===0&&d.slots.includes(null)?button(d.version?'Capturar horario':'Capturar','capture('+i+')','primary'):''}${d.version?button(page===0?'Ver detalle':d.closed?'Ver estatus':'Revisar','review('+i+')',page?'primary':''):''}</div></article>`
 }).join('')||'<p>No hay empleados para esta vista.</p>'
 $('totalStaff').textContent=$('cards').querySelectorAll('article').length
}
function heading(title){return `<div class="line"><h2>${esc(title)}</h2>${button('Cerrar','modal.close()')}</div>`}
function submit(t){return `<button class="primary wide">${icon(t==="Entrar"?"arrow-right":"check")}${t}</button>`}
function update(i,action,params={}){
 return save({action,date:day,employee:data.staff[i].id,version:record(i).version,...params})
}
function table(rows){
 return '<div class="scroll"><table>'+rows.map((r,i)=>'<tr>'+r.map(x=>i?'<td>'+esc(x)+'</td>':'<th>'+esc(x)+'</th>').join('')+'</tr>').join('')+'</table></div>'
}
async function start(){
 if(demo)return simulate()
 if(!window.firebaseConfig?.projectId){main.textContent='Configura Firebase en public/config.js según la guía de instalación.';return}
 const auth=FB,instance=FB.initializeApp(window.firebaseConfig),session=FB.getAuth(instance)
 const db=FB.getFirestore(instance)
 api=sparkApi(db,session)
 let stopWatch
 window.watchRole=(uid,role)=>{
  if(stopWatch)return
  stopWatch=FB.onSnapshot(FB.doc(db,'accesos',uid),snap=>{
   if(snap.metadata.fromCache||snap.metadata.hasPendingWrites||session.currentUser?.uid!==uid)return
   const current=snap.data()?.role
   if(current!==role){
    stopWatch();stopWatch=null
    if(['admin','revision','superadmin'].includes(current))location.replace('index.html')
    else logout()
   }
  },err=>{if(err.code==='permission-denied')logout()})
 }
 logout=()=>auth.signOut(session)
 auth.onAuthStateChanged(session,user=>{
  if(stopWatch){stopWatch();stopWatch=null}
  serial++;modal.close();data=null;report=null;query=filter='';$('nav').innerHTML=$('account').innerHTML=''
  if(user)return load()
  if(page!==-1)return location.replace('index.html')
  loginForm(auth,session)

 })
}
start().catch(()=>main.textContent='No se pudo iniciar. Verifica la conexión y la configuración de Firebase.')
