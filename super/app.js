
const STORAGE_KEY = 'projecthub_data_v2';
const SETTINGS_KEY = 'projecthub_settings_v2';
const PROFILE_KEY = 'projecthub_profile_v2';
const AUTH_KEY = 'projecthub_super_admin';

const seed = {
  colleges: [
    {id:'CLG001',name:'LJ University',adminId:'ADM001',adminName:'Rachit Patel',adminEmail:'admin@lj.edu',plan:'Premium',start:'2026-01-01',expiry:'2026-12-31',status:'Active',created:'2026-01-01'},
    {id:'CLG002',name:'ABC Institute',adminId:'ADM002',adminName:'Neha Shah',adminEmail:'admin@abc.edu',plan:'Standard',start:'2026-02-15',expiry:'2026-11-15',status:'Active',created:'2026-02-15'},
    {id:'CLG003',name:'XYZ College',adminId:'ADM003',adminName:'Arjun Mehta',adminEmail:'admin@xyz.edu',plan:'Basic',start:'2025-10-01',expiry:'2026-10-01',status:'Inactive',created:'2025-10-01'},
    {id:'CLG004',name:'Northstar College',adminId:'ADM004',adminName:'Priya Shah',adminEmail:'admin@northstar.edu',plan:'Premium',start:'2026-03-01',expiry:'2027-03-01',status:'Active',created:'2026-03-01'}
  ],
  admins: [
    {id:'ADM001',name:'Rachit Patel',collegeId:'CLG001',email:'admin@lj.edu',status:'Active',lastLogin:'Today, 10:32 AM'},
    {id:'ADM002',name:'Neha Shah',collegeId:'CLG002',email:'admin@abc.edu',status:'Active',lastLogin:'Today, 09:10 AM'},
    {id:'ADM003',name:'Arjun Mehta',collegeId:'CLG003',email:'admin@xyz.edu',status:'Inactive',lastLogin:'28 Sep 2026'},
    {id:'ADM004',name:'Priya Shah',collegeId:'CLG004',email:'admin@northstar.edu',status:'Active',lastLogin:'Yesterday'}
  ]
};

const PLANS_KEY = 'projecthub_plan_config_v1';
const defaultPlans = {
  sectionTag: 'Transparent Subscriptions',
  sectionTitle: 'Institutional Subscription Plans',
  sectionDescription: 'Choose 1 Year, 5 Years or 10 Years. Exact prices can be configured later and must be verified by the payment backend.',
  plans: {
    Basic: {
      badge: '1 YEAR',
      name: 'Annual Academic',
      price: 'Configure',
      duration: '/ year',
      features: ['Complete College Tenant','Student & Faculty Accounts','Project Management','AI Features','GitHub Integration','Standard Support'],
      button: 'Select 1-Year Plan',
      link: 'join.html?plan=1',
      featured: false
    },
    Standard: {
      badge: 'MOST POPULAR',
      name: 'Campus Excellence',
      price: 'Configure',
      duration: '/ 5 years',
      features: ['Everything in 1-Year','Multi-Year Rate','Priority AI Processing','Custom Branding','Advanced Analytics','Priority Support'],
      button: 'Select 5-Year Plan',
      link: 'join.html?plan=5',
      featured: true
    },
    Premium: {
      badge: '10 YEARS',
      name: 'University Enterprise',
      price: 'Configure',
      duration: '/ 10 years',
      features: ['Everything in 5-Year','Long-Term Stability','API Integrations','Enterprise SLA','Dedicated Backups','Long-Term Support'],
      button: 'Select 10-Year Plan',
      link: 'join.html?plan=10',
      featured: false
    }
  }
};

function clonePlans(){return JSON.parse(JSON.stringify(defaultPlans));}
function loadPlans(){
  try{
    const raw=localStorage.getItem(PLANS_KEY);
    if(!raw){const d=clonePlans();localStorage.setItem(PLANS_KEY,JSON.stringify(d));return d;}
    const saved=JSON.parse(raw), d=clonePlans();
    d.sectionTag=saved.sectionTag||d.sectionTag;
    d.sectionTitle=saved.sectionTitle||d.sectionTitle;
    d.sectionDescription=saved.sectionDescription||d.sectionDescription;
    Object.keys(d.plans).forEach(k=>{d.plans[k]=Object.assign(d.plans[k],saved.plans?.[k]||{}); d.plans[k].features=Array.isArray(d.plans[k].features)?d.plans[k].features:defaultPlans.plans[k].features;});
    return d;
  }catch(e){return clonePlans();}
}
function savePlans(data){localStorage.setItem(PLANS_KEY,JSON.stringify(data));}

