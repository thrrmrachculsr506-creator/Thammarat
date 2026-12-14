/**
 * Mock Data สำหรับระบบลงทะเบียนกิจกรรม (Activity Registration System)
 * อ้างอิงตาม Requirements.md และ Design.md
 */

const DEFAULT_USERS = [
  {
    id: 'user_01',
    name: 'สมชาย รักเรียน',
    email: 'somchai@example.com',
    phone: '0812345678',
    role: 'participant', // ผู้เข้าร่วมกิจกรรม
    organization: 'คณะวิทยาการสารสนเทศ'
  },
  {
    id: 'user_02',
    name: 'อาจารย์ กานดา พัฒนาการ',
    email: 'kanda.p@example.com',
    phone: '0898765432',
    role: 'organizer', // ผู้จัดกิจกรรม
    organization: 'ชมรมวิชาการคอมพิวเตอร์'
  },
  {
    id: 'user_03',
    name: 'ดร. ประเสริฐ ยิ่งยง',
    email: 'prasert@example.com',
    phone: '0823334444',
    role: 'reporter', // ผู้ดูรายงาน / ผู้บริหาร
    organization: 'สำนักกิจการนักศึกษา'
  },
  {
    id: 'user_04',
    name: 'แอดมิน วิชัย ดูแลระบบ',
    email: 'admin@example.com',
    phone: '0859998888',
    role: 'admin', // ผู้ดูแลระบบ
    organization: 'ศูนย์เทคโนโลยีสารสนเทศ'
  }
];

