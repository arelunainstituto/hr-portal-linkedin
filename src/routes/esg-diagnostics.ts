import { Router } from "express";
import { prisma } from "../db/prisma";
import { CreateEsgDiagnosticSchema, UpdateEsgDiagnosticSchema } from "../models/esg";

const router = Router();

// GET /api/esg-diagnostics - Listar diagnósticos
router.get("/", async (req, res) => {
  try {
    const { organizationId, pillar, status } = req.query;
    
    const where: any = {};
    if (organizationId) where.organizationId = parseInt(organizationId as string);
    if (pillar) where.pillar = pillar;
    if (status) where.status = status;

    const diagnostics = await prisma.esgDiagnostic.findMany({
      where,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(diagnostics);
  } catch (error) {
    console.error("Error fetching diagnostics:", error);
    res.status(500).json({ error: "Failed to fetch diagnostics" });
  }
});

// GET /api/esg-diagnostics/:id - Obter diagnóstico específico
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const diagnostic = await prisma.esgDiagnostic.findUnique({
      where: { id },
      include: {
        organization: true,
      },
    });

    if (!diagnostic) {
      return res.status(404).json({ error: "Diagnostic not found" });
    }

    res.json(diagnostic);
  } catch (error) {
    console.error("Error fetching diagnostic:", error);
    res.status(500).json({ error: "Failed to fetch diagnostic" });
  }
});

// POST /api/esg-diagnostics - Criar novo diagnóstico
router.post("/", async (req, res) => {
  try {
    const validated = CreateEsgDiagnosticSchema.parse(req.body);
    
    // Verificar se a organização existe
    const orgExists = await prisma.organization.findUnique({
      where: { id: validated.organizationId },
    });

    if (!orgExists) {
      return res.status(404).json({ error: "Organization not found" });
    }

    const diagnostic = await prisma.esgDiagnostic.create({
      data: validated,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json(diagnostic);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    console.error("Error creating diagnostic:", error);
    res.status(500).json({ error: "Failed to create diagnostic" });
  }
});

// PUT /api/esg-diagnostics/:id - Atualizar diagnóstico
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const validated = UpdateEsgDiagnosticSchema.parse(req.body);
    const diagnostic = await prisma.esgDiagnostic.update({
      where: { id },
      data: validated,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(diagnostic);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Diagnostic not found" });
    }
    console.error("Error updating diagnostic:", error);
    res.status(500).json({ error: "Failed to update diagnostic" });
  }
});

// DELETE /api/esg-diagnostics/:id - Deletar diagnóstico
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    await prisma.esgDiagnostic.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Diagnostic not found" });
    }
    console.error("Error deleting diagnostic:", error);
    res.status(500).json({ error: "Failed to delete diagnostic" });
  }
});

// GET /api/esg-diagnostics/summary/:organizationId - Resumo do diagnóstico
router.get("/summary/:organizationId", async (req, res) => {
  try {
    const organizationId = parseInt(req.params.organizationId);
    if (isNaN(organizationId)) {
      return res.status(400).json({ error: "Invalid organization ID" });
    }

    const [byPillar, byStatus, avgScore] = await Promise.all([
      prisma.esgDiagnostic.groupBy({
        by: ["pillar"],
        where: { organizationId },
        _count: true,
        _avg: { score: true },
      }),
      prisma.esgDiagnostic.groupBy({
        by: ["status"],
        where: { organizationId },
        _count: true,
      }),
      prisma.esgDiagnostic.aggregate({
        where: { organizationId, score: { not: null } },
        _avg: { score: true },
      }),
    ]);

    res.json({
      byPillar,
      byStatus,
      averageScore: avgScore._avg.score || 0,
    });
  } catch (error) {
    console.error("Error fetching diagnostic summary:", error);
    res.status(500).json({ error: "Failed to fetch diagnostic summary" });
  }
});

export default router;


