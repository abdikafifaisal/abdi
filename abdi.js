// ===== BU E-TICKETING PORTAL - MAIN JS =====

// ===== DATA STORE =====
const store = {
  currentUser: null,
  currentPage: 'home',
  students: JSON.parse(localStorage.getItem('bu_students') || '[]'),
  admins: JSON.parse(localStorage.getItem('bu_admins') || JSON.stringify([
    { id: 'admin1', name: 'Dr. Sarah Namukasa', email: 'admin@bugema.ac.ug', password: 'admin123', role: 'Super Admin' }
  ])),
  events: JSON.parse(localStorage.getItem('bu_events') || JSON.stringify([
    { id: 'e1', title: 'Annual Research Seminar', category: 'academic', type: 'Seminar', date: '2025-02-14', time: '9:00 AM', venue: 'Main Hall', desc: 'A platform for students and faculty to present their academic research findings. CPD points awarded.', icon: '🔬', price: 5000 },
    { id: 'e2', title: 'Digital Skills Workshop', category: 'academic', type: 'Workshop', date: '2025-02-20', time: '2:00 PM', venue: 'Computer Lab A', desc: 'Hands-on workshop covering web development, data analysis, and AI tools for academic work.', icon: '💻', price: 3000 },
    { id: 'e3', title: 'Educational Field Trip – Kampala', category: 'academic', type: 'Educational Trip', date: '2025-03-05', time: '7:00 AM', venue: 'Main Gate', desc: 'An educational excursion to various institutions and organisations in Kampala for practical learning.', icon: '🚌', price: 25000 },
    { id: 'e4', title: 'Business & Entrepreneurship Summit', category: 'academic', type: 'Seminar', date: '2025-03-12', time: '10:00 AM', venue: 'Conference Room B', desc: 'Industry leaders share insights on starting and growing a business in Uganda\'s growing economy.', icon: '📊', price: 4000 },
    { id: 'e5', title: 'Cultural Gala Night', category: 'non-academic', type: 'Cultural Gala', date: '2025-02-28', time: '6:00 PM', venue: 'University Grounds', desc: 'Celebrate the rich cultural diversity of Bugema University! Performances, food, and entertainment from all tribes.', icon: '🎭', price: 0 },
    { id: 'e6', title: 'Freshers\' Welcome Party', category: 'non-academic', type: 'Freshers Party', date: '2025-02-08', time: '4:00 PM', venue: 'Student Centre', desc: 'A warm welcome to all first-year students! Games, music, food, and a chance to make lifelong friends.', icon: '🎉', price: 0 },
    { id: 'e7', title: 'Talent Show & Entertainment Night', category: 'non-academic', type: 'Entertainment', date: '2025-03-20', time: '7:30 PM', venue: 'Auditorium', desc: 'Show off your talent or enjoy the show! Music, comedy, spoken word, and dance performances.', icon: '🎤', price: 0 },
  ])),
  registrations: JSON.parse(localStorage.getItem('bu_registrations') || '[]'),
};

function saveStore() {
  localStorage.setItem('bu_students', JSON.stringify(store.students));
  localStorage.setItem('bu_admins', JSON.stringify(store.admins));
  localStorage.setItem('bu_events', JSON.stringify(store.events));
  localStorage.setItem('bu_registrations', JSON.stringify(store.registrations));
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'info') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100px)'; setTimeout(() => toast.remove(), 300); }, 3500);
}

// ===== NAVIGATION =====
function navigate(page) {
  store.currentPage = page;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });
  window.scrollTo(0, 0);
  if (page === 'admin') renderAdminDashboard();
  if (page === 'events') renderEventsPage();
  if (page === 'student') renderStudentDashboard();
}

