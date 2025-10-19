import fs from "fs";
import path from "path";
import { Department } from "../models/department";
import { employees } from "./memory";

function loadDepartments(): Department[] {
  try {
    const p = path.join(process.cwd(), "src", "db", "data", "departments.json");
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, "utf-8");
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data as Department[];
    }
  } catch (e) {
    console.warn("Falha ao carregar departments.json, usando seeds padrão.", e);
  }
  return [
    { id: 1, name: "Recursos Humanos", managerId: 1 },
    { id: 2, name: "Engenharia", managerId: 2 },
  ];
}

export const departments: Department[] = loadDepartments();

let nextDepartmentId = (departments.reduce((m, d) => Math.max(m, d.id), 0) || 0) + 1;

export function addDepartment(data: Omit<Department, "id">): Department {
  const department: Department = { id: nextDepartmentId++, ...data };
  departments.push(department);
  return department;
}

export function getDepartmentById(id: number): Department | undefined {
  return departments.find((d) => d.id === id);
}

export function updateDepartment(
  id: number,
  patch: Partial<Omit<Department, "id">>
): Department | undefined {
  const idx = departments.findIndex((d) => d.id === id);
  if (idx === -1) return undefined;
  const updated: Department = { ...departments[idx], ...patch };
  departments[idx] = updated;
  return updated;
}

export function deleteDepartment(id: number): boolean {
  // Prevent deletion if referenced by employees
  const hasEmployees = employees.some((e) => e.deptId === id);
  if (hasEmployees) return false;
  const idx = departments.findIndex((d) => d.id === id);
  if (idx === -1) return false;
  departments.splice(idx, 1);
  return true;
}