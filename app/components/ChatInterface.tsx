'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, Settings } from 'lucide-react'
import { Button } from './ui/Button'
import { Textarea } from './ui/Textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/Tabs'
import { CodeEditor } from './CodeEditor'
import { CodePreview } from './CodePreview'
import { ImageUpload } from './ImageUpload'
import { ChatMessage, GenerationResult } from '@/types'
import { generateId, formatDuration, sanitizeComponentCode } from '@/lib/utils'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [currentCode, setCurrentCode] = useState('')
  const [referenceImage, setReferenceImage] = useState<string>()
  const [availableModels, setAvailableModels] = useState<Record<string, any>>({})
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    // Load available models on component mount
    fetchAvailableModels()
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchAvailableModels = async () => {
    try {
      const response = await fetch('/api/models')
      if (response.ok) {
        const models = await response.json()
        setAvailableModels(models)
      }
    } catch (error) {
      console.error('Failed to fetch models:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
      metadata: {
        image: referenceImage
      }
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: input.trim(),
          image: referenceImage
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Generation failed')
      }

      const result: GenerationResult = await response.json()
      const cleanCode = sanitizeComponentCode(result.code)
      setCurrentCode(cleanCode)

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: `Generated a React component using **${result.model}** in ${formatDuration(result.duration)}`,
        timestamp: new Date(),
        metadata: {
          model: result.model,
          tokens: result.tokens
        }
      }

      setMessages(prev => [...prev, assistantMessage])
      toast.success('Component generated successfully!')
      
    } catch (error) {
      console.error('Generation error:', error)
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
      toast.error('Failed to generate component')
    } finally {
      setIsLoading(false)
      setReferenceImage(undefined)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e as any)
    }
  }

  const modelCount = Object.keys(availableModels).length
  const hasLocalOnly = modelCount === 1 && availableModels.local_small

  return (
    <div className="flex h-full">
      {/* Chat Panel */}
      <div className="flex-1 flex flex-col border-r">
        {/* Chat Header */}
        <div className="p-4 border-b bg-muted/50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Chat</h2>
              <p className="text-sm text-muted-foreground">
                {modelCount > 0 ? (
                  <>
                    {modelCount} model{modelCount > 1 ? 's' : ''} available
                    {hasLocalOnly && ' (local only)'}
                  </>
                ) : (
                  'No models configured'
                )}
              </p>
            </div>
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-12">
              <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">Welcome to Open0 V2</h3>
              <p className="text-sm">
                Describe the UI component you want to build, optionally upload a reference image.
              </p>
              <div className="mt-4 text-xs">
                <p>Try: "Create a modern login form with email and password fields"</p>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex gap-3',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  'flex gap-3 max-w-[80%]',
                  message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                )}
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  {message.role === 'user' ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>
                <div
                  className={cn(
                    'rounded-lg p-3 prose prose-sm max-w-none',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  {message.metadata?.image && (
                    <img 
                      src={message.metadata.image} 
                      alt="Reference" 
                      className="max-w-full max-h-32 mt-2 rounded border object-cover"
                    />
                  )}
                  {message.metadata?.model && (
                    <div className="text-xs opacity-70 mt-2">
                      {message.metadata.tokens && `${message.metadata.tokens} tokens • `}
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[80%]">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Generating component...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t">
          {referenceImage && (
            <div className="mb-3">
              <ImageUpload
                currentImage={referenceImage}
                onImageSelect={setReferenceImage}
                onImageRemove={() => setReferenceImage(undefined)}
              />
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-3">
            {!referenceImage && (
              <ImageUpload
                onImageSelect={setReferenceImage}
                onImageRemove={() => setReferenceImage(undefined)}
              />
            )}
            
            <div className="flex gap-2">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe the component you want to build..."
                className="min-h-[60px] max-h-32 resize-none"
                disabled={isLoading}
              />
              <Button 
                type="submit" 
                disabled={!input.trim() || isLoading}
                className="px-3"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Code/Preview Panel */}
      <div className="flex-1 flex flex-col min-w-0">
        <Tabs defaultValue="preview" className="flex flex-col h-full">
          <div className="border-b">
            <TabsList className="px-4">
              <TabsTrigger value="preview">Preview</TabsTrigger>
              <TabsTrigger value="code">Code</TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="preview" className="flex-1 p-4">
            {currentCode ? (
              <CodePreview code={currentCode} className="h-full" />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <div className="text-4xl mb-4">👋</div>
                  <p>Preview will appear here after generating a component</p>
                </div>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="code" className="flex-1 p-4">
            {currentCode ? (
              <CodeEditor 
                code={currentCode} 
                onChange={setCurrentCode}
                className="h-full"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <div className="text-4xl mb-4">💻</div>
                  <p>Generated code will appear here</p>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}