// ===== NAVBAR =====
function initNavbar() {
  document.getElementById('hamburger').addEventListener('click', () => {
    document.querySelector('.nav-links').classList.toggle('open');
  });
  document.querySelectorAll('.nav-links a[data-page]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const page = link.dataset.page;
      if (page === 'admin' && !store.currentUser?.isAdmin) {
        openAdminLogin();
        return;
      }
      if ((page === 'student' || page === 'register') && !store.currentUser) {
        openAuthModal();
        return;
      }
      navigate(page);
      document.querySelector('.nav-links').classList.remove('open');
    });
  });
  updateNavbar();
}

function updateNavbar() {
  const loginBtn = document.getElementById('navLoginBtn');
  if (store.currentUser) {
    loginBtn.textContent = store.currentUser.isAdmin ? '⚙️ Admin Panel' : '👤 ' + store.currentUser.name.split(' ')[0];
    loginBtn.dataset.page = store.currentUser.isAdmin ? 'admin' : 'student';
  } else {
    loginBtn.textContent = '🔐 Login / Register';
    loginBtn.dataset.page = 'login';
  }
}

// ===== EVENTS RENDERING (HOME) =====
function renderEvents(category = 'all') {
  const container = document.getElementById('eventsGrid');
  const filtered = category === 'all' ? store.events : store.events.filter(e => e.category === category);
  container.innerHTML = filtered.map(event => {
    const isFree = event.price === 0;
    const catClass = event.category === 'academic' ? 'academic' : 'non-academic';
    return `
    <div class="event-card">
      <div class="event-card-banner ${catClass}">${event.icon}</div>
      <div class="event-card-body">
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <span class="event-type-badge ${catClass}">${event.category === 'academic' ? '🎓 Academic' : '🎊 Non-Academic'}</span>
          ${isFree ? '<span class="event-type-badge free">🆓 FREE</span>' : `<span class="event-type-badge" style="background:rgba(10,31,68,0.07);color:#1a4a9c;">UGX ${event.price.toLocaleString()}</span>`}
        </div>
        <div class="event-title">${event.title}</div>
        <div class="event-meta">
          <div class="event-meta-item"><span class="icon">📅</span>${formatDate(event.date)}</div>
          <div class="event-meta-item"><span class="icon">🕐</span>${event.time}</div>
          <div class="event-meta-item"><span class="icon">📍</span>${event.venue}</div>
        </div>
        <div class="event-desc">${event.desc}</div>
        <button class="btn-register" onclick="handleRegister('${event.id}')">Register Now →</button>
      </div>
    </div>`;
  }).join('');
}

function handleRegister(eventId) {
  if (!store.currentUser) { openAuthModal(); return; }
  if (store.currentUser.isAdmin) { showToast('Admins cannot register for events.', 'info'); return; }
  const existing = store.registrations.find(r => r.studentId === store.currentUser.id && r.eventId === eventId);
  if (existing) { showToast('You already registered for this event.', 'info'); return; }
  openRegistrationModal(eventId);
}

// ===== AUTH MODAL =====
function openAuthModal() {
  document.getElementById('authModal').classList.add('open');
}

function closeAuthModal() {
  document.getElementById('authModal').classList.remove('open');
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
  document.querySelector(`.auth-tab[data-tab="${tab}"]`).classList.add('active');
  document.getElementById('form-' + tab).classList.add('active');
}

function handleStudentLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const student = store.students.find(s => s.email === email && s.password === password);
  if (!student) { showToast('Invalid email or password.', 'error'); return; }
  store.currentUser = { ...student, isAdmin: false };
  closeAuthModal();
  updateNavbar();
  showToast(`Welcome back, ${student.name}!`, 'success');
  navigate('student');
}

function handleStudentRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const studentId = document.getElementById('regStudentId').value.trim();
  const password = document.getElementById('regPassword').value;
  const program = document.getElementById('regProgram').value;
  if (store.students.find(s => s.email === email)) { showToast('Email already registered.', 'error'); return; }
  const newStudent = { id: 'stu_' + Date.now(), name, email, studentId, password, program, createdAt: new Date().toISOString() };
  store.students.push(newStudent);
  saveStore();
  store.currentUser = { ...newStudent, isAdmin: false };
  closeAuthModal();
  updateNavbar();
  showToast(`Account created successfully! Welcome, ${name}!`, 'success');
  navigate('student');
}

