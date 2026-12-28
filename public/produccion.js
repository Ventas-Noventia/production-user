function capture(i,k){
 const d=record(i)
 if(k===undefined)k=d.slots.indexOf(null)
 if(d.slots[k]!==null)return
 show(heading(data.staff[i].name)+`<p>${day} · Producción por horario</p>${slots(d)}
 <form onsubmit="event.preventDefault();if(confirm('¿Guardar '+this.qty.value+' productos? La cantidad quedará bloqueada.'))update(${i},'capture',{index:${k},count:+this.qty.value})">
 <label>Horario<select onchange="capture(${i},+this.value)">${options(times.map((t,j)=>[j,t+' h']).filter(([j])=>d.slots[j]===null),k)}</select></label>
 <label>Productos registrados<input name="qty" type="number" required min="0" max="99999"></label>
 <p>Usa 0 si no hubo producción. Una vez guardada, la cantidad no se puede editar.</p>${submit('Guardar y enviar a revisión')}</form>`)
}
