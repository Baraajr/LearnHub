export type UserRole = 'SUPERADMIN' | 'ADMIN' | 'STUDENT' | 'INSTRUCTOR';

export interface RegisterRequest {
  userName: string;
  email: string;
  password: string;
  role: Extract<UserRole, 'STUDENT' | 'INSTRUCTOR'>;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  userName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface ApiMessage {
  message: string;
}
