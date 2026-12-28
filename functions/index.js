const {onCall,HttpsError}=require('firebase-functions/v2/https')
const {initializeApp}=require('firebase-admin/app')
const {getFirestore}=require('firebase-admin/firestore')
const {getAuth}=require('firebase-admin/auth')
const {date,change,check,str}=require('./core')
initializeApp()
const db=getFirestore(),users=db.collection('accesos'),staff=db.collection('empleados'),days=db.collection('jornadas')
function id(x){check(typeof x==='string'&&/^[\w-]{1,128}$/.test(x),'Identificador inválido');return x}
exports.productividad=onCall({maxInstances:5},async req=>{
 if(!req.auth)throw new HttpsError('unauthenticated','Inicia sesión')
 const uid=req.auth.uid,p=req.data
 try{
  if(p.action==='access')check((await users.doc(uid).get()).data()?.role==='superadmin')
  const where=p.action==='access'?(await getAuth().getUserByEmail(str(p.email,254))).uid:null
  return await db.runTransaction(async tx=>{
   const role=(await tx.get(users.doc(uid))).data()?.role
   const root=role==='superadmin',admin=root||role==='admin'
   check(admin||role==='revision','Cuenta sin acceso. Revisa el perfil en accesos.')
   const list=async q=>(await tx.get(q)).docs.map(d=>({...d.data(),id:d.id}))
   if(p.action==='load'){
    check(date(p.start)<=date(p.end)&&Date.parse(p.end)-Date.parse(p.start)<=30*86400000)
    check(admin||p.start===p.end)
    return {role,uid,staff:await list(staff),days:await list(days.where('date','>=',p.start).where('date','<=',p.end)),users:root?await list(users):[]}
   }
   if(p.action==='access'){
    check(root&&where!==uid&&['superadmin','admin','revision','inactivo'].includes(p.role),'No puedes cambiar tu propio acceso')
    tx.set(users.doc(where),{email:p.email,role:p.role})
   }else if(p.action==='staff'){
    check(admin)
    const ref=p.id?staff.doc(id(p.id)):staff.doc()
    if(p.id)check((await tx.get(ref)).exists)
    tx.set(ref,{name:str(p.name,80),active:p.active===true})
   }else{
    const ref=days.doc(date(p.date)+'_'+id(p.employee)),old=(await tx.get(ref)).data()
    check(old||(await tx.get(staff.doc(p.employee))).data()?.active,'Empleado inactivo')
    const d=change(role,uid,p,old)
    tx.set(ref,d)
    tx.set(ref.collection('historial').doc(),{action:p.action,by:uid,updated:d.updated,version:d.version,index:p.index??null,item:p.item??null,previous:old?.states?.[p.index]?.[p.item]??null,state:p.state??null})
    if(p.action==="status")return {day:d}
   }
   return {ok:true}
  })
 }catch(e){
  if(e.code==='auth/user-not-found')throw new HttpsError('not-found','Primero crea la cuenta en Authentication')
  if(e.code){console.error(e.code);throw new HttpsError('internal','No se pudo completar la operación en Firebase')}
  throw new HttpsError('failed-precondition',e.message)
 }
})