const DEFAULT_ACTIVITIES = [
  {
    id: 'act_01',
    title: 'อบรมเชิงปฏิบัติการ AI & Web Development 2026',
    category: 'อบรม',
    organizerId: 'user_02',
    organizerName: 'ชมรมวิชาการคอมพิวเตอร์',
    description: 'เรียนรู้เทคโนโลยี AI ล่าสุดและการประยุกต์ใช้ในการพัฒนา Web Application ยุคใหม่ตั้งแต่พื้นฐานจนถึงการประยุกต์ใช้งานจริงพร้อม Workshop',
    conditions: [
      'นักศึกษาหรือบุคคลทั่วไปที่สนใจเทคโนโลยี',
      'มีโน้ตบุ๊กส่วนตัวสำหรับทำ Workshop',
      'สามารถเข้าร่วมได้ครบตามวันเวลาที่กำหนด'
    ],
    startDate: '2026-11-25T09:00',
    endDate: '2026-11-25T16:30',
    regStartDate: '2026-11-01T08:00',
    regEndDate: '2026-11-23T23:59',
    cancelDeadline: '2026-11-22T18:00',
    location: 'ห้องประชุม IT Innovation ชั้น 4 อาคาร 10',
    maxCapacity: 40,
    currentConfirmed: 28,
    requireApproval: false,
    enableWaitlist: true,
    status: 'open', // open, full, closed, draft
    bannerColor: 'linear-gradient(135deg, #1E3A8A, #3B82F6)',
    tags: ['AI', 'Coding', 'Workshop']
  },
  {
    id: 'act_02',
    title: 'การแข่งขัน E-Sports และ บอร์ดเกมสัมพันธ์ ประจำปี 2569',
    category: 'กีฬา',
    organizerId: 'user_02',
    organizerName: 'ชมรมวิชาการคอมพิวเตอร์',
    description: 'กิจกรรมเชื่อมความสัมพันธ์ผ่านกีฬาอิเล็กทรอนิกส์และบอร์ดเกมเชิงกลยุทธ์ เพื่อฝึกทักษะการทำงานเป็นทีมและการตัดสินใจ',
    conditions: [
      'เปิดรับผู้เข้าร่วมทุกชั้นปีและบุคคลากร',
      'ไม่จำกัดสาขาวิชา'
    ],
    startDate: '2026-12-01T13:00',
    endDate: '2026-12-01T18:00',
    regStartDate: '2026-11-05T08:00',
    regEndDate: '2026-11-28T12:00',
    cancelDeadline: '2026-11-27T12:00',
    location: 'ลานกิจกรรมอเนกประสงค์ ชั้น 1',
    maxCapacity: 30,
    currentConfirmed: 30, // เต็มแล้วเพื่อทดสอบ Waiting List
    requireApproval: false,
    enableWaitlist: true,
    status: 'full',
    bannerColor: 'linear-gradient(135deg, #7C2D12, #F97316)',
    tags: ['Gaming', 'Teamwork', 'Sports']
  },
  {
    id: 'act_03',
    title: 'สัมมนา Cyber Security: ภัยคุกคามและการรับมือในองค์กร',
    category: 'สัมมนา',
    organizerId: 'user_02',
    organizerName: 'ชมรมวิชาการคอมพิวเตอร์',
    description: 'ฟังการบรรยายพิเศษจากผู้เชี่ยวชาญด้านความปลอดภัยสารสนเทศ พร้อมเจาะลึกกรณีศึกษาการโจมตีระบบและแนวทางปกป้องข้อมูลส่วนบุคคลตามกฎหมาย',
    conditions: [
      'ต้องผ่านการอนุมัติจากผู้จัดกิจกรรม',
      'เป็นผู้รับผิดชอบงาน IT หรือนักศึกษาชั้นปีที่ 3-4'
    ],
    startDate: '2026-12-05T09:30',
    endDate: '2026-12-05T12:00',
    regStartDate: '2026-11-10T08:00',
    regEndDate: '2026-12-02T17:00',
    cancelDeadline: '2026-12-01T17:00',
    location: 'หอประชุมใหญ่ อาคารเฉลิมพระเกียรติ',
    maxCapacity: 60,
    currentConfirmed: 15,
    requireApproval: true, // ต้องรออนุมัติ
    enableWaitlist: true,
    status: 'open',
    bannerColor: 'linear-gradient(135deg, #064E3B, #10B981)',
    tags: ['Security', 'Legal', 'PDPA']
  },
  {
    id: 'act_04',
    title: 'ค่ายอาสาพัฒนาชุมชนและสิ่งแวดล้อมริมแม่น้ำ',
    category: 'นันทนาการ',
    organizerId: 'user_02',
    organizerName: 'ชมรมวิชาการคอมพิวเตอร์',
    description: 'ร่วมปลูกป่าชายเลนและมอบสื่อการเรียนการสอนแก่น้อง ๆ ในชุมชนท้องถิ่น เสริมสร้างจิตสาธารณะและการเรียนรู้นอกห้องเรียน',
    conditions: [
      'สุขภาพแข็งแรง พร้อมทำกิจกรรมกลางแจ้ง',
      'เตรียมเสื้อผ้าและรองเท้าที่เหมาะสม'
    ],
    startDate: '2026-12-15T07:00',
    endDate: '2026-12-16T17:00',
    regStartDate: '2026-11-01T08:00',
    regEndDate: '2026-11-15T18:00', // ปิดรับสมัครแล้ว
    cancelDeadline: '2026-11-14T18:00',
    location: 'ศูนย์การเรียนรู้ธรรมชาติและป่าชายเลน',
    maxCapacity: 50,
    currentConfirmed: 50,
    requireApproval: false,
    enableWaitlist: false,
    status: 'closed',
    bannerColor: 'linear-gradient(135deg, #134E4A, #14B8A6)',
    tags: ['Volunteer', 'Community', 'Nature']
  },
  {
    id: 'act_05',
    title: 'โครงการอบรม Data Analytics with Python (ฉบับร่าง)',
    category: 'อบรม',
    organizerId: 'user_02',
    organizerName: 'ชมรมวิชาการคอมพิวเตอร์',
    description: 'โครงการพัฒนาทักษะการวิเคราะห์ข้อมูลเบื้องต้นสำหรับงานธุรกิจ อยู่ระหว่างจัดเตรียมวิทยากรและห้องปฏิบัติการ',
    conditions: ['ความรู้พื้นฐานคอมพิวเตอร์'],
    startDate: '2026-12-20T09:00',
    endDate: '2026-12-21T16:00',
    regStartDate: '2026-12-01T08:00',
    regEndDate: '2026-12-18T18:00',
    cancelDeadline: '2026-12-17T18:00',
    location: 'ห้อง Lab 3 อาคาร 2',
    maxCapacity: 25,
    currentConfirmed: 0,
    requireApproval: false,
    enableWaitlist: true,
    status: 'draft',
    bannerColor: 'linear-gradient(135deg, #4B5563, #9CA3AF)',
    tags: ['Python', 'Data', 'Draft']
  }
];

