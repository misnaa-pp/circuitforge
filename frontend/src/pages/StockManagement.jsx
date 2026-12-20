
import { useEffect, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, RefreshCw } from "lucide-react";
import api from "../services/api";

function StockManagement() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    rawMaterialId: "",
    quantity: "",
    referenceNumber: "",
    remarks: "",
  });

  const [movementType, setMovementType] = useState("IN");

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/rawmaterials");
      setMaterials(response.data);
    } catch (err) {
      setError("Failed to load raw materials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      setSubmitting(true);

      const payload = {
        rawMaterialId: Number(form.rawMaterialId),
        quantity: Number(form.quantity),
        referenceNumber: form.referenceNumber,
        remarks: form.remarks,
      };

      const endpoint =
        movementType === "IN"
          ? "/api/stockmovements/in"
          : "/api/stockmovements/out";

      await api.post(endpoint, payload);

      setMessage(
        movementType === "IN"
          ? "Stock added successfully."
          : "Stock deducted successfully."
      );

      setForm({
        rawMaterialId: "",
        quantity: "",
        referenceNumber: "",
        remarks: "",
      });

      await fetchMaterials();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Stock operation failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Stock Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Record incoming and outgoing raw material stock.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex gap-3">
          <button
            type="button"
            onClick={() => setMovementType("IN")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              movementType === "IN"
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <ArrowDownToLine size={17} />
            Add Stock
          </button>

          <button
            type="button"
            onClick={() => setMovementType("OUT")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              movementType === "OUT"
                ? "bg-red-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <ArrowUpFromLine size={17} />
            Deduct Stock
          </button>
        </div>

        {message && (
          <p className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Raw Material
            </label>
            <select
              required
              value={form.rawMaterialId}
              onChange={(e) =>
                setForm({ ...form, rawMaterialId: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
            >
              <option value="">Select a material</option>
              {materials.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.materialCode} - {material.name} (Stock: {material.currentStock})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Quantity
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={form.quantity}
              onChange={(e) =>
                setForm({ ...form, quantity: e.target.value })
              }
              placeholder="Enter quantity"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Reference Number
            </label>
            <input
              value={form.referenceNumber}
              onChange={(e) =>
                setForm({ ...form, referenceNumber: e.target.value })
              }
              placeholder="e.g. PO-001"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Remarks
            </label>
            <textarea
              value={form.remarks}
              onChange={(e) =>
                setForm({ ...form, remarks: e.target.value })
              }
              rows="3"
              placeholder="Optional remarks"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || loading || materials.length === 0}
            className={`flex items-center gap-2 rounded-lg px-5 py-2.5 font-medium text-white disabled:opacity-50 ${
              movementType === "IN"
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {submitting ? "Processing..." : `Confirm ${movementType === "IN" ? "Stock In" : "Stock Out"}`}
          </button>
        </form>
      </div>

      <button
        type="button"
        onClick={fetchMaterials}
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
      >
        <RefreshCw size={16} />
        Refresh materials
      </button>
    </div>
  );
}

export default StockManagement;
