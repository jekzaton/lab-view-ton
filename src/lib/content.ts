export const APP_CONTENT = {
  brand: {
    name: "LabView HIS",
    shortName: "LabView",
    tagline: "Hospital Laboratory Portal",
    hospitalName: "โรงพยาบาลยางตลาด",
    hospitalNameEn: "Yangtalad Hospital",
    hospitalLabel: "สุขภาพดิจิทัล • โรงพยาบาลยางตลาด",
    description:
      "ระบบดูผลห้องปฏิบัติการ โรงพยาบาลยางตลาด เชื่อมต่อตรงจากฐานข้อมูล HIS แบบ Read-Only เพื่อความรวดเร็ว ปลอดภัย และเป็นไปตามมาตรฐาน PDPA",
    logo: "/images/logo/lghos.png",
    providerLogo: "/images/logo/provider-id.png",
  },

  credit: {
    author: "Ton Thanatnin",
    version: "1.0",
    label: "By Ton Thanatnin version 1.0",
    copyright: `© ${new Date().getFullYear()} โรงพยาบาลยางตลาด`,
    engNameHos: "Yangtalad Hospital",
  },

  auth: {
    title: "เข้าสู่ระบบ",
    subtitle: "กรุณายืนยันตัวตนก่อนเข้าดูผลห้องปฏิบัติการ",
    providerBtn: "เข้าสู่ระบบด้วย Provider ID",
    divider: "หรือบัญชีภายใน",
    usernameLabel: "ชื่อผู้ใช้ / รหัสบุคลากร",
    passwordLabel: "รหัสผ่าน",
    submitBtn: "เข้าสู่ระบบ",
  },

  lawWarning: {
    title: "คำเตือนตาม พ.ร.บ. ก่อนแก้ไขข้อมูล",
    subtitle: "โปรดตรวจสอบความถูกต้องก่อนดำเนินการ",
    heading: "การแก้ไขข้อมูลนี้มีผลทางกฎหมายและถูกบันทึกประวัติ (Audit Log)",
    body: "ตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) และ พ.ร.บ.ว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์ ห้ามแก้ไข เปลี่ยนแปลง หรือเข้าถึงข้อมูลผู้ป่วยและบุคลากรโดยไม่ได้รับอนุญาต การกระทำผิดมีโทษทั้งทางวินัย แพ่ง และอาญา",
    acceptText:
      "ข้าพเจ้ารับทราบข้อกำหนดตาม พ.ร.บ. และยืนยันว่ามีสิทธิ์ในการแก้ไขข้อมูลรายการนี้ตามหน้าที่ที่ได้รับมอบหมาย",
    confirmBtn: "ยืนยันการแก้ไข",
    cancelBtn: "ยกเลิก",
  },
} as const;

// src/lib/content.ts

export const LAW_WARNING_CONTENT = {
  title: "คำเตือนตาม พ.ร.บ. ก่อนแก้ไขข้อมูล",
  subtitle: "โปรดตรวจสอบความถูกต้องและยืนยันสิทธิ์ก่อนดำเนินการ",
  noticeTitle: "การแก้ไขข้อมูลนี้มีผลทางกฎหมายและถูกบันทึกประวัติ (Audit Log)",
  noticeBody:
    "ตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) และ พ.ร.บ.ว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์ ห้ามแก้ไข เปลี่ยนแปลง หรือเข้าถึงข้อมูลผู้ป่วยและบุคลากรโดยไม่ได้รับอนุญาต การกระทำผิดมีโทษทั้งทางวินัย แพ่ง และอาญา",
  consentLabel:
    "ข้าพเจ้ารับทราบข้อกำหนดตาม พ.ร.บ. และยืนยันว่าได้รับอนุญาตให้แก้ไขข้อมูลรายการนี้ตามหน้าที่ที่ได้รับมอบหมาย",
  cancelText: "ยกเลิก",
  confirmText: "ยืนยันการแก้ไข",
} as const;

export const DELETE_MODAL_CONTENT = {
  title: "ยืนยันการลบผู้ใช้งาน",
  subtitle: "ข้อมูลบัญชีนี้จะถูกลบออกจากระบบอย่างถาวร",
  note: "ไม่สามารถกู้คืนข้อมูลบัญชีนี้ได้หลังจากกดยืนยัน",
  cancelText: "ยกเลิก",
  confirmText: "ลบผู้ใช้งาน",
} as const;
