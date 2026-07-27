// =====================================================
// WORKOUT FITNESS CENTER — GymAPP
// js/storage.js — Data Layer (localStorage)
// =====================================================

// ── Keys ─────────────────────────────────────────
const DB_KEYS = {
  USERS:       'gym_users',
  SESSION:     'gym_session',
  WEIGHTS:     'gym_weights',
  ATTENDANCE:  'gym_attendance',
  ROUTINES:    'gym_routines',
  PAYMENTS:    'gym_payments',
  PRODUCTS:    'gym_products',
  SALES:       'gym_sales'
};

// ── Generic helpers ──────────────────────────────
const _get    = key       => { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch(e){ return []; } };
const _getObj = (key,def) => { try { return JSON.parse(localStorage.getItem(key)) || def; } catch(e){ return def; } };
const _save   = (key, data) => { try { localStorage.setItem(key, JSON.stringify(data)); } catch(e){ console.error('localStorage error',e); } };

// ── USERS ────────────────────────────────────────
const Users = {
  all:        ()    => _get(DB_KEYS.USERS),
  get:        id    => Users.all().find(u => u.id === id) || null,
  byUsername: u     => Users.all().find(x => x.username === u) || null,
  save:       user  => { const us = Users.all().filter(u => u.id !== user.id); us.push(user); _save(DB_KEYS.USERS, us); },
  delete:     id    => _save(DB_KEYS.USERS, Users.all().filter(u => u.id !== id)),
  members:    ()    => Users.all().filter(u => u.role === 'member'),
  staff:      ()    => Users.all().filter(u => u.role !== 'member'),
  login:      (username, password) => Users.all().find(u => u.username === username && u.password === password) || null
};

// ── SESSION ──────────────────────────────────────
const Session = {
  get:     ()    => _getObj(DB_KEYS.SESSION, null),
  set:     data  => localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(data)),
  clear:   ()    => localStorage.removeItem(DB_KEYS.SESSION),
  user:    ()    => { const s = Session.get(); return s ? Users.get(s.userId) : null; },
  isAuth:  ()    => !!Session.get(),
  isAdmin: ()    => { const s = Session.get(); return s && (s.role === 'admin' || s.role === 'coach'); }
};

// ── WEIGHTS ──────────────────────────────────────
const Weights = {
  all:     ()    => _get(DB_KEYS.WEIGHTS),
  forUser: uid   => Weights.all().filter(w => w.userId === uid).sort((a,b) => a.date.localeCompare(b.date)),
  last:    uid   => { const ws = Weights.forUser(uid); return ws[ws.length - 1] || null; },
  add:     rec   => { const ws = Weights.all().filter(w => !(w.userId===rec.userId && w.date===rec.date)); ws.push({id:generateId('w'),...rec}); _save(DB_KEYS.WEIGHTS,ws); }
};

// ── ATTENDANCE ───────────────────────────────────
const Attendance = {
  all:          ()    => _get(DB_KEYS.ATTENDANCE),
  forUser:      uid   => Attendance.all().filter(a => a.userId === uid).sort((a,b) => b.timestamp - a.timestamp),
  today:        uid   => { const t = getTodayStr(); return Attendance.all().filter(a => a.userId===uid && a.date===t); },
  add:          rec   => { const att = Attendance.all(); att.push({id:generateId('att'),...rec}); _save(DB_KEYS.ATTENDANCE,att); },
  checkedToday: uid   => Attendance.today(uid).length > 0
};

