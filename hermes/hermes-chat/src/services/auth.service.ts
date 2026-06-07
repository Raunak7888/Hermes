import { apiClient } from './api-client'
import { ENDPOINTS } from '@/constants/api'
import type {
  AuthTokenResponse, User,
  SignupPayload, LoginPayload, VerifyPayload, ForgetPayload, ResetPayload,
} from '@/types'

export const authService = {
  signup: (payload: SignupPayload) =>
    apiClient.post<{ message: string }>(ENDPOINTS.SIGNUP, payload, { auth: false }),

  login: (payload: LoginPayload) =>
    apiClient.post<AuthTokenResponse>(ENDPOINTS.LOGIN, payload, { auth: false }),

  verify: (payload: VerifyPayload) =>
    apiClient.post<{ message: string }>(ENDPOINTS.VERIFY, payload, { auth: false }),

  resend: (email: string) =>
    apiClient.post<{ message: string }>(ENDPOINTS.RESEND, { email }, { auth: false }),

  forget: (payload: ForgetPayload) =>
    apiClient.post<{ message: string }>(ENDPOINTS.FORGET, payload, { auth: false }),

  reset: (payload: ResetPayload) =>
    apiClient.post<{ message: string }>(ENDPOINTS.RESET, payload, { auth: false }),

  me: () =>
    apiClient.get<User>(ENDPOINTS.ME),

  getUserId: () =>
    apiClient.get<{ userId: number }>(ENDPOINTS.USER_ID),
}