
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Power,
  X,
  ClipboardList,
  Trash2,
} from "lucide-react";

import bomService from "../services/bomService";
import productService from "../services/productService";
import api from "../services/api";

function BOMs() {
  const [boms, setBoms] = useState([]);
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingBOM, setEditingBOM] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const initialFormData = {
    bomCode: "",
    name: "",
    productId: "",
    items: [
      {
        rawMaterialId: "",
        quantityRequired: "",
      },
    ],
  };

  const [formData, setFormData] = useState(initialFormData);

  const fetchData = async () => {
    try {
      const [bomData, productData, materialResponse] =
        await Promise.all([
          bomService.getAll(),
          productService.getAll(),
          api.get("/api/rawmaterials"),
        ]);

      setBoms(bomData);
      setProducts(productData);
      setMaterials(materialResponse.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load BOM information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddForm = () => {
    setFormData(initialFormData);
    setEditingBOM(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (bom) => {
    setFormData({
      bomCode: bom.bomCode,
      name: bom.name,
      productId: String(bom.productId),
      items: bom.items.map((item) => ({
        rawMaterialId: String(item.rawMaterialId),
        quantityRequired: String(item.quantityRequired),
      })),
    });

    setEditingBOM(bom);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...formData.items];

    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value,
    };

    setFormData({
      ...formData,
      items: updatedItems,
    });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        {
          rawMaterialId: "",
          quantityRequired: "",
        },
      ],
    });
  };

  const removeItem = (index) => {
    if (formData.items.length === 1) return;

    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const payload = {
      bomCode: formData.bomCode.trim(),
      name: formData.name.trim(),
      productId: Number(formData.productId),
      items: formData.items.map((item) => ({
        rawMaterialId: Number(item.rawMaterialId),
        quantityRequired: Number(item.quantityRequired),
      })),
    };

    if (
      payload.items.some(
        (item) =>
          !item.rawMaterialId ||
          item.quantityRequired <= 0
      )
    ) {
      setError("Select a raw material and enter a valid quantity for every item.");
      return;
    }

    const materialIds = payload.items.map(
      (item) => item.rawMaterialId
    );

    if (new Set(materialIds).size !== materialIds.length) {
      setError("A raw material can only be added once to a BOM.");
      return;
    }

    try {
      setSubmitting(true);

      if (editingBOM) {
        await bomService.update(editingBOM.id, {
          name: payload.name,
          items: payload.items,
        });

        setMessage("BOM updated successfully.");
      } else {
        await bomService.create(payload);
        setMessage("BOM created successfully.");
      }

      setShowForm(false);
      setFormData(initialFormData);
      setEditingBOM(null);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to save BOM."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (bom) => {
    if (
      !window.confirm(
        `Are you sure you want to deactivate ${bom.name}?`
      )
    ) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await bomService.deactivate(bom.id);

      setMessage("BOM deactivated successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to deactivate BOM."
      );
    }
  };

  const handleActivate = async (bom) => {
    try {
      setError("");
      setMessage("");

      await bomService.activate(bom.id);

      setMessage("BOM activated successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to activate BOM."
      );
    }
  };

  const filteredBOMs = boms.filter((bom) => {
    const value = search.toLowerCase();

    return (
      bom.bomCode?.toLowerCase().includes(value) ||
      bom.name?.toLowerCase().includes(value) ||
      bom.productName?.toLowerCase().includes(value)
    );
  });

  const activeBOMs = boms.filter(
    (bom) => bom.isActive
  ).length;

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Bill of Materials
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Define the raw materials required to manufacture each product.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              setLoading(true);
              fetchData();
            }}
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
            Create BOM
          </button>
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total BOMs</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">
            {boms.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active BOMs</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {activeBOMs}
          </p>
        </div>
      </div>

      {/* BOM Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-slate-800">
            BOM List
          </h2>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search BOMs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
            />
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading BOMs...
          </p>
        ) : filteredBOMs.length === 0 ? (
          <div className="p-10 text-center">
            <ClipboardList
              size={35}
              className="mx-auto text-slate-300"
            />
            <p className="mt-3 text-sm text-slate-500">
              No BOMs found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3">BOM Code</th>
                  <th className="px-5 py-3">BOM Name</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Materials</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredBOMs.map((bom) => (
                  <tr key={bom.id}>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {bom.bomCode}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {bom.name}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {bom.productName}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {bom.items?.length || 0}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${bom.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                          }`}
                      >
                        {bom.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => openEditForm(bom)}
                          title="Edit BOM"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={17} />
                        </button>

                        {bom.isActive ? (
                          <button
                            onClick={() => handleDeactivate(bom)}
                            title="Deactivate BOM"
                            className="text-red-500 hover:text-red-700"
                          >
                            <Power size={17} />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleActivate(bom)}
                            title="Activate BOM"
                            className="text-emerald-600 hover:text-emerald-800"
                          >
                            <Power size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit BOM Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-6 w-full max-w-2xl rounded-xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <h2 className="text-lg font-semibold text-slate-800">
                {editingBOM ? "Edit BOM" : "Create BOM"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">

              {!editingBOM && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    BOM Code
                  </label>

                  <input
                    type="text"
                    required
                    value={formData.bomCode}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        bomCode: e.target.value,
                      })
                    }
                    placeholder="BOM-001"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  BOM Name
                </label>

                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  placeholder="Wireless Mouse BOM"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                />
              </div>

              {!editingBOM && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Product
                  </label>

                  <select
                    required
                    value={formData.productId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        productId: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                  >
                    <option value="">Select Product</option>

                    {products
                      .filter((product) => product.isActive)
                      .map((product) => (
                        <option
                          key={product.id}
                          value={product.id}
                        >
                          {product.productCode} - {product.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-700">
                    Required Raw Materials
                  </label>

                  <button
                    type="button"
                    onClick={addItem}
                    className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    <Plus size={16} />
                    Add Material
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.items.map((item, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 items-end gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_150px_40px]"
                    >
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Raw Material
                        </label>

                        <select
                          required
                          value={item.rawMaterialId}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "rawMaterialId",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                        >
                          <option value="">
                            Select Material
                          </option>

                          {materials
                            .filter((material) => material.isActive)
                            .map((material) => (
                              <option
                                key={material.id}
                                value={material.id}
                              >
                                {material.materialCode} - {material.name}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          Quantity Required
                        </label>

                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          required
                          value={item.quantityRequired}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "quantityRequired",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        disabled={formData.items.length === 1}
                        className="flex h-10 items-center justify-center text-red-500 hover:text-red-700 disabled:opacity-30"
                        title="Remove material"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Enter the quantity needed to manufacture one unit of the selected product.
                </p>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting
                    ? "Saving..."
                    : editingBOM
                      ? "Update BOM"
                      : "Save BOM"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default BOMs;