// ── ROUTINES ─────────────────────────────────────
const DIAS = ['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];

const Routines = {
  all:     ()   => _get(DB_KEYS.ROUTINES),
  get:     id   => Routines.all().find(r => r.id === id) || null,
  save:    r    => { const rs = Routines.all().filter(x => x.id !== r.id); rs.push(r); _save(DB_KEYS.ROUTINES, rs); },
  delete:  id   => _save(DB_KEYS.ROUTINES, Routines.all().filter(r => r.id !== id)),
  global:  ()   => Routines.all().filter(r => r.assignedTo === 'all'),
  forUser: uid  => {
    const personal = Routines.all().find(r => r.assignedTo === uid);
    if (personal) return personal;
    const globals = Routines.global();
    return globals.length > 0 ? globals[0] : null;
  }
};

// ── PAYMENTS ─────────────────────────────────────
const Payments = {
  all:        ()           => _get(DB_KEYS.PAYMENTS),
  forUser:    uid          => Payments.all().filter(p => p.userId === uid).sort((a,b) => b.date.localeCompare(a.date)),
  save:       pay          => { const ps = Payments.all(); ps.push({id:generateId('pay'),...pay}); _save(DB_KEYS.PAYMENTS,ps); },
  delete:     id           => _save(DB_KEYS.PAYMENTS, Payments.all().filter(p => p.id !== id)),
  byMonth:    (y,m)        => Payments.all().filter(p => p.date.startsWith(`${y}-${String(m).padStart(2,'0')}`)),
  totalMonth: (y,m)        => Payments.byMonth(y,m).reduce((s,p) => s + (p.amount||0), 0)
};

// ── PRODUCTS ─────────────────────────────────────
const Products = {
  all:    ()   => _get(DB_KEYS.PRODUCTS),
  get:    id   => Products.all().find(p => p.id === id) || null,
  save:   p    => { const ps = Products.all().filter(x => x.id !== p.id); ps.push(p); _save(DB_KEYS.PRODUCTS,ps); },
  delete: id   => _save(DB_KEYS.PRODUCTS, Products.all().filter(p => p.id !== id))
};

// ── SALES ────────────────────────────────────────
const Sales = {
  all:        ()      => _get(DB_KEYS.SALES),
  save:       sale    => { const ss = Sales.all(); ss.push({id:generateId('sale'),...sale}); _save(DB_KEYS.SALES,ss); },
  byDate:     date    => Sales.all().filter(s => s.date === date),
  byMonth:    (y,m)   => Sales.all().filter(s => s.date.startsWith(`${y}-${String(m).padStart(2,'0')}`)),
  totalMonth: (y,m)   => Sales.byMonth(y,m).reduce((s,x) => s + (x.total||0), 0),
  totalDay:   date    => Sales.byDate(date).reduce((s,x) => s + (x.total||0), 0)
};

// ── SEED DEMO DATA ─────────────────────────────────────────────────────────
// Checks if ALL critical data exists (not just admin user).
// Re-seeds if any key dataset is missing.
function initDB() {
  const existingUsers    = _get(DB_KEYS.USERS);
  const existingPayments = _get(DB_KEYS.PAYMENTS);
  const existingProducts = _get(DB_KEYS.PRODUCTS);

  const adminExists    = existingUsers.some(u => u.username === 'admin' && u.role === 'admin');
  const paymentsExist  = existingPayments.length >= 3;
  const productsExist  = existingProducts.length >= 2;

  // All data must be present — if anything is missing, re-seed everything
  if (adminExists && paymentsExist && productsExist) return;

  console.log('🔄 GymAPP: seeding demo data (missing datasets detected)...');

  // Keep session intact but clear all data keys
  const savedSession = localStorage.getItem(DB_KEYS.SESSION);
  Object.values(DB_KEYS).forEach(k => { if (k !== DB_KEYS.SESSION) localStorage.removeItem(k); });
  ['gym_initialized','gym_v2','gym_v3'].forEach(k => localStorage.removeItem(k));
  if (savedSession) localStorage.setItem(DB_KEYS.SESSION, savedSession);

  const today = getTodayStr();
  const ago   = n => subtractDays(today, n);

  // ── Admin & Coach
  Users.save({ id:'usr_admin',  username:'admin',          password:'Workout2024!', role:'admin', fullName:'Administrador Workout',  email:'admin@workoutfc.mx',  photo:null, memberSince:ago(365), isActive:true });
  Users.save({ id:'usr_coach1', username:'coach.hernandez',password:'Coach2024!',  role:'coach', fullName:'Carlos Hernández López', email:'coach@workoutfc.mx',  photo:null, memberSince:ago(200), isActive:true });

  // ── Demo Members
  const nextPay = n => addMonths(today, 0).replace(/\d{2}$/, String(n).padStart(2,'0'));
  const members = [
    { id:'usr_m1', username:'ana.garcia55',    password:'GymAna#7',  fullName:'Ana García López',    email:'ana.garcia@demo.mx',   age:27, weight:68, height:163, objective:'bajar_peso',     memberSince:ago(90),  nextPayment:nextPay(25), paymentMethod:'tarjeta',  isActive:true, role:'member', photo:null },
    { id:'usr_m2', username:'miguel.torres33', password:'Gym!Mi88',  fullName:'Miguel Torres Ruiz',  email:'miguel.torres@demo.mx', age:31, weight:85, height:178, objective:'ganar_musculo',  memberSince:ago(120), nextPayment:nextPay(10), paymentMethod:'efectivo', isActive:true, role:'member', photo:null },
    { id:'usr_m3', username:'sofia.martinez71',password:'Sof!2024',  fullName:'Sofía Martínez Vega', email:'sofia.martinez@demo.mx', age:24, weight:57, height:158, objective:'mantenimiento',  memberSince:ago(60),  nextPayment:nextPay(20), paymentMethod:'tarjeta',  isActive:true, role:'member', photo:null },
    { id:'usr_m4', username:'roberto.diaz88',  password:'Rob#2024',  fullName:'Roberto Díaz Flores', email:'roberto.diaz@demo.mx',  age:35, weight:78, height:175, objective:'rendimiento',    memberSince:ago(150), nextPayment:nextPay(5),  paymentMethod:'tarjeta',  isActive:true, role:'member', photo:null }
  ];
  members.forEach(m => Users.save(m));

  // ── Weight Records
  [
    {uid:'usr_m1', records:[71,70.2,69.5,68.8,68]},
    {uid:'usr_m2', records:[82,82.8,83.5,84.2,85]},
    {uid:'usr_m3', records:[58,57.5,57.8,57.2,57]},
    {uid:'usr_m4', records:[80,79.5,78.8,78.2,78]}
  ].forEach(({uid,records}) => {
    records.forEach((w,i) => Weights.add({userId:uid, date:ago((records.length-1-i)*15), weight:w}));
  });

  // ── Attendance Records
  [0,1,2,3,4,5,7,8,9,11,14,16,17,18,20,21,23,25,28,30,32,35,37,38,40].forEach(d => {
    ['usr_m1','usr_m2','usr_m3','usr_m4'].filter(() => Math.random() > 0.35).forEach(uid => {
      const date = ago(d);
      if (!Attendance.all().some(a => a.userId===uid && a.date===date)) {
        Attendance.add({userId:uid, date, timestamp:new Date(date+'T08:30:00').getTime(), time:'08:30'});
      }
    });
  });

  // ── Global Routine
  Routines.save({
    id:'rtn_global1', name:'Rutina General – Todos los Niveles', assignedTo:'all',
    objective:'general', createdBy:'usr_coach1',
    days:{
      lunes:[
        {exercise:'Sentadilla',            sets:4,reps:12,rest:'60s', notes:'Controla el descenso'},
        {exercise:'Prensa de pierna',      sets:3,reps:15,rest:'60s', notes:''},
        {exercise:'Extensión cuádriceps',  sets:3,reps:15,rest:'45s', notes:''}
      ],
      martes:[
        {exercise:'Press banca',           sets:4,reps:10,rest:'90s', notes:'Grip ancho'},
        {exercise:'Fondos en paralelas',   sets:3,reps:12,rest:'60s', notes:''},
        {exercise:'Vuelo con mancuernas',  sets:3,reps:15,rest:'45s', notes:''}
      ],
      miercoles:[{exercise:'Descanso activo / Cardio 30 min',sets:1,reps:1,rest:'—',notes:'Caminata o elíptica'}],
      jueves:[
        {exercise:'Peso muerto',           sets:4,reps:8,  rest:'120s',notes:'Espalda recta'},
        {exercise:'Jalón al pecho',        sets:3,reps:12, rest:'60s', notes:''},
        {exercise:'Remo con barra',        sets:3,reps:10, rest:'60s', notes:''}
      ],
      viernes:[
        {exercise:'Press militar',         sets:4,reps:10, rest:'90s', notes:''},
        {exercise:'Elevaciones laterales', sets:3,reps:15, rest:'45s', notes:''},
        {exercise:'Bíceps con barra',      sets:3,reps:12, rest:'45s', notes:''}
      ],
      sabado:[{exercise:'Circuito HIIT 20 min',sets:4,reps:5,rest:'30s',notes:'30s trabajo / 30s descanso'}],
      domingo:[]
    }
  });

  // ── Personal Routine (Miguel)
  Routines.save({
    id:'rtn_miguel', name:'Rutina Hipertrofia – Miguel Torres', assignedTo:'usr_m2',
    objective:'ganar_musculo', createdBy:'usr_coach1',
    days:{
      lunes:[
        {exercise:'Sentadilla barra',  sets:5,reps:8, rest:'120s',notes:'Progresión de peso'},
        {exercise:'Prensa 45°',        sets:4,reps:10,rest:'90s', notes:''},
        {exercise:'Curl femoral',      sets:3,reps:12,rest:'60s', notes:''},
        {exercise:'Gemelos de pie',    sets:4,reps:15,rest:'60s', notes:''}
      ],
      martes:[
        {exercise:'Press banca plano', sets:5,reps:8, rest:'120s',notes:'Técnica perfecta'},
        {exercise:'Press inclinado',   sets:4,reps:10,rest:'90s', notes:''},
        {exercise:'Fondos lastrados',  sets:3,reps:10,rest:'90s', notes:''},
        {exercise:'Tríceps cuerda',    sets:3,reps:15,rest:'45s', notes:''}
      ],
      miercoles:[{exercise:'Descanso',sets:1,reps:1,rest:'—',notes:'Recuperación'}],
      jueves:[
        {exercise:'Peso muerto conv.', sets:5,reps:5, rest:'150s',notes:'Máximo esfuerzo'},
        {exercise:'Dominadas',         sets:4,reps:8, rest:'90s', notes:''},
        {exercise:'Remo Pendlay',      sets:4,reps:8, rest:'90s', notes:''},
        {exercise:'Curl bíceps barra', sets:3,reps:10,rest:'60s', notes:''}
      ],
      viernes:[
        {exercise:'Press militar',     sets:5,reps:8, rest:'120s',notes:''},
        {exercise:'Press Arnold',      sets:3,reps:12,rest:'60s', notes:''},
        {exercise:'Elevaciones lat.',  sets:4,reps:15,rest:'45s', notes:''},
        {exercise:'Face pull',         sets:3,reps:15,rest:'45s', notes:''}
      ],
      sabado:[{exercise:'Cardio moderado 20 min',sets:1,reps:1,rest:'—',notes:''}],
      domingo:[]
    }
  });

  // ── Payments
  [
    {uid:'usr_m1', amount:389, method:'tarjeta'},
    {uid:'usr_m2', amount:350, method:'efectivo'},
    {uid:'usr_m3', amount:389, method:'tarjeta'},
    {uid:'usr_m4', amount:389, method:'tarjeta'}
  ].forEach(({uid,amount,method}) => {
    [0,1,2].forEach(i => {
      const date = ago(i*30 + Math.floor(Math.random()*3));
      Payments.save({userId:uid, amount, method, date, month:date.substring(0,7), notes:'Mensualidad'});
    });
  });

  // ── Products
  [
    {id:'prod_p1', name:'Playera Workout – Negro', category:'ropa',      price:299, stock:20, image:'assets/playera_negra.jpg', description:'100% algodón. Corte atlético. Disponible en S, M, L, XL.'},
    {id:'prod_p2', name:'Playera Workout – Gris',  category:'ropa',      price:299, stock:15, image:'assets/playera_negra.jpg', description:'Playera gris con logo bordado. Disponible S, M, L.'},
    {id:'prod_t1', name:'Termo Workout 1L',         category:'accesorios',price:349, stock:12, image:'assets/termo.jpg',          description:'Termo de acero inoxidable. Mantiene frío 24h / caliente 12h.'},
    {id:'prod_t2', name:'Termo Workout 600ml',      category:'accesorios',price:279, stock:10, image:'assets/termo.jpg',          description:'Termo compacto ideal para el gym. Libre de BPA.'}
  ].forEach(p => Products.save(p));

  // ── Sales
  [
    {productId:'prod_p1', productName:'Playera Workout – Negro', price:299, quantity:2, total:598, date:ago(3)},
    {productId:'prod_t1', productName:'Termo Workout 1L',        price:349, quantity:1, total:349, date:ago(5)},
    {productId:'prod_p2', productName:'Playera Workout – Gris',  price:299, quantity:1, total:299, date:ago(10)},
    {productId:'prod_t2', productName:'Termo Workout 600ml',     price:279, quantity:3, total:837, date:ago(12)},
    {productId:'prod_p1', productName:'Playera Workout – Negro', price:299, quantity:1, total:299, date:ago(18)},
    {productId:'prod_t1', productName:'Termo Workout 1L',        price:349, quantity:2, total:698, date:ago(22)}
  ].forEach(s => Sales.save(s));

  console.log('✅ GymAPP: demo data seeded. Users:', Users.all().length);
}
