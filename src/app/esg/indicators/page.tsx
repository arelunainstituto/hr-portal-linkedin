"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Indicator {
  id: number;
  name: string;
  pillar: string;
  framework: string | null;
  code: string | null;
  unit: string | null;
  target: number | null;
  currentValue: number | null;
  frequency: string;
  priority: string;
  responsible: string | null;
  organization: {
    id: number;
    name: string;
  };
}

export default function EsgIndicators() {
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterPillar, setFilterPillar] = useState("");
  const [filterFramework, setFilterFramework] = useState("");

  useEffect(() => {
    fetchIndicators();
  }, []);

  const fetchIndicators = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ organizationId: "1" });
      const response = await fetch(`http://localhost:4000/api/esg-indicators?${params}`);
      if (!response.ok) throw new Error("Failed to fetch indicators");
      const data = await response.json();
      setIndicators(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getPillarColor = (pillar: string) => {
    switch (pillar) {
      case "ENVIRONMENTAL": return "bg-green-100 text-green-800 border-green-200";
      case "SOCIAL": return "bg-blue-100 text-blue-800 border-blue-200";
      case "GOVERNANCE": return "bg-purple-100 text-purple-800 border-purple-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getPillarLabel = (pillar: string) => {
    switch (pillar) {
      case "ENVIRONMENTAL": return "🌱 Ambiental";
      case "SOCIAL": return "👥 Social";
      case "GOVERNANCE": return "⚖️ Governança";
      default: return pillar;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "CRITICAL": return "text-red-600";
      case "HIGH": return "text-orange-600";
      case "MEDIUM": return "text-yellow-600";
      case "LOW": return "text-green-600";
      default: return "text-gray-600";
    }
  };

  const calculateProgress = (current: number | null, target: number | null) => {
    if (!current || !target) return 0;
    return Math.min((current / target) * 100, 100);
  };

  const filteredIndicators = indicators.filter(ind => {
    if (filterPillar && ind.pillar !== filterPillar) return false;
    if (filterFramework && ind.framework !== filterFramework) return false;
    return true;
  });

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                📈 Indicadores ESG
              </h1>
              <p className="text-gray-600 mt-1">
                Acompanhe e gerencie seus indicadores de sustentabilidade
              </p>
            </div>
            <Link
              href="/esg"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              ← Voltar
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <p className="text-sm text-gray-600">Total de Indicadores</p>
            <p className="text-3xl font-bold text-emerald-600 mt-2">{indicators.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <p className="text-sm text-gray-600">Alta Prioridade</p>
            <p className="text-3xl font-bold text-orange-600 mt-2">
              {indicators.filter(i => i.priority === "HIGH" || i.priority === "CRITICAL").length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <p className="text-sm text-gray-600">Com Meta Definida</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {indicators.filter(i => i.target !== null).length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <p className="text-sm text-gray-600">Frameworks</p>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {new Set(indicators.filter(i => i.framework).map(i => i.framework)).size}
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">🔍 Filtros</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pilar ESG
              </label>
              <select
                value={filterPillar}
                onChange={(e) => setFilterPillar(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="">Todos os pilares</option>
                <option value="ENVIRONMENTAL">🌱 Ambiental</option>
                <option value="SOCIAL">👥 Social</option>
                <option value="GOVERNANCE">⚖️ Governança</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Framework
              </label>
              <select
                value={filterFramework}
                onChange={(e) => setFilterFramework(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="">Todos os frameworks</option>
                <option value="GRI">GRI</option>
                <option value="SASB">SASB</option>
                <option value="ODS">ODS</option>
                <option value="CDP">CDP</option>
                <option value="TCFD">TCFD</option>
                <option value="ISO">ISO</option>
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Indicadores */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Indicadores ({filteredIndicators.length})
              </h3>
              <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
                + Novo Indicador
              </button>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredIndicators.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-gray-500">Nenhum indicador encontrado</p>
              </div>
            ) : (
              filteredIndicators.map((indicator) => (
                <div key={indicator.id} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">
                          {indicator.name}
                        </h4>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPillarColor(indicator.pillar)}`}>
                          {getPillarLabel(indicator.pillar)}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        {indicator.framework && (
                          <span className="flex items-center gap-1">
                            📋 <strong>{indicator.framework}</strong>
                            {indicator.code && ` - ${indicator.code}`}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          📊 Frequência: <strong>{indicator.frequency}</strong>
                        </span>
                        {indicator.responsible && (
                          <span className="flex items-center gap-1">
                            👤 {indicator.responsible}
                          </span>
                        )}
                      </div>

                      {/* Progresso */}
                      {indicator.target && indicator.currentValue && (
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="text-gray-600">
                              Progresso: {indicator.currentValue} / {indicator.target} {indicator.unit}
                            </span>
                            <span className={`font-semibold ${getPriorityColor(indicator.priority)}`}>
                              {indicator.priority}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-3 rounded-full transition-all"
                              style={{ width: `${calculateProgress(indicator.currentValue, indicator.target)}%` }}
                            ></div>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {Math.round(calculateProgress(indicator.currentValue, indicator.target))}% da meta
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="ml-6 flex gap-2">
                      <button className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition">
                        📊 Medições
                      </button>
                      <button className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition">
                        ✏️ Editar
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Framework Info */}
        <div className="mt-8 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-xl p-6 border border-emerald-100">
          <h3 className="text-lg font-bold text-gray-900 mb-3">
            ℹ️ Sobre os Frameworks ESG
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <strong className="text-gray-900">GRI</strong>
              <p className="text-gray-600">Global Reporting Initiative - Padrão global de relatórios</p>
            </div>
            <div>
              <strong className="text-gray-900">SASB</strong>
              <p className="text-gray-600">Sustainability Accounting Standards Board - Foco setorial</p>
            </div>
            <div>
              <strong className="text-gray-900">ODS</strong>
              <p className="text-gray-600">Objetivos de Desenvolvimento Sustentável da ONU</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


