export enum UserRole {
  STUDENT = 'STUDENT',
  INSTRUCTOR = 'INSTRUCTOR',
}

export enum InstructorVerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

export interface Instructor {
  id: string;
  userName: string;
  email: string;
  isActive: boolean;
  role: UserRole;

  verificationStatus: InstructorVerificationStatus;

  reviewedBy: string | null;
  reviewerName: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;

  createdAt: string;
  createdBy: string | null;
  updatedAt: string | null;
  updatedBy: string | null;

  accountCreatedAt: string;
  accountCreatedBy: string | null;
  accountUpdatedAt: string | null;
  accountUpdatedBy: string | null;
}

export interface UpdateInstructorStatusInput {
  status: InstructorVerificationStatus;
  rejectionReason?: string | null;
}

export interface InstructorVerificationHistory {
  id: string;
  adminId: string;
  previousStatus: InstructorVerificationStatus | null;
  newStatus: InstructorVerificationStatus;
  reason: string | null;
  createdAt: string;
}

export interface ChangeInstructorRoleInput {
  role: UserRole;
}
