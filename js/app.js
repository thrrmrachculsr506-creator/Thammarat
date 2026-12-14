/**
 * Main Application Controller (SPA Router & Screen Handlers)
 * ออกแบบตาม Wireframe ใน Design.md หัวข้อที่ 5.1 ถึง 5.15
 */

const App = {
  currentRoute: 'home',
  routeParams: {},

  init() {
    this.bindGlobalEvents();
    this.handleRouting();
    window.addEventListener('hashchange', () => this.handleRouting());

    // ฟังการเปลี่ยน State จาก Store เพื่อ re-render อัตโนมัติ
    window.store.on('stateChanged', () => this.renderCurrentView());
    window.store.on('activitiesChanged', () => this.renderCurrentView());
    window.store.on('registrationsChanged', () => this.renderCurrentView());
    window.store.on('notificationsChanged', () => {
      this.updateHeaderBadge();
      this.renderCurrentView();
    });
    window.store.on('userChanged', (user) => {
      this.onUserRoleChanged(user);
    });

    this.updateHeaderBadge();
  },

  // 1. Router & Navigation
  handleRouting() {
    const hash = window.location.hash.slice(1) || 'home';
    const [path, queryString] = hash.split('?');
    this.currentRoute = path;
    this.routeParams = {};

    if (queryString) {
      const searchParams = new URLSearchParams(queryString);
      for (const [key, val] of searchParams.entries()) {
        this.routeParams[key] = val;
      }
    }

    // อัปเดต Bottom Navigation และ Header
    const user = window.store.getCurrentUser();
    window.UI.renderBottomNav(user.role, this.currentRoute);
    this.renderCurrentView();
    window.scrollTo(0, 0);
  },

  navigateTo(route, params = {}) {
    let hash = '#' + route;
    const query = new URLSearchParams(params).toString();
    if (query) hash += '?' + query;
    window.location.hash = hash;
  },

  bindGlobalEvents() {
    // Role Switcher ใน Header
    const roleSelect = document.getElementById('header-role-select');
    if (roleSelect) {
      const user = window.store.getCurrentUser();
      roleSelect.value = user.role;
      roleSelect.addEventListener('change', (e) => {
        window.store.switchUserByRole(e.target.value);
      });
    }

    // Reset Data Button (ปุ่มรีเซ็ตข้อมูลจำลอง)
    const resetBtn = document.getElementById('btn-reset-data');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        window.UI.confirm({
          title: 'รีเซ็ตข้อมูลจำลอง',
          message: 'ต้องการรีเซ็ตข้อมูลทั้งหมดกลับสู่ค่าเริ่มต้นตามเอกสาร Design.md หรือไม่?',
          confirmText: 'รีเซ็ตข้อมูล',
          isDanger: true,
          onConfirm: () => {
            window.store.resetToDefaults();
            window.UI.showToast('รีเซ็ตข้อมูลจำลองเรียบร้อยแล้ว', 'success');
            this.navigateTo('home');
          }
        });
      });
    }
  },

  onUserRoleChanged(user) {
    const roleSelect = document.getElementById('header-role-select');
    if (roleSelect) roleSelect.value = user.role;
    window.UI.showToast(`สลับบทบาทเป็น: ${user.name} (${user.role})`, 'info');
    
    // Redirect ไปหน้าแรกตามบทบาท
    if (user.role === 'participant') {
      this.navigateTo('home');
    } else if (user.role === 'organizer') {
      this.navigateTo('organizer-dashboard');
    } else if (user.role === 'reporter') {
      this.navigateTo('reports');
    } else if (user.role === 'admin') {
      this.navigateTo('admin-users');
    }
  },

  updateHeaderBadge() {
    const user = window.store.getCurrentUser();
    const unread = window.store.getNotifications(user.id).filter(n => !n.read).length;
    const dot = document.getElementById('header-notif-dot');
    if (dot) {
      dot.style.display = unread > 0 ? 'block' : 'none';
    }
  },

  // 2. View Switcher
  renderCurrentView() {
    const contentEl = document.getElementById('main-content');
    if (!contentEl) return;

    switch (this.currentRoute) {
      case 'home':
        this.renderHomeView(contentEl);
        break;
      case 'activities':
        this.renderActivitiesView(contentEl);
        break;
      case 'activity-detail':
        this.renderActivityDetailView(contentEl, this.routeParams.id);
        break;
      case 'register':
        this.renderRegisterFormView(contentEl, this.routeParams.id);
        break;
      case 'my-registrations':
        this.renderMyRegistrationsView(contentEl);
        break;
      case 'notifications':
        this.renderNotificationsView(contentEl);
        break;
      case 'profile':
        this.renderProfileView(contentEl);
        break;
      case 'organizer-dashboard':
        this.renderOrganizerDashboardView(contentEl);
        break;
      case 'organizer-activities':
        this.renderOrganizerActivitiesView(contentEl);
        break;
      case 'activity-form':
        this.renderActivityFormView(contentEl, this.routeParams.id);
        break;
      case 'organizer-participants':
        this.renderOrganizerParticipantsView(contentEl);
        break;
      case 'checkin':
        this.renderCheckinView(contentEl);
        break;
      case 'reports':
        this.renderReportsView(contentEl);
        break;
      case 'admin-users':
        this.renderAdminUsersView(contentEl);
        break;
      case 'admin-audit':
        this.renderAdminAuditView(contentEl);
        break;
      case 'admin-settings':
        this.renderAdminSettingsView(contentEl);
        break;
      case 'equipment-loan':
        this.renderEquipmentLoanView(contentEl);
        break;
      default:
        this.renderHomeView(contentEl);
    }
  },

  // ==========================================
  // VIEW: 5.2 หน้าแรก/รายการกิจกรรม (FR-03)
  // ==========================================
  renderHomeView(el) {
    const user = window.store.getCurrentUser();
    const activities = window.store.getActivities().filter(a => a.status !== 'draft');
    const featured = activities[0];
    const others = activities.slice(1);

    el.innerHTML = `
      <div class="app-container">
        <!-- ทักทายผู้ใช้ -->
        <div class="d-flex justify-between align-center mb-4">
          <div>
            <h1 style="font-size: 1.35rem;">สวัสดี, ${user.name}</h1>
            <p class="text-sm text-muted">${user.organization || 'ระบบลงทะเบียนกิจกรรม'}</p>
          </div>
          <span class="badge badge-primary">${user.role}</span>
        </div>

        <!-- ช่องค้นหาคำสำคัญ (FR-03) -->
        <div class="search-box-wrapper">
          <svg class="search-icon-pos" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" id="home-search-input" class="search-input" placeholder="ค้นหาชื่อกิจกรรม, สถานที่...">
        </div>

        <!-- ชิปตัวกรองหมวดหมู่ -->
        <div class="filter-chips-scroll mb-4" id="home-category-chips">
          <button class="chip-btn active" data-cat="all">ทั้งหมด</button>
          <button class="chip-btn" data-cat="อบรม">อบรม</button>
          <button class="chip-btn" data-cat="กีฬา">กีฬา</button>
          <button class="chip-btn" data-cat="สัมมนา">สัมมนา</button>
          <button class="chip-btn" data-cat="นันทนาการ">นันทนาการ</button>
        </div>

        <!-- ฟังก์ชันเสริม: ป้ายแนะนำ ยืมอุปกรณ์ (Design.md 4) -->
        <div class="card" style="background: linear-gradient(135deg, #f0f9ff, #e0f2fe); border: 1px solid #bae6fd; margin-bottom: 1.25rem;">
          <div class="d-flex justify-between align-center">
            <div>
              <div class="badge badge-info" style="margin-bottom: 4px;">ฟังก์ชันเสริมที่เสนอ (Design.md 4)</div>
              <h3 style="font-size: 1rem; color: var(--info-text);">บริการยืม-คืนอุปกรณ์กิจกรรม</h3>
              <p class="text-xs text-muted">ยืมกล้อง, ไมโครโฟน หรือโปรเจกเตอร์สำหรับกิจกรรม</p>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="App.navigateTo('equipment-loan')">ดูรายการ</button>
          </div>
        </div>

        <h2 style="font-size: 1.15rem; margin-bottom: var(--spacing-3);">กิจกรรมแนะนำ</h2>
        <div id="home-activity-list" class="activity-grid">
          ${featured ? this._renderActivityCard(featured) : ''}
          ${others.map(a => this._renderActivityCard(a)).join('')}
        </div>
      </div>
    `;

    // ผูก Event Search & Filter
    const searchInput = el.querySelector('#home-search-input');
    const chipBtns = el.querySelectorAll('#home-category-chips .chip-btn');

    let currentCat = 'all';
    const doFilter = () => {
      const q = searchInput.value.toLowerCase().trim();
      const filtered = window.store.getActivities().filter(a => {
        if (a.status === 'draft') return false;
        const matchCat = currentCat === 'all' || a.category === currentCat;
        const matchQ = !q || a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q) || a.location.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      const listContainer = el.querySelector('#home-activity-list');
      if (filtered.length === 0) {
        listContainer.innerHTML = `
          <div class="state-box" style="grid-column: 1 / -1;">
            <div class="state-box-icon">🔍</div>
            <div class="state-box-title">ไม่พบกิจกรรมที่ค้นหา</div>
            <div class="state-box-desc">ลองค้นหาด้วยคำอื่น หรือเลือกดูหมวดหมู่อื่น</div>
          </div>
        `;
      } else {
        listContainer.innerHTML = filtered.map(a => this._renderActivityCard(a)).join('');
      }
    };

    searchInput.addEventListener('input', doFilter);
    chipBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        chipBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCat = btn.getAttribute('data-cat');
        doFilter();
      });
    });
  },

  // Helper สร้าง Card กิจกรรม
  _renderActivityCard(act) {
    const isFull = act.currentConfirmed >= act.maxCapacity;
    const remaining = Math.max(0, act.maxCapacity - act.currentConfirmed);
    const percent = Math.min(100, Math.round((act.currentConfirmed / act.maxCapacity) * 100));

    let statusBadge = '';
    if (act.status === 'closed') {
      statusBadge = `<span class="badge badge-neutral">ปิดรับสมัคร</span>`;
    } else if (act.status === 'draft') {
      statusBadge = `<span class="badge badge-neutral">ฉบับร่าง</span>`;
    } else if (isFull) {
      statusBadge = `<span class="badge badge-danger">เต็มจำนวน (${act.enableWaitlist ? 'มีคิวสำรอง' : 'ไม่มีคิว'})</span>`;
    } else {
      statusBadge = `<span class="badge badge-success">เปิดรับสมัคร • ว่าง ${remaining} ที่</span>`;
    }

    return `
      <div class="card activity-card">
        <div class="card-banner" style="background: ${act.bannerColor || 'linear-gradient(135deg, #1E3A8A, #3B82F6)'};">
          <span class="badge badge-primary" style="background: rgba(255,255,255,0.25); color:#fff; border:none;">${act.category}</span>
          ${statusBadge}
        </div>
        <div class="card-body">
          <h3 class="card-title">${act.title}</h3>
          
          <div class="meta-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span>${window.ApiService.formatDateTime(act.startDate)}</span>
          </div>

          <div class="meta-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>${act.location}</span>
          </div>

          <!-- โควตา Progress Bar -->
          <div class="quota-wrapper">
            <div class="d-flex justify-between text-xs text-muted">
              <span>ลงทะเบียนแล้ว ${act.currentConfirmed}/${act.maxCapacity} คน</span>
              <span>${percent}%</span>
            </div>
            <div class="quota-bar-bg">
              <div class="quota-bar-fill ${isFull ? 'full' : ''}" style="width: ${percent}%;"></div>
            </div>
          </div>

          <button class="btn btn-primary btn-block mt-2" onclick="App.navigateTo('activity-detail', { id: '${act.id}' })">
            ดูรายละเอียด
          </button>
        </div>
      </div>
    `;
  },

  // ==========================================
  // VIEW: 5.3 หน้ารายละเอียดกิจกรรม (FR-03, FR-05)
  // ==========================================
  renderActivityDetailView(el, activityId) {
    const act = window.store.getActivityById(activityId);
    if (!act) {
      el.innerHTML = `
        <div class="app-container">
          <div class="state-box">
            <div class="state-box-title">ไม่พบข้อมูลกิจกรรม</div>
            <button class="btn btn-secondary mt-4" onclick="App.navigateTo('home')">กลับหน้าแรก</button>
          </div>
        </div>
      `;
      return;
    }

    const user = window.store.getCurrentUser();
    const existingReg = window.store.getRegistrations().find(r => 
      r.activityId === act.id && 
      r.userId === user.id && 
      ['confirmed', 'pending', 'waitlist'].includes(r.status)
    );

    const isFull = act.currentConfirmed >= act.maxCapacity;
    const remaining = Math.max(0, act.maxCapacity - act.currentConfirmed);

    let actionButtonHtml = '';
    if (existingReg) {
      actionButtonHtml = `
        <div class="card" style="background-color: var(--primary-50); border: 1.5px solid var(--primary-500); text-align: center;">
          <div class="font-bold" style="color: var(--primary-800);">คุณได้ลงทะเบียนกิจกรรมนี้แล้ว</div>
          <div class="text-sm text-muted mt-1">สถานะ: <span class="badge ${window.ApiService.getStatusBadgeClass(existingReg.status)}">${window.ApiService.getStatusText(existingReg.status)}</span></div>
          <button class="btn btn-secondary btn-sm mt-2" onclick="App.navigateTo('my-registrations')">ดูรายการของฉัน</button>
        </div>
      `;
    } else if (act.status === 'closed') {
      actionButtonHtml = `<button class="btn btn-secondary btn-block" disabled>ปิดรับสมัครกิจกรรมนี้แล้ว</button>`;
    } else if (isFull) {
      if (act.enableWaitlist) {
        actionButtonHtml = `
          <button class="btn btn-warning btn-block" onclick="App.navigateTo('register', { id: '${act.id}' })">
            ที่นั่งเต็มแล้ว — ลงชื่อในคิวสำรอง (Waiting List)
          </button>
        `;
      } else {
        actionButtonHtml = `<button class="btn btn-secondary btn-block" disabled>เต็มจำนวนแล้ว (ไม่มีคิวสำรอง)</button>`;
      }
    } else {
      actionButtonHtml = `
        <button class="btn btn-primary btn-block" onclick="App.navigateTo('register', { id: '${act.id}' })">
          ${act.requireApproval ? 'ส่งคำขอลงทะเบียน (รออนุมัติ)' : 'ลงทะเบียนเข้าร่วมกิจกรรม'}
        </button>
      `;
    }

    el.innerHTML = `
      <div class="app-container">
        <!-- แถบย้อนกลับ -->
        <div class="view-back-bar">
          <button class="btn-back" onclick="App.navigateTo('home')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="15 18 9 12 15 6"/></svg>
            ย้อนกลับ
          </button>
          <span class="font-bold">รายละเอียดกิจกรรม</span>
        </div>

        <div class="card" style="padding:0; overflow:hidden;">
          <div style="height: 140px; background: ${act.bannerColor || 'linear-gradient(135deg, #1E3A8A, #3B82F6)'}; padding: var(--spacing-4); display:flex; flex-direction:column; justify-content:space-between; color:#fff;">
            <div>
              <span class="badge" style="background: rgba(255,255,255,0.25); color:#fff;">${act.category}</span>
            </div>
            <h1 style="color:#fff; font-size: 1.3rem;">${act.title}</h1>
          </div>

          <div style="padding: var(--spacing-4);">
            <!-- Status & Quota -->
            <div class="d-flex justify-between align-center mb-4">
              <div>
                <div class="text-xs text-muted">สถานะกิจกรรม</div>
                <div class="mt-1">
                  <span class="badge ${window.ApiService.getStatusBadgeClass(act.status)}">${window.ApiService.getStatusText(act.status)}</span>
                </div>
              </div>
              <div style="text-align: right;">
                <div class="text-xs text-muted">จำนวนรับ / คงเหลือ</div>
                <div class="font-bold" style="font-size: 1.1rem; color: ${isFull ? 'var(--danger-600)' : 'var(--primary-700)'}">
                  ${act.currentConfirmed} / ${act.maxCapacity} คน (${isFull ? 'เต็มแล้ว' : `ว่าง ${remaining}`})
                </div>
              </div>
            </div>

            <hr style="border:none; border-top: 1px solid var(--neutral-200); margin: var(--spacing-4) 0;">

            <!-- วันเวลาและสถานที่ -->
            <div style="display: flex; flex-direction: column; gap: var(--spacing-3);" class="mb-4">
              <div class="meta-row">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                <div>
                  <div class="font-bold text-sm">วันเวลาจัดกิจกรรม</div>
                  <div class="text-sm">${window.ApiService.formatDateTime(act.startDate)} ถึง ${window.ApiService.formatDateTime(act.endDate)}</div>
                </div>
              </div>

              <div class="meta-row">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <div>
                  <div class="font-bold text-sm">กำหนดการรับสมัคร</div>
                  <div class="text-sm">เปิด: ${window.ApiService.formatDateTime(act.regStartDate)} | ปิด: ${window.ApiService.formatDateTime(act.regEndDate)}</div>
                  <div class="text-xs text-muted">ยกเลิกได้ถึง: ${window.ApiService.formatDateTime(act.cancelDeadline)}</div>
                </div>
              </div>

              <div class="meta-row">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                <div>
                  <div class="font-bold text-sm">สถานที่</div>
                  <div class="text-sm">${act.location}</div>
                </div>
              </div>

              <div class="meta-row">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                <div>
                  <div class="font-bold text-sm">ผู้จัดกิจกรรม</div>
                  <div class="text-sm">${act.organizerName}</div>
                </div>
              </div>
            </div>

            <!-- รายละเอียด -->
            <div class="mb-4">
              <h3 style="font-size: 1rem; margin-bottom: 6px;">รายละเอียดกิจกรรม</h3>
              <p class="text-sm" style="color: var(--neutral-700); line-height: 1.6;">${act.description}</p>
            </div>

            <!-- คุณสมบัติและเงื่อนไข (FR-03) -->
            <div class="mb-4" style="background-color: var(--neutral-50); padding: var(--spacing-3); border-radius: var(--radius-md); border-left: 3px solid var(--primary-600);">
              <h3 style="font-size: 0.95rem; margin-bottom: 6px;">คุณสมบัติ / เงื่อนไขการสมัคร</h3>
              <ul style="padding-left: 20px; font-size: var(--font-size-sm); color: var(--neutral-700);">
                ${act.conditions.map(c => `<li>${c}</li>`).join('')}
              </ul>
              ${act.requireApproval ? `<div class="text-xs font-bold text-warning mt-2" style="color: var(--warning-text);">* กิจกรรมนี้ต้องผ่านการตรวจสอบและอนุมัติจากผู้จัดก่อนยืนยันสิทธิ์</div>` : ''}
            </div>

            <!-- ปุ่ม Action -->
            ${actionButtonHtml}
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================
  // VIEW: 5.4 แบบฟอร์มลงทะเบียน (FR-04, FR-05)
  // ==========================================
  renderRegisterFormView(el, activityId) {
    const act = window.store.getActivityById(activityId);
    if (!act) {
      el.innerHTML = `<div class="app-container"><div class="state-box">ไม่พบกิจกรรม</div></div>`;
      return;
    }

    const user = window.store.getCurrentUser();
    const isFull = act.currentConfirmed >= act.maxCapacity;

    el.innerHTML = `
      <div class="app-container" style="max-width: 580px;">
        <div class="view-back-bar">
          <button class="btn-back" onclick="App.navigateTo('activity-detail', { id: '${act.id}' })">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="15 18 9 12 15 6"/></svg>
            ย้อนกลับ
          </button>
          <span class="font-bold">${isFull ? 'ลงทะเบียนคิวสำรอง' : 'แบบฟอร์มลงทะเบียน'}</span>
        </div>

        <div class="card">
          <div style="border-bottom: 1px solid var(--neutral-200); padding-bottom: var(--spacing-3); margin-bottom: var(--spacing-4);">
            <div class="badge badge-primary mb-1">${act.category}</div>
            <h2 style="font-size: 1.15rem;">${act.title}</h2>
            <div class="text-xs text-muted mt-1">
              วันจัด: ${window.ApiService.formatDateTime(act.startDate)} | สถานที่: ${act.location}
            </div>
            ${isFull ? `
              <div class="badge badge-warning mt-2" style="display: inline-block;">
                ขณะนี้ที่นั่งเต็มแล้ว การส่งฟอร์มนี้จะเป็นการจัดลำดับเข้า "รายชื่อสำรอง"
              </div>
            ` : ''}
          </div>

          <form id="registration-form" action="process-registration.php" method="POST" novalidate>
            <input type="hidden" name="activityId" value="${act.id}">
            <input type="hidden" name="activityTitle" value="${act.title}">
            <div class="form-group">
              <label class="form-label">
                ชื่อ-นามสกุล <span class="required-mark">*</span>
              </label>
              <input type="text" name="userName" class="form-control" value="${user.name}">
            </div>

            <div class="form-group">
              <label class="form-label">
                อีเมล <span class="required-mark">*</span>
              </label>
              <input type="email" name="userEmail" class="form-control" value="${user.email}">
            </div>

            <div class="form-group">
              <label class="form-label">
                หมายเลขโทรศัพท์ติดต่อ <span class="required-mark">*</span>
              </label>
              <input type="tel" name="userPhone" class="form-control" value="${user.phone}">
            </div>

            <div class="form-group">
              <label class="form-label">ข้อมูลเพิ่มเติมหรือความต้องการพิเศษ (ถ้ามี)</label>
              <textarea name="additionalNote" class="form-control" placeholder="เช่น อาหารที่แพ้, คำถามถึงวิทยากร"></textarea>
            </div>

            <!-- ความเป็นส่วนตัวและเงื่อนไข (NFR-04) -->
            <div class="form-group" style="background-color: var(--neutral-50); padding: var(--spacing-3); border-radius: var(--radius-md);">
              <label class="form-check">
                <input type="checkbox" name="agreeTerms">
                <span class="form-check-label">
                  ฉันได้อ่านและยอมรับเงื่อนไขของกิจกรรม และยินยอมให้ใช้ข้อมูลเพื่อการจัดกิจกรรมตามนโยบายคุ้มครองข้อมูลส่วนบุคคล <span class="required-mark">*</span>
                </span>
              </label>
            </div>

            <div style="display: flex; gap: var(--spacing-2); margin-top: var(--spacing-4);">
              <button type="button" class="btn btn-secondary" style="flex:1;" onclick="App.navigateTo('activity-detail', { id: '${act.id}' })">ยกเลิก</button>
              <button type="submit" class="btn btn-primary" style="flex:2;" id="btn-submit-registration">
                ${isFull ? 'ยืนยันเข้าคิวสำรอง' : (act.requireApproval ? 'ส่งคำขอ (รออนุมัติ)' : 'ตรวจสอบและยืนยัน')}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    // ผูก FormValidator
    const formEl = el.querySelector('#registration-form');
    window.FormValidator.bindForm(formEl, {
      userName: [{ rule: 'required', message: 'กรุณากรอกชื่อ-นามสกุล' }],
      userEmail: [
        { rule: 'required', message: 'กรุณากรอกอีเมล' },
        { rule: 'email', message: 'รูปแบบอีเมลไม่ถูกต้อง' }
      ],
      userPhone: [
        { rule: 'required', message: 'กรุณากรอกเบอร์โทรศัพท์' },
        { rule: 'phone', message: 'กรุณากรอกเบอร์โทร 9-10 หลัก' }
      ],
      agreeTerms: [{ rule: 'checked', message: 'กรุณาทำเครื่องหมายยอมรับเงื่อนไขการสมัคร' }]
    }, async (values, submittedFormEl) => {
      // เปิด Review modal (Wireframe 5.5) ก่อนส่งจริง
      this._openReviewConfirmModal(act, values, submittedFormEl);
    });
  },

  // Modal ตรวจทานข้อมูลก่อนส่ง (Wireframe 5.5)
  _openReviewConfirmModal(act, formValues, formEl) {
    const isFull = act.currentConfirmed >= act.maxCapacity;

    window.UI.confirm({
      title: 'ตรวจสอบข้อมูลก่อนส่ง',
      message: `กิจกรรม: ${act.title}\nผู้สมัคร: ${formValues.userName}\nอีเมล: ${formValues.userEmail}\nเบอร์โทร: ${formValues.userPhone}\nสถานะที่จะได้รับ: ${isFull ? 'รอรายชื่อสำรอง' : (act.requireApproval ? 'รออนุมัติ' : 'ยืนยันทันที')}`,
      confirmText: isFull ? 'ยืนยันเข้าคิว' : 'ยืนยันการลงทะเบียน',
      onConfirm: async () => {
        // ส่งข้อมูลฟอร์มไปยัง PHP Form Handler (process-registration.php) แบบ HTTP POST
        if (formEl) {
          formEl.submit();
          return;
        }
      }
    });
  },

  // Modal ผลการลงทะเบียนสำเร็จ (Wireframe 5.5 หน้า 469-477)
  _showRegistrationSuccessModal(reg, act) {
    const modal = document.getElementById('modal-ticket-success');
    if (!modal) return;

    modal.querySelector('#modal-ticket-title').textContent = act.title;
    modal.querySelector('#modal-ticket-status').className = `badge ${window.ApiService.getStatusBadgeClass(reg.status)}`;
    modal.querySelector('#modal-ticket-status').textContent = window.ApiService.getStatusText(reg.status);
    modal.querySelector('#modal-ticket-code').textContent = reg.id;
    modal.querySelector('#modal-ticket-user').textContent = reg.userName;
    modal.querySelector('#modal-ticket-date').textContent = window.ApiService.formatDateTime(act.startDate);
    modal.querySelector('#modal-ticket-location').textContent = act.location;

    window.UI.openModal('modal-ticket-success');
  },

  // ==========================================
  // VIEW: 5.6 หน้ารายการของฉัน (FR-06, FR-11)
  // ==========================================
  renderMyRegistrationsView(el) {
    const user = window.store.getCurrentUser();
    const allRegs = window.store.getUserRegistrations(user.id);

    el.innerHTML = `
      <div class="app-container">
        <h1 style="font-size: 1.35rem; margin-bottom: var(--spacing-3);">รายการของฉัน</h1>

        <!-- Filter tabs (ทั้งหมด, ยืนยันแล้ว, รออนุมัติ, คิวสำรอง) -->
        <div class="filter-chips-scroll mb-4" id="my-reg-filter">
          <button class="chip-btn active" data-status="all">ทั้งหมด (${allRegs.length})</button>
          <button class="chip-btn" data-status="confirmed">ยืนยันแล้ว</button>
          <button class="chip-btn" data-status="pending">รออนุมัติ</button>
          <button class="chip-btn" data-status="waitlist">รอคิวสำรอง</button>
          <button class="chip-btn" data-status="checked_in">เช็กอินแล้ว</button>
          <button class="chip-btn" data-status="cancelled">ยกเลิกแล้ว</button>
        </div>

        <div id="my-reg-list"></div>
      </div>
    `;

    const listEl = el.querySelector('#my-reg-list');
    const chipBtns = el.querySelectorAll('#my-reg-filter .chip-btn');

    const renderList = (statusFilter = 'all') => {
      let filtered = allRegs;
      if (statusFilter !== 'all') {
        filtered = allRegs.filter(r => r.status === statusFilter);
      }

      if (filtered.length === 0) {
        listEl.innerHTML = `
          <div class="state-box">
            <div class="state-box-icon">🎫</div>
            <div class="state-box-title">ไม่มีรายการลงทะเบียน</div>
            <div class="state-box-desc">คุณยังไม่มีรายการกิจกรรมในสถานะนี้ สามารถค้นหากิจกรรมที่สนใจและลงทะเบียนได้เลย</div>
            <button class="btn btn-primary btn-sm" onclick="App.navigateTo('home')">ค้นหากิจกรรม</button>
          </div>
        `;
        return;
      }

      listEl.innerHTML = filtered.map(reg => {
        const act = window.store.getActivityById(reg.activityId);
        const actTitle = act ? act.title : 'กิจกรรมรหัส: ' + reg.activityId;
        const actDate = act ? window.ApiService.formatDateTime(act.startDate) : '-';
        const actLoc = act ? act.location : '-';

        // เช็คว่าอยู่ในช่วงยกเลิกได้หรือไม่
        const canCancel = ['confirmed', 'pending', 'waitlist'].includes(reg.status);

        // เช็คว่ามีข้อเสนอคิวสำรองรอให้กดยืนยันสิทธิ์หรือไม่ (BR-88)
        const hasWaitlistOffer = reg.status === 'waitlist' && reg.waitlistOfferDeadline && (new Date() < new Date(reg.waitlistOfferDeadline));

        return `
          <div class="card mb-4" style="border-left: 4px solid var(--primary-600);">
            <div class="d-flex justify-between align-center mb-2">
              <span class="badge ${window.ApiService.getStatusBadgeClass(reg.status)}">
                ${window.ApiService.getStatusText(reg.status)}
              </span>
              <span class="text-xs text-muted">รหัส: <strong>${reg.id}</strong></span>
            </div>

            <h3 style="font-size: 1.05rem; margin-bottom: 6px;">${actTitle}</h3>
            
            <div class="meta-row mb-1">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span>${actDate}</span>
            </div>

            <div class="meta-row mb-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${actLoc}</span>
            </div>

            ${reg.status === 'waitlist' ? `
              <div class="card" style="background-color: var(--info-50); border: 1px solid rgba(2, 132, 199, 0.3); padding: 8px 12px; margin: 8px 0;">
                <div class="font-bold text-sm" style="color: var(--info-text);">
                  ลำดับคิวสำรองปัจจุบัน: ลำดับที่ ${reg.waitlistOrder || 1}
                </div>
                ${hasWaitlistOffer ? `
                  <div class="text-xs mt-1" style="color: var(--danger-text); font-weight: bold;">
                    🎉 มีที่นั่งว่างแล้ว! กรุณายืนยันสิทธิ์ก่อน: ${window.ApiService.formatDateTime(reg.waitlistOfferDeadline)}
                  </div>
                  <button class="btn btn-primary btn-sm mt-2" onclick="App.confirmWaitlist('${reg.id}')">ยืนยันรับสิทธิ์เข้าร่วม</button>
                ` : `
                  <div class="text-xs text-muted mt-1">ระบบจะส่งแจ้งเตือนให้ยืนยันสิทธิ์ทันทีเมื่อมีผู้ยกเลิก</div>
                `}
              </div>
            ` : ''}

            ${reg.status === 'checked_in' ? `
              <div class="text-xs" style="color: var(--primary-700); font-weight: bold; margin-bottom: 8px;">
                ✓ เช็กอินเข้าร่วมงานแล้วเมื่อ ${window.ApiService.formatDateTime(reg.checkedInAt)}
              </div>
            ` : ''}

            <div class="d-flex justify-between align-center mt-3 pt-2" style="border-top: 1px solid var(--neutral-100);">
              <button class="btn btn-secondary btn-sm" onclick="App.viewTicketDetail('${reg.id}')">
                ดูบัตร/QR
              </button>
              ${canCancel ? `
                <button class="btn btn-outline-danger btn-sm" onclick="App.cancelRegistration('${reg.id}')">
                  ยกเลิกการสมัคร
                </button>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');
    };

    renderList();

    chipBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        chipBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderList(btn.getAttribute('data-status'));
      });
    });
  },

  // กดยืนยันสิทธิ์ Waiting List
  async confirmWaitlist(regId) {
    const user = window.store.getCurrentUser();
    const res = await window.ApiService.confirmWaitlistOffer(regId, user.id);
    if (res.success) {
      window.UI.showToast(res.message, 'success');
      this.renderCurrentView();
    } else {
      window.UI.showToast(res.message, 'danger');
    }
  },

  // กดยกเลิกการสมัคร (FR-06, BR-84) พร้อมหน้าต่างยืนยัน (5.7)
  cancelRegistration(regId) {
    window.UI.confirm({
      title: 'ยืนยันการยกเลิกการสมัคร?',
      message: 'การยกเลิกจะคืนสิทธิ์ที่นั่งให้กับระบบ และมอบโอกาสให้แก่ผู้ที่มีรายชื่อสำรองในลำดับถัดไป คุณแน่ใจหรือไม่?',
      confirmText: 'ยืนยันยกเลิก',
      isDanger: true,
      onConfirm: async () => {
        const user = window.store.getCurrentUser();
        const res = await window.ApiService.cancelRegistration(regId, user.id);
        if (res.success) {
          window.UI.showToast(res.message, 'info');
          this.renderCurrentView();
        } else {
          window.UI.showToast(res.message, 'danger');
        }
      }
    });
  },

  viewTicketDetail(regId) {
    const reg = window.store.getRegistrations().find(r => r.id === regId);
    if (!reg) return;
    const act = window.store.getActivityById(reg.activityId);
    this._showRegistrationSuccessModal(reg, act || { title: 'กิจกรรม', startDate: '', location: '' });
  },

  // ==========================================
  // VIEW: 5.9 ศูนย์การแจ้งเตือน (FR-07)
  // ==========================================
  renderNotificationsView(el) {
    const user = window.store.getCurrentUser();
    const notifs = window.store.getNotifications(user.id);

    el.innerHTML = `
      <div class="app-container">
        <div class="d-flex justify-between align-center mb-3">
          <h1 style="font-size: 1.35rem;">การแจ้งเตือน</h1>
          <button class="btn btn-secondary btn-sm" id="btn-mark-all-read">อ่านทั้งหมด</button>
        </div>

        <div class="card" style="padding:0; overflow:hidden;">
          ${notifs.length === 0 ? `
            <div class="state-box" style="border:none;">
              <div class="state-box-icon">🔔</div>
              <div class="state-box-title">ไม่มีการแจ้งเตือนใหม่</div>
            </div>
          ` : notifs.map(n => `
            <div class="list-item ${n.read ? '' : 'unread'}" data-id="${n.id}" style="cursor: pointer;">
              <div style="font-size: 1.4rem;">${n.read ? '✉️' : '📩'}</div>
              <div style="flex:1;">
                <div class="d-flex justify-between align-center">
                  <div class="font-bold text-sm">${n.title}</div>
                  <span class="text-xs text-muted">${window.ApiService.formatDateTime(n.createdAt)}</span>
                </div>
                <p class="text-sm mt-1" style="color: var(--neutral-700);">${n.message}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    el.querySelectorAll('.list-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = item.getAttribute('data-id');
        window.store.markNotificationAsRead(id);
        this.navigateTo('my-registrations');
      });
    });

    const markAllBtn = el.querySelector('#btn-mark-all-read');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', () => {
        notifs.forEach(n => window.store.markNotificationAsRead(n.id));
        window.UI.showToast('ทำเครื่องหมายว่าอ่านทั้งหมดแล้ว', 'info');
        this.renderCurrentView();
      });
    }
  },

  // ==========================================
  // VIEW: 5.10 แดชบอร์ดผู้จัดกิจกรรม (FR-02, FR-08, FR-09)
  // ==========================================
  async renderOrganizerDashboardView(el) {
    const user = window.store.getCurrentUser();
    const allActivities = window.store.getActivities();
    const myActs = allActivities.filter(a => a.organizerId === user.id || user.role === 'admin' || user.role === 'reporter');
    const allRegs = window.store.getRegistrations();

    const totalParticipants = allRegs.length;
    const confirmedCount = allRegs.filter(r => r.status === 'confirmed').length;
    const checkedInCount = allRegs.filter(r => r.status === 'checked_in').length;
    const waitlistCount = allRegs.filter(r => r.status === 'waitlist').length;

    el.innerHTML = `
      <div class="app-container">
        <div class="d-flex justify-between align-center mb-4">
          <div>
            <h1 style="font-size: 1.35rem;">แดชบอร์ดผู้จัดกิจกรรม</h1>
            <p class="text-sm text-muted">สรุปภาพรวมและจัดการกิจกรรมที่รับผิดชอบ</p>
          </div>
          ${user.role === 'organizer' || user.role === 'admin' ? `
            <button class="btn btn-primary btn-sm" onclick="App.navigateTo('activity-form')">
              + สร้างกิจกรรมใหม่
            </button>
          ` : ''}
        </div>

        <!-- การ์ดตัวเลขสรุป 4 กล่อง (Wireframe 5.10) -->
        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-label">กิจกรรมทั้งหมด</span>
            <span class="stat-number" style="color: var(--primary-700);">${myActs.length}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">ผู้สมัครทั้งหมด</span>
            <span class="stat-number">${totalParticipants}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">ยืนยันแล้ว</span>
            <span class="stat-number" style="color: var(--success-600);">${confirmedCount}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">เช็กอินแล้ว</span>
            <span class="stat-number" style="color: var(--info-600);">${checkedInCount}</span>
          </div>
        </div>

        <!-- ทางลัดการปฏิบัติงานด่วน (Quick Actions) -->
        <div class="d-flex gap-2 mb-4" style="flex-wrap: wrap;">
          <button class="btn btn-secondary btn-sm" onclick="App.navigateTo('checkin')">
            📷 ระบบเช็กอิน (QR/รหัส)
          </button>
          <button class="btn btn-secondary btn-sm" onclick="App.navigateTo('organizer-participants')">
            👥 ตรวจสอบรายชื่อ & อนุมัติ
          </button>
          <button class="btn btn-secondary btn-sm" onclick="App.navigateTo('reports')">
            📊 ดูรายงานและส่งออก CSV
          </button>
        </div>

        <h2 style="font-size: 1.15rem; margin-bottom: var(--spacing-3);">รายการกิจกรรมที่รับผิดชอบ</h2>
        <div class="activity-grid">
          ${myActs.map(act => {
            const actRegs = allRegs.filter(r => r.activityId === act.id);
            const conf = actRegs.filter(r => r.status === 'confirmed').length;
            const chk = actRegs.filter(r => r.status === 'checked_in').length;
            const pend = actRegs.filter(r => r.status === 'pending').length;

            return `
              <div class="card">
                <div class="d-flex justify-between align-center mb-2">
                  <span class="badge ${window.ApiService.getStatusBadgeClass(act.status)}">
                    ${window.ApiService.getStatusText(act.status)}
                  </span>
                  <span class="text-xs text-muted">${act.category}</span>
                </div>

                <h3 style="font-size: 1.05rem;">${act.title}</h3>
                <div class="text-xs text-muted mt-1">จัดวันที่: ${window.ApiService.formatDateTime(act.startDate)}</div>

                <div class="mt-3 p-2" style="background-color: var(--neutral-50); border-radius: var(--radius-sm); font-size: 0.8rem;">
                  <div class="d-flex justify-between">
                    <span>จำนวนรับ: <strong>${act.maxCapacity} คน</strong></span>
                    <span>ยืนยัน: <strong style="color:var(--success-600);">${conf + chk} คน</strong></span>
                  </div>
                  <div class="d-flex justify-between mt-1">
                    <span>เช็กอิน: <strong>${chk} คน</strong></span>
                    <span>รออนุมัติ: <strong style="color:var(--warning-600);">${pend} คน</strong></span>
                  </div>
                </div>

                <div class="d-flex gap-2 mt-3">
                  <button class="btn btn-secondary btn-sm" style="flex:1;" onclick="App.navigateTo('activity-form', { id: '${act.id}' })">
                    แก้ไข
                  </button>
                  <button class="btn btn-primary btn-sm" style="flex:1;" onclick="App.navigateTo('organizer-participants', { actId: '${act.id}' })">
                    ดูผู้สมัคร (${actRegs.length})
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  // ==========================================
  // VIEW: 5.11 สร้าง/แก้ไขกิจกรรม (FR-02)
  // ==========================================
  renderActivityFormView(el, activityId) {
    const isEdit = Boolean(activityId);
    const existing = isEdit ? window.store.getActivityById(activityId) : null;
    const user = window.store.getCurrentUser();

    el.innerHTML = `
      <div class="app-container" style="max-width: 640px;">
        <div class="view-back-bar">
          <button class="btn-back" onclick="App.navigateTo('organizer-dashboard')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="15 18 9 12 15 6"/></svg>
            ย้อนกลับ
          </button>
          <span class="font-bold">${isEdit ? 'แก้ไขกิจกรรม' : 'สร้างกิจกรรมใหม่'}</span>
        </div>

        <div class="card">
          <form id="activity-manage-form" novalidate>
            <div class="form-group">
              <label class="form-label">ชื่อกิจกรรม <span class="required-mark">*</span></label>
              <input type="text" name="title" class="form-control" value="${existing ? existing.title : ''}" placeholder="เช่น อบรมการใช้งาน AI เบื้องต้น">
            </div>

            <div class="form-group">
              <label class="form-label">ประเภทกิจกรรม <span class="required-mark">*</span></label>
              <select name="category" class="form-control">
                <option value="อบรม" ${existing && existing.category === 'อบรม' ? 'selected' : ''}>อบรม (Workshop/Training)</option>
                <option value="กีฬา" ${existing && existing.category === 'กีฬา' ? 'selected' : ''}>กีฬา (Sports & Games)</option>
                <option value="สัมมนา" ${existing && existing.category === 'สัมมนา' ? 'selected' : ''}>สัมมนา (Seminar)</option>
                <option value="นันทนาการ" ${existing && existing.category === 'นันทนาการ' ? 'selected' : ''}>นันทนาการ/อาสา (Recreation)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">รายละเอียดกิจกรรม <span class="required-mark">*</span></label>
              <textarea name="description" class="form-control" rows="3">${existing ? existing.description : ''}</textarea>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3);">
              <div class="form-group">
                <label class="form-label">วันเวลาเริ่มกิจกรรม <span class="required-mark">*</span></label>
                <input type="datetime-local" name="startDate" class="form-control" value="${existing ? existing.startDate : '2026-12-01T09:00'}">
              </div>
              <div class="form-group">
                <label class="form-label">วันเวลาสิ้นสุด <span class="required-mark">*</span></label>
                <input type="datetime-local" name="endDate" class="form-control" value="${existing ? existing.endDate : '2026-12-01T16:00'}">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">สถานที่จัดกิจกรรม <span class="required-mark">*</span></label>
              <input type="text" name="location" class="form-control" value="${existing ? existing.location : ''}" placeholder="ระบุอาคารและห้องจัดกิจกรรม">
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-3);">
              <div class="form-group">
                <label class="form-label">จำนวนรับ (คน) <span class="required-mark">*</span></label>
                <input type="number" name="maxCapacity" class="form-control" min="1" value="${existing ? existing.maxCapacity : '30'}">
              </div>
              <div class="form-group">
                <label class="form-label">ปิดรับสมัคร <span class="required-mark">*</span></label>
                <input type="datetime-local" name="regEndDate" class="form-control" value="${existing ? existing.regEndDate : '2026-11-30T18:00'}">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">คุณสมบัติ/เงื่อนไขการสมัคร (คั่นด้วยเครื่องหมายจุลภาค , )</label>
              <input type="text" name="conditions" class="form-control" value="${existing ? existing.conditions.join(', ') : 'เปิดรับนักศึกษาและบุคคลทั่วไป, สุขภาพแข็งแรง'}" placeholder="เงื่อนไขข้อ 1, เงื่อนไขข้อ 2">
            </div>

            <div class="form-group" style="background-color: var(--neutral-50); padding: var(--spacing-3); border-radius: var(--radius-md);">
              <label class="form-check">
                <input type="checkbox" name="requireApproval" ${existing && existing.requireApproval ? 'checked' : ''}>
                <span class="form-check-label">ต้องผ่านการอนุมัติจากผู้จัดก่อน (Pending Status)</span>
              </label>
              <label class="form-check" style="margin-bottom:0;">
                <input type="checkbox" name="enableWaitlist" ${!existing || existing.enableWaitlist ? 'checked' : ''}>
                <span class="form-check-label">เปิดรับรายชื่อสำรอง (Waiting List) เมื่อเต็ม</span>
              </label>
            </div>

            <div class="form-group">
              <label class="form-label">สถานะการเผยแพร่</label>
              <select name="status" class="form-control">
                <option value="open" ${!existing || existing.status === 'open' ? 'selected' : ''}>เปิดรับสมัครทันที (Published)</option>
                <option value="draft" ${existing && existing.status === 'draft' ? 'selected' : ''}>บันทึกเป็นฉบับร่าง (Draft)</option>
                <option value="closed" ${existing && existing.status === 'closed' ? 'selected' : ''}>ปิดรับสมัคร (Closed)</option>
              </select>
            </div>

            <div class="d-flex gap-2 mt-4">
              <button type="button" class="btn btn-secondary" style="flex:1;" onclick="App.navigateTo('organizer-dashboard')">ยกเลิก</button>
              <button type="submit" class="btn btn-primary" style="flex:2;">บันทึกกิจกรรม</button>
            </div>
          </form>
        </div>
      </div>
    `;

    // ผูก Form Validation
    const formEl = el.querySelector('#activity-manage-form');
    window.FormValidator.bindForm(formEl, {
      title: [{ rule: 'required', message: 'กรุณากรอกชื่อกิจกรรม' }],
      description: [{ rule: 'required', message: 'กรุณากรอกรายละเอียด' }],
      location: [{ rule: 'required', message: 'กรุณาระบุสถานที่' }],
      maxCapacity: [{ rule: 'min', param: 1, message: 'จำนวนรับต้องไม่น้อยกว่า 1 คน' }],
      endDate: [{ rule: 'dateAfter', otherField: 'startDate', message: 'วันเวลาสิ้นสุดต้องอยู่หลังวันเริ่มต้น' }]
    }, async (values) => {
      const payload = {
        id: existing ? existing.id : undefined,
        title: values.title,
        category: values.category,
        description: values.description,
        startDate: values.startDate,
        endDate: values.endDate,
        regStartDate: existing ? existing.regStartDate : new Date().toISOString().slice(0, 16),
        regEndDate: values.regEndDate,
        cancelDeadline: values.regEndDate,
        location: values.location,
        maxCapacity: parseInt(values.maxCapacity, 10),
        currentConfirmed: existing ? existing.currentConfirmed : 0,
        requireApproval: Boolean(values.requireApproval),
        enableWaitlist: Boolean(values.enableWaitlist),
        status: values.status,
        conditions: values.conditions.split(',').map(s => s.trim()).filter(Boolean),
        organizerId: user.id,
        organizerName: user.name,
        bannerColor: existing ? existing.bannerColor : 'linear-gradient(135deg, #2563EB, #1D4ED8)'
      };

      const res = await window.ApiService.saveActivity(payload);
      if (res.success) {
        window.UI.showToast(res.message, 'success');
        this.navigateTo('organizer-dashboard');
      }
    });
  },

  // ==========================================
  // VIEW: 5.12 รายชื่อผู้สมัคร & การอนุมัติ (FR-05, FR-10, FR-11)
  // ==========================================
  renderOrganizerParticipantsView(el) {
    const allActivities = window.store.getActivities();
    const allRegs = window.store.getRegistrations();
    let selectedActId = this.routeParams.actId || (allActivities[0] ? allActivities[0].id : '');

    el.innerHTML = `
      <div class="app-container">
        <h1 style="font-size: 1.35rem; margin-bottom: var(--spacing-3);">รายชื่อผู้สมัครและการอนุมัติ</h1>

        <!-- เลือกกิจกรรม -->
        <div class="form-group mb-3">
          <label class="form-label">เลือกกิจกรรม:</label>
          <select id="select-manage-act" class="form-control">
            ${allActivities.map(a => `
              <option value="${a.id}" ${a.id === selectedActId ? 'selected' : ''}>${a.title} (${a.currentConfirmed}/${a.maxCapacity} คน)</option>
            `).join('')}
          </select>
        </div>

        <!-- Filter สถานะ -->
        <div class="filter-chips-scroll mb-4" id="manage-status-filter">
          <button class="chip-btn active" data-status="all">ทั้งหมด</button>
          <button class="chip-btn" data-status="pending">รออนุมัติ</button>
          <button class="chip-btn" data-status="confirmed">ยืนยันแล้ว</button>
          <button class="chip-btn" data-status="waitlist">คิวสำรอง</button>
          <button class="chip-btn" data-status="checked_in">เช็กอินแล้ว</button>
        </div>

        <div id="participant-list-container"></div>
      </div>
    `;

    const selectEl = el.querySelector('#select-manage-act');
    const container = el.querySelector('#participant-list-container');
    const chipBtns = el.querySelectorAll('#manage-status-filter .chip-btn');

    let currentStatus = 'all';

    const renderList = () => {
      const actId = selectEl.value;
      let regs = window.store.getRegistrations().filter(r => r.activityId === actId);

      if (currentStatus !== 'all') {
        regs = regs.filter(r => r.status === currentStatus);
      }

      if (regs.length === 0) {
        container.innerHTML = `
          <div class="state-box">
            <div class="state-box-title">ไม่มีรายชื่อผู้สมัครในกลุ่มนี้</div>
          </div>
        `;
        return;
      }

      container.innerHTML = regs.map(reg => `
        <div class="card mb-3" style="padding: var(--spacing-3) var(--spacing-4);">
          <div class="d-flex justify-between align-center">
            <div>
              <div class="d-flex align-center gap-2">
                <strong style="font-size: 1rem;">${reg.userName}</strong>
                <span class="badge ${window.ApiService.getStatusBadgeClass(reg.status)}">
                  ${window.ApiService.getStatusText(reg.status)}
                </span>
                ${reg.waitlistOrder ? `<span class="badge badge-info">คิวที่ ${reg.waitlistOrder}</span>` : ''}
              </div>
              <div class="text-xs text-muted mt-1">
                อีเมล: ${reg.userEmail} | โทร: ${reg.userPhone} | รหัส: ${reg.id}
              </div>
              ${reg.additionalNote ? `<div class="text-xs text-muted mt-1">หมายเหตุ: ${reg.additionalNote}</div>` : ''}
            </div>

            <!-- ปุ่มอนุมัติ / ปฏิเสธ กรณี Pending (FR-05) -->
            ${reg.status === 'pending' ? `
              <div class="d-flex gap-2">
                <button class="btn btn-primary btn-sm" onclick="App.approveParticipant('${reg.id}', 'confirmed')">อนุมัติ</button>
                <button class="btn btn-outline-danger btn-sm" onclick="App.approveParticipant('${reg.id}', 'rejected')">ปฏิเสธ</button>
              </div>
            ` : ''}
          </div>
        </div>
      `).join('');
    };

    selectEl.addEventListener('change', renderList);
    chipBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        chipBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentStatus = btn.getAttribute('data-status');
        renderList();
      });
    });

    renderList();
  },

  async approveParticipant(regId, decision) {
    const res = await window.ApiService.updateRegistrationApproval(regId, decision);
    if (res.success) {
      window.UI.showToast(res.message, 'success');
      this.renderCurrentView();
    } else {
      window.UI.showToast(res.message, 'danger');
    }
  },

  // ==========================================
  // VIEW: 5.13 หน้าเช็กอิน (FR-08)
  // ==========================================
  renderCheckinView(el) {
    const allActivities = window.store.getActivities();
    const activeAct = allActivities[0];

    el.innerHTML = `
      <div class="app-container" style="max-width: 580px;">
        <h1 style="font-size: 1.35rem; margin-bottom: var(--spacing-3);">เช็กอินเข้าร่วมกิจกรรม</h1>

        <div class="card">
          <div class="form-group">
            <label class="form-label">เลือกกิจกรรมสำหรับเช็กอิน:</label>
            <select id="checkin-act-select" class="form-control">
              ${allActivities.map(a => `
                <option value="${a.id}">${a.title}</option>
              `).join('')}
            </select>
          </div>

          <!-- แถบจำลองเครื่องสแกน QR Code (FR-08) -->
          <div style="background-color: var(--neutral-900); color: #fff; padding: var(--spacing-4); border-radius: var(--radius-md); text-align: center; margin-bottom: var(--spacing-4);">
            <div style="font-size: 2rem; margin-bottom: 4px;">📷</div>
            <div class="font-bold text-sm">กล้องสแกน QR Code จำลอง</div>
            <p class="text-xs text-muted" style="color: #94a3b8;">หันกล้องไปที่ QR Code บนบัตรผู้เข้าร่วม หรือกรอกรหัสลงทะเบียนด้านล่าง</p>
            <div class="d-flex justify-center gap-2 mt-3">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-demo-scan-1">จำลองสแกน REG-2026-001</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-demo-scan-4">จำลองสแกน REG-2026-004</button>
            </div>
          </div>

          <form id="checkin-manual-form" class="d-flex gap-2 mb-4">
            <input type="text" id="checkin-input" class="form-control" placeholder="พิมพ์รหัส เช่น REG-2026-001 หรือชื่อผู้เข้าร่วม">
            <button type="submit" class="btn btn-primary" style="white-space:nowrap;">ยืนยันเช็กอิน</button>
          </form>

          <div id="checkin-result-box"></div>
        </div>
      </div>
    `;

    const selectEl = el.querySelector('#checkin-act-select');
    const inputEl = el.querySelector('#checkin-input');
    const formEl = el.querySelector('#checkin-manual-form');
    const resultBox = el.querySelector('#checkin-result-box');

    const executeCheckIn = async (code) => {
      if (!code) {
        window.UI.showToast('กรุณากรอกรหัสลงทะเบียน', 'warning');
        return;
      }
      const actId = selectEl.value;
      const res = await window.ApiService.checkInParticipant(actId, code);

      if (res.success) {
        resultBox.innerHTML = `
          <div class="card" style="background-color: var(--success-50); border: 2px solid var(--success-600); text-align: center;">
            <div style="font-size: 2rem; color: var(--success-600);">✓</div>
            <h3 style="color: var(--success-text);">${res.message}</h3>
            <div class="text-sm mt-1">รหัส: <strong>${res.data.id}</strong></div>
            <div class="text-xs text-muted">เวลาเช็กอิน: ${window.ApiService.formatDateTime(res.data.checkedInAt)}</div>
          </div>
        `;
        window.UI.showToast(res.message, 'success');
      } else {
        resultBox.innerHTML = `
          <div class="card" style="background-color: var(--danger-50); border: 2px solid var(--danger-600); text-align: center;">
            <div style="font-size: 2rem; color: var(--danger-600);">✕</div>
            <h3 style="color: var(--danger-text);">ไม่สามารถเช็กอินได้</h3>
            <p class="text-sm mt-1" style="color: var(--danger-text);">${res.message}</p>
          </div>
        `;
        window.UI.showToast(res.message, 'danger');
      }
    };

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      executeCheckIn(inputEl.value);
    });

    el.querySelector('#btn-demo-scan-1').addEventListener('click', () => {
      inputEl.value = 'REG-2026-001';
      executeCheckIn('REG-2026-001');
    });

    el.querySelector('#btn-demo-scan-4').addEventListener('click', () => {
      inputEl.value = 'REG-2026-004';
      executeCheckIn('REG-2026-004');
    });
  },

  // ==========================================
  // VIEW: 5.14 หน้ารายงานและส่งออกข้อมูล (FR-09)
  // ==========================================
  async renderReportsView(el) {
    const allActivities = window.store.getActivities();
    let currentFilterAct = 'all';

    const loadData = async (actId) => {
      const res = await window.ApiService.getReportData(actId);
      const { summary, activityStats } = res;

      el.innerHTML = `
        <div class="app-container">
          <div class="d-flex justify-between align-center mb-3">
            <div>
              <h1 style="font-size: 1.35rem;">รายงานกิจกรรมและสถิติ</h1>
              <p class="text-sm text-muted">สรุปจำนวนผู้สมัคร ผู้ยกเลิก และอัตราการเข้าร่วมจริง (FR-09)</p>
            </div>
            <button class="btn btn-primary btn-sm" id="btn-export-csv">
              📥 ส่งออก CSV
            </button>
          </div>

          <!-- ตัวกรองกิจกรรม -->
          <div class="form-group mb-4">
            <label class="form-label">เลือกกิจกรรมที่ต้องการดูรายงาน:</label>
            <select id="report-act-select" class="form-control">
              <option value="all">ทุกกิจกรรม (${allActivities.length} รายการ)</option>
              ${allActivities.map(a => `
                <option value="${a.id}" ${a.id === actId ? 'selected' : ''}>${a.title}</option>
              `).join('')}
            </select>
          </div>

          <!-- สรุปตัวเลขสถิติ (FR-09) -->
          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-label">ผู้สมัครทั้งหมด</span>
              <span class="stat-number">${summary.totalRegistered}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">ยืนยันแล้ว</span>
              <span class="stat-number" style="color: var(--success-600);">${summary.totalConfirmed}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">เช็กอินร่วมงาน</span>
              <span class="stat-number" style="color: var(--primary-600);">${summary.totalCheckedIn}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">ยกเลิก</span>
              <span class="stat-number" style="color: var(--danger-600);">${summary.totalCancelled}</span>
            </div>
          </div>

          <!-- แผนภูมิสรุปแบบ CSS Progress Bars -->
          <div class="card mb-4">
            <h3 style="font-size: 1.05rem; margin-bottom: var(--spacing-3);">อัตราการเข้าร่วมกิจกรรมจริง (Attendance Rate)</h3>
            <div style="font-size: 2rem; font-weight: 800; color: var(--primary-700);">
              ${summary.attendanceRate}%
            </div>
            <div class="quota-bar-bg" style="height: 10px; margin-top: 6px;">
              <div class="quota-bar-fill" style="width: ${summary.attendanceRate}%;"></div>
            </div>
            <div class="text-xs text-muted mt-2">
              คำนวณจากจำนวนผู้ที่เช็กอินเทียบกับผู้ที่ได้รับการยืนยันสิทธิ์ทั้งหมด
            </div>
          </div>

          <h2 style="font-size: 1.15rem; margin-bottom: var(--spacing-3);">รายละเอียดแยกตามกิจกรรม</h2>
          <div class="table-responsive card" style="padding:0; overflow:hidden;">
            <table style="width: 100%; border-collapse: collapse; font-size: var(--font-size-sm); text-align: left;">
              <thead>
                <tr style="background-color: var(--neutral-100); border-bottom: 1px solid var(--neutral-300);">
                  <th style="padding: 10px 14px;">ชื่อกิจกรรม</th>
                  <th style="padding: 10px 14px;">ความจุ</th>
                  <th style="padding: 10px 14px;">ยืนยัน</th>
                  <th style="padding: 10px 14px;">เช็กอิน</th>
                  <th style="padding: 10px 14px;">ยกเลิก</th>
                  <th style="padding: 10px 14px;">คิวสำรอง</th>
                </tr>
              </thead>
              <tbody>
                ${activityStats.map(item => `
                  <tr style="border-bottom: 1px solid var(--neutral-200);">
                    <td style="padding: 10px 14px; font-weight: 600;">${item.title}</td>
                    <td style="padding: 10px 14px;">${item.maxCapacity}</td>
                    <td style="padding: 10px 14px; color: var(--success-700); font-weight: bold;">${item.confirmed}</td>
                    <td style="padding: 10px 14px; color: var(--primary-700); font-weight: bold;">${item.checkedIn}</td>
                    <td style="padding: 10px 14px; color: var(--danger-600);">${item.cancelled}</td>
                    <td style="padding: 10px 14px; color: var(--info-600);">${item.waitlist}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      el.querySelector('#report-act-select').addEventListener('change', (e) => {
        loadData(e.target.value);
      });

      el.querySelector('#btn-export-csv').addEventListener('click', () => {
        window.ApiService.exportToCsv(actId);
        window.UI.showToast('ส่งออกไฟล์ CSV สำเร็จเรียบร้อยแล้ว', 'success');
      });
    };

    loadData(currentFilterAct);
  },

  // ==========================================
  // VIEW: 5.15 ผู้ดูแลระบบ: ผู้ใช้ & ประวัติ Audit Log (FR-01, FR-10)
  // ==========================================
  renderAdminUsersView(el) {
    const users = window.APP_MOCK.USERS;

    el.innerHTML = `
      <div class="app-container">
        <h1 style="font-size: 1.35rem; margin-bottom: var(--spacing-3);">จัดการบัญชีผู้ใช้และบทบาท (FR-01)</h1>

        <div class="card" style="padding:0; overflow:hidden;">
          <div class="table-responsive">
            <table style="width: 100%; border-collapse: collapse; font-size: var(--font-size-sm);">
              <thead>
                <tr style="background-color: var(--neutral-100); border-bottom: 1px solid var(--neutral-300);">
                  <th style="padding: 10px 14px; text-align:left;">ชื่อผู้ใช้</th>
                  <th style="padding: 10px 14px; text-align:left;">อีเมล</th>
                  <th style="padding: 10px 14px; text-align:left;">บทบาท (Role)</th>
                  <th style="padding: 10px 14px; text-align:left;">หน่วยงาน</th>
                  <th style="padding: 10px 14px; text-align:center;">สลับเป็นผู้ใช้นี้</th>
                </tr>
              </thead>
              <tbody>
                ${users.map(u => `
                  <tr style="border-bottom: 1px solid var(--neutral-200);">
                    <td style="padding: 10px 14px; font-weight: 600;">${u.name}</td>
                    <td style="padding: 10px 14px;">${u.email}</td>
                    <td style="padding: 10px 14px;"><span class="badge badge-primary">${u.role}</span></td>
                    <td style="padding: 10px 14px;">${u.organization}</td>
                    <td style="padding: 10px 14px; text-align:center;">
                      <button class="btn btn-secondary btn-sm" onclick="App.switchUserAndGo('${u.role}')">เข้าใช้งาน</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  switchUserAndGo(role) {
    window.store.switchUserByRole(role);
  },

  renderAdminAuditView(el) {
    const logs = window.store.getAuditLogs();

    el.innerHTML = `
      <div class="app-container">
        <h1 style="font-size: 1.35rem; margin-bottom: var(--spacing-3);">ประวัติการทำรายการ (Audit Log FR-10)</h1>
        <p class="text-xs text-muted mb-3">บันทึกเหตุการณ์สำคัญ การสร้างกิจกรรม การตัดโควตา และการเช็กอินเพื่อความโปร่งใส</p>

        <div class="card" style="padding:0; overflow:hidden;">
          ${logs.map(log => `
            <div class="list-item">
              <div style="flex:1;">
                <div class="d-flex justify-between align-center">
                  <span class="badge badge-neutral" style="font-family:monospace;">${log.action}</span>
                  <span class="text-xs text-muted">${window.ApiService.formatDateTime(log.timestamp)}</span>
                </div>
                <div class="text-sm font-bold mt-1">${log.operatorName}</div>
                <p class="text-xs text-muted mt-1">${log.details}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderAdminSettingsView(el) {
    el.innerHTML = `
      <div class="app-container">
        <h1 style="font-size: 1.35rem; margin-bottom: var(--spacing-3);">ตั้งค่าระบบ (Settings)</h1>
        <div class="card">
          <h3 style="font-size: 1.05rem; margin-bottom: 12px;">การควบคุมข้อมูลและการจำลอง</h3>
          <p class="text-sm text-muted mb-4">ระบบนี้พัฒนาด้วย HTML5, CSS3 และ Pure Vanilla JavaScript พร้อมสถาปัตยกรรม Service Layer ที่พร้อมเสียบต่อ Backend PHP / MySQL ได้ทันที</p>

          <button class="btn btn-danger btn-block" id="btn-reset-data-2">
            รีเซ็ตข้อมูลจำลองทั้งหมดเป็นค่าเริ่มต้น (Reset Data)
          </button>
        </div>
      </div>
    `;

    el.querySelector('#btn-reset-data-2').addEventListener('click', () => {
      document.getElementById('btn-reset-data').click();
    });
  },

  // ==========================================
  // VIEW: 4. ข้อเสนอฟังก์ชันเสริม ยืมอุปกรณ์ (Design.md 4)
  // ==========================================
  renderEquipmentLoanView(el) {
    const list = window.APP_MOCK.EQUIPMENTS;

    el.innerHTML = `
      <div class="app-container">
        <div class="view-back-bar">
          <button class="btn-back" onclick="App.navigateTo('home')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="15 18 9 12 15 6"/></svg>
            ย้อนกลับ
          </button>
          <span class="font-bold">บริการยืมอุปกรณ์ (Proposed Feature)</span>
        </div>

        <div class="card mb-4" style="background-color: var(--info-50); border: 1px solid rgba(2,132,199,0.3);">
          <div class="font-bold text-sm" style="color: var(--info-text);">หมายเหตุตามเอกสาร Design.md หัวข้อที่ 4:</div>
          <p class="text-xs text-muted mt-1">ฟังก์ชันยืมอุปกรณ์นี้เป็นข้อเสนอเสริม (Proposed Feature) เพิ่มเติมจาก FR-01 ถึง FR-11 เพื่อแสดง User Flow การยืม-คืนอุปกรณ์สนับสนุนการจัดกิจกรรม</p>
        </div>

        <div class="activity-grid">
          ${list.map(eq => `
            <div class="card">
              <div class="d-flex justify-between align-center mb-2">
                <span class="badge badge-primary">${eq.category}</span>
                <span class="badge ${eq.available > 0 ? 'badge-success' : 'badge-danger'}">
                  ${eq.available > 0 ? `พร้อมให้ยืม ${eq.available}/${eq.total} ชิ้น` : 'ถูกยืมหมดแล้ว'}
                </span>
              </div>

              <h3 style="font-size: 1.05rem;">${eq.name}</h3>
              <div class="text-xs text-muted mt-1">สถานที่รับ: ${eq.location}</div>
              <div class="text-xs text-muted mt-1">เงื่อนไข: ${eq.conditions}</div>

              <button class="btn btn-primary btn-block btn-sm mt-3" ${eq.available === 0 ? 'disabled' : ''} onclick="App.loanEquipment('${eq.id}')">
                ส่งคำขอยืมอุปกรณ์
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  loanEquipment(eqId) {
    const eq = window.APP_MOCK.EQUIPMENTS.find(e => e.id === eqId);
    if (!eq) return;

    window.UI.confirm({
      title: 'ส่งคำขอยืมอุปกรณ์',
      message: `ต้องการส่งคำขอยืม "${eq.name}" หรือไม่? ระบบจะส่งคำขอไปยังผู้ดูแลอุปกรณ์เพื่อรออนุมัติ`,
      confirmText: 'ส่งคำขอยืม',
      onConfirm: () => {
        window.UI.showToast(`ส่งคำขอยืม "${eq.name}" เรียบร้อยแล้ว (สถานะ: รออนุมัติ)`, 'success');
      }
    });
  },

  // ==========================================
  // VIEW: ข้อมูลโปรไฟล์ / บัญชีของฉัน
  // ==========================================
  renderProfileView(el) {
    const user = window.store.getCurrentUser();

    el.innerHTML = `
      <div class="app-container" style="max-width: 540px;">
        <h1 style="font-size: 1.35rem; margin-bottom: var(--spacing-3);">บัญชีผู้ใช้</h1>

        <div class="card text-center" style="padding: var(--spacing-6);">
          <div style="width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-600), var(--primary-800)); color:#fff; font-size: 2rem; display:flex; align-items:center; justify-content:center; margin: 0 auto var(--spacing-3);">
            ${user.name.charAt(0)}
          </div>
          <h2 style="font-size: 1.2rem;">${user.name}</h2>
          <div class="text-sm text-muted">${user.email}</div>
          <div class="mt-2">
            <span class="badge badge-primary">${user.role}</span>
          </div>

          <hr style="border:none; border-top: 1px solid var(--neutral-200); margin: var(--spacing-4) 0;">

          <div style="text-align: left;" class="text-sm">
            <div class="mb-2"><strong>เบอร์โทรศัพท์:</strong> ${user.phone}</div>
            <div class="mb-2"><strong>หน่วยงาน:</strong> ${user.organization || '-'}</div>
            <div class="mb-2"><strong>รหัสผู้ใช้:</strong> ${user.id}</div>
          </div>

          <div class="mt-4">
            <button class="btn btn-secondary btn-block" onclick="App.navigateTo('my-registrations')">
              ดูประวัติการลงทะเบียนของฉัน
            </button>
          </div>
        </div>
      </div>
    `;
  }
};

window.App = App;

// เมื่อโหลด DOM เสร็จ ให้เริ่มแอปพลิเคชัน
document.addEventListener('DOMContentLoaded', () => {
  window.App.init();
});
