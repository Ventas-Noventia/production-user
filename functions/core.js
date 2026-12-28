const Core=(()=>{
 function check(ok,msg='Acceso denegado'){if(!ok)throw new Error(msg)}
 function str(x,n){check(typeof x==='string'&&x.trim()&&x.trim().length<=n,'Texto vacío o demasiado largo');return x.trim()}
 function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City'}).format(new Date())}
 function date(s){check(/^\d{4}-\d\d-\d\d$/.test(s)&&isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s),'Fecha inválida');return s}
 function totals(d){
  const gross=d.slots.reduce((a,b)=>a+(b||0),0),errors=d.errors.length
  return {gross,errors,net:gross-errors,color:errors>10?'red':d.closed?'green':'orange'}
 }
 function change(role,uid,p,old){
  const admin=['superadmin','admin'].includes(role)
  check(admin||role==='revision')
  check(date(p.date)<=today(),'Fecha futura')
  const d=structuredClone(old||{date:p.date,employee:p.employee,slots:[null,null,null,null],errors:[],closed:false,version:0})
  check(p.version===d.version,'Otra persona modificó esta jornada. Actualiza antes de continuar.')
  prepare(d)
  check(!d.closed,'Jornada finalizada. Solo lectura.')
  const i=p.index,j=p.item
  check(Number.isInteger(i)&&i>=0&&i<4)
  if(p.action==='capture'){
   check(admin)
   check(d.slots[i]===null,'Este horario ya fue registrado.')
   check(Number.isInteger(p.count)&&p.count>=0&&p.count<=99999,'Cantidad inválida')
   d.slots[i]=p.count
   d.states[i]='P'.repeat(p.count)
  }else{
   check(p.action==='status'&&Number.isInteger(j)&&j>=0&&j<d.slots[i])
   const s=d.states[i],e=d.errors.find(a=>a.slot===i&&a.item===j)
   if(e){
    check(p.sku===undefined&&p.note===undefined,'El registro es de solo lectura.')
    check(s[j]==='E'&&p.state==='C','El producto ya está cerrado.')
    e.status='Corregido'
   }else if(p.state==='E'){
    check(s[j]==='P','El producto ya está cerrado.')
    check(d.errors.length<500,'Límite diario de errores alcanzado')
    const sku=str(p.sku,80).toUpperCase()
    check(!d.errors.some(a=>a.slot===i&&a.sku===sku),'SKU ya registrado en este horario')
    d.errors.push({sku,note:str(p.note,300),author:uid,slot:i,item:j,status:'Con error'})
   }else check(p.state==='B'&&s[j]==='P'&&p.sku===undefined&&p.note===undefined)
   d.states[i]=s.slice(0,j)+p.state+s.slice(j+1)
  }
  d.closed=!d.slots.includes(null)&&d.states.every(s=>!/[PE]/.test(s))
  d.version++;d.by=uid;d.updated=Date.now()
  return d
 }
 function prepare(d){
  if(d.states)return d
  d.states=d.slots.map(n=>(d.closed?'B':'P').repeat(n||0))
  const pos=[0,0,0,0]
  for(const e of d.errors){
   const i=e.slot,j=pos[i]++,s=d.states[i]
   e.item=j
   const done=e.status==='Corregido'||(d.closed&&e.status==='Confirmado')
   e.status=done?e.status:'Con error'
   d.states[i]=s.slice(0,j)+(done?'C':'E')+s.slice(j+1)
  }
  return d
 }
 return {today,date,totals,change,prepare,check,str}
})()
if(typeof module!=='undefined')module.exports=Core
