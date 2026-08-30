/* ===========================================================
   NEON SMP — shared script
   =========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initParticles();
  initReveal();
  initTilt();
  initRipple();
  initCopy();
  initAccordion();
  initTabs();
  initPriceTabs();
  initStatusCard();
});

/* ---------------- Mobile nav ---------------- */
function initNav(){
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if(!toggle || !links) return;
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

  // active link highlighting
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === path) a.classList.add('active');
  });
}

/* ---------------- Background particles ---------------- */
function initParticles(){
  const canvas = document.getElementById('particle-field');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  function makeParticles(){
    const count = Math.min(60, Math.floor((w*h)/28000));
    particles = Array.from({length: count}, () => ({
      x: Math.random()*w,
      y: Math.random()*h,
      r: Math.random()*2 + 0.6,
      vy: -(Math.random()*0.35 + 0.08),
      vx: (Math.random()-0.5)*0.15,
      a: Math.random()*0.5 + 0.15
    }));
  }
  function draw(){
    ctx.clearRect(0,0,w,h);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if(p.y < -10) { p.y = h+10; p.x = Math.random()*w; }
      if(p.x < -10) p.x = w+10;
      if(p.x > w+10) p.x = -10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(255,42,77,${p.a})`;
      ctx.shadowColor = 'rgba(255,42,77,0.8)';
      ctx.shadowBlur = 6;
      ctx.fill();
    });
    if(!reduced) requestAnimationFrame(draw);
  }
  resize();
  makeParticles();
  draw();
  window.addEventListener('resize', () => { resize(); makeParticles(); });
}

/* ---------------- Scroll reveal ---------------- */
function initReveal(){
  const items = document.querySelectorAll('.reveal');
  if(!items.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); obs.unobserve(e.target); } });
  }, { threshold: 0.12 });
  items.forEach(i => obs.observe(i));
}

/* ---------------- Cursor tilt ---------------- */
function initTilt(){
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced) return;
  const cards = document.querySelectorAll('.tilt:not(#status-card)');
  cards.forEach(card => {
    let raf = null;
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width/2, cy = rect.height/2;
      const rx = ((y - cy)/cy) * -6;
      const ry = ((x - cx)/cx) * 6;
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(700px) rotateX(0) rotateY(0) translateY(0)';
    });
  });
}

/* ---------------- Button ripple ---------------- */
function initRipple(){
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e){
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });
}

/* ---------------- Toast ---------------- */
let toastTimer = null;
function showToast(message){
  let toast = document.querySelector('.toast');
  if(!toast){
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg><span></span>`;
    document.body.appendChild(toast);
  }
  toast.querySelector('span').textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ---------------- Copy to clipboard ---------------- */
function initCopy(){
  document.querySelectorAll('[data-copy]').forEach(el => {
    el.addEventListener('click', async () => {
      const text = el.getAttribute('data-copy');
      try{
        await navigator.clipboard.writeText(text);
      }catch(err){
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
      }
      showToast(el.getAttribute('data-copy-msg') || 'Copied!');
    });
  });
}

/* ---------------- Accordion ---------------- */
function initAccordion(){
  document.querySelectorAll('.accordion-item').forEach(item => {
    const head = item.querySelector('.accordion-head');
    const body = item.querySelector('.accordion-body');
    head.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      item.closest('.tab-panel')?.querySelectorAll('.accordion-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.accordion-body').style.maxHeight = null;
      });
      if(!isOpen){
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });
}

/* ---------------- Tabs (Discord / In-game rules) ---------------- */
function initTabs(){
  const buttons = document.querySelectorAll('.tab-btn');
  if(!buttons.length) return;
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });
}

/* ---------------- Rank card price region tabs ---------------- */
function initPriceTabs(){
  document.querySelectorAll('.rank-card').forEach(card => {
    const tabs = card.querySelectorAll('.price-tab');
    const panels = card.querySelectorAll('.price-panel');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const region = tab.getAttribute('data-region');
        tabs.forEach(t => t.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        card.querySelector(`.price-panel[data-region="${region}"]`).classList.add('active');
      });
    });
  });
}

/* ---------------- Live server status ---------------- */
const SERVER_IP = 'neonsmp.in';
const STATUS_ENDPOINTS = [
  // mcstatus.io is browser-friendly and works on static GitHub Pages.
  `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(SERVER_IP)}?query=false`,
  // Fallback: mcsrvstat.us. Some browsers may reject this endpoint because
  // it requires a descriptive User-Agent header, so it is intentionally second.
  `https://api.mcsrvstat.us/3/${encodeURIComponent(SERVER_IP)}`
];

function initStatusCard(){
  const card = document.getElementById('status-card');
  if(!card) return;
  fetchStatus();
  setInterval(fetchStatus, 30000);
  setInterval(updateAgo, 1000);

  // Compact draggable HUD. Position is remembered on this browser.
  initStatusDrag(card);
}


