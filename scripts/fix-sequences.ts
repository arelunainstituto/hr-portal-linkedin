import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function fixSequences() {
  console.log("🔧 Corrigindo sequences de autoincrement...\n");

  try {
    // Fix employees sequence
    await prisma.$executeRaw`
      SELECT setval(pg_get_serial_sequence('employees', 'id'), COALESCE((SELECT MAX(id) FROM employees), 1), true);
    `;
    console.log("✅ Sequence de employees corrigida");

    // Fix departments sequence
    await prisma.$executeRaw`
      SELECT setval(pg_get_serial_sequence('departments', 'id'), COALESCE((SELECT MAX(id) FROM departments), 1), true);
    `;
    console.log("✅ Sequence de departments corrigida");

    // Fix positions sequence
    await prisma.$executeRaw`
      SELECT setval(pg_get_serial_sequence('positions', 'id'), COALESCE((SELECT MAX(id) FROM positions), 1), true);
    `;
    console.log("✅ Sequence de positions corrigida");

    // Fix attendances sequence
    await prisma.$executeRaw`
      SELECT setval(pg_get_serial_sequence('attendances', 'id'), COALESCE((SELECT MAX(id) FROM attendances), 1), true);
    `;
    console.log("✅ Sequence de attendances corrigida");

    // Fix leaves sequence
    await prisma.$executeRaw`
      SELECT setval(pg_get_serial_sequence('leaves', 'id'), COALESCE((SELECT MAX(id) FROM leaves), 1), true);
    `;
    console.log("✅ Sequence de leaves corrigida");

    console.log("\n✨ Todas as sequences foram corrigidas com sucesso!");
  } catch (error) {
    console.error("❌ Erro ao corrigir sequences:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

fixSequences()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

