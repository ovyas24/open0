import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  return `${(ms / 60000).toFixed(1)}m`
}

export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number
): T {
  let timeout: NodeJS.Timeout
  
  return ((...args: any[]) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func.apply(null, args), wait)
  }) as T
}

export function extractComponentName(code: string): string {
  // Try to extract component name from export statement
  const exportMatch = code.match(/export\s+(?:default\s+)?(?:function\s+|const\s+|class\s+)?(\w+)/i)
  if (exportMatch) {
    return exportMatch[1]
  }
  
  // Try to extract from function declaration
  const functionMatch = code.match(/(?:function\s+|const\s+)(\w+)/i)
  if (functionMatch) {
    return functionMatch[1]
  }
  
  return 'Component'
}

export function isValidReactComponent(code: string): boolean {
  // Basic validation for React component code
  const hasReactImport = /import.*React.*from.*['"]react['"]/.test(code)
  const hasExport = /export\s+(?:default\s+)?/.test(code)
  const hasJSX = /<[A-Za-z][\s\S]*?>/.test(code)
  
  return hasExport && (hasReactImport || hasJSX)
}

export function sanitizeComponentCode(code: string): string {
  // Remove common artifacts from LLM responses
  let sanitized = code
    .replace(/^```[a-zA-Z]*\n?/, '') // Remove opening code fence
    .replace(/\n?```$/, '') // Remove closing code fence
    .replace(/^# .*\n/, '') // Remove markdown headers
    .trim()
  
  // Ensure proper React import if missing
  if (!sanitized.includes("import React") && !sanitized.includes("'react'") && !sanitized.includes('"react"')) {
    sanitized = "import React from 'react'\n" + sanitized
  }
  
  return sanitized
}