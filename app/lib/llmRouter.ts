import { loadConfig, getAvailableModels, getModelByMode } from './config'
import { GenerationRequest, GenerationResult, ModelConfig } from '@/types'
import axios from 'axios'

export class LLMRouter {
  private config = loadConfig()
  private availableModels = getAvailableModels()

  async generateCode(request: GenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now()
    
    // Determine which model to use
    const modelName = this.selectModel(request)
    if (!modelName) {
      throw new Error('No available models found')
    }

    const model = this.availableModels[modelName]
    console.log(`Using model: ${modelName} (${model.provider})`)

    try {
      const result = await this.callModel(model, request.prompt, request.image)
      const duration = Date.now() - startTime

      return {
        code: result.content,
        model: modelName,
        tokens: result.tokens || 0,
        duration
      }
    } catch (error) {
      console.error(`Error calling model ${modelName}:`, error)
      
      // Fallback to local model if available and enabled
      if (this.config.settings.fallback_to_local && modelName !== 'local_small' && this.availableModels.local_small) {
        console.log('Falling back to local model...')
        const localModel = this.availableModels.local_small
        const result = await this.callModel(localModel, request.prompt)
        const duration = Date.now() - startTime
        
        return {
          code: result.content,
          model: 'local_small',
          tokens: result.tokens || 0,
          duration
        }
      }
      
      throw error
    }
  }

  private selectModel(request: GenerationRequest): string | null {
    // If specific model requested and available, use it
    if (request.model && this.availableModels[request.model]) {
      return request.model
    }

    // If mode specified, find model by mode
    if (request.mode) {
      const modelByMode = getModelByMode(request.mode)
      if (modelByMode) {
        return modelByMode
      }
    }

    // Auto-detect based on prompt content
    const prompt = request.prompt.toLowerCase()
    
    // Check for quick tasks
    if (this.config.routing.quick_tasks.some(task => prompt.includes(task))) {
      return getModelByMode('quick')
    }
    
    // Check for heavy tasks
    if (this.config.routing.heavy_tasks.some(task => prompt.includes(task))) {
      return getModelByMode('heavy')
    }
    
    // Check for optimize tasks
    if (this.config.routing.optimize_tasks.some(task => prompt.includes(task))) {
      return getModelByMode('optimize')
    }

    // Default to quick mode for shorter prompts, heavy for longer
    const mode = prompt.length > 200 ? 'heavy' : 'quick'
    return getModelByMode(mode)
  }

  private async callModel(model: ModelConfig, prompt: string, image?: string): Promise<{ content: string; tokens?: number }> {
    const systemPrompt = `You are an expert React/TypeScript developer. Generate clean, modern, and functional React components using Tailwind CSS for styling. 

Key requirements:
- Use functional components with TypeScript
- Use modern React patterns (hooks, etc.)
- Style with Tailwind CSS classes
- Make components responsive and accessible
- Include proper TypeScript types
- Return only the component code without explanations
- Use Lucide React for icons when needed

Generate a complete, working React component based on the user's request.`

    switch (model.provider) {
      case 'openai':
        return this.callOpenAI(model, systemPrompt, prompt, image)
      case 'google':
        return this.callGoogle(model, systemPrompt, prompt, image)
      case 'anthropic':
        return this.callAnthropic(model, systemPrompt, prompt, image)
      case 'ollama':
        return this.callOllama(model, systemPrompt, prompt)
      default:
        throw new Error(`Unsupported provider: ${model.provider}`)
    }
  }

  private async callOpenAI(model: ModelConfig, systemPrompt: string, prompt: string, image?: string): Promise<{ content: string; tokens?: number }> {
    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ]

    if (image) {
      messages[1] = {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: image } }
        ]
      }
    }

    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: model.model,
      messages,
      max_tokens: this.config.settings.max_tokens,
      temperature: this.config.settings.temperature
    }, {
      headers: {
        'Authorization': `Bearer ${model.key}`,
        'Content-Type': 'application/json'
      }
    })

    return {
      content: response.data.choices[0].message.content,
      tokens: response.data.usage?.total_tokens
    }
  }

  private async callGoogle(model: ModelConfig, systemPrompt: string, prompt: string, image?: string): Promise<{ content: string; tokens?: number }> {
    const fullPrompt = `${systemPrompt}\n\nUser request: ${prompt}`
    
    const requestBody: any = {
      contents: [{
        parts: [{ text: fullPrompt }]
      }],
      generationConfig: {
        maxOutputTokens: this.config.settings.max_tokens,
        temperature: this.config.settings.temperature
      }
    }

    if (image) {
      // Convert base64 image for Gemini
      const base64Data = image.replace(/^data:image\/[a-z]+;base64,/, '')
      requestBody.contents[0].parts.unshift({
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Data
        }
      })
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${model.model}:generateContent?key=${model.key}`,
      requestBody,
      {
        headers: { 'Content-Type': 'application/json' }
      }
    )

    return {
      content: response.data.candidates[0].content.parts[0].text,
      tokens: response.data.usageMetadata?.totalTokenCount
    }
  }

  private async callAnthropic(model: ModelConfig, systemPrompt: string, prompt: string, image?: string): Promise<{ content: string; tokens?: number }> {
    const messages: any[] = [
      { role: 'user', content: prompt }
    ]

    if (image) {
      const base64Data = image.replace(/^data:image\/[a-z]+;base64,/, '')
      messages[0] = {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: base64Data
            }
          }
        ]
      }
    }

    const response = await axios.post('https://api.anthropic.com/v1/messages', {
      model: model.model,
      max_tokens: this.config.settings.max_tokens,
      temperature: this.config.settings.temperature,
      system: systemPrompt,
      messages
    }, {
      headers: {
        'x-api-key': model.key,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      }
    })

    return {
      content: response.data.content[0].text,
      tokens: response.data.usage?.total_tokens
    }
  }

  private async callOllama(model: ModelConfig, systemPrompt: string, prompt: string): Promise<{ content: string; tokens?: number }> {
    const ollamaUrl = process.env.OLLAMA_API || 'http://localhost:11434'
    
    const response = await axios.post(`${ollamaUrl}/api/generate`, {
      model: model.model,
      system: systemPrompt,
      prompt: prompt,
      stream: false,
      options: {
        temperature: this.config.settings.temperature,
        num_predict: this.config.settings.max_tokens
      }
    })

    return {
      content: response.data.response,
      tokens: response.data.total_tokens
    }
  }

  getAvailableModels() {
    return this.availableModels
  }

  getModelInfo(modelName: string) {
    return this.availableModels[modelName]
  }
}