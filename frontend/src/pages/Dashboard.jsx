
import { useEffect, useState } from "react";
import {
  Package,
  ArrowLeftRight,
  AlertTriangle,
  RefreshCw,
  Factory,
  Layers,
  ClipboardList,
} from "lucide-react";
import api from "../services/api";

function Dashboard() {
  const [materials, setMaterials] = useState([]);
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [boms, setBoms] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
  try {
    const [
      materialsResponse,
      productsResponse,
      bomsResponse,
      ordersResponse,
    ] = await Promise.all([
      api.get("/api/rawmaterials"),
      api.get("/api/production/products"),
      api.get("/api/production/boms"),
      api.get("/api/production/orders"),
    ]);

    const materialData = materialsResponse.data;

    setMaterials(materialData);
    setProducts(productsResponse.data);
    setBoms(bomsResponse.data);
    setOrders(ordersResponse.data);
    setError("");

    // Fetch stock movement history for each material.
    const historyResponses = await Promise.all(
      materialData.map((material) =>
        api.get(`/api/stockmovements/material/${material.id}`)
      )
    );

    setMovements(
      historyResponses.flatMap((response) => response.data)
    );
  } catch (err) {
    console.error("Dashboard loading error:", err);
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
      title: "Total Products",
      value: products.length,
      icon: Factory,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Total BOMs",
      value: boms.length,
      icon: Layers,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Production Orders",
      value: orders.length,
      icon: ClipboardList,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      title: "Low Stock Items",
      value: lowStockItems,
      icon: AlertTriangle,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Stock Movements",
      value: totalMovements,
      icon: ArrowLeftRight,
      color: "bg-pink-50 text-pink-600",
    },
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-50 text-emerald-700";
      case "InProgress":
        return "bg-blue-50 text-blue-700";
      case "Approved":
        return "bg-purple-50 text-purple-700";
      case "Cancelled":
        return "bg-red-50 text-red-700";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your manufacturing and inventory operations.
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

      {/* Statistics */}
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

      {/* Production Orders */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">
          Recent Production Orders
        </h2>

        {loading ? (
          <p className="text-sm text-slate-500">
            Loading production orders...
          </p>
        ) : orders.length === 0 ? (
          <p className="text-sm text-slate-500">
            No production orders available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Order Number</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Planned Quantity</th>
                  <th className="px-4 py-3">Completed Quantity</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {order.orderNumber}
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {order.productName}
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {order.plannedQuantity}
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {order.completedQuantity}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>


{/* Production Status Overview */}
<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
  <h2 className="mb-5 text-lg font-semibold text-slate-800">
    Production Status Overview
  </h2>

  {loading ? (
    <p className="text-sm text-slate-500">
      Loading production status...
    </p>
  ) : (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {[
        {
          status: "Pending",
          color: "bg-amber-500",
          count: orders.filter((o) => o.status === "Pending").length,
        },
        {
          status: "Approved",
          color: "bg-purple-500",
          count: orders.filter((o) => o.status === "Approved").length,
        },
        {
          status: "In Progress",
          color: "bg-blue-500",
          count: orders.filter((o) => o.status === "InProgress").length,
        },
        {
          status: "Completed",
          color: "bg-emerald-500",
          count: orders.filter((o) => o.status === "Completed").length,
        },
        {
          status: "Cancelled",
          color: "bg-red-500",
          count: orders.filter((o) => o.status === "Cancelled").length,
        },
      ].map((item) => (
        <div
          key={item.status}
          className="rounded-lg border border-slate-100 p-4"
        >
          <div className="flex items-center gap-2">
            <span className={`h-3 w-3 rounded-full ${item.color}`} />
            <span className="text-sm font-medium text-slate-600">
              {item.status}
            </span>
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-800">
            {item.count}
          </p>
        </div>
      ))}
    </div>
  )}
</div>


      {/* Inventory Overview */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">
            Inventory Overview
          </h2>
          <span className="text-sm text-slate-500">
            {activeMaterials} Active Materials
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">
            Loading inventory...
          </p>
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


      {/* Low Stock Alerts */}
      <div className="rounded-xl border border-amber-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <AlertTriangle className="text-amber-600" size={21} />
          <h2 className="text-lg font-semibold text-slate-800">
            Low Stock Alerts
          </h2>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">
            Checking material stock...
          </p>
        ) : lowStockItems === 0 ? (
          <p className="text-sm text-emerald-600">
            All raw materials have sufficient stock.
          </p>
        ) : (
          <div className="space-y-3">
            {materials
              .filter((material) => material.isLowStock)
              .map((material) => (
                <div
                  key={material.id}
                  className="flex flex-col gap-2 rounded-lg bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-800">
                      {material.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Reorder level: {material.reorderLevel} {material.unit}
                    </p>
                  </div>

                  <div className="text-sm font-semibold text-amber-700">
                    Current: {material.currentStock} {material.unit}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;
