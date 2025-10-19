import { Router } from "express";
import { prisma } from "../db/prisma";
import { CreateOrganizationSchema, UpdateOrganizationSchema } from "../models/esg";

const router = Router();

// GET /api/organizations - Listar organizações
router.get("/", async (req, res) => {
  try {
    const organizations = await prisma.organization.findMany({
      orderBy: { name: "asc" },
    });
    res.json(organizations);
  } catch (error) {
    console.error("Error fetching organizations:", error);
    res.status(500).json({ error: "Failed to fetch organizations" });
  }
});

// GET /api/organizations/:id - Obter organização específica
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const organization = await prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            diagnostics: true,
            indicators: true,
            actions: true,
            committees: true,
            trainings: true,
            regulations: true,
            reports: true,
          },
        },
      },
    });

    if (!organization) {
      return res.status(404).json({ error: "Organization not found" });
    }

    res.json(organization);
  } catch (error) {
    console.error("Error fetching organization:", error);
    res.status(500).json({ error: "Failed to fetch organization" });
  }
});

// POST /api/organizations - Criar nova organização
router.post("/", async (req, res) => {
  try {
    const validated = CreateOrganizationSchema.parse(req.body);
    const organization = await prisma.organization.create({
      data: validated,
    });
    res.status(201).json(organization);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    console.error("Error creating organization:", error);
    res.status(500).json({ error: "Failed to create organization" });
  }
});

// PUT /api/organizations/:id - Atualizar organização
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const validated = UpdateOrganizationSchema.parse(req.body);
    const organization = await prisma.organization.update({
      where: { id },
      data: validated,
    });

    res.json(organization);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Organization not found" });
    }
    console.error("Error updating organization:", error);
    res.status(500).json({ error: "Failed to update organization" });
  }
});

// DELETE /api/organizations/:id - Deletar organização
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    await prisma.organization.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Organization not found" });
    }
    console.error("Error deleting organization:", error);
    res.status(500).json({ error: "Failed to delete organization" });
  }
});

// GET /api/organizations/:id/dashboard - Dashboard ESG da organização
router.get("/:id/dashboard", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    // Buscar estatísticas agregadas
    const [
      organization,
      diagnosticsCount,
      indicatorsCount,
      actionsCount,
      committeesCount,
      trainingsCount,
      regulationsCount,
      reportsCount,
      actionsByPillar,
      indicatorsByPillar,
      pendingRegulations,
    ] = await Promise.all([
      prisma.organization.findUnique({ where: { id } }),
      prisma.esgDiagnostic.count({ where: { organizationId: id } }),
      prisma.esgIndicator.count({ where: { organizationId: id } }),
      prisma.esgAction.count({ where: { organizationId: id } }),
      prisma.esgCommittee.count({ where: { organizationId: id } }),
      prisma.esgTraining.count({ where: { organizationId: id } }),
      prisma.regulationAlert.count({ where: { organizationId: id } }),
      prisma.esgReport.count({ where: { organizationId: id } }),
      // Ações por pilar
      prisma.esgAction.groupBy({
        by: ["pillar", "status"],
        where: { organizationId: id },
        _count: true,
      }),
      // Indicadores por pilar
      prisma.esgIndicator.groupBy({
        by: ["pillar"],
        where: { organizationId: id },
        _count: true,
      }),
      // Regulações pendentes
      prisma.regulationAlert.findMany({
        where: {
          organizationId: id,
          status: { in: ["PENDING", "IN_ANALYSIS"] },
        },
        orderBy: { deadline: "asc" },
        take: 5,
      }),
    ]);

    if (!organization) {
      return res.status(404).json({ error: "Organization not found" });
    }

    res.json({
      organization,
      summary: {
        diagnostics: diagnosticsCount,
        indicators: indicatorsCount,
        actions: actionsCount,
        committees: committeesCount,
        trainings: trainingsCount,
        regulations: regulationsCount,
        reports: reportsCount,
      },
      actionsByPillar,
      indicatorsByPillar,
      pendingRegulations,
    });
  } catch (error) {
    console.error("Error fetching dashboard:", error);
    res.status(500).json({ error: "Failed to fetch dashboard" });
  }
});

export default router;