const DEFAULT_REGISTRATIONS = [
  {
    id: 'REG-2026-001',
    activityId: 'act_01',
    userId: 'user_01',
    userName: 'สมชาย รักเรียน',
    userEmail: 'somchai@example.com',
    userPhone: '0812345678',
    additionalNote: 'สนใจหัวข้อ Prompt Engineering และ Web LLM',
    status: 'confirmed', // confirmed, pending, waitlist, cancelled, checked_in
    registeredAt: '2026-11-10T14:30:00',
    checkedInAt: null,
    waitlistOrder: null,
    waitlistOfferDeadline: null
  },
  {
    id: 'REG-2026-002',
    activityId: 'act_02',
    userId: 'user_01',
    userName: 'สมชาย รักเรียน',
    userEmail: 'somchai@example.com',
    userPhone: '0812345678',
    additionalNote: 'ลงทะเบียนเข้าคิวสำรองแข่งขันบอร์ดเกม',
    status: 'waitlist',
    registeredAt: '2026-11-12T10:15:00',
    checkedInAt: null,
    waitlistOrder: 1,
    waitlistOfferDeadline: '2026-11-17T10:15:00' // มีเวลา 24 ชม. ให้กดยืนยันสิทธิ์!
  },
  {
    id: 'REG-2026-003',
    activityId: 'act_03',
    userId: 'user_01',
    userName: 'สมชาย รักเรียน',
    userEmail: 'somchai@example.com',
    userPhone: '0812345678',
    additionalNote: 'ต้องการนำความรู้ไปใช้ดูแลเว็บเซิร์ฟเวอร์ของชมรม',
    status: 'pending', // รออนุมัติ
    registeredAt: '2026-11-14T09:20:00',
    checkedInAt: null,
    waitlistOrder: null,
    waitlistOfferDeadline: null
  },
  // รายการของผู้เข้าร่วมคนอื่นเพื่อใช้ในหน้าผู้จัด/เช็กอิน
  {
    id: 'REG-2026-004',
    activityId: 'act_01',
    userId: 'user_ext_01',
    userName: 'กนกวรรณ จันทร์สว่าง',
    userEmail: 'kanokwan@example.com',
    userPhone: '0891112222',
    additionalNote: 'ขอเอกสารรับรองการอบรม',
    status: 'confirmed',
    registeredAt: '2026-11-09T11:00:00',
    checkedInAt: null,
    waitlistOrder: null
  },
  {
    id: 'REG-2026-005',
    activityId: 'act_01',
    userId: 'user_ext_02',
    userName: 'ธนกฤต วิเศษศิลป์',
    userEmail: 'thanakrit@example.com',
    userPhone: '0867778888',
    additionalNote: '-',
    status: 'checked_in',
    registeredAt: '2026-11-08T09:45:00',
    checkedInAt: '2026-11-16T10:00:00',
    waitlistOrder: null
  }
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif_01',
    userId: 'user_01',
    title: 'ยินดีด้วย! คุณได้รับสิทธิ์เข้าร่วมกิจกรรมสำรอง',
    message: 'มีที่ว่างในกิจกรรม "การแข่งขัน E-Sports และ บอร์ดเกมสัมพันธ์" กรุณายืนยันสิทธิ์ภายใน 24 ชม.',
    activityId: 'act_02',
    createdAt: '2026-11-16T10:15:00',
    read: false,
    actionUrl: '#my-registrations'
  },
  {
    id: 'notif_02',
    userId: 'user_01',
    title: 'ยืนยันการลงทะเบียนสำเร็จ',
    message: 'คุณได้ลงทะเบียนกิจกรรม "อบรมเชิงปฏิบัติการ AI & Web Development 2026" เรียบร้อยแล้ว รหัส REG-2026-001',
    activityId: 'act_01',
    createdAt: '2026-11-10T14:30:00',
    read: true,
    actionUrl: '#my-registrations'
  },
  {
    id: 'notif_03',
    userId: 'user_01',
    title: 'ส่งคำขอลงทะเบียนเข้าระบบแล้ว (รออนุมัติ)',
    message: 'คำขอของคุณในกิจกรรม "สัมมนา Cyber Security" อยู่ระหว่างรอผู้จัดพิจารณาอนุมัติ',
    activityId: 'act_03',
    createdAt: '2026-11-14T09:20:00',
    read: true,
    actionUrl: '#my-registrations'
  }
];

