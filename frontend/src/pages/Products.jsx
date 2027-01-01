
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

import productService from "../services/productService";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const initialFormData = {
    productCode: "",
    name: "",
    description: "",
    sellingPrice: 0,
    isActive: true,
  };

  const [formData, setFormData] = useState(initialFormData);

  const fetchProducts = async () => {
  try {
    const data = await productService.getAll();

    setProducts(data);
    setError("");
  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Failed to load products."
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddForm = () => {
    setFormData(initialFormData);
    setEditingProduct(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setFormData({
      productCode: product.productCode,
      name: product.name,
      description: product.description || "",
      sellingPrice: product.sellingPrice,
      isActive: product.isActive,
    });

    setEditingProduct(product);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      setSubmitting(true);

      const payload = {
        productCode: formData.productCode.trim(),
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        sellingPrice: Number(formData.sellingPrice),
        ...(editingProduct && {
          isActive: formData.isActive,
        }),
      };

      if (editingProduct) {
        await productService.update(editingProduct.id, payload);
        setMessage("Product updated successfully.");
      } else {
        await productService.create(payload);
        setMessage("Product added successfully.");
      }

      setShowForm(false);
      setFormData(initialFormData);
      setEditingProduct(null);

      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to save product."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (product) => {
    if (
      !window.confirm(
        `Are you sure you want to deactivate ${product.name}?`
      )
    ) {
      return;
    }

    setMessage("");
    setError("");

    try {
      await productService.deactivate(product.id);

      setMessage("Product deactivated successfully.");
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to deactivate product."
      );
    }
  };

  const filteredProducts = products.filter((product) => {
    const value = search.toLowerCase();

    return (
      product.productCode?.toLowerCase().includes(value) ||
      product.name?.toLowerCase().includes(value)
    );
  });

  const activeProducts = products.filter(
    (product) => product.isActive
  ).length;

  return (
    <div className="space-y-6">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Products
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage finished products manufactured by CircuitForge.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchProducts}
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
            Add Product
          </button>
        </div>
      </div>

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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Products</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">
            {products.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active Products</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {activeProducts}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-slate-800">
            Product List
          </h2>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
            />
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading products...
          </p>
        ) : filteredProducts.length === 0 ? (
          <div className="p-10 text-center">
            <Package
              size={35}
              className="mx-auto text-slate-300"
            />
            <p className="mt-3 text-sm text-slate-500">
              No products found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3">Product Code</th>
                  <th className="px-5 py-3">Product Name</th>
                  <th className="px-5 py-3">Selling Price</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {product.productCode}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {product.name}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      ₹{Number(product.sellingPrice).toFixed(2)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          product.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => openEditForm(product)}
                          title="Edit product"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={17} />
                        </button>

                        {product.isActive && (
                          <button
                            onClick={() => handleDeactivate(product)}
                            title="Deactivate product"
                            className="text-red-500 hover:text-red-700"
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

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <h2 className="text-lg font-semibold text-slate-800">
                {editingProduct ? "Edit Product" : "Add Product"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Product Code
                </label>
                <input
                  type="text"
                  required
                  value={formData.productCode}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      productCode: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                  placeholder="PROD-001"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Product Name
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                  placeholder="Wireless Mouse"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                  placeholder="Product description"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Selling Price (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={formData.sellingPrice}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sellingPrice: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                />
              </div>

              {editingProduct && (
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        isActive: e.target.checked,
                      })
                    }
                  />
                  Active
                </label>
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
                    : editingProduct
                      ? "Update Product"
                      : "Save Product"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Products;
