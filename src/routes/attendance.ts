import { Router } from "express";
import { z } from "zod";
import { attendanceCreateSchema, attendanceUpdateSchema } from "../models/attendance";
import prisma from "../db/prisma";

const router = Router();

function nowTime(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function todayDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function timeGreater(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  return a > b; // HH:mm lexical comparison works
}

router.get("/", async (req, res) => {
  try {
    const employeeId = req.query.employeeId ? Number(req.query.employeeId) : undefined;
    const date = (req.query.date as string) || undefined;
    const fromDate = (req.query.fromDate as string) || undefined;
    const toDate = (req.query.toDate as string) || undefined;
    const open = req.query.open === "true";

    const attendances = await prisma.attendance.findMany({
      where: {
        ...(employeeId && { employeeId }),
        ...(date && { date: new Date(date) }),
        ...(fromDate && { date: { gte: new Date(fromDate) } }),
        ...(toDate && { date: { lte: new Date(toDate) } }),
        ...(open && { checkOut: null }),
      },
      include: {
        employee: true,
      },
    });

    const formatted = attendances.map((att) => ({
      id: att.id,
      employeeId: att.employeeId,
      date: att.date.toISOString().split("T")[0],
      checkIn: att.checkIn,
      checkOut: att.checkOut,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching attendances:", error);
    res.status(500).json({ error: "Erro ao buscar presenças" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const record = await prisma.attendance.findUnique({
      where: { id },
      include: {
        employee: true,
      },
    });

    if (!record) return res.status(404).json({ error: "Registro não encontrado" });

    const formatted = {
      id: record.id,
      employeeId: record.employeeId,
      date: record.date.toISOString().split("T")[0],
      checkIn: record.checkIn,
      checkOut: record.checkOut,
    };

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching attendance:", error);
    res.status(500).json({ error: "Erro ao buscar presença" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parse = attendanceCreateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    const emp = await prisma.employee.findUnique({ where: { id: parse.data.employeeId } });
    if (!emp) return res.status(400).json({ error: "Funcionário inexistente" });

    const exists = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: parse.data.employeeId,
          date: new Date(parse.data.date),
        },
      },
    });

    if (exists) return res.status(409).json({ error: "Já existe registro para este funcionário e data" });

    if (parse.data.checkOut && parse.data.checkIn && !timeGreater(parse.data.checkOut, parse.data.checkIn)) {
      return res.status(400).json({ error: "checkOut deve ser posterior ao checkIn" });
    }

    const created = await prisma.attendance.create({
      data: {
        employeeId: parse.data.employeeId,
        date: new Date(parse.data.date),
        checkIn: parse.data.checkIn,
        checkOut: parse.data.checkOut,
      },
    });

    const formatted = {
      id: created.id,
      employeeId: created.employeeId,
      date: created.date.toISOString().split("T")[0],
      checkIn: created.checkIn,
      checkOut: created.checkOut,
    };

    res.status(201).json(formatted);
  } catch (error) {
    console.error("Error creating attendance:", error);
    res.status(500).json({ error: "Erro ao criar presença" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const parse = attendanceUpdateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    if (parse.data.employeeId) {
      const emp = await prisma.employee.findUnique({ where: { id: parse.data.employeeId } });
      if (!emp) return res.status(400).json({ error: "Funcionário inexistente" });
    }

    if (parse.data.checkOut && parse.data.checkIn && !timeGreater(parse.data.checkOut, parse.data.checkIn)) {
      return res.status(400).json({ error: "checkOut deve ser posterior ao checkIn" });
    }

    const updated = await prisma.attendance.update({
      where: { id },
      data: {
        ...(parse.data.employeeId && { employeeId: parse.data.employeeId }),
        ...(parse.data.date && { date: new Date(parse.data.date) }),
        ...(parse.data.checkIn !== undefined && { checkIn: parse.data.checkIn }),
        ...(parse.data.checkOut !== undefined && { checkOut: parse.data.checkOut }),
      },
    });

    const formatted = {
      id: updated.id,
      employeeId: updated.employeeId,
      date: updated.date.toISOString().split("T")[0],
      checkIn: updated.checkIn,
      checkOut: updated.checkOut,
    };

    res.json(formatted);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Registro não encontrado" });
    }
    console.error("Error updating attendance:", error);
    res.status(500).json({ error: "Erro ao atualizar presença" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    await prisma.attendance.delete({ where: { id } });
    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Registro não encontrado" });
    }
    console.error("Error deleting attendance:", error);
    res.status(500).json({ error: "Erro ao deletar presença" });
  }
});

// Ações auxiliares para check-in e check-out
router.post("/checkin", async (req, res) => {
  try {
    const schema = z.object({
      employeeId: z.number().int().positive(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      checkIn: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
    });
    const parse = schema.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    const employeeId = parse.data.employeeId;
    const date = parse.data.date || todayDate();
    const checkIn = parse.data.checkIn || nowTime();

    const emp = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!emp) return res.status(400).json({ error: "Funcionário inexistente" });

    const exists = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: new Date(date),
        },
      },
    });

    if (exists) return res.status(409).json({ error: "Já existe registro para este funcionário e data" });

    const created = await prisma.attendance.create({
      data: {
        employeeId,
        date: new Date(date),
        checkIn,
        checkOut: null,
      },
    });

    const formatted = {
      id: created.id,
      employeeId: created.employeeId,
      date: created.date.toISOString().split("T")[0],
      checkIn: created.checkIn,
      checkOut: created.checkOut,
    };

    res.status(201).json(formatted);
  } catch (error) {
    console.error("Error creating check-in:", error);
    res.status(500).json({ error: "Erro ao criar check-in" });
  }
});

router.post("/checkout", async (req, res) => {
  try {
    const schema = z.object({
      employeeId: z.number().int().positive(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      checkOut: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
    });
    const parse = schema.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    const employeeId = parse.data.employeeId;
    const date = parse.data.date || todayDate();
    const checkOut = parse.data.checkOut || nowTime();

    const record = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: new Date(date),
        },
      },
    });

    if (!record) return res.status(404).json({ error: "Registro não encontrado para este funcionário e data" });
    if (!record.checkIn) return res.status(409).json({ error: "Registro sem check-in" });
    if (record.checkOut) return res.status(409).json({ error: "Já possui check-out" });
    if (!timeGreater(checkOut, record.checkIn)) return res.status(400).json({ error: "checkOut deve ser posterior ao checkIn" });

    const updated = await prisma.attendance.update({
      where: { id: record.id },
      data: { checkOut },
    });

    const formatted = {
      id: updated.id,
      employeeId: updated.employeeId,
      date: updated.date.toISOString().split("T")[0],
      checkIn: updated.checkIn,
      checkOut: updated.checkOut,
    };

    res.json(formatted);
  } catch (error) {
    console.error("Error creating check-out:", error);
    res.status(500).json({ error: "Erro ao criar check-out" });
  }
});

export default router;