const DEFAULT_AUDIT_LOGS = [
  {
    id: 'log_01',
    timestamp: '2026-11-16T10:00:00',
    operatorName: 'อาจารย์ กานดา พัฒนาการ (ผู้จัด)',
    action: 'CHECK_IN',
    details: 'เช็กอินผู้เข้าร่วม: ธนกฤต วิเศษศิลป์ (REG-2026-005) ในกิจกรรม act_01'
  },
  {
    id: 'log_02',
    timestamp: '2026-11-14T09:20:00',
    operatorName: 'สมชาย รักเรียน (ผู้เข้าร่วม)',
    action: 'REGISTER_SUBMIT',
    details: 'ยื่นคำขอลงทะเบียนกิจกรรม: สัมมนา Cyber Security (act_03)'
  },
  {
    id: 'log_03',
    timestamp: '2026-11-10T14:30:00',
    operatorName: 'สมชาย รักเรียน (ผู้เข้าร่วม)',
    action: 'REGISTER_CONFIRMED',
    details: 'ลงทะเบียนสำเร็จ: อบรมเชิงปฏิบัติการ AI & Web Development (act_01)'
  },
  {
    id: 'log_04',
    timestamp: '2026-11-01T08:00:00',
    operatorName: 'อาจารย์ กานดา พัฒนาการ (ผู้จัด)',
    action: 'CREATE_ACTIVITY',
    details: 'เผยแพร่กิจกรรมใหม่: อบรมเชิงปฏิบัติการ AI & Web Development 2026'
  }
];

// ข้อเสนอฟังก์ชันเสริมตาม Design.md หัวข้อที่ 4 (User Flow: การยืมอุปกรณ์)
const DEFAULT_EQUIPMENTS = [
  {
    id: 'eq_01',
    name: 'กล้อง DSLR สำหรับบันทึกภาพกิจกรรม',
    category: 'อุปกรณ์ถ่ายภาพ',
    total: 3,
    available: 2,
    location: 'ห้องสื่อโสตฯ อาคาร 1 ชั้น 2',
    conditions: 'คืนภายใน 2 วันทำการ พร้อมอุปกรณ์ครบชุด'
  },
  {
    id: 'eq_02',
    name: 'ชุดไมโครโฟนไร้สาย (Wireless Mic Set)',
    category: 'ระบบเสียง',
    total: 5,
    available: 4,
    location: 'ห้องควบคุมเสียง ชั้น 3',
    conditions: 'ใช้เฉพาะภายในพื้นที่จัดกิจกรรมขององค์กร'
  },
  {
    id: 'eq_03',
    name: 'โปรเจกเตอร์ความคมชัดสูง แบบพกพา (4K)',
    category: 'เครื่องฉายภาพ',
    total: 4,
    available: 1,
    location: 'ห้องอุปกรณ์กลาง ชั้น 1',
    conditions: 'ตรวจสอบสาย HDMI/Power ก่อนส่งมอบ'
  }
];

window.APP_MOCK = {
  USERS: DEFAULT_USERS,
  ACTIVITIES: DEFAULT_ACTIVITIES,
  REGISTRATIONS: DEFAULT_REGISTRATIONS,
  NOTIFICATIONS: DEFAULT_NOTIFICATIONS,
  AUDIT_LOGS: DEFAULT_AUDIT_LOGS,
  EQUIPMENTS: DEFAULT_EQUIPMENTS
};
