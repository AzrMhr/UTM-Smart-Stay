// UTM Smart Stay prototype – sample data + shared state (saved in this browser's localStorage)
const SEED = () => ({
  user: { name: 'Azraf Mahir', matric: 'A24MJ3028', phone: '+60123456789', email: 'azraf@graduate.utm.my', faculty: 'MJIIT', campus: 'Kuala Lumpur', gender: 'Male', signedIn: true,
          prefs: { campus: 'All', budget: 'RM300 – RM500', roomType: 'Any', lifestyle: ['Non-smoker', 'Quiet study', 'Early riser'] } },
  residences: [
    { id: 'ktdi', code: 'KTDI', name: 'Kolej Tun Dr. Ismail', campus: 'Johor Bahru', type: 'Single Room', price: 450, deposit: 200, sat: 94, emoji: '🏛️', color: '#FDE7E2', walk: '5 min walk to Computing / FKE' },
    { id: 'kdse', code: 'KDSE', name: 'Kolej Datin Seri Endon', campus: 'Johor Bahru', type: 'Twin Sharing', price: 320, deposit: 150, sat: 90, emoji: '🏢', color: '#E8EEFF', walk: '4 min walk to Central Library' },
    { id: 'krp', code: 'KRP', name: 'Kolej Rahman Putra', campus: 'Johor Bahru', type: 'Single Room', price: 480, deposit: 200, sat: 92, emoji: '🏘️', color: '#E7F6EE', walk: 'Next to Stadium & Sports Complex' },
    { id: 'ksj', code: 'KSJ', name: 'Kolej Siswa Jaya', campus: 'Kuala Lumpur', type: 'Shared Twin', price: 300, deposit: 150, sat: 94, emoji: '🏬', color: '#FFF1D6', walk: '10 min direct shuttle to MJIIT' },
    { id: 'rkl', code: 'UTMKL', name: 'Residensi UTM KL', campus: 'Kuala Lumpur', type: 'Master & Studio', price: 850, deposit: 400, sat: 88, emoji: '🏙️', color: '#F0E8FF', walk: 'Tower A, Jalan Semarak' },
    { id: 'pagoh', code: 'PEHRC', name: 'Pagoh Edu Hub Residential Complex', campus: 'Pagoh', type: 'Single Room', price: 380, deposit: 150, sat: 89, emoji: '🏡', color: '#E3F4F8', walk: '3 min walk to lecture halls' },
  ],
  rooms: {},
  bookings: [],
  waitlist: [
    { id: 'w1', res: 'ksj', matric: 'A24MJ3028', name: 'Azraf Mahir', pos: 1, status: 'queued' },
    { id: 'w2', res: 'ksj', matric: 'A24MJ3031', name: 'Tanjim Al Shariar Arup', pos: 2, status: 'queued' },
    { id: 'w4', res: 'ksj', matric: 'A24MJ4012', name: 'Abdulkarim Malek', pos: 3, status: 'queued' },
    { id: 'w3', res: 'kdse', matric: 'A23CS0101', name: 'Nur Aisyah Binti Rahman', pos: 1, status: 'queued' },
  ],
  roommates: [
    { id: 'r1', name: 'Farhan Hakimi', faculty: 'MJIIT', target: 'Kolej Siswa Jaya', budget: 'RM300 – RM400', tags: ['Non-smoker', 'Quiet study', 'Gym'], year: 'Year 2', req: 'none' },
    { id: 'r2', name: 'Daniel Lim', faculty: 'Computing', target: 'Kolej Tun Dr. Ismail', budget: 'RM400 – RM500', tags: ['Early riser', 'Non-smoker'], year: 'Year 1', req: 'none' },
    { id: 'r3', name: 'Haziq Iskandar', faculty: 'MJIIT', target: 'Residensi UTM KL', budget: 'RM700 – RM900', tags: ['Night owl', 'Gaming'], year: 'Year 3', req: 'none' },
    { id: 'r4', name: 'Arif Danial', faculty: 'Mechanical Eng.', target: 'Kolej Siswa Jaya', budget: 'RM250 – RM350', tags: ['Quiet study', 'Early riser', 'Non-smoker'], year: 'Year 2', req: 'incoming' },
  ],
  carpools: [
    { id: 'c1', driver: 'Farhan (KSJ RA)', from: 'KSJ Setiawangsa', to: 'UTM KL / MJIIT Gate', days: 'Mon – Fri', time: '8:15 AM', fare: 2.5, seats: 3, mine: false, passengers: [] },
    { id: 'c2', driver: 'Siti Aminah', from: 'UTM KL Campus', to: 'KSJ Hostel', days: 'Daily weekdays', time: '6:30 PM', fare: 2, seats: 2, mine: false, passengers: [] },
    { id: 'c3', driver: 'Daniel Hakeem', from: 'UTM JB Skudai', to: 'Senai Airport / JB Sentral', days: 'Every Friday', time: '4:00 PM', fare: 8, seats: 0, mine: false, passengers: [] },
  ],
  threads: [
    { id: 't1', who: 'UTM Housing Office (HEPA)', role: 'Central Accommodation Admin', unread: 1, msgs: [
      { f: 'sys', t: 'Automated notification: application received for Semester I 2026/2027.' },
      { f: 'me', t: 'Hello, I have submitted my verification for Matric A24MJ3028. Is the room key collection at KTDI office?' },
      { f: 'them', t: 'Your booking deposit has been recorded in the central database. Key collection starts on orientation weekend.' } ] },
    { id: 't2', who: 'Farhan (KSJ RA)', role: 'Resident Assistant · KL', unread: 1, msgs: [
      { f: 'them', t: 'You are currently #3 in line for the KSJ waitlist. A room may open next Monday.' } ] },
  ],
  notifications: [
    { id: 'n1', type: 'MESSAGE', icon: '💬', title: 'New message from HEPA', text: 'Your booking deposit has been recorded.', when: '10 min ago', read: false, go: '#messages' },
    { id: 'n2', type: 'ROOMMATE_REQUEST', icon: '🤝', title: 'Roommate request', text: 'Arif Danial wants to connect as roommates (82% match).', when: '1 h ago', read: false, go: '#community' },
    { id: 'n3', type: 'SYSTEM', icon: '📣', title: 'Semester I intake is open', text: 'Room selection for 2026/27 is now open on all campuses.', when: 'Yesterday', read: true, go: '#home' },
  ],
  reports: [ { id: 'rp1', kind: 'roommate', ref: 'r3', reason: 'Fake or misleading listing', by: 'A24MJ3031', status: 'open', ts: '2026-12-15 14:02:11' } ],
  audit: [
    { ts: '2026-12-14 09:12:04', role: 'STUDENT', action: 'ROOM_BOOKED', target: 'ktdi-502 · UTM-BK-48213' },
    { ts: '2026-12-14 09:12:04', role: 'SYSTEM', action: 'LOCK_REJECTED', target: 'ktdi-502 · request 2' },
    { ts: '2026-12-14 10:40:19', role: 'ADMIN', action: 'ROOM_STATUS_CHANGED', target: 'krp-301 → maintenance' },
  ],
});

