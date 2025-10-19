import fs from "fs";
import path from "path";
import { Position } from "../models/position";
import { employees } from "./memory";

function loadPositions(): Position[] {
  try {
    const p = path.join(process.cwd(), "src", "db", "data", "positions.json");
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, "utf-8");
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data as Position[];
    }
  } catch (e) {
    console.warn("Falha ao carregar positions.json, usando seeds padrão.", e);
  }
  return [
    { id: 1, title: "Analista de RH", description: "Analista generalista" },
    { id: 3, title: "Desenvolvedor", description: "Software Engineer" },
  ];
}

export const positions: Position[] = loadPositions();

let nextPositionId = (positions.reduce((m, p) => Math.max(m, p.id), 0) || 0) + 1;

export function addPosition(data: Omit<Position, "id">): Position {
  const position: Position = { id: nextPositionId++, ...data };
  positions.push(position);
  return position;
}

export function getPositionById(id: number): Position | undefined {
  return positions.find((p) => p.id === id);
}

export function updatePosition(
  id: number,
  patch: Partial<Omit<Position, "id">>
): Position | undefined {
  const idx = positions.findIndex((p) => p.id === id);
  if (idx === -1) return undefined;
  const updated: Position = { ...positions[idx], ...patch };
  positions[idx] = updated;
  return updated;
}

export function deletePosition(id: number): boolean {
  // Prevent deletion if referenced by employees
  const hasEmployees = employees.some((e) => e.positionId === id);
  if (hasEmployees) return false;
  const idx = positions.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  positions.splice(idx, 1);
  return true;
}