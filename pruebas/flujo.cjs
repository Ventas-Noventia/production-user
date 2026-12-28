const {initializeTestEnvironment}=require('@firebase/rules-unit-testing')
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
async function main(){
 const env=await initializeTestEnvironment({projectId:'demo-noventia',firestore:{host:'127.0.0.1',port:8193,rules:fs.readFileSync(__dirname+'/../firestore.rules','utf8')}})
 try{
 const FB=require('firebase/firestore'),Core=require('../public/core.js')
 await env.withSecurityRulesDisabled(async ctx=>{await FB.setDoc(FB.doc(ctx.firestore(),'accesos/owner'),{role:'superadmin',email:'test@example.org'})})
 const ctx=Object.assign(globalThis,{FB,Core,page:4,data:null})
 vm.runInThisContext(fs.readFileSync(__dirname+'/../public/firestore.js','utf8'))
 const login=uid=>ctx.sparkApi(env.authenticatedContext(uid).firestore(),{currentUser:{uid}})
 const owner=login('owner'),admin=login('admin2'),review=login('rev2'),date=Core.today()
 async function load(api,page,start=date,end=date){ctx.page=page;ctx.data=await api({action:'load',start,end});return ctx.data}
 await load(owner,4)
 for(const [uid,role] of [['admin2','admin'],['rev2','revision']])await owner({action:'access',role,uid,email:uid+'@example.org'})
 await load(admin,3)
 await admin({action:'staff',name:'Test',active:true})
 const employee=(await load(admin,0)).staff.find(x=>x.name==='Test').id
 for(let i=0;i<4;i++){
  await admin({action:'capture',employee,date,index:i,count:i===0?2:0,version:i})
  await load(admin,0)
 }
 const day=(await load(review,1)).days.find(d=>d.employee===employee)
 for(const [item,state,extra] of [[0,'B',{}],[1,'E',{sku:'sku001',note:'Error de talla'}],[1,'C',{}]]){
  const res=await review({action:'status',index:0,item,state,...extra,employee,date,version:day.version})
  Object.assign(day,res.day)
 }
 assert.equal(day.closed,true)
 const end=new Date(date);end.setUTCMonth(end.getUTCMonth()+1,0)
 const d=(await load(admin,2,date.slice(0,8)+'01',end.toISOString().slice(0,10))).days.find(d=>d.employee===employee)
 assert.equal(d.closed,true);assert.equal(Core.totals(d).net,1);assert.equal(d.errors[0].status,'Corregido')
 console.log('Flujo Spark OK')
 }finally{await env.cleanup()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
