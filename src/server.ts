import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import employeesRouter from "./routes/employees";
import departmentsRouter from "./routes/departments";
import positionsRouter from "./routes/positions";
import attendanceRouter from "./routes/attendance";
import leavesRouter from "./routes/leaves";
// ESG routes
import organizationsRouter from "./routes/organizations";
import esgDiagnosticsRouter from "./routes/esg-diagnostics";
import esgIndicatorsRouter from "./routes/esg-indicators";
import esgActionsRouter from "./routes/esg-actions";
import esgCommitteesRouter from "./routes/esg-committees";
import esgTrainingsRouter from "./routes/esg-trainings";
import esgRegulationsRouter from "./routes/esg-regulations";
import esgReportsRouter from "./routes/esg-reports";
import swaggerUi from "swagger-ui-express";
import openapiSpec from "./openapi.json";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT || 4000);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "hr-portal-api", version: "0.1.0" });
});

// Swagger UI
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec));
app.use("/api/documentacao", swaggerUi.serve, swaggerUi.setup(openapiSpec)); // alias PT-BR

// Rotas principais da API
app.use("/api/employees", employeesRouter);
app.use("/api/funcionarios", employeesRouter); // alias em PT-BR

app.use("/api/departments", departmentsRouter);
app.use("/api/departamentos", departmentsRouter); // alias em PT-BR

app.use("/api/positions", positionsRouter);
app.use("/api/posicoes", positionsRouter); // alias em PT-BR

app.use("/api/attendance", attendanceRouter);
app.use("/api/presencas", attendanceRouter); // alias em PT-BR

app.use("/api/leaves", leavesRouter);
app.use("/api/ausencias", leavesRouter); // alias PT-BR
app.use("/api/ferias", leavesRouter); // alias PT-BR adicional

// ============================================
// Rotas ESG (Environmental, Social, Governance)
// ============================================

app.use("/api/organizations", organizationsRouter);
app.use("/api/organizacoes", organizationsRouter); // alias PT-BR

app.use("/api/esg-diagnostics", esgDiagnosticsRouter);
app.use("/api/diagnosticos-esg", esgDiagnosticsRouter); // alias PT-BR

app.use("/api/esg-indicators", esgIndicatorsRouter);
app.use("/api/indicadores-esg", esgIndicatorsRouter); // alias PT-BR

app.use("/api/esg-actions", esgActionsRouter);
app.use("/api/acoes-esg", esgActionsRouter); // alias PT-BR

app.use("/api/esg-committees", esgCommitteesRouter);
app.use("/api/comites-esg", esgCommitteesRouter); // alias PT-BR

app.use("/api/esg-trainings", esgTrainingsRouter);
app.use("/api/treinamentos-esg", esgTrainingsRouter); // alias PT-BR

app.use("/api/esg-regulations", esgRegulationsRouter);
app.use("/api/regulacoes-esg", esgRegulationsRouter); // alias PT-BR

app.use("/api/esg-reports", esgReportsRouter);
app.use("/api/relatorios-esg", esgReportsRouter); // alias PT-BR

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not Found", path: req.path });
});

app.listen(PORT, () => {
  console.log(`API em execução: http://localhost:${PORT}`);
});