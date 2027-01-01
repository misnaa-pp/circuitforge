
import { useEffect, useState } from "react";
import {
    Plus,
    RefreshCw,
    Search,
    Factory,
    X,
    Eye,
    Play,
    CheckCircle,
    Ban,
    Pencil,
} from "lucide-react";

import productionOrderService from "../services/productionOrderService";
import productService from "../services/productService";
import bomService from "../services/bomService";

function ProductionOrders() {
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [boms, setBoms] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingOrder, setEditingOrder] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const [availability, setAvailability] = useState(null);
    const [requirements, setRequirements] = useState(null);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const initialForm = {
        orderNumber: "",
        productId: "",
        billOfMaterialId: "",
        plannedQuantity: "",
    };

    const [formData, setFormData] = useState(initialForm);

    // Fetch production orders, products and BOMs
    const fetchData = async () => {
    try {
        const [orderData, productData, bomData] = await Promise.all([
            productionOrderService.getAll(),
            productService.getAll(),
            bomService.getAll(),
        ]);

        setOrders(orderData);
        setProducts(productData);
        setBoms(bomData);
        setError("");
    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Failed to load production orders."
        );
    } finally {
        setLoading(false);
    }
};

    useEffect(() => {
        fetchData();
    }, []);

    // Get active BOMs belonging to selected product
    const filteredBoms = boms.filter(
        (bom) =>
            bom.productId === Number(formData.productId) &&
            bom.isActive
    );

    // Reset form and close modal
    const closeForm = () => {
        setShowForm(false);
        setEditingOrder(null);
        setFormData(initialForm);
        setError("");
    };

    // Open create order modal
    const handleOpenCreate = () => {
        setEditingOrder(null);
        setFormData(initialForm);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Open edit order modal
    const handleEdit = (order) => {
        setEditingOrder(order);

        setFormData({
            orderNumber: order.orderNumber ?? "",
            productId: String(order.productId ?? ""),
            billOfMaterialId: String(order.billOfMaterialId ?? ""),
            plannedQuantity: String(order.plannedQuantity ?? ""),
        });

        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Create or update production order
    const handleCreate = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setMessage("");

            const orderData = {
                orderNumber: formData.orderNumber.trim(),
                productId: Number(formData.productId),
                billOfMaterialId: Number(formData.billOfMaterialId),
                plannedQuantity: Number(formData.plannedQuantity),
            };

            if (
                !orderData.orderNumber ||
                !orderData.productId ||
                !orderData.billOfMaterialId ||
                !Number.isInteger(orderData.plannedQuantity) ||
                orderData.plannedQuantity <= 0
            ) {
                setError("Please enter valid production order details.");
                return;
            }

            if (editingOrder) {
                await productionOrderService.update(
                    editingOrder.id,
                    orderData
                );

                setMessage("Production order updated successfully.");
            } else {
                await productionOrderService.create(orderData);

                setMessage("Production order created successfully.");
            }

            setShowForm(false);
            setEditingOrder(null);
            setFormData(initialForm);

            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to save production order."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Update production order status
    const handleStatus = async (order, status) => {
        const confirmed = window.confirm(
            `Are you sure you want to change ${order.orderNumber} to ${status}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await productionOrderService.updateStatus(order.id, status);

            setMessage(`Order status changed to ${status}.`);

            setSelectedOrder(null);
            setAvailability(null);
            setRequirements(null);

            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Failed to update production order status."
            );
        }
    };

    // Check material availability and requirements
    const handleAvailability = async (order) => {
        try {
            setError("");
            setMessage("");

            setSelectedOrder(order);
            setAvailability(null);
            setRequirements(null);

            const [availabilityData, requirementData] = await Promise.all([
                productionOrderService.checkMaterialAvailability(order.id),
                productionOrderService.getMaterialRequirements(order.id),
            ]);

            setAvailability(availabilityData);
            setRequirements(requirementData);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to check material availability."
            );
        }
    };

    // Update completed production quantity
    const handleCompletedQuantity = async (order) => {
        const quantity = window.prompt(
            `Enter completed quantity (0 to ${order.plannedQuantity}):`,
            order.completedQuantity
        );

        if (quantity === null) return;

        const completedQuantity = Number(quantity);

        if (
            !Number.isInteger(completedQuantity) ||
            completedQuantity < 0 ||
            completedQuantity > order.plannedQuantity
        ) {
            setError("Enter a valid completed quantity.");
            return;
        }

        try {
            setError("");
            setMessage("");

            await productionOrderService.updateCompletedQuantity(
                order.id,
                completedQuantity
            );

            setMessage("Completed quantity updated successfully.");

            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Failed to update completed quantity."
            );
        }
    };

    // Search production orders
    const filteredOrders = orders.filter((order) => {
        const value = search.toLowerCase();

        return (
            order.orderNumber?.toLowerCase().includes(value) ||
            order.productName?.toLowerCase().includes(value) ||
            order.status?.toLowerCase().includes(value)
        );
    });

    // Status badge styling
    const getStatusStyle = (status) => {
        const styles = {
            Pending: "bg-amber-50 text-amber-700",
            Approved: "bg-blue-50 text-blue-700",
            InProgress: "bg-indigo-50 text-indigo-700",
            Completed: "bg-emerald-50 text-emerald-700",
            Cancelled: "bg-red-50 text-red-700",
        };

        return styles[status] || "bg-slate-100 text-slate-700";
    };

    // Dashboard summary
    const totalOrders = orders.length;

    const pendingOrders = orders.filter(
        (o) => o.status === "Pending"
    ).length;

    const inProgressOrders = orders.filter(
        (o) => o.status === "InProgress"
    ).length;

    const completedOrders = orders.filter(
        (o) => o.status === "Completed"
    ).length;

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Production Orders
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Plan, track and manage manufacturing operations.
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={fetchData}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-700 hover:bg-white disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        onClick={handleOpenCreate}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Create Order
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

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    ["Total Orders", totalOrders],
                    ["Pending", pendingOrders],
                    ["In Progress", inProgressOrders],
                    ["Completed", completedOrders],
                ].map(([label, count]) => (
                    <div
                        key={label}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <p className="text-sm text-slate-500">
                            {label}
                        </p>

                        <p className="mt-2 text-3xl font-bold text-slate-800">
                            {count}
                        </p>
                    </div>
                ))}
            </div>

            {/* Production Orders Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="font-semibold text-slate-800">
                        Production Order List
                    </h2>

                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search orders..."
                            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm sm:w-64"
                        />
                    </div>
                </div>

                {loading ? (
                    <p className="p-6 text-sm text-slate-500">
                        Loading production orders...
                    </p>
                ) : filteredOrders.length === 0 ? (
                    <div className="p-10 text-center">
                        <Factory
                            size={36}
                            className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 text-sm text-slate-500">
                            No production orders found.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="px-5 py-3">Order Number</th>
                                    <th className="px-5 py-3">Product</th>
                                    <th className="px-5 py-3">BOM</th>
                                    <th className="px-5 py-3">Planned</th>
                                    <th className="px-5 py-3">Completed</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="px-5 py-4 font-medium text-slate-800">
                                            {order.orderNumber}
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {order.productName}
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {order.bomCode}
                                        </td>

                                        <td className="px-5 py-4">
                                            {order.plannedQuantity}
                                        </td>

                                        <td className="px-5 py-4">
                                            {order.completedQuantity}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(order.status)}`}
                                            >
                                                {order.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">

                                                {/* Material Availability */}
                                                <button
                                                    onClick={() => handleAvailability(order)}
                                                    title="Check material availability"
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {/* Pending Actions */}
                                                {order.status === "Pending" && (
                                                    <>
                                                        <button
                                                            onClick={() => handleEdit(order)}
                                                            title="Edit production order"
                                                            className="text-amber-600 hover:text-amber-800"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => handleStatus(order, "Approved")}
                                                            title="Approve"
                                                            className="text-emerald-600 hover:text-emerald-800"
                                                        >
                                                            <CheckCircle size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => handleStatus(order, "Cancelled")}
                                                            title="Cancel"
                                                            className="text-red-500 hover:text-red-700"
                                                        >
                                                            <Ban size={17} />
                                                        </button>
                                                    </>
                                                )}

                                                {/* Approved Actions */}
                                                {order.status === "Approved" && (
                                                    <>
                                                        <button
                                                            onClick={() => handleStatus(order, "InProgress")}
                                                            title="Start production"
                                                            className="text-indigo-600 hover:text-indigo-800"
                                                        >
                                                            <Play size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => handleStatus(order, "Cancelled")}
                                                            title="Cancel order"
                                                            className="text-red-500 hover:text-red-700"
                                                        >
                                                            <Ban size={17} />
                                                        </button>
                                                    </>
                                                )}

                                                {/* In Progress Actions */}
                                                {order.status === "InProgress" && (
                                                    <>
                                                        <button
                                                            onClick={() => handleCompletedQuantity(order)}
                                                            title="Update completed quantity"
                                                            className="text-blue-600 hover:text-blue-800"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => handleStatus(order, "Completed")}
                                                            title="Complete order"
                                                            className="text-emerald-600 hover:text-emerald-800"
                                                        >
                                                            <CheckCircle size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => handleStatus(order, "Cancelled")}
                                                            title="Cancel"
                                                            className="text-red-500 hover:text-red-700"
                                                        >
                                                            <Ban size={17} />
                                                        </button>
                                                    </>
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

            {/* Create / Edit Production Order Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-6 w-full max-w-lg rounded-xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b p-5">
                            <h2 className="text-lg font-semibold text-slate-800">
                                {editingOrder
                                    ? "Edit Production Order"
                                    : "Create Production Order"}
                            </h2>

                            <button
                                onClick={closeForm}
                                title="Close"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreate}
                            className="space-y-4 p-5"
                        >
                            {/* Order Number */}
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Order Number
                                </label>

                                <input
                                    required
                                    value={formData.orderNumber}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            orderNumber: e.target.value,
                                        })
                                    }
                                    placeholder="PO-001"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                                />
                            </div>

                            {/* Product */}
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Product
                                </label>

                                <select
                                    required
                                    value={formData.productId}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            productId: e.target.value,
                                            billOfMaterialId: "",
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                                >
                                    <option value="">
                                        Select Product
                                    </option>

                                    {products
                                        .filter((p) => p.isActive)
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

                            {/* Bill of Materials */}
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Bill of Materials
                                </label>

                                <select
                                    required
                                    value={formData.billOfMaterialId}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            billOfMaterialId: e.target.value,
                                        })
                                    }
                                    disabled={!formData.productId}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-100"
                                >
                                    <option value="">
                                        Select BOM
                                    </option>

                                    {filteredBoms.map((bom) => (
                                        <option
                                            key={bom.id}
                                            value={bom.id}
                                        >
                                            {bom.bomCode} - {bom.name}
                                        </option>
                                    ))}
                                </select>

                                {formData.productId && filteredBoms.length === 0 && (
                                    <p className="mt-1 text-xs text-red-600">
                                        No active BOM found for this product.
                                    </p>
                                )}
                            </div>

                            {/* Planned Quantity */}
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Planned Quantity
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    required
                                    value={formData.plannedQuantity}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            plannedQuantity: e.target.value,
                                        })
                                    }
                                    placeholder="100"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                                />
                            </div>

                            {/* Form Buttons */}
                            <div className="flex justify-end gap-3 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    className="rounded-lg border px-4 py-2 text-sm"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                                >
                                    {submitting
                                        ? "Saving..."
                                        : editingOrder
                                            ? "Update Order"
                                            : "Create Order"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Material Availability Modal */}
            {selectedOrder && availability && requirements && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-6 w-full max-w-3xl rounded-xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b p-5">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">
                                    Material Availability
                                </h2>

                                <p className="text-sm text-slate-500">
                                    {selectedOrder.orderNumber} - {selectedOrder.productName}
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setSelectedOrder(null);
                                    setAvailability(null);
                                    setRequirements(null);
                                }}
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="p-5">

                            {/* Availability Summary */}
                            <div
                                className={`mb-5 rounded-lg p-4 text-sm font-medium ${
                                    availability.isFullyAvailable
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-red-50 text-red-700"
                                }`}
                            >
                                {availability.isFullyAvailable
                                    ? "All required raw materials are available."
                                    : "Some raw materials are insufficient."}
                            </div>

                            {/* Material Details */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-600">
                                        <tr>
                                            <th className="p-3">Raw Material</th>
                                            <th className="p-3">Required</th>
                                            <th className="p-3">Available</th>
                                            <th className="p-3">Shortage</th>
                                            <th className="p-3">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y">
                                        {availability.materialAvailability?.map((item) => (
                                            <tr key={item.rawMaterialId}>
                                                <td className="p-3">
                                                    {item.materialName ||
                                                        `Material #${item.rawMaterialId}`}
                                                </td>

                                                <td className="p-3">
                                                    {item.requiredQuantity} {item.unit}
                                                </td>

                                                <td className="p-3">
                                                    {item.availableQuantity ?? 0} {item.unit}
                                                </td>

                                                <td className="p-3">
                                                    {item.shortageQuantity ?? 0} {item.unit}
                                                </td>

                                                <td className="p-3">
                                                    {item.isAvailable ? (
                                                        <span className="text-emerald-600">
                                                            Available
                                                        </span>
                                                    ) : (
                                                        <span className="text-red-600">
                                                            Insufficient
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-5 flex justify-end">
                                <button
                                    onClick={() => {
                                        setSelectedOrder(null);
                                        setAvailability(null);
                                        setRequirements(null);
                                    }}
                                    className="rounded-lg border px-4 py-2 text-sm"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProductionOrders;
