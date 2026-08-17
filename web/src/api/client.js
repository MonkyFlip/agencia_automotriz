import axios from "axios";
const api = axios.create({ baseURL: "http://localhost:8000" });

export const get    = (url)       => api.get(url).then(r => r.data);
export const post   = (url, data) => api.post(url, data).then(r => r.data);
export const put    = (url, data) => api.put(url, data).then(r => r.data);
export const del    = (url)       => api.delete(url).then(r => r.data);

export default api;
