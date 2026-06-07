import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(2, 'Username must be at least 2 characters').max(32, 'Username too long'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export const verifySchema = z.object({
  email: z.string().email('Invalid email address'),
  verificationCode: z.string().length(6, 'Code must be 6 digits').regex(/^\d+$/, 'Code must be numeric'),
})

export const forgetSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export const resetSchema = z.object({
  email: z.string().email('Invalid email address'),
  passwordResetCode: z.string().length(6, 'Code must be 6 digits').regex(/^\d+$/, 'Numeric only'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export const createGroupSchema = z.object({
  groupName: z.string().min(1, 'Group name required').max(64, 'Name too long'),
})

export type LoginFormData     = z.infer<typeof loginSchema>
export type SignupFormData     = z.infer<typeof signupSchema>
export type VerifyFormData     = z.infer<typeof verifySchema>
export type ForgetFormData     = z.infer<typeof forgetSchema>
export type ResetFormData      = z.infer<typeof resetSchema>
export type CreateGroupFormData = z.infer<typeof createGroupSchema>