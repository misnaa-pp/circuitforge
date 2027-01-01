
import api from "./api";

const productionOrderService = {
  getAll: async () => {
    const response = await api.get("/api/production/orders");
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/api/production/orders/${id}`);
    return response.data;
  },

  create: async (orderData) => {
    const response = await api.post("/api/production/orders", orderData);
    return response.data;
  },

  update: async (id, orderData) => {
    const response = await api.put(`/api/production/orders/${id}`, orderData);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(
      `/api/production/orders/${id}/status`,
      status,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  },

  updateCompletedQuantity: async (id, quantity) => {
    const response = await api.patch(
      `/api/production/orders/${id}/completed-quantity`,
      quantity,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  },

  getMaterialRequirements: async (id) => {
    const response = await api.get(
      `/api/production/orders/${id}/material-requirements`
    );
    return response.data;
  },

  checkMaterialAvailability: async (id) => {
    const response = await api.get(
      `/api/production/orders/${id}/material-availability`
    );
    return response.data;
  },
};

export default productionOrderService;