function editSubscriptionPlans(){
  const p=loadPlans();
  const keys=['Basic','Standard','Premium'];
  const meta={Basic:{label:'1-Year Plan',cls:'cyan'},Standard:{label:'5-Year Plan',cls:'purple'},Premium:{label:'10-Year Plan',cls:'yellow'}};
  const cards=keys.map(key=>{const x=p.plans[key];return `<div class="plan-manage-card ${x.featured?'featured':''}">
    <div class="plan-manage-card-head"><div><span class="badge ${meta[key].cls}">${esc(x.badge)}</span><span class="plan-type">${meta[key].label}</span></div><button type="button" class="btn secondary" onclick="closeModal();editSinglePlan('${key}')">✎ Edit</button></div>
    <div class="plan-manage-price"><span>₹</span>${esc(x.price)} <small>${esc(x.duration)}</small></div><h3>${esc(x.name)}</h3>
    <ul>${(x.features||[]).slice(0,4).map(f=>`<li>✓ ${esc(f)}</li>`).join('')}</ul>${(x.features||[]).length>4?`<div class="plan-more">+ ${(x.features||[]).length-4} more features</div>`:''}
    <div class="plan-manage-footer"><span>${x.featured?'Highlighted plan':'Standard plan card'}</span><span>${esc(x.button)}</span></div></div>`;}).join('');
  openModal('Edit Plan Cards',`<div class="notice">Each card below matches the subscription plan shown on the public website. Select <b>Edit</b> on the specific plan you want to change.</div>
    <div class="form-section compact-section"><div class="form-section-title">Public Pricing Section</div><div class="form-grid"><div class="field"><label>Section Tag</label><input class="input" name="sectionTag" value="${esc(p.sectionTag)}" required></div><div class="field"><label>Section Title</label><input class="input" name="sectionTitle" value="${esc(p.sectionTitle)}" required></div><div class="field full"><label>Section Description</label><textarea class="textarea" name="sectionDescription" rows="3" required>${esc(p.sectionDescription)}</textarea></div></div></div>
    <div class="plan-manage-grid">${cards}</div>`,fd=>{const out=loadPlans();out.sectionTag=fd.get('sectionTag');out.sectionTitle=fd.get('sectionTitle');out.sectionDescription=fd.get('sectionDescription');savePlans(out);closeModal();renderCurrentPage();saveToast('Pricing section updated');},'Save Section');
}
function editSinglePlan(key){
  const p=loadPlans(), x=p.plans[key]; if(!x)return;
  const label={Basic:'1-Year Plan',Standard:'5-Year Plan',Premium:'10-Year Plan'}[key];
  openModal(`Edit ${label}`,`<div class="plan-edit-header"><div><span class="badge info">${label}</span><h3>${esc(x.name)}</h3><p>Changes here update the matching pricing card on the public website.</p></div></div>
    <div class="form-grid"><div class="field"><label>Badge / Label</label><input class="input" name="badge" value="${esc(x.badge)}" required></div><div class="field"><label>Plan Name</label><input class="input" name="name" value="${esc(x.name)}" required></div><div class="field"><label>Price</label><input class="input" name="price" value="${esc(x.price)}" required></div><div class="field"><label>Duration Display</label><input class="input" name="duration" value="${esc(x.duration)}" required></div><div class="field full"><label>Features (one per line)</label><textarea class="textarea" name="features" rows="7" required>${esc((x.features||[]).join('\n'))}</textarea></div><div class="field"><label>Button Text</label><input class="input" name="button" value="${esc(x.button)}" required></div><div class="field"><label>Button Link</label><input class="input" name="link" value="${esc(x.link)}" required></div><div class="field"><label>Highlight This Plan</label><select class="select" name="featured"><option value="false" ${!x.featured?'selected':''}>No</option><option value="true" ${x.featured?'selected':''}>Yes</option></select></div></div>`,fd=>{const out=loadPlans(),v=out.plans[key];v.badge=fd.get('badge');v.name=fd.get('name');v.price=fd.get('price');v.duration=fd.get('duration');v.features=String(fd.get('features')||'').split('\n').map(v=>v.trim()).filter(Boolean);v.button=fd.get('button');v.link=fd.get('link');v.featured=fd.get('featured')==='true';savePlans(out);closeModal();renderCurrentPage();saveToast(`${label} updated successfully`);});
}

function planYears(plan){return ({Basic:1,Standard:5,Premium:10}[plan]||1);}
function addPlanYears(dateValue, plan){
  if(!dateValue)return '';
  const d=new Date(dateValue+'T00:00:00');
  if(isNaN(d))return dateValue;
  d.setFullYear(d.getFullYear()+planYears(plan));
  return d.toISOString().slice(0,10);
}
function subscriptionEndDate(start, plan){return addPlanYears(start,plan);}
function viewSubscription(id){
  const c=loadData().colleges.find(x=>x.id===id); if(!c)return; const plan=loadPlans().plans[c.plan]||{}; const badgeClass=c.plan==='Basic'?'cyan':c.plan==='Standard'?'purple':'yellow';
  const features=(plan.features||[]).map(f=>`<li>✓ ${esc(f)}</li>`).join('');
  openModal('Subscription Details',`<div class="subscription-view-card ${plan.featured?'featured':''}"><div class="subscription-card-top"><span class="badge ${badgeClass}">${esc(plan.badge||c.plan)}</span><span class="plan-duration">${planYears(c.plan)} year${planYears(c.plan)>1?'s':''}</span></div><h2>${esc(plan.name||c.plan)}</h2><div class="subscription-price">₹ ${esc(plan.price||'Configure')} <small>${esc(plan.duration||(' / '+planYears(c.plan)+' years'))}</small></div><ul>${features}</ul><div class="subscription-meta-grid"><div><span>College</span><b>${esc(c.name)}</b></div><div><span>Plan</span><b>${esc(c.plan)}</b></div><div><span>Start Date</span><b>${fmtDate(c.start)}</b></div><div><span>Automatic Expiry</span><b>${fmtDate(c.expiry)}</b></div><div><span>Status</span><b>${statusBadge(subscriptionStatus(c))}</b></div><div><span>Renewal</span><b>Automatic by college</b></div></div><div class="actions" style="margin-top:18px"><button type="button" class="btn primary" onclick="closeModal();editSubscription('${c.id}')">✎ Edit Subscription</button></div></div>`,()=>closeModal(),'Close');
}
function editSubscription(id){
  const c=loadData().colleges.find(x=>x.id===id); if(!c)return;
  openModal('Edit Subscription',`<div class="notice">Plan duration is automatic. Change the plan or start date and the expiry date will be calculated automatically.</div><div class="card" style="padding:16px;margin-bottom:16px"><div class="section-title">${esc(c.name)}</div><div class="subscription-mini-grid"><div><span>Current Plan</span><b>${esc(c.plan)}</b></div><div><span>Current Expiry</span><b>${fmtDate(c.expiry)}</b></div></div></div><div class="form-grid"><div class="field"><label>Subscription Plan</label><select class="select" id="editSubPlan" name="plan" required><option value="Basic" ${c.plan==='Basic'?'selected':''}>Basic — 1 Year</option><option value="Standard" ${c.plan==='Standard'?'selected':''}>Standard — 5 Years</option><option value="Premium" ${c.plan==='Premium'?'selected':''}>Premium — 10 Years</option></select></div><div class="field"><label>Start Date</label><input class="input" id="editSubStart" type="date" name="start" value="${esc(c.start)}" required></div><div class="field full"><label>Automatic Expiry Date</label><input class="input" id="editSubExpiry" value="${esc(subscriptionEndDate(c.start,c.plan))}" readonly></div></div><div id="editSubPreview" class="notice" style="margin-top:15px">Expiry is automatic based on the selected plan.</div>`,fd=>{const d=loadData(),item=d.colleges.find(x=>x.id===id);if(!item)return;item.plan=fd.get('plan');item.start=fd.get('start');item.expiry=subscriptionEndDate(item.start,item.plan);saveData(d);closeModal();renderCurrentPage();saveToast('Subscription updated. Expiry date calculated automatically.');});
  const p=document.getElementById('editSubPlan'), st=document.getElementById('editSubStart'), ex=document.getElementById('editSubExpiry'), pv=document.getElementById('editSubPreview');
  const update=()=>{ex.value=subscriptionEndDate(st.value,p.value);pv.textContent=p.value+' subscription = '+planYears(p.value)+' year'+(planYears(p.value)>1?'s':'')+'. Expiry will be automatic.'}; p?.addEventListener('change',update); st?.addEventListener('change',update);
}
function toggleSubscription(id){
  const d=loadData(), c=d.colleges.find(x=>x.id===id); if(!c)return;
  c.status=c.status==='Active'?'Inactive':'Active';
  const a=d.admins.find(x=>x.id===c.adminId); if(a)a.status=c.status;
  saveData(d); renderCurrentPage(); saveToast(c.status==='Active'?'Subscription activated':'Subscription deactivated');
}

