import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

interface JsonDepartment {
  id: number;
  name: string;
  managerId: number | null;
}

interface JsonPosition {
  id: number;
  title: string;
  description: string | null;
}

interface JsonEmployee {
  id: number;
  name: string;
  email: string;
  hireDate: string;
  deptId: number | null;
  positionId: number | null;
  salary?: number;
}

async function loadJsonFile<T>(filename: string): Promise<T[]> {
  const filePath = path.join(process.cwd(), "src", "db", "data", filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`⚠️  Arquivo ${filename} não encontrado`);
    return [];
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T[];
}

async function migrateData() {
  console.log("🚀 Iniciando migração de dados JSON para PostgreSQL...\n");

  try {
    // 1. Limpar dados existentes (ordem inversa devido às foreign keys)
    console.log("🧹 Limpando dados existentes...");
    await prisma.leave.deleteMany();
    await prisma.attendance.deleteMany();
    await prisma.employee.deleteMany();
    await prisma.position.deleteMany();
    await prisma.department.deleteMany();
    console.log("✅ Dados limpos\n");

    // 2. Migrar Departamentos (sem managerId por enquanto)
    console.log("📦 Migrando Departamentos...");
    const departments = await loadJsonFile<JsonDepartment>("departments.json");
    for (const dept of departments) {
      await prisma.department.create({
        data: {
          id: dept.id,
          name: dept.name,
          managerId: null, // Será atualizado depois
        },
      });
    }
    console.log(`✅ ${departments.length} departamentos migrados\n`);

    // 3. Migrar Posições
    console.log("💼 Migrando Posições/Cargos...");
    const positions = await loadJsonFile<JsonPosition>("positions.json");
    for (const pos of positions) {
      await prisma.position.create({
        data: {
          id: pos.id,
          title: pos.title,
          description: pos.description,
        },
      });
    }
    console.log(`✅ ${positions.length} posições migradas\n`);

    // 4. Migrar Funcionários
    console.log("👥 Migrando Funcionários...");
    const employees = await loadJsonFile<JsonEmployee>("employees.json");
    for (const emp of employees) {
      await prisma.employee.create({
        data: {
          id: emp.id,
          name: emp.name,
          email: emp.email,
          hireDate: new Date(emp.hireDate),
          deptId: emp.deptId,
          positionId: emp.positionId,
          salary: emp.salary ? emp.salary : null,
        },
      });
    }
    console.log(`✅ ${employees.length} funcionários migrados\n`);

    // 5. Atualizar managerIds nos departamentos
    console.log("🔗 Atualizando gerentes de departamentos...");
    const departmentsWithManagers = departments.filter((d) => d.managerId !== null);
    for (const dept of departmentsWithManagers) {
      await prisma.department.update({
        where: { id: dept.id },
        data: { managerId: dept.managerId },
      });
    }
    console.log(`✅ ${departmentsWithManagers.length} gerentes vinculados\n`);

    // 6. Estatísticas finais
    console.log("📊 Estatísticas finais:");
    const counts = {
      departments: await prisma.department.count(),
      positions: await prisma.position.count(),
      employees: await prisma.employee.count(),
      attendances: await prisma.attendance.count(),
      leaves: await prisma.leave.count(),
    };
    
    console.log(`   - Departamentos: ${counts.departments}`);
    console.log(`   - Posições: ${counts.positions}`);
    console.log(`   - Funcionários: ${counts.employees}`);
    console.log(`   - Presenças: ${counts.attendances}`);
    console.log(`   - Férias/Ausências: ${counts.leaves}`);

    console.log("\n✨ Migração concluída com sucesso!");
  } catch (error) {
    console.error("❌ Erro durante a migração:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar migração
migrateData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

