"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Action {
  id: number;
  title: string;
  description: string | null;
  pillar: string;
  ods: string | null;
  status: string;
  priority: string;
  startDate: string | null;
  endDate: string | null;
  budget: number | null;
  impact: string | null;
  responsible: string | null;
  department: string | null;
  tasks: Array<{
    id: number;
    title: string;
    status: string;
    completed: boolean;
  }>;
}

export default function EsgActions() {
  const [actions, setActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPillar, setFilterPillar] = useState("");

  useEffect(() => {
    fetchActions();
  }, []);

  const fetchActions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ organizationId: "1" });
      const response = await fetch(`http://localhost:4000/api/esg-actions?${params}`);
      if (!response.ok) throw new Error("Failed to fetch actions");
      const data = await response.json();
      setActions(data);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED": return "bg-green-100 text-green-800 border-green-200";
      case "IN_PROGRESS": return "bg-blue-100 text-blue-800 border-blue-200";
      case "PLANNED": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "ON_HOLD": return "bg-orange-100 text-orange-800 border-orange-200";
      case "CANCELLED": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "COMPLETED": return "✅ Concluída";
      case "IN_PROGRESS": return "🔄 Em Andamento";
      case "PLANNED": return "📅 Planejada";
      case "ON_HOLD": return "⏸️ Em Espera";
      case "CANCELLED": return "❌ Cancelada";
      default: return status;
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

  const calculateTaskProgress = (tasks: Action["tasks"]) => {
    if (tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.completed).length;
    return (completed / tasks.length) * 100;
  };

  const filteredActions = actions.filter(action => {
    if (filterStatus && action.status !== filterStatus) return false;
    if (filterPillar && action.pillar !== filterPillar) return false;
    return true;
  });

  const stats = {
    total: actions.length,
    inProgress: actions.filter(a => a.status === "IN_PROGRESS").length,
    completed: actions.filter(a => a.status === "COMPLETED").length,
    totalBudget: actions.reduce((sum, a) => sum + (a.budget || 0), 0),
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                🎯 Ações e Projetos ESG
              </h1>
              <p className="text-gray-600 mt-1">
                Gerencie iniciativas de sustentabilidade e impacto social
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
            <p className="text-sm text-gray-600">Total de Ações</p>
            <p className="text-3xl font-bold text-emerald-600 mt-2">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <p className="text-sm text-gray-600">Em Andamento</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.inProgress}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <p className="text-sm text-gray-600">Concluídas</p>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats.completed}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <p className="text-sm text-gray-600">Orçamento Total</p>
            <p className="text-2xl font-bold text-purple-600 mt-2">
              R$ {(stats.totalBudget / 1000).toFixed(0)}k
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">🔍 Filtros</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="">Todos os status</option>
                <option value="PLANNED">📅 Planejada</option>
                <option value="IN_PROGRESS">🔄 Em Andamento</option>
                <option value="ON_HOLD">⏸️ Em Espera</option>
                <option value="COMPLETED">✅ Concluída</option>
                <option value="CANCELLED">❌ Cancelada</option>
              </select>
            </div>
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
          </div>
        </div>

        {/* Lista de Ações */}
        <div className="space-y-6">
          {filteredActions.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-100">
              <p className="text-gray-500">Nenhuma ação encontrada</p>
            </div>
          ) : (
            filteredActions.map((action) => (
              <div
                key={action.id}
                className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition"
              >
                <div className="p-6">
                  {/* Cabeçalho */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">
                          {action.title}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPillarColor(action.pillar)}`}>
                          {getPillarLabel(action.pillar)}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(action.status)}`}>
                          {getStatusLabel(action.status)}
                        </span>
                      </div>
                      {action.description && (
                        <p className="text-gray-600 text-sm mb-3">{action.description}</p>
                      )}
                    </div>
                    <span className={`ml-4 text-2xl font-bold ${getPriorityColor(action.priority)}`}>
                      {action.priority}
                    </span>
                  </div>

                  {/* Informações */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    {action.startDate && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-600">📅 Início:</span>
                        <span className="font-medium">
                          {new Date(action.startDate).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    )}
                    {action.endDate && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-600">🏁 Término:</span>
                        <span className="font-medium">
                          {new Date(action.endDate).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    )}
                    {action.budget && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-600">💰 Orçamento:</span>
                        <span className="font-medium">
                          R$ {(action.budget / 1000).toFixed(0)}k
                        </span>
                      </div>
                    )}
                    {action.responsible && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-600">👤 Responsável:</span>
                        <span className="font-medium">{action.responsible}</span>
                      </div>
                    )}
                  </div>

                  {/* ODS */}
                  {action.ods && (
                    <div className="mb-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm">
                        🎯 {action.ods}
                      </span>
                    </div>
                  )}

                  {/* Impacto */}
                  {action.impact && (
                    <div className="mb-4 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                      <p className="text-sm text-emerald-800">
                        <strong>Impacto:</strong> {action.impact}
                      </p>
                    </div>
                  )}

                  {/* Tarefas */}
                  {action.tasks && action.tasks.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-gray-900">
                          ✅ Tarefas ({action.tasks.filter(t => t.completed).length}/{action.tasks.length})
                        </h4>
                        <span className="text-xs text-gray-600">
                          {Math.round(calculateTaskProgress(action.tasks))}% concluído
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                        <div
                          className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-2 rounded-full transition-all"
                          style={{ width: `${calculateTaskProgress(action.tasks)}%` }}
                        ></div>
                      </div>
                      <div className="space-y-2">
                        {action.tasks.slice(0, 3).map((task) => (
                          <div
                            key={task.id}
                            className="flex items-center gap-2 text-sm"
                          >
                            <span className={task.completed ? "text-green-600" : "text-gray-400"}>
                              {task.completed ? "✅" : "⭕"}
                            </span>
                            <span className={task.completed ? "text-gray-500 line-through" : "text-gray-700"}>
                              {task.title}
                            </span>
                          </div>
                        ))}
                        {action.tasks.length > 3 && (
                          <p className="text-xs text-gray-500 ml-6">
                            +{action.tasks.length - 3} mais tarefas
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Rodapé */}
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end gap-2">
                  <button className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition">
                    📊 Ver Detalhes
                  </button>
                  <button className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition">
                    ✏️ Editar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}


