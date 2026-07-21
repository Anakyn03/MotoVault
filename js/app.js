/* ============================================================ DATA ============================================================ */
const bikes = [
  {id:1, brand:'Royal Enfield', name:'Himalayan 452', cat:'Adventure', price:2.98, mileage:30, cc:452, power:40, torque:40, weight:196, seat:825, tank:17, abs:true, tc:true, qs:false, bt:true, rating:4.5, color:'#FF6A00',
    power_curve:[10,18,26,33,38,40,39], torque_curve:[22,30,36,39,40,38,34], ownership:[8200,9100,7600,10200,8800,9600]},
  {id:2, brand:'KTM', name:'390 Adventure', cat:'Adventure', price:3.59, mileage:26, cc:373, power:43, torque:37, weight:173, seat:855, tank:14.5, abs:true, tc:true, qs:true, bt:true, rating:4.6, color:'#00E5FF',
    power_curve:[12,22,30,37,41,43,42], torque_curve:[20,28,33,36,37,36,32], ownership:[9200,10100,8600,11200,9800,10600]},
  {id:3, brand:'Kawasaki', name:'Ninja 300', cat:'Sports', price:3.44, mileage:24, cc:296, power:39, torque:27, weight:172, seat:785, tank:17, abs:true, tc:false, qs:false, bt:false, rating:4.3, color:'#FF6A00',
    power_curve:[8,16,24,31,36,39,37], torque_curve:[14,19,23,26,27,26,23], ownership:[9800,10400,9200,11800,10200,11000]},
  {id:4, brand:'Ducati', name:'Panigale V2', cat:'Sports', price:18.5, mileage:16, cc:955, power:155, torque:104, weight:200, seat:840, tank:17, abs:true, tc:true, qs:true, bt:true, rating:4.8, color:'#FF3B3B',
    power_curve:[30,60,90,120,140,155,150], torque_curve:[50,70,88,98,104,100,90], ownership:[22000,26000,19000,31000,24000,27000]},
  {id:5, brand:'Harley-Davidson', name:'Iron 883', cat:'Cruiser', price:10.8, mileage:18, cc:883, power:50, torque:70, weight:256, seat:720, tank:12.5, abs:true, tc:false, qs:false, bt:false, rating:4.4, color:'#FFC53D',
    power_curve:[15,25,35,44,48,50,48], torque_curve:[40,55,65,69,70,66,58], ownership:[15200,17400,13600,19800,16200,17800]},
  {id:6, brand:'Honda', name:'Africa Twin', cat:'Touring', price:17.9, mileage:19, cc:1084, power:101, torque:109, weight:226, seat:850, tank:18.8, abs:true, tc:true, qs:true, bt:true, rating:4.7, color:'#3ECF8E',
    power_curve:[25,45,65,85,95,101,98], torque_curve:[60,80,95,105,109,105,95], ownership:[19800,22600,17400,27200,21000,23400]},
  {id:7, brand:'BMW', name:'R 1250 GS', cat:'Touring', price:21.5, mileage:17, cc:1254, power:136, torque:143, weight:249, seat:850, tank:20, abs:true, tc:true, qs:true, bt:true, rating:4.8, color:'#00E5FF',
    power_curve:[30,55,80,110,128,136,132], torque_curve:[70,95,118,135,143,138,125], ownership:[24500,28000,21200,33500,26000,29200]},
  {id:8, brand:'Ather', name:'450X', cat:'Electric', price:1.55, mileage:0, cc:0, power:8.5, torque:26, weight:108, seat:765, tank:0, abs:false, tc:true, qs:false, bt:true, rating:4.4, color:'#3ECF8E',
    power_curve:[2,4,6,7,8,8.5,8], torque_curve:[26,26,25,24,22,20,18], ownership:[3200,3600,2800,4200,3400,3800]},
  {id:9, brand:'Vespa', name:'SXL 150', cat:'Scooter', price:1.35, mileage:38, cc:149, power:10.5, torque:11.6, weight:117, seat:790, tank:8, abs:true, tc:false, qs:false, bt:false, rating:4.2, color:'#FF8A3D',
    power_curve:[3,5,7,9,10,10.5,10], torque_curve:[5,8,10,11,11.6,11,9], ownership:[4200,4800,3900,5400,4600,5000]},
  {id:10, brand:'Yamaha', name:'MT-15', cat:'Sports', price:1.68, mileage:29, cc:155, power:18.4, torque:14.1, weight:142, seat:810, tank:10, abs:true, tc:false, qs:false, bt:false, rating:4.3, color:'#FF6A00',
    power_curve:[4,8,12,15,17,18.4,17.5], torque_curve:[7,10,12,13.5,14.1,13.5,12], ownership:[5600,6200,5000,7000,6000,6600]},
];
let activeCategory='All', compareList=[], isLoggedIn=false, isSignup=false;
const fmtPrice = p => p<1 ? `₹${Math.round(p*100000/1000)}K` : `₹${p.toFixed(2)}L`;

/* ============================================================ ROUTER ============================================================ */
function go(id, data){
  // Guest-gating: My Garage requires login, per the Guest vs Logged-in rider requirement
  if(id==='garage' && !isLoggedIn){
    go('login');
    alertAction('Log in to access My Garage');
    return;
  }
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const target = document.getElementById('page-'+id);
  if(target) target.classList.add('active');
  document.querySelectorAll('.nav-link[data-nav]').forEach(n=>{
    const match = n.dataset.nav===id;
    n.classList.toggle('active', match);
    if(match) n.setAttribute('aria-current','page'); else n.removeAttribute('aria-current');
  });
  window.scrollTo({top:0, behavior:'smooth'});
  closeMobileMenu();
  if(id==='explore') renderBikeGrid(true);
  if(id==='details' && data) renderDetails(data);
  if(id==='compare') renderCompare();
  if(id==='garage') openGarage(currentGarageTab||'overview');
  if(id==='smart') startTelemetry(); else clearInterval(telemetryInterval);
  if(id==='community') renderCommunity();
  if(id==='trip') populateTripBikes();
  if(id==='admin') openAdmin(currentAdminTab||'bikes');
}
function closeMobileMenu(){
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('mobileMenuOverlay').style.display='none';
  document.getElementById('mobileMenuBtn').setAttribute('aria-expanded','false');
}
function toggleMobileMenu(){
  const m=document.getElementById('mobileMenu');
  const open = !m.classList.contains('open');
  m.classList.toggle('open', open);
  document.getElementById('mobileMenuOverlay').style.display = open ? 'block' : 'none';
  document.getElementById('mobileMenuBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
}
/* Brief skeleton before content paints — makes loading state legible instead of an instant jump-cut */
function withSkeleton(containerId, renderFn, cardCount){
  const el = document.getElementById(containerId);
  if(!el) return renderFn();
  el.innerHTML = Array.from({length:cardCount||6}).map(()=>`<div class="skeleton" style="height:230px;"></div>`).join('');
  setTimeout(renderFn, 260);
}
function alertAction(name){
  const t=document.createElement('div');
  t.textContent = name+' — action simulated';
  t.style.cssText='position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:#1D1F23; border:1px solid var(--border-hi); color:#fff; padding:12px 22px; border-radius:100px; z-index:999; font-size:13px; box-shadow:0 10px 30px rgba(0,0,0,.5);';
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),2200);
}

/* ============================================================ HERO COUNTERS + PARTICLES ============================================================ */
function animateCounter(elId, target, suffix){
  let cur=0; const step=Math.max(1,Math.round(target/60));
  const el=document.getElementById(elId);
  const iv=setInterval(()=>{ cur+=step; if(cur>=target){cur=target; clearInterval(iv);} el.innerText=cur.toLocaleString()+(suffix||''); },20);
}
window.addEventListener('load', ()=>{
  animateCounter('statBikes', bikes.length*4+2);
  animateCounter('statRiders', 12406);
  animateCounter('statKm', 284000);
  const field=document.getElementById('particleField');
  for(let i=0;i<28;i++){
    const p=document.createElement('div');
    const s=Math.random()*4+2;
    p.className='particle';
    p.style.width=s+'px'; p.style.height=s+'px';
    p.style.left=Math.random()*100+'%';
    p.style.top=Math.random()*100+'%';
    p.style.animation=`floaty ${4+Math.random()*5}s ease-in-out infinite`;
    p.style.animationDelay=(Math.random()*3)+'s';
    field.appendChild(p);
  }
});
function heroSearchGo(){ go('explore'); document.getElementById('exploreSearch').value=document.getElementById('heroSearch').value; renderBikeGrid(); }

