const test=require('node:test'),assert=require('node:assert/strict'),{today,change,totals}=require('../public/core')
const base={date:today(),employee:'a'}
function run(d,p,role='revision'){return change(role,role,{...base,version:d?.version||0,...p},d)}
const capture={action:'capture',count:2,index:0}
const full=[2,0,0,0].reduce((d,count,index)=>run(d,{...capture,index,count},'admin'),null)
const good={action:'status',item:0,index:0,state:'B'}
const bad={...good,item:1,state:'E',sku:'SKU1',note:'Color equivocado'}
const fixed={...good,item:1,state:'C'}
test('Cantidad y permisos',()=>{
 assert.throws(()=>run(null,capture))
 assert.throws(()=>run(full,capture,'admin'))
 assert.throws(()=>run(full,capture,'superadmin'))
 assert.throws(()=>run(full,{...good,version:0}))
 assert.throws(()=>run(full,{...good,item:2}))
 assert.throws(()=>run(full,{...bad,note:''}))
})
test('Bloqueo y cierre',()=>{
 const d=run(run(full,good),bad)
 assert.equal(d.closed,false)
 for(const r of ['superadmin','admin','revision']){
  for(const p of [{...fixed,sku:'OTRO'},{...fixed,note:'Otro'},{action:'remove',index:0},{action:'error',index:0},{...good,item:1}])assert.throws(()=>run(d,p,r))
 }
 const done=run(d,fixed)
 assert.equal(done.closed,true)
 assert.equal(done.errors[0].note,bad.note)
 assert.deepEqual(totals(done),{gross:2,errors:1,net:1,color:'green'})
 assert.throws(()=>run(done,{...fixed,state:'E'}))
 assert.equal(run(run(full,good),{...good,item:1}).closed,true)
})
test('Más de diez errores',()=>{
 let d=run(null,{...capture,count:11},'admin')
 for(let j=0;j<11;j++){
  d=run(d,{...bad,item:j,sku:'s'+j})
  d=run(d,{...fixed,item:j})
  assert.equal(totals(d).color,j===10?'red':'orange')
 }
 for(let i=1;i<4;i++)d=run(d,{...capture,index:i,count:0},'admin')
 assert.equal(d.closed,true)
 assert.equal(totals(d).color,'red')
})
test('No se reabre ningún producto aunque queden pendientes',()=>{
 const day=run(null,{...capture,count:3},'admin')
 const active=run(run(run(day,good),bad),fixed)
 assert.equal(active.states[0],'BCP')
 for(const role of ['revision','admin','superadmin']){
  assert.throws(()=>run(active,{...bad,item:0,sku:'OTRO'},role))
  assert.throws(()=>run(active,{...fixed,state:'E'},role))
  assert.throws(()=>run(active,capture,role))
  const reviewed=run(active,{...good,item:2},role)
  assert.equal(reviewed.states[0],'BCB')
  assert.equal(reviewed.closed,false)
 }
})
