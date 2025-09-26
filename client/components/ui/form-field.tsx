"use client"

import type React from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface FormFieldProps {
  label: string
  name: string
  type?: "text" | "email" | "password" | "tel" | "date" | "textarea" | "select"
  placeholder?: string
  value: string
  onChange: (value: string) => void
  error?: string
  required?: boolean
  options?: { value: string; label: string }[]
  className?: string
  disabled?: boolean
  rows?: number
  showValidation?: boolean
}

export function FormField({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  required = false,
  options = [],
  className,
  disabled = false,
  rows = 3,
  showValidation = true,
}: FormFieldProps) {
  const hasError = !!error
  const isValid = showValidation && !hasError && value.length > 0

  const renderInput = () => {
    const baseProps = {
      id: name,
      name,
      value,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
      placeholder,
      disabled,
      className: cn(
        hasError && "border-red-300 focus:border-red-500 focus:ring-red-500",
        isValid && "border-green-300 focus:border-green-500 focus:ring-green-500",
        className,
      ),
      "aria-invalid": hasError,
      "aria-describedby": hasError ? `${name}-error` : undefined,
    }

    switch (type) {
      case "textarea":
        return <Textarea {...baseProps} rows={rows} />
      case "select":
        return (
          <Select value={value} onValueChange={onChange} disabled={disabled}>
            <SelectTrigger
              className={cn(
                hasError && "border-red-300 focus:border-red-500 focus:ring-red-500",
                isValid && "border-green-300 focus:border-green-500 focus:ring-green-500",
                className,
              )}
              aria-invalid={hasError}
              aria-describedby={hasError ? `${name}-error` : undefined}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      default:
        return <Input {...baseProps} type={type} />
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={name} className={cn("text-sm font-medium", hasError && "text-red-700")}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <div className="relative">
        {renderInput()}
        {showValidation && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            {hasError && <AlertCircle className="w-4 h-4 text-red-500" />}
            {isValid && <CheckCircle className="w-4 h-4 text-green-500" />}
          </div>
        )}
      </div>
      {hasError && (
        <p id={`${name}-error`} className="text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {error}
        </p>
      )}
    </div>
  )
}
