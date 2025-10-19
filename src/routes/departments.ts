import { Router } from "express";
import { departmentCreateSchema, departmentUpdateSchema } from "../models/department";
import prisma from "../db/prisma";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const departments = await prisma.department.findMany({
      include: {
        manager: true,
        _count: {
          select: { employees: true },
        },
      },
    });

    const formatted = departments.map((dept) => ({
      id: dept.id,
      name: dept.name,
      managerId: dept.managerId,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching departments:", error);
    res.status(500).json({ error: "Erro ao buscar departamentos" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const department = await prisma.department.findUnique({
      where: { id },
      include: {
        manager: true,
        employees: true,
      },
    });

    if (!department) return res.status(404).json({ error: "Departamento não encontrado" });

    const formatted = {
      id: department.id,
      name: department.name,
      managerId: department.managerId,
    };

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching department:", error);
    res.status(500).json({ error: "Erro ao buscar departamento" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parse = departmentCreateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    // Validate managerId if present
    if (parse.data.managerId) {
      const manager = await prisma.employee.findUnique({ where: { id: parse.data.managerId } });
      if (!manager) return res.status(400).json({ error: "Manager não encontrado" });
    }

    const created = await prisma.department.create({
      data: {
        name: parse.data.name,
        managerId: parse.data.managerId,
      },
    });

    const formatted = {
      id: created.id,
      name: created.name,
      managerId: created.managerId,
    };

    res.status(201).json(formatted);
  } catch (error: any) {
    if (error.code === "P2002") {
      return res.status(409).json({ error: "Departamento com esse nome já existe" });
    }
    console.error("Error creating department:", error);
    res.status(500).json({ error: "Erro ao criar departamento" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const parse = departmentUpdateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    if (parse.data.managerId) {
      const manager = await prisma.employee.findUnique({ where: { id: parse.data.managerId } });
      if (!manager) return res.status(400).json({ error: "Manager não encontrado" });
    }

    const updated = await prisma.department.update({
      where: { id },
      data: {
        ...(parse.data.name && { name: parse.data.name }),
        ...(parse.data.managerId !== undefined && { managerId: parse.data.managerId }),
      },
    });

    const formatted = {
      id: updated.id,
      name: updated.name,
      managerId: updated.managerId,
    };

    res.json(formatted);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Departamento não encontrado" });
    }
    if (error.code === "P2002") {
      return res.status(409).json({ error: "Departamento com esse nome já existe" });
    }
    console.error("Error updating department:", error);
    res.status(500).json({ error: "Erro ao atualizar departamento" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    await prisma.department.delete({ where: { id } });
    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Departamento não encontrado" });
    }
    if (error.code === "P2003") {
      return res.status(409).json({ error: "Departamento referenciado por funcionários" });
    }
    console.error("Error deleting department:", error);
    res.status(500).json({ error: "Erro ao deletar departamento" });
  }
});

export default router;