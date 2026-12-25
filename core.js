function check(ok){if(!ok)throw Error('Invalid record')}
function bill(r){
 const valid=x=>Number.isSafeInteger(x)&&x>=0&&x<=1e11
 check([r.start,r.end,r.rent,r.rate].every(valid)&&r.end>=r.start)
 const power=(r.end-r.start)*r.rate,total=power+r.rent
 check(valid(total)&&Array.isArray(r.payments)&&r.payments.every(x=>valid(x)&&x>0))
 const paid=r.payments.reduce((x,y)=>x+y,0)
 check(paid<=total)
 return {power,total,paid,due:total-paid}
}
function validate(db){
 const str=(x,n)=>typeof x==='string'&&x===x.trim()&&x.length<=n
 check(db&&Object.getPrototypeOf(db)===Object.prototype)
 for(const [m,rooms] of Object.entries(db)){
  check(/^[1-9]\d{3}-(0[1-9]|1[012])$/.test(m)&&Array.isArray(rooms)&&rooms.length<=500)
  const names=new Set()
  for(const r of rooms){
   check(str(r.name,32)&&r.name&&str(r.tenant,48)&&!names.has(r.name.toLowerCase()))
   names.add(r.name.toLowerCase())
   check(Array.isArray(r.issues)&&r.issues.every(i=>str(i.text,180)&&i.text&&typeof i.done==='boolean'))
   check(r.tenant||bill(r).total===0)
   bill(r)
  }
 }
}
if(typeof module!=='undefined')module.exports={bill,validate}
