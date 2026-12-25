const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let en=location.search.includes('lang=en'),demo=true,filter=0
const t=(id,eng)=>en?eng:id, money=x=>'Rp'+x.toLocaleString('id-ID')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const now=new Date(),current=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')
let month=current
const key='kos-os:rooms:v1'
function blank(name=''){return {name,tenant:'',rent:0,start:0,end:0,rate:1500,payments:[],issues:[]}}
const sample={[current]:['Ayu','Dina','','Rafi','Ali',''].map((tenant,i)=>({...blank('A0'+(i+1)),tenant,rent:tenant?900000:0,start:100,end:tenant?155:100,payments:[0,4].includes(i)?[982500]:i===1?[350000]:[],issues:i===3?[{text:'AC',done:false}]:[]}))}
let db=sample,raw=null
const err=()=>t('Periksa nama kamar, angka meter dan jumlah pembayaran. Nama kamar harus unik.','Check room names, meter readings and payments. Room names must be unique.')
function save(next){
 validate(next)
 if(!demo){
  const text=JSON.stringify(next)
  if(localStorage.getItem(key)!==raw||new Blob([text]).size>4000000)throw Error()
  localStorage.setItem(key,text);raw=text
 }
 db=next;dialog.close();render()
}
function failure(){return t('Gagal menyimpan. Periksa ruang browser atau muat ulang jika tab lain mengubah data.','Could not save. Check browser storage or reload if another tab edited the data.')}
function render(){
 document.documentElement.lang=en?'en':'id'
 $('lang').textContent=t('English','Indonesia')
 $('error').textContent=''
 const rooms=db[month]||[],occupied=rooms.filter(r=>r.tenant).length
 const sum=k=>rooms.reduce((s,r)=>s+bill(r)[k],0)
 const labels=t(['Semua','Kosong','Belum lunas','Keluhan terbuka'],['All rooms','Vacant','Outstanding','Open issues'])
 const btn=(id,label,primary=false)=>'<button id="'+id+'" class="'+(primary?'primary':'')+'">'+label+'</button>'
 const title=t('Ringkasan kos','Room overview')
 let html='<div class="row"><h1>'+title+'</h1><input aria-label="'+t('Bulan','Month')+'" id="month" type="month" value="'+month+'"></div><div class="banner row"><span>'+(demo?t('Demo fiktif · Perubahan tidak disimpan','Fictional demo · Changes are temporary'):t('Data lokal · Tersimpan hanya di browser ini','Local data · Saved only in this browser'))+'</span>'+btn('switch',demo?t('Buka kos saya','Open my rooms'):t('Lihat demo','Show demo'))+'</div>'
 html+='<div class="stats">'+[[t('Terisi','Occupied'),occupied+' / '+rooms.length],[t('Biaya listrik','Electricity'),money(sum('power'))],[t('Dibayar','Collected'),money(sum('paid'))],[t('Sisa tagihan','Outstanding'),money(sum('due'))]].map(([a,b],i)=>'<article><small>'+a+'</small><strong>'+b+'</strong>'+(i?'':'<progress value="'+occupied+'" max="'+(rooms.length||1)+'"></progress>')+'</article>').join('')+'</div>'
 html+='<div class="row tools"><select id="filter" aria-label="Filter">'+labels.map((l,i)=>'<option '+(i===filter?'selected':'')+'>'+l+'</option>').join('')+'</select><nav>'+btn('roll',t('Salin ke bulan depan','Copy to next month'))+btn('add',t('+ Kamar','+ Room'),true)+'</nav></div><div class="rooms">'
 let shown=0
 rooms.forEach((r,i)=>{
  const b=bill(r),open=r.issues.filter(x=>!x.done).length
  if(![true,!r.tenant,b.due>0,open][filter])return
  shown++
  html+='<article><div class="row"><strong>'+esc(r.name)+'</strong><mark class="'+(!r.tenant?'empty':b.due?'due':'')+'">'+(!r.tenant?labels[1]:b.due?labels[2]:t('Lunas','Paid'))+'</mark></div><div>'+esc(r.tenant||'—')+'</div><div class="row">'+t('Sewa','Rent')+'<span>'+money(r.rent)+'</span></div><div class="row">'+(r.end-r.start)+' kWh × '+money(r.rate)+'<span>'+money(b.power)+'</span></div><div class="row">'+t('Sisa','Due')+'<b>'+money(b.due)+'</b></div><nav class="actions">'+btn('edit'+i,t('Edit','Edit'))+btn('issue'+i,t('Keluhan','Issues')+' ('+open+')')+btn('pay'+i,t('Bayar','Payments'),true)+'</nav></article>'
 })
 $('view').innerHTML=html+'</div>'+(shown?'':'<p>'+t('Tidak ada kamar untuk periode dan filter ini.','No rooms for this month and filter.')+'</p>')
 document.querySelector('footer').innerHTML='<span>'+t('Gunakan alias. Data dan cadangan tidak terenkripsi. Tarif listrik diisi manual.','Use aliases. Data and backups are unencrypted. Enter your own electricity rate.')+'</span><nav>'+btn('backup',t('Unduh cadangan','Backup'))+(!demo?btn('restore',t('Pulihkan','Restore'))+'<input hidden id="file" type="file" accept=".json">':'')+'</nav>'
 $('month').onchange=e=>{if(/^[1-9]\d{3}-(0[1-9]|1[012])$/.test(e.target.value))month=e.target.value;filter=0;render()}
 $('switch').onclick=()=>{
  try{
   if(demo){raw=localStorage.getItem(key);const data=JSON.parse(raw??'{}');validate(data);db=data}
   else db=sample
   demo=!demo;month=current;filter=0;render()
  }catch{$('error').textContent=failure()}
 }
 $('filter').onchange=e=>{filter=e.target.selectedIndex;render()}
 $('add').onclick=()=>edit(rooms.length,blank(),'edit')
 rooms.forEach((r,i)=>{for(const mode of ['edit','pay','issue'])if($(mode+i))$(mode+i).onclick=()=>edit(i,r,mode)})
 $('roll').disabled=!rooms.length
 $('roll').onclick=()=>{
  const date=new Date(month+'-01T00:00:00Z');date.setUTCMonth(date.getUTCMonth()+1)
  const next=date.toISOString().slice(0,7)
  if(db[next]){$('error').textContent=t('Bulan tujuan sudah berisi data.','Destination already exists.');return}
  if(!confirm(t('Salin ke ','Copy to ')+next+'? '+t('Pembayaran dan tunggakan tetap di bulan asal.','Payments and arrears stay in the original month.')))return
  const copy=rooms.map(r=>({...r,start:r.end,payments:[],issues:r.issues.filter(x=>!x.done)}))
  try{save({...db,[next]:copy});month=next;filter=0;render()}catch{$('error').textContent=failure()}
 }
 $('backup').onclick=()=>{
  const a=document.createElement('a')
  a.download='kos-os-'+(demo?'demo-':'')+month+'.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,demo,data:db})],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 if(!demo){
  $('restore').onclick=()=>$('file').click()
  $('file').onchange=async e=>{
   const f=e.target.files[0];if(!f)return
   const state=db
   try{
    check(f.size<=4100000)
    const data=JSON.parse(await f.text())
    if(demo||state!==db)return
    check(data.version===1&&data.demo===false);validate(data.data)
    if(!confirm(t('Ganti semua bulan dengan cadangan? Unduh data lama dahulu.','Replace all months with this backup? Download current data first.')))return
    save(data.data);month=Object.keys(db).sort().pop()||current;filter=0;render()
   }catch{$('error').textContent=t('Gagal memulihkan. Gunakan cadangan asli, bukan demo.','Restore failed. Use a valid non-demo backup.')}
  }
 }
}
function edit(i,r,mode){
 const f=$('editor'),b=bill(r)
 let data=structuredClone(r)
 const field=(key,label,value,max)=>'<label>'+label+'<input id="'+key+'" value="'+esc(value)+'" '+(max?'maxlength="'+max+'"':'type="number" required min="0" step="1"')+'></label>'
 function show(){
 let body='<h2>'+esc(r.name||t('Tambah kamar','Add room'))+' · '+month+'</h2>'
 if(mode==='edit'){
 body+=field('name',t('Kamar','Room'),r.name,32)+field('tenant',t('Alias penghuni · kosongkan jika kosong','Tenant alias · blank if vacant'),r.tenant,48)+field('rent',t('Sewa (Rp)','Rent (Rp)'),r.rent)+'<div class="pair">'+field('start',t('Awal kWh','Start kWh'),r.start)+field('end',t('Akhir kWh','End kWh'),r.end)+'</div>'+field('rate',t('Tarif Rp/kWh','Rate Rp/kWh'),r.rate)+'<p>'+t('Kamar kosong harus bersaldo nol. Gunakan angka bulat.','Vacant rooms require zero charges. Use whole numbers.')+'</p>'
 }else if(mode==='pay'){
 body+='<p>'+money(b.total)+' − '+money(b.paid)+' = '+money(b.due)+'</p><ol>'+r.payments.map(x=>'<li>'+money(x)+'</li>').join('')+'</ol>'+field('amount',t('Catat pembayaran (Rp)','Record payment (Rp)'),b.due)
 }else{
 body+='<ul>'+data.issues.map((x,j)=>'<li>'+esc(x.text)+' <button type="button" data-i="'+j+'">'+(x.done?t('Buka lagi','Reopen'):t('Tandai selesai','Resolve'))+'</button></li>').join('')+'</ul>'+field('note',t('Keluhan baru','New issue'),'',180)
 }
 f.innerHTML=body+'<p id="warn" role="alert"></p><nav><button type="button" id="cancel">'+t('Batal','Cancel')+'</button><button id="save" class="primary" '+(mode==='pay'&&!b.due?'disabled':'')+'>'+t('Simpan','Save')+'</button></nav>'
 $('cancel').onclick=()=>dialog.close()
 f.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>{const x=data.issues[+el.dataset.i];x.done=!x.done;el.textContent=x.done?t('Buka lagi','Reopen'):t('Tandai selesai','Resolve')})
 }
 show();dialog.showModal()
 f.onsubmit=e=>{
  e.preventDefault()
  const x=structuredClone(data)
  if(mode==='edit'){
   x.name=$('name').value.trim();x.tenant=$('tenant').value.trim()
   for(const k of ['rent','rate','start','end'])x[k]=Number($(k).value)
   if(r.payments.length&&x.tenant!==r.tenant){$('warn').textContent=t('Penghuni memiliki pembayaran bulan ini.','Tenant has payments this month.');return}
  }else if(mode==='pay')x.payments.push(Number($('amount').value))
  else if($('note').value.trim())x.issues.push({text:$('note').value.trim(),done:false})
  const next={...db,[month]:[...(db[month]||[])]};next[month][i]=x
  try{validate(next)}catch{$('warn').textContent=err();return}
  try{filter=0;save(next)}catch{$('warn').textContent=failure()}
 }
}
$('lang').onclick=()=>{en=!en;render()}
render()
