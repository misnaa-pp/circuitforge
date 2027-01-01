
import { useEffect, useState } from "react";
import { RefreshCw, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import api from "../services/api";

function StockHistory() {
  const [materials, setMaterials] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchMaterials = async () => {
    try {
      const response = await api.get("/api/rawmaterials");
      setMaterials(response.data);
    } catch {
      setError("Failed to load materials.");
    }
  };

  const fetchHistory = async (materialId) => {
    try {
      const response = await api.get(
        `/api/stockmovements/material/${materialId}`
      );

      setMovements(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load stock movement history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  useEffect(() => {
    if (selectedMaterial) {
      fetchHistory(selectedMaterial);
    }
  }, [selectedMaterial]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Stock Movement History
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track all incoming and outgoing raw material transactions.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-sm">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Select Raw Material
            </label>

            <select
              value={selectedMaterial}
              onChange={(e) => {
                const value = e.target.value;
                setSelectedMaterial(value);

                if (value) {
                  setLoading(true);
                } else {
                  setMovements([]);
                  setLoading(false);
                }
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
            >
              <option value="">Choose a material</option>

              {materials.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.materialCode} - {material.name}
                </option>
              ))}
            </select>
          </div>

          <button
            oonClick={() => {
              setLoading(true);
              fetchHistory(selectedMaterial);
            }}
            disabled={!selectedMaterial || loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            Transaction Records
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Quantity</th>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Remarks</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                    Loading transactions...
                  </td>
                </tr>
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                    {selectedMaterial
                      ? "No stock movements found."
                      : "Select a material to view its history."}
                  </td>
                </tr>
              ) : (
                movements.map((movement) => (
                  <tr key={movement.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      {movement.movementType === "IN" ? (
                        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          <ArrowDownToLine size={14} />
                          Stock In
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                          <ArrowUpFromLine size={14} />
                          Stock Out
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {movement.quantity}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {movement.referenceNumber || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {movement.remarks || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {new Date(movement.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default StockHistory;