// ===== ADMIN LOGIN =====
function openAdminLogin() {
  document.getElementById('adminLoginModal').classList.add('open');
}

function closeAdminLogin() {
  document.getElementById('adminLoginModal').classList.remove('open');
}

function handleAdminLogin(e) {
  e.preventDefault();
  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;
  const admin = store.admins.find(a => a.email === email && a.password === password);
  if (!admin) { showToast('Invalid admin credentials.', 'error'); return; }
  store.currentUser = { ...admin, isAdmin: true };
  closeAdminLogin();
  updateNavbar();
  showToast(`Welcome, ${admin.name}!`, 'success');
  navigate('admin');
}

function handleLogout() {
  store.currentUser = null;
  updateNavbar();
  navigate('home');
  showToast('You have been logged out.', 'info');
}

// ===== REGISTRATION MODAL =====
function openRegistrationModal(eventId) {
  const event = store.events.find(e => e.id === eventId);
  if (!event) return;
  document.getElementById('regModalTitle').textContent = 'Register: ' + event.title;
  document.getElementById('regModalEventId').value = eventId;
  document.getElementById('regModalEventInfo').innerHTML = `
    <div style="background:var(--off-white);border-radius:var(--radius-sm);padding:14px;margin-bottom:16px;">
      <div style="font-size:1.8rem;margin-bottom:8px;">${event.icon}</div>
      <strong style="color:var(--navy);font-size:0.97rem;">${event.title}</strong>
      <div style="margin-top:8px;display:flex;flex-direction:column;gap:4px;">
        <span style="font-size:0.83rem;color:var(--gray-dark);">📅 ${formatDate(event.date)} &nbsp;🕐 ${event.time}</span>
        <span style="font-size:0.83rem;color:var(--gray-dark);">📍 ${event.venue}</span>
        <span style="font-size:0.83rem;color:var(--gray-dark);">💰 ${event.price === 0 ? 'FREE' : 'UGX ' + event.price.toLocaleString()}</span>
      </div>
    </div>`;
  document.getElementById('registrationModal').classList.add('open');
}

function closeRegistrationModal() {
  document.getElementById('registrationModal').classList.remove('open');
}

function handleEventRegistration(e) {
  e.preventDefault();
  const eventId = document.getElementById('regModalEventId').value;
  const notes = document.getElementById('regModalNotes').value.trim();
  const reg = {
    id: 'reg_' + Date.now(),
    studentId: store.currentUser.id,
    studentName: store.currentUser.name,
    studentEmail: store.currentUser.email,
    studentNumber: store.currentUser.studentId,
    eventId,
    notes,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  store.registrations.push(reg);
  saveStore();
  closeRegistrationModal();
  showToast('Registration submitted! Awaiting admin approval.', 'success');
  if (store.currentPage === 'student') renderStudentDashboard();
}

// ===== STUDENT DASHBOARD =====
function renderStudentDashboard() {
  if (!store.currentUser || store.currentUser.isAdmin) return;
  const myRegs = store.registrations.filter(r => r.studentId === store.currentUser.id);
  const pending = myRegs.filter(r => r.status === 'pending').length;
  const approved = myRegs.filter(r => r.status === 'approved').length;

  document.getElementById('stuWelcome').textContent = 'Welcome, ' + store.currentUser.name + '!';
  document.getElementById('stuInfo').textContent = store.currentUser.program + ' | ' + store.currentUser.studentId;
  document.getElementById('stuRegCount').textContent = myRegs.length;
  document.getElementById('stuPendingCount').textContent = pending;
  document.getElementById('stuApprovedCount').textContent = approved;

  const tbody = document.getElementById('stuRegTable');
  if (myRegs.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--gray);">You have not registered for any events yet.</td></tr>';
    return;
  }
  tbody.innerHTML = myRegs.map(reg => {
    const event = store.events.find(e => e.id === reg.eventId);
    return `<tr>
      <td><strong>${event ? event.title : 'Unknown Event'}</strong></td>
      <td>${event ? formatDate(event.date) : '-'}</td>
      <td>${event ? (event.category === 'academic' ? '🎓 Academic' : '🎊 Non-Academic') : '-'}</td>
      <td>${event ? (event.price === 0 ? '🆓 Free' : 'UGX ' + event.price.toLocaleString()) : '-'}</td>
      <td><span class="status-badge ${reg.status}">${reg.status.charAt(0).toUpperCase() + reg.status.slice(1)}</span></td>
    </tr>`;
  }).join('');
}

