import { Router } from "express";
import { employeeCreateSchema, employeeUpdateSchema } from "../models/employee";
import prisma from "../db/prisma";

const router = Router();

router.get("/", async (req, res) => {
  try {
    // Optional filtering by deptId or positionId
    const deptId = req.query.deptId ? Number(req.query.deptId) : undefined;
    const positionId = req.query.positionId ? Number(req.query.positionId) : undefined;

    const employees = await prisma.employee.findMany({
      where: {
        ...(deptId && { deptId }),
        ...(positionId && { positionId }),
      },
      include: {
        department: true,
        position: true,
      },
    });

    // Formatar response para manter compatibilidade com o formato anterior
    const formatted = employees.map((emp) => ({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      hireDate: emp.hireDate.toISOString().split("T")[0],
      deptId: emp.deptId,
      positionId: emp.positionId,
      salary: emp.salary ? Number(emp.salary) : undefined,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ error: "Erro ao buscar funcionários" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        department: true,
        position: true,
      },
    });

    if (!employee) return res.status(404).json({ error: "Funcionário não encontrado" });

    const formatted = {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      hireDate: employee.hireDate.toISOString().split("T")[0],
      deptId: employee.deptId,
      positionId: employee.positionId,
      salary: employee.salary ? Number(employee.salary) : undefined,
    };

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching employee:", error);
    res.status(500).json({ error: "Erro ao buscar funcionário" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parse = employeeCreateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    // Referential integrity checks
    if (parse.data.deptId != null) {
      const dept = await prisma.department.findUnique({ where: { id: parse.data.deptId } });
      if (!dept) return res.status(400).json({ error: "Departamento inexistente" });
    }
    if (parse.data.positionId != null) {
      const pos = await prisma.position.findUnique({ where: { id: parse.data.positionId } });
      if (!pos) return res.status(400).json({ error: "Posição inexistente" });
    }

    const created = await prisma.employee.create({
      data: {
        name: parse.data.name,
        email: parse.data.email,
        hireDate: new Date(parse.data.hireDate),
        deptId: parse.data.deptId,
        positionId: parse.data.positionId,
        salary: parse.data.salary,
      },
    });

    const formatted = {
      id: created.id,
      name: created.name,
      email: created.email,
      hireDate: created.hireDate.toISOString().split("T")[0],
      deptId: created.deptId,
      positionId: created.positionId,
      salary: created.salary ? Number(created.salary) : undefined,
    };

    res.status(201).json(formatted);
  } catch (error) {
    console.error("Error creating employee:", error);
    res.status(500).json({ error: "Erro ao criar funcionário" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const parse = employeeUpdateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    // Referential integrity checks
    if (parse.data.deptId !== undefined && parse.data.deptId !== null) {
      const dept = await prisma.department.findUnique({ where: { id: parse.data.deptId } });
      if (!dept) return res.status(400).json({ error: "Departamento inexistente" });
    }
    if (parse.data.positionId !== undefined && parse.data.positionId !== null) {
      const pos = await prisma.position.findUnique({ where: { id: parse.data.positionId } });
      if (!pos) return res.status(400).json({ error: "Posição inexistente" });
    }

    const updated = await prisma.employee.update({
      where: { id },
      data: {
        ...(parse.data.name && { name: parse.data.name }),
        ...(parse.data.email && { email: parse.data.email }),
        ...(parse.data.hireDate && { hireDate: new Date(parse.data.hireDate) }),
        ...(parse.data.deptId !== undefined && { deptId: parse.data.deptId }),
        ...(parse.data.positionId !== undefined && { positionId: parse.data.positionId }),
        ...(parse.data.salary !== undefined && { salary: parse.data.salary }),
      },
    });

    const formatted = {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      hireDate: updated.hireDate.toISOString().split("T")[0],
      deptId: updated.deptId,
      positionId: updated.positionId,
      salary: updated.salary ? Number(updated.salary) : undefined,
    };

    res.json(formatted);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Funcionário não encontrado" });
    }
    console.error("Error updating employee:", error);
    res.status(500).json({ error: "Erro ao atualizar funcionário" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    await prisma.employee.delete({ where: { id } });
    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Funcionário não encontrado" });
    }
    console.error("Error deleting employee:", error);
    res.status(500).json({ error: "Erro ao deletar funcionário" });
  }
});

export default router;