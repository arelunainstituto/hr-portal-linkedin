import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function testCreate() {
  try {
    console.log("Testando criação de funcionário...");
    
    const employee = await prisma.employee.create({
      data: {
        name: "Test User via Script",
        email: `test-${Date.now()}@institutoareluna.pt`,
        hireDate: new Date("2025-10-17"),
        deptId: 10,
        positionId: 2,
        salary: 5000,
      },
    });

    console.log("✅ Funcionário criado com sucesso:");
    console.log(JSON.stringify(employee, null, 2));
  } catch (error) {
    console.error("❌ Erro ao criar funcionário:");
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

testCreate();

