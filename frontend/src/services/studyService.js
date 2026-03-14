import api from "./api";

export const studyService = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  me: () => api.get("/auth/me"),

  getDashboardSummary: () => api.get("/dashboard/summary"),
  listMaterials: () => api.get("/materials"),
  getMaterial: (id) => api.get(`/materials/${id}`),
  deleteMaterial: (id) => api.delete(`/materials/${id}`),
  uploadMaterial: (formData) =>
    api.post("/materials/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }),
  generateMaterial: (id, config = {}) => api.post(`/materials/${id}/generate`, {}, config),
  refreshQuiz: (id) => api.post(`/materials/${id}/quiz-refresh`),
  analyzeAts: (payload) => api.post("/ats/analyze", payload),
  analyzeAtsUpload: (formData) =>
    api.post("/ats/analyze-upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }),
  submitQuiz: (id, answers) => api.post(`/materials/${id}/quiz-attempt`, { answers }),
  updateFlashcardsProgress: (id, payload) => api.patch(`/materials/${id}/flashcards-progress`, payload)
};
