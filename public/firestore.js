// Un documento por horario. Las tarjetas se calculan desde los registros guardados.
function sparkApi(db,session){
 const {doc,collection,getDocFromServer,getDocsFromServer,runTransaction,setDoc,serverTimestamp}=FB
 const list=async path=>(await getDocsFromServer(collection(db,path))).docs.map(s=>({...s.data(),id:s.id}))
 async function readDays(start,end){
  const dates=[],out=[]
  for(let ms=Date.parse(start);ms<=Date.parse(end);ms+=86400000) dates.push(new Date(ms).toISOString().slice(0,10))
  if(!dates.length||dates.length>31)throw Error('Intervalo de fechas inválido')
  for(let l=0;l<dates.length;l+=6){
   const group=await Promise.all(dates.slice(l,l+6).map(async date=>{
    const days=new Map()
    for(const t of await list('dias/'+date+'/turnos')){
     if(!days.has(t.employee))days.set(t.employee,{employee:t.employee,date,slots:[null,null,null,null],states:['','','',''],errors:[],version:0,revs:[0,0,0,0]})
     const d=days.get(t.employee),i=t.slot,states=Array(t.count).fill('P')
     d.slots[i]=t.count;d.revs[i]=t.rev;d.version+=t.rev
     for(const [j,x] of Object.entries(t.items)){
      states[+j]=x.state
      if(x.state!=='B')d.errors.push({slot:i,item:+j,sku:x.sku,note:x.note,status:x.state==='C'?'Corregido':'Con error',author:x.by})
     }
     d.states[i]=states.join('')
     d.closed=!d.slots.includes(null)&&d.states.every(s=>!/[PE]/.test(s))
    }
    return [...days.values()]
   }))
   out.push(...group.flat())
  }
  return out
 }
 async function execute(p){
  const user=session.currentUser
  if(!user)throw Error('Vuelve a iniciar sesión.')
  const uid=user.uid
  if(p.action==='load'){
   const profile=await getDocFromServer(doc(db,'accesos',uid))
   const role=profile.data()?.role
   if(!['admin','superadmin','revision'].includes(role))throw Error('Perfil sin acceso. Revisa el campo role en accesos/'+uid+'.')
   const base={uid,role,name:profile.data().name||"",email:user.email,staff:[],users:[],days:[]}
   if(page<0||(role==='revision'&&page!==1)||(page===4&&role!=='superadmin'))return base
   if(page===4)base.users=await list('accesos')
   else {
    base.staff=await list('empleados')
    if(page<3)base.days=await readDays(p.start,p.end)
   }
   return base
  }
  if(uid!==data.uid)throw Error('Sesión cambiada. Actualiza la página.')
  if(p.action==='rename'){
   return setDoc(doc(db,'accesos',uid),{name:Core.str(p.name,80)},{merge:true})
  }
  if(p.action==='access'||p.action==='revoke'){
   if(data.role!=='superadmin'||p.uid===uid)throw Error('No puedes cambiar tu propio acceso.')
   if(!/^[A-Za-z0-9_-]{1,128}$/.test(p.uid))throw Error('Revisa el UID de Authentication.')
   const ref=doc(db,'accesos',p.uid)
   return runTransaction(db,async tx=>{
    const snap=await tx.get(ref),old=snap.data()
    if(!p.previous&&snap.exists())throw Error('El UID ya existe. Actualiza y edita el perfil.')
    if(p.previous&&(!old||['email','name','role'].some(k=>old[k]!==p.previous[k])))throw Error('El perfil cambió. Actualiza antes de continuar.')
    if(p.action==='revoke'){
     if(!old)throw Error('Perfil inexistente.')
     tx.update(ref,{role:'inactivo'})
    }else{
     const fields={role:p.role,email:p.email.trim()}
     if(p.name!==undefined)fields.name=Core.str(p.name,80)
     tx.set(ref,fields)
    }
   })
  }
  if(p.action==='staff'){
   const ref=p.id?doc(db,'empleados',p.id):doc(collection(db,'empleados'))
   return setDoc(ref,{name:Core.str(p.name,80),active:p.active})
  }
  const old=data.days.find(d=>d.employee===p.employee&&d.date===p.date)
  const next=Core.change(data.role,uid,p,old)
  const i=p.index,j=p.item,ref=doc(db,'dias',p.date,'turnos',p.employee+'_'+i)
  await runTransaction(db,async tx=>{
   const snap=await tx.get(ref)
   if(p.action==='capture'){
    if(snap.exists())throw Error('El horario ya se registró. Actualiza la página.')
    tx.set(ref,{employee:p.employee,slot:i,count:p.count,by:uid,at:serverTimestamp(),rev:1,items:{},skus:[]})
   }else{
    const t=snap.data()
    if(!t||t.rev!==old.revs[i])throw Error('Otra persona revisó este horario. Cierra el detalle y pulsa Actualizar.')
    const fields={last:j,rev:t.rev+1},key='items.'+j
    if(p.state==='C'){
     fields[key+'.state']='C'
     fields[key+'.correctedBy']=uid
     fields[key+'.correctedAt']=serverTimestamp()
    }else{
     const x={by:uid,state:p.state,at:serverTimestamp()}
     if(p.state==='E'){
      const e=next.errors.at(-1)
      x.sku=e.sku;x.note=e.note;fields.skus=t.skus.concat(e.sku)
     }
     fields[key]=x
    }
    tx.update(ref,fields)
   }
  })
  if(p.action==='status'){next.revs[i]++;return {day:next}}
 }
 return async p=>{
  try{return await execute(p)}catch(e){
   if(e.code==='permission-denied')throw Error('Firestore denegó el acceso. Verifica las reglas Spark publicadas y tu perfil en accesos/'+session.currentUser?.uid+' de produccion-noventia.')
   if(e.code==='unavailable')throw Error('Firestore no está disponible. Revisa internet y la base (default).')
   if(e.code==='resource-exhausted')throw Error('Firestore alcanzó una cuota. Revisa Uso en Firebase.')
   throw e
  }
 }
}