// ===== ADMIN DASHBOARD =====
function renderAdminDashboard() {
  if (!store.currentUser?.isAdmin) return;

  // Stats
  document.getElementById('adTotalEvents').textContent = store.events.length;
  document.getElementById('adTotalStudents').textContent = store.students.length;
  document.getElementById('adTotalRegs').textContent = store.registrations.length;
  document.getElementById('adPendingRegs').textContent = store.registrations.filter(r => r.status === 'pending').length;

  renderAdminRegistrations();
  renderAdminEvents();
  renderAdminStudents();
}

function renderAdminRegistrations() {
  const tbody = document.getElementById('adminRegTable');
  if (!tbody) return;
  const regs = [...store.registrations].reverse();
  if (regs.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--gray);">No registrations yet.</td></tr>';
    return;
  }
  tbody.innerHTML = regs.map(reg => {
    const event = store.events.find(e => e.id === reg.eventId);
    const actionBtns = reg.status === 'pending'
      ? `<div class="action-btns">
          <button class="btn-approve" onclick="updateRegStatus('${reg.id}','approved')">✅ Approve</button>
          <button class="btn-reject" onclick="updateRegStatus('${reg.id}','rejected')">❌ Reject</button>
        </div>`
      : `<span class="status-badge ${reg.status}">${reg.status.charAt(0).toUpperCase() + reg.status.slice(1)}</span>`;
    return `<tr>
      <td><strong>${reg.studentName}</strong><br><small style="color:var(--gray)">${reg.studentEmail}</small></td>
      <td>${reg.studentNumber || '-'}</td>
      <td>${event ? event.title : 'Unknown'}</td>
      <td>${event ? (event.category === 'academic' ? '🎓' : '🎊') + ' ' + event.category : '-'}</td>
      <td><span class="status-badge ${reg.status}">${reg.status.charAt(0).toUpperCase() + reg.status.slice(1)}</span></td>
      <td>${actionBtns}</td>
    </tr>`;
  }).join('');
}

function updateRegStatus(regId, newStatus) {
  const reg = store.registrations.find(r => r.id === regId);
  if (reg) { reg.status = newStatus; saveStore(); renderAdminDashboard(); showToast(`Registration ${newStatus}.`, 'success'); }
}

function renderAdminEvents() {
  const tbody = document.getElementById('adminEventsTable');
  if (!tbody) return;
  tbody.innerHTML = store.events.map(event => `<tr>
    <td>${event.icon} <strong>${event.title}</strong></td>
    <td>${formatDate(event.date)}</td>
    <td>${event.type}</td>
    <td>${event.category === 'academic' ? '🎓 Academic' : '🎊 Non-Academic'}</td>
    <td>${event.price === 0 ? '🆓 Free' : 'UGX ' + event.price.toLocaleString()}</td>
    <td>${store.registrations.filter(r => r.eventId === event.id).length}</td>
    <td>
      <div class="action-btns">
        <button class="btn-sm gold" onclick="openEditEvent('${event.id}')">✏️ Edit</button>
        <button class="btn-sm danger" onclick="deleteEvent('${event.id}')">🗑️ Delete</button>
      </div>
    </td>
  </tr>`).join('');
}

