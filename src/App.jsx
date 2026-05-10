import { useState, useEffect, useCallback, useRef, memo } from 'react'
import { useGoogleLogin, googleLogout } from '@react-oauth/google'
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion'
import Spline from '@splinetool/react-spline'
import { supabase } from './supabase'
import './App.css'

/* ── SVG Icon Components ── */
const Icons = {
  Bolt: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill={color} opacity="0.1" />
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Flame: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" fill={color} opacity="0.08" />
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  ),
  Shield: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill={color} opacity="0.08" />
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
  Brain: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2A5.5 5.5 0 0 0 4 7.5c0 1.28.44 2.46 1.18 3.4A4.49 4.49 0 0 0 4 14.5 4.5 4.5 0 0 0 7.5 19h1A1.5 1.5 0 0 0 10 20.5V22h4v-1.5a1.5 1.5 0 0 0 1.5-1.5h1a4.5 4.5 0 0 0 3.5-4.5c0-1.28-.44-2.46-1.18-3.4A5.48 5.48 0 0 0 20 7.5 5.5 5.5 0 0 0 14.5 2h-5z" fill={color} opacity="0.08" />
      <path d="M12 2v20" />
      <path d="M9.5 2A5.5 5.5 0 0 0 4 7.5c0 1.5.5 2.9 1.4 4A4.5 4.5 0 0 0 8.5 19" />
      <path d="M14.5 2A5.5 5.5 0 0 1 20 7.5c0 1.5-.5 2.9-1.4 4a4.5 4.5 0 0 1-3.1 7.5" />
    </svg>
  ),
  Dna: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 15c6.667-6 13.333 0 20-6" />
      <path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993" />
      <path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993" />
      <path d="M17 6l-2.5-2.5" />
      <path d="M14 8l-1-1" />
      <path d="M7 18l2.5 2.5" />
      <path d="M3.5 14.5l.5.5" />
      <path d="M20 9l.5.5" />
      <path d="M6.5 12.6l1 .9" />
      <path d="M16.5 10.4l1 .9" />
    </svg>
  ),
  Satellite: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 7L9 3 3 9l4 4" />
      <path d="M11 15l4 4 6-6-4-4" />
      <path d="m8 12 4 4" />
      <path d="m5 3-.5.5" />
      <path d="m19 21-.5-.5" />
      <circle cx="4" cy="20" r="2" fill={color} opacity="0.1" />
      <circle cx="4" cy="20" r="2" />
      <path d="M9 19a5 5 0 0 0-5-5" />
      <path d="M12 22a8 8 0 0 0-8-8" />
    </svg>
  ),
  TrendUp: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  ),
  TrendFlat: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="15 8 19 12 15 16" />
    </svg>
  ),
  Settings: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  Google: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  ),
  Cpu: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M15 2v2M15 20v2M9 2v2M9 20v2M20 15h2M2 15h2M20 9h2M2 9h2" />
    </svg>
  ),
  Server: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
      <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
      <line x1="6" y1="6" x2="6" y2="6" />
      <line x1="6" y1="18" x2="6" y2="18" />
    </svg>
  ),
  Activity: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  Database: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  ),
  Zap: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Trash2: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  ),
  Copy: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  Eye: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  EyeOff: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ),
  Check: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Lock: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

/* ── Terminal Typewriter ── */
const TerminalText = memo(({ text, delay = 0, limit = 0 }) => {
  const [displayText, setDisplayText] = useState(text)
  const [isAnimating, setIsAnimating] = useState(true)
  const chars = 'ABCDEFHIJKLMNOPQRSTUVWXYZ0123456789/$_'

  useEffect(() => {
    let iteration = 0
    let interval = null
    const revealStart = limit > 0 ? text.length - limit : 0
    
    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        setDisplayText(
          text.split('')
            .map((char, index) => {
              if (index < revealStart) return char // Keep prefix static
              if (index < revealStart + iteration) return text[index]
              return chars[Math.floor(Math.random() * chars.length)]
            })
            .join('')
        )
        
        if (iteration >= (limit > 0 ? limit : text.length)) {
          clearInterval(interval)
          setIsAnimating(false)
        }
        iteration += 0.2
      }, 40)
    }, delay)

    return () => {
      clearTimeout(timeout)
      clearInterval(interval)
    }
  }, [text, delay, limit])

  return (
    <span className={isAnimating ? 'animating' : ''}>
      {displayText}
    </span>
  )
})

