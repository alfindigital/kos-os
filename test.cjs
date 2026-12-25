const assert=require('node:assert/strict')
const {bill,validate}=require('./core.js')
const r={name:'A1',tenant:'R',rent:900000,start:110,end:165,rate:1500,payments:[250000,100000],issues:[]}
assert.deepEqual(bill(r),{power:82500,total:982500,paid:350000,due:632500})
for(const patch of [{end:1},{rate:-1},{payments:[9999999]},{start:NaN},{payments:[-1]},{rent:1.1}])assert.throws(()=>bill({...r,...patch}))
assert.throws(()=>validate({'2027-03':[r,r]}))
assert.throws(()=>validate({'2027-13':[r]}))
validate({'2027-03':[r]})
console.log('OK')
