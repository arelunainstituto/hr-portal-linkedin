import { Leave } from "../models/leave";

let nextLeaveId = 1;

export const leaves: Leave[] = [
  // seed exemplo
  // { id: 1, employeeId: 1, type: "vacation", startDate: "2024-12-20", endDate: "2024-12-27", status: "approved", reason: "Férias de fim de ano" },
];

export function addLeave(data: Omit<Leave, "id">): Leave {
  const record: Leave = { id: nextLeaveId++, ...data };
  leaves.push(record);
  return record;
}

export function getLeaveById(id: number): Leave | undefined {
  return leaves.find((l) => l.id === id);
}

export function updateLeave(
  id: number,
  patch: Partial<Omit<Leave, "id">>
): Leave | undefined {
  const idx = leaves.findIndex((l) => l.id === id);
  if (idx === -1) return undefined;
  const updated: Leave = { ...leaves[idx], ...patch };
  leaves[idx] = updated;
  return updated;
}

export function deleteLeave(id: number): boolean {
  const idx = leaves.findIndex((l) => l.id === id);
  if (idx === -1) return false;
  leaves.splice(idx, 1);
  return true;
}