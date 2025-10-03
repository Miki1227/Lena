export interface Student {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  group: string;
  status: string;
  enrollmentDate: string;
  moodleId?: number | string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  teacherId: string;
  semester: string;
  startDate: string;
  endDate: string;
  moodleId?: number | string;
}

export interface Teacher {
  id: string;
  fullName: string;
  email: string;
  department: string;
  position: string;
  moodleId?: number | string;
}

export interface Connection {
  id: string;
  studentId: string;
  courseId: string;
  teacherId: string;
  status: string;
}

export interface Performance {
  id: string;
  studentId: string;
  courseId: string;
  workType: string;
  grade: number;
  date: string;
  activityId?: number; // ID модуля курса (например, ID задания)
}

export interface Attendance {
  id: string;
  studentId: string;
  courseId: string;
  date: string;
  status: string;
}

export interface Notification {
  id: string;
  studentId: string | null;
  type: string;
  message: string;
  channel: string;
  sentDate: string;
  status: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalCourses: number;
  totalTeachers: number;
  averageGrade: number;
  attendanceRate: number;
  activeStudents: number;
}

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}