// Dashboard + Stock du jour
const STATE = { lang: localStorage.getItem('lang')||'fr' };
document.getElementById('langSelect').value=STATE.lang;
document.getElementById('langSelect').addEventListener('change',e=>{ STATE.lang=e.target.value; localStorage.setItem('lang',STATE.lang); location.reload(); });

const modal = document.getElementById('modal');
document.getElementById('btnSettings').onclick=()=>{
  modal.style.display='flex';
  document.getElementById('cfgApiUrl').value = localStorage.getItem('apiUrl')||'';
  document.getElementById('cfgApiKey').value = localStorage.getItem('apiKey')||'FQSUIT72a9c8dfe31ab05c07e9a42f4a6b8c1d2e3f4';
};
document.getElementById('btnCfgSave').onclick=()=>{
  localStorage.setItem('apiUrl', document.getElementById('cfgApiUrl').value.trim());
  localStorage.setItem('apiKey', document.getElementById('cfgApiKey').value.trim());
  toast('✅ Config enregistrée'); modal.style.display='none'; loadDashboard();
};
modal.addEventListener('click',(e)=>{ if(e.target===modal) modal.style.display='none'; });

[...document.querySelectorAll('[data-route-link]')].forEach(a=>a.addEventListener('click',()=>showRoute(a.dataset.routeLink)));
const routes=[...document.querySelectorAll('[data-route]')];
function showRoute(id){
  document.querySelectorAll('.nav-link').forEach(n=>n.classList.toggle('active', n.dataset.routeLink===id));
  routes.forEach(r=>r.classList.toggle('hidden', r.dataset.route!==id));
  if(id==='home') loadDashboard();
}
function toast(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',2000) }

function ENDPOINT(){ return (localStorage.getItem('apiUrl')||'').replace(/\/$/,'') }
function APIKEY(){ return localStorage.getItem('apiKey')||'FQSUIT72a9c8dfe31ab05c07e9a42f4a6b8c1d2e3f4' }
async function apiGET(path, params={}){
  const base = ENDPOINT(); if(!base) return {ok:false,error:'Endpoint manquant'};
  const qs = new URLSearchParams({ path, apiKey: APIKEY(), lang: STATE.lang, ...params }).toString();
  const r = await fetch(`${base}?${qs}`); return await r.json();
}

let CHARTS={};
async function loadDashboard(){
  try{
    const sj = await apiGET('stock_journalier');
    if(sj.ok){
      const d=sj.data||{};
      document.getElementById('kpiStockJour').textContent=(d.totalNow||0).toLocaleString(undefined,{style:'currency',currency:'EUR'});
      const delta=d.deltaToday||0; const sign=delta>0?'+':'';
      document.getElementById('kpiStockDelta').textContent=`Δ jour : ${sign}${(delta||0).toLocaleString(undefined,{style:'currency',currency:'EUR'})}`;
      if(window.Chart && document.getElementById('chartStockZones')){
        if(CHARTS.stockZones) CHARTS.stockZones.destroy();
        const labels=(d.zones||[]).map(z=>z.zone); const values=(d.zones||[]).map(z=>Math.round((z.valeur||0)*100)/100);
        CHARTS.stockZones=new Chart(document.getElementById('chartStockZones'),{type:'bar',data:{labels,datasets:[{label:'€',data:values}]},options:{responsive:true,maintainAspectRatio:false}});
      }
      if(Array.isArray(d.rows)) renderStockTable(d.rows);
    }
  }catch(e){ console.error(e) }
}

function renderStockTable(list){
  const wrap = document.getElementById('stockTableWrap'); if(!wrap) return;
  if(!list || !list.length){ wrap.innerHTML='—'; return; }
  const tr = list.map(r=>`<tr><td>${r.produit||''}</td><td>${r.zone||''}</td><td>${(r.qte||0).toLocaleString()}</td><td>${r.unite||''}</td><td>${(r.valeur||0).toLocaleString(undefined,{style:'currency',currency:'EUR'})}</td></tr>`).join('');
  wrap.innerHTML = `<table><thead><tr><th>Produit</th><th>Zone</th><th>Qté</th><th>Unité</th><th>Valeur</th></tr></thead><tbody>${tr}</tbody></table>`;
}

showRoute('home'); loadDashboard();
