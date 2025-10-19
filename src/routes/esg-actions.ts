import { Router } from "express";
import { prisma } from "../db/prisma";
import { CreateEsgActionSchema, UpdateEsgActionSchema } from "../models/esg";

const router = Router();

// GET /api/esg-actions - Listar ações
router.get("/", async (req, res) => {
  try {
    const { organizationId, pillar, status, priority } = req.query;
    
    const where: any = {};
    if (organizationId) where.organizationId = parseInt(organizationId as string);
    if (pillar) where.pillar = pillar;
    if (status) where.status = status;
    if (priority) where.priority = priority;

    const actions = await prisma.esgAction.findMany({
      where,
      include: {
        organization: {
          select: { id: true, name: true },
        },
        tasks: true,
      },
      orderBy: [
        { priority: "desc" },
        { startDate: "asc" },
      ],
    });

    res.json(actions);
  } catch (error) {
    console.error("Error fetching actions:", error);
    res.status(500).json({ error: "Failed to fetch actions" });
  }
});

// GET /api/esg-actions/:id - Obter ação específica
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const action = await prisma.esgAction.findUnique({
      where: { id },
      include: {
        organization: true,
        tasks: {
          orderBy: { dueDate: "asc" },
        },
      },
    });

    if (!action) {
      return res.status(404).json({ error: "Action not found" });
    }

    res.json(action);
  } catch (error) {
    console.error("Error fetching action:", error);
    res.status(500).json({ error: "Failed to fetch action" });
  }
});

// POST /api/esg-actions - Criar nova ação
router.post("/", async (req, res) => {
  try {
    const validated = CreateEsgActionSchema.parse(req.body);
    
    // Verificar se a organização existe
    const orgExists = await prisma.organization.findUnique({
      where: { id: validated.organizationId },
    });

    if (!orgExists) {
      return res.status(404).json({ error: "Organization not found" });
    }

    // Converter datas de string para Date
    const data: any = { ...validated };
    if (data.startDate) data.startDate = new Date(data.startDate);
    if (data.endDate) data.endDate = new Date(data.endDate);

    const action = await prisma.esgAction.create({
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json(action);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    console.error("Error creating action:", error);
    res.status(500).json({ error: "Failed to create action" });
  }
});

// PUT /api/esg-actions/:id - Atualizar ação
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const validated = UpdateEsgActionSchema.parse(req.body);
    
    // Converter datas de string para Date
    const data: any = { ...validated };
    if (data.startDate) data.startDate = new Date(data.startDate);
    if (data.endDate) data.endDate = new Date(data.endDate);

    const action = await prisma.esgAction.update({
      where: { id },
      data,
      include: {
        organization: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(action);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Action not found" });
    }
    console.error("Error updating action:", error);
    res.status(500).json({ error: "Failed to update action" });
  }
});

// DELETE /api/esg-actions/:id - Deletar ação
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    await prisma.esgAction.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Action not found" });
    }
    console.error("Error deleting action:", error);
    res.status(500).json({ error: "Failed to delete action" });
  }
});

// POST /api/esg-actions/:id/tasks - Adicionar tarefa à ação
router.post("/:id/tasks", async (req, res) => {
  try {
    const actionId = parseInt(req.params.id);
    if (isNaN(actionId)) {
      return res.status(400).json({ error: "Invalid action ID" });
    }

    const { title, description, dueDate, status } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    // Verificar se a ação existe
    const action = await prisma.esgAction.findUnique({
      where: { id: actionId },
    });

    if (!action) {
      return res.status(404).json({ error: "Action not found" });
    }

    // Criar tarefa
    const task = await prisma.actionTask.create({
      data: {
        actionId,
        title,
        description: description || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        status: status || "TODO",
      },
    });

    res.status(201).json(task);
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ error: "Failed to create task" });
  }
});

// PUT /api/esg-actions/:actionId/tasks/:taskId - Atualizar tarefa
router.put("/:actionId/tasks/:taskId", async (req, res) => {
  try {
    const taskId = parseInt(req.params.taskId);
    if (isNaN(taskId)) {
      return res.status(400).json({ error: "Invalid task ID" });
    }

    const { title, description, dueDate, status, completed } = req.body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;
    if (status !== undefined) data.status = status;
    if (completed !== undefined) data.completed = completed;

    const task = await prisma.actionTask.update({
      where: { id: taskId },
      data,
    });

    res.json(task);
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Task not found" });
    }
    console.error("Error updating task:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// DELETE /api/esg-actions/:actionId/tasks/:taskId - Deletar tarefa
router.delete("/:actionId/tasks/:taskId", async (req, res) => {
  try {
    const taskId = parseInt(req.params.taskId);
    if (isNaN(taskId)) {
      return res.status(400).json({ error: "Invalid task ID" });
    }

    await prisma.actionTask.delete({
      where: { id: taskId },
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Task not found" });
    }
    console.error("Error deleting task:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

export default router;