/* ============================================================ EXPLORE / GRID ============================================================ */
function setCategory(cat, el){
  activeCategory=cat;
  document.querySelectorAll('#page-explore .pill').forEach(p=>p.classList.remove('active'));
  el.classList.add('active');
  renderBikeGrid();
}
function resetFilters(){
  document.getElementById('budgetSlider').value=25; document.getElementById('budgetVal').innerText='₹25L';
  document.getElementById('mileSlider').value=0; document.getElementById('mileVal').innerText=0;
  document.getElementById('hpSlider').value=0; document.getElementById('hpVal').innerText=0;
  ['fAbs','fTc','fQs','fBt'].forEach(id=>document.getElementById(id).checked=false);
  document.getElementById('exploreSearch').value='';
  renderBikeGrid();
}
function bikeCardHTML(b, opts){
  opts=opts||{};
  return `
  <div class="card" style="overflow:hidden;">
    <div style="height:150px; background:linear-gradient(135deg, ${b.color}22, #101012); position:relative; display:flex; align-items:center; justify-content:center; cursor:pointer;" onclick="go('details','${b.id}')">
      <svg width="70%" viewBox="0 0 200 100" class="moto-svg"><g stroke="${b.color}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="45" cy="72" r="18"/><circle cx="150" cy="72" r="18"/><path d="M45 72 L85 50 L100 50 L115 72"/><path d="M85 50 L92 32 L108 30"/><path d="M100 50 L112 40 L128 40 L150 72"/><path d="M78 48 L118 48" stroke-width="8"/></g></svg>
      <div style="position:absolute; top:10px; right:10px; background:rgba(0,0,0,0.5); backdrop-filter:blur(6px); padding:4px 10px; border-radius:100px; font-size:11px; display:flex; align-items:center; gap:4px;">⭐ ${b.rating}</div>
      <div style="position:absolute; top:10px; left:10px; background:rgba(0,0,0,0.5); padding:4px 10px; border-radius:100px; font-size:10px; color:var(--muted);">${b.cat}</div>
    </div>
    <div style="padding:18px;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
        <div><div style="font-size:11px; color:var(--muted);">${b.brand}</div><h4 style="margin:2px 0 0; font-size:16px;">${b.name}</h4></div>
        <div class="mono" style="font-weight:700; color:var(--accent);">${fmtPrice(b.price)}</div>
      </div>
      <div style="display:flex; gap:14px; margin:12px 0; font-size:12px; color:var(--muted);">
        <span>${b.mileage>0?b.mileage+' km/l':'Electric'}</span><span>·</span><span>${b.cc>0?b.cc+'cc':b.power+' bhp'}</span><span>·</span><span>${b.weight}kg</span>
      </div>
      <div style="display:flex; gap:8px;">
        ${opts.hideCompare?'':`<button class="btn-ghost" style="flex:1; padding:9px; font-size:12px;" onclick="event.stopPropagation(); toggleCompareFromCard(${b.id})">+ Compare</button>`}
        <button class="btn-accent" style="flex:1; padding:9px; font-size:12px;" onclick="go('details','${b.id}')">View Details</button>
      </div>
    </div>
  </div>`;
}
function toggleCompareFromCard(id){
  if(!compareList.includes(id)){
    if(compareList.length>=4){ alertAction('Max 4 bikes for comparison'); return; }
    compareList.push(id);
  }
  alertAction('Added to compare — '+bikes.find(b=>b.id===id).name);
}
function renderBikeGrid(useSkeleton){
  if(useSkeleton){ withSkeleton('bikeGrid', ()=>renderBikeGrid(false), 6); return; }
  const q=(document.getElementById('exploreSearch')?.value||'').toLowerCase();
  const budget=parseFloat(document.getElementById('budgetSlider')?.value||25);
  const minMile=parseFloat(document.getElementById('mileSlider')?.value||0);
  const minHp=parseFloat(document.getElementById('hpSlider')?.value||0);
  const fAbs=document.getElementById('fAbs')?.checked, fTc=document.getElementById('fTc')?.checked, fQs=document.getElementById('fQs')?.checked, fBt=document.getElementById('fBt')?.checked;
  let list = bikes.filter(b=>{
    if(activeCategory!=='All' && b.cat!==activeCategory) return false;
    if(q && !(b.brand+' '+b.name+' '+b.cc).toLowerCase().includes(q)) return false;
    if(b.price>budget) return false;
    if(b.mileage<minMile) return false;
    if(b.power<minHp) return false;
    if(fAbs && !b.abs) return false;
    if(fTc && !b.tc) return false;
    if(fQs && !b.qs) return false;
    if(fBt && !b.bt) return false;
    return true;
  });
  const sort=document.getElementById('sortSelect')?.value;
  if(sort==='priceLow') list.sort((a,b)=>a.price-b.price);
  if(sort==='priceHigh') list.sort((a,b)=>b.price-a.price);
  if(sort==='mileage') list.sort((a,b)=>b.mileage-a.mileage);
  if(sort==='power') list.sort((a,b)=>b.power-a.power);
  document.getElementById('resultCount').innerText=list.length+' results';
  document.getElementById('bikeGrid').innerHTML = list.map(b=>bikeCardHTML(b)).join('') || `<div style="grid-column:1/-1; text-align:center; color:var(--muted); padding:40px;">No bikes match these filters.</div>`;
}

