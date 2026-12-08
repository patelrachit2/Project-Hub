const DB={
 students:'ph_students', faculty:'ph_faculty', imports:'ph_imports', academic:'ph_academic', projects:'ph_projects',
 rubrics:'ph_rubrics', announcements:'ph_announcements', notifications:'ph_notifications', repos:'ph_repos',
 settings:'ph_admin_settings', chatbot:'ph_chatbot', evalSettings:'ph_eval_settings'
};
const get=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch{return d}};
const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const uid=p=>p+'_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);
const esc=v=>String(v??'').replace(/[&<>'"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m]));
const toast=m=>{let t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(window.__toast);window.__toast=setTimeout(()=>t.classList.remove('show'),2600)};
function logout(){localStorage.removeItem('ph_admin_session');location.href='login.html'}
function toggleMenu(){document.querySelector('.sidebar')?.classList.toggle('open')}
function openModal(id){document.getElementById(id)?.classList.add('show')}
function closeModal(id){document.getElementById(id)?.classList.remove('show')}
function navActive(){let p=location.pathname.split('/').pop()||'dashboard.html';document.querySelectorAll('.nav a').forEach(a=>{a.classList.toggle('active',a.getAttribute('href')===p)})}
function seed(){
 if(!get(DB.academic).length)set(DB.academic,[{id:uid('dept'),type:'Department',name:'Computer Applications',code:'BCA',status:'Active'},{id:uid('course'),type:'Course',name:'Bachelor of Computer Applications',code:'BCA',status:'Active'},{id:uid('semester'),type:'Semester',name:'Semester V',code:'SEM5',status:'Active'},{id:uid('division'),type:'Division',name:'Division D',code:'D',status:'Active'},{id:uid('subject'),type:'Subject',name:'Project Management',code:'BCA-PM',status:'Active'}]);
 if(!get(DB.settings,null))set(DB.settings,{collegeName:'ProjectHub College',collegeId:'COL-001',address:'Ahmedabad, Gujarat',academicYear:'2026-27',adminName:'College Admin',adminEmail:'admin@college.edu'});
 if(!get(DB.chatbot,null))set(DB.chatbot,{name:'ProjectHub Assistant',welcome:'Hello! How can I help you today?',instructions:'Answer academic questions for this college.',topics:'Projects, submissions, evaluation, academics',questions:'How do I submit my project?\nWhere can I see notices?'});
 if(!get(DB.evalSettings,null))set(DB.evalSettings,{enabled:true,facultyRequired:true,aiEnabled:true,showResults:true});
}
seed();
function adminInfo(){let s=get(DB.settings,{});document.querySelectorAll('[data-admin-name]').forEach(e=>e.textContent=s.adminName||'College Admin');document.querySelectorAll('[data-college-name]').forEach(e=>e.textContent=s.collegeName||'ProjectHub College');}
function tableSearch(inputId,tableId){let q=(document.getElementById(inputId)?.value||'').toLowerCase();document.querySelectorAll('#'+tableId+' tbody tr').forEach(r=>r.style.display=r.innerText.toLowerCase().includes(q)?'':'none')}
function normalizeCsvHeader(value){
 return String(value??'').replace(/^\uFEFF/,'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
}
function csvRows(text){
 // Parse quoted fields correctly, including commas and newlines inside quotes.
 text=String(text??'').replace(/^\uFEFF/,'');
 const firstLine=(text.split(/\r?\n/,1)[0]||'');
 const delimiters=[',',';','\t','|'];
 const delimiter=delimiters.map(d=>({d,n:(firstLine.match(new RegExp(d==='\t'?'\\t':d==='|'?'\\|':d===';'?';':',','g'))||[]).length})).sort((a,b)=>b.n-a.n)[0].d;
 const records=[]; let row=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(c==='"'){
   if(quoted && text[i+1]==='"'){field+='"';i++}
   else quoted=!quoted;
  }else if(c===delimiter&&!quoted){row.push(field.trim());field='';}
  else if((c==='\n'||c==='\r')&&!quoted){
   if(c==='\r'&&text[i+1]==='\n')i++;
   row.push(field.trim());field='';
   if(row.some(v=>v!==''))records.push(row);
   row=[];
  }else field+=c;
 }
 row.push(field.trim());if(row.some(v=>v!==''))records.push(row);
 if(records.length<2)return[];
 const headers=records.shift().map(normalizeCsvHeader);
 return records.map(values=>{const obj={};headers.forEach((h,i)=>{if(h)obj[h]=String(values[i]??'').trim()});return obj}).filter(r=>Object.values(r).some(v=>v!==''));
}
function csvValue(row,aliases){
 for(const alias of aliases){const key=normalizeCsvHeader(alias);const value=row[key];if(value!==undefined&&String(value).trim()!=='')return String(value).trim()}
 return '';
}
function inferType(name,rows){
 const n=name.toLowerCase(), keys=Object.keys(rows[0]||{}).join(' ');
 if(n.includes('faculty')||/faculty|designation|staffid|employeeid/.test(keys))return'Faculty';
 return'Student';
}
async function importFiles(files){
 let imports=get(DB.imports),students=get(DB.students),faculty=get(DB.faculty), imported=0, skipped=0;
 for(const file of [...files]){
  try{
   const rows=csvRows(await file.text());
   if(!rows.length){toast(file.name+' has no usable data. Check the CSV header and rows.');continue}
   const type=inferType(file.name,rows), importId=uid('imp');let count=0;
   rows.forEach(r=>{
    const name=csvValue(r,['name','full name','fullname','student name','faculty name','studentname','facultyname','candidate name','employee name']);
    const email=csvValue(r,['email','email id','email address','mail']);
    const rollNo=csvValue(r,['roll no','roll number','rollno','roll']);
    const enrollment=csvValue(r,['enrollment','enrollment no','enrollment number','enrollment id','registration no','registration number','registration id']);
    const idNo=csvValue(r,['faculty id','staff id','employee id','teacher id','id']);
    const subject=csvValue(r,['subject','subjects','teaching subject','course subject']);
    const phone=csvValue(r,['phone','phone number','mobile','mobile no','contact','contact number']);
    const department=csvValue(r,['department','dept','department name','school','branch']);
    const course=csvValue(r,['course','course name','program','programme','degree']);
    const semester=csvValue(r,['semester','sem','semester name','term']);
    const division=csvValue(r,['division','div','class division','section']);
    const designation=csvValue(r,['designation','job title','position','role'])||'Faculty';
    if(!name&&!email&&!idNo){skipped++;return}
    const rec={id:uid(type==='Student'?'stu':'fac'),importId,name:name||'Unnamed',email,phone,idNo,rollNo,enrollment,department,course,semester,division,subject,designation,status:'Active'};
    if(type==='Student')students.push(rec);else faculty.push(rec);count++;imported++;
   });
   imports.push({id:importId,file:file.name,type,records:count,date:new Date().toISOString()});
  }catch(err){console.error('CSV import failed:',file.name,err);toast('Could not read '+file.name+'. Please check its CSV format.');}
 }
 set(DB.students,students);set(DB.faculty,faculty);set(DB.imports,imports);
 toast(`Import completed: ${imported} records imported${skipped?`, ${skipped} empty rows skipped`:''}.`);renderImports();
}
function deleteImport(id){let im=get(DB.imports),x=im.find(a=>a.id===id);if(!x)return;if(!confirm(`Delete ${x.file}? This will also delete ${x.records} ${x.type.toLowerCase()} records imported from this file.`))return;let key=x.type==='Student'?DB.students:DB.faculty;set(key,get(key).filter(r=>r.importId!==id));set(DB.imports,im.filter(a=>a.id!==id));toast('Import file and linked records deleted');renderImports();}
function editRecord(type,id){let key=type==='Student'?DB.students:type==='Faculty'?DB.faculty:null;if(!key)return;let arr=get(key),r=arr.find(x=>x.id===id);if(!r)return;let fields=type==='Student'?['name','email','idNo','phone','department','course','semester','division','status']:['name','email','idNo','phone','department','designation','status'];let form=document.getElementById('recordForm');form.dataset.key=key;form.dataset.id=id;form.innerHTML='<input type="hidden" name="type" value="'+esc(type)+'">'+fields.map(f=>`<div class="form-group"><label>${f}</label><input class="input" name="${f}" value="${esc(r[f]||'')}"></div>`).join('');openModal('recordModal')}
function saveRecordForm(e){e.preventDefault();let f=e.target,key=f.dataset.key,id=f.dataset.id,arr=get(key),r=arr.find(x=>x.id===id);if(!r)return;new FormData(f).forEach((v,k)=>{if(k!=='type')r[k]=v});set(key,arr);closeModal('recordModal');toast('Record updated');location.reload()}
function deleteRecord(type,id){let key=type==='Student'?DB.students:DB.faculty;if(!confirm('Delete this record?'))return;set(key,get(key).filter(x=>x.id!==id));toast(type+' deleted');location.reload()}
function addRecord(type){let key=type==='Student'?DB.students:DB.faculty;let fields=type==='Student'?['name','email','idNo','phone','department','course','semester','division']:['name','email','idNo','phone','department','designation'];let form=document.getElementById('recordForm');form.dataset.key=key;form.dataset.id='';form.innerHTML='<input type="hidden" name="type" value="'+type+'">'+fields.map(f=>`<div class="form-group"><label>${f}</label><input class="input" name="${f}" required></div>`).join('');form.innerHTML+='<div class="full"><label class="check"><input type="checkbox" name="active" checked> Active record</label></div>';form.onsubmit=function(e){e.preventDefault();let o={id:uid(type==='Student'?'stu':'fac'),importId:'manual',status:'Active'};new FormData(form).forEach((v,k)=>{if(k!=='type'&&k!=='active')o[k]=v});let a=get(key);a.push(o);set(key,a);closeModal('recordModal');toast(type+' added');location.reload()};openModal('recordModal')}
function saveSimpleForm(e,key){e.preventDefault();let f=e.target,o={id:f.dataset.id||uid(key.slice(3))};new FormData(f).forEach((v,k)=>o[k]=v);let a=get(key);let i=a.findIndex(x=>x.id===o.id);if(i<0)a.push(o);else a[i]=o;set(key,a);closeModal(f.closest('.modal')?.id);toast('Saved successfully');location.reload()}
function deleteItem(key,id,msg='Delete this record?'){if(!confirm(msg))return;set(key,get(key).filter(x=>x.id!==id));toast('Deleted successfully');location.reload()}
function setup(){navActive();adminInfo();document.querySelectorAll('[data-logout]').forEach(x=>x.onclick=logout)}
document.addEventListener('DOMContentLoaded',()=>{if(!location.pathname.endsWith('/login.html')){if(localStorage.getItem('ph_admin_session')!=='1'){location.href='login.html';return}}setup()});
