const API_BASE = '/api';

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data: T; message?: string }> {
  const token = localStorage.getItem('sandy_token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.message || 'API request failed');
  }

  return json;
}

export const api = {
  auth: {
    login: (email: string, password: string, role: string) =>
      apiFetch<{ user: { id: string; name: string; email: string; role: string }; token: string }>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify({ email, password, role }) }
      ),
    register: (name: string, email: string, password: string, role: string) =>
      apiFetch<{ user: { id: string; name: string; email: string; role: string }; token: string }>(
        '/auth/register',
        { method: 'POST', body: JSON.stringify({ name, email, password, role }) }
      ),
    me: () =>
      apiFetch<{ id: string; name: string; email: string; role: string }>('/auth/me'),
  },
  admin: {
    dashboard: () =>
      apiFetch<{
        kpis: { label: string; value: string | number; change: number; trend: string }[];
        chartData: { month: string; average: number }[];
        activity: { text: string; time: string }[];
        recentExams: { id: string; title: string; date: string; duration: number; status: string; totalQuestions: number; totalStudents: number }[];
      }>('/admin/dashboard'),
    students: () =>
      apiFetch<any[]>('/admin/students'),
  },
  student: {
    dashboard: () =>
      apiFetch<{
        kpis: { label: string; value: string | number; change: number; trend: string }[];
        exams: { id: string; title: string; schedule: string; duration: number; status: string; score?: number }[];
      }>('/student/dashboard'),
  },
  exams: {
    list: () =>
      apiFetch<{ id: string; title: string; date: string; duration: number; status: string; totalQuestions: number; totalStudents: number }[]>('/exams'),
    get: (id: string) =>
      apiFetch<{
        id: string; title: string; date: string; duration: number; status: string; totalMarks: number;
        questions: { id: number; text: string; options: string[]; correctAnswer?: string; difficulty: string; type: string }[];
      }>(`/exams/${id}`),
    create: (data: { title: string; duration: number; totalMarks?: number; date?: string; status?: string; questions: unknown[] }) =>
      apiFetch<{ id: string; title: string }>('/exams', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: string) =>
      apiFetch<void>(`/exams/${id}`, { method: 'DELETE' }),
    submit: (id: string, answers: Record<string, string>) =>
      apiFetch<{
        score: number; correctCount: number; total: number; passed: boolean;
        answerReview: { q: string; selected: string; correct: string; isCorrect: boolean }[];
      }>(`/exams/${id}/submit`, { method: 'POST', body: JSON.stringify({ answers }) }),
  },
  results: {
    byExam: (examId: string) =>
      apiFetch<{
        exam: { id: string; title: string };
        barData: { range: string; count: number }[];
        pieData: { name: string; value: number }[];
        reports: { id: number; student: string; exam: string; date: string; score: number; status: string }[];
      }>(`/results/${examId}`),
    byUser: (userId: string) =>
      apiFetch<{
        results: { id: number; examTitle: string; score: number; totalMarks: number; passed: boolean; date: string }[];
        answerReview: { q: string; selected: string; correct: string; isCorrect: boolean }[];
      }>(`/results/user/${userId}`),
  },
};
