<?php
/**
 * process-registration.php
 * ตัวรับและตรวจสอบข้อมูลฟอร์มลงทะเบียนกิจกรรมฝั่ง Server (Vanilla PHP)
 * หมายเหตุ: ไฟล์นี้ทำหน้าที่รับ ตรวจสอบ และแสดงผลข้อมูลที่ส่งมาเท่านั้น
 * ยังไม่มีการบันทึกลงฐานข้อมูล (MySQL) จริง
 */

// 1. ฟังก์ชันช่วยป้องกัน XSS (Cross-Site Scripting) ก่อนนำข้อความไปแสดงใน HTML
function e($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

// 2. กำหนดค่าเริ่มต้นสำหรับเก็บสถานะและข้อมูล
$isPost = ($_SERVER['REQUEST_METHOD'] === 'POST');
$errors = [];

$activityId    = '';
$activityTitle = '';
$userName      = '';
$userEmail     = '';
$userPhone     = '';
$additionalNote = '';
$agreeTerms    = false;

// 3. ตรวจสอบข้อมูลฝั่ง Server เมื่อมีการส่งฟอร์มแบบ POST
if ($isPost) {
    // รับค่าและตัดช่องว่างหัว-ท้าย (Trim)
    $activityId     = trim((string) ($_POST['activityId'] ?? ''));
    $activityTitle  = trim((string) ($_POST['activityTitle'] ?? ''));
    $userName       = trim((string) ($_POST['userName'] ?? ''));
    $userEmail      = trim((string) ($_POST['userEmail'] ?? ''));
    $userPhone      = trim((string) ($_POST['userPhone'] ?? ''));
    $additionalNote = trim((string) ($_POST['additionalNote'] ?? ''));
    $agreeTerms     = isset($_POST['agreeTerms']);

    // ตรวจสอบชื่อ-นามสกุล
    if ($userName === '') {
        $errors['userName'] = 'กรุณากรอกชื่อ-นามสกุล';
    }

    // ตรวจสอบอีเมล
    if ($userEmail === '') {
        $errors['userEmail'] = 'กรุณากรอกอีเมล';
    } elseif (!filter_var($userEmail, FILTER_VALIDATE_EMAIL)) {
        $errors['userEmail'] = 'รูปแบบอีเมลไม่ถูกต้อง (เช่น example@mail.com)';
    }

    // ตรวจสอบหมายเลขโทรศัพท์ (รองรับ 9-10 หลัก ขึ้นต้นด้วย 0)
    $cleanPhone = preg_replace('/[-\s]/', '', $userPhone);
    if ($userPhone === '') {
        $errors['userPhone'] = 'กรุณากรอกหมายเลขโทรศัพท์ติดต่อ';
    } elseif (!preg_match('/^0[0-9]{8,9}$/', (string) $cleanPhone)) {
        $errors['userPhone'] = 'กรุณากรอกหมายเลขโทรศัพท์ 9-10 หลักที่ขึ้นต้นด้วย 0';
    }

    // ตรวจสอบการยอมรับเงื่อนไข
    if (!$agreeTerms) {
        $errors['agreeTerms'] = 'กรุณาทำเครื่องหมายยอมรับเงื่อนไขของกิจกรรม';
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ผลการส่งข้อมูลลงทะเบียน | ActivityReg</title>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">

  <!-- ใช้ CSS เดิมของโปรเจกต์เพื่อให้หน้าตาเหมือนเดิม -->
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

  <!-- Top Application Bar -->
  <header class="app-header">
    <div class="brand-wrapper">
      <div class="brand-icon">
        <span>A</span>
      </div>
      <div>
        <div class="brand-title">ActivityReg</div>
        <div class="brand-subtitle">ระบบลงทะเบียนกิจกรรม (PHP Handler)</div>
      </div>
    </div>
  </header>

  <main id="main-content" role="main" style="max-width: 720px; margin: 24px auto; padding: 0 16px;">
    <?php if (!$isPost): ?>
      <!-- กรณีเปิดหน้านี้โดยตรง (GET) ไม่ได้ส่งผ่านฟอร์ม -->
      <div class="card">
        <h2 style="font-size: 1.2rem; margin-bottom: 8px;">ยังไม่มีการส่งข้อมูลฟอร์ม</h2>
        <p class="text-muted" style="margin-bottom: 16px;">
          หน้านี้ใช้สำหรับรับข้อมูลแบบ POST จากแบบฟอร์มลงทะเบียนกิจกรรม
        </p>
        <a href="index.html" class="btn btn-primary">กลับไปยังหน้าหลัก</a>
      </div>

    <?php elseif (!empty($errors)): ?>
      <!-- กรณีตรวจสอบข้อมูลฝั่ง Server แล้วพบข้อผิดพลาด -->
      <div class="card">
        <div class="badge badge-danger mb-2">ตรวจสอบข้อมูลไม่ผ่าน</div>
        <h2 style="font-size: 1.2rem; margin-bottom: 12px;">กรุณาตรวจสอบข้อมูลที่ส่งมาอีกครั้ง</h2>

        <ul style="padding-left: 20px; margin-bottom: 16px; color: var(--danger-600, #dc2626);">
          <?php foreach ($errors as $errorMsg): ?>
            <li><?php echo e($errorMsg); ?></li>
          <?php endforeach; ?>
        </ul>

        <a href="index.html" class="btn btn-secondary">กลับไปแก้ไขข้อมูล</a>
      </div>

    <?php else: ?>
      <!-- กรณีข้อมูลผ่านการตรวจสอบฝั่ง Server เรียบร้อย -->
      <div class="card">
        <div class="badge badge-success mb-2">ตรวจสอบข้อมูลฝั่ง Server สำเร็จ</div>
        <h2 style="font-size: 1.25rem; margin-bottom: 8px;">ข้อมูลที่คุณส่งมายังเซิร์ฟเวอร์</h2>
        <p class="text-xs text-muted" style="margin-bottom: 16px;">
          หมายเหตุ: ระบบนี้แสดงผลข้อมูลที่รับจากฟอร์มและตรวจสอบความถูกต้องด้วย PHP เท่านั้น (ยังไม่ได้บันทึกลงฐานข้อมูลจริง)
        </p>

        <div style="background-color: var(--neutral-50); padding: 16px; border-radius: var(--radius-md); line-height: 1.8;">
          <?php if ($activityTitle !== ''): ?>
            <div><strong>กิจกรรม:</strong> <?php echo e($activityTitle); ?></div>
          <?php endif; ?>
          <?php if ($activityId !== ''): ?>
            <div><strong>รหัสกิจกรรม:</strong> <?php echo e($activityId); ?></div>
          <?php endif; ?>
          <div><strong>ชื่อ-นามสกุล:</strong> <?php echo e($userName); ?></div>
          <div><strong>อีเมล:</strong> <?php echo e($userEmail); ?></div>
          <div><strong>เบอร์โทรศัพท์:</strong> <?php echo e($userPhone); ?></div>
          <div>
            <strong>ข้อมูลเพิ่มเติม / ความต้องการพิเศษ:</strong>
            <?php echo $additionalNote !== '' ? nl2br(e($additionalNote)) : '<span class="text-muted">- ไม่มี -</span>'; ?>
          </div>
          <div><strong>ยอมรับเงื่อนไข:</strong> ยอมรับแล้ว</div>
        </div>

        <div style="margin-top: 20px; display: flex; gap: 8px;">
          <a href="index.html" class="btn btn-primary">กลับไปยังหน้าหลัก</a>
        </div>
      </div>
    <?php endif; ?>
  </main>

</body>
</html>