function genRooms(s) {
  const st = ['available', 'booked', 'available', 'held', 'booked', 'available', 'booked', 'maintenance'];
  const feats = [['Balcony', 'Corner Room'], ['Study Desk', 'Built-in Closet'], ['High Floor View', 'Near Study Lounge'], ['Garden View'], ['Attached Sink', 'Air Conditioning'], ['Quiet Corner', 'Fast Wi-Fi']];
  s.residences.forEach((r, ri) => {
    const list = []; let k = ri;
    for (let f = 5; f >= 1; f--) for (let n = 1; n <= 4; n++) {
      let status = st[(k++ * 3 + n) % st.length];
      if (r.id === 'ksj' || r.id === 'kdse') status = status === 'maintenance' ? 'maintenance' : 'booked';
      list.push({ id: `${r.id}-${f}0${n}`, floor: f, no: `${f}0${n}`, status, feats: feats[(f + n + ri) % feats.length], block: 'M-0' + (ri + 1) });
    }
    s.rooms[r.id] = list;
  });
}

const Store = {
  KEY: 'utm-smart-stay-proto-v1',
  load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) {}
    if (!s) { s = SEED(); genRooms(s); this.save(s); }
    return s;
  },
  save(s) { localStorage.setItem(this.KEY, JSON.stringify(s)); },
  reset() { localStorage.removeItem(this.KEY); },
};
let S = Store.load();
function commit() { Store.save(S); }
window.addEventListener('storage', e => { if (e.key === Store.KEY) { S = Store.load(); if (window.render) window.render(); } });

const now = () => new Date().toISOString().replace('T', ' ').slice(0, 19);
const rand5 = () => String(Math.floor(10000 + Math.random() * 89999));
function audit(role, action, target) { S.audit.unshift({ ts: now(), role, action, target }); }
function notify(n) { S.notifications.unshift(Object.assign({ id: 'n' + Date.now(), when: 'Just now', read: false }, n)); }
function avail(resId) { return S.rooms[resId].filter(r => r.status === 'available').length; }
function occ(resId) { const r = S.rooms[resId]; return Math.round(100 * r.filter(x => x.status !== 'available').length / r.length); }
function resById(id) { return S.residences.find(r => r.id === id); }
function toast(msg) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function switcher(on) {
  return `<div class="switcher"><div><b>UTM Smart Stay</b> · clickable UI prototype · sample data</div><div class="sw">
  <a href="index.html" class="${on === 's' ? 'on' : ''}">Student Site ( / )</a>
  <a href="admin.html" class="${on === 'a' ? 'on' : ''}">Housing Admin ( /admin )</a>
  <a href="sysadmin.html" class="${on === 'y' ? 'on sys' : ''}">System Admin ( /sysadmin )</a></div></div>`;
}