/* ============================================================ BIKE DETAILS ============================================================ */
let currentTab='overview';
function renderDetails(id){
  const b = bikes.find(x=>x.id==id) || bikes[0];
  currentTab='overview';
  document.getElementById('detailsRoot').innerHTML = `
    <div style="display:flex; gap:8px; font-size:13px; color:var(--muted); margin-bottom:18px;">
      <a onclick="go('explore')" style="cursor:pointer;">Explore Bikes</a> / <span>${b.name}</span>
    </div>
    <div style="display:grid; grid-template-columns:1.1fr 1fr; gap:32px; margin-bottom:36px;">
      <div>
        <div class="card" style="height:340px; background:linear-gradient(135deg, ${b.color}22, #101012); display:flex; align-items:center; justify-content:center; margin-bottom:12px;">
          <svg width="75%" viewBox="0 0 200 100" class="moto-svg"><g stroke="${b.color}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="45" cy="72" r="18"/><circle cx="150" cy="72" r="18"/><path d="M45 72 L85 50 L100 50 L115 72"/><path d="M85 50 L92 32 L108 30"/><path d="M100 50 L112 40 L128 40 L150 72"/><path d="M78 48 L118 48" stroke-width="7"/></g></svg>
          <div style="position:absolute; margin-top:130px; font-size:11px; color:var(--muted-2);" class="mono">360° view · drag to rotate</div>
        </div>
        <div style="display:flex; gap:10px;">
          ${[1,2,3,4].map(i=>`<div class="card" style="height:60px; flex:1; background:linear-gradient(135deg, ${b.color}${i*3+10}, #101012);"></div>`).join('')}
        </div>
      </div>
      <div>
        <div style="font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:.1em;">${b.brand}</div>
        <h1 class="display" style="font-size:clamp(1.8rem,3vw,2.4rem); margin:6px 0 12px;">${b.name}</h1>
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:18px;">
          <span style="color:var(--warning);">${'★'.repeat(Math.round(b.rating))}${'☆'.repeat(5-Math.round(b.rating))}</span>
          <span style="color:var(--muted); font-size:13px;">${b.rating} (2,410 owner reviews)</span>
        </div>
        <div class="mono display" style="font-size:32px; font-weight:800; color:var(--accent); margin-bottom:20px;">${fmtPrice(b.price)} <span style="font-size:13px; color:var(--muted-2); font-weight:400;">ex-showroom</span></div>
        <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:12px; margin-bottom:24px;">
          <div class="card" style="padding:14px;"><div style="font-size:11px; color:var(--muted);">Mileage</div><div class="mono" style="font-weight:700; font-size:16px;">${b.mileage>0?b.mileage+' km/l':'—'}</div></div>
          <div class="card" style="padding:14px;"><div style="font-size:11px; color:var(--muted);">Engine</div><div class="mono" style="font-weight:700; font-size:16px;">${b.cc>0?b.cc+'cc':'Electric'}</div></div>
          <div class="card" style="padding:14px;"><div style="font-size:11px; color:var(--muted);">Power</div><div class="mono" style="font-weight:700; font-size:16px;">${b.power} bhp</div></div>
          <div class="card" style="padding:14px;"><div style="font-size:11px; color:var(--muted);">Weight</div><div class="mono" style="font-weight:700; font-size:16px;">${b.weight} kg</div></div>
        </div>
        <div style="display:flex; gap:10px;">
          <button class="btn-accent" style="flex:1;" onclick="alertAction('Added to Garage')">Add to Garage</button>
          <button class="btn-ghost" style="flex:1;" onclick="toggleCompareFromCard(${b.id})">+ Compare</button>
        </div>
      </div>
    </div>

    <div class="scrollx" style="display:flex; gap:22px; border-bottom:1px solid var(--border); margin-bottom:24px;" id="detailTabs" role="tablist" aria-label="Bike specification sections">
      ${['overview','engine','dimensions','performance','electronics','comfort','service','issues','cost','accessories','reviews'].map(t=>
        `<button class="tab-btn ${t==='overview'?'active':''}" role="tab" aria-selected="${t==='overview'}" data-tab="${t}" onclick="setDetailTab('${t}', ${b.id})">${t.charAt(0).toUpperCase()+t.slice(1)}</button>`).join('')}
    </div>
    <div id="detailTabContent"></div>
  `;
  renderDetailTab('overview', b);
}
function setDetailTab(tab, id){
  currentTab=tab;
  document.querySelectorAll('#detailTabs .tab-btn').forEach(t=>{
    const active=t.dataset.tab===tab;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', active ? 'true':'false');
  });
  renderDetailTab(tab, bikes.find(x=>x.id==id));
}
function renderDetailTab(tab, b){
  const el = document.getElementById('detailTabContent');
  const specRow = (label,val) => `<div style="display:flex; justify-content:space-between; padding:12px 0; border-bottom:1px solid var(--border); font-size:14px;"><span style="color:var(--muted);">${label}</span><span class="mono" style="font-weight:600;">${val}</span></div>`;
  if(tab==='overview'){
    el.innerHTML = `<div style="color:var(--muted); line-height:1.8; margin-bottom:20px;">The ${b.brand} ${b.name} is a ${b.cat.toLowerCase()} motorcycle built around a ${b.cc>0?b.cc+'cc engine':'electric powertrain'} producing ${b.power} bhp. Riders consistently note its balance of everyday usability and long-distance comfort within the ${b.cat} segment.</div>
      <div style="max-width:520px;">${specRow('Category', b.cat)}${specRow('Seat Height', b.seat+' mm')}${specRow('Fuel Tank', b.tank>0?b.tank+' L':'N/A')}${specRow('ABS', b.abs?'Yes':'No')}${specRow('Traction Control', b.tc?'Yes':'No')}${specRow('Quick Shifter', b.qs?'Yes':'No')}${specRow('Bluetooth', b.bt?'Yes':'No')}</div>`;
  } else if(tab==='engine' || tab==='performance'){
    el.innerHTML = `<div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
      <div class="card" style="padding:20px;"><h4 style="margin:0 0 12px; font-size:14px;">Power Curve (bhp)</h4><canvas id="chartPower"></canvas></div>
      <div class="card" style="padding:20px;"><h4 style="margin:0 0 12px; font-size:14px;">Torque Curve (Nm)</h4><canvas id="chartTorque"></canvas></div>
    </div>`;
    setTimeout(()=>{
      new Chart(document.getElementById('chartPower'), {type:'line', data:{labels:['2k','4k','6k','8k','9k','10k','11k'], datasets:[{data:b.power_curve, borderColor:'#FF6A00', backgroundColor:'rgba(255,106,0,0.15)', fill:true, tension:.4, pointRadius:0}]}, options:baseChartOpts()});
      new Chart(document.getElementById('chartTorque'), {type:'line', data:{labels:['2k','4k','6k','8k','9k','10k','11k'], datasets:[{data:b.torque_curve, borderColor:'#00E5FF', backgroundColor:'rgba(0,229,255,0.15)', fill:true, tension:.4, pointRadius:0}]}, options:baseChartOpts()});
    },30);
  } else if(tab==='dimensions'){
    el.innerHTML = `<div style="max-width:520px;">${specRow('Weight', b.weight+' kg')}${specRow('Seat Height', b.seat+' mm')}${specRow('Fuel Tank Capacity', b.tank+' L')}${specRow('Ground Clearance', '210 mm')}${specRow('Wheelbase', '1465 mm')}</div>`;
  } else if(tab==='electronics'){
    el.innerHTML = `<div style="max-width:520px;">${specRow('ABS', b.abs?'Dual-channel':'Not available')}${specRow('Traction Control', b.tc?'Yes, switchable':'Not available')}${specRow('Quick Shifter', b.qs?'Yes, bi-directional':'Not available')}${specRow('Bluetooth Connectivity', b.bt?'Yes, app-enabled':'Not available')}${specRow('Ride Modes', b.tc?'Road / Off-road / Rain':'Standard only')}</div>`;
  } else if(tab==='comfort'){
    el.innerHTML = `<div style="max-width:520px;">${specRow('Seat Type', 'Split, foam cushioned')}${specRow('Windscreen', b.cat==='Touring'||b.cat==='Adventure'?'Adjustable':'Fixed')}${specRow('Suspension Travel (F/R)', '200mm / 200mm')}${specRow('Heated Grips', b.cat==='Touring'?'Optional':'Not available')}</div>`;
  } else if(tab==='service'){
    el.innerHTML = `<div style="max-width:600px; color:var(--muted); line-height:2;">Recommended service interval: every 6,000 km or 6 months. First free service at 500 km. Extended warranty available up to 5 years / 70,000 km. Roadside assistance included for first year.</div>`;
  } else if(tab==='issues'){
    el.innerHTML = `<div style="max-width:600px;">
      <div class="card" style="padding:16px; margin-bottom:12px; border-left:3px solid var(--warning);"><b>Clutch plate wear</b><div style="color:var(--muted); font-size:13px; margin-top:4px;">Reported by ~4% of owners past 25,000 km. Covered under extended warranty.</div></div>
      <div class="card" style="padding:16px; border-left:3px solid var(--warning);"><b>Minor electrical connector corrosion</b><div style="color:var(--muted); font-size:13px; margin-top:4px;">More common in high-humidity regions; dealer inspection recommended annually.</div></div>
    </div>`;
  } else if(tab==='cost'){
    el.innerHTML = `<div class="card" style="padding:20px; max-width:700px;"><h4 style="margin:0 0 12px; font-size:14px;">Ownership Cost — last 6 services (₹)</h4><canvas id="chartOwn"></canvas></div>`;
    setTimeout(()=>{
      new Chart(document.getElementById('chartOwn'), {type:'bar', data:{labels:['S1','S2','S3','S4','S5','S6'], datasets:[{data:b.ownership, backgroundColor:'#FF6A00', borderRadius:6}]}, options:baseChartOpts()});
    },30);
  } else if(tab==='accessories'){
    el.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(160px,1fr)); gap:14px;">
      ${['Saddle bags','Crash guards','Touring windscreen','Alloy skid plate','Phone mount','Auxiliary lights'].map(a=>`<div class="card" style="padding:16px; text-align:center; font-size:13px;">${a}</div>`).join('')}
    </div>`;
  } else if(tab==='reviews'){
    el.innerHTML = `<div style="display:flex; flex-direction:column; gap:14px; max-width:640px;">
      ${[['Aditya M.','Owned it for 14 months, tackled two Himalayan passes without issue.'],['Priya K.','Comfortable for daily commute and weekend touring both.'],['Sameer J.','Service costs are reasonable, dealer network could be wider.']].map(r=>`
      <div class="card" style="padding:18px;"><div style="display:flex; justify-content:space-between; margin-bottom:6px;"><b style="font-size:14px;">${r[0]}</b><span style="color:var(--warning); font-size:13px;">★★★★☆</span></div><div style="color:var(--muted); font-size:13px; line-height:1.6;">${r[1]}</div></div>`).join('')}
    </div>`;
  }
}
function baseChartOpts(){
  return {responsive:true, maintainAspectRatio:true, plugins:{legend:{display:false}}, scales:{x:{ticks:{color:'#ADB0B8', font:{size:10}}, grid:{color:'rgba(255,255,255,0.05)'}}, y:{ticks:{color:'#ADB0B8', font:{size:10}}, grid:{color:'rgba(255,255,255,0.05)'}}}};
}

/* ============================================================ COMPARE ============================================================ */
function renderCompare(){
  const slots = document.getElementById('compareSlots');
  slots.innerHTML='';
  for(let i=0;i<4;i++){
    const id=compareList[i];
    const b=bikes.find(x=>x.id===id);
    slots.innerHTML += b ? `
      <div class="card" style="padding:16px; text-align:center; position:relative;">
        <button onclick="removeCompare(${b.id})" style="position:absolute; top:8px; right:10px; background:none; border:none; color:var(--muted); font-size:16px;">×</button>
        <div style="height:60px; display:flex; align-items:center; justify-content:center;"><svg width="60" viewBox="0 0 200 100"><g stroke="${b.color}" stroke-width="5" fill="none" stroke-linecap="round"><circle cx="45" cy="72" r="18"/><circle cx="150" cy="72" r="18"/><path d="M45 72 L85 50 L100 50 L115 72"/></g></svg></div>
        <div style="font-size:13px; font-weight:600; margin-top:6px;">${b.name}</div>
        <div class="mono" style="font-size:12px; color:var(--accent);">${fmtPrice(b.price)}</div>
      </div>` : `
      <div class="card" style="padding:16px; text-align:center; border:1px dashed var(--border-hi); display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:130px; cursor:pointer;" onclick="openPicker()">
        <div style="font-size:24px; color:var(--muted-2);">+</div><div style="font-size:12px; color:var(--muted);">Add bike</div>
      </div>`;
  }
  const out = document.getElementById('compareOutput');
  const list = compareList.map(id=>bikes.find(b=>b.id===id)).filter(Boolean);
  if(list.length<2){
    out.innerHTML = `<div class="card" style="padding:40px; text-align:center; color:var(--muted);">Add at least 2 bikes to see the comparison. <br><button class="btn-accent" style="margin-top:16px;" onclick="openPicker()">Browse bikes</button></div>`;
    return;
  }
  const specs = [
    ['Price (₹L)','price', (v)=>v.toFixed(2), true, 'min'],
    ['Mileage (km/l)','mileage', v=>v, true, 'max'],
    ['Power (bhp)','power', v=>v, true, 'max'],
    ['Torque (Nm)','torque', v=>v, true, 'max'],
    ['Weight (kg)','weight', v=>v, true, 'min'],
    ['Seat Height (mm)','seat', v=>v, true, 'min'],
  ];
  let rows = specs.map(([label,key,fmt,numeric,better])=>{
    const vals = list.map(b=>b[key]);
    const bestVal = better==='max'?Math.max(...vals):Math.min(...vals);
    return `<tr><td style="padding:12px 14px; color:var(--muted); font-size:13px;">${label}</td>${list.map(b=>`<td class="mono" style="padding:12px 14px; text-align:center; font-size:14px; ${b[key]===bestVal?'color:var(--success); font-weight:700;':''}">${fmt(b[key])}${b[key]===bestVal?' ★':''}</td>`).join('')}</tr>`;
  }).join('');
  let boolSpecs=[['ABS','abs'],['Traction Control','tc'],['Quick Shifter','qs'],['Bluetooth','bt']];
  let boolRows = boolSpecs.map(([label,key])=>`<tr><td style="padding:12px 14px; color:var(--muted); font-size:13px;">${label}</td>${list.map(b=>`<td style="padding:12px 14px; text-align:center;">${b[key]?'<span style="color:var(--success);">✓</span>':'<span style="color:var(--muted-2);">—</span>'}</td>`).join('')}</tr>`).join('');
  const winner = list.reduce((a,b)=> (a.power/a.price) > (b.power/b.price) ? a : b);
  out.innerHTML = `
    <div class="card" style="overflow-x:auto; padding:6px; margin-bottom:24px;">
      <table style="width:100%; border-collapse:collapse; min-width:${list.length*140+150}px;">
        <thead><tr><td style="padding:14px;"></td>${list.map(b=>`<td style="padding:14px; text-align:center; font-weight:700; font-size:13px;">${b.name}</td>`).join('')}</tr></thead>
        <tbody>${rows}${boolRows}</tbody>
      </table>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
      <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">Power vs Mileage</h4><canvas id="chartCompareBar"></canvas></div>
      <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">Radar Overview</h4><canvas id="chartRadar"></canvas></div>
    </div>
    <div class="card" style="padding:22px; margin-top:20px; text-align:center; background:linear-gradient(135deg, rgba(255,106,0,0.08), transparent);">
      <div class="section-label">Winner Summary</div>
      <div class="display" style="font-size:20px; margin-top:8px;">${winner.name} offers the best power-to-price ratio in this comparison</div>
    </div>
  `;
  setTimeout(()=>{
    new Chart(document.getElementById('chartCompareBar'), {type:'bar', data:{labels:list.map(b=>b.name), datasets:[
      {label:'Power (bhp)', data:list.map(b=>b.power), backgroundColor:'#FF6A00', borderRadius:6},
      {label:'Mileage (km/l)', data:list.map(b=>b.mileage), backgroundColor:'#00E5FF', borderRadius:6},
    ]}, options:{...baseChartOpts(), plugins:{legend:{labels:{color:'#ADB0B8'}}}}});
    new Chart(document.getElementById('chartRadar'), {type:'radar', data:{labels:['Power','Mileage','Weight (inv)','Torque','Rating x20'], datasets:list.map((b,i)=>({
      label:b.name, data:[b.power, b.mileage, 300-b.weight, b.torque, b.rating*20], borderColor:b.color, backgroundColor:b.color+'22', pointBackgroundColor:b.color
    }))}, options:{plugins:{legend:{labels:{color:'#ADB0B8', font:{size:10}}}}, scales:{r:{angleLines:{color:'rgba(255,255,255,0.08)'}, grid:{color:'rgba(255,255,255,0.08)'}, ticks:{display:false}, pointLabels:{color:'#ADB0B8', font:{size:10}}}}}});
  },30);
}
function removeCompare(id){ compareList=compareList.filter(x=>x!==id); renderCompare(); }
function openPicker(){ go('explore'); alertAction('Tap "+ Compare" on any bike'); }

/* ============================================================ AUTH ============================================================ */
function toggleAuthMode(){
  isSignup=!isSignup;
  document.getElementById('authTitle').innerText = isSignup? 'Create your account':'Welcome back, rider';
  document.getElementById('authSub').innerText = isSignup? 'Join the community of riders':'Log in to access My Garage';
  document.getElementById('authAction').innerText = isSignup? 'Sign up':'Log in';
  document.getElementById('authToggleText').innerText = isSignup? 'Already have an account?':'New to MotoVault?';
}
function doLogin(){
  isLoggedIn=true;
  document.getElementById('navLoginBtn').style.display='none';
  document.getElementById('navAvatar').style.display='flex';
  go('garage');
  alertAction('Logged in as Rohan Sharma');
}

/* ============================================================ GARAGE HUB ============================================================ */
const garageBikes = [
  {id:1, nick:'Storm', b:bikes[1], odo:8420, health:92, fuel:78, lastService:'12 days ago', insurance:'Valid till Mar 2027', reg:'DL 4C AB 1234', alert:null},
  {id:2, nick:'Thunderbird', b:bikes[4], odo:15230, health:76, fuel:40, lastService:'2 months ago', insurance:'Valid till Jan 2027', reg:'DL 8S CD 8890', alert:'Service due in 6 days'},
];
let currentGarageTab='overview';
function openGarage(tab){
  currentGarageTab=tab;
  document.querySelectorAll('.hub-tab').forEach(t=>{
    const active=t.dataset.tab===tab;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', active ? 'true':'false');
  });
  const host=document.getElementById('garageHubContent');
  if(tab==='overview'){
    host.innerHTML = `<div id="garageGrid" style="display:grid; grid-template-columns:repeat(auto-fill,minmax(320px,1fr)); gap:22px;"></div>`;
    renderGarage();
  } else if(tab==='dashboard'){
    host.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:16px; margin-bottom:22px;">
        <div class="card" style="padding:20px;"><div style="color:var(--muted); font-size:12px;">Current Mileage</div><div class="mono display" style="font-size:26px; font-weight:700; margin-top:6px;">32.4 <span style="font-size:13px; color:var(--muted-2);">km/l</span></div></div>
        <div class="card" style="padding:20px;"><div style="color:var(--muted); font-size:12px;">Monthly Fuel Cost</div><div class="mono display" style="font-size:26px; font-weight:700; margin-top:6px;">₹4,280</div></div>
        <div class="card" style="padding:20px;"><div style="color:var(--muted); font-size:12px;">Maintenance Due</div><div class="mono display" style="font-size:26px; font-weight:700; margin-top:6px; color:var(--warning);">6 days</div></div>
        <div class="card" style="padding:20px;"><div style="color:var(--muted); font-size:12px;">Oil Life</div><div class="mono display" style="font-size:26px; font-weight:700; margin-top:6px;">68%</div></div>
      </div>
      <div style="display:grid; grid-template-columns:1.3fr 1fr; gap:20px; margin-bottom:20px;">
        <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">Ride Statistics — Last 6 months</h4><canvas id="chartRides" height="140"></canvas></div>
        <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">Expense Split</h4><canvas id="chartExpensePie" height="140"></canvas></div>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(280px,1fr)); gap:20px;">
        <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">Tyre &amp; Battery Status</h4>
          <div style="display:flex; justify-content:space-around; text-align:center;">
            <div><svg width="70" height="70"><circle cx="35" cy="35" r="30" fill="none" stroke="#232427" stroke-width="7"/><circle class="progress-ring" cx="35" cy="35" r="30" fill="none" stroke="#3ECF8E" stroke-width="7" stroke-dasharray="188" stroke-dashoffset="30" stroke-linecap="round" transform="rotate(-90 35 35)"/></svg><div style="font-size:12px; color:var(--muted); margin-top:6px;">Front Tyre 84%</div></div>
            <div><svg width="70" height="70"><circle cx="35" cy="35" r="30" fill="none" stroke="#232427" stroke-width="7"/><circle class="progress-ring" cx="35" cy="35" r="30" fill="none" stroke="#FFC53D" stroke-width="7" stroke-dasharray="188" stroke-dashoffset="75" stroke-linecap="round" transform="rotate(-90 35 35)"/></svg><div style="font-size:12px; color:var(--muted); margin-top:6px;">Rear Tyre 60%</div></div>
            <div><svg width="70" height="70"><circle cx="35" cy="35" r="30" fill="none" stroke="#232427" stroke-width="7"/><circle class="progress-ring" cx="35" cy="35" r="30" fill="none" stroke="#00E5FF" stroke-width="7" stroke-dasharray="188" stroke-dashoffset="15" stroke-linecap="round" transform="rotate(-90 35 35)"/></svg><div style="font-size:12px; color:var(--muted); margin-top:6px;">Battery 92%</div></div>
          </div>
        </div>
        <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">Upcoming Service</h4>
          <div style="display:flex; flex-direction:column; gap:12px; font-size:13px;">
            <div style="display:flex; justify-content:space-between;"><span>Chain lubrication</span><span class="mono" style="color:var(--warning);">in 2 days</span></div>
            <div style="display:flex; justify-content:space-between;"><span>Oil change</span><span class="mono" style="color:var(--muted);">in 340 km</span></div>
            <div style="display:flex; justify-content:space-between;"><span>Brake pad check</span><span class="mono" style="color:var(--muted);">in 21 days</span></div>
          </div>
        </div>
        <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">Notifications</h4>
          <div style="display:flex; flex-direction:column; gap:12px; font-size:13px; color:var(--muted);">
            <div>🔧 Service reminder set for Himalayan 452</div>
            <div>⛽ Fuel logged — 340 km range added</div>
            <div>🏆 Achievement unlocked: 5,000 km club</div>
          </div>
        </div>
      </div>`;
    setTimeout(renderDashboardCharts,30);
  } else if(tab==='maintenance'){
    host.innerHTML = `<div id="maintTimeline" style="position:relative; padding-left:26px; max-width:760px;"></div>`;
    renderMaintenance();
  } else if(tab==='expenses'){
    host.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:14px; margin-bottom:22px;">
        <div class="card" style="padding:18px;"><div style="font-size:12px; color:var(--muted);">This Month</div><div class="mono" style="font-size:22px; font-weight:700;">₹8,940</div></div>
        <div class="card" style="padding:18px;"><div style="font-size:12px; color:var(--muted);">This Year</div><div class="mono" style="font-size:22px; font-weight:700;">₹71,220</div></div>
        <div class="card" style="padding:18px;"><div style="font-size:12px; color:var(--muted);">Cost / km</div><div class="mono" style="font-size:22px; font-weight:700;">₹2.86</div></div>
        <div class="card" style="padding:18px;"><div style="font-size:12px; color:var(--muted);">Predicted / yr</div><div class="mono" style="font-size:22px; font-weight:700;">₹78,500</div></div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
        <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">Monthly Expenses</h4><canvas id="chartExpBar" height="180"></canvas></div>
        <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">By Category</h4><canvas id="chartExpPie2" height="180"></canvas></div>
      </div>`;
    setTimeout(renderExpenseCharts,30);
  } else if(tab==='history'){
    host.innerHTML = `<div id="rideHistoryList" style="display:flex; flex-direction:column; gap:18px; max-width:900px;"></div>`;
    renderRideHistory();
  }
}
function renderGarage(){
  const grid = document.getElementById('garageGrid');
  if(garageBikes.length===0){
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
      <div style="font-size:32px; margin-bottom:12px;">🏍️</div>
      <h3 style="margin:0 0 8px;">Your garage is empty</h3>
      <p style="margin:0 0 20px;">Add a bike you own to track its odometer, health score, and service history.</p>
      <button class="btn-accent" onclick="addGarageBike()">+ Add your first bike</button>
    </div>`;
    return;
  }
  grid.innerHTML = garageBikes.map(g=>`
    <div class="card" style="padding:0; overflow:hidden;">
      <div style="height:120px; background:linear-gradient(135deg, ${g.b.color}22, #101012); display:flex; align-items:center; justify-content:center; position:relative;">
        <svg width="55%" viewBox="0 0 200 100"><g stroke="${g.b.color}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="45" cy="72" r="18"/><circle cx="150" cy="72" r="18"/><path d="M45 72 L85 50 L100 50 L115 72"/><path d="M85 50 L92 32 L108 30"/><path d="M100 50 L112 40 L128 40 L150 72"/></g></svg>
        ${g.alert?`<div style="position:absolute; top:10px; right:10px; background:rgba(255,90,90,0.15); border:1px solid var(--danger); color:var(--danger); font-size:11px; padding:4px 10px; border-radius:100px;">⚠ ${g.alert}</div>`:''}
      </div>
      <div style="padding:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <div><div style="font-size:12px; color:var(--muted);">${g.b.brand} ${g.b.name}</div><h3 style="margin:2px 0 0; font-size:18px; display:flex; align-items:center; gap:8px;">"${g.nick}" <button aria-label="Rename ${g.nick}" onclick="renameGarageBike(${g.id})" style="background:none; border:none; color:var(--muted-2); font-size:13px; cursor:pointer;">✎</button></h3></div>
          <div style="text-align:right;"><div class="mono" style="font-weight:700;">${g.odo.toLocaleString()} km</div><div style="font-size:11px; color:var(--muted-2);">odometer</div></div>
        </div>
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
          <div style="flex:1; height:6px; background:#232427; border-radius:6px; overflow:hidden;"><div style="width:${g.health}%; height:100%; background:${g.health>80?'#3ECF8E':g.health>60?'#FFC53D':'#FF5A5A'};"></div></div>
          <span class="mono" style="font-size:12px;" aria-hidden="true">${g.health}%</span>
        </div>
        <div style="font-size:11px; color:var(--muted-2); margin-bottom:16px;">Health Score — ${g.health}%${g.health<=60?' (needs attention)':g.health<=80?' (fair)':' (good)'}</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:12px; color:var(--muted); margin-bottom:16px;">
          <div>⛽ Fuel: <b style="color:var(--text);">${g.fuel}%</b></div>
          <div>🛠 Last service: <b style="color:var(--text);">${g.lastService}</b></div>
          <div>📄 Insurance: <b style="color:var(--text); font-size:11px;">${g.insurance}</b></div>
          <div>🔖 Reg: <b style="color:var(--text);">${g.reg}</b></div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-bottom:8px;">
          <button class="pill" style="text-align:center;" onclick="logFuel(${g.id})">Log Fuel</button>
          <button class="pill" style="text-align:center;" onclick="openGarage('history')">Log Ride</button>
          <button class="pill" style="text-align:center;" onclick="openGarage('expenses')">Add Expense</button>
          <button class="pill" style="text-align:center;" onclick="openGarage('maintenance')">Maintenance</button>
          <button class="pill" style="text-align:center;" onclick="openGarage('history')">Trip History</button>
          <button class="pill" style="text-align:center;" onclick="openGarage('dashboard')">Analytics</button>
        </div>
        <button class="pill" style="width:100%; text-align:center; color:var(--danger); border-color:var(--danger);" onclick="removeGarageBike(${g.id})">Remove from Garage</button>
      </div>
    </div>
  `).join('');
}
function addGarageBike(){
  const names = bikes.map(b=>b.brand+' '+b.name).join(', ');
  const choice = prompt('Which bike do you own? Type the exact name.\n\nAvailable: '+names);
  if(!choice) return;
  const match = bikes.find(b=>(b.brand+' '+b.name).toLowerCase()===choice.trim().toLowerCase());
  if(!match){ alertAction('No exact match found — try the full name shown'); return; }
  const nick = prompt('Give it a nickname:', match.name) || match.name;
  const id = garageBikes.length ? Math.max(...garageBikes.map(g=>g.id))+1 : 1;
  garageBikes.push({id, nick, b:match, odo:0, health:100, fuel:100, lastService:'Never', insurance:'Not added', reg:'Not added', alert:null});
  renderGarage(); populateTripBikes(); alertAction(nick+' added to your garage');
}
function renameGarageBike(id){
  const g = garageBikes.find(x=>x.id===id); if(!g) return;
  const nick = prompt('Rename this bike:', g.nick);
  if(!nick) return;
  g.nick = nick; renderGarage(); populateTripBikes();
}
function removeGarageBike(id){
  const g = garageBikes.find(x=>x.id===id); if(!g) return;
  if(!confirm('Remove "'+g.nick+'" from your garage? Its logs and history stay, but it leaves quick access.')) return;
  const idx = garageBikes.findIndex(x=>x.id===id);
  garageBikes.splice(idx,1);
  renderGarage(); populateTripBikes(); alertAction(g.nick+' removed from garage');
}
function logFuel(id){
  const g = garageBikes.find(x=>x.id===id); if(!g) return;
  const val = prompt('New fuel level for "'+g.nick+'" (0–100%):', g.fuel);
  if(val===null) return;
  const n = Math.max(0, Math.min(100, parseInt(val)||g.fuel));
  g.fuel = n; renderGarage(); alertAction('Fuel logged: '+n+'%');
}

