/**
 * Validation Engine - ตรวจสอบความถูกต้องของแบบฟอร์ม (Form Validation)
 * ออกแบบเพื่อรองรับ NFR-02 และ NFR-07: แจ้งเตือนด้วยข้อความภาษาไทยชัดเจน
 * แสดงข้อผิดพลาดใต้ช่องกรอก (Inline feedback) และควบคุมการเข้าถึง (Accessibility)
 */

const FormValidator = {
  // กฎการตรวจสอบพื้นฐาน
  rules: {
    required(value, customMsg) {
      const isValid = value !== undefined && value !== null && value.toString().trim().length > 0;
      return isValid ? null : (customMsg || 'กรุณากรอกข้อมูลในช่องนี้');
    },

    email(value, customMsg) {
      if (!value) return null; // ให้ required ตรวจกรณีว่าง
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(value.trim()) ? null : (customMsg || 'รูปแบบอีเมลไม่ถูกต้อง (เช่น example@mail.com)');
    },

    phone(value, customMsg) {
      if (!value) return null;
      const clean = value.replace(/[-\s]/g, '');
      const phoneRegex = /^0[0-9]{8,9}$/;
      return phoneRegex.test(clean) ? null : (customMsg || 'กรุณากรอกหมายเลขโทรศัพท์ 9-10 หลักที่ขึ้นต้นด้วย 0');
    },

    min(value, minVal, customMsg) {
      const num = Number(value);
      return (!isNaN(num) && num >= minVal) ? null : (customMsg || `ค่าต้องไม่น้อยกว่า ${minVal}`);
    },

    checked(checkboxEl, customMsg) {
      return (checkboxEl && checkboxEl.checked) ? null : (customMsg || 'กรุณายอมรับเงื่อนไขก่อนดำเนินการต่อ');
    },

    dateAfter(startDateVal, endDateVal, customMsg) {
      if (!startDateVal || !endDateVal) return null;
      const start = new Date(startDateVal);
      const end = new Date(endDateVal);
      return end > start ? null : (customMsg || 'วันสิ้นสุดต้องอยู่หลังจากวันเริ่มต้น');
    }
  },

  // ผูกการตรวจสอบ Real-time เข้ากับ Form Element
  bindForm(formEl, schema, onSubmitCallback) {
    if (!formEl) return;

    // เคลียร์ error เดิม
    this.clearErrors(formEl);

    // Event listener เมื่อ submit
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const { isValid, values, errors } = this.validateForm(formEl, schema);
      if (isValid) {
        if (typeof onSubmitCallback === 'function') {
          onSubmitCallback(values, formEl);
        }
      } else {
        this.renderErrors(formEl, errors);
        // เลื่อนโฟกัสไปที่ช่องแรกที่เกิดข้อผิดพลาด
        const firstErrorKey = Object.keys(errors)[0];
        const firstField = formEl.querySelector(`[name="${firstErrorKey}"]`);
        if (firstField) {
          firstField.focus();
        }
      }
    });

    // Real-time validation เมื่อผู้ใช้พิมพ์หรือ blur
    Object.keys(schema).forEach(fieldName => {
      const field = formEl.querySelector(`[name="${fieldName}"]`);
      if (!field) return;

      const validateSingle = () => {
        const error = this.validateField(field, schema[fieldName], formEl);
        this.renderFieldError(field, error);
      };

      field.addEventListener('blur', validateSingle);
      field.addEventListener('input', () => {
        // หากมี error อยู่แล้ว ให้ตรวจซ้ำขณะพิมพ์เพื่อลบ error เมื่อแก้ถูก
        const group = field.closest('.form-group') || field.parentElement;
        if (group && group.classList.contains('has-error')) {
          validateSingle();
        }
      });
    });
  },

  // ตรวจสอบทั้งแบบฟอร์ม
  validateForm(formEl, schema) {
    let isValid = true;
    const errors = {};
    const values = {};

    Object.keys(schema).forEach(fieldName => {
      const field = formEl.querySelector(`[name="${fieldName}"]`);
      if (!field) return;

      let val = field.value;
      if (field.type === 'checkbox') {
        val = field.checked;
      }
      values[fieldName] = val;

      const error = this.validateField(field, schema[fieldName], formEl);
      if (error) {
        isValid = false;
        errors[fieldName] = error;
      }
    });

    return { isValid, values, errors };
  },

  // ตรวจสอบทีละฟิลด์
  validateField(field, fieldRules, formEl) {
    for (const ruleItem of fieldRules) {
      let error = null;
      const type = ruleItem.rule;
      const customMsg = ruleItem.message;

      if (type === 'required') {
        error = this.rules.required(field.value, customMsg);
      } else if (type === 'email') {
        error = this.rules.email(field.value, customMsg);
      } else if (type === 'phone') {
        error = this.rules.phone(field.value, customMsg);
      } else if (type === 'checked') {
        error = this.rules.checked(field, customMsg);
      } else if (type === 'min') {
        error = this.rules.min(field.value, ruleItem.param, customMsg);
      } else if (type === 'dateAfter') {
        const otherField = formEl.querySelector(`[name="${ruleItem.otherField}"]`);
        const otherVal = otherField ? otherField.value : null;
        error = this.rules.dateAfter(otherVal, field.value, customMsg);
      }

      if (error) return error;
    }
    return null;
  },

  // แสดงผล Error ข้อความใต้ Input
  renderFieldError(field, errorMsg) {
    const group = field.closest('.form-group') || field.parentElement;
    if (!group) return;

    let errorEl = group.querySelector('.form-error-msg');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'form-error-msg';
      errorEl.setAttribute('role', 'alert');
      group.appendChild(errorEl);
    }

    if (errorMsg) {
      group.classList.add('has-error');
      field.setAttribute('aria-invalid', 'true');
      errorEl.textContent = errorMsg;
      errorEl.style.display = 'block';
    } else {
      group.classList.remove('has-error');
      field.removeAttribute('aria-invalid');
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  },

  renderErrors(formEl, errors) {
    Object.keys(errors).forEach(fieldName => {
      const field = formEl.querySelector(`[name="${fieldName}"]`);
      if (field) {
        this.renderFieldError(field, errors[fieldName]);
      }
    });
  },

  clearErrors(formEl) {
    const errorGroups = formEl.querySelectorAll('.has-error');
    errorGroups.forEach(g => g.classList.remove('has-error'));

    const errorMsgs = formEl.querySelectorAll('.form-error-msg');
    errorMsgs.forEach(m => {
      m.textContent = '';
      m.style.display = 'none';
    });

    const inputs = formEl.querySelectorAll('[aria-invalid]');
    inputs.forEach(i => i.removeAttribute('aria-invalid'));
  }
};

window.FormValidator = FormValidator;