function loadData(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY);
    const data=raw?JSON.parse(raw):structuredClone(seed);
    data.colleges ||= []; data.admins ||= [];
    let changed=!raw;
    data.colleges.forEach(c=>{
      const automaticExpiry=subscriptionEndDate(c.start,c.plan);
      if(automaticExpiry && c.expiry!==automaticExpiry){c.expiry=automaticExpiry;changed=true;}
    });
    if(changed)localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
    return data;
  }catch(e){return structuredClone(seed)}
}
function saveData(data){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));}
function uid(prefix){return prefix+Date.now().toString().slice(-6);}
function esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));}
function fmtDate(v){if(!v)return '—'; const d=new Date(v+'T00:00:00'); return isNaN(d)?v:d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});}
function daysUntil(v){const d=new Date(v+'T00:00:00'); const n=new Date(); n.setHours(0,0,0,0); return Math.ceil((d-n)/86400000);}
function subscriptionStatus(c){
  const days=daysUntil(c.expiry);
  if(c.status==='Inactive') return 'Inactive';
  if(days<0) return 'Expired';
  if(days<=30) return 'Expiring Soon';
  return 'Active';
}
function statusBadge(status){
  const cls=status==='Active'?'active':(status==='Expiring Soon'?'warning':'expired');
  return `<span class="badge ${cls}">${esc(status)}</span>`;
}
function collegeById(id){return loadData().colleges.find(c=>c.id===id);}
function adminCollegeName(a){return collegeById(a.collegeId)?.name||'—';}

function saveToast(msg){
  const t=document.createElement('div'); t.textContent=msg;
  t.style='position:fixed;right:25px;bottom:25px;background:#0b162a;border:1px solid rgba(44,224,255,.35);color:white;padding:13px 18px;border-radius:12px;z-index:9999;box-shadow:0 0 30px rgba(44,224,255,.12);font-size:12px';
  document.body.appendChild(t); setTimeout(()=>t.remove(),2200);
}
function confirmAction(msg){return window.confirm(msg);}
function openModal(title, body, onSave, saveLabel='Save'){
  const back=document.getElementById('modalBackdrop');
  if(!back)return;
  document.getElementById('modalTitle').textContent=title;
  document.getElementById('modalBody').innerHTML=body;
  back.classList.add('open');
  const form=document.getElementById('modalForm');
  const saveButton=form.querySelector('button[type=submit]'); if(saveButton)saveButton.textContent=saveLabel;
  form.onsubmit=e=>{e.preventDefault(); onSave(new FormData(form));};
}
function closeModal(){document.getElementById('modalBackdrop')?.classList.remove('open');}
function modalShell(){
  if(document.getElementById('modalBackdrop'))return;
  document.body.insertAdjacentHTML('beforeend',`<div class="modal-backdrop" id="modalBackdrop" onclick="if(event.target===this)closeModal()">
    <div class="modal"><div class="modal-header"><h2 id="modalTitle"></h2><button class="close" onclick="closeModal()">×</button></div>
    <form id="modalForm"><div id="modalBody"></div><div class="actions" style="justify-content:flex-end;margin-top:20px"><button type="button" class="btn secondary" onclick="closeModal()">Cancel</button><button class="btn" type="submit">Save</button></div></form></div></div>`);
}

