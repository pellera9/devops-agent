import React, { useState, useRef, useEffect } from 'react';

// Import skills from SKILL.md files using Vite's ?raw query
import devopsAgentSkill from '../skills/devops-agent/SKILL.md?raw';
import knowledgeBaseSkill from '../skills/knowledge-base/SKILL.md?raw';

// Combine skills into system context
const SKILLS_CONTEXT = `
You are a DevOps Agent powered by the following skills:

${devopsAgentSkill}

---

When building knowledge bases or documentation, also use this skill:

${knowledgeBaseSkill}
`;

const MODES = [
  { id: 'troubleshoot', label: 'Troubleshoot', icon: '🔧', color: '#ef4444', description: 'Diagnose issues' },
  { id: 'iac', label: 'IaC', icon: '📦', color: '#f59e0b', description: 'Generate code' },
  { id: 'docs', label: 'Docs', icon: '📝', color: '#10b981', description: 'Create runbooks' },
  { id: 'architecture', label: 'Architecture', icon: '🏗️', color: '#6366f1', description: 'Design systems' },
  { id: 'cicd', label: 'CI/CD', icon: '🚀', color: '#8b5cf6', description: 'Pipelines' },
];

const QUICK_PROMPTS = [
  { mode: 'troubleshoot', text: 'Pod CrashLoopBackOff', prompt: 'Help me troubleshoot a pod stuck in CrashLoopBackOff state' },
  { mode: 'troubleshoot', text: 'EKS node not joining', prompt: 'My EKS managed node group nodes are not joining the cluster' },
  { mode: 'iac', text: 'EKS Terraform module', prompt: 'Generate a production-ready EKS Terraform module with managed node groups' },
  { mode: 'iac', text: 'Helm chart template', prompt: 'Create a Helm chart for a microservice with HPA and PDB' },
  { mode: 'docs', text: 'Incident runbook', prompt: 'Create a runbook for responding to high API latency incidents' },
  { mode: 'docs', text: 'EKS upgrade guide', prompt: 'Write a step-by-step EKS cluster upgrade runbook' },
  { mode: 'architecture', text: 'Multi-region EKS', prompt: 'Design a multi-region EKS architecture with failover' },
  { mode: 'cicd', text: 'GitHub Actions deploy', prompt: 'Create a GitHub Actions workflow for deploying to EKS' },
];