function renderAdminStudents() {
  const tbody = document.getElementById('adminStudentsTable');
  if (!tbody) return;
  if (store.students.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--gray);">No students registered yet.</td></tr>';
    return;
  }
  tbody.innerHTML = store.students.map(s => `<tr>
    <td><strong>${s.name}</strong></td>
    <td>${s.email}</td>
    <td>${s.studentId}</td>
    <td>${s.program}</td>
    <td>${store.registrations.filter(r => r.studentId === s.id).length} event(s)</td>
  </tr>`).join('');
}

// ===== EVENT MANAGEMENT =====
function openAddEvent() {
  document.getElementById('eventModalTitle').textContent = '➕ Add New Event';
  document.getElementById('eventForm').reset();
  document.getElementById('eventIdField').value = '';
  document.getElementById('eventModal').classList.add('open');
}

function openEditEvent(eventId) {
  const event = store.events.find(e => e.id === eventId);
  if (!event) return;
  document.getElementById('eventModalTitle').textContent = '✏️ Edit Event';
  document.getElementById('eventIdField').value = event.id;
  document.getElementById('evTitle').value = event.title;
  document.getElementById('evCategory').value = event.category;
  document.getElementById('evType').value = event.type;
  document.getElementById('evDate').value = event.date;
  document.getElementById('evTime').value = event.time;
  document.getElementById('evVenue').value = event.venue;
  document.getElementById('evPrice').value = event.price;
  document.getElementById('evIcon').value = event.icon;
  document.getElementById('evDesc').value = event.desc;
  document.getElementById('eventModal').classList.add('open');
}

function closeEventModal() {
  document.getElementById('eventModal').classList.remove('open');
}

function handleEventSave(e) {
  e.preventDefault();
  const id = document.getElementById('eventIdField').value;
  const eventData = {
    title: document.getElementById('evTitle').value.trim(),
    category: document.getElementById('evCategory').value,
    type: document.getElementById('evType').value.trim(),
    date: document.getElementById('evDate').value,
    time: document.getElementById('evTime').value.trim(),
    venue: document.getElementById('evVenue').value.trim(),
    price: parseInt(document.getElementById('evPrice').value) || 0,
    icon: document.getElementById('evIcon').value.trim() || '📌',
    desc: document.getElementById('evDesc').value.trim(),
  };
  if (id) {
    const idx = store.events.findIndex(e => e.id === id);
    if (idx > -1) store.events[idx] = { ...store.events[idx], ...eventData };
    showToast('Event updated successfully.', 'success');
  } else {
    store.events.push({ id: 'e_' + Date.now(), ...eventData });
    showToast('New event added successfully.', 'success');
  }
  saveStore();
  closeEventModal();
  renderAdminDashboard();
}

function deleteEvent(eventId) {
  if (!confirm('Delete this event? All registrations will also be removed.')) return;
  store.events = store.events.filter(e => e.id !== eventId);
  store.registrations = store.registrations.filter(r => r.eventId !== eventId);
  saveStore();
  renderAdminDashboard();
  showToast('Event deleted.', 'info');
}

// ===== ADMIN PANEL SWITCHING =====
function switchAdminPanel(panel) {
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
  document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('panel-' + panel).classList.add('active');
  document.querySelector(`.sidebar-link[data-panel="${panel}"]`).classList.add('active');
  document.getElementById('adminPanelTitle').textContent = {
    dashboard: 'Dashboard Overview',
    registrations: 'Student Registrations',
    events: 'Event Management',
    students: 'Student Directory',
    admins: 'Admin Management'
  }[panel] || 'Dashboard';
}

// ===== ADD ADMIN =====
function handleAddAdmin(e) {
  e.preventDefault();
  const name = document.getElementById('newAdminName').value.trim();
  const email = document.getElementById('newAdminEmail').value.trim();
  const password = document.getElementById('newAdminPassword').value;
  const role = document.getElementById('newAdminRole').value;
  if (store.admins.find(a => a.email === email)) { showToast('Admin email already exists.', 'error'); return; }
  store.admins.push({ id: 'admin_' + Date.now(), name, email, password, role, createdAt: new Date().toISOString() });
  saveStore();
  renderAdminsList();
  document.getElementById('addAdminForm').reset();
  showToast('New admin added successfully.', 'success');
}

