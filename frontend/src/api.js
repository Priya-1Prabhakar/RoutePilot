import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const api = axios.create({ baseURL: BASE_URL });

export const getDashboardStats  = ()           => api.get("/api/dashboard/stats");
export const getOrders          = (params)     => api.get("/api/orders", { params });
export const createOrder        = (data)       => api.post("/api/orders", data);
export const updateOrder        = (id, data)   => api.patch(`/api/orders/${id}`, data);
export const getDrivers         = ()           => api.get("/api/drivers");
export const updateDriver       = (id, data)   => api.patch(`/api/drivers/${id}`, data);
export const optimizeRoute      = (data)       => api.post("/api/routes/optimize", data);
export const assignRoute        = (id, data)   => api.post(`/api/routes/${id}/assign`, data);
export const getETA             = ()           => api.get("/api/eta");
export const getWarehouseItems  = ()           => api.get("/api/warehouse/items");
export const getWarehouseStats  = ()           => api.get("/api/warehouse/stats");
export const optimizePicking    = ()           => api.post("/api/warehouse/optimize-picking");
export const markPicked         = (id)         => api.patch(`/api/warehouse/items/${id}/pick`);
export const getAnalytics       = ()           => api.get("/api/analytics/summary");
