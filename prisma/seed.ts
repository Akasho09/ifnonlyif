import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear existing data in foreign-key-safe order
  await prisma.idMap.deleteMany();
  await prisma.kPI.deleteMany();
  await prisma.manager.deleteMany();
  await prisma.hR.deleteMany();
  await prisma.employee.deleteMany();

  // 1. Create HR employees
  const hrData = [
    { name: "Ayesha Khan", email: "ayesha.hr@company.com" },
    { name: "Rahul Sharma", email: "rahul.hr@company.com" },
  ];

  const hrs = [];

  for (const data of hrData) {
    const employee = await prisma.employee.create({
      data: {
        ...data,
        password: "password123",
        role: "HR",
      },
    });

    await prisma.hR.create({
      data: {
        id: employee.id,
      },
    });

    hrs.push(employee);
  }

  // 2. Create Manager employees
  const managerData = [
    { name: "Vikram Singh", email: "vikram.manager@company.com", hrIndex: 0 },
    { name: "Neha Gupta", email: "neha.manager@company.com", hrIndex: 0 },
    { name: "Arjun Mehta", email: "arjun.manager@company.com", hrIndex: 1 },
    { name: "Priya Verma", email: "priya.manager@company.com", hrIndex: 1 },
  ];

  const managers = [];

  for (const data of managerData) {
    const employee = await prisma.employee.create({
      data: {
        name: data.name,
        email: data.email,
        password: "password123",
        role: "Manager",
        repHRid: hrs[data.hrIndex].id,
      },
    });

    await prisma.manager.create({
      data: {
        id: employee.id,
      },
    });

    managers.push({
      ...employee,
      hrId: hrs[data.hrIndex].id,
    });
  }

  // 3. Create 20 normal employees (5 per manager)
  const employeeNames = [
    "Aarav Sharma",
    "Ishita Kapoor",
    "Kabir Malhotra",
    "Ananya Reddy",
    "Rohan Das",
    "Meera Joshi",
    "Aditya Nair",
    "Sara Khan",
    "Dev Patel",
    "Tanya Sinha",
    "Karan Malhotra",
    "Simran Kaur",
    "Yash Verma",
    "Riya Choudhary",
    "Manav Bhat",
    "Pooja Menon",
    "Sahil Ahmed",
    "Nisha Rao",
    "Varun Iyer",
    "Zoya Mir",
  ];

  const employees = [];

  for (let i = 0; i < employeeNames.length; i++) {
    const managerIndex = Math.floor(i / 5);
    const manager = managers[managerIndex];

    const employee = await prisma.employee.create({
      data: {
        name: employeeNames[i],
        email: `employee${i + 1}@company.com`,
        password: "password123",
        role: "NormalEmp",
        repManagerId: manager.id,
        repHRid: manager.hrId,
      },
    });

    employees.push(employee);
  }

  // 4. Create KPIs
  const kpiData = [
    {
      name: "Technical Knowledge",
      weightage: 20,
      hrIndex: 0,
    },
    {
      name: "Problem Solving",
      weightage: 15,
      hrIndex: 0,
    },
    {
      name: "Communication Skills",
      weightage: 10,
      hrIndex: 0,
    },
    {
      name: "Team Collaboration",
      weightage: 15,
      hrIndex: 1,
    },
    {
      name: "Project Delivery",
      weightage: 15,
      hrIndex: 1,
    },
    {
      name: "Leadership",
      weightage: 10,
      hrIndex: 1,
    },
    {
      name: "Attendance and Punctuality",
      weightage: 5,
      hrIndex: 0,
    },
    {
      name: "Innovation and Initiative",
      weightage: 10,
      hrIndex: 1,
    },
  ];

  const kpis = [];

  for (const data of kpiData) {
    const kpi = await prisma.kPI.create({
      data: {
        name: data.name,
        weightage: data.weightage,
        createdBy: {
          connect: { id: hrs[data.hrIndex].id },
        },
      },
    });

    kpis.push(kpi);
  }

  // 5. Assign every KPI to every employee and add ratings
  // Includes HRs, Managers, and Normal Employees.
  const allEmployees = [...hrs, ...managers, ...employees];

  const assignments = [];

  for (const employee of allEmployees) {
    for (let i = 0; i < kpis.length; i++) {
      // Deterministic sample ratings from 2 to 5
      const rating = 2 + ((employee.id + i) % 4);

      assignments.push({
        empId: employee.id,
        kpiId: kpis[i].id,
        rating,
        answer: [
          "Needs improvement",
          "Meets expectations",
          "Good performance",
          "Very good performance",
          "Excellent performance",
        ][rating - 1],
      });
    }
  }

  await prisma.idMap.createMany({
    data: assignments,
  });

  console.log("Seed completed successfully!");
  console.log({
    HRs: hrs.length,
    Managers: managers.length,
    NormalEmployees: employees.length,
    TotalEmployees: allEmployees.length,
    KPIs: kpis.length,
    Assignments: assignments.length,
  });
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
