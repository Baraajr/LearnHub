export interface Student {
  id: string;
  userName: string;
  email: string;
  isActive: boolean;

  // Student profile audit
  createdAt: string;
  createdBy: string | null;
  updatedAt: string | null;
  updatedBy: string | null;

  // User account audit
  accountCreatedAt: string;
  accountCreatedBy: string | null;
  accountUpdatedAt: string | null;
  accountUpdatedBy: string | null;
}

export interface ChangeRoleInput {
  role: UserRole;
}

export enum UserRole {
  STUDENT = 2,
  INSTRUCTOR = 3,
}

export interface UserResponse {
  id: string;
  userName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}
