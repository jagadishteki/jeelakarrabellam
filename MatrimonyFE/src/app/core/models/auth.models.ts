export interface LoginRequest {
  identifier: string;
  password: string;
  profileId?: string;
}

export interface LoginProfileChoice {
  id: string;
  surName: string;
  name: string;
  casteName?: string | null;
  createdDate?: string | null;
  needsProfileCompletion: boolean;
}

export interface AuthenticatedMember {
  id: string;
  surName: string;
  name: string;
  gender: string;
  casteId: number;
  religionId: number;
  email1: string;
  cell1: string;
  isVerified: boolean;
  hasPhoto: boolean;
  needsProfileCompletion: boolean;
  lastLoginDate?: string | null;
}

export interface LoginResponse {
  requiresProfileSelection: boolean;
  accessToken?: string | null;
  expiresAt?: string | null;
  member?: AuthenticatedMember | null;
  profileChoices?: LoginProfileChoice[] | null;
}

export interface DevResetHint {
  profileId: string;
  name: string;
  resetToken: string;
}

export interface ForgotPasswordResponse {
  message: string;
  devHints?: DevResetHint[] | null;
}

export interface ResetPasswordRequest {
  profileId: string;
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
