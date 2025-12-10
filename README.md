# DevOps Agent 🔧

An AI-powered DevOps assistant built with React and the Anthropic Claude API. Specializes in Kubernetes, AWS, Terraform, CI/CD, and platform engineering tasks.

![DevOps Agent](https://img.shields.io/badge/Powered%20by-Claude-blue)
![React](https://img.shields.io/badge/React-18-61dafb)
![Vite](https://img.shields.io/badge/Vite-5-646cff)

## Features

- **5 Operational Modes**: Troubleshooting, IaC, Documentation, Architecture, CI/CD
- **Skills-Powered**: Uses structured skill definitions for consistent, expert responses
- **Code Highlighting**: Syntax-highlighted code blocks with copy functionality
- **Conversation Memory**: Multi-turn context within sessions
- **Quick Prompts**: Pre-built prompts for common DevOps tasks

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Anthropic API key ([Get one here](https://console.anthropic.com/account/keys))

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/devops-agent.git
cd devops-agent

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your Anthropic API key

# Start development server
npm run dev
```

The app will open at `http://localhost:3000`

### Alternative: Enter API Key in UI

If you don't want to use environment variables, you can enter your API key directly in the app when prompted. It will be stored in localStorage.

## Project Structure

```
devops-agent/
├── src/
│   ├── main.jsx              # React entry point
│   └── DevOpsAgent.jsx       # Main agent component
├── skills/                   # Skill definitions (loaded at build time)
│   ├── devops-agent/
│   │   └── SKILL.md          # DevOps agent capabilities
│   └── knowledge-base/
│       └── SKILL.md          # Knowledge base builder skill
├── index.html                # HTML entry point
├── package.json              # Dependencies and scripts
├── vite.config.js            # Vite configuration
├── .env.example              # Environment template
└── .gitignore                # Git ignore rules
```

### How Skills Work

Skills are loaded from `SKILL.md` files at build time using Vite's `?raw` import:

```javascript
import devopsAgentSkill from '../skills/devops-agent/SKILL.md?raw';
```

This means you can edit the SKILL.md files to customize the agent's behavior without modifying React code.

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## Skills Architecture

This agent uses a **skills-based architecture** where capabilities are defined in structured SKILL.md files and loaded dynamically at build time.

### How It Works

```
skills/devops-agent/SKILL.md  ──┐
                                ├──> Vite ?raw import ──> SKILLS_CONTEXT ──> API System Prompt
skills/knowledge-base/SKILL.md ─┘
```

### DevOps Agent Skill (`skills/devops-agent/SKILL.md`)

Defines the agent's core capabilities:
- Troubleshooting patterns for K8s, AWS, EKS, Istio
- IaC generation for Terraform, Helm, CloudFormation
- Documentation templates for runbooks and ADRs
- Architecture design patterns
- CI/CD pipeline configurations

### Knowledge Base Skill (`skills/knowledge-base/SKILL.md`)

Defines how to build interactive knowledge bases:
- Content structure patterns
- Search and filtering capabilities
- UI component layouts
- Domain-specific content guidelines

## Modes

| Mode | Icon | Description |
|------|------|-------------|
| Troubleshoot | 🔧 | Diagnose Kubernetes, AWS, networking issues |
| IaC | 📦 | Generate Terraform, Helm, Kustomize configs |
| Docs | 📝 | Create runbooks, ADRs, knowledge bases |
| Architecture | 🏗️ | Design systems with diagrams |
| CI/CD | 🚀 | Configure GitHub Actions, GitLab CI, ArgoCD |

## API Configuration

The app uses the Anthropic Messages API with:
- Model: `claude-sonnet-4-20250514`
- Max tokens: 4096
- Direct browser access enabled

### Security Notes

- Never commit your `.env` file
- API keys stored in localStorage are accessible to JavaScript
- For production, consider a backend proxy to protect your API key

## Customization

### Adding New Modes

Edit the `MODES` array in `src/DevOpsAgent.jsx`:

```javascript
const MODES = [
  { id: 'mymode', label: 'My Mode', icon: '🎯', color: '#ff6b6b', description: 'My custom mode' },
  // ...existing modes
];
```

### Adding Quick Prompts

Edit the `QUICK_PROMPTS` array:

```javascript
const QUICK_PROMPTS = [
  { mode: 'mymode', text: 'Button text', prompt: 'Full prompt to send' },
  // ...existing prompts
];
```

### Modifying Skills Context

Edit the `SKILLS_CONTEXT` constant to change the agent's system prompt and capabilities.

## Deployment

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm run build
# Upload dist/ folder to Netlify
```

## Troubleshooting

### CORS Errors

The app uses `anthropic-dangerous-direct-browser-access` header. If you see CORS errors:
1. Ensure your API key is valid
2. Consider setting up a backend proxy for production

### API Key Not Working

1. Verify the key at [console.anthropic.com](https://console.anthropic.com)
2. Check for leading/trailing whitespace
3. Ensure you have API credits available

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use and modify for your own projects.

## Acknowledgments

- Built with [Claude](https://anthropic.com) by Anthropic
- UI inspired by GitHub's design system
- Icons from native emoji set