/* ============================================================ DASHBOARD CHARTS ============================================================ */
let chartRidesInst, chartExpensePieInst;
function renderDashboardCharts(){
  if(chartRidesInst) chartRidesInst.destroy();
  if(chartExpensePieInst) chartExpensePieInst.destroy();
  const c1=document.getElementById('chartRides'), c2=document.getElementById('chartExpensePie');
  if(!c1||!c2) return;
  chartRidesInst = new Chart(c1, {type:'line', data:{labels:['Feb','Mar','Apr','May','Jun','Jul'], datasets:[{data:[420,680,510,900,760,1120], borderColor:'#FF6A00', backgroundColor:'rgba(255,106,0,0.15)', fill:true, tension:.4}]}, options:baseChartOpts()});
  chartExpensePieInst = new Chart(c2, {type:'doughnut', data:{labels:['Fuel','Service','Insurance','Accessories'], datasets:[{data:[42,26,18,14], backgroundColor:['#FF6A00','#00E5FF','#3ECF8E','#FFC53D'], borderWidth:0}]}, options:{plugins:{legend:{position:'bottom', labels:{color:'#ADB0B8', font:{size:11}}}}}});
}

/* ============================================================ MAINTENANCE ============================================================ */
function renderMaintenance(){
  const items = [
    ['Oil Change','Completed','2 weeks ago', 'success'],
    ['Chain Cleaning & Lube','Completed','5 days ago', 'success'],
    ['Brake Pads Inspection','Due soon','in 6 days', 'warning'],
    ['Coolant Top-up','Completed','1 month ago', 'success'],
    ['Air Filter Replacement','Scheduled','in 18 days', 'muted'],
    ['Spark Plug Check','Completed','2 months ago', 'success'],
    ['Battery Health Check','Overdue','3 days overdue', 'danger'],
    ['Tyre Rotation','Scheduled','in 40 days', 'muted'],
  ];
  const el=document.getElementById('maintTimeline');
  if(!el) return;
  el.innerHTML = `<div style="position:absolute; left:5px; top:6px; bottom:6px; width:2px; background:var(--border);"></div>` + items.map(([title,status,when,tone])=>`
    <div style="position:relative; padding-bottom:26px;">
      <div style="position:absolute; left:-26px; top:4px; width:12px; height:12px; border-radius:50%; background:var(--${tone==='muted'?'muted-2':tone}); box-shadow:0 0 0 4px var(--bg);"></div>
      <div class="card" style="padding:16px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div><div style="font-weight:600; font-size:14px;">${title}</div><div style="font-size:12px; color:var(--muted); margin-top:2px;">${when}</div></div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span style="font-size:11px; padding:4px 10px; border-radius:100px; background:var(--${tone==='muted'?'muted-2':tone})22; color:var(--${tone==='muted'?'muted-2':tone});">${status}</span>
          <button class="pill" onclick="alertAction('Mark Completed')">Mark Done</button>
        </div>
      </div>
    </div>
  `).join('');
}

