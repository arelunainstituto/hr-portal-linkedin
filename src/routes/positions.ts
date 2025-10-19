import { Router } from "express";
import { positionCreateSchema, positionUpdateSchema } from "../models/position";
import prisma from "../db/prisma";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const positions = await prisma.position.findMany({
      include: {
        _count: {
          select: { employees: true },
        },
      },
    });

    const formatted = positions.map((pos) => ({
      id: pos.id,
      title: pos.title,
      description: pos.description,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching positions:", error);
    res.status(500).json({ error: "Erro ao buscar posições" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const position = await prisma.position.findUnique({
      where: { id },
      include: {
        employees: true,
      },
    });

    if (!position) return res.status(404).json({ error: "Posição não encontrada" });

    const formatted = {
      id: position.id,
      title: position.title,
      description: position.description,
    };

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching position:", error);
    res.status(500).json({ error: "Erro ao buscar posição" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parse = positionCreateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    const created = await prisma.position.create({
      data: {
        title: parse.data.title,
        description: parse.data.description,
      },
    });

    const formatted = {
      id: created.id,
      title: created.title,
      description: created.description,
    };

    res.status(201).json(formatted);
  } catch (error) {
    console.error("Error creating position:", error);
    res.status(500).json({ error: "Erro ao criar posição" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const parse = positionUpdateSchema.safeParse(req.body);
    if (!parse.success)
      return res.status(400).json({ error: "Dados inválidos", issues: parse.error.issues });

    const updated = await prisma.position.update({
      where: { id },
      data: {
        ...(parse.data.title && { title: parse.data.title }),
        ...(parse.data.description !== undefined && { description: parse.data.description }),
      },
    });

    const formatted = {
      id: updated.id,
      title: updated.title,
      description: updated.description,
    };

    res.json(formatted);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Posição não encontrada" });
    }
    console.error("Error updating position:", error);
    res.status(500).json({ error: "Erro ao atualizar posição" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    await prisma.position.delete({ where: { id } });
    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Posição não encontrada" });
    }
    if (error.code === "P2003") {
      return res.status(409).json({ error: "Posição referenciada por funcionários" });
    }
    console.error("Error deleting position:", error);
    res.status(500).json({ error: "Erro ao deletar posição" });
  }
});

export default router;