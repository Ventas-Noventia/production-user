const labels={P:'Pendiente',B:'Está bien',E:'Con error',C:'Corregido'}
let view
function review(i,k,f='',offset=0){
 const d=record(i)
 if(k===undefined){
  k=d.states.findIndex(s=>s.includes('P'))
  if(k<0)k=d.states.findIndex(s=>s.includes('E'))
  if(k<0)k=Math.max(0,d.slots.findIndex(n=>n>0))
 }
 const s=d.states[k],rows=[]
 for(let j=0;j<s.length;j++)if(!f||s[j]===f)rows.push(j)
 if(offset>=rows.length)offset=Math.max(0,offset-20)
 view={i,k,f,offset}
 const pending=s.split('P').length-1
 show(heading(data.staff[i].name)+`<p>${day} · ${d.errors.length} errores · ${Core.totals(d).net} netos</p>
 <div class="slots periods">${times.map((t,h)=>`<button ${d.slots[h]===null?'disabled':''} class="${h===k?'primary':''}" onclick="review(${i},${h})">${t} h<br>${d.slots[h]??'—'}</button>`).join('')}</div>
 <div class="line"><b>${s.length-pending} de ${s.length} revisados</b><select aria-label="Filtrar productos" onchange="review(${i},${k},this.value)">${options([['','Todos'],...Object.entries(labels)],f)}</select></div>
 <progress max="${s.length||1}" value="${s.length-pending}"></progress>
 <p>${d.closed?'Jornada finalizada · Solo lectura':d.slots.includes(null)?'Faltan horarios por capturar.':'La jornada se cierra al resolver todos los productos.'}</p>
 ${rows.slice(offset,offset+20).map(j=>{
 const st=s[j],e=d.errors.find(a=>a.item===j&&a.slot===k)
 return `<section class="entry ${st==='P'?'orange':st==='E'?'red':'green'}"><div class="line"><b>Producto ${j+1}</b><span class="tag">${esc(e?.status||labels[st])}</span></div>
 ${e?`<p><b>SKU ${esc(e.sku)}</b> · ${esc(e.note)}</p>`:''}
 ${page===1&&!d.closed&&['P','E'].includes(st)?`<div class="actions">${st==='P'?button('Está bien',`mark(${j},'B')`,'primary'):''}${!e?button('Está mal','problem('+j+')','danger'):button('Marcar corregido',`mark(${j},'C')`)}</div>`:''}</section>`
 }).join('')||'<p>Sin productos para esta selección.</p>'}
 <div class="line">${offset?button('Anterior',`review(${i},${k},'${f}',${offset-20})`):''}${offset+20<rows.length?button('Siguiente',`review(${i},${k},'${f}',${offset+20})`):''}</div>`)
}
function back(){const {i,k,f,offset}=view;review(i,k,f,offset)}
function problem(j){
 const {i,k}=view
 show(heading('Producto '+(j+1))+`<p>${esc(data.staff[i].name)} · ${times[k]} h</p>
 <form onsubmit="event.preventDefault();mark(${j},'E',Object.fromEntries(new FormData(this)))">
 <label>SKU<input name="sku" required maxlength="80"></label>
 <label>¿Qué está mal?<textarea name="note" required maxlength="300" placeholder="Describe el error encontrado"></textarea></label>
 <p>El SKU y las observaciones quedarán bloqueados. Después solo podrás marcarlo como corregido.</p>
 ${submit('Guardar error')}${button('Cancelar','back()','wide')}</form>`)
}
async function mark(item,state,extra={}){
 if(busy||page!==1)return
 const {i,k}=view,d=record(i),y=modal.scrollTop
 if(d.closed||!['P','E'].includes(d.states[k][item]))return
 if(state!=='E'&&!confirm('¿Cerrar el producto '+(item+1)+'? No podrá reabrirse.'))return
 busy=true
 modal.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{
  const result=await api({action:'status',date:day,employee:d.employee,version:d.version,index:k,item,state,...extra})
  Object.assign(d,result.day)
  render()
  if(modal.open){
   back()
   if(!extra.sku)modal.scrollTop=y
  }
 }catch(e){
  modal.querySelectorAll('button').forEach(b=>b.disabled=false)
  notice(e.message)
 }finally{busy=false}
}
