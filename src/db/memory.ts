import fs from "fs";
import path from "path";
import { Employee } from "../models/employee";

function loadEmployees(): Employee[] {
  try {
    const p = path.join(process.cwd(), "src", "db", "data", "employees.json");
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, "utf-8");
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data as Employee[];
    }
  } catch (e) {
    console.warn("Falha ao carregar employees.json, usando seeds padrão.", e);
  }
  // Seeds padrão
  return [
    {
      id: 1,
      name: "Ana Souza",
      email: "ana.souza@example.com",
      hireDate: "2023-01-10",
      deptId: 1,
      positionId: 1,
      salary: 6500,
    },
    {
      id: 2,
      name: "Carlos Lima",
      email: "carlos.lima@example.com",
      hireDate: "2022-09-01",
      deptId: 2,
      positionId: 3,
      salary: 9000,
    },
  ];
}

export const employees: Employee[] = loadEmployees();

let nextEmployeeId = (employees.reduce((m, e) => Math.max(m, e.id), 0) || 0) + 1;

export function addEmployee(data: Omit<Employee, "id">): Employee {
  const employee: Employee = { id: nextEmployeeId++, ...data };
  employees.push(employee);
  return employee;
}

export function getEmployeeById(id: number): Employee | undefined {
  return employees.find((e) => e.id === id);
}

export function updateEmployee(
  id: number,
  patch: Partial<Omit<Employee, "id">>
): Employee | undefined {
  const idx = employees.findIndex((e) => e.id === id);
  if (idx === -1) return undefined;
  const updated: Employee = { ...employees[idx], ...patch };
  employees[idx] = updated;
  return updated;
}

export function deleteEmployee(id: number): boolean {
  const idx = employees.findIndex((e) => e.id === id);
  if (idx === -1) return false;
  employees.splice(idx, 1);
  return true;
}