function initStatusDrag(card){
  const saved = localStorage.getItem('neon-status-position');
  if(saved){
    try{
      const pos = JSON.parse(saved);
      if(Number.isFinite(pos.left) && Number.isFinite(pos.top)){
        card.style.left = Math.max(8, Math.min(pos.left, window.innerWidth - card.offsetWidth - 8)) + 'px';
        card.style.top = Math.max(8, Math.min(pos.top, window.innerHeight - card.offsetHeight - 8)) + 'px';
      }
    }catch(e){}
  }

  let dragging = false, moved = false, startX = 0, startY = 0, startLeft = 0, startTop = 0;
  const ignored = el => el && el.closest('[data-copy],a,button');

  card.addEventListener('pointerdown', (e) => {
    if(e.button !== undefined && e.button !== 0) return;
    if(ignored(e.target)) return;
    const rect = card.getBoundingClientRect();
    dragging = true; moved = false;
    startX = e.clientX; startY = e.clientY;
    startLeft = rect.left; startTop = rect.top;
    card.classList.add('dragging');
    card.setPointerCapture?.(e.pointerId);
  });

  card.addEventListener('pointermove', (e) => {
    if(!dragging) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if(Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    const maxLeft = Math.max(8, window.innerWidth - card.offsetWidth - 8);
    const maxTop = Math.max(8, window.innerHeight - card.offsetHeight - 8);
    card.style.left = Math.max(8, Math.min(startLeft + dx, maxLeft)) + 'px';
    card.style.top = Math.max(8, Math.min(startTop + dy, maxTop)) + 'px';
  });

  const finish = (e) => {
    if(!dragging) return;
    dragging = false;
    card.classList.remove('dragging');
    card.releasePointerCapture?.(e.pointerId);
    const rect = card.getBoundingClientRect();
    localStorage.setItem('neon-status-position', JSON.stringify({left:rect.left, top:rect.top}));
  };
  card.addEventListener('pointerup', finish);
  card.addEventListener('pointercancel', finish);

  // Keep the HUD on-screen after resizing/orientation changes.
  window.addEventListener('resize', () => {
    const rect = card.getBoundingClientRect();
    card.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - card.offsetWidth - 8)) + 'px';
    card.style.top = Math.max(8, Math.min(rect.top, window.innerHeight - card.offsetHeight - 8)) + 'px';
  });
}

let lastStatusFetch = Date.now();

function updateAgo(){
  const el = document.getElementById('status-updated');
  if(!el) return;
  const secs = Math.floor((Date.now() - lastStatusFetch)/1000);
  el.textContent = secs < 2 ? 'Updated just now' : `Updated ${secs}s ago`;
}

async function fetchStatus(){
  const card = document.getElementById('status-card');
  if(!card) return;

  let data = null;
  // try primary API
  try{
    const res = await fetch(STATUS_ENDPOINTS[0], { cache: 'no-store' });
    if(res.ok){
      const json = await res.json();
      data = {
        online: !!json.online,
        players: json.players ? json.players.online : null,
        max: json.players ? json.players.max : null
      };
    }
  }catch(e){ /* fall through to backup */ }

  // backup API if primary failed entirely
  if(data === null){
    try{
      const res2 = await fetch(STATUS_ENDPOINTS[1], { cache: 'no-store' });
      if(res2.ok){
        const json2 = await res2.json();
        data = {
          online: !!json2.online,
          players: json2.players ? json2.players.online : null,
          max: json2.players ? json2.players.max : null
        };
      }
    }catch(e2){ /* both failed */ }
  }

  lastStatusFetch = Date.now();
  renderStatus(data);
}

function renderStatus(data){
  const card = document.getElementById('status-card');
  const pill = document.getElementById('status-pill-text');
  const players = document.getElementById('status-players');
  const max = document.getElementById('status-max');

  card.classList.remove('online','offline','loading');

  if(data === null){
    card.classList.add('offline');
    pill.textContent = 'OFFLINE';
    if(players) players.textContent = '—';
    if(max) max.textContent = '—';
    return;
  }

  if(data.online){
    card.classList.add('online');
    pill.textContent = 'ONLINE';
    if(players) players.textContent = (data.players ?? '—');
    if(max) max.textContent = (data.max ?? '—');
  }else{
    card.classList.add('offline');
    pill.textContent = 'OFFLINE';
    if(players) players.textContent = '—';
    if(max) max.textContent = '—';
  }
}

// expose showToast for inline usage if needed
window.showToast = showToast;

/* ===========================================================
   PREMIUM POLISH — cursor glow, progress, entrance + better UX
   =========================================================== */
(function premiumPolish(){
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // page entrance
  document.documentElement.classList.add('page-enter');
  requestAnimationFrame(() => document.documentElement.classList.add('ready'));

  // top scroll progress
  const progress = document.createElement('div');
  progress.id = 'scroll-progress';
  document.body.appendChild(progress);
  const updateProgress = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', updateProgress, {passive:true});
  updateProgress();

  if(!reduced && window.matchMedia('(pointer:fine)').matches){
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);
    document.body.classList.add('has-cursor-glow');
    let x = window.innerWidth/2, y = window.innerHeight/2, tx=x, ty=y, raf;
    window.addEventListener('mousemove', e => { tx=e.clientX; ty=e.clientY; if(!raf) raf=requestAnimationFrame(move); });
    function move(){
      x += (tx-x)*.12; y += (ty-y)*.12;
      glow.style.left=x+'px'; glow.style.top=y+'px';
      raf=null;
      if(Math.abs(tx-x)>0.5 || Math.abs(ty-y)>0.5) raf=requestAnimationFrame(move);
    }
  }

  // Make clickable IP cards keyboard accessible.
  document.querySelectorAll('[data-copy]').forEach(el => {
    if(el.tagName !== 'BUTTON' && el.tagName !== 'A'){
      el.setAttribute('role','button');
      el.setAttribute('tabindex','0');
      el.addEventListener('keydown', e => {
        if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); el.click(); }
      });
    }
  });
})();
