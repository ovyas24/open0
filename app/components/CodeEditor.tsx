'use client'

import { useState } from 'react'
import { Highlight, themes } from 'prism-react-renderer'
import { Button } from './ui/Button'
import { Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CodeEditorProps {
  code: string
  language?: string
  onChange?: (code: string) => void
  readOnly?: boolean
  className?: string
}

export function CodeEditor({ 
  code, 
  language = 'tsx', 
  onChange, 
  readOnly = false,
  className 
}: CodeEditorProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (readOnly) {
    return (
      <div className={cn('relative', className)}>
        <div className="absolute top-2 right-2 z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-8 w-8 p-0"
          >
            {copied ? (
              <Check className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
        
        <Highlight
          theme={themes.vsDark}
          code={code}
          language={language as any}
        >
          {({ className: highlightClassName, style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className={cn(
                'text-sm overflow-auto p-4 rounded-lg bg-slate-950 text-slate-50',
                highlightClassName
              )}
              style={style}
            >
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  <span className="inline-block w-8 text-right mr-4 text-slate-500 select-none">
                    {i + 1}
                  </span>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      </div>
    )
  }

  return (
    <div className={cn('relative', className)}>
      <div className="absolute top-2 right-2 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-8 w-8 p-0"
        >
          {copied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </div>
      
      <textarea
        value={code}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full h-full min-h-[400px] p-4 font-mono text-sm bg-slate-950 text-slate-50 border border-slate-800 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Component code will appear here..."
        spellCheck={false}
      />
    </div>
  )
}