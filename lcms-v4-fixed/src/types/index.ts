export type Role = 'ADMIN' | 'TEACHER' | 'USER';
export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
export type NotificationType = 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: Role;
  isActive: boolean;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Teacher {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  bio?: string;
  salary: number;
  isActive: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  isActive: boolean;
  teacherId?: string;
  teacher?: Teacher;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  courseId: string;
  teacherId?: string;
  startDate: string;
  endDate: string;
  capacity: number;
  isActive: boolean;
  course?: Course;
  teacher?: Teacher;
  members?: GroupMember[];
  createdAt: string;
}

export interface GroupMember {
  id: string;
  userId: string;
  groupId: string;
  joinedAt: string;
  user?: User;
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  videoUrl: string;
  orderIndex: number;
  groupId: string;
  teacherId: string;
  group?: Group;
  teacher?: Teacher;
  createdAt: string;
}

export interface Homework {
  id: string;
  lessonId: string;
  userId: string;
  message?: string;
  fileUrl?: string;
  createdAt: string;
  lesson?: Lesson;
  user?: User;
}

export interface Attendance {
  id: string;
  userId: string;
  groupId: string;
  date: string;
  status: AttendanceStatus;
  note?: string;
  user?: User;
  group?: Group;
}

export interface Payment {
  id: string;
  userId: string;
  groupId: string;
  amount: number;
  status: PaymentStatus;
  dueDate: string;
  paidAt?: string;
  description?: string;
  user?: User;
  group?: Group;
  createdAt: string;
}

export interface Application {
  id: string;
  userId: string;
  courseId: string;
  status: ApplicationStatus;
  message?: string;
  note?: string;
  user?: User;
  course?: Course;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | Teacher | null;
  role: Role | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalCourses: number;
  totalGroups: number;
  totalRevenue: number;
  pendingApplications: number;
  pendingPayments: number;
}