/* ── Isolated Secure Modal ── */
const APIModal = memo(({ modal, onClose, onGenerate, onUnlock, isGenerating }) => {
  const [name, setName] = useState('')
  const [pass, setPass] = useState('')

  if (!modal) return null

  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="modal-content glass-strong"
        initial={{ scale: 0.95, y: 10, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 10, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={e => e.stopPropagation()}
      >
        {modal.type === 'create' ? (
          <div className="modal-inner">
            <h3>Provision New API Credential</h3>
            <p>Set a name and a vault password for this key.</p>
            <div className="input-group">
              <label>Key Name</label>
              <input 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Production Cluster Alpha" 
                autoFocus 
              />
            </div>
            <div className="input-group">
              <label>Vault Password</label>
              <input 
                type="password" 
                value={pass}
                onChange={e => setPass(e.target.value)}
                placeholder="••••••••" 
              />
            </div>
            <div className="modal-actions">
              <button className="btn-outline" onClick={onClose}>Cancel</button>
              <button className="btn-primary" onClick={() => {
                if (pass) onGenerate(name, pass);
                else alert("Password required for vault security");
              }}>
                {isGenerating ? 'Provisioning...' : 'Generate Key'}
              </button>
            </div>
          </div>
        ) : (
          <div className="modal-inner">
            <h3>Unlock API Key</h3>
            <p>Enter the vault password for this credential.</p>
            <div className="input-group">
              <label>Vault Password</label>
              <input 
                type="password" 
                value={pass}
                onChange={e => setPass(e.target.value)}
                placeholder="••••••••" 
                autoFocus 
              />
            </div>
            <div className="modal-actions">
              <button className="btn-outline" onClick={onClose}>Cancel</button>
              <button className="btn-primary" onClick={() => onUnlock(modal.keyId, pass)}>
                Unlock
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
})

/* ── API Sandbox Component ── */
const APISandbox = ({ apiKeys }) => {
  const [endpoint, setEndpoint] = useState('/v1/compute/clusters')
  const [inputKey, setInputKey] = useState('')
  const [response, setResponse] = useState(null)
  const [isExecuting, setIsExecuting] = useState(false)

  const executeRequest = () => {
    setIsExecuting(true)
    setResponse(null)
    
    setTimeout(() => {
      const isValid = apiKeys.some(k => k.key_value === inputKey)
      
      if (isValid) {
        setResponse({
          status: 200,
          data: {
            cluster_id: "hc-alpha-82",
            status: "active",
            nodes: [
              { id: "node-1", type: "H100", utilization: "88%" },
              { id: "node-2", type: "H100", utilization: "92%" }
            ],
            latency: "1.2ms",
            uptime: "99.999%"
          }
        })
      } else {
        setResponse({
          status: 401,
          error: "Unauthorized",
          message: "Invalid or revoked API credential provided."
        })
      }
      setIsExecuting(false)
    }, 800)
  }

  return (
    <div className="api-sandbox glass-strong">
      <div className="sandbox-header">
        <Icons.Zap size={16} color="var(--accent-primary)" />
        <span>LIVE SERVICE SANDBOX</span>
      </div>
      <div className="sandbox-controls">
        <div className="sandbox-field">
          <label>Endpoint</label>
          <select value={endpoint} onChange={e => setEndpoint(e.target.value)}>
            <option>/v1/compute/clusters</option>
            <option>/v1/gpu/allocation</option>
            <option>/v1/telemetry/stream</option>
          </select>
        </div>
        <div className="sandbox-field">
          <label>X-API-KEY</label>
          <input 
            type="text" 
            placeholder="hc_..." 
            value={inputKey} 
            onChange={e => setInputKey(e.target.value)} 
          />
        </div>
        <button className="btn-primary" onClick={executeRequest} disabled={isExecuting}>
          {isExecuting ? 'Requesting...' : 'Execute'}
        </button>
      </div>
      <div className="sandbox-output">
        <div className="output-header">
          <span>Response JSON</span>
          {response && <span className="status-badge">HTTP {response.status}</span>}
        </div>
        <div className="terminal-body">
          {(() => {
            const lines = (response ? JSON.stringify(response, null, 2) : '// Awaiting execution...').split('\n');
            return (
              <>
                <div className="line-numbers">
                  {lines.map((_, i) => (
                    <div key={i} className="line-num">{i + 1}</div>
                  ))}
                </div>
                <pre className="code-content">
                  {lines.join('\n')}
                </pre>
              </>
            );
          })()}
        </div>
      </div>
    </div>
  )
}

/* ── Documentation Hub Component ── */
const DOCS_SECTIONS = [
  { label: 'Get started', id: 'intro' },
  { label: 'Core concepts', id: 'concepts' },
  { label: 'API Reference', id: 'api' },
  { label: 'Guides', id: 'guides' },
]

const DOCS_TOPICS = [
  {
    id: 'auth',
    title: 'AUTHENTICATION',
    icon: Icons.Lock,
    desc: 'Securing your infrastructure gateway with individual vault-protected credentials.',
    content: `All requests to the Hypercentrism Cloud OS must be authenticated using the 'X-API-KEY' header. Your keys are stored in an encrypted vault and require a separate vault password for exposure.`,
    snippets: {
      curl: `curl -X GET "https://api.hypercentrism.cloud/v1/compute/clusters" \\\n  -H "X-API-KEY: hc_your_secret_key"`,
      python: `import requests\n\nheaders = { "X-API-KEY": "hc_..." }\nres = requests.get("https://api.hypercentrism.cloud/v1/compute/clusters", headers=headers)\nprint(res.json())`,
      javascript: `const axios = require('axios');\n\nconst config = {\n  headers: { 'X-API-KEY': 'hc_...' }\n};\n\naxios.get('https://api.hypercentrism.cloud/v1/compute/clusters', config)\n  .then(res => console.log(res.data));`
    }
  },
  {
    id: 'compute',
    title: 'COMPUTE CLUSTERS',
    icon: Icons.Cpu,
    desc: 'Programmatic orchestration of H100 and A100 GPU clusters across global regions.',
    content: `The compute endpoint allows for the dynamic provisioning of bare-metal resources. You can define node counts, GPU types, and network fabrics directly through the API.`,
    snippets: {
      curl: `curl -X POST "https://api.hypercentrism.cloud/v1/compute/clusters" \\\n  -H "X-API-KEY: hc_..." \\\n  -d '{"nodes": 8, "gpu": "H100"}'`,
      python: `res = requests.post(\n  "https://api.hypercentrism.cloud/v1/compute/clusters",\n  headers=headers,\n  json={"nodes": 8, "gpu": "H100"}\n)`,
      javascript: `axios.post('https://api.hypercentrism.cloud/v1/compute/clusters', { nodes: 8, gpu: 'H100' }, config);`
    }
  },
  {
    id: 'gpu',
    title: 'GPU SLICING',
    icon: Icons.Server,
    desc: 'Fine-grained partitioning of physical GPU memory and processing cores.',
    content: `Slice individual physical GPUs into virtual instances. This is essential for maximizing utilization across inference and training workloads.`,
    snippets: {
      curl: `curl -X POST "https://api.hypercentrism.cloud/v1/gpu/allocation" \\\n  -H "X-API-KEY: hc_..." \\\n  -d '{"gpu_id": "gpu-01", "slice": "20G"}'`,
      python: `res = requests.post(\n  "https://api.hypercentrism.cloud/v1/gpu/allocation",\n  headers=headers,\n  json={"gpu_id": "gpu-01", "slice": "20G"}\n)`,
      javascript: `axios.post('/v1/gpu/allocation', { gpu_id: 'gpu-01', slice: '20G' }, config);`
    }
  }
]

const BUILD_PATHS = [
  {
    title: 'REST API',
    desc: 'Build with synchronous HTTP-based requests for maximum compatibility and flexibility.',
    icon: Icons.Server,
    action: 'Start with REST'
  },
  {
    title: 'gRPC Streaming',
    desc: 'Build high-performance services with bidirectional streams and multiplexing support.',
    icon: Icons.Activity,
    action: 'Start with gRPC'
  }
]

const QUICK_START_GUIDES = [
  {
    title: 'Read and generate text',
    desc: 'Use the API to prompt and generate text completions.',
    icon: Icons.Zap
  },
  {
    title: 'Provision GPU Clusters',
    desc: 'Orchestrate heterogeneous compute resources in minutes.',
    icon: Icons.Cpu
  },
  {
    title: 'Setup SOC 2 compliance',
    desc: 'Enable continuous monitoring and automated evidence collection.',
    icon: Icons.Shield
  },
  {
    title: 'Monitor infrastructure',
    desc: 'Real-time observability with autonomous remediation.',
    icon: Icons.Activity
  },
  {
    title: 'Manage datasets',
    desc: 'Create and manage privacy-safe synthetic data.',
    icon: Icons.Database
  },
  {
    title: 'Deploy agents',
    desc: 'Build and deploy autonomous AI agents at scale.',
    icon: Icons.Brain
  }
]

const DocumentationHub = () => {
  const [activeTopic, setActiveTopic] = useState('auth')
  const [activeLang, setActiveLang] = useState('curl')
  
  const topic = DOCS_TOPICS.find(t => t.id === activeTopic) || DOCS_TOPICS[0]

  return (
    <div className="docs-hub-enhanced">
      <div className="docs-sidebar-enhanced">
        {/* Topic Navigation */}
        <div className="docs-nav-section">
          <span className="docs-section-label">API Endpoints</span>
          {DOCS_TOPICS.map(t => {
            const IconComp = t.icon || Icons.Activity
            return (
              <button 
                key={t.id} 
                className={`docs-nav-btn ${activeTopic === t.id ? 'active' : ''}`}
                onClick={() => setActiveTopic(t.id)}
              >
                <IconComp size={14} />
                <span>{t.title}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="docs-main-enhanced">
        {/* Build Paths Section */}
        <div className="docs-intro-section">
          <h3>Getting Started</h3>
          <p className="docs-intro-text">Choose your integration path:</p>
          
          <div className="build-paths">
            <div className="build-paths-grid">
              {BUILD_PATHS.map((path, idx) => {
                const PathIcon = path.icon
                return (
                  <div key={idx} className="build-path-card">
                    <div className="build-path-icon">
                      <PathIcon size={18} color="#6366f1" />
                    </div>
                    <h4>{path.title}</h4>
                    <p>{path.desc}</p>
                    <button className="build-path-action">{path.action}</button>
                  </div>
                )
              })}
            </div>
          </div>

          <h3 style={{ marginTop: '50px' }}>Quick Start Guides</h3>
          <div className="quick-start-grid">
            {QUICK_START_GUIDES.map((guide, idx) => {
              const GuideIcon = guide.icon
              return (
                <div key={idx} className="quick-start-card">
                  <div className="quick-start-icon">
                    <GuideIcon size={20} color="#888888" />
                  </div>
                  <h4>{guide.title}</h4>
                  <p>{guide.desc}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* API Documentation Section */}
        <div className="docs-content-enhanced">
          <div className="docs-header">
            <h3>{topic.title}</h3>
            <p>{topic.desc}</p>
          </div>
          <div className="docs-body">
            <div className="docs-text">{topic.content}</div>
            <div className="docs-code-module">
              <div className="code-lang-tabs">
                {['curl', 'python', 'javascript'].map(l => (
                  <button 
                    key={l} 
                    className={activeLang === l ? 'active' : ''}
                    onClick={() => setActiveLang(l)}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
              <div className="docs-code-window">
                <pre><code>{topic.snippets?.[activeLang] || '// Snippet not available'}</code></pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Magnetic Wrapper ── */
function MagneticButton({ children, className, onClick, style = {} }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.1 })
  const springY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.1 })

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e
    const { left, top, width, height } = ref.current.getBoundingClientRect()
    const centerX = left + width / 2
    const centerY = top + height / 2
    const distanceX = clientX - centerX
    const distanceY = clientY - centerY

    if (Math.abs(distanceX) < 80 && Math.abs(distanceY) < 80) {
      x.set(distanceX * 0.4)
      y.set(distanceY * 0.4)
    } else {
      x.set(0)
      y.set(0)
    }
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{ ...style, x: springX, y: springY, cursor: 'pointer' }}
    >
      {children}
    </motion.div>
  )
}
const LAYERS = [
  {
    tag: 'LAYER 0',
    name: 'Hardware Abstraction',
    desc: 'Bare-metal orchestration of GPUs, TPUs, and CPUs.',
    color: '#34d399',
    modules: ['PCIe Fabric', 'Vulkan/MLIR', 'NVLink Mesh'],
    Icon: Icons.Cpu
  },
  {
    tag: 'LAYER 1',
    name: 'Virtual Compute Fabric',
    desc: 'Dynamic slicing and partitioning of physical resources.',
    color: '#60a5fa',
    modules: ['vGPU Manager', 'Mem-Pool v2', 'Fabric Slicing'],
    Icon: Icons.Server
  },
  {
    tag: 'LAYER 2',
    name: 'Global Scheduler (Nexus)',
    desc: 'RL-driven workload placement and load balancing.',
    color: '#a78bfa',
    modules: ['PPO Scheduler', 'Q-Reward Logic', 'Meta-Placer'],
    Icon: Icons.Activity
  },
  {
    tag: 'LAYER 3',
    name: 'Unified Data Plane',
    desc: 'Global namespace for distributed model weights and datasets.',
    color: '#f472b6',
    modules: ['S3-Bridge', 'DirectStorage', 'DRAM Cache'],
    Icon: Icons.Database
  },
  {
    tag: 'LAYER 4',
    name: 'Compliance & Guardrails',
    desc: 'Hard-coded sovereignty and real-time inference filters.',
    color: '#fbbf24',
    modules: ['ABAC Filter', 'mTLS Proxy', 'Audit-Log'],
    Icon: Icons.Shield
  },
  {
    tag: 'LAYER 5',
    name: 'Autonomous Operations',
    desc: 'Self-healing agents and predictive maintenance.',
    color: '#f87171',
    modules: ['Heal-Net', 'Drift Detector', 'Autoscaler'],
    Icon: Icons.Zap
  }
]

const METRICS = [
  { Icon: Icons.Bolt, iconColor: '#6366f1', value: '98.7%', label: 'Cluster Utilization', trend: '+12.3%', up: true, bg: 'rgba(99,102,241,0.12)' },
  { Icon: Icons.Flame, iconColor: '#f43f5e', value: '2.4M', label: 'Tokens/sec Throughput', trend: '+18.7%', up: true, bg: 'rgba(244,63,94,0.12)' },
  { Icon: Icons.Shield, iconColor: '#34d399', value: '100%', label: 'Compliance Score', trend: 'Stable', up: false, bg: 'rgba(52,211,153,0.12)' },
  { Icon: Icons.Brain, iconColor: '#a78bfa', value: '1.2T', label: 'Parameters Orchestrated', trend: '+340B', up: true, bg: 'rgba(139,92,246,0.12)' },
]

const SAAS_PRODUCTS = [
  {
    Icon: Icons.Bolt,
    name: 'NexusCloud',
    subtitle: 'GPU Scheduling SaaS',
    desc: 'RL-powered GPU scheduling that replaces static SLURM/K8s with learned policies. Continuously optimizes for throughput, cost, and SLO compliance.',
    features: ['30% → 75%+ utilization lift', 'Multi-vendor GPU support', 'Preemption & live migration', 'What-if scenario simulator'],
    tam: '$4.2B',
    accent: '#6366f1',
  },
  {
    Icon: Icons.Shield,
    name: 'ShieldBase',
    subtitle: 'Compliance SaaS',
    desc: 'Continuous AI compliance monitoring with automated evidence collection. SOC 2, GDPR, EU AI Act, HIPAA, FedRAMP — all in one platform.',
    features: ['Real-time policy enforcement', 'Automated audit evidence', 'ML-based risk scoring', 'Sovereign-aware controls'],
    tam: '$2.8B',
    accent: '#34d399',
  },
  {
    Icon: Icons.Dna,
    name: 'GenesisPlatform',
    subtitle: 'Synthetic Data SaaS',
    desc: 'Privacy-safe synthetic data with mathematical guarantees. Tabular, text, image, and time-series generation with (ε,δ)-differential privacy.',
    features: ['(ε,δ)-DP certificates', '>90% ML utility fidelity', 'MIA resistance testing', 'Schema-aware generation'],
    tam: '$1.6B',
    accent: '#fbbf24',
  },
  {
    Icon: Icons.Satellite,
    name: 'Sentinel',
    subtitle: 'Infra Monitoring SaaS',
    desc: 'AI-native infrastructure observability with autonomous remediation. Understands training dynamics, GPU thermals, and collective communication patterns.',
    features: ['100ms GPU telemetry', 'Root-cause analysis', 'Auto-remediation engine', 'Training convergence alerts'],
    tam: '$3.1B',
    accent: '#f43f5e',
  },
]

const API_ENDPOINTS = [
  { endpoint: '/v1/compute/clusters', protocol: 'gRPC', badge: 'grpc', auth: 'mTLS', purpose: 'Orchestrate distributed GPU clusters' },
  { endpoint: '/v1/gpu/allocation', protocol: 'REST', badge: 'rest', auth: 'Bearer', purpose: 'Reserve and partition compute slices' },
  { endpoint: '/v1/storage/volumes', protocol: 'gRPC', badge: 'grpc', auth: 'mTLS', purpose: 'Manage global dataset namespaces' },
  { endpoint: '/v1/network/warp', protocol: 'gRPC', badge: 'grpc', auth: 'mTLS', purpose: 'Optimize multi-region mesh topology' },
  { endpoint: '/v1/identity/vault', protocol: 'REST', badge: 'rest', auth: 'Bearer', purpose: 'Manage secure API credentials' },
  { endpoint: '/v1/telemetry/stream', protocol: 'OTel', badge: 'otel', auth: 'mTLS', purpose: 'Real-time infrastructure metrics' },
  { endpoint: '/v1/audit/logs', protocol: 'REST', badge: 'rest', auth: 'Bearer', purpose: 'Query immutable OS action stream' },
]

/* ── Connector SVG ── */
function Connector() {
  return (
    <div className="arch-connector">
      <svg width="2" height="20" viewBox="0 0 2 20">
        <line x1="1" y1="0" x2="1" y2="20" stroke="#6366f1" strokeWidth="2" strokeDasharray="4 4">
          <animate attributeName="stroke-dashoffset" from="0" to="-20" dur="1.5s" repeatCount="indefinite" />
        </line>
      </svg>
    </div>
  )
}

/* ── Animated Counter ── */
function AnimatedValue({ value }) {
  const [display, setDisplay] = useState(value)
  useEffect(() => {
    setDisplay(value)
  }, [value])
  return <span className="metric-value">{display}</span>
}


/* ── Main App ── */
export default function App() {
  const [scrolled, setScrolled] = useState(false)
  // Initialize from localStorage
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hc_user')
    return saved ? JSON.parse(saved) : null
  })
  const [view, setView] = useState('dashboard') // 'dashboard' or 'docs'
  const [apiKeys, setApiKeys] = useState([])
  const [visibleKeys, setVisibleKeys] = useState(new Set())
  const [copiedId, setCopiedId] = useState(null)
  const [modal, setModal] = useState(null) 
  const [isGenerating, setIsGenerating] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  // Persist to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('hc_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('hc_user')
    }
  }, [user])

  useEffect(() => {
    const onMouseMove = (e) => setMousePos({ x: e.clientX, y: e.clientY })
    window.addEventListener('mousemove', onMouseMove)
    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [])


  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        })
        const data = await res.json()
        
        const userData = {
          id: data.sub,
          name: data.name,
          email: data.email,
          avatar: data.picture,
          role: 'Cloud Developer',
          last_login: new Date().toISOString()
        }

        // 1. Show user in UI immediately
        setUser(userData)

        // 2. Sync with Supabase in background
        try {
          await supabase
            .from('profiles')
            .upsert(userData, { onConflict: 'id' })
        } catch (dbErr) {
          console.error('Background DB Sync failed:', dbErr)
        }
      } catch (err) {
        console.error('Failed to fetch user info:', err)
      }
    },
    onError: (error) => console.log('Login Failed:', error)
  })

  const handleLogout = () => {
    googleLogout()
    setUser(null)
  }

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;

    const offset = 80;
    const targetPosition = el.getBoundingClientRect().top + window.pageYOffset - offset;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const run = ease(timeElapsed, startPosition, distance, 600);
      window.scrollTo(0, run);
      if (timeElapsed < 600) requestAnimationFrame(animation);
    }

    function ease(t, b, c, d) {
      t /= d / 2;
      if (t < 1) return (c / 2) * t * t + b;
      t--;
      return (-c / 2) * (t * (t - 2) - 1) + b;
    }

    requestAnimationFrame(animation);
    window.history.pushState(null, '', `#${id}`);
  };

  useEffect(() => {
    if (user && view === 'dashboard') {
      fetchApiKeys()
    }
  }, [user, view])

  const fetchApiKeys = async () => {
    if (!user) return
    const { data, error } = await supabase
      .from('api_keys')
      .select('*')
      .eq('user_id', user.id)
    if (!error) setApiKeys(data)
  }

  const generateApiKey = async (name, password) => {
    if (!user) return
    setIsGenerating(true)
    const newKey = `hc_${Math.random().toString(36).substring(2, 15)}_${Math.random().toString(36).substring(2, 15)}`
    
    const { data, error } = await supabase
      .from('api_keys')
      .insert([
        { 
          user_id: user.id, 
          key_name: name || `Key ${apiKeys.length + 1}`, 
          key_value: newKey,
          key_password: password // In production, this should be hashed
        }
      ])
      .select()

    if (!error) {
      setApiKeys([...apiKeys, data[0]])
      setModal(null)
    }
    setIsGenerating(false)
  }

  const unlockKey = (id, password) => {
    const target = apiKeys.find(k => k.id === id)
    if (target && target.key_password === password) {
      const next = new Set(visibleKeys)
      next.add(id)
      setVisibleKeys(next)
      setModal(null)
    } else {
      alert("Invalid Vault Password")
    }
  }
  const deleteApiKey = async (id) => {
    const { error } = await supabase
      .from('api_keys')
      .delete()
      .eq('id', id)
    if (!error) {
      setApiKeys(apiKeys.filter(k => k.id !== id))
    }
  }

  const toggleKeyVisibility = (id) => {
    if (visibleKeys.has(id)) {
      const next = new Set(visibleKeys)
      next.delete(id)
      setVisibleKeys(next)
    } else {
      setModal({ type: 'unlock', keyId: id })
    }
  }

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <>
      <div className="app-bg" />
      <div className="app-content">

        {/* ── Navbar ── */}
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
          <a href="#" className="nav-brand" onClick={(e) => { 
            e.preventDefault(); 
            const startPosition = window.pageYOffset;
            const distance = -startPosition;
            let startTime = null;
            function animation(currentTime) {
              if (startTime === null) startTime = currentTime;
              const timeElapsed = currentTime - startTime;
              const run = ease(timeElapsed, startPosition, distance, 600);
              window.scrollTo(0, run);
              if (timeElapsed < 600) requestAnimationFrame(animation);
            }
            function ease(t, b, c, d) {
              t /= d / 2;
              if (t < 1) return (c / 2) * t * t + b;
              t--;
              return (-c / 2) * (t * (t - 2) - 1) + b;
            }
            requestAnimationFrame(animation);
            window.history.pushState(null, '', '/');
          }}>
            <div className="nav-logo">H</div>
            <div className="nav-title">Hyper<span>centrism</span></div>
          </a>
          <ul className="nav-links">
            <li><a href="#hero" onClick={(e) => { e.preventDefault(); setView('dashboard'); scrollToSection(e, 'hero'); }}>Dashboard</a></li>
            <li><a href="#architecture" onClick={(e) => scrollToSection(e, 'architecture')}>Architecture</a></li>
            <li><a href="#metrics" onClick={(e) => scrollToSection(e, 'metrics')}>Telemetry</a></li>
            <li><a href="#products" onClick={(e) => scrollToSection(e, 'products')}>Products</a></li>
            <li><a href="#api" onClick={(e) => scrollToSection(e, 'api')}>API</a></li>
            <li><a href="#docs" onClick={(e) => { e.preventDefault(); setView('docs'); }}>Docs</a></li>
            {!user ? (
              <li>
                <button className="nav-cta google-btn" onClick={() => login()}>
                  <Icons.Google />
                  Log in
                </button>
              </li>
            ) : (
              <li><button className="nav-cta logout-btn" onClick={handleLogout}>Log out</button></li>
            )}
          </ul>
        </nav>

        {/* ── Main Content Area ── */}
        {view === 'dashboard' ? (
          <>
            {/* ── Hero ── */}
            <section className="hero" id="hero">
          <div className="hero-container">
            <div className="hero-text">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <div className="hero-badge">
                  <span className="dot" />
                  AI-First Cloud Infrastructure OS
                </div>
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
              >
                The Operating System<br />for AI Infrastructure
              </motion.h1>
              <motion.p 
                className="hero-sub"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                Orchestrate heterogeneous compute — GPUs, TPUs, CPUs, custom silicon — across
                hybrid cloud, edge, and sovereign environments with RL-driven scheduling,
                built-in compliance, and self-healing agents.
              </motion.p>
              <div className="hero-actions">
                <MagneticButton 
                  className="btn-primary" 
                  onClick={(e) => scrollToSection(e, 'architecture')}
                >
                  Explore Architecture
                </MagneticButton>
                <a href="#api" className="btn-outline" onClick={(e) => scrollToSection(e, 'api')} style={{ textDecoration: 'none', display: 'inline-block' }}>
                  View Documentation
                </a>
              </div>
            </div>

            <motion.div 
              className="hero-visual"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
            >
              <Spline scene="https://prod.spline.design/NYb9CX7GtNO3B5oq/scene.splinecode" />
              {/* Invisible mask to hide the watermark while maintaining true-black integration */}
              <div className="spline-mask" />
            </motion.div>
          </div>

          <div className="stats-bar animate-in delay-4">
            {[
              ['6', 'Abstraction Layers'],
              ['5+', 'Vendor Backends'],
              ['9', 'API Surfaces'],
              ['4', 'SaaS Products'],
            ].map(([val, label]) => (
              <div key={label} className="stat-item">
                <div className="stat-value">{val}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Architecture ── */}
        <section className="section" id="architecture">
          <div className="section-label animate-in">
            <span className="line" />ARCHITECTURE
          </div>
          <h2 className="section-title animate-in delay-1">Layered Architecture Blueprint</h2>
          <p className="section-desc animate-in delay-2">
            Six purpose-built layers — from bare-metal device abstraction to autonomous
            self-healing — each with clearly defined interfaces, dependencies, and APIs.
          </p>

          <motion.div 
            className="layer-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
              }
            }}
          >
            {LAYERS.map((layer, i) => (
              <motion.div
                key={layer.tag}
                layout
                variants={{
                  hidden: { scale: 0.9, opacity: 0 },
                  visible: { 
                    scale: 1, 
                    opacity: 1,
                    transition: { type: 'spring', stiffness: 200, damping: 20 }
                  }
                }}
                className="layer-card"
              >
                <div className="layer-icon-wrapper">
                  <layer.Icon size={20} color="#FFFFFF" />
                </div>
                <div className="layer-info">
                  <h3>{layer.name}</h3>
                  <p>{layer.desc}</p>
                </div>
                <div className="layer-badge">{layer.tag}</div>
              </motion.div>
            ))}
          </motion.div>
        </section>

            <section className="section" id="docs">
              <div className="section-label">DEVELOPER PROTOCOLS</div>
              <h2 className="section-title">Integration Knowledge Base</h2>
              <p className="section-desc">
                Everything you need to integrate Hypercentrism Cloud OS into your 
                private orchestration stack. Use the protocols below to automate your hardware.
              </p>
              <DocumentationHub />
            </section>

            {/* ── SaaS Products ── */}
            <section className="section" id="products">
              <div className="section-label animate-in">
                <span className="line" />SAAS PORTFOLIO
              </div>
              <h2 className="section-title animate-in delay-1">Four Products, One Platform</h2>
              <p className="section-desc animate-in delay-2">
                Each layer of Hypercentrism powers a standalone SaaS product — from GPU
                scheduling to compliance automation to synthetic data generation.
              </p>

              <div className="saas-grid">
                {SAAS_PRODUCTS.map((p, i) => (
                  <div
                    key={p.name}
                    className={`saas-card animate-in delay-${i + 1}`}
                    style={{ '--card-accent': p.accent }}
                  >
                    <div className="saas-card-icon" style={{ background: `${p.accent}18` }}>
                      <p.Icon size={26} color={p.accent} />
                    </div>
                    <h3>{p.name}</h3>
                    <div className="subtitle">{p.subtitle}</div>
                    <p>{p.desc}</p>
                    <ul className="saas-card-features">
                      {p.features.map(f => <li key={f}>{f}</li>)}
                    </ul>
                    <div className="saas-tam">
                      TAM (2027 est.) — <strong>{p.tam}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ── API Keys & Management ── */}
            <section className="section" id="api">
              <div className="section-label">ACCESS CREDENTIALS</div>
              <h2 className="section-title">Programmatic Control Plane</h2>
              <div className="provisioning-container glass">
                <div className="provisioning-header">
                  <p>Generate high-performance API keys to orchestrate compute via gRPC or REST.</p>
                  <button 
                    className="btn-primary" 
                    onClick={() => setModal({ type: 'create' })}
                    disabled={isGenerating || !user}
                  >
                    {isGenerating ? 'Provisioning...' : '+ New API Key'}
                  </button>
                </div>
                
                {user ? (
                  <div className="keys-list">
                    {apiKeys.length === 0 ? (
                      <div className="empty-keys">No active API credentials.</div>
                    ) : (
                      apiKeys.map(key => {
                        const isVisible = visibleKeys.has(key.id)
                        return (
                          <div key={key.id} className="key-item">
                            <div className="key-info">
                              <span className="key-name">{key.key_name}</span>
                              <div className="key-value-wrapper">
                                <code className="key-value">
                                  {isVisible ? key.key_value : `${key.key_value.substring(0, 8)}••••••••••••••••`}
                                </code>
                                <div className="key-actions">
                                  <button 
                                    className="btn-icon-tiny" 
                                    onClick={() => toggleKeyVisibility(key.id)}
                                    title={isVisible ? "Hide Key" : "Reveal Key"}
                                  >
                                    {isVisible ? <Icons.EyeOff size={14} /> : <Icons.Eye size={14} />}
                                  </button>
                                  <button 
                                    className="btn-icon-tiny" 
                                    onClick={() => copyToClipboard(key.key_value, key.id)}
                                    title="Copy to Clipboard"
                                  >
                                    <AnimatePresence mode="wait">
                                      {copiedId === key.id ? (
                                        <motion.div
                                          key="check"
                                          initial={{ scale: 0.5, opacity: 0 }}
                                          animate={{ scale: 1, opacity: 1 }}
                                          exit={{ scale: 0.5, opacity: 0 }}
                                        >
                                          <Icons.Check size={14} color="var(--accent-emerald)" />
                                        </motion.div>
                                      ) : (
                                        <motion.div
                                          key="copy"
                                          initial={{ scale: 0.5, opacity: 0 }}
                                          animate={{ scale: 1, opacity: 1 }}
                                          exit={{ scale: 0.5, opacity: 0 }}
                                        >
                                          <Icons.Copy size={14} />
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </button>
                                </div>
                              </div>
                            </div>
                            <button className="btn-icon-delete" onClick={() => deleteApiKey(key.id)} title="Revoke Key">
                              <Icons.Trash2 size={16} />
                            </button>
                          </div>
                        )
                      })
                    )}
                  </div>
                ) : (
                  <div className="login-gate">Log in to manage API credentials.</div>
                )}
              </div>
            </section>

            {/* ── API Infrastructure Control ── */}
            <section className="section api-section" id="api">
              <div className="section-label">API INFRASTRUCTURE CONTROL</div>
              <h2 className="section-title">Direct Programmable Gateway</h2>
              <p className="section-desc">
                Every layer exposes versioned gRPC and REST endpoints with mTLS authentication.
              </p>

              <div className="api-table-wrapper">
                <table className="api-table">
                  <thead>
                    <tr>
                      <th>Endpoint</th>
                      <th>Protocol</th>
                      <th>Auth</th>
                      <th>Purpose</th>
                    </tr>
                  </thead>
                  <tbody>
                    {API_ENDPOINTS.map((a, i) => (
                      <motion.tr key={a.endpoint} layout>
                        <td>
                          <span className="api-endpoint">
                            <TerminalText text={a.endpoint} delay={i * 100} limit={5} />
                          </span>
                        </td>
                        <td>
                          <span className={`api-badge badge-${a.badge}`}>
                            <TerminalText text={a.protocol} delay={i * 100 + 200} limit={5} />
                          </span>
                        </td>
                        <td><TerminalText text={a.auth} delay={i * 100 + 400} limit={5} /></td>
                        <td><TerminalText text={a.purpose} delay={i * 100 + 600} limit={5} /></td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="sandbox-spacer" />
              <APISandbox apiKeys={apiKeys} />
            </section>

            {/* ── Audit Logs & Region Status ── */}
            <section className="section">
              <div className="dual-grid">
                <div className="log-container glass">
                  <div className="header-small">REAL-TIME AUDIT STREAM</div>
                  <div className="audit-logs">
                    {[
                      'GPU_CLUSTER_ALPHA: Rescheduling workload batch #829',
                      'HYPER_VISOR: Memory pressure detected in US-EAST-1',
                      'OAUTH_ENGINE: Identity sync successful for sub_821',
                      'NETWORK: WarpNet topology optimized (latency -4ms)',
                      'SECURITY: New API credential provisioned for dev_admin',
                    ].map((log, i) => (
                      <div key={i} className="log-entry">
                        <span className="log-time">[{new Date().toLocaleTimeString()}]</span>
                        <TerminalText text={log} delay={i * 200} limit={7} />
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="regions-container glass">
                  <div className="header-small">PLANETARY NODE STATUS</div>
                  <div className="regions-list">
                    {['US-East', 'EU-West', 'AP-South', 'SA-East'].map(region => (
                      <div key={region} className="region-item">
                        <div className="status-indicator online" />
                        <span>{region} Cloud Region</span>
                        <span className="status-label">Operational</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="section docs-view">
            <div className="docs-container glass">
              <div className="docs-sidebar">
                <button onClick={() => setView('dashboard')} className="btn-back">← Back to Dashboard</button>
                <div className="docs-nav">
                  <div className="nav-group">Introduction</div>
                  <div className="nav-group active">Authentication</div>
                  <div className="nav-group">Provisioning API</div>
                  <div className="nav-group">Infrastructure Hooks</div>
                </div>
              </div>
              <div className="docs-content">
                <h1>Infrastructure Documentation</h1>
                <p className="lead">Hypercentrism provides a unified abstraction layer for the next generation of AI compute.</p>
                
                <div className="doc-section">
                  <h2>Authenticating via API</h2>
                  <p>To interact with the Hypercentrism Cloud OS programmatically, you must include your production API key in the `Authorization` header of every request.</p>
                  <pre className="code-block">
                    {`curl -X GET "https://api.hypercentrism.com/v1/clusters" \\
  -H "Authorization: Bearer YOUR_API_KEY"`}
                  </pre>
                </div>

                <div className="doc-section">
                  <h2>Orchestration Layers</h2>
                  <p>Our stack is divided into six critical layers, from the physical Silicon Abstraction to the logical Identity Plane. Each layer is accessible via gRPC or REST protocols.</p>
                </div>
              </div>
      </div>
          </section>
        )}

        {/* ── Footer ── */}
        <footer className="footer">
          <div className="footer-brand">Hyper<span>centrism</span></div>
          <p className="footer-text">AI-First Cloud Infrastructure OS — Orchestrate Everything</p>
          <ul className="footer-links">
            <li><a href="#architecture" onClick={(e) => scrollToSection(e, 'architecture')}>Architecture</a></li>
            <li><a href="#metrics" onClick={(e) => scrollToSection(e, 'metrics')}>Metrics</a></li>
            <li><a href="#products" onClick={(e) => scrollToSection(e, 'products')}>Products</a></li>
            <li><a href="#api" onClick={(e) => scrollToSection(e, 'api')}>API Reference</a></li>
          </ul>
        </footer>

        {/* ── Realistic Overlay Elements ── */}
        <div className="noise-overlay" />
        <div 
          className="grid-overlay" 
          style={{ 
            maskImage: `radial-gradient(circle 200px at ${mousePos.x}px ${mousePos.y}px, black, transparent)`,
            WebkitMaskImage: `radial-gradient(circle 200px at ${mousePos.x}px ${mousePos.y}px, black, transparent)` 
          }} 
        />

        {/* ── Modals Layer ── */}
        <AnimatePresence>
          {modal && (
            <APIModal 
              modal={modal}
              onClose={() => setModal(null)}
              onGenerate={generateApiKey}
              onUnlock={unlockKey}
              isGenerating={isGenerating}
            />
          )}
        </AnimatePresence>

        {/* ── User Profile Widget ── */}
        {user && (
          <motion.div 
            className="user-widget"
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
          >
            <div className="user-avatar-wrapper">
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="user-avatar" 
                referrerPolicy="no-referrer"
              />
              <div className="user-status-dot" />
            </div>
            <div className="user-info">
              <div className="user-name">{user.name}</div>
              <div className="user-role">{user.role}</div>
            </div>
            <button className="user-settings-btn" title="Account Settings">
              <Icons.Settings size={18} color="#888888" />
            </button>
          </motion.div>
        )}
      </div>
    </>
  )
}
