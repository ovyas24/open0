'use client'

import { useState, useEffect } from 'react'
import { LiveProvider, LivePreview, LiveError } from 'react-live'
import { themes } from 'prism-react-renderer'
import { Button } from './ui/Button'
import { RefreshCw, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import * as LucideIcons from 'lucide-react'

interface CodePreviewProps {
  code: string
  className?: string
}

const scope = {
  ...LucideIcons,
  useState,
  useEffect,
  cn,
}

export function CodePreview({ code, className }: CodePreviewProps) {
  const [key, setKey] = useState(0)
  const [hasError, setHasError] = useState(false)

  const handleRefresh = () => {
    setKey(prev => prev + 1)
    setHasError(false)
  }

  // Clean the code for live preview
  const cleanCode = code
    .replace(/^import.*$/gm, '') // Remove import statements
    .replace(/^export.*$/gm, '') // Remove export statements
    .trim()

  // Extract component name for rendering
  const componentMatch = cleanCode.match(/(?:function\s+|const\s+)(\w+)/)
  const componentName = componentMatch ? componentMatch[1] : 'Component'

  // Create the final code with render statement
  const previewCode = cleanCode + `\n\nrender(<${componentName} />)`

  return (
    <div className={cn('relative h-full', className)}>
      <div className="absolute top-2 right-2 z-10 flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRefresh}
          className="h-8 w-8 p-0"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <LiveProvider 
        key={key}
        code={previewCode}
        scope={scope}
        theme={themes.vsDark}
        onError={() => setHasError(true)}
      >
        <div className="h-full flex flex-col">
          <div className="flex-1 p-4 bg-white border border-slate-200 rounded-lg overflow-auto">
            {hasError ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center text-red-600">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm font-medium">Preview Error</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Check the code for syntax errors
                  </p>
                </div>
              </div>
            ) : (
              <LivePreview />
            )}
          </div>
          
          <LiveError className="mt-2 p-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded max-h-32 overflow-auto" />
        </div>
      </LiveProvider>
    </div>
  )
}