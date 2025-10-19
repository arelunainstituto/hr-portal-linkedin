"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface DashboardData {
  organization: {
    id: number;
    name: string;
    sector: string;
    size: string;
  };
  summary: {
    diagnostics: number;
    indicators: number;
    actions: number;
    committees: number;
    trainings: number;
    regulations: number;
    reports: number;
  };
  actionsByPillar: Array<{
    pillar: string;
    status: string;
    _count: number;
  }>;
  indicatorsByPillar: Array<{
    pillar: string;
    _count: number;
  }>;
  pendingRegulations: Array<{
    id: number;
    title: string;
    deadline: string;
    impact: string;
    status: string;
  }>;
}

export default function EsgDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:4000/api/organizations/1/dashboard");
      if (!response.ok) throw new Error("Failed to fetch dashboard");
      const data = await response.json();
      setDashboard(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getPillarIcon = (pillar: string) => {
    switch (pillar) {
      case "ENVIRONMENTAL": return "🌱";
      case "SOCIAL": return "👥";
      case "GOVERNANCE": return "⚖️";
      default: return "📊";
    }
  };

  const getPillarLabel = (pillar: string) => {
    switch (pillar) {
      case "ENVIRONMENTAL": return "Ambiental";
      case "SOCIAL": return "Social";
      case "GOVERNANCE": return "Governança";
      default: return pillar;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "CRITICAL": return "text-red-600 bg-red-50";
      case "HIGH": return "text-orange-600 bg-orange-50";
      case "MEDIUM": return "text-yellow-600 bg-yellow-50";
      case "LOW": return "text-green-600 bg-green-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600">❌ {error || "Erro ao carregar dashboard"}</p>
            <button
              onClick={fetchDashboard}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Tentar Novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                🌍 Dashboard ESG
              </h1>
              <p className="text-gray-600 mt-1">{dashboard.organization.name}</p>
            </div>
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              ← Voltar ao Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        {/* Cards de Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/esg/diagnostics" className="group">
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Diagnósticos</p>
                  <p className="text-3xl font-bold text-emerald-600 mt-2">
                    {dashboard.summary.diagnostics}
                  </p>
                </div>
                <div className="text-4xl">🔍</div>
              </div>
              <p className="text-xs text-gray-500 mt-4 group-hover:text-emerald-600 transition">
                Ver detalhes →
              </p>
            </div>
          </Link>

          <Link href="/esg/indicators" className="group">
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Indicadores</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">
                    {dashboard.summary.indicators}
                  </p>
                </div>
                <div className="text-4xl">📈</div>
              </div>
              <p className="text-xs text-gray-500 mt-4 group-hover:text-blue-600 transition">
                Ver indicadores →
              </p>
            </div>
          </Link>

          <Link href="/esg/actions" className="group">
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Ações ESG</p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">
                    {dashboard.summary.actions}
                  </p>
                </div>
                <div className="text-4xl">🎯</div>
              </div>
              <p className="text-xs text-gray-500 mt-4 group-hover:text-purple-600 transition">
                Gerenciar ações →
              </p>
            </div>
          </Link>

          <Link href="/esg/trainings" className="group">
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Treinamentos</p>
                  <p className="text-3xl font-bold text-orange-600 mt-2">
                    {dashboard.summary.trainings}
                  </p>
                </div>
                <div className="text-4xl">📚</div>
              </div>
              <p className="text-xs text-gray-500 mt-4 group-hover:text-orange-600 transition">
                Ver treinamentos →
              </p>
            </div>
          </Link>
        </div>

        {/* Pilares ESG */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl shadow-md p-6 border border-green-100">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">🌱</span>
              <h3 className="text-xl font-bold text-green-800">Ambiental</h3>
            </div>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-3">
                <p className="text-sm text-gray-600">Indicadores</p>
                <p className="text-2xl font-bold text-green-600">
                  {dashboard.indicatorsByPillar.find(i => i.pillar === "ENVIRONMENTAL")?._count || 0}
                </p>
              </div>
              <div className="bg-white rounded-lg p-3">
                <p className="text-sm text-gray-600">Ações Ativas</p>
                <p className="text-2xl font-bold text-green-600">
                  {dashboard.actionsByPillar
                    .filter(a => a.pillar === "ENVIRONMENTAL" && a.status === "IN_PROGRESS")
                    .reduce((sum, a) => sum + a._count, 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-md p-6 border border-blue-100">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">👥</span>
              <h3 className="text-xl font-bold text-blue-800">Social</h3>
            </div>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-3">
                <p className="text-sm text-gray-600">Indicadores</p>
                <p className="text-2xl font-bold text-blue-600">
                  {dashboard.indicatorsByPillar.find(i => i.pillar === "SOCIAL")?._count || 0}
                </p>
              </div>
              <div className="bg-white rounded-lg p-3">
                <p className="text-sm text-gray-600">Ações Ativas</p>
                <p className="text-2xl font-bold text-blue-600">
                  {dashboard.actionsByPillar
                    .filter(a => a.pillar === "SOCIAL" && a.status === "IN_PROGRESS")
                    .reduce((sum, a) => sum + a._count, 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl shadow-md p-6 border border-purple-100">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">⚖️</span>
              <h3 className="text-xl font-bold text-purple-800">Governança</h3>
            </div>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-3">
                <p className="text-sm text-gray-600">Indicadores</p>
                <p className="text-2xl font-bold text-purple-600">
                  {dashboard.indicatorsByPillar.find(i => i.pillar === "GOVERNANCE")?._count || 0}
                </p>
              </div>
              <div className="bg-white rounded-lg p-3">
                <p className="text-sm text-gray-600">Comitês</p>
                <p className="text-2xl font-bold text-purple-600">
                  {dashboard.summary.committees}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Regulações Pendentes */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">⚖️ Regulações Pendentes</h3>
            <Link
              href="/esg/regulations"
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Ver todas →
            </Link>
          </div>

          {dashboard.pendingRegulations.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              ✅ Nenhuma regulação pendente
            </p>
          ) : (
            <div className="space-y-3">
              {dashboard.pendingRegulations.map((reg) => (
                <div
                  key={reg.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{reg.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Prazo: {new Date(reg.deadline).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    <div className="ml-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(reg.impact)}`}>
                        {reg.impact}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Links Rápidos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          <Link
            href="/esg/committees"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition border border-gray-100 group"
          >
            <div className="text-3xl mb-3">👥</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Comitês ESG</h3>
            <p className="text-sm text-gray-600">
              {dashboard.summary.committees} comitês ativos
            </p>
            <p className="text-xs text-emerald-600 mt-3 group-hover:underline">
              Gerenciar comitês →
            </p>
          </Link>

          <Link
            href="/esg/reports"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition border border-gray-100 group"
          >
            <div className="text-3xl mb-3">📑</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Relatórios</h3>
            <p className="text-sm text-gray-600">
              {dashboard.summary.reports} relatórios gerados
            </p>
            <p className="text-xs text-emerald-600 mt-3 group-hover:underline">
              Ver relatórios →
            </p>
          </Link>

          <Link
            href="/esg/regulations"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition border border-gray-100 group"
          >
            <div className="text-3xl mb-3">⚖️</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Regulações</h3>
            <p className="text-sm text-gray-600">
              {dashboard.summary.regulations} regulações monitoradas
            </p>
            <p className="text-xs text-emerald-600 mt-3 group-hover:underline">
              Acompanhar regulações →
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}


