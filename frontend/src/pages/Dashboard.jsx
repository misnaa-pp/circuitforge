
import { useEffect, useState } from "react";
import {
  Package,
  ArrowLeftRight,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import api from "../services/api";

function Dashboard() {
  const [materials, setMaterials] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [materialsResponse] = await Promise.all([
        api.get("/api/rawmaterials"),
      ]);

      setMaterials(materialsResponse.data);

      // Movement history is currently available per material.
      const historyResponses = await Promise.all(
        materialsResponse.data.map((material) =>
          api.get(`/api/stockmovements/material/${material.id}`)
        )
      );

      setMovements(historyResponses.flatMap((response) => response.data));
    } catch (err) {
      setError("Unable to load dashboard information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalMaterials = materials.length;

  const lowStockItems = materials.filter(
    (material) => material.isLowStock
  ).length;

  const activeMaterials = materials.filter(
    (material) => material.isActive
  ).length;

  const totalMovements = movements.length;

  const stats = [
    {
      title: "Total Materials",
      value: totalMaterials,
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Stock Movements",
      value: totalMovements,
      icon: ArrowLeftRight,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Low Stock Items",
      value: lowStockItems,
      icon: AlertTriangle,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Active Materials",
      value: activeMaterials,
      icon: CheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your manufacturing inventory.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <div className={`rounded-lg p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold text-slate-800">
                {loading ? "..." : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">
          Inventory Overview
        </h2>

        {loading ? (
          <p className="text-sm text-slate-500">Loading inventory...</p>
        ) : materials.length === 0 ? (
          <p className="text-sm text-slate-500">
            No raw materials have been added yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Material</th>
                  <th className="px-4 py-3">Current Stock</th>
                  <th className="px-4 py-3">Reorder Level</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {materials.slice(0, 5).map((material) => (
                  <tr key={material.id}>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {material.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {material.currentStock} {material.unit}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {material.reorderLevel} {material.unit}
                    </td>
                    <td className="px-4 py-3">
                      {material.isLowStock ? (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                          Low Stock
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                          Healthy
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