/* ============================================================ EXPENSES ============================================================ */
function renderExpenseCharts(){
  const c1=document.getElementById('chartExpBar'), c2=document.getElementById('chartExpPie2');
  if(!c1||!c2) return;
  new Chart(c1, {type:'bar', data:{labels:['Feb','Mar','Apr','May','Jun','Jul'], datasets:[{data:[6200,7400,5900,9100,7600,8940], backgroundColor:'#FF6A00', borderRadius:6}]}, options:baseChartOpts()});
  new Chart(c2, {type:'pie', data:{labels:['Fuel','Service','Insurance','Accessories','Repairs','Trips'], datasets:[{data:[32,20,16,10,12,10], backgroundColor:['#FF6A00','#00E5FF','#3ECF8E','#FFC53D','#FF5A5A','#ADB0B8']}]}, options:{plugins:{legend:{position:'bottom', labels:{color:'#ADB0B8', font:{size:10}}}}}});
}

/* ============================================================ TRIP PLANNER ============================================================ */
function populateTripBikes(){
  const sel = document.getElementById('tripBike');
  sel.innerHTML = garageBikes.map((g,i)=>`<option value="${i}">${g.nick} — ${g.b.name}</option>`).join('');
}
// known routes (km) — falls back to a deterministic estimate for anything not in the table, so the same
// start/end always produces the same result instead of re-rolling random numbers on every click
const knownRoutes = {
  'delhi|manali':540, 'delhi|leh':1010, 'delhi|rishikesh':240, 'delhi|spiti':540,
  'mumbai|goa':590, 'mumbai|pune':150, 'pune|goa':460,
  'bengaluru|goa':560, 'bengaluru|ooty':270, 'chennai|pondicherry':170,
};
const cityProfiles = {
  manali:{climate:'cold', temp:'8°C ❄️', terrain:'Mountain — winding', elevation:2650, road:'Fair (landslide-prone in monsoon)'},
  leh:{climate:'cold', temp:'2°C ❄️', terrain:'High-altitude passes', elevation:5200, road:'Fair (snow-dependent)'},
  spiti:{climate:'cold', temp:'6°C ❄️', terrain:'Mountain — remote', elevation:3800, road:'Rough, limited fuel stops'},
  rishikesh:{climate:'mild', temp:'24°C ⛅', terrain:'Foothills', elevation:640, road:'Good'},
  goa:{climate:'coastal', temp:'29°C ☀️', terrain:'Coastal highway', elevation:60, road:'Good'},
  ooty:{climate:'mild', temp:'17°C ⛅', terrain:'Hill station — hairpins', elevation:2240, road:'Good'},
  pondicherry:{climate:'coastal', temp:'30°C ☀️', terrain:'Coastal', elevation:20, road:'Good'},
  pune:{climate:'mild', temp:'26°C ☀️', terrain:'Highway', elevation:560, road:'Good'},
};
function hashDistance(a,b){
  const s=(a+b).toLowerCase();
  let h=0; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0;
  return 180+(h%700); // deterministic 180–880km range for unrecognised city pairs
}
function planTrip(){
  const start=(document.getElementById('tripStart').value||'Start').trim();
  const end=(document.getElementById('tripEnd').value||'Destination').trim();
  const key1=(start+'|'+end).toLowerCase(), key2=(end+'|'+start).toLowerCase();
  const dist = knownRoutes[key1] ?? knownRoutes[key2] ?? hashDistance(start,end);
  const bikeIdx = parseInt(document.getElementById('tripBike').value||0);
  const chosenBike = garageBikes[bikeIdx] ? garageBikes[bikeIdx].b : bikes[0];
  const mileage = chosenBike.mileage>0 ? chosenBike.mileage : 0;
  const fuel = mileage>0 ? (dist/mileage) : 0;
  const cost = mileage>0 ? Math.round(fuel*105) : Math.round(dist*0.35); // flat per-km charging cost estimate for EVs
  const profile = cityProfiles[end.toLowerCase()] || {climate:'mild', temp:'24°C ⛅', terrain:'Highway', elevation:Math.round(dist*0.6), road:'Good'};
  const isCold = profile.climate==='cold', isCoastal = profile.climate==='coastal';
  const checklist = isCold
    ? ['Thermal riding jacket','Insulated gloves','First-aid kit','Tool kit','Extra fuel bottle (limited pumps)']
    : isCoastal
    ? ['Riding jacket','Rain cover','Waterproof boots','First-aid kit','Sunscreen']
    : ['Riding jacket','First-aid kit','Rain cover','Tool kit','Phone mount'];
  document.getElementById('tripOutput').innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); gap:12px; margin-bottom:16px;">
      <div class="card" style="padding:16px;"><div style="font-size:11px; color:var(--muted);">Distance</div><div class="mono" style="font-weight:700; font-size:18px;">${dist} km</div></div>
      <div class="card" style="padding:16px;"><div style="font-size:11px; color:var(--muted);">${mileage>0?'Est. Fuel':'Est. Charge cost'}</div><div class="mono" style="font-weight:700; font-size:18px;">${mileage>0?fuel.toFixed(1)+' L':'—'}</div></div>
      <div class="card" style="padding:16px;"><div style="font-size:11px; color:var(--muted);">${mileage>0?'Fuel Cost':'Charging Cost'}</div><div class="mono" style="font-weight:700; font-size:18px;">₹${cost}</div></div>
      <div class="card" style="padding:16px;"><div style="font-size:11px; color:var(--muted);">Trip Time</div><div class="mono" style="font-weight:700; font-size:18px;">${(dist/(isCold?38:55)).toFixed(1)} hrs</div></div>
      <div class="card" style="padding:16px;"><div style="font-size:11px; color:var(--muted);">Weather at ${end}</div><div class="mono" style="font-weight:700; font-size:18px;">${profile.temp}</div></div>
      <div class="card" style="padding:16px;"><div style="font-size:11px; color:var(--muted);">Road Quality</div><div class="mono" style="font-weight:700; font-size:18px; color:${profile.road==='Good'?'var(--success)':'var(--warning)'};">${profile.road}</div></div>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
      <div class="card" style="padding:18px;"><h4 style="margin:0 0 10px; font-size:13px;">Along the Route — ${start} → ${end}</h4>
        <div style="font-size:13px; color:var(--muted); display:flex; flex-direction:column; gap:8px;">
          <div>⛽ ${Math.max(2,Math.round(dist/90))} petrol pumps identified</div><div>🏨 ${Math.max(1,Math.round(dist/150))} hotels near ${end}</div><div>🔧 ${Math.max(1,Math.round(dist/250))} repair shop(s) on route</div><div>⛰️ Elevation gain: ${profile.elevation.toLocaleString()} m · ${profile.terrain}</div>
        </div>
      </div>
      <div class="card" style="padding:18px;"><h4 style="margin:0 0 10px; font-size:13px;">Packing Checklist ${isCold?'(cold-weather route)':isCoastal?'(coastal route)':''}</h4>
        <div style="font-size:13px; color:var(--muted); display:flex; flex-direction:column; gap:6px;">
          ${checklist.map(i=>`<label style="display:flex; gap:8px; align-items:center;"><input type="checkbox" style="accent-color:var(--accent);"> ${i}</label>`).join('')}
        </div>
      </div>
    </div>
    <button class="btn-accent" style="margin-top:16px;" onclick="alertAction('Trip saved: '+'${start} → ${end}')">Save Trip</button>
  `;
  alertAction('Route planned: '+start+' → '+end);
}

/* ============================================================ RIDE HISTORY ============================================================ */
function renderRideHistory(){
  const rides=[
    ['Delhi → Rishikesh','240 km','58 km/h avg','₹680 fuel','Perfect weekend escape, light traffic till Muzaffarnagar.'],
    ['Mumbai → Goa Coastal','590 km','52 km/h avg','₹1,540 fuel','Coastal roads were stunning, monsoon made a few stretches slippery.'],
    ['City Commute Loop','38 km','34 km/h avg','₹95 fuel','Regular office commute, logged for maintenance tracking.'],
    ['Delhi → Manali','540 km','46 km/h avg','₹1,320 fuel','Hit snowfall near Solang, unforgettable ride.'],
  ];
  document.getElementById('rideHistoryList').innerHTML = rides.map(r=>`
    <div class="card" style="padding:20px; display:flex; gap:18px; flex-wrap:wrap;">
      <div style="width:70px; height:70px; border-radius:14px; background:linear-gradient(135deg,#FF6A0033,#101012); display:flex; align-items:center; justify-content:center; flex-shrink:0;">🛣️</div>
      <div style="flex:1; min-width:200px;">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;"><h4 style="margin:0; font-size:15px;">${r[0]}</h4><span class="mono" style="font-size:12px; color:var(--muted);">${r[2]} · ${r[1]} · ${r[3]}</span></div>
        <p style="color:var(--muted); font-size:13px; margin:8px 0 0;">${r[4]}</p>
      </div>
    </div>`).join('');
}

/* ============================================================ SMART BIKE TELEMETRY ============================================================ */
function gaugeSVG(id, label, value, max, unit, color){
  const pct = Math.min(value/max,1);
  const angle = -120 + pct*240;
  return `
  <div id="${id}">
    <svg width="120" height="90" viewBox="0 0 120 90">
      <path d="M15 80 A50 50 0 1 1 105 80" fill="none" stroke="#232427" stroke-width="8" stroke-linecap="round"/>
      <path d="M15 80 A50 50 0 1 1 105 80" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${pct*220} 220"/>
      <line class="gauge-needle" x1="60" y1="80" x2="60" y2="35" stroke="${color}" stroke-width="3" stroke-linecap="round" transform="rotate(${angle} 60 80)"/>
      <circle cx="60" cy="80" r="5" fill="${color}"/>
    </svg>
    <div class="mono" style="font-size:20px; font-weight:700; margin-top:-6px;">${value}<span style="font-size:11px; color:var(--muted-2);"> ${unit}</span></div>
    <div style="font-size:11px; color:var(--muted); margin-top:2px;">${label}</div>
  </div>`;
}
let telemetryInterval;
function startTelemetry(){
  clearInterval(telemetryInterval);
  const state = {rpm:4200, speed:62, temp:88, fuel:64};
  const targets = {...state};
  const pickTargets = ()=>{
    targets.rpm = Math.round(2200+Math.random()*4500);
    targets.speed = Math.round(30+Math.random()*70);
    targets.temp = Math.round(78+Math.random()*20);
    targets.fuel = Math.max(20, targets.fuel - Math.round(Math.random()*3)); // fuel only trends down, feels real
  };
  const paint = ()=>{
    // ease each value 12% of the remaining distance per frame — smooth drift instead of a jump-cut every tick
    ['rpm','speed','temp','fuel'].forEach(k=> state[k] += (targets[k]-state[k])*0.12);
    document.getElementById('gaugeRPM').innerHTML = gaugeSVG('g1','Engine RPM', Math.round(state.rpm), 9000, 'rpm', '#FF6A00');
    document.getElementById('gaugeSpeed').innerHTML = gaugeSVG('g2','Speed', Math.round(state.speed), 180, 'km/h', '#00E5FF');
    document.getElementById('gaugeTemp').innerHTML = gaugeSVG('g3','Engine Temp', Math.round(state.temp), 120, '°C', state.temp>100?'#FF5A5A':'#3ECF8E');
    document.getElementById('gaugeFuel').innerHTML = gaugeSVG('g4','Fuel Level', Math.round(state.fuel), 100, '%', '#FFC53D');
    document.getElementById('valBattery').innerText=(12.2+Math.sin(Date.now()/4000)*0.3).toFixed(1)+' V';
    document.getElementById('valTyre').innerText=Math.round(27+Math.random()*3)+' / '+Math.round(30+Math.random()*3)+' psi';
    document.getElementById('valLean').innerText=Math.round(Math.abs(Math.sin(Date.now()/1500))*28)+'°';
  };
  paint();
  pickTargets();
  telemetryInterval=setInterval(()=>{ paint(); if(Math.random()<0.35) pickTargets(); }, 220);
}

/* ============================================================ COMMUNITY (shared state — moderated from Admin Panel) ============================================================ */
const communityPosts = [
  {id:1, cat:'Ride Story', title:'Leh-Ladakh on a Himalayan 452', body:'Just wrapped up 9 days across Khardung La and Pangong. AMA!', author:'Arjun V.', time:'2h ago', likes:134, status:'published'},
  {id:2, cat:'Travel Blog', title:'Coastal Karnataka in monsoon', body:'Route notes, homestays, and fuel stop guide for the Gokarna stretch.', author:'Meera S.', time:'5h ago', likes:89, status:'published'},
  {id:3, cat:'Bike Build', title:'Cafe racer build — Yamaha RX100', body:'Six month restoration project, finally on the road.', author:'Kabir R.', time:'1d ago', likes:212, status:'published'},
  {id:4, cat:'Question', title:'Best tyres for wet Mumbai roads?', body:'Switching from stock, looking for owner recommendations.', author:'Neha T.', time:'1d ago', likes:47, status:'published'},
  {id:5, cat:'Event', title:'Group ride: Delhi to Spiti — Aug 15', body:'Open to 20 riders, intermediate off-road experience needed.', author:'Riders Collective', time:'2d ago', likes:301, status:'published'},
  {id:6, cat:'Ride Story', title:'First solo tour — Pune to Goa', body:'Nervous but did it. Sharing what I wish I knew before leaving.', author:'Farhan A.', time:'3d ago', likes:156, status:'published'},
  {id:7, cat:'Question', title:'Anyone selling a used exhaust for MT-15?', body:'Looking for a slip-on, Delhi NCR preferred.', author:'unknown_user22', time:'4h ago', likes:2, status:'flagged'},
];
let communityFilter='All';
function setCommunityFilter(cat, el){
  communityFilter=cat;
  document.querySelectorAll('#page-community .pill').forEach(p=>p.classList.remove('active'));
  el.classList.add('active');
  renderCommunity();
}
function renderCommunity(){
  const list = communityPosts.filter(p=> p.status==='published' && (communityFilter==='All' || p.cat===communityFilter));
  const grid = document.getElementById('communityGrid');
  if(list.length===0){ grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No posts in this category yet.</div>`; return; }
  grid.innerHTML = list.map(p=>`
    <div class="card" style="padding:20px;">
      <span class="pill" style="display:inline-block; margin-bottom:12px; font-size:11px; padding:5px 12px; cursor:default;">${p.cat}</span>
      <h4 style="margin:0 0 8px; font-size:15px;">${p.title}</h4>
      <p style="color:var(--muted); font-size:13px; line-height:1.6; margin:0 0 16px;">${p.body}</p>
      <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--muted-2);">
        <span>${p.author} · ${p.time}</span><span>❤️ ${p.likes}</span>
      </div>
    </div>`).join('');
}

