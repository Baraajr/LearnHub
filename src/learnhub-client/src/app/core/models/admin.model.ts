export interface Admin {
  id: string;
  userName: string;
  email: string;
  isActive: boolean;

  createdAt: string;
  createdBy: string | null;

  updatedAt: string | null;
  updatedBy: string | null;

  role: UserRole;
}

export interface CreateAdminInput {
  userName: string;
  email: string;
  password: string;
}

export enum UserRole {
  SUPERADMIN = 0,
  ADMIN = 1,
  STUDENT = 2,
  INSTRUCTOR = 3,
}
