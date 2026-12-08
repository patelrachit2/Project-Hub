(function(){
const $=s=>document.querySelector(s);
window.toast=function(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2200)};
window.getJSON=function(k,d=null){try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
window.setJSON=function(k,v){localStorage.setItem(k,JSON.stringify(v))};
window.toggleFaq=function(el){el.parentElement.classList.toggle('active');};
window.logout=function(){localStorage.removeItem('projecthub_admin_logged_in');location.href='../index.html'};
window.formatDate=function(d){if(!d)return '—';return new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})};
window.calcExpiry=function(start,years){const d=new Date(start);d.setFullYear(d.getFullYear()+Number(years));return d.toISOString()};
})();

function getRegisteredColleges(){
    let list = getJSON('projecthub_registered_colleges');
    if(!Array.isArray(list)) list = [];
    const legacy = getJSON('projecthub_registered_college');
    if(legacy && !list.some(c => c.collegeId === legacy.collegeId)) list.push(legacy);
    return list;
}
function populateCollegeSelect(selectId, includePlatform=false){
    const select=document.getElementById(selectId);
    if(!select) return;
    const current=select.value;
    const colleges=getRegisteredColleges();
    select.innerHTML='<option value="">Select your university / school</option>';
    colleges.forEach(c=>{
        const opt=document.createElement('option');
        opt.value=c.collegeId;
        opt.textContent=c.collegeName + ' (' + c.collegeId + ')';
        select.appendChild(opt);
    });
    if(includePlatform){
        const opt=document.createElement('option'); opt.value='SUPER_PLATFORM'; opt.textContent='ProjectHub Platform (Super Admin)'; select.appendChild(opt);
    }
    if(current) select.value=current;
}