/* ============================================================ ADMIN PANEL ============================================================ */
const adminUsers = [
  {id:1, name:'Rohan Sharma', email:'rohan.s@mail.com', role:'Admin', joined:'Mar 2022', status:'active'},
  {id:2, name:'Arjun V.', email:'arjun.v@mail.com', role:'Rider', joined:'Jun 2023', status:'active'},
  {id:3, name:'Meera S.', email:'meera.s@mail.com', role:'Rider', joined:'Jan 2024', status:'active'},
  {id:4, name:'unknown_user22', email:'uu22@mail.com', role:'Rider', joined:'Jul 2026', status:'flagged'},
  {id:5, name:'Kabir R.', email:'kabir.r@mail.com', role:'Moderator', joined:'Sep 2022', status:'active'},
];
const serviceCenters = [
  {id:1, name:'RE Service Hub', city:'New Delhi', services:'Oil, brakes, diagnostics', partnered:true},
  {id:2, name:'KTM PowerHouse', city:'Gurugram', services:'Full service, ECU tuning', partnered:true},
  {id:3, name:'Metro Multi-brand Garage', city:'Mumbai', services:'Tyres, general repair', partnered:false},
  {id:4, name:'Himalayan Motorworks', city:'Manali', services:'Adventure bike specialist', partnered:true},
];
let currentAdminTab='bikes';
function openAdmin(tab){
  currentAdminTab=tab;
  document.querySelectorAll('#page-admin .hub-tab').forEach(t=>{
    const active=t.dataset.atab===tab;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', active?'true':'false');
  });
  const host = document.getElementById('adminContent');
  const tableWrap = (headHtml, rowsHtml) => `<div class="card" style="overflow-x:auto; padding:6px;"><table style="width:100%; border-collapse:collapse; min-width:560px;"><thead><tr>${headHtml}</tr></thead><tbody>${rowsHtml}</tbody></table></div>`;
  const th = t => `<td style="padding:14px; font-size:12px; color:var(--muted); text-align:left; border-bottom:1px solid var(--border);">${t}</td>`;
  const td = t => `<td style="padding:14px; font-size:13px; border-bottom:1px solid var(--border);">${t}</td>`;

  if(tab==='bikes'){
    host.innerHTML = `<div style="display:flex; justify-content:space-between; margin-bottom:16px;"><div style="color:var(--muted); font-size:13px;">${bikes.length} bikes in catalogue</div><button class="btn-accent" style="font-size:13px; padding:9px 18px;" onclick="adminAddBike()">+ Add Bike</button></div>` +
      tableWrap(
        th('Brand')+th('Model')+th('Category')+th('Price (₹L)')+th('Power (bhp)')+th(''),
        bikes.map(b=>`<tr>${td(b.brand)}${td('<b>'+b.name+'</b>')}${td(b.cat)}${td('<span class="mono">'+b.price.toFixed(2)+'</span>')}${td('<span class="mono">'+b.power+'</span>')}${td(`<button class="pill" onclick="adminEditBike(${b.id})">Edit</button> <button class="pill" style="color:var(--danger); border-color:var(--danger);" onclick="adminDeleteBike(${b.id})">Delete</button>`)}</tr>`).join('')
      );
  } else if(tab==='users'){
    host.innerHTML = tableWrap(
      th('Name')+th('Email')+th('Role')+th('Joined')+th('Status')+th(''),
      adminUsers.map(u=>`<tr>${td(u.name)}${td('<span class="mono" style="font-size:12px;">'+u.email+'</span>')}${td(u.role)}${td(u.joined)}${td(`<span style="font-size:11px; padding:3px 10px; border-radius:100px; background:var(--${u.status==='active'?'success':'danger'})22; color:var(--${u.status==='active'?'success':'danger'});">${u.status}</span>`)}${td(`<button class="pill" onclick="adminToggleUser(${u.id})">${u.status==='active'?'Suspend':'Reactivate'}</button>`)}</tr>`).join('')
    );
  } else if(tab==='brands'){
    const counts={};
    bikes.forEach(b=>{ counts[b.brand]=(counts[b.brand]||0)+1; });
    host.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:16px;">` +
      Object.entries(counts).map(([brand,count])=>`<div class="card" style="padding:20px;"><h4 style="margin:0 0 6px; font-size:15px;">${brand}</h4><div style="color:var(--muted); font-size:13px;">${count} model${count>1?'s':''} listed</div></div>`).join('') + `</div>`;
  } else if(tab==='reviews'){
    const reviews=[
      {id:1,bike:'Himalayan 452',author:'Aditya M.',rating:5,status:'published'},
      {id:2,bike:'390 Adventure',author:'Priya K.',rating:4,status:'published'},
      {id:3,bike:'Iron 883',author:'anon_rider9',rating:1,status:'pending'},
    ];
    host.innerHTML = tableWrap(
      th('Bike')+th('Author')+th('Rating')+th('Status')+th(''),
      reviews.map(r=>`<tr id="rev-${r.id}">${td(r.bike)}${td(r.author)}${td('★'.repeat(r.rating))}${td(`<span style="font-size:11px; padding:3px 10px; border-radius:100px; background:var(--${r.status==='published'?'success':'warning'})22; color:var(--${r.status==='published'?'success':'warning'});">${r.status}</span>`)}${td(r.status==='pending'?`<button class="pill" onclick="adminApproveReview(${r.id})">Approve</button> <button class="pill" style="color:var(--danger); border-color:var(--danger);" onclick="adminRejectReview(${r.id})">Reject</button>`:'—')}</tr>`).join('')
    );
  } else if(tab==='community'){
    host.innerHTML = tableWrap(
      th('Title')+th('Author')+th('Category')+th('Status')+th(''),
      communityPosts.map(p=>`<tr id="post-${p.id}">${td(p.title)}${td(p.author)}${td(p.cat)}${td(`<span style="font-size:11px; padding:3px 10px; border-radius:100px; background:var(--${p.status==='published'?'success':'danger'})22; color:var(--${p.status==='published'?'success':'danger'});">${p.status}</span>`)}${td(`<button class="pill" onclick="adminModeratePost(${p.id},'published')">Publish</button> <button class="pill" style="color:var(--danger); border-color:var(--danger);" onclick="adminModeratePost(${p.id},'removed')">Remove</button>`)}</tr>`).join('')
    );
  } else if(tab==='service'){
    host.innerHTML = `<div style="display:flex; justify-content:flex-end; margin-bottom:16px;"><button class="btn-accent" style="font-size:13px; padding:9px 18px;" onclick="adminAddService()">+ Add Center</button></div>` +
      tableWrap(
        th('Name')+th('City')+th('Services')+th('Partnered')+th(''),
        serviceCenters.map(s=>`<tr>${td(s.name)}${td(s.city)}${td(s.services)}${td(s.partnered?'✓':'—')}${td(`<button class="pill" style="color:var(--danger); border-color:var(--danger);" onclick="adminDeleteService(${s.id})">Remove</button>`)}</tr>`).join('')
      );
  } else if(tab==='analytics'){
    host.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:14px; margin-bottom:20px;">
        <div class="card" style="padding:18px;"><div style="font-size:12px; color:var(--muted);">Total Bikes</div><div class="mono" style="font-size:22px; font-weight:700;">${bikes.length}</div></div>
        <div class="card" style="padding:18px;"><div style="font-size:12px; color:var(--muted);">Registered Users</div><div class="mono" style="font-size:22px; font-weight:700;">${adminUsers.length}</div></div>
        <div class="card" style="padding:18px;"><div style="font-size:12px; color:var(--muted);">Community Posts</div><div class="mono" style="font-size:22px; font-weight:700;">${communityPosts.length}</div></div>
        <div class="card" style="padding:18px;"><div style="font-size:12px; color:var(--muted);">Service Centers</div><div class="mono" style="font-size:22px; font-weight:700;">${serviceCenters.length}</div></div>
      </div>
      <div class="card" style="padding:22px;"><h4 style="margin:0 0 14px; font-size:14px;">Bikes by Category</h4><canvas id="chartAdminCat"></canvas></div>`;
    setTimeout(()=>{
      const counts={};
      bikes.forEach(b=>{ counts[b.cat]=(counts[b.cat]||0)+1; });
      new Chart(document.getElementById('chartAdminCat'), {type:'bar', data:{labels:Object.keys(counts), datasets:[{data:Object.values(counts), backgroundColor:'#FF6A00', borderRadius:6}]}, options:baseChartOpts()});
    },30);
  }
}
function adminAddBike(){
  const name = prompt('New bike model name:');
  if(!name) return;
  const id = Math.max(...bikes.map(b=>b.id))+1;
  bikes.push({id, brand:'New Brand', name, cat:'Sports', price:2.5, mileage:25, cc:200, power:20, torque:18, weight:150, seat:800, tank:14, abs:true, tc:false, qs:false, bt:false, rating:4.0, color:'#FF6A00', power_curve:[5,10,15,18,20,20,19], torque_curve:[10,13,16,18,18,17,15], ownership:[6000,6500,5800,7000,6200,6800]});
  openAdmin('bikes'); alertAction('Bike added: '+name);
}
function adminEditBike(id){
  const b = bikes.find(x=>x.id===id); if(!b) return;
  const price = prompt('New price for '+b.name+' (₹L):', b.price);
  if(price===null) return;
  b.price = parseFloat(price)||b.price;
  openAdmin('bikes'); alertAction('Updated '+b.name);
}
function adminDeleteBike(id){
  const b=bikes.find(x=>x.id===id);
  if(!confirm('Delete '+b.name+' from the catalogue? This cannot be undone.')) return;
  const idx=bikes.findIndex(x=>x.id===id);
  bikes.splice(idx,1);
  openAdmin('bikes'); alertAction('Deleted '+b.name);
}
function adminToggleUser(id){
  const u=adminUsers.find(x=>x.id===id);
  u.status = u.status==='active' ? 'suspended' : 'active';
  openAdmin('users'); alertAction(u.name+' is now '+u.status);
}
function adminApproveReview(id){ document.getElementById('rev-'+id).remove(); alertAction('Review approved'); }
function adminRejectReview(id){ document.getElementById('rev-'+id).remove(); alertAction('Review rejected'); }
function adminModeratePost(id, status){
  const p=communityPosts.find(x=>x.id===id);
  p.status=status;
  openAdmin('community'); alertAction((status==='published'?'Published: ':'Removed: ')+p.title);
}
function adminAddService(){
  const name=prompt('Service center name:'); if(!name) return;
  const city=prompt('City:','New Delhi')||'New Delhi';
  serviceCenters.push({id:Math.max(...serviceCenters.map(s=>s.id))+1, name, city, services:'General service', partnered:false});
  openAdmin('service'); alertAction('Added '+name);
}
function adminDeleteService(id){
  const idx=serviceCenters.findIndex(s=>s.id===id);
  serviceCenters.splice(idx,1);
  openAdmin('service'); alertAction('Service center removed');
}

/* ============================================================ INIT ============================================================ */
renderBikeGrid();
