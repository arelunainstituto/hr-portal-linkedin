import { Router } from "express";
import { prisma } from "../db/prisma";
import { CreateEsgIndicatorSchema, UpdateEsgIndicatorSchema } from "../models/esg";

const router = Router();

// GET /api/esg-indicators - Listar indicadores
router.get("/", async (req, res) => {
  try {
    const { organizationId, pillar, framework, priority } = req.query;
    
    const where: any = {};
    if (organizationId) where.organizationId = parseInt(organizationId as string);
    if (pillar) where.pillar = pillar;
    if (framework) where.framework = framework;
    if (priority) where.priority = priority;

    const indicators = await prisma.esgIndicator.findMany({
      where,
      include: {
        organization: {
          select: { id: true, name: true },
        },
        measurements: {
          orderBy: { period: "desc" },
          take: 5,
        },
      },
      orderBy: { priority: "desc" },
    });

    res.json(indicators);
  } catch (error) {
    console.error("Error fetching indicators:", error);
    res.status(500).json({ error: "Failed to fetch indicators" });
  }
});

// GET /api/esg-indicators/:id - Obter indicador específico
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const indicator = await prisma.esgIndicator.findUnique({
      where: { id },
      include: {
        organization: true,
        measurements: {
          orderBy: { period: "desc" },
        },
      },
    });

    if (!indicator) {
      return res.status(404).json({ error: "Indicator not found" });
    }

    res.json(indicator);
  } catch (error) {
    console.error("Error fetching indicator:", error);
    res.status(500).json({ error: "Failed to fetch indicator" });
  }
});

// POST /api/esg-indicators - Criar novo indicador
router.post("/", async (req, res) => {
  try {
    const validated = CreateEsgIndicatorSchema.parse(req.body);
    
    // Verificar se a organização existe
    const orgExists = await prisma.organization.findUnique({
      where: { id: validated.organizationId },
    });

    if (!orgExists) {
      return res.status(404).json({ error: "Organization not found" });
    }

    const indicator = await prisma.esgIndicator.create({
      data: validated,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json(indicator);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    console.error("Error creating indicator:", error);
    res.status(500).json({ error: "Failed to create indicator" });
  }
});

// PUT /api/esg-indicators/:id - Atualizar indicador
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const validated = UpdateEsgIndicatorSchema.parse(req.body);
    const indicator = await prisma.esgIndicator.update({
      where: { id },
      data: validated,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(indicator);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Indicator not found" });
    }
    console.error("Error updating indicator:", error);
    res.status(500).json({ error: "Failed to update indicator" });
  }
});

// DELETE /api/esg-indicators/:id - Deletar indicador
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    await prisma.esgIndicator.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Indicator not found" });
    }
    console.error("Error deleting indicator:", error);
    res.status(500).json({ error: "Failed to delete indicator" });
  }
});

// POST /api/esg-indicators/:id/measurements - Adicionar medição
router.post("/:id/measurements", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const { value, period, notes } = req.body;

    if (!value || !period) {
      return res.status(400).json({ error: "Value and period are required" });
    }

    // Verificar se o indicador existe
    const indicator = await prisma.esgIndicator.findUnique({
      where: { id },
    });

    if (!indicator) {
      return res.status(404).json({ error: "Indicator not found" });
    }

    // Criar medição
    const measurement = await prisma.indicatorMeasurement.create({
      data: {
        indicatorId: id,
        value: parseFloat(value),
        period: new Date(period),
        notes: notes || null,
      },
    });

    // Atualizar currentValue do indicador
    await prisma.esgIndicator.update({
      where: { id },
      data: { currentValue: parseFloat(value) },
    });

    res.status(201).json(measurement);
  } catch (error) {
    console.error("Error creating measurement:", error);
    res.status(500).json({ error: "Failed to create measurement" });
  }
});

export default router;


