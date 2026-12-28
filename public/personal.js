function staff(){
 $('content').innerHTML=button('Registrar empleado','person(-1)','primary')+'<div class="box scroll">'+data.staff.map((s,i)=>`<div class="entry line"><b>${esc(s.name)}</b>${s.active?'Activo':'Inactivo'} ${button('Editar','person('+i+')')}</div>`).join('')+'</div>'
}
function person(i){
 const s=data.staff[i]||{active:true}
 show(heading('Empleado')+`<form onsubmit="event.preventDefault();save({action:'staff',id:data.staff[${i}]?.id||'',name:this.full.value,active:this.state.value==='1'})">
 <label>Nombre completo<input name="full" maxlength="80" required value="${esc(s.name)}"></label>
 <label>Estado<select name="state">${options([[1,'Activo'],[0,'Inactivo']],+s.active)}</select></label>${submit('Guardar empleado')}</form>`)
}