function filterRows(inputId, tableId, extra=''){
  const q=(document.getElementById(inputId)?.value||'').toLowerCase();
  document.querySelectorAll(`#${tableId} tbody tr`).forEach(r=>r.style.display=(r.innerText.toLowerCase().includes(q)&&(!extra||extra(r)))?'':'none');
}
function toggleStatus(button){
  const row=button.closest('tr'); const id=row?.dataset.id;
  if(!id)return;
  const data=loadData(); const c=data.colleges.find(x=>x.id===id); const a=data.admins.find(x=>x.id===id);
  const item=c||a; if(!item)return;
  item.status=item.status==='Active'?'Inactive':'Active'; saveData(data); renderCurrentPage(); saveToast(item.status==='Active'?'Activated successfully':'Deactivated successfully');
}
function deleteCollege(id){
  if(!confirmAction('Delete this college and its assigned admin?'))return;
  const data=loadData(); data.colleges=data.colleges.filter(c=>c.id!==id); data.admins=data.admins.filter(a=>a.collegeId!==id); saveData(data); renderCurrentPage(); saveToast('College deleted');
}
function deleteAdmin(id){
  if(!confirmAction('Delete this College Admin account?'))return;
  const data=loadData(); data.admins=data.admins.filter(a=>a.id!==id); data.colleges.forEach(c=>{if(c.adminId===id){c.adminId='';c.adminName='';c.adminEmail='';}}); saveData(data); renderCurrentPage(); saveToast('Admin deleted');
}

