# Open0 V2 🚀

A self-hosted, open-source AI UI generator similar to v0/Lovable/Boult with **Bring Your Own Key (BYOK)** support and local-first architecture.

## ✨ Features

- **🎨 Chat-to-Code**: Describe your UI and generate React components instantly
- **🔧 BYOK Support**: Use your own API keys or run completely offline with Ollama
- **📱 Live Preview**: See your components rendered in real-time
- **💾 Projects Management**: Save and organize your generated components
- **🐳 Docker Ready**: One-command deployment with docker-compose
- **⚡ Queue System**: Handle long-running tasks with Redis + BullMQ
- **🌙 Local-First**: Works with local Ollama models even without internet
- **🎯 Smart Routing**: Auto-selects the best model based on task complexity

## 🏗️ Architecture

- **Frontend & Backend**: Next.js 14 (App Router) monorepo
- **Database**: SQLite with Prisma ORM
- **Queue**: Redis + BullMQ for long-running tasks
- **LLM Support**: OpenAI, Google Gemini, Anthropic Claude, Ollama
- **UI**: Tailwind CSS + Shadcn/ui components
- **Preview**: React Live for component rendering

## 📋 Prerequisites

### System Requirements

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **Docker** & **Docker Compose** ([Install Docker Desktop](https://www.docker.com/products/docker-desktop/))
- **Git** ([Download](https://git-scm.com/))

### API Keys (Optional - for cloud models)

Open0 V2 works **completely offline** with Ollama, but you can optionally add API keys for more powerful cloud models:

| Provider | API Key | Where to get it | Free Tier |
|----------|---------|-----------------|-----------|
| **OpenAI** | `OPENAI_API_KEY` | [OpenAI Platform](https://platform.openai.com/api-keys) | $5 free credit |
| **Google Gemini** | `GEMINI_API_KEY` | [Google AI Studio](https://makersuite.google.com/app/apikey) | Free up to 60 requests/minute |
| **Anthropic Claude** | `ANTHROPIC_API_KEY` | [Anthropic Console](https://console.anthropic.com/) | $5 free credit |

> 💡 **No API keys?** No problem! Open0 V2 will work with **local Ollama models only**.

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone <your-repo-url>
cd open0-v2

# Copy environment file
cp .env.example .env

# Run interactive setup (configure API keys - optional)
npm run setup

# Start with Docker
docker-compose up --build

# Pull Ollama model (in another terminal - required for local generation)
docker exec -it open0-ollama ollama pull llama3.1:8b

# Open in browser
open http://localhost:3000
```

### Option 2: Local Development

**Prerequisites for local development:**
- Redis server running locally
- Node.js 18+
- npm or yarn

```bash
# Install dependencies
npm install

# Setup environment
npm run setup

# Generate Prisma client and push schema
npx prisma generate
npx prisma db push

# Start Redis (if not using Docker)
# On macOS: brew services start redis
# On Ubuntu: sudo systemctl start redis
# On Windows: Install Redis via WSL or Docker

# Start development server
npm run dev

# If using Ollama locally (optional)
# Install Ollama: https://ollama.ai/
ollama serve
ollama pull llama3.1:8b

# Open in browser
open http://localhost:3000
```

## ⚙️ Configuration

### Getting API Keys

#### 1. OpenAI (GPT-4, GPT-3.5)
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up/Login → Go to [API Keys](https://platform.openai.com/api-keys)
3. Click **"Create new secret key"**
4. Copy the key (starts with `sk-...`)
5. **Billing**: Add payment method for usage beyond free $5 credit

#### 2. Google Gemini (Gemini 1.5 Flash/Pro)
1. Go to [Google AI Studio](https://makersuite.google.com/)
2. Sign in with Google account
3. Click **"Get API Key"** → **"Create API Key"**
4. Copy the key
5. **Free tier**: 60 requests/minute, no billing required initially

#### 3. Anthropic Claude (Claude 3.5 Sonnet)
1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Sign up/Login → Go to **"API Keys"**
3. Click **"Create Key"**
4. Copy the key (starts with `sk-ant-...`)
5. **Billing**: Add payment method for usage beyond free $5 credit

### Environment Variables

The interactive setup (`npm run setup`) will help you configure these, or create a `.env` file manually:

```bash
# API Keys (all optional - leave empty to use only Ollama)
OPENAI_API_KEY=sk-your-openai-key-here
GEMINI_API_KEY=your-gemini-key-here  
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here

# Infrastructure (these defaults work with Docker)
REDIS_URL=redis://redis:6379
OLLAMA_API=http://ollama:11434
DATABASE_URL=file:./dev.db

# Application
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> ⚠️ **Keep your API keys secure!** Never commit them to version control or share them publicly.

### Model Configuration (config.yaml)

Customize available models and routing logic:

```yaml
models:
  local_small:
    provider: ollama
    model: llama3.1:8b
    mode: optimize
    
  flash:
    provider: google
    model: gemini-1.5-flash
    key: ${GEMINI_API_KEY}
    mode: quick
    
  pro:
    provider: openai
    model: gpt-4o
    key: ${OPENAI_API_KEY}
    mode: heavy

routing:
  quick_tasks: ["simple ui", "basic component", "styling"]
  heavy_tasks: ["complex logic", "full application", "state management"]
  optimize_tasks: ["review code", "improve performance"]
```

## 🔧 API Endpoints

| Endpoint | Method | Description |
|----------|---------|-------------|
| `/api/models` | GET | Get available models |
| `/api/generate` | POST | Generate code (sync) |
| `/api/queue` | POST | Queue generation job |
| `/api/queue/[id]` | GET | Get job status |
| `/api/projects` | GET/POST | Manage projects |
| `/api/projects/[id]/components` | GET/POST | Manage components |

## 🐳 Docker Services

- **app**: Next.js application (port 3000)
- **redis**: Redis for queue management (port 6379)  
- **ollama**: Local LLM server (port 11434)

## 📱 Usage Examples

### Simple Component
```
Create a modern button component with primary and secondary variants
```

### Complex Component  
```
Build a dashboard with sidebar navigation, data table with sorting, and a chart widget
```

### With Reference Image
Upload a design mockup and describe: "Create this login form with the same styling"

## 🛠️ Development

### Project Structure
```
open0-v2/
├── app/                  # Next.js app directory
│   ├── api/             # API routes
│   ├── components/      # React components
│   ├── lib/             # Utilities and configs
│   └── types/           # TypeScript types
├── prisma/              # Database schema
├── scripts/             # Setup scripts
├── Dockerfile
├── docker-compose.yml
└── config.yaml          # LLM configuration
```

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run setup        # Interactive setup
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio
npm run docker:build # Build Docker images
npm run docker:up    # Start Docker containers
npm run docker:down  # Stop Docker containers
```

### Adding New Models

1. Update `config.yaml` with your model configuration
2. Add provider support in `app/lib/llmRouter.ts`
3. Set environment variables for API keys

### Customizing UI

- Components use Tailwind CSS for styling
- UI components are in `app/components/ui/`
- Main interface is in `app/components/ChatInterface.tsx`

## ⚡ Installation Issues & Troubleshooting

### System-Specific Installation

#### Windows
```bash
# Install Node.js from https://nodejs.org/
# Install Docker Desktop from https://docker.com/products/docker-desktop
# Install Git from https://git-scm.com/

# Alternative: Use Chocolatey
choco install nodejs docker-desktop git

# For local Redis (if not using Docker)
# Use WSL2 with Ubuntu, then:
sudo apt update && sudo apt install redis-server
```

#### macOS
```bash
# Install Homebrew first: https://brew.sh/
brew install node git
brew install --cask docker

# For local Redis (if not using Docker)
brew install redis
brew services start redis

# For local Ollama (optional)
brew install ollama
```

#### Ubuntu/Debian
```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs git

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt-get install docker-compose-plugin

# For local Redis (if not using Docker)
sudo apt update && sudo apt install redis-server
sudo systemctl start redis && sudo systemctl enable redis
```

### Common Issues

**"No models available" error**
- Ensure API keys are correctly formatted (OpenAI: `sk-...`, Anthropic: `sk-ant-...`)
- Check API key quotas and billing setup
- Verify Ollama is running: `docker exec -it open0-ollama ollama list`
- Run `docker exec -it open0-ollama ollama pull llama3.1:8b`

**Generation fails with API errors**
- **OpenAI**: Check billing setup and quota limits
- **Google**: Ensure API is enabled and quota not exceeded (60/min free tier)
- **Anthropic**: Check billing setup and credit balance
- Verify model names in config.yaml match provider APIs

**Port already in use**
```bash
# Check what's using ports
lsof -i :3000  # Next.js app
lsof -i :6379  # Redis
lsof -i :11434 # Ollama

# Kill processes or change ports in docker-compose.yml
docker-compose down
```

**Docker issues**
```bash
# Reset everything
docker-compose down -v
docker system prune -a
docker-compose up --build

# Check logs
docker-compose logs app
docker-compose logs ollama
docker-compose logs redis
```

**Node.js/npm issues**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Use correct Node.js version
nvm install 18
nvm use 18
```

### Database Issues

**Prisma connection errors**
```bash
# Reset database
rm -f prisma/dev.db*
npx prisma db push
npx prisma generate
```

### Getting Help

- **Documentation**: Check this README thoroughly
- **Logs**: Always check `docker-compose logs` for error details  
- **GitHub Issues**: Search existing issues or create a new one
- **Discord**: Join our community for real-time help

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by [v0](https://v0.dev/) by Vercel
- Built with [Next.js](https://nextjs.org/), [Tailwind CSS](https://tailwindcss.com/), and [Prisma](https://prisma.io/)
- Local LLM support via [Ollama](https://ollama.ai/)

---

**⭐ Star this repository if you find it helpful!**

For issues and feature requests, please use [GitHub Issues](https://github.com/yourusername/open0-v2/issues).