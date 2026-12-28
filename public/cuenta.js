function myProfile(){
 show(heading('Mi cuenta')+`<p>${esc(data.email)} · ${roles[data.role]}</p>
 <form onsubmit="event.preventDefault();save({action:'rename',name:this.full.value})">
 <label>Nombre completo<input name="full" value="${esc(data.name)}" maxlength="80" required></label>
 ${submit('Guardar nombre')}</form><div class="actions">${button('Cambiar contraseña','passwordForm()')}</div>`)
}
function passwordForm(){
 if(demo)return notice('La demo no modifica contraseñas.')
 show(heading('Cambiar contraseña')+`<p>${esc(data.email)}</p>
 <form onsubmit="event.preventDefault();changePassword(this)">
 <label>Contraseña actual<input name="current" type="password" autocomplete="current-password" required></label>
 <label>Nueva contraseña<input name="nextPass" type="password" autocomplete="new-password" required minlength="6"></label>
 <label>Confirmar nueva contraseña<input name="repeatPass" type="password" autocomplete="new-password" required minlength="6"></label>
 ${submit('Actualizar contraseña')}</form>`)
}
async function changePassword(form){
 if(busy||demo)return
 if(form.nextPass.value!==form.repeatPass.value)return notice('Las contraseñas nuevas no coinciden.')
 if(form.nextPass.value===form.current.value)return notice('Elige una contraseña diferente.')
 busy=true
 const btn=form.querySelector('button');btn.disabled=true
 try{
  const user=FB.getAuth().currentUser
  if(!user||user.uid!==data.uid)throw Error()
  await FB.reauthenticateWithCredential(user,FB.EmailAuthProvider.credential(user.email,form.current.value))
  await FB.updatePassword(user,form.nextPass.value)
  form.reset();modal.close();notice('Contraseña actualizada.')
 }catch(e){
  notice(({'auth/invalid-credential':'Verifica tu contraseña actual.','auth/wrong-password':'Verifica tu contraseña actual.','auth/too-many-requests':'Espera unos minutos antes de intentar otra vez.','auth/weak-password':'Elige una contraseña más segura.','auth/password-does-not-meet-requirements':'La nueva contraseña no cumple la política de Firebase.'})[e.code]||'No se pudo cambiar la contraseña. Vuelve a iniciar sesión.')
 }finally{btn.disabled=false;busy=false}
}
modal.addEventListener('close',()=>modal.querySelectorAll('input[type=password]').forEach(el=>el.value=''))
