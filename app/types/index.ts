export interface ModelConfig {
  provider: 'openai' | 'google' | 'anthropic' | 'ollama'
  model: string
  key?: string
  mode: 'quick' | 'heavy' | 'optimize'
  description?: string
}

export interface AppConfig {
  models: Record<string, ModelConfig>
  routing: {
    quick_tasks: string[]
    heavy_tasks: string[]
    optimize_tasks: string[]
  }
  settings: {
    max_tokens: number
    temperature: number
    fallback_to_local: boolean
    queue_long_tasks: boolean
  }
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  metadata?: {
    model?: string
    tokens?: number
    image?: string
  }
}

export interface GenerationRequest {
  prompt: string
  image?: string
  mode?: 'quick' | 'heavy' | 'optimize'
  model?: string
}

export interface GenerationResult {
  code: string
  model: string
  tokens: number
  duration: number
}

export interface QueueJob {
  id: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  prompt: string
  result?: GenerationResult
  error?: string
  createdAt: Date
  updatedAt: Date
}

export interface Project {
  id: string
  name: string
  description?: string
  createdAt: Date
  updatedAt: Date
  components: Component[]
}

export interface Component {
  id: string
  name: string
  description?: string
  prompt: string
  code: string
  framework: string
  projectId: string
  createdAt: Date
  updatedAt: Date
}