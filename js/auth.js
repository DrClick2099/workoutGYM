// =====================================================
// WORKOUT FITNESS CENTER — GymAPP
// js/auth.js — Authentication & Session Management
// =====================================================

const Auth = {
  // Login: returns user object or null
  login(username, password) {
    const user = Users.login(username.trim(), password);
    if (!user) return null;
    Session.set({ userId: user.id, role: user.role, loginTime: Date.now() });
    return user;
  },

  // Logout and redirect
  logout(redirect = 'login.html') {
    Session.clear();
    window.location.href = redirect;
  },

  // Returns current user or null
  currentUser() { return Session.user(); },

  // Require authentication, redirect if not logged in
  requireAuth(redirectTo = 'login.html') {
    initDB();
    const user = Session.user();
    if (!user) { window.location.href = redirectTo; return null; }
    return user;
  },

  // Require admin/coach role
  requireAdmin(redirectTo = 'index.html') {
    const user = Auth.requireAuth();
    if (!user) return null;
    if (user.role !== 'admin' && user.role !== 'coach') {
      window.location.href = redirectTo;
      return null;
    }
    return user;
  },

  // Require member role
  requireMember(redirectTo = 'index.html') {
    const user = Auth.requireAuth();
    if (!user) return null;
    if (user.role !== 'member') {
      window.location.href = 'admin.html';
      return null;
    }
    return user;
  },

  // Smart redirect after login based on role
  redirectByRole(user) {
    if (user.role === 'admin' || user.role === 'coach') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'dashboard.html';
    }
  },

  // Update current user data
  refresh() { return Session.user(); }
};

// ── Setup logout buttons ─────────────────────────
function setupLogoutBtn(selector = '.btn-logout') {
  document.querySelectorAll(selector).forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('¿Deseas cerrar sesión?')) Auth.logout('login.html');
    });
  });
}

// ── Display user info in sidebar/header ──────────
function renderUserBadge(user, containerId) {
  const container = document.getElementById(containerId);
  if (!container || !user) return;
  container.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;">
      ${avatarHTML(user, 'avatar-sm')}
      <div style="min-width:0;">
        <div style="font-size:0.85rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${user.fullName.split(' ').slice(0,2).join(' ')}</div>
        <div style="font-size:0.75rem;color:var(--text-muted);">${user.role === 'admin' ? 'Administrador' : user.role === 'coach' ? 'Coach' : 'Socio'}</div>
      </div>
    </div>`;
}
