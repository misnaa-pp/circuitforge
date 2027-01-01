
import api from "./api";

const bomService = {
  getAll: async () => {
    const response = await api.get("/api/production/boms");
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/api/production/boms/${id}`);
    return response.data;
  },

  create: async (bomData) => {
    const response = await api.post("/api/production/boms", bomData);
    return response.data;
  },

  update: async (id, bomData) => {
    const response = await api.put(
      `/api/production/boms/${id}`,
      bomData
    );
    return response.data;
  },

  activate: async (id) => {
    const response = await api.patch(
      `/api/production/boms/${id}/activate`
    );
    return response.data;
  },

  deactivate: async (id) => {
    const response = await api.patch(
      `/api/production/boms/${id}/deactivate`
    );
    return response.data;
  },
};

export default bomService;
