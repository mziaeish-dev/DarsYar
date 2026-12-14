const $ = id => document.getElementById(id);
const fa = n => Number(n).toLocaleString('fa-IR');
const KEY = 'darsyar_prize_manager_v1';
let data = JSON.parse(localStorage.getItem(KEY) || 'null') || {
  balance: 0,
  prizes: [
    {id: crypto.randomUUID(), name:'دفتر نقاشی', cost:100, stock:5, description:'یک دفتر برای ایده‌های رنگارنگ', image:''},
    {id: crypto.randomUUID(), name:'کلاس روباتیک', cost:1200, stock:2, description:'جایزه آموزشی؛ با تأیید والدین', image:''}
  ],
  requests:[]
};
let chosenImage = '';
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function escapeHTML(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function imageHTML(src,alt){return src?`<img src="${src}" alt="${escapeHTML(alt)}">`:`<div class="placeholder">🎁</div>`}
function render(){
  $('balance').textContent=fa(data.balance);
  $('storeGrid').innerHTML=data.prizes.filter(p=>p.stock>0).map(p=>`
    <article class="prize">${imageHTML(p.image,p.name)}<div class="prize-body">
      <h3>${escapeHTML(p.name)}</h3><div class="desc">${escapeHTML(p.description||'')}</div>
      <div class="cost">⭐ ${fa(p.cost)} امتیاز</div><div class="stock">موجودی: ${fa(p.stock)}</div>
      <button class="primary" onclick="requestPrize('${p.id}')" ${data.balance<p.cost?'disabled title="امتیاز کافی نیست"':''}>درخواست جایزه</button>
    </div></article>`).join('');
  $('emptyStore').textContent=data.prizes.some(p=>p.stock>0)?'':'هنوز جایزه‌ای برای نمایش وجود ندارد.';
  $('adminList').innerHTML=data.prizes.map(p=>`<div class="admin-row">
    ${p.image?`<img src="${p.image}" alt="">`:'<div class="placeholder">🎁</div>'}
    <div class="grow"><strong>${escapeHTML(p.name)}</strong><p>${fa(p.cost)} امتیاز · موجودی ${fa(p.stock)}</p></div>
    <div class="actions"><button class="secondary" onclick="editPrize('${p.id}')">ویرایش</button><button class="danger" onclick="deletePrize('${p.id}')">حذف</button></div>
  </div>`).join('') || '<p class="empty">جایزه‌ای ثبت نشده است.</p>';
  $('requestList').innerHTML=data.requests.map(r=>`<div class="admin-row">
    <div class="grow"><strong>${escapeHTML(r.name)}</strong><p>${fa(r.cost)} امتیاز · وضعیت: ${r.status==='approved'?'تأییدشده':r.status==='rejected'?'ردشده':'در انتظار تأیید'}</p></div>
    ${r.status==='pending'?`<div class="actions"><button class="approve" onclick="approveRequest('${r.id}')">تأیید</button><button class="danger" onclick="rejectRequest('${r.id}')">رد درخواست</button></div>`:''}
  </div>`).join('') || '<p class="empty">هنوز درخواستی ثبت نشده است.</p>';
}
function requestPrize(id){
  const p=data.prizes.find(x=>x.id===id); if(!p||p.stock<1||data.balance<p.cost)return;
  if(!confirm(`درخواست «${p.name}» با ${fa(p.cost)} امتیاز ثبت شود؟ امتیاز پس از تأیید مدیر کسر می‌شود.`))return;
  data.requests.unshift({id:crypto.randomUUID(),prizeId:id,name:p.name,cost:p.cost,status:'pending'});
  save();alert('درخواست ثبت شد و منتظر تأیید مدیر است.');
}
function approveRequest(id){
  const r=data.requests.find(x=>x.id===id); if(!r||r.status!=='pending')return;
  const p=data.prizes.find(x=>x.id===r.prizeId);
  if(data.balance<r.cost){alert('امتیاز دانش‌آموز کافی نیست.');return}
  if(!p||p.stock<1){alert('موجودی این جایزه کافی نیست.');return}
  data.balance-=r.cost;p.stock--;r.status='approved';save();
}
function rejectRequest(id){const r=data.requests.find(x=>x.id===id);if(r){r.status='rejected';save()}}
function editPrize(id){
  const p=data.prizes.find(x=>x.id===id);if(!p)return;
  $('editId').value=p.id;$('name').value=p.name;$('cost').value=p.cost;$('stock').value=p.stock;$('description').value=p.description||'';
  chosenImage=p.image||'';showPreview();$('saveBtn').textContent='ذخیره تغییرات';$('cancelEdit').hidden=false;
  document.querySelector('[data-tab="admin"]').click();window.scrollTo({top:0,behavior:'smooth'});
}
function deletePrize(id){if(confirm('این جایزه حذف شود؟')){data.prizes=data.prizes.filter(p=>p.id!==id);save()}}
function resetForm(){
  $('prizeForm').reset();$('editId').value='';$('stock').value=1;chosenImage='';showPreview();
  $('saveBtn').textContent='➕ افزودن جایزه';$('cancelEdit').hidden=true;
}
function showPreview(){$('photoPreview').innerHTML=chosenImage?`<img src="${chosenImage}" alt="پیش‌نمایش جایزه">`:'پیش‌نمایش عکس'}
$('photo').addEventListener('change',e=>{
  const file=e.target.files[0];if(!file)return;
  if(!file.type.startsWith('image/')){alert('لطفاً فایل تصویری انتخاب کن.');return}
  const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{
    const canvas=document.createElement('canvas');const scale=Math.min(1,800/Math.max(img.width,img.height));
    canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    chosenImage=canvas.toDataURL('image/jpeg',.78);showPreview();
  };img.src=reader.result};reader.readAsDataURL(file);
});
$('prizeForm').addEventListener('submit',e=>{
  e.preventDefault();
  const id=$('editId').value, old=data.prizes.find(p=>p.id===id);
  const p={id:id||crypto.randomUUID(),name:$('name').value.trim(),cost:Number($('cost').value),stock:Number($('stock').value),description:$('description').value.trim(),image:chosenImage||(old?.image||'')};
  if(!p.name||p.cost<1||p.stock<0){alert('اطلاعات جایزه را بررسی کن.');return}
  if(old)data.prizes=data.prizes.map(x=>x.id===id?p:x);else data.prizes.unshift(p);
  resetForm();save();alert('جایزه ذخیره شد.');
});
$('cancelEdit').addEventListener('click',resetForm);
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.tab,.panel').forEach(x=>x.classList.remove('active'));
  btn.classList.add('active');$(btn.dataset.tab).classList.add('active');
}));
render();
