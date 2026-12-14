/**
 * Store - ตัวจัดการข้อมูลจำลอง (State Management & LocalStorage Persistence)
 * รองรับการจำลองฐานข้อมูล พร้อม Event Bus แจ้งเตือนเมื่อข้อมูลเปลี่ยน
 */

class AppStore {
  constructor() {
    this.STORAGE_KEYS = {
      CURRENT_USER: 'act_reg_current_user',
      ACTIVITIES: 'act_reg_activities',
      REGISTRATIONS: 'act_reg_registrations',
      NOTIFICATIONS: 'act_reg_notifications',
      AUDIT_LOGS: 'act_reg_logs',
      EQUIPMENTS: 'act_reg_equipments'
    };
    this.listeners = new Map();
    this.init();
  }

  init() {
    // โหลดหรือตั้งค่าเริ่มต้นถ้ายังไม่มีใน LocalStorage
    if (!localStorage.getItem(this.STORAGE_KEYS.ACTIVITIES)) {
      this.resetToDefaults();
    } else {
      // ตรวจสอบ Current User
      if (!this.getCurrentUser()) {
        this.setCurrentUser(window.APP_MOCK.USERS[0]);
      }
    }
  }

  resetToDefaults() {
    localStorage.setItem(this.STORAGE_KEYS.ACTIVITIES, JSON.stringify(window.APP_MOCK.ACTIVITIES));
    localStorage.setItem(this.STORAGE_KEYS.REGISTRATIONS, JSON.stringify(window.APP_MOCK.REGISTRATIONS));
    localStorage.setItem(this.STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(window.APP_MOCK.NOTIFICATIONS));
    localStorage.setItem(this.STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(window.APP_MOCK.AUDIT_LOGS));
    localStorage.setItem(this.STORAGE_KEYS.EQUIPMENTS, JSON.stringify(window.APP_MOCK.EQUIPMENTS));
    this.setCurrentUser(window.APP_MOCK.USERS[0]); // default participant
    this.emit('stateChanged', { type: 'RESET_ALL' });
  }

  // --- Current User Management ---
  getCurrentUser() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEYS.CURRENT_USER);
      return data ? JSON.parse(data) : window.APP_MOCK.USERS[0];
    } catch (e) {
      return window.APP_MOCK.USERS[0];
    }
  }

  setCurrentUser(user) {
    localStorage.setItem(this.STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    this.emit('userChanged', user);
  }

  switchUserByRole(role) {
    const found = window.APP_MOCK.USERS.find(u => u.role === role);
    if (found) {
      this.setCurrentUser(found);
    }
    return found;
  }

  // --- Activities ---
  getActivities() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ACTIVITIES)) || [];
    } catch (e) {
      return [];
    }
  }

  getActivityById(id) {
    return this.getActivities().find(a => a.id === id);
  }

  saveActivity(activity) {
    const list = this.getActivities();
    const index = list.findIndex(a => a.id === activity.id);
    if (index >= 0) {
      list[index] = { ...list[index], ...activity };
    } else {
      activity.id = 'act_' + Date.now();
      list.unshift(activity);
    }
    localStorage.setItem(this.STORAGE_KEYS.ACTIVITIES, JSON.stringify(list));
    this.addAuditLog('SAVE_ACTIVITY', `บันทึก/ปรับปรุงกิจกรรม: ${activity.title}`);
    this.emit('activitiesChanged', list);
    return activity;
  }

  // --- Registrations ---
  getRegistrations() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.REGISTRATIONS)) || [];
    } catch (e) {
      return [];
    }
  }

  getUserRegistrations(userId) {
    return this.getRegistrations().filter(r => r.userId === userId);
  }

  saveRegistration(reg) {
    const list = this.getRegistrations();
    const index = list.findIndex(r => r.id === reg.id);
    if (index >= 0) {
      list[index] = { ...list[index], ...reg };
    } else {
      if (!reg.id) {
        reg.id = 'REG-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
      }
      list.unshift(reg);
    }
    localStorage.setItem(this.STORAGE_KEYS.REGISTRATIONS, JSON.stringify(list));
    this.emit('registrationsChanged', list);
    return reg;
  }

  // --- Notifications ---
  getNotifications(userId) {
    try {
      const list = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.NOTIFICATIONS)) || [];
      return userId ? list.filter(n => n.userId === userId) : list;
    } catch (e) {
      return [];
    }
  }

  addNotification(notif) {
    const list = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.NOTIFICATIONS)) || [];
    notif.id = 'notif_' + Date.now();
    notif.createdAt = new Date().toISOString();
    notif.read = false;
    list.unshift(notif);
    localStorage.setItem(this.STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    this.emit('notificationsChanged', list);
    return notif;
  }

  markNotificationAsRead(notifId) {
    const list = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.NOTIFICATIONS)) || [];
    const target = list.find(n => n.id === notifId);
    if (target) {
      target.read = true;
      localStorage.setItem(this.STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
      this.emit('notificationsChanged', list);
    }
  }

  // --- Audit Logs ---
  getAuditLogs() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.AUDIT_LOGS)) || [];
    } catch (e) {
      return [];
    }
  }

  addAuditLog(action, details) {
    const logs = this.getAuditLogs();
    const user = this.getCurrentUser();
    const newLog = {
      id: 'log_' + Date.now(),
      timestamp: new Date().toISOString(),
      operatorName: user ? `${user.name} (${user.role})` : 'ระบบอัตโนมัติ',
      action,
      details
    };
    logs.unshift(newLog);
    // เก็บสูงสุด 100 รายการ
    if (logs.length > 100) logs.pop();
    localStorage.setItem(this.STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
    this.emit('auditLogsChanged', logs);
  }

  // --- Event Emitter Pattern for UI Reactive Updates ---
  on(event, handler) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(handler);
  }

  off(event, handler) {
    if (!this.listeners.has(event)) return;
    const filtered = this.listeners.get(event).filter(h => h !== handler);
    this.listeners.set(event, filtered);
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(handler => handler(data));
    }
  }
}

window.store = new AppStore();
