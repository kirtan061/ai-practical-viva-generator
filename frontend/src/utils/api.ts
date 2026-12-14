const API_BASE_URL = "http://127.0.0.1:8000";

function getHeaders(isMultipart = false) {
  const token = localStorage.getItem("token");
  const activeDataset = localStorage.getItem("active_dataset");
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (activeDataset) {
    headers["X-Active-Dataset"] = activeDataset;
  }
  if (!isMultipart) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    let errorDetail = "API Request failed";
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || JSON.stringify(errJson);
    } catch {
      errorDetail = await response.text();
    }
    throw new Error(errorDetail);
  }
  return response.json();
}

export const api = {
  // Auth
  auth: {
    async register(data: any) {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
    async login(formValues: { email: string; password: string }) {
      // Use JSON login endpoint to avoid OAuth2Form formatting in basic UI fetch
      const res = await fetch(`${API_BASE_URL}/api/auth/login-json`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(formValues),
      });
      return handleResponse(res);
    },
    async forgotPassword(email: string) {
      const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ email }),
      });
      return handleResponse(res);
    },
    async getMe() {
      const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Upload
  upload: {
    async uploadFile(file: File, subjectId?: number) {
      const formData = new FormData();
      formData.append("file", file);
      if (subjectId) {
        formData.append("subject_id", subjectId.toString());
      }
      const res = await fetch(`${API_BASE_URL}/api/upload/file`, {
        method: "POST",
        headers: getHeaders(true),
        body: formData,
      });
      return handleResponse(res);
    },
    async list() {
      const res = await fetch(`${API_BASE_URL}/api/upload/list`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async delete(id: number) {
      const res = await fetch(`${API_BASE_URL}/api/upload/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Chat
  chat: {
    async send(message: string, uploadId?: number) {
      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ message, upload_id: uploadId }),
      });
      return handleResponse(res);
    },
  },

  // MCQ
  mcq: {
    async generate(data: { upload_id?: number; subject?: string; count: number; difficulty: string }) {
      const res = await fetch(`${API_BASE_URL}/api/mcq/generate`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
  },

  // Viva
  viva: {
    async generate(data: { upload_id?: number; subject?: string; count: number; difficulty: string }) {
      const res = await fetch(`${API_BASE_URL}/api/viva/generate`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
    async evaluate(data: { question: string; expected_answer: string; user_answer: string }) {
      const res = await fetch(`${API_BASE_URL}/api/viva/evaluate`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
  },

  // Practical
  practical: {
    async generate(data: { subject: string; unit: string; topic: string; language: string; difficulty: string }) {
      const res = await fetch(`${API_BASE_URL}/api/practical/generate`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
  },

  // Summary / Revision
  summary: {
    async summarize(uploadId: number) {
      const res = await fetch(`${API_BASE_URL}/api/summary/summarize`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ upload_id: uploadId }),
      });
      return handleResponse(res);
    },
    async shortNotes(uploadId: number) {
      const res = await fetch(`${API_BASE_URL}/api/summary/short-notes`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ upload_id: uploadId }),
      });
      return handleResponse(res);
    },
    async importantTopics(uploadId: number) {
      const res = await fetch(`${API_BASE_URL}/api/summary/important-topics`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ upload_id: uploadId }),
      });
      return handleResponse(res);
    },
    async revision(uploadId: number, type: "1page" | "5min" | "night_before") {
      const res = await fetch(`${API_BASE_URL}/api/summary/revision`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ upload_id: uploadId, revision_type: type }),
      });
      return handleResponse(res);
    },
  },

  // Flashcards
  flashcards: {
    async generate(data: { upload_id?: number; subject?: string; count: number }) {
      const res = await fetch(`${API_BASE_URL}/api/flashcards/generate`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
  },

  // Planner
  planner: {
    async generate(data: { exam_date: string; subjects: string[]; daily_hours: number }) {
      const res = await fetch(`${API_BASE_URL}/api/planner/generate`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
    async getCurrent() {
      const res = await fetch(`${API_BASE_URL}/api/planner/current`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Dashboard
  dashboard: {
    async getStats() {
      const res = await fetch(`${API_BASE_URL}/api/dashboard/stats`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async updateActivity(data: { hours_studied: number; score_achieved?: number; quiz_name?: string }) {
      const res = await fetch(`${API_BASE_URL}/api/dashboard/activity`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
  },

  // History
  history: {
    async list(search?: string, bookmarkOnly = false) {
      let url = `${API_BASE_URL}/api/history/list?bookmark_only=${bookmarkOnly}`;
      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }
      const res = await fetch(url, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async toggleBookmark(id: number) {
      const res = await fetch(`${API_BASE_URL}/api/history/${id}/bookmark`, {
        method: "POST",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async delete(id: number) {
      const res = await fetch(`${API_BASE_URL}/api/history/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Admin
  admin: {
    async getStats() {
      const res = await fetch(`${API_BASE_URL}/api/admin/stats`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async listUsers() {
      const res = await fetch(`${API_BASE_URL}/api/admin/users`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async deleteUser(id: number) {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async listUploads() {
      const res = await fetch(`${API_BASE_URL}/api/admin/uploads`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async deleteUpload(id: number) {
      const res = await fetch(`${API_BASE_URL}/api/admin/uploads/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async createSubject(data: { name: string; code: string }) {
      const res = await fetch(`${API_BASE_URL}/api/admin/subjects`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
    async listSubjects() {
      // Subjects is public
      const res = await fetch(`${API_BASE_URL}/api/admin/subjects`, {
        method: "GET",
      });
      return handleResponse(res);
    },
    async getPrompts() {
      const res = await fetch(`${API_BASE_URL}/api/admin/prompts`, {
        method: "GET",
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    async updatePrompt(data: { template_name: string; content: string }) {
      const res = await fetch(`${API_BASE_URL}/api/admin/prompts`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(res);
    },
  },
};
