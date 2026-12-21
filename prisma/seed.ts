import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin@11081", 12);

  await prisma.user.upsert({
    where: { code: "9999" },
    update: {
      username: "admin",
      passwordHash,
      role: "admin",
      active: "Y",
    },
    create: {
      code: "9999",
      username: "admin",
      passwordHash,
      pname: "นาย",
      fname: "ผู้ดูแลระบบ",
      lname: "สูงสุด",
      licenseno: "-",
      active: "Y",
      role: "admin",
    },
  });

  console.log("Seeded default user: admin / Admin@11081");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
