import { Router } from "express";
import { prisma } from "../db/prisma";
import { CreateEsgTrainingSchema, UpdateEsgTrainingSchema } from "../models/esg";

const router = Router();

// GET /api/esg-trainings - Listar treinamentos
router.get("/", async (req, res) => {
  try {
    const { organizationId, pillar, status, type } = req.query;
    
    const where: any = {};
    if (organizationId) where.organizationId = parseInt(organizationId as string);
    if (pillar) where.pillar = pillar;
    if (status) where.status = status;
    if (type) where.type = type;

    const trainings = await prisma.esgTraining.findMany({
      where,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
      orderBy: { startDate: "desc" },
    });

    res.json(trainings);
  } catch (error) {
    console.error("Error fetching trainings:", error);
    res.status(500).json({ error: "Failed to fetch trainings" });
  }
});

// GET /api/esg-trainings/:id - Obter treinamento específico
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const training = await prisma.esgTraining.findUnique({
      where: { id },
      include: {
        organization: true,
      },
    });

    if (!training) {
      return res.status(404).json({ error: "Training not found" });
    }

    res.json(training);
  } catch (error) {
    console.error("Error fetching training:", error);
    res.status(500).json({ error: "Failed to fetch training" });
  }
});

// POST /api/esg-trainings - Criar novo treinamento
router.post("/", async (req, res) => {
  try {
    const validated = CreateEsgTrainingSchema.parse(req.body);
    
    // Verificar se a organização existe
    const orgExists = await prisma.organization.findUnique({
      where: { id: validated.organizationId },
    });

    if (!orgExists) {
      return res.status(404).json({ error: "Organization not found" });
    }

    // Converter startDate de string para Date
    const data: any = { ...validated };
    if (data.startDate) data.startDate = new Date(data.startDate);

    const training = await prisma.esgTraining.create({
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json(training);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    console.error("Error creating training:", error);
    res.status(500).json({ error: "Failed to create training" });
  }
});

// PUT /api/esg-trainings/:id - Atualizar treinamento
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const validated = UpdateEsgTrainingSchema.parse(req.body);
    
    // Converter startDate de string para Date
    const data: any = { ...validated };
    if (data.startDate) data.startDate = new Date(data.startDate);

    const training = await prisma.esgTraining.update({
      where: { id },
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(training);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Training not found" });
    }
    console.error("Error updating training:", error);
    res.status(500).json({ error: "Failed to update training" });
  }
});

// DELETE /api/esg-trainings/:id - Deletar treinamento
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    await prisma.esgTraining.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Training not found" });
    }
    console.error("Error deleting training:", error);
    res.status(500).json({ error: "Failed to delete training" });
  }
});

// POST /api/esg-trainings/:id/enroll - Inscrever em treinamento
router.post("/:id/enroll", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const training = await prisma.esgTraining.findUnique({
      where: { id },
    });

    if (!training) {
      return res.status(404).json({ error: "Training not found" });
    }

    // Verificar capacidade
    if (training.capacity && training.enrolled >= training.capacity) {
      return res.status(400).json({ error: "Training is full" });
    }

    // Incrementar enrolled
    const updated = await prisma.esgTraining.update({
      where: { id },
      data: {
        enrolled: training.enrolled + 1,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Error enrolling in training:", error);
    res.status(500).json({ error: "Failed to enroll in training" });
  }
});

export default router;


