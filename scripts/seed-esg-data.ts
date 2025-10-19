import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed de dados ESG...\n");

  // 1. Criar organização de exemplo
  console.log("📊 Criando organização...");
  const org = await prisma.organization.create({
    data: {
      name: "TRAe Tecnologia Sustentável LTDA",
      sector: "Tecnologia",
      size: "MEDIUM",
      country: "BR",
      website: "https://trae.tech",
      description: "Empresa de tecnologia focada em soluções sustentáveis e ESG",
    },
  });
  console.log(`✅ Organização criada: ${org.name} (ID: ${org.id})\n`);

  // 2. Criar diagnósticos ESG
  console.log("🔍 Criando diagnósticos ESG...");
  const diagnostics = await Promise.all([
    prisma.esgDiagnostic.create({
      data: {
        organizationId: org.id,
        pillar: "ENVIRONMENTAL",
        question: "Qual o nível de emissões de CO2 da empresa?",
        answer: "Emissões estimadas em 120 toneladas/ano. Implementamos programa de compensação.",
        score: 75,
        status: "COMPLETED",
        gaps: "Falta medição precisa de emissões indiretas (Scope 3)",
        recommendations: "Implementar sistema de monitoramento contínuo de emissões",
      },
    }),
    prisma.esgDiagnostic.create({
      data: {
        organizationId: org.id,
        pillar: "SOCIAL",
        question: "A empresa possui políticas de diversidade e inclusão?",
        answer: "Sim, temos políticas formais desde 2022. 45% da liderança é composta por mulheres.",
        score: 85,
        status: "COMPLETED",
        gaps: "Falta representatividade de pessoas com deficiência",
        recommendations: "Criar programa de inclusão PcD com metas trimestrais",
      },
    }),
    prisma.esgDiagnostic.create({
      data: {
        organizationId: org.id,
        pillar: "GOVERNANCE",
        question: "Existe comitê de ética e compliance ativo?",
        answer: "Sim, comitê estabelecido em 2021 com reuniões mensais",
        score: 90,
        status: "COMPLETED",
        gaps: "Canal de denúncias pouco divulgado",
        recommendations: "Campanha de comunicação sobre canal de ética",
      },
    }),
  ]);
  console.log(`✅ ${diagnostics.length} diagnósticos criados\n`);

  // 3. Criar indicadores ESG
  console.log("📈 Criando indicadores ESG...");
  const indicators = await Promise.all([
    prisma.esgIndicator.create({
      data: {
        organizationId: org.id,
        name: "Emissões de CO2 (tCO2e)",
        pillar: "ENVIRONMENTAL",
        framework: "GRI",
        code: "GRI 305-1",
        description: "Emissões diretas de gases de efeito estufa (Scope 1)",
        unit: "toneladas CO2e",
        target: 100,
        currentValue: 120,
        frequency: "MONTHLY",
        priority: "HIGH",
        responsible: "Diretoria de Sustentabilidade",
      },
    }),
    prisma.esgIndicator.create({
      data: {
        organizationId: org.id,
        name: "Consumo de Energia Renovável",
        pillar: "ENVIRONMENTAL",
        framework: "SASB",
        code: "SASB-IF-LB-130a.1",
        description: "Percentual de energia consumida de fontes renováveis",
        unit: "%",
        target: 80,
        currentValue: 65,
        frequency: "MONTHLY",
        priority: "MEDIUM",
        responsible: "Facilities",
      },
    }),
    prisma.esgIndicator.create({
      data: {
        organizationId: org.id,
        name: "Diversidade de Gênero na Liderança",
        pillar: "SOCIAL",
        framework: "GRI",
        code: "GRI 405-1",
        description: "Percentual de mulheres em cargos de liderança",
        unit: "%",
        target: 50,
        currentValue: 45,
        frequency: "QUARTERLY",
        priority: "HIGH",
        responsible: "RH",
      },
    }),
    prisma.esgIndicator.create({
      data: {
        organizationId: org.id,
        name: "Horas de Treinamento ESG",
        pillar: "SOCIAL",
        framework: "GRI",
        code: "GRI 404-1",
        description: "Média de horas de treinamento em ESG por funcionário",
        unit: "horas",
        target: 20,
        currentValue: 15,
        frequency: "QUARTERLY",
        priority: "MEDIUM",
        responsible: "RH",
      },
    }),
    prisma.esgIndicator.create({
      data: {
        organizationId: org.id,
        name: "Independência do Conselho",
        pillar: "GOVERNANCE",
        framework: "ODS",
        code: "ODS 16",
        description: "Percentual de membros independentes no conselho",
        unit: "%",
        target: 40,
        currentValue: 30,
        frequency: "ANNUAL",
        priority: "MEDIUM",
        responsible: "Conselho",
      },
    }),
  ]);
  console.log(`✅ ${indicators.length} indicadores criados\n`);

  // 4. Criar medições para indicadores
  console.log("📊 Criando medições...");
  await prisma.indicatorMeasurement.createMany({
    data: [
      {
        indicatorId: indicators[0].id,
        value: 125,
        period: new Date("2024-09-01"),
        notes: "Aumento devido ao crescimento da operação",
      },
      {
        indicatorId: indicators[0].id,
        value: 120,
        period: new Date("2024-10-01"),
        notes: "Implementação de medidas de redução",
      },
      {
        indicatorId: indicators[1].id,
        value: 62,
        period: new Date("2024-09-01"),
      },
      {
        indicatorId: indicators[1].id,
        value: 65,
        period: new Date("2024-10-01"),
      },
    ],
  });
  console.log("✅ Medições criadas\n");

  // 5. Criar ações ESG
  console.log("🎯 Criando ações ESG...");
  const actions = await Promise.all([
    prisma.esgAction.create({
      data: {
        organizationId: org.id,
        title: "Programa de Energia Solar",
        description: "Instalação de painéis solares no escritório principal",
        pillar: "ENVIRONMENTAL",
        ods: "ODS 7, 13",
        status: "IN_PROGRESS",
        priority: "HIGH",
        startDate: new Date("2024-08-01"),
        endDate: new Date("2025-03-31"),
        budget: 350000,
        impact: "Redução de 40% nas emissões de Scope 2",
        responsible: "Diretoria de Operações",
        department: "Facilities",
      },
    }),
    prisma.esgAction.create({
      data: {
        organizationId: org.id,
        title: "Programa de Diversidade & Inclusão",
        description: "Implementação de programa estruturado de D&I com metas e indicadores",
        pillar: "SOCIAL",
        ods: "ODS 5, 10",
        status: "IN_PROGRESS",
        priority: "HIGH",
        startDate: new Date("2024-06-01"),
        endDate: new Date("2025-12-31"),
        budget: 150000,
        impact: "Aumentar diversidade em 20% até 2025",
        responsible: "CHRO",
        department: "RH",
      },
    }),
    prisma.esgAction.create({
      data: {
        organizationId: org.id,
        title: "Código de Conduta Empresarial",
        description: "Revisão e atualização do código de conduta com treinamentos obrigatórios",
        pillar: "GOVERNANCE",
        ods: "ODS 16",
        status: "PLANNED",
        priority: "MEDIUM",
        startDate: new Date("2025-01-01"),
        endDate: new Date("2025-06-30"),
        budget: 50000,
        impact: "100% dos colaboradores treinados",
        responsible: "Compliance Officer",
        department: "Jurídico",
      },
    }),
    prisma.esgAction.create({
      data: {
        organizationId: org.id,
        title: "Gestão de Resíduos Zero",
        description: "Programa para eliminar envio de resíduos para aterros",
        pillar: "ENVIRONMENTAL",
        ods: "ODS 12",
        status: "COMPLETED",
        priority: "MEDIUM",
        startDate: new Date("2023-01-01"),
        endDate: new Date("2024-06-30"),
        budget: 80000,
        impact: "95% de reciclagem alcançado",
        responsible: "Gerente de Sustentabilidade",
        department: "Facilities",
      },
    }),
  ]);
  console.log(`✅ ${actions.length} ações criadas\n`);

  // 6. Criar tarefas para ações
  console.log("✅ Criando tarefas...");
  await prisma.actionTask.createMany({
    data: [
      {
        actionId: actions[0].id,
        title: "Levantamento de fornecedores",
        status: "COMPLETED",
        completed: true,
      },
      {
        actionId: actions[0].id,
        title: "Aprovação do orçamento",
        status: "COMPLETED",
        completed: true,
      },
      {
        actionId: actions[0].id,
        title: "Instalação dos painéis",
        status: "IN_PROGRESS",
        dueDate: new Date("2025-01-31"),
        completed: false,
      },
      {
        actionId: actions[1].id,
        title: "Definir metas de diversidade",
        status: "COMPLETED",
        completed: true,
      },
      {
        actionId: actions[1].id,
        title: "Criar programa de mentoria",
        status: "IN_PROGRESS",
        dueDate: new Date("2024-12-31"),
        completed: false,
      },
    ],
  });
  console.log("✅ Tarefas criadas\n");

  // 7. Criar comitês ESG
  console.log("👥 Criando comitês...");
  const committees = await Promise.all([
    prisma.esgCommittee.create({
      data: {
        organizationId: org.id,
        name: "Comitê de Sustentabilidade",
        description: "Comitê responsável pela estratégia ambiental da empresa",
        departments: JSON.stringify(["Facilities", "Operações", "Marketing", "Sustentabilidade"]),
        leader: "Ana Silva",
        members: JSON.stringify([
          "Ana Silva (Diretora de Sustentabilidade)",
          "Carlos Santos (Facilities)",
          "Maria Oliveira (Operações)",
          "João Costa (Marketing)",
        ]),
        meetingFreq: "MONTHLY",
        nextMeeting: new Date("2024-11-15"),
      },
    }),
    prisma.esgCommittee.create({
      data: {
        organizationId: org.id,
        name: "Comitê de Diversidade",
        description: "Comitê responsável por iniciativas de diversidade, equidade e inclusão",
        departments: JSON.stringify(["RH", "Marketing", "Operações", "TI"]),
        leader: "Beatriz Almeida",
        members: JSON.stringify([
          "Beatriz Almeida (CHRO)",
          "Pedro Lima (RH)",
          "Juliana Souza (Marketing)",
          "Rafael Mendes (TI)",
        ]),
        meetingFreq: "MONTHLY",
        nextMeeting: new Date("2024-11-20"),
      },
    }),
  ]);
  console.log(`✅ ${committees.length} comitês criados\n`);

  // 8. Criar reuniões
  console.log("📅 Criando reuniões...");
  await prisma.committeeMeeting.createMany({
    data: [
      {
        committeeId: committees[0].id,
        date: new Date("2024-10-15"),
        agenda: "1. Revisão de metas Q3\n2. Projeto energia solar\n3. AOB",
        minutes: "Aprovado avanço do projeto solar. Metas Q3 atingidas em 87%.",
        decisions: "Acelerar instalação de painéis para janeiro/2025",
        nextSteps: "1. Contratar instaladora\n2. Comunicar progresso aos stakeholders",
      },
      {
        committeeId: committees[1].id,
        date: new Date("2024-10-20"),
        agenda: "1. Métricas de diversidade\n2. Programa de mentoria\n3. Próximos eventos",
        minutes: "Diversidade de gênero aumentou 3pp no trimestre",
        decisions: "Lançar programa de mentoria em novembro",
        nextSteps: "Divulgar inscrições para mentoria",
      },
    ],
  });
  console.log("✅ Reuniões criadas\n");

  // 9. Criar treinamentos
  console.log("📚 Criando treinamentos...");
  const trainings = await Promise.all([
    prisma.esgTraining.create({
      data: {
        organizationId: org.id,
        title: "Introdução ao ESG",
        description: "Treinamento básico sobre conceitos ESG e sua importância estratégica",
        pillar: "INTEGRATED",
        type: "ONLINE",
        startDate: new Date("2024-11-01"),
        duration: 4,
        instructor: "Consultoria ESG Brasil",
        capacity: 100,
        enrolled: 73,
        status: "SCHEDULED",
        materials: "https://plataforma.esg/treinamento-intro",
      },
    }),
    prisma.esgTraining.create({
      data: {
        organizationId: org.id,
        title: "Gestão de Emissões e Carbono",
        description: "Workshop sobre inventário de emissões e estratégias de redução",
        pillar: "ENVIRONMENTAL",
        type: "WORKSHOP",
        startDate: new Date("2024-12-05"),
        duration: 8,
        instructor: "GHG Protocol Consulting",
        capacity: 30,
        enrolled: 18,
        status: "SCHEDULED",
        materials: "https://plataforma.esg/workshop-carbono",
      },
    }),
    prisma.esgTraining.create({
      data: {
        organizationId: org.id,
        title: "Viés Inconsciente",
        description: "Treinamento sobre identificação e mitigação de vieses no ambiente de trabalho",
        pillar: "SOCIAL",
        type: "WORKSHOP",
        startDate: new Date("2024-09-15"),
        duration: 4,
        instructor: "Instituto de Diversidade",
        capacity: 50,
        enrolled: 47,
        status: "COMPLETED",
        materials: null,
      },
    }),
  ]);
  console.log(`✅ ${trainings.length} treinamentos criados\n`);

  // 10. Criar regulações
  console.log("⚖️ Criando regulações...");
  const regulations = await Promise.all([
    prisma.regulationAlert.create({
      data: {
        organizationId: org.id,
        title: "Diretiva CSRD - Corporate Sustainability Reporting Directive",
        description: "Nova diretiva europeia que exige relatórios de sustentabilidade padronizados",
        type: "REGULATION",
        region: "EU",
        effectiveDate: new Date("2024-01-01"),
        deadline: new Date("2025-12-31"),
        impact: "HIGH",
        status: "IN_PROGRESS",
        sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022L2464",
      },
    }),
    prisma.regulationAlert.create({
      data: {
        organizationId: org.id,
        title: "Lei 14.611/2023 - Igualdade Salarial",
        description: "Lei que estabelece igualdade salarial entre homens e mulheres",
        type: "LAW",
        region: "BR",
        effectiveDate: new Date("2023-07-03"),
        deadline: new Date("2024-07-03"),
        impact: "HIGH",
        status: "COMPLIANT",
        sourceUrl: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/L14611.htm",
      },
    }),
    prisma.regulationAlert.create({
      data: {
        organizationId: org.id,
        title: "ISO 14001:2015 - Gestão Ambiental",
        description: "Certificação de sistema de gestão ambiental",
        type: "CERTIFICATION",
        region: "Global",
        effectiveDate: new Date("2025-01-01"),
        deadline: new Date("2025-12-31"),
        impact: "MEDIUM",
        status: "PENDING",
        sourceUrl: "https://www.iso.org/iso-14001-environmental-management.html",
      },
    }),
  ]);
  console.log(`✅ ${regulations.length} regulações criadas\n`);

  // 11. Criar relatórios
  console.log("📑 Criando relatórios...");
  const reports = await Promise.all([
    prisma.esgReport.create({
      data: {
        organizationId: org.id,
        title: "Relatório de Sustentabilidade 2023",
        type: "SUSTAINABILITY",
        framework: "GRI",
        period: "2023",
        status: "PUBLISHED",
        content: JSON.stringify({
          executive_summary: "Ano de avanços significativos em ESG...",
          highlights: [
            "Redução de 15% nas emissões de CO2",
            "45% de mulheres na liderança",
            "100% de compliance com regulações locais",
          ],
        }),
        fileUrl: "https://trae.tech/relatorios/sustentabilidade-2023.pdf",
        publishedAt: new Date("2024-03-15"),
      },
    }),
    prisma.esgReport.create({
      data: {
        organizationId: org.id,
        title: "Relatório ESG Q3 2024",
        type: "QUARTERLY",
        framework: "SASB",
        period: "2024 Q3",
        status: "REVIEW",
        content: JSON.stringify({
          indicators: "Performance dos indicadores ESG no trimestre...",
        }),
      },
    }),
  ]);
  console.log(`✅ ${reports.length} relatórios criados\n`);

  console.log("═══════════════════════════════════════");
  console.log("✨ Seed de dados ESG concluído com sucesso!");
  console.log("═══════════════════════════════════════\n");
  console.log(`📊 Organização: ${org.name}`);
  console.log(`🔍 Diagnósticos: ${diagnostics.length}`);
  console.log(`📈 Indicadores: ${indicators.length}`);
  console.log(`🎯 Ações: ${actions.length}`);
  console.log(`👥 Comitês: ${committees.length}`);
  console.log(`📚 Treinamentos: ${trainings.length}`);
  console.log(`⚖️ Regulações: ${regulations.length}`);
  console.log(`📑 Relatórios: ${reports.length}`);
  console.log("\n🚀 Pronto para usar a plataforma ESG!");
}

main()
  .catch((e) => {
    console.error("❌ Erro ao executar seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


