import { Router } from "express";
import { prisma } from "../db/prisma";
import { CreateEsgReportSchema, UpdateEsgReportSchema } from "../models/esg";

const router = Router();

// GET /api/esg-reports - Listar relatórios
router.get("/", async (req, res) => {
  try {
    const { organizationId, type, status, framework } = req.query;
    
    const where: any = {};
    if (organizationId) where.organizationId = parseInt(organizationId as string);
    if (type) where.type = type;
    if (status) where.status = status;
    if (framework) where.framework = framework;

    const reports = await prisma.esgReport.findMany({
      where,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
      orderBy: [
        { status: "asc" },
        { createdAt: "desc" },
      ],
    });

    res.json(reports);
  } catch (error) {
    console.error("Error fetching reports:", error);
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

// GET /api/esg-reports/:id - Obter relatório específico
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const report = await prisma.esgReport.findUnique({
      where: { id },
      include: {
        organization: true,
      },
    });

    if (!report) {
      return res.status(404).json({ error: "Report not found" });
    }

    res.json(report);
  } catch (error) {
    console.error("Error fetching report:", error);
    res.status(500).json({ error: "Failed to fetch report" });
  }
});

// POST /api/esg-reports - Criar novo relatório
router.post("/", async (req, res) => {
  try {
    const validated = CreateEsgReportSchema.parse(req.body);
    
    // Verificar se a organização existe
    const orgExists = await prisma.organization.findUnique({
      where: { id: validated.organizationId },
    });

    if (!orgExists) {
      return res.status(404).json({ error: "Organization not found" });
    }

    // Converter publishedAt de string para Date
    const data: any = { ...validated };
    if (data.publishedAt) data.publishedAt = new Date(data.publishedAt);

    const report = await prisma.esgReport.create({
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json(report);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    console.error("Error creating report:", error);
    res.status(500).json({ error: "Failed to create report" });
  }
});

// PUT /api/esg-reports/:id - Atualizar relatório
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const validated = UpdateEsgReportSchema.parse(req.body);
    
    // Converter publishedAt de string para Date
    const data: any = { ...validated };
    if (data.publishedAt) data.publishedAt = new Date(data.publishedAt);
    
    // Se status mudar para PUBLISHED, atualizar publishedAt
    if (data.status === "PUBLISHED" && !data.publishedAt) {
      data.publishedAt = new Date();
    }

    const report = await prisma.esgReport.update({
      where: { id },
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(report);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Report not found" });
    }
    console.error("Error updating report:", error);
    res.status(500).json({ error: "Failed to update report" });
  }
});

// DELETE /api/esg-reports/:id - Deletar relatório
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    await prisma.esgReport.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Report not found" });
    }
    console.error("Error deleting report:", error);
    res.status(500).json({ error: "Failed to delete report" });
  }
});

// POST /api/esg-reports/:id/publish - Publicar relatório
router.post("/:id/publish", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const report = await prisma.esgReport.findUnique({
      where: { id },
    });

    if (!report) {
      return res.status(404).json({ error: "Report not found" });
    }

    if (report.status === "PUBLISHED") {
      return res.status(400).json({ error: "Report is already published" });
    }

    const updated = await prisma.esgReport.update({
      where: { id },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Error publishing report:", error);
    res.status(500).json({ error: "Failed to publish report" });
  }
});

// GET /api/esg-reports/generate/:organizationId - Gerar relatório automaticamente
router.get("/generate/:organizationId", async (req, res) => {
  try {
    const organizationId = parseInt(req.params.organizationId);
    if (isNaN(organizationId)) {
      return res.status(400).json({ error: "Invalid organization ID" });
    }

    const { period, framework } = req.query;

    if (!period) {
      return res.status(400).json({ error: "Period is required" });
    }

    // Buscar dados da organização
    const [
      organization,
      diagnostics,
      indicators,
      actions,
      committees,
      trainings,
      regulations,
    ] = await Promise.all([
      prisma.organization.findUnique({ where: { id: organizationId } }),
      prisma.esgDiagnostic.findMany({ where: { organizationId } }),
      prisma.esgIndicator.findMany({ 
        where: { organizationId },
        include: { measurements: true },
      }),
      prisma.esgAction.findMany({ 
        where: { organizationId },
        include: { tasks: true },
      }),
      prisma.esgCommittee.findMany({ 
        where: { organizationId },
        include: { meetings: true },
      }),
      prisma.esgTraining.findMany({ where: { organizationId } }),
      prisma.regulationAlert.findMany({ where: { organizationId } }),
    ]);

    if (!organization) {
      return res.status(404).json({ error: "Organization not found" });
    }

    // Gerar conteúdo do relatório (JSON estruturado)
    const reportContent = {
      organization: {
        name: organization.name,
        sector: organization.sector,
        size: organization.size,
      },
      period: period as string,
      framework: framework || "GRI",
      summary: {
        diagnosticsCompleted: diagnostics.filter(d => d.status === "COMPLETED").length,
        indicatorsTracked: indicators.length,
        actionsInProgress: actions.filter(a => a.status === "IN_PROGRESS").length,
        actionsCompleted: actions.filter(a => a.status === "COMPLETED").length,
        committeesActive: committees.length,
        trainingsCompleted: trainings.filter(t => t.status === "COMPLETED").length,
        regulationsCompliant: regulations.filter(r => r.status === "COMPLIANT").length,
      },
      environmental: {
        indicators: indicators.filter(i => i.pillar === "ENVIRONMENTAL"),
        actions: actions.filter(a => a.pillar === "ENVIRONMENTAL"),
      },
      social: {
        indicators: indicators.filter(i => i.pillar === "SOCIAL"),
        actions: actions.filter(a => a.pillar === "SOCIAL"),
        trainings: trainings.filter(t => t.pillar === "SOCIAL"),
      },
      governance: {
        indicators: indicators.filter(i => i.pillar === "GOVERNANCE"),
        actions: actions.filter(a => a.pillar === "GOVERNANCE"),
        committees: committees,
      },
    };

    res.json({
      success: true,
      content: reportContent,
      message: "Report content generated successfully. Use POST /api/esg-reports to create the report.",
    });
  } catch (error) {
    console.error("Error generating report:", error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

export default router;


