function reports(start,end){
 const summary=[['Empleado','Días con registro','Finalizados','Registrados','Errores','Netos','Sin errores']],detail=[['Fecha','Empleado',...times,'Registrados','Errores','Netos','Sin errores','Revisión','Más de 10 errores']],issues=[['Fecha','Empleado','Horario','Producto','SKU','Observaciones','Estatus']]
 data.staff.forEach(s=>{
  const days=data.days.filter(d=>d.employee===s.id).sort((a,b)=>a.date.localeCompare(b.date))
  if(!days.length&&!s.active)return
  summary.push([s.name,days.length,days.filter(d=>d.closed).length,...sum(days)])
  for(const d of days){
   detail.push([d.date,s.name,...d.slots,...sum([d]),d.closed?'Finalizada':'Pendiente',d.errors.length>10?'Sí':'No'])
   for(const e of d.errors)issues.push([d.date,s.name,times[e.slot],e.item+1,e.sku,e.note,e.status])
  }
 })
 report=[summary,detail,issues]
 $('content').innerHTML=`<div class="box"><div class="line"><h3>${start} al ${end}</h3>${button('Imprimir / PDF','window.print()')}</div><p>Incluye revisiones pendientes. Los espacios vacíos indican horarios sin captura.</p>`+report.map((r,i)=>`<div class="line"><b>${['Por empleado','Detalle diario','Errores por SKU'][i]}</b>${button('Descargar CSV','csv('+i+')')}</div>${table(r)}`).join('')+'</div>'
}
function csv(i){
 const rows=report[i].map(r=>r.map(v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',rows],{type:'text/csv;charset=utf-8'}))
 a.download=['Resumen','Jornadas','Errores'][i]+'-'+range().start+'-'+range().end+'.csv'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
