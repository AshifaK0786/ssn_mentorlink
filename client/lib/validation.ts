import { z } from "zod"

// Common validation patterns
export const emailSchema = z.string().email("Please enter a valid email address")
export const passwordSchema = z.string().min(6, "Password must be at least 6 characters long")
export const phoneSchema = z.string().regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number")
export const rollNumberSchema = z.string().min(3, "Roll number must be at least 3 characters")
export const employeeIdSchema = z.string().min(3, "Employee ID must be at least 3 characters")

// Login form validation
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
})

// Mentee signup validation
export const menteeSignupSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    rollNumber: rollNumberSchema,
    mentorId: z.string().min(3, "Mentor ID must be at least 3 characters"),
    teamId: z.string().min(3, "Team ID must be at least 3 characters"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    department: z.string().min(1, "Please select a department"),
    year: z.string().min(1, "Please select a year"),
    section: z.string().min(1, "Please select a section"),
    phone: phoneSchema.optional().or(z.literal("")),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

// Mentor signup validation
export const mentorSignupSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    designation: z.string().min(1, "Please select a designation"),
    mentorId: z.string().min(3, "Mentor ID must be at least 3 characters"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    department: z.string().min(1, "Please select a department"),
    expertise: z.string().optional(),
    phone: phoneSchema.optional().or(z.literal("")),
    officeLocation: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

// HOD signup validation
export const hodSignupSchema = z
  .object({
    name: z.string().min(2, "Full name must be at least 2 characters"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    department: z.string().min(1, "Please select a department"),
    employeeId: employeeIdSchema,
    phone: phoneSchema.optional().or(z.literal("")),
    designation: z.string().min(1, "Please select a designation"),
    joiningDate: z.string().optional(),
    qualification: z.string().optional(),
    experience: z.string().optional(),
    specialization: z.string().optional(),
    address: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

// Achievement validation
export const achievementSchema = z.object({
  type: z.enum(["seminar", "certification", "club", "internship", "project", "competition"]),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  date: z
    .string()
    .min(1, "Date is required")
    .refine((date) => {
      const selectedDate = new Date(date)
      const today = new Date()
      return selectedDate <= today
    }, "Date cannot be in the future"),
})

// Task creation validation
export const taskSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  dueDate: z
    .string()
    .min(1, "Due date is required")
    .refine((date) => {
      const selectedDate = new Date(date)
      const today = new Date()
      return selectedDate > today
    }, "Due date must be in the future"),
  students: z.array(z.string()).min(1, "Please select at least one student"),
})

// File upload validation
export const fileUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => {
      return file.size <= 10 * 1024 * 1024 // 10MB limit
    }, "File size must be less than 10MB")
    .refine((file) => {
      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ]
      return allowedTypes.includes(file.type)
    }, "File type not supported. Please upload PDF, DOC, DOCX, JPG, or PNG files"),
})

// Validation helper functions
export function validateField<T>(schema: z.ZodSchema<T>, value: T): { isValid: boolean; error?: string } {
  try {
    schema.parse(value)
    return { isValid: true }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { isValid: false, error: error.errors[0]?.message }
    }
    return { isValid: false, error: "Validation failed" }
  }
}

export function validateForm<T>(schema: z.ZodSchema<T>, data: T): { isValid: boolean; errors: Record<string, string> } {
  try {
    schema.parse(data)
    return { isValid: true, errors: {} }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {}
      error.errors.forEach((err) => {
        if (err.path.length > 0) {
          errors[err.path[0] as string] = err.message
        }
      })
      return { isValid: false, errors }
    }
    return { isValid: false, errors: { general: "Validation failed" } }
  }
}

// Custom validation rules
export const customValidations = {
  isValidGPA: (gpa: number): boolean => gpa >= 0 && gpa <= 10,
  isValidAttendance: (attendance: number): boolean => attendance >= 0 && attendance <= 100,
  isValidCredits: (credits: number): boolean => credits >= 0 && credits <= 200,
  isStrongPassword: (password: string): boolean => {
    const hasUpperCase = /[A-Z]/.test(password)
    const hasLowerCase = /[a-z]/.test(password)
    const hasNumbers = /\d/.test(password)
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)
    return password.length >= 8 && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar
  },
  isValidDate: (date: string, allowFuture = false): boolean => {
    const selectedDate = new Date(date)
    const today = new Date()
    return allowFuture ? selectedDate >= today : selectedDate <= today
  },
}