function renderAdminsList() {
  const tbody = document.getElementById('adminsTable');
  if (!tbody) return;
  tbody.innerHTML = store.admins.map(a => `<tr>
    <td><strong>${a.name}</strong></td>
    <td>${a.email}</td>
    <td>${a.role}</td>
    <td>${a.createdAt ? new Date(a.createdAt).toLocaleDateString() : 'System'}</td>
    <td>${store.currentUser.id !== a.id ? `<button class="btn-sm danger" onclick="removeAdmin('${a.id}')">Remove</button>` : '<span style="color:var(--gray);font-size:0.8rem;">You</span>'}</td>
  </tr>`).join('');
}

function removeAdmin(adminId) {
  if (store.admins.length <= 1) { showToast('Cannot remove the last admin.', 'error'); return; }
  if (!confirm('Remove this admin?')) return;
  store.admins = store.admins.filter(a => a.id !== adminId);
  saveStore();
  renderAdminsList();
  showToast('Admin removed.', 'info');
}

// ===== CONTACT FORM =====
function handleContact(e) {
  e.preventDefault();
  showToast('Message sent! We will get back to you soon.', 'success');
  e.target.reset();
}

// ===== EVENTS PAGE =====
function renderEventsPage() {
  const container = document.getElementById('eventsPageGrid');
  if (!container) return;
  container.innerHTML = store.events.map(event => {
    const isFree = event.price === 0;
    const catClass = event.category === 'academic' ? 'academic' : 'non-academic';
    return `
    <div class="event-card">
      <div class="event-card-banner ${catClass}">${event.icon}</div>
      <div class="event-card-body">
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <span class="event-type-badge ${catClass}">${event.category === 'academic' ? '🎓 Academic' : '🎊 Non-Academic'}</span>
          ${isFree ? '<span class="event-type-badge free">🆓 FREE</span>' : `<span class="event-type-badge" style="background:rgba(10,31,68,0.07);color:#1a4a9c;">UGX ${event.price.toLocaleString()}</span>`}
        </div>
        <div class="event-title">${event.title}</div>
        <div class="event-meta">
          <div class="event-meta-item"><span class="icon">📅</span>${formatDate(event.date)}</div>
          <div class="event-meta-item"><span class="icon">🕐</span>${event.time}</div>
          <div class="event-meta-item"><span class="icon">📍</span>${event.venue}</div>
        </div>
        <div class="event-desc">${event.desc}</div>
        <button class="btn-register" onclick="handleRegister('${event.id}')">Register Now →</button>
      </div>
    </div>`;
  }).join('');
}

// ===== UTILS =====
function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-UG', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  renderEvents('all');

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderEvents(btn.dataset.cat);
    });
  });

  // Auth tabs
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => switchAuthTab(tab.dataset.tab));
  });

  // Forms
  document.getElementById('loginForm')?.addEventListener('submit', handleStudentLogin);
  document.getElementById('registerForm')?.addEventListener('submit', handleStudentRegister);
  document.getElementById('adminLoginForm')?.addEventListener('submit', handleAdminLogin);
  document.getElementById('registrationForm')?.addEventListener('submit', handleEventRegistration);
  document.getElementById('contactForm')?.addEventListener('submit', handleContact);
  document.getElementById('eventForm')?.addEventListener('submit', handleEventSave);
  document.getElementById('addAdminForm')?.addEventListener('submit', handleAddAdmin);

  // Modal closes on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });

  // Sidebar panels
  document.querySelectorAll('.sidebar-link[data-panel]').forEach(link => {
    link.addEventListener('click', () => {
      switchAdminPanel(link.dataset.panel);
      if (link.dataset.panel === 'admins') renderAdminsList();
    });
  });
});
