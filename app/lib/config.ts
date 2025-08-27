import yaml from 'js-yaml'
import { readFileSync } from 'fs'
import path from 'path'
import { AppConfig } from '@/types'

let cachedConfig: AppConfig | null = null

export function loadConfig(): AppConfig {
  if (cachedConfig) {
    return cachedConfig
  }

  try {
    const configPath = path.join(process.cwd(), 'config.yaml')
    const configFile = readFileSync(configPath, 'utf8')
    
    // Replace environment variables in the YAML content
    const processedConfig = configFile.replace(/\$\{([^}]+)\}/g, (match, envVar) => {
      return process.env[envVar] || ''
    })
    
    const config = yaml.load(processedConfig) as AppConfig
    
    // Validate required structure
    if (!config.models || !config.routing || !config.settings) {
      throw new Error('Invalid config structure')
    }
    
    cachedConfig = config
    return config
  } catch (error) {
    console.error('Failed to load config:', error)
    
    // Return default config with only local models
    const defaultConfig: AppConfig = {
      models: {
        local_small: {
          provider: 'ollama',
          model: 'llama3.1:8b',
          mode: 'optimize',
          description: 'Local small model for preprocessing'
        }
      },
      routing: {
        quick_tasks: ['simple ui', 'basic component', 'styling'],
        heavy_tasks: ['complex logic', 'full application', 'state management'],
        optimize_tasks: ['review code', 'improve performance', 'refactor']
      },
      settings: {
        max_tokens: 4000,
        temperature: 0.7,
        fallback_to_local: true,
        queue_long_tasks: true
      }
    }
    
    cachedConfig = defaultConfig
    return defaultConfig
  }
}

export function getAvailableModels(): Record<string, any> {
  const config = loadConfig()
  const availableModels: Record<string, any> = {}
  
  Object.entries(config.models).forEach(([name, model]) => {
    // Check if API key is available for non-local models
    if (model.provider === 'ollama') {
      availableModels[name] = model
    } else if (model.key && model.key.trim() !== '') {
      availableModels[name] = model
    }
  })
  
  return availableModels
}

export function isModelAvailable(modelName: string): boolean {
  const availableModels = getAvailableModels()
  return modelName in availableModels
}

export function getModelByMode(mode: 'quick' | 'heavy' | 'optimize'): string | null {
  const availableModels = getAvailableModels()
  
  // Find first available model with matching mode
  for (const [name, model] of Object.entries(availableModels)) {
    if (model.mode === mode) {
      return name
    }
  }
  
  // Fallback to local model if available
  if (availableModels.local_small) {
    return 'local_small'
  }
  
  // Return first available model
  const firstAvailable = Object.keys(availableModels)[0]
  return firstAvailable || null
}