npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/\*"

# ติดตั้ง Prisma เวอร์ชัน 6 + Dependencies

npm install prisma@6 @prisma/client@6 mysql2 bcryptjs jose zod react-toastify axios lucide-react next-themes
npm install -D @types/bcryptjs tsx
npm install -D @tailwindcss/postcss tailwindcss@latest

# Initialize Prisma (MySQL)

npx prisma init --datasource-provider mysql

สร้างตาราง + Generate Client + Seed:
npx prisma generate

# สร้างตารางในฐานข้อมูล lab_view_db + สร้างไฟล์ migration

npx prisma migrate dev --name init

# เพิ่ม user เริ่มต้น (admin / Admin@11081)

npx prisma db seed

รันคำสั่งอัปเดตฐานข้อมูล:
npx prisma validate && npx prisma generate && npx prisma migrate dev --name add_audit_logs_and_settings

รันคำสั่ง Generate Secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

รันคำสั่งอัปเดตฐานข้อมูลและสร้าง Prisma Client ใหม่:
npx prisma validate && npx prisma migrate dev --name make_user_code_nullable && npx prisma generate
