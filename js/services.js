/**
 * Service Layer (สถาปัตยกรรมเตรียมพร้อมเชื่อม Backend PHP / REST API)
 * ให้บริการประมวลผลกฎทางธุรกิจ (Business Rules) พร้อมจำลอง Async Network Delay
 * หากต้องการเชื่อมต่อ Backend จริง สามารถสลับการทำงานผ่านการเรียก fetch() ได้ทันที
 */

const ApiService = {
  // สลับค่าเป็น true เมื่อเชื่อมต่อกับ PHP / REST API ในอนาคต
  USE_REAL_BACKEND: false,
  BASE_URL: '/api',

  // ฟังก์ชันจำลองความล่าช้าของระบบเครือข่าย (Latency) เพื่อทดสอบ Loading state
  async _mockLatency(ms = 250) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  // ==========================================
  // 1. บริการกิจกรรม (Activity Services)
  // ==========================================
  async getActivities(filter = {}) {
    await this._mockLatency();

    if (this.USE_REAL_BACKEND) {
      const query = new URLSearchParams(filter).toString();
      const res = await fetch(`${this.BASE_URL}/activities.php?${query}`);
      return await res.json();
    }

    let activities = window.store.getActivities();
    
    // ตัวกรองหมวดหมู่
    if (filter.category && filter.category !== 'all') {
      activities = activities.filter(a => a.category === filter.category);
    }
    // ค้นหาตามคำสำคัญ (ชื่อ, รายละเอียด, สถานที่)
    if (filter.search) {
      const q = filter.search.toLowerCase().trim();
      activities = activities.filter(a => 
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q)
      );
    }
    // ตัวกรองสถานะ
    if (filter.status && filter.status !== 'all') {
      activities = activities.filter(a => a.status === filter.status);
    }

    return { success: true, data: activities };
  },

  async getActivityById(id) {
    await this._mockLatency();
    if (this.USE_REAL_BACKEND) {
      const res = await fetch(`${this.BASE_URL}/activities.php?id=${id}`);
      return await res.json();
    }
    const act = window.store.getActivityById(id);
    if (!act) return { success: false, message: 'ไม่พบข้อมูลกิจกรรม' };
    return { success: true, data: act };
  },

  async saveActivity(activityData) {
    await this._mockLatency();
    if (this.USE_REAL_BACKEND) {
      const res = await fetch(`${this.BASE_URL}/activities.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(activityData)
      });
      return await res.json();
    }

    const saved = window.store.saveActivity(activityData);
    return { success: true, data: saved, message: 'บันทึกกิจกรรมเรียบร้อยแล้ว' };
  },

  // ==========================================
  // 2. บริการลงทะเบียน (Registration Services & Business Rules)
  // ==========================================
  async submitRegistration({ activityId, user, additionalNote }) {
    await this._mockLatency(350);

    if (this.USE_REAL_BACKEND) {
      const res = await fetch(`${this.BASE_URL}/registrations.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activityId, user, additionalNote })
      });
      return await res.json();
    }

    const activity = window.store.getActivityById(activityId);
    if (!activity) {
      return { success: false, message: 'ไม่พบกิจกรรมที่ระบุ' };
    }

    // กฎ BR-82: ตรวจสอบช่วงเวลาเปิดรับสมัคร
    const now = new Date();
    const regStart = new Date(activity.regStartDate);
    const regEnd = new Date(activity.regEndDate);
    if (now < regStart) {
      return { success: false, message: 'ยังไม่ถึงช่วงเวลาเปิดรับสมัครกิจกรรมนี้' };
    }
    if (now > regEnd) {
      return { success: false, message: 'ปิดรับสมัครกิจกรรมนี้แล้ว' };
    }

    // กฎ BR-80: ผู้ใช้หนึ่งบัญชีลงทะเบียนกิจกรรมเดียวกันได้ไม่เกินหนึ่งรายการที่ยังมีผลอยู่
    const existingRegs = window.store.getRegistrations();
    const activeReg = existingRegs.find(r => 
      r.activityId === activityId && 
      r.userId === user.id && 
      ['confirmed', 'pending', 'waitlist'].includes(r.status)
    );
    if (activeReg) {
      return { 
        success: false, 
        message: 'ท่านได้ลงทะเบียนกิจกรรมนี้ไว้แล้ว (สถานะปัจจุบัน: ' + this.getStatusText(activeReg.status) + ')' 
      };
    }

    // กฎ BR-81, BR-83: ตรวจสอบจำนวนรับและโควตา
    const isFull = activity.currentConfirmed >= activity.maxCapacity;

    if (isFull) {
      if (!activity.enableWaitlist) {
        return { success: false, message: 'กิจกรรมนี้เต็มจำนวนแล้ว และไม่ได้เปิดรับรายชื่อสำรอง' };
      }
      
      // กฎ FR-11: จัดลำดับคิวรายชื่อสำรอง
      const currentWaitlists = existingRegs.filter(r => r.activityId === activityId && r.status === 'waitlist');
      const waitlistOrder = currentWaitlists.length + 1;

      const newWaitlistReg = window.store.saveRegistration({
        activityId,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userPhone: user.phone,
        additionalNote: additionalNote || '',
        status: 'waitlist',
        waitlistOrder,
        waitlistOfferDeadline: null,
        registeredAt: new Date().toISOString()
      });

      window.store.addNotification({
        userId: user.id,
        title: 'ลงชื่อในคิวสำรองเรียบร้อย',
        message: `คุณอยู่ในรายชื่อสำรองลำดับที่ ${waitlistOrder} กิจกรรม: ${activity.title}`,
        activityId
      });

      window.store.addAuditLog('REGISTER_WAITLIST', `${user.name} ลงชื่อสำรองลำดับที่ ${waitlistOrder} ในกิจกรรม ${activity.title}`);

      return {
        success: true,
        status: 'waitlist',
        waitlistOrder,
        data: newWaitlistReg,
        message: `กิจกรรมเต็มแล้ว แต่คุณได้ลงชื่อในรายชื่อสำรองลำดับที่ ${waitlistOrder} เรียบร้อยแล้ว`
      };
    }

    // ถ้ายังมีที่นั่งว่าง
    let newStatus = 'confirmed';
    let message = 'ลงทะเบียนสำเร็จเรียบร้อยแล้ว!';

    // กฎ BR-86: หากเปิดใช้การอนุมัติ มีสถานะ "รออนุมัติ"
    if (activity.requireApproval) {
      newStatus = 'pending';
      message = 'ส่งคำขอลงทะเบียนเรียบร้อยแล้ว รอผู้จัดกิจกรรมพิจารณาอนุมัติ';
    } else {
      // ตัดที่นั่ง
      activity.currentConfirmed += 1;
      if (activity.currentConfirmed >= activity.maxCapacity) {
        activity.status = 'full';
      }
      window.store.saveActivity(activity);
    }

    const newReg = window.store.saveRegistration({
      activityId,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userPhone: user.phone,
      additionalNote: additionalNote || '',
      status: newStatus,
      registeredAt: new Date().toISOString(),
      checkedInAt: null
    });

    // ส่ง Notification ในระบบ (FR-07)
    window.store.addNotification({
      userId: user.id,
      title: newStatus === 'confirmed' ? 'ยืนยันการลงทะเบียนสำเร็จ' : 'ส่งคำขอลงทะเบียนแล้ว (รออนุมัติ)',
      message: `กิจกรรม "${activity.title}" รหัสการลงทะเบียน: ${newReg.id}`,
      activityId
    });

    window.store.addAuditLog(
      newStatus === 'confirmed' ? 'REGISTER_CONFIRMED' : 'REGISTER_PENDING',
      `${user.name} ลงทะเบียนกิจกรรม ${activity.title} (รหัส: ${newReg.id})`
    );

    return {
      success: true,
      status: newStatus,
      data: newReg,
      message
    };
  },

  // กฎ BR-84, FR-06: ยกเลิกการลงทะเบียน พร้อมคืนที่นั่งและเลื่อนลำดับ Waiting List อัตโนมัติ (BR-88)
  async cancelRegistration(regId, userId) {
    await this._mockLatency();

    if (this.USE_REAL_BACKEND) {
      const res = await fetch(`${this.BASE_URL}/registrations.php?action=cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ regId, userId })
      });
      return await res.json();
    }

    const regs = window.store.getRegistrations();
    const reg = regs.find(r => r.id === regId);
    if (!reg) return { success: false, message: 'ไม่พบรายการลงทะเบียน' };

    const activity = window.store.getActivityById(reg.activityId);
    if (!activity) return { success: false, message: 'ไม่พบข้อมูลกิจกรรม' };

    // ตรวจสอบวันสิ้นสุดการขอยกเลิก
    if (activity.cancelDeadline) {
      const deadline = new Date(activity.cancelDeadline);
      if (new Date() > deadline) {
        return { 
          success: false, 
          message: `เลยกำหนดเวลายกเลิกแล้ว (สิ้นสุดเมื่อ ${this.formatDateTime(activity.cancelDeadline)}) กรุณาติดต่อผู้จัด` 
        };
      }
    }

    const previousStatus = reg.status;
    reg.status = 'cancelled';
    reg.cancelledAt = new Date().toISOString();
    window.store.saveRegistration(reg);

    // หากรายการที่ยกเลิกเคยได้สิทธิ์ที่นั่ง (confirmed) ให้คืนที่นั่ง
    if (previousStatus === 'confirmed') {
      activity.currentConfirmed = Math.max(0, activity.currentConfirmed - 1);
      if (activity.status === 'full' && activity.currentConfirmed < activity.maxCapacity) {
        activity.status = 'open';
      }
      window.store.saveActivity(activity);

      // กฎ BR-88: เลื่อนและแจ้งผู้มีรายชื่อสำรองลำดับถัดไป (Waiting List Promotion)
      const waitlists = regs
        .filter(r => r.activityId === activity.id && r.status === 'waitlist')
        .sort((a, b) => (a.waitlistOrder || 99) - (b.waitlistOrder || 99));

      if (waitlists.length > 0) {
        const nextInLine = waitlists[0];
        // เสนอสิทธิ์ให้ยืนยันภายใน 24 ชั่วโมง
        const deadlineDate = new Date();
        deadlineDate.setHours(deadlineDate.getHours() + 24);
        nextInLine.waitlistOfferDeadline = deadlineDate.toISOString();
        window.store.saveRegistration(nextInLine);

        window.store.addNotification({
          userId: nextInLine.userId,
          title: 'สิทธิ์เข้าร่วมกิจกรรมสำหรับคิวสำรอง!',
          message: `มีที่ว่างในกิจกรรม "${activity.title}" แล้ว! กรุณากดยืนยันสิทธิ์ภายใน 24 ชม. (ก่อน ${this.formatDateTime(deadlineDate.toISOString())})`,
          activityId: activity.id
        });
      }
    }

    window.store.addAuditLog('CANCEL_REGISTRATION', `ยกเลิกการลงทะเบียนรหัส ${reg.id} กิจกรรม ${activity.title}`);

    return { 
      success: true, 
      message: 'ยกเลิกการลงทะเบียนเรียบร้อยแล้ว ที่นั่งได้ถูกส่งคืนสู่ระบบ' 
    };
  },

  // กฎ BR-88: ผู้ใช้ใน Waiting List กดยืนยันสิทธิ์ภายใน 24 ชั่วโมง
  async confirmWaitlistOffer(regId, userId) {
    await this._mockLatency();
    const regs = window.store.getRegistrations();
    const reg = regs.find(r => r.id === regId && r.userId === userId);
    if (!reg) return { success: false, message: 'ไม่พบข้อมูลการลงทะเบียน' };

    const activity = window.store.getActivityById(reg.activityId);
    if (!activity) return { success: false, message: 'ไม่พบกิจกรรม' };

    if (activity.currentConfirmed >= activity.maxCapacity) {
      return { success: false, message: 'ขออภัย ที่นั่งถูกยืนยันเต็มจำนวนแล้ว' };
    }

    reg.status = 'confirmed';
    reg.waitlistOrder = null;
    reg.waitlistOfferDeadline = null;
    reg.confirmedAt = new Date().toISOString();
    window.store.saveRegistration(reg);

    activity.currentConfirmed += 1;
    if (activity.currentConfirmed >= activity.maxCapacity) {
      activity.status = 'full';
    }
    window.store.saveActivity(activity);

    window.store.addAuditLog('CONFIRM_WAITLIST', `${reg.userName} ยืนยันรับสิทธิ์จากคิวสำรองในกิจกรรม ${activity.title}`);

    return { success: true, message: 'ยืนยันรับสิทธิ์เข้าร่วมกิจกรรมสำเร็จ!' };
  },

  // การอนุมัติหรือปฏิเสธคำขอ (สำหรับผู้จัดกิจกรรม)
  async updateRegistrationApproval(regId, newStatus, reason = '') {
    await this._mockLatency();
    const regs = window.store.getRegistrations();
    const reg = regs.find(r => r.id === regId);
    if (!reg) return { success: false, message: 'ไม่พบรายการลงทะเบียน' };

    const activity = window.store.getActivityById(reg.activityId);
    if (!activity) return { success: false, message: 'ไม่พบกิจกรรม' };

    if (newStatus === 'confirmed') {
      if (activity.currentConfirmed >= activity.maxCapacity) {
        return { success: false, message: 'ไม่สามารถอนุมัติได้เนื่องจากที่นั่งเต็มแล้ว' };
      }
      reg.status = 'confirmed';
      activity.currentConfirmed += 1;
      if (activity.currentConfirmed >= activity.maxCapacity) {
        activity.status = 'full';
      }
      window.store.saveActivity(activity);

      window.store.addNotification({
        userId: reg.userId,
        title: 'คำขอลงทะเบียนได้รับการอนุมัติแล้ว',
        message: `ผู้จัดได้อนุมัติการเข้าร่วมกิจกรรม "${activity.title}" เรียบร้อยแล้ว`,
        activityId: activity.id
      });
    } else if (newStatus === 'rejected') {
      reg.status = 'cancelled';
      reg.rejectionReason = reason;

      window.store.addNotification({
        userId: reg.userId,
        title: 'คำขอลงทะเบียนไม่ผ่านการอนุมัติ',
        message: `คำขอสำหรับกิจกรรม "${activity.title}" ถูกปฏิเสธ: ${reason || 'ไม่ตรงตามเกณฑ์ที่กำหนด'}`,
        activityId: activity.id
      });
    }

    window.store.saveRegistration(reg);
    window.store.addAuditLog('UPDATE_APPROVAL', `ผู้จัดอัปเดตสถานะคำขอ ${reg.id} เป็น ${newStatus}`);

    return { success: true, message: 'ดำเนินการเรียบร้อยแล้ว' };
  },

  // ==========================================
  // 3. บริการเช็กอิน (Check-in Service FR-08)
  // ==========================================
  async checkInParticipant(activityId, identifier) {
    await this._mockLatency(300);

    const term = identifier.trim().toLowerCase();
    const regs = window.store.getRegistrations().filter(r => r.activityId === activityId);

    const reg = regs.find(r => 
      r.id.toLowerCase() === term || 
      (r.userName && r.userName.toLowerCase().includes(term)) ||
      (r.userEmail && r.userEmail.toLowerCase() === term)
    );

    if (!reg) {
      return { success: false, message: 'ไม่พบข้อมูลผู้สมัครด้วยรหัสหรือชื่อนี้' };
    }

    // กฎ FR-08: ตรวจสอบสถานะต้องยืนยันแล้วเท่านั้น
    if (reg.status === 'checked_in') {
      return { 
        success: false, 
        alreadyCheckedIn: true, 
        data: reg, 
        message: `ผู้เข้าร่วมท่านนี้ได้เช็กอินไปแล้วเมื่อ ${this.formatDateTime(reg.checkedInAt)} (ห้ามบันทึกซ้ำ)` 
      };
    }

    if (reg.status !== 'confirmed') {
      return { 
        success: false, 
        message: `ไม่สามารถเช็กอินได้เนื่องจากสถานะปัจจุบันคือ "${this.getStatusText(reg.status)}" (ต้องได้รับการยืนยันแล้วเท่านั้น)` 
      };
    }

    // ทำการเช็กอิน
    reg.status = 'checked_in';
    reg.checkedInAt = new Date().toISOString();
    window.store.saveRegistration(reg);

    const act = window.store.getActivityById(activityId);
    window.store.addAuditLog('CHECK_IN', `เช็กอินสำเร็จ: ${reg.userName} (${reg.id}) ในกิจกรรม ${act ? act.title : activityId}`);

    return {
      success: true,
      data: reg,
      message: `เช็กอินสำเร็จ! ยินดีต้อนรับ ${reg.userName}`
    };
  },

  // ==========================================
  // 4. สรุปรายงาน & ส่งออกข้อมูล (FR-09)
  // ==========================================
  async getReportData(activityId = 'all') {
    await this._mockLatency();
    const allActivities = window.store.getActivities();
    const allRegistrations = window.store.getRegistrations();

    let targetActivities = allActivities;
    if (activityId !== 'all') {
      targetActivities = allActivities.filter(a => a.id === activityId);
    }

    let totalRegistered = 0;
    let totalConfirmed = 0;
    let totalCheckedIn = 0;
    let totalCancelled = 0;
    let totalWaitlist = 0;
    let totalPending = 0;

    const activityStats = targetActivities.map(act => {
      const actRegs = allRegistrations.filter(r => r.activityId === act.id);
      const conf = actRegs.filter(r => r.status === 'confirmed').length;
      const chk = actRegs.filter(r => r.status === 'checked_in').length;
      const can = actRegs.filter(r => r.status === 'cancelled').length;
      const wl = actRegs.filter(r => r.status === 'waitlist').length;
      const pen = actRegs.filter(r => r.status === 'pending').length;

      totalRegistered += actRegs.length;
      totalConfirmed += conf;
      totalCheckedIn += chk;
      totalCancelled += can;
      totalWaitlist += wl;
      totalPending += pen;

      return {
        id: act.id,
        title: act.title,
        maxCapacity: act.maxCapacity,
        confirmed: conf,
        checkedIn: chk,
        cancelled: can,
        waitlist: wl,
        pending: pen,
        checkinRate: (conf + chk) > 0 ? Math.round((chk / (conf + chk)) * 100) : 0
      };
    });

    return {
      success: true,
      summary: {
        totalActivities: targetActivities.length,
        totalRegistered,
        totalConfirmed,
        totalCheckedIn,
        totalCancelled,
        totalWaitlist,
        totalPending,
        attendanceRate: (totalConfirmed + totalCheckedIn) > 0 ? Math.round((totalCheckedIn / (totalConfirmed + totalCheckedIn)) * 100) : 0
      },
      activityStats
    };
  },

  // ส่งออก CSV จริง
  exportToCsv(activityId = 'all') {
    const regs = window.store.getRegistrations();
    const acts = window.store.getActivities();
    
    let filteredRegs = regs;
    if (activityId !== 'all') {
      filteredRegs = regs.filter(r => r.activityId === activityId);
    }

    const headers = ['รหัสลงทะเบียน', 'ชื่อกิจกรรม', 'ชื่อ-นามสกุล', 'อีเมล', 'เบอร์โทร', 'สถานะ', 'วันที่ลงทะเบียน', 'เวลาเช็กอิน'];
    const rows = filteredRegs.map(r => {
      const act = acts.find(a => a.id === r.activityId);
      return [
        `"${r.id}"`,
        `"${act ? act.title.replace(/"/g, '""') : r.activityId}"`,
        `"${(r.userName || '').replace(/"/g, '""')}"`,
        `"${r.userEmail || ''}"`,
        `"${r.userPhone || ''}"`,
        `"${this.getStatusText(r.status)}"`,
        `"${r.registeredAt ? this.formatDateTime(r.registeredAt) : ''}"`,
        `"${r.checkedInAt ? this.formatDateTime(r.checkedInAt) : '-'}"`
      ];
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `activity_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.store.addAuditLog('EXPORT_REPORT', `ส่งออกข้อมูลรายงานเป็นไฟล์ CSV (จำนวน ${filteredRegs.length} รายการ)`);
    return true;
  },

  // ==========================================
  // Helper Utilities
  // ==========================================
  getStatusText(status) {
    const map = {
      open: 'เปิดรับสมัคร',
      full: 'เต็มจำนวน',
      closed: 'ปิดรับสมัคร',
      draft: 'ฉบับร่าง',
      confirmed: 'ยืนยันแล้ว',
      pending: 'รออนุมัติ',
      waitlist: 'รอรายชื่อสำรอง',
      checked_in: 'เช็กอินแล้ว',
      cancelled: 'ยกเลิก'
    };
    return map[status] || status;
  },

  getStatusBadgeClass(status) {
    const map = {
      open: 'badge-success',
      confirmed: 'badge-success',
      checked_in: 'badge-primary',
      pending: 'badge-warning',
      waitlist: 'badge-info',
      full: 'badge-danger',
      closed: 'badge-neutral',
      cancelled: 'badge-danger',
      draft: 'badge-neutral'
    };
    return map[status] || 'badge-neutral';
  },

  formatDateTime(isoStr) {
    if (!isoStr) return '-';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoStr;
    }
  },

  formatDate(isoStr) {
    if (!isoStr) return '-';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return isoStr;
    }
  }
};

window.ApiService = ApiService;
