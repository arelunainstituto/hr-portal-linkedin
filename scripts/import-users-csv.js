#!/usr/bin/env node
/*
  Importa um arquivo CSV de usuários e gera:
  - src/db/data/departments.json
  - src/db/data/positions.json
  - src/db/data/employees.json
  - colaboradores.md (lista em Markdown)

  Uso:
    node scripts/import-users-csv.js "caminho/para/arquivo.csv"
*/
const fs = require("fs");
const path = require("path");

function log(msg) {
  console.log(`[import] ${msg}`);
}

function ensureDir(p) {
  if (!fs.existsSync(p)) {
    fs.mkdirSync(p, { recursive: true });
  }
}

function normalizeString(s) {
  if (s == null) return "";
  return String(s).trim().replace(/\s+/g, " ");
}

function parseCSV(content) {
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const header = lines[0].split(",").map((h) => h.trim());
  const rows = lines.slice(1).map((line) => line.split(","));
  return { header, rows };
}

function indexOfHeader(header, name) {
  const idx = header.indexOf(name);
  if (idx === -1) throw new Error(`Cabeçalho não encontrado: ${name}`);
  return idx;
}

function main() {
  const csvArg = process.argv[2] || path.join(process.cwd(), "users_17_10_2025 11_48_42.csv");
  if (!fs.existsSync(csvArg)) {
    console.error(`Arquivo CSV não encontrado: ${csvArg}`);
    process.exit(1);
  }
  log(`Lendo CSV: ${csvArg}`);
  const content = fs.readFileSync(csvArg, "utf-8");
  const { header, rows } = parseCSV(content);

  const idxDisplayName = indexOfHeader(header, "Display name");
  const idxEmail = indexOfHeader(header, "User principal name");
  const idxWhenCreated = indexOfHeader(header, "When created");
  const idxTitle = indexOfHeader(header, "Title");
  const idxDepartment = indexOfHeader(header, "Department");
  const idxCity = indexOfHeader(header, "City");
  const idxCountry = indexOfHeader(header, "CountryOrRegion");
  const idxFirstName = indexOfHeader(header, "First name");
  const idxLastName = indexOfHeader(header, "Last name");

  const deptSet = new Set();
  const posSet = new Set();

  const peopleRaw = rows.map((cols) => {
    const displayName = normalizeString(cols[idxDisplayName]);
    const firstName = normalizeString(cols[idxFirstName]);
    const lastName = normalizeString(cols[idxLastName]);
    const name = displayName || `${firstName}${firstName && lastName ? " " : ""}${lastName}`;
    const email = normalizeString(cols[idxEmail]);
    const whenCreated = normalizeString(cols[idxWhenCreated]);
    const title = normalizeString(cols[idxTitle]);
    const department = normalizeString(cols[idxDepartment]);
    const city = normalizeString(cols[idxCity]);
    const country = normalizeString(cols[idxCountry]);

    if (department) deptSet.add(department);
    if (title) posSet.add(title);

    const hireDate = whenCreated ? whenCreated.split(" ")[0] : new Date().toISOString().slice(0, 10);

    return { name, email, title, department, city, country, hireDate };
  });

  // Construir listas únicas com IDs
  const departments = Array.from(deptSet)
    .sort((a, b) => a.localeCompare(b))
    .map((name, i) => ({ id: i + 1, name, managerId: null }));
  const positions = Array.from(posSet)
    .sort((a, b) => a.localeCompare(b))
    .map((title, i) => ({ id: i + 1, title, description: null }));

  const deptIdByName = new Map(departments.map((d) => [d.name, d.id]));
  const posIdByTitle = new Map(positions.map((p) => [p.title, p.id]));

  const employees = peopleRaw.map((p, i) => {
    const deptId = p.department ? deptIdByName.get(p.department) || null : null;
    const positionId = p.title ? posIdByTitle.get(p.title) || null : null;
    return {
      id: i + 1,
      name: p.name,
      email: p.email,
      hireDate: p.hireDate,
      deptId,
      positionId,
      salary: undefined,
    };
  });

  const outDir = path.join(process.cwd(), "src", "db", "data");
  ensureDir(outDir);

  fs.writeFileSync(path.join(outDir, "departments.json"), JSON.stringify(departments, null, 2));
  fs.writeFileSync(path.join(outDir, "positions.json"), JSON.stringify(positions, null, 2));
  fs.writeFileSync(path.join(outDir, "employees.json"), JSON.stringify(employees, null, 2));

  log(`Gravados ${departments.length} departamentos, ${positions.length} posições e ${employees.length} colaboradores em ${outDir}`);

  // Markdown
  const mdLines = [];
  mdLines.push(`# Lista de Colaboradores`);
  mdLines.push("");
  mdLines.push(`Gerado a partir de: ${path.basename(csvArg)}`);
  mdLines.push("");
  mdLines.push(`Total: ${employees.length}`);
  mdLines.push("");
  mdLines.push(`| Nome | Email | Cargo | Departamento | Cidade | País | Criado em |`);
  mdLines.push(`| --- | --- | --- | --- | --- | --- | --- |`);
  for (const p of peopleRaw) {
    const dept = p.department || "-";
    const pos = p.title || "-";
    mdLines.push(`| ${p.name} | ${p.email} | ${pos} | ${dept} | ${p.city || "-"} | ${p.country || "-"} | ${p.hireDate} |`);
  }
  const mdOut = path.join(process.cwd(), "colaboradores.md");
  fs.writeFileSync(mdOut, mdLines.join("\n"));
  log(`Arquivo Markdown gerado: ${mdOut}`);
}

main();