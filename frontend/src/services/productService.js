import api from "./api";

const productService = {
  getAll: async () => {
    const response = await api.get("/api/production/products");
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/api/production/products/${id}`);
    return response.data;
  },

  create: async (productData) => {
    const response = await api.post(
      "/api/production/products",
      productData
    );
    return response.data;
  },

  update: async (id, productData) => {
    const response = await api.put(
      `/api/production/products/${id}`,
      productData
    );
    return response.data;
  },

  deactivate: async (id) => {
    const response = await api.patch(
      `/api/production/products/${id}/deactivate`
    );
    return response.data;
  },
};

export default productService;