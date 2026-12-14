/**
 * UI Utilities & Components Manager
 * ดูแล Dialogs, Toast Notifications, Role-based Bottom Navigation
 */

const UI = {
  // 1. Toast Notifications
  showToast(message, type = 'info', duration = 3500) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span>${message}</span>
      <button style="background:none;border:none;color:#fff;cursor:pointer;font-size:16px;">&times;</button>
    `;

    toast.querySelector('button').addEventListener('click', () => {
      toast.remove();
    });

    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentElement) {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      }
    }, duration);
  },

  // 2. Modal Controller
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
  },

  // Custom Confirm Dialog
  confirm({ title = 'ยืนยันการทำรายการ', message = 'คุณต้องการดำเนินการต่อหรือไม่?', confirmText = 'ยืนยัน', cancelText = 'ยกเลิก', isDanger = false, onConfirm }) {
    const modal = document.getElementById('modal-confirm');
    if (!modal) return;

    modal.querySelector('.modal-title').textContent = title;
    modal.querySelector('.confirm-message').textContent = message;
    
    const confirmBtn = modal.querySelector('.btn-confirm-action');
    confirmBtn.textContent = confirmText;
    confirmBtn.className = isDanger ? 'btn btn-danger btn-confirm-action' : 'btn btn-primary btn-confirm-action';

    const cancelBtn = modal.querySelector('.btn-cancel-action');
    cancelBtn.textContent = cancelText;

    // Clone button to remove previous listeners
    const newConfirmBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

    newConfirmBtn.addEventListener('click', () => {
      UI.closeModal('modal-confirm');
      if (typeof onConfirm === 'function') onConfirm();
    });

    UI.openModal('modal-confirm');
  },

  // 3. Render Role-based Bottom Navigation (Design.md 3.2)
  renderBottomNav(currentRole, activeRoute) {
    const navEl = document.getElementById('bottom-nav');
    if (!navEl) return;

    let items = [];

    if (currentRole === 'participant') {
      const unreadCount = window.store.getNotifications(window.store.getCurrentUser().id).filter(n => !n.read).length;
      items = [
        { route: 'home', label: 'หน้าแรก', icon: this.getIcon('home') },
        { route: 'activities', label: 'กิจกรรม', icon: this.getIcon('grid') },
        { route: 'my-registrations', label: 'ของฉัน', icon: this.getIcon('ticket') },
        { route: 'notifications', label: 'แจ้งเตือน', icon: this.getIcon('bell'), badge: unreadCount },
        { route: 'profile', label: 'บัญชี', icon: this.getIcon('user') }
      ];
    } else if (currentRole === 'organizer') {
      items = [
        { route: 'organizer-dashboard', label: 'ภาพรวม', icon: this.getIcon('chart') },
        { route: 'organizer-activities', label: 'กิจกรรม', icon: this.getIcon('calendar') },
        { route: 'organizer-participants', label: 'ผู้สมัคร', icon: this.getIcon('users') },
        { route: 'checkin', label: 'เช็กอิน', icon: this.getIcon('qrcode') },
        { route: 'reports', label: 'รายงาน', icon: this.getIcon('file-text') }
      ];
    } else if (currentRole === 'reporter') {
      items = [
        { route: 'organizer-dashboard', label: 'ภาพรวม', icon: this.getIcon('chart') },
        { route: 'reports', label: 'รายงาน', icon: this.getIcon('file-text') },
        { route: 'profile', label: 'บัญชี', icon: this.getIcon('user') }
      ];
    } else if (currentRole === 'admin') {
      items = [
        { route: 'organizer-dashboard', label: 'ภาพรวม', icon: this.getIcon('chart') },
        { route: 'admin-users', label: 'ผู้ใช้', icon: this.getIcon('users') },
        { route: 'admin-audit', label: 'ประวัติ', icon: this.getIcon('shield') },
        { route: 'admin-settings', label: 'ตั้งค่า', icon: this.getIcon('settings') }
      ];
    }

    navEl.innerHTML = items.map(item => `
      <button class="nav-item ${activeRoute === item.route ? 'active' : ''}" data-route="${item.route}">
        ${item.icon}
        <span>${item.label}</span>
        ${item.badge && item.badge > 0 ? `<span class="nav-badge-count">${item.badge}</span>` : ''}
      </button>
    `).join('');

    // Attach click events
    navEl.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const route = btn.getAttribute('data-route');
        window.location.hash = '#' + route;
      });
    });
  },

  // Inline SVG icons (Pure CSS & SVG, zero external CDN needed)
  getIcon(name) {
    const icons = {
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
      grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
      ticket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>`,
      bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
      user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>`,
      chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
      calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
      users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      qrcode: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3z"/><path d="M20 14v3h-3"/><path d="M14 20h7"/></svg>`,
      'file-text': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
      shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
      settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
    };
    return icons[name] || '';
  }
};

window.UI = UI;
