import { Router } from "express";
import { prisma } from "../db/prisma";
import { CreateRegulationAlertSchema, UpdateRegulationAlertSchema } from "../models/esg";

const router = Router();

// GET /api/esg-regulations - Listar regulações
router.get("/", async (req, res) => {
  try {
    const { organizationId, region, status, type } = req.query;
    
    const where: any = {};
    if (organizationId) where.organizationId = parseInt(organizationId as string);
    if (region) where.region = region;
    if (status) where.status = status;
    if (type) where.type = type;

    const regulations = await prisma.regulationAlert.findMany({
      where,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
      orderBy: [
        { impact: "desc" },
        { deadline: "asc" },
      ],
    });

    res.json(regulations);
  } catch (error) {
    console.error("Error fetching regulations:", error);
    res.status(500).json({ error: "Failed to fetch regulations" });
  }
});

// GET /api/esg-regulations/:id - Obter regulação específica
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const regulation = await prisma.regulationAlert.findUnique({
      where: { id },
      include: {
        organization: true,
      },
    });

    if (!regulation) {
      return res.status(404).json({ error: "Regulation not found" });
    }

    res.json(regulation);
  } catch (error) {
    console.error("Error fetching regulation:", error);
    res.status(500).json({ error: "Failed to fetch regulation" });
  }
});

// POST /api/esg-regulations - Criar nova regulação
router.post("/", async (req, res) => {
  try {
    const validated = CreateRegulationAlertSchema.parse(req.body);
    
    // Verificar se a organização existe
    const orgExists = await prisma.organization.findUnique({
      where: { id: validated.organizationId },
    });

    if (!orgExists) {
      return res.status(404).json({ error: "Organization not found" });
    }

    // Converter datas de string para Date
    const data: any = { ...validated };
    if (data.effectiveDate) data.effectiveDate = new Date(data.effectiveDate);
    if (data.deadline) data.deadline = new Date(data.deadline);

    const regulation = await prisma.regulationAlert.create({
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json(regulation);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    console.error("Error creating regulation:", error);
    res.status(500).json({ error: "Failed to create regulation" });
  }
});

// PUT /api/esg-regulations/:id - Atualizar regulação
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const validated = UpdateRegulationAlertSchema.parse(req.body);
    
    // Converter datas de string para Date
    const data: any = { ...validated };
    if (data.effectiveDate) data.effectiveDate = new Date(data.effectiveDate);
    if (data.deadline) data.deadline = new Date(data.deadline);

    const regulation = await prisma.regulationAlert.update({
      where: { id },
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(regulation);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Regulation not found" });
    }
    console.error("Error updating regulation:", error);
    res.status(500).json({ error: "Failed to update regulation" });
  }
});

// DELETE /api/esg-regulations/:id - Deletar regulação
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    await prisma.regulationAlert.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Regulation not found" });
    }
    console.error("Error deleting regulation:", error);
    res.status(500).json({ error: "Failed to delete regulation" });
  }
});

// GET /api/esg-regulations/upcoming/:organizationId - Regulações com deadline próximo
router.get("/upcoming/:organizationId", async (req, res) => {
  try {
    const organizationId = parseInt(req.params.organizationId);
    if (isNaN(organizationId)) {
      return res.status(400).json({ error: "Invalid organization ID" });
    }

    const now = new Date();
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);

    const regulations = await prisma.regulationAlert.findMany({
      where: {
        organizationId,
        deadline: {
          gte: now,
          lte: threeMonthsFromNow,
        },
        status: {
          in: ["PENDING", "IN_ANALYSIS", "IN_PROGRESS"],
        },
      },
      orderBy: { deadline: "asc" },
    });

    res.json(regulations);
  } catch (error) {
    console.error("Error fetching upcoming regulations:", error);
    res.status(500).json({ error: "Failed to fetch upcoming regulations" });
  }
});

export default router;