function addCollege(){
  openModal('Add College',`<div class="form-grid">
    <div class="field"><label>College Name</label><input class="input" name="name" required></div>
    <div class="field"><label>College ID</label><input class="input" name="id" placeholder="Auto-generated if blank"></div>
    <div class="field"><label>Admin Name</label><input class="input" name="adminName" required></div>
    <div class="field"><label>Admin Email</label><input class="input" name="adminEmail" type="email" required></div>
    <div class="field"><label>Plan</label><select class="select" name="plan"><option>Basic</option><option>Standard</option><option>Premium</option></select></div>
    <div class="field"><label>Status</label><select class="select" name="status"><option>Active</option><option>Inactive</option></select></div>
    <div class="field"><label>Start Date</label><input class="input" type="date" name="start" required value="${new Date().toISOString().slice(0,10)}"></div>
    <div class="field"><label>Expiry Date</label><input class="input" value="Automatic from selected plan" disabled><small class="small">1-Year = 1 year · 5-Year = 5 years · 10-Year = 10 years</small></div>
  </div>`,fd=>{
    const d=loadData(); const id=fd.get('id')||uid('CLG');
    if(d.colleges.some(c=>c.id===id)){alert('College ID already exists.');return;}
    const adminId=uid('ADM');
    const plan=fd.get('plan'), start=fd.get('start'); const c={id,name:fd.get('name'),adminId,adminName:fd.get('adminName'),adminEmail:fd.get('adminEmail'),plan,start,expiry:subscriptionEndDate(start,plan),status:fd.get('status'),created:new Date().toISOString().slice(0,10)};
    d.colleges.push(c); d.admins.push({id:adminId,name:c.adminName,collegeId:id,email:c.adminEmail,status:c.status,lastLogin:'Never'}); saveData(d); closeModal(); renderCurrentPage(); saveToast('College added successfully');
  });
}
function editCollege(id){
  const d=loadData(), c=d.colleges.find(x=>x.id===id); if(!c)return;
  openModal('Edit College',`<div class="form-grid">
    <div class="field"><label>College ID</label><input class="input" value="${esc(c.id)}" disabled></div>
    <div class="field"><label>College Name</label><input class="input" name="name" value="${esc(c.name)}" required></div>
    <div class="field"><label>Admin Name</label><input class="input" name="adminName" value="${esc(c.adminName)}" required></div>
    <div class="field"><label>Admin Email</label><input class="input" name="adminEmail" value="${esc(c.adminEmail)}" type="email" required></div>
    <div class="field"><label>Plan</label><select class="select" name="plan">${['Basic','Standard','Premium'].map(x=>`<option ${x===c.plan?'selected':''}>${x}</option>`).join('')}</select></div>
    <div class="field"><label>Status</label><select class="select" name="status">${['Active','Inactive'].map(x=>`<option ${x===c.status?'selected':''}>${x}</option>`).join('')}</select></div>
    <div class="field"><label>Start Date</label><input class="input" type="date" name="start" value="${c.start}"></div>
    <div class="field"><label>Expiry Date</label><input class="input" value="${fmtDate(subscriptionEndDate(c.start,c.plan))}" disabled><small class="small">Automatically calculated from plan duration.</small></div>
  </div>`,fd=>{
    Object.assign(c,{name:fd.get('name'),adminName:fd.get('adminName'),adminEmail:fd.get('adminEmail'),plan:fd.get('plan'),status:fd.get('status'),start:fd.get('start')}); c.expiry=subscriptionEndDate(c.start,c.plan);
    const a=d.admins.find(x=>x.id===c.adminId); if(a)Object.assign(a,{name:c.adminName,email:c.adminEmail,status:c.status});
    saveData(d); closeModal(); renderCurrentPage(); saveToast('College updated');
  });
}
function addAdmin(){
  const d=loadData();
  openModal('Add College Admin',`<div class="form-grid">
    <div class="field"><label>Admin Name</label><input class="input" name="name" required></div>
    <div class="field"><label>Email</label><input class="input" name="email" type="email" required></div>
    <div class="field"><label>College</label><select class="select" name="collegeId" required>${d.colleges.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
    <div class="field"><label>Account</label><select class="select" name="status"><option>Active</option><option>Inactive</option></select></div>
  </div>`,fd=>{
    const id=uid('ADM'); const a={id,name:fd.get('name'),email:fd.get('email'),collegeId:fd.get('collegeId'),status:fd.get('status'),lastLogin:'Never'};
    d.admins.push(a); const c=d.colleges.find(x=>x.id===a.collegeId); if(c){c.adminId=id;c.adminName=a.name;c.adminEmail=a.email;}
    saveData(d); closeModal(); renderCurrentPage(); saveToast('College Admin added');
  });
}
function editAdmin(id){
  const d=loadData(), a=d.admins.find(x=>x.id===id); if(!a)return;
  openModal('Edit College Admin',`<div class="form-grid">
    <div class="field"><label>Admin Name</label><input class="input" name="name" value="${esc(a.name)}" required></div>
    <div class="field"><label>Email</label><input class="input" name="email" value="${esc(a.email)}" type="email" required></div>
    <div class="field"><label>College</label><select class="select" name="collegeId">${d.colleges.map(c=>`<option value="${c.id}" ${c.id===a.collegeId?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
    <div class="field"><label>Account</label><select class="select" name="status"><option ${a.status==='Active'?'selected':''}>Active</option><option ${a.status==='Inactive'?'selected':''}>Inactive</option></select></div>
  </div>`,fd=>{
    const old=d.colleges.find(c=>c.id===a.collegeId); if(old&&old.adminId===a.id){old.adminId='';old.adminName='';old.adminEmail='';}
    Object.assign(a,{name:fd.get('name'),email:fd.get('email'),collegeId:fd.get('collegeId'),status:fd.get('status')});
    const c=d.colleges.find(x=>x.id===a.collegeId); if(c){c.adminId=a.id;c.adminName=a.name;c.adminEmail=a.email;}
    saveData(d); closeModal(); renderCurrentPage(); saveToast('Admin updated');
  });
}
function viewAdmin(id){const a=loadData().admins.find(x=>x.id===id);if(!a)return;openModal('Admin Details',`<div class="list">
<div class="list-item"><span class="muted">Admin ID</span><b>${esc(a.id)}</b></div><div class="list-item"><span class="muted">Name</span><b>${esc(a.name)}</b></div><div class="list-item"><span class="muted">College</span><span>${esc(adminCollegeName(a))}</span></div><div class="list-item"><span class="muted">Email</span><span>${esc(a.email)}</span></div><div class="list-item"><span class="muted">Account</span>${statusBadge(a.status)}</div><div class="list-item"><span class="muted">Last Login</span><span>${esc(a.lastLogin)}</span></div></div>`,()=>closeModal());}

function renderColleges(){
  const d=loadData(), q=(document.getElementById('collegeSearch')?.value||'').toLowerCase(), filter=document.getElementById('collegeStatus')?.value||'All';
  const rows=d.colleges.filter(c=>(!q||(c.name+' '+c.id+' '+c.adminName+' '+c.adminEmail).toLowerCase().includes(q))&&(filter==='All'||(filter==='Expired'?subscriptionStatus(c)==='Expired':c.status===filter)));
  document.getElementById('collegeRows').innerHTML=rows.length?rows.map(c=>`<tr data-id="${c.id}"><td>${esc(c.name)}</td><td>${esc(c.id)}</td><td>${esc(c.adminName||'—')}</td><td>${esc(c.adminEmail||'—')}</td><td>${esc(c.plan)}</td><td>${fmtDate(c.start)}</td><td>${fmtDate(c.expiry)}</td><td>${statusBadge(subscriptionStatus(c))}</td><td><div class="actions"><button class="btn" onclick="editCollege('${c.id}')">Edit</button><a class="btn secondary" href="college_details.html?id=${encodeURIComponent(c.id)}">View</a><button class="btn secondary" onclick="toggleStatus(this)">Toggle</button></div></td></tr>`).join(''):`<tr><td colspan="9" class="empty">No colleges found.</td></tr>`;
}
function renderAdmins(){
  const d=loadData(), q=(document.getElementById('adminSearch')?.value||'').toLowerCase(), filter=document.getElementById('adminStatus')?.value||'All';
  const rows=d.admins.filter(a=>(!q||(a.name+' '+a.email+' '+adminCollegeName(a)).toLowerCase().includes(q))&&(filter==='All'||a.status===filter));
  document.getElementById('adminRows').innerHTML=rows.length?rows.map(a=>`<tr data-id="${a.id}"><td>${esc(a.name)}</td><td>${esc(adminCollegeName(a))}</td><td>${esc(a.email)}</td><td>${statusBadge(a.status)}</td><td>${esc(a.lastLogin)}</td><td><div class="actions"><button class="btn" onclick="viewAdmin('${a.id}')">View</button><button class="btn secondary" onclick="editAdmin('${a.id}')">Edit</button><button class="btn secondary" onclick="toggleStatus(this)">Toggle</button></div></td></tr>`).join(''):`<tr><td colspan="6" class="empty">No admins found.</td></tr>`;
}
function renderSubscriptions(){
  const d=loadData(), q=(document.getElementById('subSearch')?.value||'').toLowerCase(), filter=document.getElementById('subPlan')?.value||'All';
  const rows=d.colleges.filter(c=>(!q||(c.name+' '+c.plan).toLowerCase().includes(q))&&(filter==='All'||c.plan===filter));
  document.getElementById('subRows').innerHTML=rows.length?rows.map(c=>`<tr data-id="${c.id}"><td>${esc(c.name)}</td><td>${esc(c.plan)} <span class="small">(${planYears(c.plan)} year${planYears(c.plan)>1?'s':''})</span></td><td>${fmtDate(c.start)}</td><td>${fmtDate(c.expiry)}</td><td>${statusBadge(subscriptionStatus(c))}</td><td><div class="actions"><button class="btn" onclick="viewSubscription('${c.id}')">View</button><button class="btn secondary" onclick="toggleSubscription('${c.id}')">${c.status==='Active'?'Deactivate':'Activate'}</button></div></td></tr>`).join(''):`<tr><td colspan="6" class="empty">No subscriptions found.</td></tr>`;
}


function setupCanvas(canvas){const dpr=window.devicePixelRatio||1,rect=canvas.getBoundingClientRect(),w=Math.max(320,rect.width),h=290;canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);return{ctx,w,h};}
function drawBarReport(id,labels,values,title){const c=document.getElementById(id);if(!c)return;const {ctx,w,h}=setupCanvas(c),pad={l:46,r:22,t:42,b:55},cw=w-pad.l-pad.r,ch=h-pad.t-pad.b,max=Math.max(1,...values),step=cw/labels.length;ctx.font='600 13px Arial';ctx.fillStyle='#f8fafc';ctx.textAlign='left';ctx.fillText(title,pad.l,22);for(let i=0;i<=4;i++){const y=pad.t+ch-ch*i/4;ctx.strokeStyle='rgba(255,255,255,.07)';ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();ctx.fillStyle='#65708a';ctx.font='10px Arial';ctx.textAlign='right';ctx.fillText(Math.round(max*i/4),pad.l-8,y+4);}labels.forEach((label,i)=>{const v=values[i],bw=Math.min(70,step*.55),bh=v/max*ch,x=pad.l+i*step+(step-bw)/2,y=pad.t+ch-bh,g=ctx.createLinearGradient(0,y,0,pad.t+ch);g.addColorStop(0,'#2ce0ff');g.addColorStop(1,'#7c3cff');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,bw,bh,8);ctx.fill();ctx.fillStyle='#fff';ctx.font='700 12px Arial';ctx.textAlign='center';ctx.fillText(v,x+bw/2,Math.max(y-8,pad.t+12));ctx.fillStyle='#9ba5bd';ctx.font='11px Arial';ctx.fillText(label,x+bw/2,h-25);});}
function drawDonutReport(id,labels,values,title){const c=document.getElementById(id);if(!c)return;const {ctx,w,h}=setupCanvas(c),total=Math.max(1,values.reduce((a,b)=>a+b,0)),cx=Math.min(w*.36,135),cy=155,r=78,inner=47,colors=['#2ce0ff','#7c3cff','#ff4d6d','#ffc34d'];ctx.font='600 13px Arial';ctx.fillStyle='#f8fafc';ctx.textAlign='left';ctx.fillText(title,22,22);let a=-Math.PI/2;values.forEach((v,i)=>{const da=v/total*Math.PI*2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,a,a+da);ctx.closePath();ctx.fillStyle=colors[i];ctx.fill();a+=da;});ctx.beginPath();ctx.arc(cx,cy,inner,0,Math.PI*2);ctx.fillStyle='#0b1224';ctx.fill();ctx.fillStyle='#fff';ctx.font='700 24px Arial';ctx.textAlign='center';ctx.fillText(values.reduce((a,b)=>a+b,0),cx,cy+7);ctx.font='10px Arial';ctx.fillStyle='#9ba5bd';ctx.fillText('COLLEGES',cx,cy+23);labels.forEach((l,i)=>{const y=75+i*40;ctx.fillStyle=colors[i];ctx.fillRect(w*.62,y-8,10,10);ctx.fillStyle='#dbe4f3';ctx.font='11px Arial';ctx.textAlign='left';ctx.fillText(l,w*.62+18,y);ctx.fillStyle='#fff';ctx.font='700 12px Arial';ctx.textAlign='right';ctx.fillText(values[i],w-22,y);});}
function drawExpiryReport(){const d=loadData(),b=[['Expired',d.colleges.filter(c=>subscriptionStatus(c)==='Expired').length],['0–30 days',d.colleges.filter(c=>subscriptionStatus(c)==='Expiring Soon').length],['31–90 days',d.colleges.filter(c=>{const x=daysUntil(c.expiry);return x>30&&x<=90}).length],['90+ days',d.colleges.filter(c=>daysUntil(c.expiry)>90).length]];drawBarReport('expiryChart',b.map(x=>x[0]),b.map(x=>x[1]),'Expiry outlook');}
function drawReportsCharts(){const s=getReportStats();drawBarReport('planChart',s.plans.map(x=>x.plan),s.plans.map(x=>x.count),'Colleges by subscription plan');const d=loadData(),st=['Active','Expiring Soon','Expired','Inactive'];drawDonutReport('statusChart',st,st.map(x=>d.colleges.filter(c=>subscriptionStatus(c)===x).length),'Subscription status');drawExpiryReport();}
function renderPublicSubscriptionSummary(){
  const el=document.getElementById('publicSubscriptionSummary'); if(!el)return;
  const d=loadData();
  const active=d.colleges.filter(c=>subscriptionStatus(c)==='Active').length;
  const expiring=d.colleges.filter(c=>subscriptionStatus(c)==='Expiring Soon').length;
  const expired=d.colleges.filter(c=>subscriptionStatus(c)==='Expired').length;
  el.innerHTML=`<div class="public-sub-inner"><div><strong>Current Platform Subscription Overview</strong><span>Live from Super Admin subscription records</span></div><div class="public-sub-stats"><span><b>${active}</b> Active</span><span><b>${expiring}</b> Expiring</span><span><b>${expired}</b> Expired</span></div></div>`;
}
function getReportStats(){
  const d=loadData(), total=d.colleges.length, active=d.colleges.filter(c=>c.status==='Active').length;
  const expired=d.colleges.filter(c=>subscriptionStatus(c)==='Expired').length, expiring=d.colleges.filter(c=>subscriptionStatus(c)==='Expiring Soon').length;
  const plans=['Basic','Standard','Premium'].map(plan=>({plan,count:d.colleges.filter(c=>c.plan===plan).length}));
  return {total,active,inactive:total-active,expired,expiring,plans,admins:d.admins.length,activeAdmins:d.admins.filter(a=>a.status==='Active').length};
}
function renderReports(){
  const s=getReportStats();
  document.getElementById('rTotal').textContent=s.total;document.getElementById('rActive').textContent=s.active;document.getElementById('rInactive').textContent=s.inactive;document.getElementById('rExpired').textContent=s.expired;
  document.getElementById('rAdmins').textContent=s.admins;document.getElementById('rExpiring').textContent=s.expiring;
  const d=loadData();document.getElementById('reportRows').innerHTML=d.colleges.map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.id)}</td><td>${esc(c.plan)}</td><td>${fmtDate(c.expiry)}</td><td>${statusBadge(subscriptionStatus(c))}</td><td>${esc(c.adminName||'—')}</td></tr>`).join('');
  drawReportsCharts();
}
function exportCollegeCSV(){
  const d=loadData();
  const rows=[['College Name','College ID','Admin Name','Admin Email','Plan','Start Date','Expiry Date','Status']];
  d.colleges.forEach(c=>rows.push([c.name,c.id,c.adminName||'',c.adminEmail||'',c.plan,c.start,c.expiry,subscriptionStatus(c)]));
  const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('\"','\"\"')}"`).join(',')).join('\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='projecthub-colleges.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);saveToast('College CSV exported');
}
function exportCSV(){
  const d=loadData(), rows=[['College','College ID','Admin','Admin Email','Plan','Start','Expiry','Status']];
  d.colleges.forEach(c=>rows.push([c.name,c.id,c.adminName||'',c.adminEmail||'',c.plan,c.start,c.expiry,subscriptionStatus(c)]));
  const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');
  const blob=new Blob([csv],{type:'text/csv'}), url=URL.createObjectURL(blob), a=document.createElement('a');a.href=url;a.download='projecthub-college-report.csv';a.click();URL.revokeObjectURL(url);saveToast('CSV report exported');
}
function printReport(){window.print();}
function resetDemoData(){if(!confirmAction('Reset all local data to the original demo data?'))return;localStorage.setItem(STORAGE_KEY,JSON.stringify(seed));savePlans(clonePlans());saveToast('Demo data restored');renderCurrentPage();}
function touchSession(){if(sessionStorage.getItem(AUTH_KEY))sessionStorage.setItem('projecthub_last_activity',String(Date.now()));}
function setupSessionTimeout(){
  if(location.pathname.split('/').pop()==='login.html'||!sessionStorage.getItem(AUTH_KEY))return;
  ['click','keydown','mousemove','scroll','touchstart'].forEach(evt=>window.addEventListener(evt,touchSession,{passive:true}));
  touchSession();
  setInterval(()=>{const minutes=parseInt(loadSettings().timeout)||30;const last=parseInt(sessionStorage.getItem('projecthub_last_activity')||Date.now());if(Date.now()-last>=minutes*60000){alert('Your Super Admin session has expired due to inactivity.');logout();}},15000);
}
function logout(){sessionStorage.removeItem(AUTH_KEY);sessionStorage.removeItem('projecthub_last_activity');location.href='login.html';}

