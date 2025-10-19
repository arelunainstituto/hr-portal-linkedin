import { Router } from "express";
import { leaveCreateSchema, leaveUpdateSchema } from "../models/leave";
import prisma from "../db/prisma";

const router = Router();

// Mapeamento entre o formato do modelo (minúsculo) e o enum do Prisma (maiúsculo)
const typeMap: Record<string, "VACATION" | "SICK" | "UNPAID" | "OTHER"> = {
  vacation: "VACATION",
  sick: "SICK",
  unpaid: "UNPAID",
  other: "OTHER",
};

const statusMap: Record<string, "PENDING" | "APPROVED" | "REJECTED"> = {
  pending: "PENDING",
  approved: "APPROVED",
  rejected: "REJECTED",
};

const typeReverseMap: Record<string, string> = {
  VACATION: "vacation",
  SICK: "sick",
  UNPAID: "unpaid",
  OTHER: "other",
};

const statusReverseMap: Record<string, string> = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
};

router.get("/", async (req, res) => {
  try {
    const employeeId = req.query.employeeId ? Number(req.query.employeeId) : undefined;
    const statusQuery = (req.query.status as string) || undefined;
    const typeQuery = (req.query.type as string) || undefined;
    const fromDate = (req.query.fromDate as string) || undefined;
    const toDate = (req.query.toDate as string) || undefined;

    const leaves = await prisma.leave.findMany({
      where: {
        ...(employeeId && { employeeId }),
        ...(statusQuery && { status: statusMap[statusQuery] || "PENDING" }),
        ...(typeQuery && { type: typeMap[typeQuery] || "VACATION" }),
        ...(fromDate && { endDate: { gte: new Date(fromDate) } }),
        ...(toDate && { startDate: { lte: new Date(toDate) } }),
      },
      include: {
        employee: true,
      },
    });

    const formatted = leaves.map((leave) => ({
      id: leave.id,
      employeeId: leave.employeeId,
      type: typeReverseMap[leave.type] || "vacation",
      startDate: leave.startDate.toISOString().split("T")[0],
      endDate: leave.endDate.toISOString().split("T")[0],
      status: statusReverseMap[leave.status] || "pending",
      reason: leave.reason,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching leaves:", error);
    res.status(500).json({ error: "Erro ao buscar ausências" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const record = await prisma.leave.findUnique({
      where: { id },
      include: {
        employee: true,
      },
    });

    if (!record) return res.status(404).json({ error: "Registro não encontrado" });

    const formatted = {
      id: record.id,
      employeeId: record.employeeId,
      type: typeReverseMap[record.type] || "vacation",
      startDate: record.startDate.toISOString().split("T")[0],
      endDate: record.endDate.toISOString().split("T")[0],
      status: statusReverseMap[record.status] || "pending",
      reason: record.reason,
    };

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching leave:", error);
    res.status(500).json({ error: "Erro ao buscar ausência" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parse = leaveCreateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    const emp = await prisma.employee.findUnique({ where: { id: parse.data.employeeId } });
    if (!emp) return res.status(400).json({ error: "Funcionário inexistente" });

    const status = parse.data.status || "pending";
    if (parse.data.endDate < parse.data.startDate) {
      return res.status(400).json({ error: "endDate deve ser posterior ou igual a startDate" });
    }

    const created = await prisma.leave.create({
      data: {
        employeeId: parse.data.employeeId,
        type: typeMap[parse.data.type] || "VACATION",
        startDate: new Date(parse.data.startDate),
        endDate: new Date(parse.data.endDate),
        status: statusMap[status] || "PENDING",
        reason: parse.data.reason,
      },
    });

    const formatted = {
      id: created.id,
      employeeId: created.employeeId,
      type: typeReverseMap[created.type] || "vacation",
      startDate: created.startDate.toISOString().split("T")[0],
      endDate: created.endDate.toISOString().split("T")[0],
      status: statusReverseMap[created.status] || "pending",
      reason: created.reason,
    };

    res.status(201).json(formatted);
  } catch (error) {
    console.error("Error creating leave:", error);
    res.status(500).json({ error: "Erro ao criar ausência" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const parse = leaveUpdateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    if (parse.data.employeeId) {
      const emp = await prisma.employee.findUnique({ where: { id: parse.data.employeeId } });
      if (!emp) return res.status(400).json({ error: "Funcionário inexistente" });
    }
    if (parse.data.endDate && parse.data.startDate && parse.data.endDate < parse.data.startDate) {
      return res.status(400).json({ error: "endDate deve ser posterior ou igual a startDate" });
    }

    const updated = await prisma.leave.update({
      where: { id },
      data: {
        ...(parse.data.employeeId && { employeeId: parse.data.employeeId }),
        ...(parse.data.type && { type: typeMap[parse.data.type] || "VACATION" }),
        ...(parse.data.startDate && { startDate: new Date(parse.data.startDate) }),
        ...(parse.data.endDate && { endDate: new Date(parse.data.endDate) }),
        ...(parse.data.status && { status: statusMap[parse.data.status] || "PENDING" }),
        ...(parse.data.reason !== undefined && { reason: parse.data.reason }),
      },
    });

    const formatted = {
      id: updated.id,
      employeeId: updated.employeeId,
      type: typeReverseMap[updated.type] || "vacation",
      startDate: updated.startDate.toISOString().split("T")[0],
      endDate: updated.endDate.toISOString().split("T")[0],
      status: statusReverseMap[updated.status] || "pending",
      reason: updated.reason,
    };

    res.json(formatted);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Registro não encontrado" });
    }
    console.error("Error updating leave:", error);
    res.status(500).json({ error: "Erro ao atualizar ausência" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    await prisma.leave.delete({ where: { id } });
    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Registro não encontrado" });
    }
    console.error("Error deleting leave:", error);
    res.status(500).json({ error: "Erro ao deletar ausência" });
  }
});

// Aprovação/Rejeição
router.post("/:id/approve", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const updated = await prisma.leave.update({
      where: { id },
      data: { status: "APPROVED" },
    });

    const formatted = {
      id: updated.id,
      employeeId: updated.employeeId,
      type: typeReverseMap[updated.type] || "vacation",
      startDate: updated.startDate.toISOString().split("T")[0],
      endDate: updated.endDate.toISOString().split("T")[0],
      status: statusReverseMap[updated.status] || "pending",
      reason: updated.reason,
    };

    res.json(formatted);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Registro não encontrado" });
    }
    console.error("Error approving leave:", error);
    res.status(500).json({ error: "Erro ao aprovar ausência" });
  }
});

router.post("/:id/reject", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const updated = await prisma.leave.update({
      where: { id },
      data: { status: "REJECTED" },
    });

    const formatted = {
      id: updated.id,
      employeeId: updated.employeeId,
      type: typeReverseMap[updated.type] || "vacation",
      startDate: updated.startDate.toISOString().split("T")[0],
      endDate: updated.endDate.toISOString().split("T")[0],
      status: statusReverseMap[updated.status] || "pending",
      reason: updated.reason,
    };

    res.json(formatted);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Registro não encontrado" });
    }
    console.error("Error rejecting leave:", error);
    res.status(500).json({ error: "Erro ao rejeitar ausência" });
  }
});

export default router;
