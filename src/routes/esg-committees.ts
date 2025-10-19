import { Router } from "express";
import { prisma } from "../db/prisma";
import { CreateEsgCommitteeSchema, UpdateEsgCommitteeSchema } from "../models/esg";

const router = Router();

// GET /api/esg-committees - Listar comitês
router.get("/", async (req, res) => {
  try {
    const { organizationId } = req.query;
    
    const where: any = {};
    if (organizationId) where.organizationId = parseInt(organizationId as string);

    const committees = await prisma.esgCommittee.findMany({
      where,
      include: {
        organization: {
          select: { id: true, name: true },
        },
        meetings: {
          orderBy: { date: "desc" },
          take: 3,
        },
      },
      orderBy: { name: "asc" },
    });

    res.json(committees);
  } catch (error) {
    console.error("Error fetching committees:", error);
    res.status(500).json({ error: "Failed to fetch committees" });
  }
});

// GET /api/esg-committees/:id - Obter comitê específico
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const committee = await prisma.esgCommittee.findUnique({
      where: { id },
      include: {
        organization: true,
        meetings: {
          orderBy: { date: "desc" },
        },
      },
    });

    if (!committee) {
      return res.status(404).json({ error: "Committee not found" });
    }

    res.json(committee);
  } catch (error) {
    console.error("Error fetching committee:", error);
    res.status(500).json({ error: "Failed to fetch committee" });
  }
});

// POST /api/esg-committees - Criar novo comitê
router.post("/", async (req, res) => {
  try {
    const validated = CreateEsgCommitteeSchema.parse(req.body);
    
    // Verificar se a organização existe
    const orgExists = await prisma.organization.findUnique({
      where: { id: validated.organizationId },
    });

    if (!orgExists) {
      return res.status(404).json({ error: "Organization not found" });
    }

    // Converter nextMeeting de string para Date
    const data: any = { ...validated };
    if (data.nextMeeting) data.nextMeeting = new Date(data.nextMeeting);

    const committee = await prisma.esgCommittee.create({
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json(committee);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    console.error("Error creating committee:", error);
    res.status(500).json({ error: "Failed to create committee" });
  }
});

// PUT /api/esg-committees/:id - Atualizar comitê
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const validated = UpdateEsgCommitteeSchema.parse(req.body);
    
    // Converter nextMeeting de string para Date
    const data: any = { ...validated };
    if (data.nextMeeting) data.nextMeeting = new Date(data.nextMeeting);

    const committee = await prisma.esgCommittee.update({
      where: { id },
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(committee);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Committee not found" });
    }
    console.error("Error updating committee:", error);
    res.status(500).json({ error: "Failed to update committee" });
  }
});

// DELETE /api/esg-committees/:id - Deletar comitê
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    await prisma.esgCommittee.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Committee not found" });
    }
    console.error("Error deleting committee:", error);
    res.status(500).json({ error: "Failed to delete committee" });
  }
});

// POST /api/esg-committees/:id/meetings - Adicionar reunião
router.post("/:id/meetings", async (req, res) => {
  try {
    const committeeId = parseInt(req.params.id);
    if (isNaN(committeeId)) {
      return res.status(400).json({ error: "Invalid committee ID" });
    }

    const { date, agenda, minutes, decisions, nextSteps } = req.body;

    if (!date) {
      return res.status(400).json({ error: "Date is required" });
    }

    // Verificar se o comitê existe
    const committee = await prisma.esgCommittee.findUnique({
      where: { id: committeeId },
    });

    if (!committee) {
      return res.status(404).json({ error: "Committee not found" });
    }

    // Criar reunião
    const meeting = await prisma.committeeMeeting.create({
      data: {
        committeeId,
        date: new Date(date),
        agenda: agenda || null,
        minutes: minutes || null,
        decisions: decisions || null,
        nextSteps: nextSteps || null,
      },
    });

    res.status(201).json(meeting);
  } catch (error) {
    console.error("Error creating meeting:", error);
    res.status(500).json({ error: "Failed to create meeting" });
  }
});

export default router;


