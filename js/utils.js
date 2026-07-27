// =====================================================
// WORKOUT FITNESS CENTER — GymAPP
// js/utils.js — Utility Functions
// =====================================================

function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function removeAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ñ/gi, n => n === 'ñ' ? 'n' : 'N');
}

function generateUsername(fullName) {
  const clean = removeAccents(fullName.toLowerCase().trim());
  const parts = clean.split(/\s+/).filter(Boolean);
  const first = parts[0] || 'user';
  const last  = parts[parts.length - 1] || 'gym';
  const num   = String(Math.floor(Math.random() * 90) + 10);
  const users = JSON.parse(localStorage.getItem('gym_users') || '[]');
  let username = `${first}.${last}${num}`;
  let attempt  = 0;
  while (users.some(u => u.username === username) && attempt < 20) {
    username = `${first}.${last}${Math.floor(Math.random() * 900) + 100}`;
    attempt++;
  }
  return username;
}

function generatePassword() {
  const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ','abcdefghjkmnpqrstuvwxyz','23456789','!@#$%'];
  let pw = '';
  sets.forEach(s => { pw += s[Math.floor(Math.random() * s.length)]; pw += s[Math.floor(Math.random() * s.length)]; });
  return pw.split('').sort(() => Math.random() - 0.5).join('');
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [y,m,d] = dateStr.split('-').map(Number);
  return new Date(y,m-1,d).toLocaleDateString('es-MX', { year:'numeric', month:'long', day:'numeric' });
}

function formatDateShort(dateStr) {
  if (!dateStr) return '—';
  const [y,m,d] = dateStr.split('-').map(Number);
  return new Date(y,m-1,d).toLocaleDateString('es-MX', { month:'short', day:'numeric' });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('es-MX', { style:'currency', currency:'MXN' }).format(amount || 0);
}

function formatTime(date) {
  return (date instanceof Date ? date : new Date(date))
    .toLocaleTimeString('es-MX', { hour:'2-digit', minute:'2-digit' });
}

function getTodayStr() { return new Date().toISOString().split('T')[0]; }

function daysSince(dateStr) {
  if (!dateStr) return 9999;
  const [y,m,d] = dateStr.split('-').map(Number);
  return Math.floor((Date.now() - new Date(y,m-1,d)) / 86400000);
}

function daysUntil(dateStr) {
  if (!dateStr) return 0;
  const [y,m,d] = dateStr.split('-').map(Number);
  return Math.floor((new Date(y,m-1,d) - Date.now()) / 86400000);
}

function addMonths(dateStr, months) {
  const [y,m,d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1 + months, d);
  return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
}

function subtractDays(dateStr, days) {
  const [y,m,d] = dateStr.split('-').map(Number);
  const dt = new Date(y,m-1,d);
  dt.setDate(dt.getDate() - days);
  return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
}

function capitalizeWords(str) { return str.replace(/\b\w/g, l => l.toUpperCase()); }

function getInitials(name) {
  return (name || '').split(' ').filter(Boolean).slice(0,2).map(w => w[0].toUpperCase()).join('');
}

function showNotification(message, type = 'info', duration = 3500) {
  document.querySelectorAll('.gym-notification').forEach(n => n.remove());
  const icons = { success:'✓', error:'✗', warning:'⚠', info:'ℹ' };
  const el = document.createElement('div');
  el.className = `gym-notification gym-notification--${type}`;
  el.innerHTML = `<span class="gym-notification__icon">${icons[type]||'ℹ'}</span><span>${message}</span>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('gym-notification--show')));
  setTimeout(() => { el.classList.remove('gym-notification--show'); setTimeout(() => el.remove(), 350); }, duration);
}

function copyToClipboard(text) {
  navigator.clipboard ? navigator.clipboard.writeText(text) : (() => {
    const el = Object.assign(document.createElement('textarea'), { value: text });
    document.body.appendChild(el); el.select(); document.execCommand('copy'); el.remove();
  })();
  showNotification('Copiado al portapapeles', 'success', 1500);
}

function getObjectiveLabel(obj) {
  return { bajar_peso:'Bajar de Peso', ganar_musculo:'Ganar Músculo', mantenimiento:'Mantenimiento', rendimiento:'Rendimiento Atlético' }[obj] || obj;
}
function getObjectiveIcon(obj) {
  return { bajar_peso:'🔥', ganar_musculo:'💪', mantenimiento:'⚖️', rendimiento:'🏃' }[obj] || '🎯';
}

const MOTIVATIONAL = [
  "¡Tu cuerpo puede hacerlo, es tu mente la que tienes que convencer!",
  "El dolor que sientes hoy será la fuerza de mañana.",
  "No cuentes los días, haz que los días cuenten.",
  "El único mal entrenamiento es el que no hiciste.",
  "Sé más fuerte que tus excusas.",
  "Cada repetición te acerca más a tu meta.",
  "El éxito comienza donde termina tu zona de confort.",
  "Disciplina es hacer lo que debes, cuando debes hacerlo.",
  "Los campeones se hacen cuando nadie está mirando.",
  "Tu cuerpo logra lo que tu mente cree.",
  "Hoy más que ayer, mañana más que hoy.",
  "La diferencia entre intentar y lograr se llama persistencia."
];
function getMotivation() { return MOTIVATIONAL[Math.floor(Math.random() * MOTIVATIONAL.length)]; }

function avatarHTML(user, cls = 'avatar-md') {
  if (user && user.photo) {
    return `<img src="${user.photo}" class="avatar ${cls}" alt="${user.fullName}">`;
  }
  const initials = getInitials(user ? user.fullName : '?');
  return `<div class="avatar avatar-placeholder ${cls}" style="font-size:${cls==='avatar-xl'?'2.5rem':cls==='avatar-lg'?'1.8rem':'1.1rem'}">${initials}</div>`;
}

function monthName(monthNum) {
  return ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'][monthNum - 1];
}

function setupSidebarToggle() {
  const toggle  = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (!toggle || !sidebar) return;
  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay && overlay.classList.toggle('active');
  });
  overlay && overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
  });
}
