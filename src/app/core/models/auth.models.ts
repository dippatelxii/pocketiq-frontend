export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  firstName: string;
  lastName: string;
  confirmPassword: string;
}

export interface AuthUser {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  accessToken: string;
}