export default function DevOpsAgent() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const messagesEndRef = useRef(null);

  // Check for API key on mount
  useEffect(() => {
    const envKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
    const storedKey = localStorage.getItem('anthropic_api_key');
    if (envKey) {
      setApiKey(envKey);
    } else if (storedKey) {
      setApiKey(storedKey);
    } else {
      setShowApiKeyModal(true);
    }
  }, []);

  const saveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('anthropic_api_key', key);
    setShowApiKeyModal(false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (messageText) => {
    if (!messageText.trim() || isLoading) return;

    if (!apiKey) {
      setShowApiKeyModal(true);
      return;
    }

    const userMessage = { role: 'user', content: messageText };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setShowWelcome(false);

    try {
      const systemPrompt = SKILLS_CONTEXT + (activeMode 
        ? `\n\nThe user has selected ${activeMode} mode. Focus your response on this capability.`
        : '');

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4096,
          system: systemPrompt,
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `API error: ${response.status}`);
      }

      const data = await response.json();
      const assistantContent = data.content?.map(c => c.text).join('') || 'Error: No response received';
      
      setMessages(prev => [...prev, { role: 'assistant', content: assistantContent }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Error: ${error.message}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt) => {
    sendMessage(prompt);
  };

  const clearChat = () => {
    setMessages([]);
    setShowWelcome(true);
    setActiveMode(null);
  };

  const renderContent = (content) => {
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const match = part.match(/```(\w*)\n?([\s\S]*?)```/);
        const lang = match?.[1] || '';
        const code = match?.[2] || part.slice(3, -3);
        return (
          <div key={i} style={styles.codeBlock}>
            <div style={styles.codeHeader}>
              {lang && <span style={styles.codeLang}>{lang}</span>}
              <button 
                style={styles.copyBtn}
                onClick={() => navigator.clipboard.writeText(code.trim())}
              >
                Copy
              </button>
            </div>
            <pre style={styles.codePre}><code>{code.trim()}</code></pre>
          </div>
        );
      }
      return <span key={i} style={{ whiteSpace: 'pre-wrap' }}>{part}</span>;
    });
  };

  const filteredPrompts = activeMode 
    ? QUICK_PROMPTS.filter(p => p.mode === activeMode)
    : QUICK_PROMPTS.slice(0, 4);

  return (
    <div style={styles.container}>
      {/* API Key Modal */}
      {showApiKeyModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Enter Anthropic API Key</h3>
            <p style={styles.modalText}>
              Get your API key from{' '}
              <a href="https://console.anthropic.com/account/keys" target="_blank" rel="noopener noreferrer" style={styles.link}>
                console.anthropic.com
              </a>
            </p>
            <input
              type="password"
              placeholder="sk-ant-..."
              style={styles.apiKeyInput}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && e.target.value) {
                  saveApiKey(e.target.value);
                }
              }}
            />
            <div style={styles.modalButtons}>
              <button 
                style={styles.modalBtn}
                onClick={(e) => {
                  const input = e.target.parentElement.previousElementSibling;
                  if (input.value) saveApiKey(input.value);
                }}
              >
                Save Key
              </button>
            </div>
            <p style={styles.modalNote}>
              Alternatively, set VITE_ANTHROPIC_API_KEY in .env file
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>⎔</span>
            <span style={styles.logoText}>DevOps Agent</span>
          </div>
          <div style={styles.statusBadge}>
            <span style={{
              ...styles.statusDot,
              background: apiKey ? '#3fb950' : '#f85149'
            }}></span>
            {apiKey ? 'Connected' : 'No API Key'}
          </div>
        </div>
        <div style={styles.headerRight}>
          <button onClick={() => setShowApiKeyModal(true)} style={styles.settingsBtn}>
            ⚙️
          </button>
          {messages.length > 0 && (
            <button onClick={clearChat} style={styles.clearBtn}>
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Mode Selector */}
      <div style={styles.modesBar}>
        {MODES.map(mode => (
          <button
            key={mode.id}
            onClick={() => setActiveMode(activeMode === mode.id ? null : mode.id)}
            style={{
              ...styles.modeBtn,
              background: activeMode === mode.id ? `${mode.color}22` : 'transparent',
              borderColor: activeMode === mode.id ? mode.color : '#30363d',
              color: activeMode === mode.id ? mode.color : '#8b949e',
            }}
          >
            <span>{mode.icon}</span>
            <span>{mode.label}</span>
          </button>
        ))}
      </div>

      {/* Messages Area */}
      <div style={styles.messagesContainer}>
        {showWelcome && (
          <div style={styles.welcome}>
            <div style={styles.welcomeIcon}>⎔</div>
            <h2 style={styles.welcomeTitle}>DevOps Agent</h2>
            <p style={styles.welcomeText}>
              Your AI assistant for Kubernetes, AWS, Terraform, and platform engineering.
              Select a mode above or try a quick prompt below.
            </p>
            <div style={styles.quickPromptsGrid}>
              {filteredPrompts.map((qp, i) => (
                <button
                  key={i}
                  style={styles.quickPrompt}
                  onClick={() => handleQuickPrompt(qp.prompt)}
                >
                  <span style={styles.quickPromptIcon}>
                    {MODES.find(m => m.id === qp.mode)?.icon}
                  </span>
                  {qp.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} style={{
            ...styles.message,
            ...(msg.role === 'user' ? styles.userMessage : styles.assistantMessage)
          }}>
            <div style={styles.messageRole}>
              {msg.role === 'user' ? '👤 You' : '⎔ Agent'}
            </div>
            <div style={styles.messageContent}>
              {msg.role === 'assistant' ? renderContent(msg.content) : msg.content}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div style={{ ...styles.message, ...styles.assistantMessage }}>
            <div style={styles.messageRole}>⎔ Agent</div>
            <div style={styles.typingIndicator}>
              <div style={{ ...styles.typingDot, animationDelay: '0s' }}></div>
              <div style={{ ...styles.typingDot, animationDelay: '0.2s' }}></div>
              <div style={{ ...styles.typingDot, animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={styles.inputContainer}>
        {activeMode && (
          <div style={styles.activeModeIndicator}>
            <span>{MODES.find(m => m.id === activeMode)?.icon}</span>
            <span style={{ color: MODES.find(m => m.id === activeMode)?.color }}>
              {MODES.find(m => m.id === activeMode)?.label}
            </span>
            <button 
              onClick={() => setActiveMode(null)}
              style={styles.clearModeBtn}
            >×</button>
          </div>
        )}
        <div style={styles.inputWrapper}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage(input)}
            placeholder="Ask about EKS, Kubernetes, AWS, Terraform, CI/CD..."
            style={styles.input}
            disabled={isLoading}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            style={{
              ...styles.sendBtn,
              opacity: isLoading || !input.trim() ? 0.5 : 1,
              cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer',
            }}
          >
            ↑
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    background: 'linear-gradient(180deg, #0d1117 0%, #010409 100%)',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    color: '#e6edf3',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    background: '#161b22',
    border: '1px solid #30363d',
    borderRadius: '12px',
    padding: '24px',
    maxWidth: '400px',
    width: '90%',
  },
  modalTitle: {
    fontSize: '18px',
    marginBottom: '12px',
    color: '#e6edf3',
  },
  modalText: {
    fontSize: '14px',
    color: '#7d8590',
    marginBottom: '16px',
  },
  link: {
    color: '#58a6ff',
  },
  apiKeyInput: {
    width: '100%',
    background: '#0d1117',
    border: '1px solid #30363d',
    borderRadius: '6px',
    padding: '10px 12px',
    color: '#e6edf3',
    fontSize: '14px',
    marginBottom: '16px',
  },
  modalButtons: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  modalBtn: {
    background: '#238636',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 16px',
    color: '#fff',
    fontSize: '14px',
    cursor: 'pointer',
  },
  modalNote: {
    fontSize: '12px',
    color: '#7d8590',
    marginTop: '16px',
    textAlign: 'center',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 20px',
    borderBottom: '1px solid #21262d',
    background: 'rgba(13, 17, 23, 0.95)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logoIcon: {
    fontSize: '24px',
    color: '#58a6ff',
  },
  logoText: {
    fontSize: '18px',
    fontWeight: 700,
    background: 'linear-gradient(135deg, #58a6ff 0%, #a371f7 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: '#7d8590',
    background: '#21262d',
    padding: '4px 10px',
    borderRadius: '12px',
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
  },
  settingsBtn: {
    background: 'transparent',
    border: 'none',
    fontSize: '16px',
    cursor: 'pointer',
    padding: '6px',
  },
  clearBtn: {
    background: '#21262d',
    border: '1px solid #30363d',
    color: '#7d8590',
    padding: '6px 12px',
    borderRadius: '6px',
    fontSize: '12px',
    cursor: 'pointer',
  },
  modesBar: {
    display: 'flex',
    gap: '8px',
    padding: '12px 20px',
    borderBottom: '1px solid #21262d',
    overflowX: 'auto',
  },
  modeBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    border: '1px solid #30363d',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    whiteSpace: 'nowrap',
  },
  messagesContainer: {
    flex: 1,
    overflow: 'auto',
    padding: '20px',
  },
  welcome: {
    textAlign: 'center',
    padding: '40px 20px',
  },
  welcomeIcon: {
    fontSize: '56px',
    color: '#58a6ff',
    marginBottom: '16px',
  },
  welcomeTitle: {
    fontSize: '28px',
    fontWeight: 700,
    marginBottom: '12px',
    background: 'linear-gradient(135deg, #58a6ff 0%, #a371f7 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  welcomeText: {
    color: '#7d8590',
    fontSize: '15px',
    maxWidth: '450px',
    margin: '0 auto 28px',
    lineHeight: 1.6,
  },
  quickPromptsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '10px',
    maxWidth: '600px',
    margin: '0 auto',
  },
  quickPrompt: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: '#21262d',
    border: '1px solid #30363d',
    borderRadius: '8px',
    padding: '12px 14px',
    color: '#c9d1d9',
    fontSize: '13px',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.15s ease',
  },
  quickPromptIcon: {
    fontSize: '16px',
  },
  message: {
    marginBottom: '16px',
    maxWidth: '85%',
  },
  userMessage: {
    marginLeft: 'auto',
    background: 'linear-gradient(135deg, #1f3d5c 0%, #1a365d 100%)',
    borderRadius: '16px 16px 4px 16px',
    padding: '12px 16px',
  },
  assistantMessage: {
    background: '#161b22',
    border: '1px solid #30363d',
    borderRadius: '16px 16px 16px 4px',
    padding: '12px 16px',
  },
  messageRole: {
    fontSize: '12px',
    color: '#7d8590',
    marginBottom: '8px',
    fontWeight: 500,
  },
  messageContent: {
    fontSize: '14px',
    lineHeight: 1.7,
  },
  codeBlock: {
    background: '#0d1117',
    border: '1px solid #30363d',
    borderRadius: '8px',
    margin: '12px 0',
    overflow: 'hidden',
  },
  codeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: '#161b22',
    padding: '6px 12px',
    borderBottom: '1px solid #30363d',
  },
  codeLang: {
    color: '#7d8590',
    fontSize: '12px',
    fontFamily: 'monospace',
  },
  codePre: {
    margin: 0,
    padding: '14px',
    overflow: 'auto',
    fontSize: '13px',
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
    color: '#e6edf3',
    lineHeight: 1.5,
  },
  copyBtn: {
    background: '#21262d',
    border: '1px solid #30363d',
    color: '#7d8590',
    padding: '4px 10px',
    borderRadius: '4px',
    fontSize: '11px',
    cursor: 'pointer',
  },
  typingIndicator: {
    display: 'flex',
    gap: '4px',
    padding: '8px 0',
  },
  typingDot: {
    width: '8px',
    height: '8px',
    background: '#58a6ff',
    borderRadius: '50%',
    animation: 'pulse 1.4s infinite ease-in-out',
  },
  inputContainer: {
    padding: '16px 20px',
    borderTop: '1px solid #21262d',
    background: 'rgba(13, 17, 23, 0.95)',
  },
  activeModeIndicator: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#21262d',
    padding: '5px 12px',
    borderRadius: '6px',
    fontSize: '12px',
    marginBottom: '12px',
  },
  clearModeBtn: {
    background: 'none',
    border: 'none',
    color: '#7d8590',
    cursor: 'pointer',
    padding: '0 4px',
    fontSize: '16px',
    lineHeight: 1,
  },
  inputWrapper: {
    display: 'flex',
    gap: '10px',
  },
  input: {
    flex: 1,
    background: '#0d1117',
    border: '1px solid #30363d',
    borderRadius: '8px',
    padding: '12px 16px',
    color: '#e6edf3',
    fontSize: '14px',
    outline: 'none',
  },
  sendBtn: {
    background: 'linear-gradient(135deg, #238636 0%, #2ea043 100%)',
    border: 'none',
    borderRadius: '8px',
    width: '44px',
    color: '#fff',
    fontSize: '20px',
    fontWeight: 600,
  },
};