function saveProfile(){
  const p={name:document.getElementById('pName').value,email:document.getElementById('pEmail').value,phone:document.getElementById('pPhone').value,note:document.getElementById('pNote').value};
  localStorage.setItem(PROFILE_KEY,JSON.stringify(p));applyProfile();saveToast('Profile updated');
}
function loadProfile(){try{return JSON.parse(localStorage.getItem(PROFILE_KEY))||{name:'Super Admin',email:'superadmin@projecthub.com',phone:'+91 98765 43210',note:'This account manages ProjectHub college accounts and platform subscriptions only.'}}catch{return {name:'Super Admin',email:'superadmin@projecthub.com',phone:'+91 98765 43210',note:''}}}
function applyProfile(){
  const p=loadProfile();document.querySelectorAll('.profile-name').forEach(x=>x.textContent=p.name||'Super Admin');
  const initials=(p.name||'Super Admin').split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();document.querySelectorAll('.avatar,.big-avatar').forEach(x=>x.textContent=initials);
  if(document.getElementById('pName')){pName.value=p.name;pEmail.value=p.email;pPhone.value=p.phone;pNote.value=p.note}
}
function loadSettings(){
  const defaults={loginAlerts:true,twoFactor:false,expiryReminders:true,newCollegeAlerts:true,newAdminAlerts:true,maintenance:false,timeout:'30 min',themeMode:'dark',density:'comfortable'};
  try{return Object.assign(defaults,JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'));}catch{return defaults;}
}
function toggleSettingSwitch(el){el.classList.toggle('on');el.setAttribute('aria-checked',el.classList.contains('on'));}
function switchKey(e,el){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleSettingSwitch(el);}}
function saveSettings(){
  const s=loadSettings();
  ['loginAlerts','twoFactor','expiryReminders','newCollegeAlerts','newAdminAlerts','maintenance'].forEach(id=>{const el=document.getElementById(id);if(el)s[id]=el.classList.contains('on');});
  const timeout=document.getElementById('timeout');if(timeout)s.timeout=timeout.value;
  const theme=document.getElementById('themeMode');if(theme)s.themeMode=theme.value;
  const density=document.getElementById('density');if(density)s.density=density.value;
  localStorage.setItem(SETTINGS_KEY,JSON.stringify(s));applyDensity(s.density);saveToast('Settings saved successfully');
}
function saveSettingsAccount(e){e.preventDefault();
  const p=loadProfile();p.name=document.getElementById('settingsName').value.trim();p.email=document.getElementById('settingsEmail').value.trim();p.phone=document.getElementById('settingsPhone').value.trim();p.note=document.getElementById('settingsNote').value.trim();
  localStorage.setItem(PROFILE_KEY,JSON.stringify(p));applyProfile();saveToast('Account information updated');
}
function togglePassword(id,button){const input=document.getElementById(id);if(!input)return;input.type=input.type==='password'?'text':'password';button.textContent=input.type==='password'?'Show':'Hide';}
function getCredentials(){try{return JSON.parse(localStorage.getItem('projecthub_credentials_v1'))||{username:'super_admin',password:'super@123'};}catch{return {username:'super_admin',password:'super@123'};}}
function changeAdminPassword(e){e.preventDefault();const current=document.getElementById('currentPassword').value,newPass=document.getElementById('newPassword').value,confirm=document.getElementById('confirmPassword').value,cred=getCredentials();
  if(current!==cred.password){saveToast('Current password is incorrect');return;}
  if(newPass.length<8){saveToast('New password must be at least 8 characters');return;}
  if(newPass!==confirm){saveToast('New passwords do not match');return;}
  localStorage.setItem('projecthub_credentials_v1',JSON.stringify({username:cred.username,password:newPass}));document.getElementById('passwordForm').reset();saveToast('Password changed successfully');
}
function applyDensity(density){document.body.classList.toggle('compact-mode',density==='compact');}
function initSettings(){
  const s=loadSettings();
  ['loginAlerts','twoFactor','expiryReminders','newCollegeAlerts','newAdminAlerts','maintenance'].forEach(id=>document.getElementById(id)?.classList.toggle('on',!!s[id]));
  if(document.getElementById('timeout'))document.getElementById('timeout').value=s.timeout||'30 min';
  if(document.getElementById('themeMode'))document.getElementById('themeMode').value=s.themeMode||'dark';
  if(document.getElementById('density'))document.getElementById('density').value=s.density||'comfortable';
  const p=loadProfile();if(document.getElementById('settingsName')){document.getElementById('settingsName').value=p.name||'';document.getElementById('settingsEmail').value=p.email||'';document.getElementById('settingsPhone').value=p.phone||'';document.getElementById('settingsNote').value=p.note||'';}
  applyDensity(s.density||'comfortable');
}
function selectSettingsPanel(button){document.querySelectorAll('.settings-nav-item').forEach(b=>b.classList.remove('active'));document.querySelectorAll('.settings-panel').forEach(p=>p.classList.remove('active'));button.classList.add('active');document.getElementById(button.dataset.target)?.classList.add('active');}

function renderDashboard(){
  const s=getReportStats(), d=loadData();
  document.getElementById('dTotal').textContent=s.total;document.getElementById('dActive').textContent=s.active;document.getElementById('dSubs').textContent=d.colleges.filter(c=>subscriptionStatus(c)==='Active').length;document.getElementById('dExpired').textContent=s.expired;
  document.getElementById('dashRows').innerHTML=d.colleges.slice(0,8).map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.id)}</td><td>${esc(c.adminName||'—')}</td><td>${esc(c.plan)}</td><td>${fmtDate(c.expiry)}</td><td>${statusBadge(subscriptionStatus(c))}</td><td><a class="btn" href="college_details.html?id=${encodeURIComponent(c.id)}">View</a></td></tr>`).join('');
}
function renderDetails(){
  const params=new URLSearchParams(location.search), d=loadData(), c=d.colleges.find(x=>x.id===params.get('id'))||d.colleges[0];
  if(!c)return;
  const a=d.admins.find(x=>x.id===c.adminId);
  document.getElementById('detailTitle').textContent=c.name;document.getElementById('detailId').textContent=c.id;document.getElementById('detailStatus').innerHTML=statusBadge(subscriptionStatus(c));
  document.getElementById('detailCreated').textContent=fmtDate(c.created);document.getElementById('detailAdmin').textContent=a?.name||c.adminName||'—';document.getElementById('detailEmail').textContent=a?.email||c.adminEmail||'—';document.getElementById('detailAdminStatus').innerHTML=statusBadge(a?.status||'Inactive');
  document.getElementById('detailPlan').textContent=c.plan;document.getElementById('detailStart').textContent=fmtDate(c.start);document.getElementById('detailExpiry').textContent=fmtDate(c.expiry);
  document.getElementById('detailActions').innerHTML=`<button class="btn" onclick="editCollege('${c.id}')">Edit College</button><button class="btn secondary" onclick="toggleDetailStatus('${c.id}')">${c.status==='Active'?'Deactivate':'Activate'}</button><a class="btn" href="subscriptions.html">Manage Subscription</a><a class="btn secondary" href="manage_admins.html">Manage Admins</a>`;
}
function toggleDetailStatus(id){const d=loadData(),c=d.colleges.find(x=>x.id===id);if(c){c.status=c.status==='Active'?'Inactive':'Active';const a=d.admins.find(x=>x.id===c.adminId);if(a)a.status=c.status;saveData(d);renderDetails();saveToast('College status updated');}}

function renderCurrentPage(){
  const p=location.pathname.split('/').pop();
  if(p==='manage_colleges.html')renderColleges();
  if(p==='manage_admins.html')renderAdmins();
  if(p==='subscriptions.html')renderSubscriptions();
  if(p==='reports.html')renderReports();
  if(p==='dashboard.html'||p===''||p==='index.html')renderDashboard();
  if(p==='college_details.html')renderDetails();
}
function applyMaintenanceBanner(){
  if(!document.body||location.pathname.split('/').pop()==='login.html')return;
  document.getElementById('maintenanceBanner')?.remove();
  if(loadSettings().maintenance){document.body.insertAdjacentHTML('afterbegin','<div id="maintenanceBanner" style="position:fixed;top:0;left:0;right:0;z-index:10000;padding:8px 14px;text-align:center;background:rgba(255,195,77,.12);border-bottom:1px solid rgba(255,195,77,.25);color:#ffc34d;font-size:11px;font-weight:700">⚠ Platform maintenance mode is enabled</div>');document.body.style.paddingTop='34px';}
}
window.addEventListener('resize',()=>{if(document.getElementById('planChart'))drawReportsCharts();});
document.addEventListener('DOMContentLoaded',()=>{
  modalShell();
  if(location.pathname.split('/').pop()!=='login.html' && !sessionStorage.getItem(AUTH_KEY)){location.href='login.html';return;}
  applyProfile(); setupSessionTimeout(); applyMaintenanceBanner(); renderCurrentPage();
  if(location.pathname.endsWith('profile.html'))applyProfile();
  if(location.pathname.endsWith('settings.html'))initSettings();
});
