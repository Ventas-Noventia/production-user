window.isDemo=true;
function switchRole(r){localStorage.setItem('nov-role',r);location.reload()}
function simulate(){
 const role=localStorage.getItem('nov-role')||'superadmin',uid=role
 const staff=['Ana Reyes','Bruno Díaz','Carla López','Daniel Ruiz','Eva García','Luis Mora'].map((name,i)=>({name,id:'s'+i,active:true}))
 const days=staff.slice(0,5).map((s,i)=>({date:day,employee:s.id,slots:[[28,32,23,26],[22,18,21,null],[34,22,24,30],[30,24,25,22],[18,null,null,null]][i],version:1,closed:i%2===0&&i!==4,errors:Array.from({length:[2,1,11,0,0][i]},(_,j)=>({sku:'NV-'+(100+i*20+j),note:'Revisar descripción',slot:0,status:i===1?'Pendiente':'Corregido',author:'revision'}))}))
 const db=JSON.parse(localStorage.getItem('nov-demo-v5')||'null')||{days,staff,users:Object.keys(roles).map(r=>({id:r,email:r+'@example.org',role:r,name:roles[r]}))}
 api=async p=>{
  if(p.action==='load')return structuredClone({...db,role,uid,name:db.users.find(u=>u.id===uid)?.name,days:db.days.filter(d=>d.date>=p.start&&d.date<=p.end)})
  if(p.action==='staff'){
   if(!p.name.trim())throw Error('Escribe un nombre')
   const s={id:p.id||crypto.randomUUID(),name:p.name,active:p.active}
   db.staff=p.id?db.staff.map(x=>x.id===p.id?s:x):db.staff.concat(s)
  }else if(p.action==='access')db.users=db.users.filter(u=>u.id!==p.uid).concat({name:p.name,role:p.role,id:p.uid,email:p.email})
  else if(p.action==='rename')db.users.find(u=>u.id===uid).name=p.name
  else if(p.action==='revoke')db.users.find(u=>u.id===p.uid).role='inactivo'
  else{
   const old=db.days.find(d=>d.date===p.date&&d.employee===p.employee)
   const d=Core.change(role,uid,p,old)
   db.days=db.days.filter(x=>x!==old).concat(d)
  }
  localStorage.setItem('nov-demo-v5',JSON.stringify(db))
  if(p.action==='status')return {day:structuredClone(db.days.at(-1))}
 }
 localStorage.setItem('nov-demo-v5',JSON.stringify(db))
 load()
}
