
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Power,
  X,
  Package,
} from "lucide-react";
import api from "../services/api";

function Materials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const initialFormData = {
    materialCode: "",
    name: "",
    unit: "",
    currentStock: 0,
    reorderLevel: 0,
  };

  const [formData, setFormData] = useState(initialFormData);

  // Fetch all materials
  const fetchMaterials = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/rawmaterials");
      setMaterials(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load raw materials."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  // Open Add Material form
  const openAddForm = () => {
    setFormData(initialFormData);
    setEditingMaterial(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Add new material
  const handleAddMaterial = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      setSubmitting(true);

      const payload = {
        materialCode: formData.materialCode.trim(),
        name: formData.name.trim(),
        unit: formData.unit.trim(),
        currentStock: Number(formData.currentStock),
        reorderLevel: Number(formData.reorderLevel),
      };

      await api.post("/api/rawmaterials", payload);

      setMessage("Raw material added successfully.");
      setShowForm(false);
      setFormData(initialFormData);

      await fetchMaterials();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to add raw material."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Open Edit Material form
  const openEditForm = (material) => {
    setEditingMaterial({
      id: material.id,
      name: material.name,
      unit: material.unit,
      reorderLevel: material.reorderLevel,
    });

    setShowForm(false);
    setMessage("");
    setError("");
  };

  // Update material
  const handleUpdateMaterial = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      setSubmitting(true);

      const payload = {
        name: editingMaterial.name.trim(),
        unit: editingMaterial.unit.trim(),
        reorderLevel: Number(editingMaterial.reorderLevel),
      };

      await api.put(
        `/api/rawmaterials/${editingMaterial.id}`,
        payload
      );

      setEditingMaterial(null);
      setMessage("Raw material updated successfully.");

      await fetchMaterials();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to update raw material."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Deactivate material

  
const handleToggleMaterialStatus = async (material) => {
  const action = material.isActive ? "deactivate" : "activate";

  if (!window.confirm(`Are you sure you want to ${action} ${material.name}?`)) {
    return;
  }

  setMessage("");
  setError("");

  try {
    const endpoint = material.isActive
      ? `/api/rawmaterials/${material.id}/deactivate`
      : `/api/rawmaterials/${material.id}/activate`;

    const response = await api.patch(endpoint);

    setMessage(response.data?.message || `Material ${action}d successfully.`);

    await fetchMaterials();
  } catch (err) {
    console.error("Material status update error:", err.response || err);

    setError(
      err.response?.data?.message ||
      err.response?.data?.title ||
      `Failed to ${action} material.`
    );
  }
};



  // Search filter
  const filteredMaterials = materials.filter((material) => {
    const searchValue = search.toLowerCase();

    return (
      material.materialCode?.toLowerCase().includes(searchValue) ||
      material.name?.toLowerCase().includes(searchValue) ||
      material.unit?.toLowerCase().includes(searchValue)
    );
  });

  const totalMaterials = materials.length;

  const lowStockCount = materials.filter(
    (material) => material.isLowStock
  ).length;

  const activeMaterials = materials.filter(
    (material) => material.isActive
  ).length;

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Raw Materials
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage raw materials and monitor inventory levels.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchMaterials}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openAddForm}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Material
          </button>
        </div>
      </div>

      {/* Success Message */}
      {message && (
        <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
          {message}

          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center justify-between rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}

          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Materials</p>
            <Package className="text-blue-600" size={22} />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-800">
            {totalMaterials}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active Materials</p>

          <p className="mt-3 text-2xl font-bold text-emerald-600">
            {activeMaterials}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Low Stock Items</p>

          <p className="mt-3 text-2xl font-bold text-amber-600">
            {lowStockCount}
          </p>
        </div>

      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by material code, name or unit..."
          className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* Materials Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            Material List
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3">Material Code</th>
                <th className="px-5 py-3">Material Name</th>
                <th className="px-5 py-3">Unit</th>
                <th className="px-5 py-3">Current Stock</th>
                <th className="px-5 py-3">Reorder Level</th>
                <th className="px-5 py-3">Stock Status</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-10 text-center text-slate-500">
                    Loading materials...
                  </td>
                </tr>
              ) : filteredMaterials.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-5 py-10 text-center text-slate-500">
                    No materials found.
                  </td>
                </tr>
              ) : (
                filteredMaterials.map((material) => (
                  <tr
                    key={material.id}
                    className="transition hover:bg-slate-50"
                  >

                    <td className="px-5 py-4 font-medium text-slate-800">
                      {material.materialCode}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {material.name}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {material.unit}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {material.currentStock}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {material.reorderLevel}
                    </td>

                    <td className="px-5 py-4">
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

                    <td className="px-5 py-4">
                      {material.isActive ? (
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                          Inactive
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <button
                          onClick={() => openEditForm(material)}
                          title="Edit material"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={17} />
                        </button>


                        <button
                          onClick={() => handleToggleMaterialStatus(material)}
                          title={material.isActive ? "Deactivate material" : "Activate material"}
                          className={
                            material.isActive
                              ? "text-red-600 hover:text-red-800"
                              : "text-emerald-600 hover:text-emerald-800"
                          }
                        >
                          <Power size={17} />
                        </button>


                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* Add Material Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Add Raw Material
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddMaterial} className="space-y-4">

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Material Code
                </label>

                <input
                  required
                  value={formData.materialCode}
                  onChange={(e) =>
                    setFormData({ ...formData, materialCode: e.target.value })
                  }
                  placeholder="e.g. BAT-001"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Material Name
                </label>

                <input
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g. Lithium-ion Battery Cell"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Unit
                </label>

                <input
                  required
                  value={formData.unit}
                  onChange={(e) =>
                    setFormData({ ...formData, unit: e.target.value })
                  }
                  placeholder="e.g. Pieces"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Opening Stock
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.currentStock}
                    onChange={(e) =>
                      setFormData({ ...formData, currentStock: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Reorder Level
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.reorderLevel}
                    onChange={(e) =>
                      setFormData({ ...formData, reorderLevel: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Material"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Material Modal */}
      {editingMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Edit Raw Material
              </h2>

              <button
                onClick={() => setEditingMaterial(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateMaterial} className="space-y-4">

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Material Name
                </label>

                <input
                  required
                  value={editingMaterial.name}
                  onChange={(e) =>
                    setEditingMaterial({
                      ...editingMaterial,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Unit
                </label>

                <input
                  required
                  value={editingMaterial.unit}
                  onChange={(e) =>
                    setEditingMaterial({
                      ...editingMaterial,
                      unit: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Reorder Level
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={editingMaterial.reorderLevel}
                  onChange={(e) =>
                    setEditingMaterial({
                      ...editingMaterial,
                      reorderLevel: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                />
              </div>

              <p className="text-xs text-slate-500">
                Current stock can only be changed through Stock Management.
              </p>

              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setEditingMaterial(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? "Updating..." : "Save Changes"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Materials;
