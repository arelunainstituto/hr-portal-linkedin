import { Attendance } from "../models/attendance";

let nextAttendanceId = 1;

export const attendances: Attendance[] = [
  // seed vazio para começar
];

export function addAttendance(data: Omit<Attendance, "id">): Attendance {
  const record: Attendance = { id: nextAttendanceId++, ...data };
  attendances.push(record);
  return record;
}

export function getAttendanceById(id: number): Attendance | undefined {
  return attendances.find((a) => a.id === id);
}

export function updateAttendance(
  id: number,
  patch: Partial<Omit<Attendance, "id">>
): Attendance | undefined {
  const idx = attendances.findIndex((a) => a.id === id);
  if (idx === -1) return undefined;
  const updated: Attendance = { ...attendances[idx], ...patch };
  attendances[idx] = updated;
  return updated;
}

export function deleteAttendance(id: number): boolean {
  const idx = attendances.findIndex((a) => a.id === id);
  if (idx === -1) return false;
  attendances.splice(idx, 1);
  return true;
}

export function findByEmployeeAndDate(
  employeeId: number,
  date: string
): Attendance | undefined {
  return attendances.find((a) => a.employeeId === employeeId && a.date === date);
}