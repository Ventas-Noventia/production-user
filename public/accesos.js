function access(){
 data.users.sort((a,b)=>(a.name||a.email||a.id).localeCompare(b.name||b.email||b.id,'es'))
 $('content').innerHTML=`<div class="line">${button('Agregar acceso','editAccount(-1)','primary')}<input id="findUser" placeholder="Buscar nombre o correo" oninput="listAccounts(this.value)"></div>
 <p>Eliminar acceso conserva el historial. Puedes reactivarlo desde Editar.</p><div class="grid" id="accounts"></div>`
 listAccounts('')
}
function listAccounts(term){
 $('accounts').innerHTML=data.users.map((u,i)=>{
  const own=u.id===data.uid,off=u.role==='inactivo'
  if(![u.name,u.email,u.id].join(' ').toLowerCase().includes(term.toLowerCase()))return ''
  return `<article class="box ${off?'orange':'green'}">
   <div class="line"><h3>${esc(u.name||'Sin nombre')}${own?' · Tú':''}</h3><span class="tag">${roles[u.role]||'Sin acceso'}</span></div>
   <p>${esc(u.email)}</p><small>UID · ${esc(u.id)}</small>
   <div class="actions">${button(own?'Editar nombre':'Editar',own?'myProfile()':'editAccount('+i+')')}
   ${own?button('Cambiar contraseña','passwordForm()'):off?'':button('Restablecer contraseña','resetAccount('+i+')')+button('Eliminar acceso','revokeAccount('+i+')','danger')}</div></article>`
 }).join('')||'<p>Sin resultados.</p>'
}
function editAccount(i){
 const u=data.users[i]
 show(heading(u?'Editar acceso':'Agregar acceso')+`<p>Copia el UID y el correo de Authentication. El correo aquí sirve para enviar el enlace de restablecimiento. Cambiarlo no modifica el inicio de sesión.</p>
 <form onsubmit="event.preventDefault();storeAccount(this,${i})">
 <label>Nombre completo<input name="full" maxlength="80" value="${esc(u?.name)}" required></label>
 <label>UID de Authentication<input name="identifier" required maxlength="128" value="${esc(u?.id)}" ${u?'readonly':''}></label>
 <label>Correo<input type="email" name="mail" required maxlength="254" value="${esc(u?.email)}"></label>
 <label>Perfil<select name="profile">${options(Object.entries({...roles,inactivo:'Sin acceso'}),u?.role||'revision')}</select></label>${submit('Guardar acceso')}</form>`)
}
function storeAccount(form,i){
 const u=data.users[i],uid=u?.id||form.identifier.value.trim(),role=form.profile.value
 if(uid===data.uid)return notice('No puedes cambiar tu propio perfil.')
 if((!u||role!==u.role)&&!confirm('¿Asignar '+(roles[role]||'Sin acceso')+' al UID '+uid+'?'))return
 save({action:'access',uid,previous:u,name:form.full.value.trim(),email:form.mail.value.trim(),role})
}
function revokeAccount(i){
 const u=data.users[i]
 if(u.id===data.uid||u.role==='inactivo')return
 show(heading('Eliminar acceso')+`<p>Se quitará el acceso de <b>${esc(u.name||u.email)}</b> (${esc(u.email)}). Se conservarán su cuenta en Authentication y todo el historial. Puedes reactivar el perfil desde Editar.</p>
 <div class="actions">${button('Cancelar','modal.close()')}${button('Confirmar eliminación','confirmRevoke('+i+')','danger')}</div>`)
}
function confirmRevoke(i){
 const u=data.users[i]
 save({action:'revoke',uid:u.id,previous:u})
}
async function resetAccount(i){
 const u=data.users[i]
 if(busy||u.id===data.uid||u.role==='inactivo')return
 if(demo)return notice('La demo no envía correos.')
 if(!u.email)return notice('Registra el correo de la cuenta primero.')
 if(!confirm('Comprueba que '+u.email+' coincida con Authentication. ¿Enviar a ese correo el enlace para cambiar su contraseña?'))return
 busy=true
 try{
  const auth=FB.getAuth()
  auth.languageCode='es'
  await FB.sendPasswordResetEmail(auth,u.email)
  notice('Solicitud enviada. Si el correo está registrado, recibirá un enlace.')
 }catch{notice('No se pudo solicitar el enlace. Verifica el correo y vuelve a intentar más tarde.')}
 finally{busy=false}
}
