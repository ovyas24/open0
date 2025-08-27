#!/usr/bin/env node

const fs = require('fs')
const path = require('path')
const readline = require('readline')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function question(query) {
  return new Promise(resolve => rl.question(query, resolve))
}

async function setupEnvironment() {
  console.log('🚀 Welcome to Open0 V2 Setup!')
  console.log('This script will help you configure your environment.\n')

  const envPath = path.join(process.cwd(), '.env')
  const envExamplePath = path.join(process.cwd(), '.env.example')

  // Read example env file
  const envExample = fs.readFileSync(envExamplePath, 'utf8')
  let envContent = envExample

  console.log('📋 Configure your API keys (press Enter to skip):')
  console.log('💡 Tip: You can add these later in your .env file\n')

  // OpenAI API Key
  const openaiKey = await question('Enter your OpenAI API key (optional): ')
  if (openaiKey.trim()) {
    envContent = envContent.replace('OPENAI_API_KEY=', `OPENAI_API_KEY=${openaiKey.trim()}`)
  }

  // Google/Gemini API Key
  const geminiKey = await question('Enter your Google/Gemini API key (optional): ')
  if (geminiKey.trim()) {
    envContent = envContent.replace('GEMINI_API_KEY=', `GEMINI_API_KEY=${geminiKey.trim()}`)
  }

  // Anthropic API Key
  const anthropicKey = await question('Enter your Anthropic API key (optional): ')
  if (anthropicKey.trim()) {
    envContent = envContent.replace('ANTHROPIC_API_KEY=', `ANTHROPIC_API_KEY=${anthropicKey.trim()}`)
  }

  // Write .env file
  fs.writeFileSync(envPath, envContent)
  console.log('\n✅ Environment file created at .env')

  console.log('\n🔧 Setup Summary:')
  if (openaiKey || geminiKey || anthropicKey) {
    console.log('✓ API keys configured')
  } else {
    console.log('⚠️  No API keys configured - only local Ollama models will work')
  }

  console.log('\n📚 Next steps:')
  console.log('1. Start the application:')
  console.log('   npm run dev    (for development)')
  console.log('   OR')
  console.log('   docker-compose up --build    (for production)')
  
  console.log('\n2. If using Ollama, make sure to pull a model:')
  console.log('   docker exec -it open0-ollama ollama pull llama3.1:8b')
  
  console.log('\n3. Open http://localhost:3000 in your browser')
  
  console.log('\n🎉 Setup complete! Happy coding!')
  
  rl.close()
}

setupEnvironment().catch(console.error)