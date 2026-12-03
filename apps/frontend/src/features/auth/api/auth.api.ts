import { api } from '../../../lib/api/client'
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '../schemas/auth.schemas'
import type {
  ApiResponse,
  AuthUser,
  AuthUserResponse,
  MessageResponse,
} from '../types/auth.types'

export async function register(input: RegisterInput): Promise<AuthUser> {
  const { data } = await api.post<ApiResponse<AuthUserResponse>>(
    '/auth/register',
    input,
  )

  return data.data.user
}

export async function login(input: LoginInput): Promise<AuthUser> {
  const { data } = await api.post<ApiResponse<AuthUserResponse>>(
    '/auth/login',
    input,
  )

  return data.data.user
}

export async function getCurrentUser(): Promise<AuthUser> {
  const { data } = await api.get<ApiResponse<AuthUserResponse>>('/auth/me')

  return data.data.user
}

export async function refreshSession(): Promise<AuthUser> {
  const { data } = await api.post<ApiResponse<AuthUserResponse>>(
    '/auth/refresh',
  )

  return data.data.user
}

export async function logout(): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>('/auth/logout')

  return data
}

export async function logoutAll(): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>('/auth/logout-all')

  return data
}

export async function forgotPassword(
  input: ForgotPasswordInput,
): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>(
    '/auth/forgot-password',
    input,
  )

  return data
}

export async function resetPassword(
  input: ResetPasswordInput,
): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>(
    '/auth/reset-password',
    input,
  )

  return data
}

export async function changePassword(
  input: ChangePasswordInput,
): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>(
    '/auth/change-password',
    input,
  )

  return data
}
