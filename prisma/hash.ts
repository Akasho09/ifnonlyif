import { prisma } from "../lib/auth/prisma";
import bcrypt from "bcrypt";

async function main() {
  const employees = await prisma.employee.findMany({
    where: {
      password: {
        not: null,
      },
    },
    select: {
      id: true,
      password: true,
    },
  });

  let updated = 0;

  for (const employee of employees) {
    const password = employee.password;

    if (!password) continue;

    // Skip passwords that are already bcrypt hashes
    if (/^\$2[aby]\$\d{2}\$/.test(password)) {
      continue;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.employee.update({
      where: {
        id: employee.id,
      },
      data: {
        password: hashedPassword,
      },
    });

    updated++;
  }

  console.log(`Total users: ${employees.length}`);
  console.log(`Passwords hashed: ${updated}`);
  console.log(`Already hashed: ${employees.length - updated}`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });