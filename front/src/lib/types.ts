export type UserRole = 'admin' | 'staff' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Exam {
  id: string;
  title: string;
  date: string;
  duration: number;
  status: 'draft' | 'published' | 'active' | 'completed';
  totalQuestions: number;
  totalStudents?: number;
}

export interface KPIData {
  label: string;
  value: string | number;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
}
