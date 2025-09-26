"use client"

import type React from "react"

import { useState, useCallback } from "react"
import type { z } from "zod"
import { validateForm, validateField } from "@/lib/validation"

interface UseFormValidationOptions<T> {
  schema: z.ZodSchema<T>
  initialValues: T
  onSubmit: (values: T) => Promise<void> | void
}

export function useFormValidation<T extends Record<string, any>>({
  schema,
  initialValues,
  onSubmit,
}: UseFormValidationOptions<T>) {
  const [values, setValues] = useState<T>(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const setValue = useCallback(
    (name: keyof T, value: any) => {
      setValues((prev) => ({ ...prev, [name]: value }))

      // Clear error when user starts typing
      if (errors[name as string]) {
        setErrors((prev) => {
          const newErrors = { ...prev }
          delete newErrors[name as string]
          return newErrors
        })
      }
    },
    [errors],
  )

  const setFieldTouched = useCallback((name: keyof T) => {
    setTouched((prev) => ({ ...prev, [name]: true }))
  }, [])

  const validateSingleField = useCallback(
    (name: keyof T, value: any) => {
      try {
        // Get the field schema from the main schema
        const fieldSchema = schema.shape?.[name as string]
        if (fieldSchema) {
          const result = validateField(fieldSchema, value)
          if (!result.isValid && result.error) {
            setErrors((prev) => ({ ...prev, [name as string]: result.error! }))
            return false
          } else {
            setErrors((prev) => {
              const newErrors = { ...prev }
              delete newErrors[name as string]
              return newErrors
            })
            return true
          }
        }
      } catch (error) {
        // Fallback validation
        return true
      }
      return true
    },
    [schema],
  )

  const handleBlur = useCallback(
    (name: keyof T) => {
      setFieldTouched(name)
      validateSingleField(name, values[name])
    },
    [values, setFieldTouched, validateSingleField],
  )

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault()
      setIsSubmitting(true)

      // Mark all fields as touched
      const allTouched = Object.keys(values).reduce(
        (acc, key) => {
          acc[key] = true
          return acc
        },
        {} as Record<string, boolean>,
      )
      setTouched(allTouched)

      // Validate entire form
      const validation = validateForm(schema, values)

      if (!validation.isValid) {
        setErrors(validation.errors)
        setIsSubmitting(false)
        return false
      }

      try {
        await onSubmit(values)
        setIsSubmitting(false)
        return true
      } catch (error) {
        setErrors({ general: "An error occurred. Please try again." })
        setIsSubmitting(false)
        return false
      }
    },
    [values, schema, onSubmit],
  )

  const reset = useCallback(() => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
    setIsSubmitting(false)
  }, [initialValues])

  const isValid = Object.keys(errors).length === 0
  const hasErrors = Object.keys(errors).length > 0

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    hasErrors,
    setValue,
    setFieldTouched,
    handleBlur,
    handleSubmit,
    reset,
    validateSingleField,
  }
}
