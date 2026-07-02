/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Github, 
  Send, 
  Mail, 
  Terminal as TerminalIcon, 
  ExternalLink, 
  ArrowUpRight, 
  Cpu, 
  Layers, 
  Code2, 
  Play, 
  Server, 
  Smartphone, 
  ShieldCheck, 
  Sparkles,
  Search,
  Globe,
  Database,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  MapPin,
  Clock,
  Compass,
  Command,
  Plus,
  Minus,
  Maximize2,
  Lock,
  Eye,
  MessageSquare
} from 'lucide-react';
import { 
  getProjects, 
  incrementProjectViews, 
  addProject, 
  sendContactMessage, 
  subscribeToMessages, 
  subscribeToProjects,
  UserMessage,
  MINIMALIST_IMAGES
} from './firebase';
import { ProjectsPage } from './components/ProjectsPage';
import { CertificatesPage } from './components/CertificatesPage';

// ==========================================
// TYPES & DATA STRUCTURES
// ==========================================

interface Project {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  category: 'TELEGRAM BOT' | 'DEFI & WEB3' | 'BACKEND ENGINE';
  description: string;
  pricing: {
    uzb: string;
    usd: string;
  };
  techStack: string[];
  specs: { label: string; value: string }[];
  accent: string;
  views?: number;
  createdAt?: number;
  image?: string;
}

const PROJECTS_DATA: Project[] = [
  {
    id: 'trade-bot',
    num: '01',
    title: 'ABLAZE TRADE ENGINE',
    subtitle: 'Algorithmic Webhook Signal & Trading Telegram Bot',
    category: 'TELEGRAM BOT',
    description: 'A professional, high-frequency cryptocurrency signals and direct execution bot. Powered by asynchronous Python (Aiogram), Redis caching, and real-time Binance WebSocket APIs. Features secure encrypted API key storage, custom indicator calculators (RSI, MACD), and automatic risk-management thresholds.',
    pricing: {
      uzb: '12,000,000',
      usd: '980'
    },
    techStack: ['Python', 'Aiogram', 'Redis', 'Binance API', 'WebSockets', 'Docker'],
    specs: [
      { label: 'Latency', value: '45ms execution' },
      { label: 'Uptime', value: '99.98% monitored' },
      { label: 'DB Layer', value: 'PostgreSQL + Redis' }
    ],
    accent: '#000000'
  },
  {
    id: 'web3-swap',
    num: '02',
    title: 'LIQUID ROUTER V4',
    subtitle: 'DeFi Liquidity Pool Mempool Listener & Arbitrage Exec',
    category: 'DEFI & WEB3',
    description: 'An architectural Web3 execution suite that monitors pending transaction mempools on Ethereum & BNB Chain. Implements Dijkstra’s shortest-path algorithm client-side to calculate multi-hop token swaps across decentralized exchanges (Uniswap, PancakeSwap), optimizing price impact and preventing front-running.',
    pricing: {
      uzb: '24,000,000',
      usd: '1,950'
    },
    techStack: ['TypeScript', 'Ethers.js', 'Solidity', 'GraphQL', 'Infura API', 'NodeJS'],
    specs: [
      { label: 'Slippage', value: '< 0.05% optimized' },
      { label: 'Mempool Scan', value: '300ms polling' },
      { label: 'Gas Optimization', value: 'Saved 25% on average' }
    ],
    accent: '#000000'
  },
  {
    id: 'core-backend',
    num: '03',
    title: 'ORION APIS ENGINE',
    subtitle: 'Ultra-fast gRPC Server & Session Manager Layer',
    category: 'BACKEND ENGINE',
    description: 'A cloud-native high-throughput backend architecture built to scale to millions of concurrent requests. Built with microservices, offering strict OAuth2 authentication, Redis-backed rate limiting (Token Bucket algorithm), real-time PromQL performance metrics, and structured JSON-logging pipelines.',
    pricing: {
      uzb: '16,000,000',
      usd: '1,300'
    },
    techStack: ['Golang', 'gRPC / Protocol Buffers', 'PostgreSQL', 'Redis', 'Prometheus', 'Grafana'],
    specs: [
      { label: 'Requests/sec', value: '18,500 continuous' },
      { label: 'Avg Latency', value: '1.8ms per route' },
      { label: 'Rate Limiting', value: 'Strict Token-Bucket' }
    ],
    accent: '#000000'
  }
];

// ==========================================
// SYSTEM LOGS PRESETS (for Terminal / Log section)
// ==========================================
const INITIAL_SYSTEM_LOGS = [
  'SYSTEM: Initializing Ablaze Core v3.4.1-build-2026...',
  'ENV: Node runtime active on Port 3000 (Forwarded)',
  'SECURE: SSH Connection established from Namangan, Uzbekistan [41.0011° N, 71.6683° E]',
  'CORE: Database clusters connected [PostgreSQL / Redis Cache]',
  'BOTS: Telegram Webhook engine listening on path "/api/v3/telegram-webhook"',
  'WEB3: RPC Nodes connected to Mainnets [ETH, BSC, SOL]',
  'INFO: System loaded. Welcome back, Admin. Type help for commands.'
];

export default function App() {
  // Navigation & Interactive UI States
  const [projects, setProjects] = useState<Project[]>(PROJECTS_DATA);
  const [activeProjectTab, setActiveProjectTab] = useState<string>('trade-bot');
  const [gridOverlay, setGridOverlay] = useState<boolean>(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [timeUtc, setTimeUtc] = useState<string>('00:00:00 UTC');
  const [timeNamangan, setTimeNamangan] = useState<string>('00:00:00 UZT');
  const [currentView, setCurrentView] = useState<'home' | 'projects' | 'certificates'>('home');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  
  // Admin Gateway States
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [passcodeAttempt, setPasscodeAttempt] = useState<string>('');
  const [passcodeError, setPasscodeError] = useState<string>('');
  const [messages, setMessages] = useState<UserMessage[]>([]);

  // New Project Form State
  const [newProj, setNewProj] = useState({
    id: '',
    num: '',
    title: '',
    subtitle: '',
    category: 'TELEGRAM BOT' as 'TELEGRAM BOT' | 'DEFI & WEB3' | 'BACKEND ENGINE',
    description: '',
    priceUzb: '',
    priceUsd: '',
    techStack: '',
    imageUrl: '',
    spec1Label: '',
    spec1Value: '',
    spec2Label: '',
    spec2Value: '',
    spec3Label: '',
    spec3Value: '',
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  // Dynamic Custom Project Emulator State
  const [customLogs, setCustomLogs] = useState<string[]>([
    'Sandbox telemetry system initialised.',
    'Ready for diagnostic command signals.'
  ]);
  
  // Custom interactive emulators state
  // 1. Telegram Bot Emulator State
  const [tgChatHistory, setTgChatHistory] = useState([
    { sender: 'bot', text: '👋 Welcome to Ablaze Crypto Engine. Send /price <symbol> or select a quick option.' }
  ]);
  const [tgInput, setTgInput] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);

  // 2. DeFi Swap Emulator State
  const [swapFromAmount, setSwapFromAmount] = useState('1.0');
  const [swapToAmount, setSwapToAmount] = useState('3245.50');
  const [swapTokenFrom, setSwapTokenFrom] = useState('ETH');
  const [swapTokenTo, setSwapTokenTo] = useState('USDT');
  const [swapSlippage, setSwapSlippage] = useState('0.1');
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapLogs, setSwapLogs] = useState<string[]>([
    'Swap Engine ready.',
    'Liquidity check complete across Uniswap, Sushiswap & Balancer.',
    'Current Gas Price: 18 Gwei.'
  ]);

  // 3. Backend metrics state
  const [sysCpu, setSysCpu] = useState(12.4);
  const [sysRam, setSysRam] = useState(14.8);
  const [sysRequests, setSysRequests] = useState(140);
  const [backendLogs, setBackendLogs] = useState<string[]>([
    '[2026-06-27 07:49:15] [INFO] HTTP Server started on :8080',
    '[2026-06-27 07:49:16] [INFO] Database connection verified (12ms pools)',
    '[2026-06-27 07:49:18] [INFO] Redis cluster synchronized: 1,420 cached keys active'
  ]);
  const [isSimulatingSpike, setIsSimulatingSpike] = useState(false);

  // Terminal state
  const [terminalHistory, setTerminalHistory] = useState<{ cmd: string; output: string }[]>([
    { cmd: 'whoami', output: 'abdulaziz-python // age: 17 // coder: 2+ years // origin: namangan' }
  ]);
  const [terminalInput, setTerminalInput] = useState('');
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  // Contact state
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  // UTC clock and mouse coordinate calculations
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimeUtc(now.toUTCString().replace('GMT', 'UTC'));
      
      // Uzbekistan is UTC+5
      const uztOffset = 5 * 60 * 60 * 1000;
      const uztTime = new Date(now.getTime() + uztOffset);
      setTimeNamangan(uztTime.toUTCString().replace('GMT', 'UZT'));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 1. Subscribe to Firestore projects
  useEffect(() => {
    const unsubscribe = subscribeToProjects((loadedProjects) => {
      if (loadedProjects.length > 0) {
        setProjects(loadedProjects);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Subscribe to Firestore contact messages (when Admin is authenticated)
  useEffect(() => {
    if (isAdminAuthenticated) {
      const unsubscribe = subscribeToMessages((loadedMessages) => {
        setMessages(loadedMessages);
      });
      return () => unsubscribe();
    }
  }, [isAdminAuthenticated]);

  // 3. Increment views whenever active project changes
  useEffect(() => {
    if (activeProjectTab) {
      incrementProjectViews(activeProjectTab);
    }
  }, [activeProjectTab]);

  // 4. Custom endpoint test handler for dynamic/added projects
  const handleCustomPing = (method: string, endpoint: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const id = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    setCustomLogs(prev => [
      `[${timestamp}] [PENDING] Sending protocol signal ID: ${id}...`,
      ...prev
    ]);

    setTimeout(() => {
      let responsePayload = '';
      if (endpoint.includes('health')) {
        responsePayload = `{"status": "UP", "database": "CONNECTED", "latency": "1.4ms"}`;
      } else if (endpoint.includes('status')) {
        responsePayload = `{"active_processes": 14, "memory_usage": "142MB", "threads": 8}`;
      } else if (endpoint.includes('sync')) {
        responsePayload = `{"synchronized": true, "records_synced": ${Math.floor(Math.random() * 200 + 50)}, "errors": 0}`;
      } else if (endpoint.includes('trigger')) {
        responsePayload = `{"event_triggered": "PIPELINE_INIT", "worker_id": "WS-${id}", "queue_position": 1}`;
      } else {
        responsePayload = `{"telemetry": "OK", "ping": "${(Math.random() * 10 + 1).toFixed(1)}ms", "region": "NAMANGAN-UZB"}`;
      }

      setCustomLogs(prev => [
        `✅ [${timestamp}] [SUCCESS] ${method} ${endpoint} - 200 OK`,
        `[PAYLOAD] Response: ${responsePayload}`,
        ...prev
      ]);
    }, 450);
  };

  // System status simulation intervals
  useEffect(() => {
    const sysInterval = setInterval(() => {
      if (!isSimulatingSpike) {
        setSysCpu(prev => {
          const delta = (Math.random() - 0.5) * 2;
          return Math.min(Math.max(Number((prev + delta).toFixed(1)), 4), 25);
        });
        setSysRam(prev => {
          const delta = (Math.random() - 0.5) * 0.4;
          return Math.min(Math.max(Number((prev + delta).toFixed(1)), 12), 18);
        });
        setSysRequests(prev => {
          const delta = Math.floor((Math.random() - 0.48) * 10);
          return Math.min(Math.max(prev + delta, 90), 180);
        });

        // Add periodic backend log
        const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
        const methods = ['GET', 'POST', 'PUT', 'DELETE'];
        const routes = ['/api/v3/trade/signals', '/api/v3/auth/session', '/api/v3/wallet/balance', '/api/v3/telemetry'];
        const randomMethod = methods[Math.floor(Math.random() * methods.length)];
        const randomRoute = routes[Math.floor(Math.random() * routes.length)];
        const latency = (Math.random() * 3 + 0.5).toFixed(1);
        
        setBackendLogs(prev => [
          `[${timestamp}] [INFO] ${randomMethod} ${randomRoute} - 200 OK - ${latency}ms`,
          ...prev.slice(0, 8)
        ]);
      }
    }, 3000);

    return () => clearInterval(sysInterval);
  }, [isSimulatingSpike]);

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePosition({
      x: Math.round(e.clientX),
      y: Math.round(e.clientY)
    });
  };

  // ==========================================
// TELEGRAM BOT EMULATOR SIMULATOR
// ==========================================
  const handleTgSubmit = (customCmd?: string) => {
    const textToSend = customCmd || tgInput;
    if (!textToSend.trim() || isBotTyping) return;

    // Add user message
    const updatedHistory = [...tgChatHistory, { sender: 'user', text: textToSend }];
    setTgChatHistory(updatedHistory);
    setTgInput('');
    setIsBotTyping(true);

    // Simulated Bot AI Response logic
    setTimeout(() => {
      let botResponse = '';
      const cmd = textToSend.toLowerCase().trim();

      if (cmd.includes('start') || cmd === '/') {
        botResponse = '🔮 Welcome to Ablaze AI Core Bot.\n\n⚙️ Active modules:\n- Signals Monitor: ON\n- Auto-Arbitrage: Standby\n- Web3 Wallet balance: $8,421.15\n\nCommands: /price BTC, /portfolio, /signals, /about';
      } else if (cmd.includes('price')) {
        const symbol = cmd.replace('/price', '').replace('price', '').trim().toUpperCase() || 'BTC';
        const prices: Record<string, string> = {
          BTC: '$94,215.80 (+2.4%)',
          ETH: '$3,248.50 (-0.8%)',
          BNB: '$585.12 (+1.1%)',
          SOL: '$184.35 (+5.7%)'
        };
        const price = prices[symbol] || `$${(Math.random() * 1000 + 10).toFixed(2)} (Simulated)`;
        botResponse = `📊 [BINANCE FEED] live pricing:\n💎 Symbol: ${symbol}\n💵 Current: ${price}\n🕒 Lag: 14ms (via ablaze WebSocket cache)`;
      } else if (cmd.includes('portfolio') || cmd.includes('wallet')) {
        botResponse = '💼 *Your Admin Portfolio Balance*:\n\n• ETH: 1.45 ($4,710.32)\n• USDT: 2,510.00 ($2,510.00)\n• SOL: 6.52 ($1,200.83)\n\n⚡ Total Balance: *$8,421.15*\n⛓️ Network: Web3 Multi-Chain Monitor';
      } else if (cmd.includes('signals') || cmd.includes('trade')) {
        botResponse = '🚨 *ACTIVE TRADING SIGNAL FOUND*:\n\n📍 Pair: BTC / USDT\n📈 Action: BUY (Scale in)\n🎯 Targets: $95,100 | $96,400\n🛑 Stop Loss: $92,800\n📊 Confidence: 92% (Dynamic RSI calculations)';
      } else if (cmd.includes('about')) {
        botResponse = '💻 *Developer Info*:\n\nBuilt by Abdulaziz Hamidjonov (@ablaze_coder)\nAge: 17, Namangan, Uzbekistan.\nBackend Expert specializing in ultra-fast custom architectures and real-time automations.';
      } else {
        botResponse = `🤖 Unknown command "${textToSend}". Try:\n- /price ETH\n- /portfolio\n- /signals\n- /about`;
      }

      setTgChatHistory(prev => [...prev, { sender: 'bot', text: botResponse }]);
      setIsBotTyping(false);
    }, 850);
  };

  // ==========================================
// SWAP SYSTEM SIMULATOR
// ==========================================
  const executeSimulatedSwap = () => {
    if (isSwapping) return;
    setIsSwapping(true);
    
    setSwapLogs(prev => [
      `[PROCESS] Initiating router protocol: ${swapTokenFrom} ➔ ${swapTokenTo}`,
      ...prev
    ]);

    setTimeout(() => {
      setSwapLogs(prev => [
        `[ROUTE] Finding optimal liquidity pool routing paths...`,
        `[ROUTE] Direct route found: Uniswap V3 Pool (${swapTokenFrom}/${swapTokenTo}) with depth $4.1M`,
        ...prev
      ]);
    }, 600);

    setTimeout(() => {
      setSwapLogs(prev => [
        `[TRANSACTION] Calculating maximum slippage... Threshold specified: ${swapSlippage}%`,
        `[TRANSACTION] Dynamic Gas Fee estimate: 0.0024 ETH ($7.80) to execute atomic multiswap`,
        ...prev
      ]);
    }, 1300);

    setTimeout(() => {
      // Execute swap
      const fromVal = parseFloat(swapFromAmount) || 0;
      const rate = swapTokenFrom === 'ETH' ? 3245.50 : 1 / 3245.50;
      const outputVal = (fromVal * rate * (1 - (Math.random() * 0.002))).toFixed(4);
      
      setSwapToAmount(outputVal);
      setSwapLogs(prev => [
        `✅ [SUCCESS] Swap Executed successfully in block #21543187!`,
        `[SUCCESS] Swapped ${fromVal} ${swapTokenFrom} for ${outputVal} ${swapTokenTo}.`,
        `[TELEMETRY] Gas fully optimized. Slippage incurred: 0.021%`,
        ...prev
      ]);
      setIsSwapping(false);
    }, 2400);
  };

  // ==========================================
// BACKEND PERFORMANCE SPIKE SIMULATOR
// ==========================================
  const triggerTrafficSpike = () => {
    if (isSimulatingSpike) return;
    setIsSimulatingSpike(true);
    
    setBackendLogs(prev => [
      `🚨 [ALERT] CRITICAL PEAK TRAFFIC DETECTED - Injected 2,500 simultaneous simulation vectors`,
      ...prev
    ]);

    // Fast-climbing metrics
    const interval = setInterval(() => {
      setSysCpu(prev => Math.min(prev + 15, 96.4));
      setSysRequests(prev => Math.min(prev + 450, 4820));
      setSysRam(prev => Math.min(prev + 0.8, 22.1));
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      setBackendLogs(prev => [
        `⚠️ [WARNING] Rate-Limiting active. Status 429 triggered for 84 IPs exceeding bucket capacity.`,
        `⚡ [METRICS] Core router stabilized. Cluster instances automatically scaled (+2 node instances).`,
        `[INFO] CPU and RAM usage throttled gracefully back to within thresholds.`,
        ...prev
      ]);

      // Cooldown metrics
      setTimeout(() => {
        setIsSimulatingSpike(false);
        setSysCpu(18.5);
        setSysRam(14.9);
        setSysRequests(155);
      }, 1500);

    }, 1200);
  };

  // ==========================================
// TERMINAL LOGIC CONTROLLER
// ==========================================
  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCmd = terminalInput.trim().toLowerCase();
    if (!cleanCmd) return;

    let output = '';
    switch (cleanCmd) {
      case 'help':
        output = 'Available commands: whoami, skills, projects, contact, clear, system, geo, age, admin';
        break;
      case 'admin':
        output = 'INITIALIZING ENCRYPTED INTERFACE SHUTTLE... ESTABLISHING HANDSHAKE PROTOCOL WITH ADMINISTRATIVE CORE MATRIX... OPENING SECURE GATEWAY DIALOG.';
        setIsAdminOpen(true);
        break;
      case 'whoami':
        output = 'Abdulaziz Hamidjonov. Elite level backend & Telegram bot automation specialist from Namangan, Uzbekistan. Core architecture is built on blazing speeds, extreme state managers, and robust Web3 connections.';
        break;
      case 'skills':
        output = 'Core Skillset:\n- Languages: Python, Go (Golang), TypeScript, JavaScript, SQL, Solidity\n- Technologies: PostgreSQL, Redis, Docker, gRPC, WebSockets, Git, Linux, Prometheus/Grafana\n- Specialty: High-speed Telegram bots, Crypto trading systems, complex API proxy servers, clean database design.';
        break;
      case 'projects':
        output = 'Featured Assets:\n1. Trade Engine Telegram Bot: Asynchronous high-frequency Binance signals bot [UZB 12M // USD 980]\n2. Liquid Router V4 Web3 Swap: shortest-path router optimization [UZB 24M // USD 1,950]\n3. Orion APIs Backend: high-scale gRPC microservice [UZB 16M // USD 1,300]';
        break;
      case 'contact':
        output = 'Inquire directly: Telegram: @ablaze_coder // Github: abdulaziz-python // Email: ablaze.coder@proton.me // Location: Namangan, Uzbekistan';
        break;
      case 'geo':
        output = 'LAT: 41.0011° N, LONG: 71.6683° E (Namangan, Uzbekistan). Cultural hub, beautiful valleys, center of technical growth.';
        break;
      case 'age':
        output = 'Age: 17. Tech industry tenure: 2+ years of professional production-grade deployments.';
        break;
      case 'system':
        output = `System specs: OS: AblazeCore-v3.0, Environment: production-grade sandbox, Port: 3000, Database Latency: 1.2ms, Active Pools: 8, Connection Status: Stable`;
        break;
      case 'clear':
        setTerminalHistory([]);
        setTerminalInput('');
        return;
      default:
        output = `Command not recognized: "${cleanCmd}". Type "help" to list available terminal protocols.`;
    }

    setTerminalHistory(prev => [...prev, { cmd: terminalInput, output }]);
    setTerminalInput('');

    // Scroll to bottom
    setTimeout(() => {
      terminalBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // ==========================================
// CONTACT SUBMIT SIMULATOR
// ==========================================
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      setContactStatus('error');
      return;
    }
    setContactStatus('sending');

    try {
      await sendContactMessage(contactForm.name, contactForm.email, contactForm.message);
      setContactStatus('success');
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setContactStatus('idle'), 5000);
    } catch (error) {
      console.error("Error submitting contact signal:", error);
      setContactStatus('error');
    }
  };

  // ==========================================
// ADMIN PORTAL PASSCODE & DEPLOYMENT HANDLERS
// ==========================================
  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeAttempt === 'admin') {
      setIsAdminAuthenticated(true);
      setPasscodeError('');
      setPasscodeAttempt('');
    } else {
      setPasscodeError('⚠ ACCESS DENIED. RE-ENTER REQUISITE SIGNATURE.');
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProj.id || !newProj.num || !newProj.title || !newProj.description) {
      setFormStatus('error');
      return;
    }
    setFormStatus('saving');
    try {
      const specsList = [];
      if (newProj.spec1Label && newProj.spec1Value) {
        specsList.push({ label: newProj.spec1Label, value: newProj.spec1Value });
      }
      if (newProj.spec2Label && newProj.spec2Value) {
        specsList.push({ label: newProj.spec2Label, value: newProj.spec2Value });
      }
      if (newProj.spec3Label && newProj.spec3Value) {
        specsList.push({ label: newProj.spec3Label, value: newProj.spec3Value });
      }

      await addProject({
        id: newProj.id.trim(),
        num: newProj.num.trim(),
        title: newProj.title.trim().toUpperCase(),
        subtitle: newProj.subtitle.trim(),
        category: newProj.category,
        description: newProj.description.trim(),
        pricing: {
          uzb: newProj.priceUzb.trim() || '0',
          usd: newProj.priceUsd.trim() || '0'
        },
        techStack: newProj.techStack.split(',').map(s => s.trim()).filter(Boolean),
        specs: specsList,
        accent: '#000000',
        image: newProj.imageUrl.trim() || MINIMALIST_IMAGES[Math.floor(Math.random() * MINIMALIST_IMAGES.length)]
      });

      setFormStatus('success');
      // Reset form
      setNewProj({
        id: '',
        num: '',
        title: '',
        subtitle: '',
        category: 'TELEGRAM BOT',
        description: '',
        priceUzb: '',
        priceUsd: '',
        techStack: '',
        imageUrl: '',
        spec1Label: '',
        spec1Value: '',
        spec2Label: '',
        spec2Value: '',
        spec3Label: '',
        spec3Value: '',
      });
      // Automatically switch view tab to the newly created project
      setActiveProjectTab(newProj.id.trim());
      setTimeout(() => setFormStatus('idle'), 4000);
    } catch (err) {
      console.error(err);
      setFormStatus('error');
    }
  };

  return (
    <div 
      className={`min-h-screen font-mono relative pb-32 transition-colors duration-500 selection:bg-neutral-500 selection:text-white ${
        isDarkMode 
          ? 'bg-neutral-950 text-white' 
          : 'bg-white text-black'
      } ${gridOverlay ? (isDarkMode ? 'architectural-grid-dark animated-grid' : 'architectural-grid animated-grid') : ''}`}
      onMouseMove={handleMouseMove}
      id="root-container"
    >
      {/* Spatial Ambient Glow */}
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Ambient Drifting Orbs */}
        <div 
          className={`absolute top-[10%] left-[15%] w-[350px] h-[350px] rounded-full blur-[110px] opacity-15 transition-colors duration-500 ambient-glow-glow ${
            isDarkMode ? 'bg-indigo-600' : 'bg-indigo-200'
          }`} 
        />
        <div 
          className={`absolute bottom-[25%] right-[10%] w-[450px] h-[450px] rounded-full blur-[130px] opacity-15 transition-colors duration-500 ambient-glow-glow ${
            isDarkMode ? 'bg-cyan-600' : 'bg-cyan-200'
          }`} 
        />
        {/* Interactive Spotlight Cursor Follower */}
        <div 
          className="absolute w-[280px] h-[280px] rounded-full blur-[90px] pointer-events-none opacity-25 hidden md:block"
          style={{
            left: mousePosition.x - 140,
            top: mousePosition.y - 140,
            background: isDarkMode 
              ? 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, rgba(99,102,241,0) 70%)' 
              : 'radial-gradient(circle, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0) 70%)',
            transition: 'left 0.15s ease-out, top 0.15s ease-out'
          }}
        />
      </div>

      {/* ==========================================
          ARCHITECTURAL SYSTEM HEADER
          ========================================== */}
      <header 
        id="sys-header" 
        className={`border-b sticky top-0 z-50 text-xs py-4 px-6 md:px-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 backdrop-blur-md transition-colors duration-500 ${
          isDarkMode 
            ? 'bg-neutral-950/85 border-neutral-800 text-white' 
            : 'bg-white/85 border-black text-black'
        }`}
      >
        <div className="flex items-center gap-3 relative z-10">
          <div className={`w-2.5 h-2.5 rounded-none animate-pulse ${isDarkMode ? 'bg-emerald-400' : 'bg-black'}`}></div>
          <div>
            <span className="font-bold uppercase tracking-wider">Ablaze Core Suite v3.0</span>
            <span className={isDarkMode ? "text-neutral-500 mx-2" : "text-[#888] mx-2"}>|</span>
            <span className={`font-semibold ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>SYSTEM ACTIVE</span>
          </div>
        </div>

        {/* Dynamic Navigation Toggles */}
        <div className="flex flex-wrap items-center gap-3 relative z-10 text-[10px] md:text-xs">
          <button 
            id="nav-home-btn"
            onClick={() => setCurrentView('home')}
            className={`border px-3 py-1.5 uppercase font-bold tracking-wider transition-all duration-300 cursor-pointer ${
              currentView === 'home' 
                ? (isDarkMode ? 'bg-white text-black border-white' : 'bg-black text-white border-black') 
                : (isDarkMode ? 'border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-500 bg-neutral-900/40' : 'border-neutral-300 text-neutral-600 hover:bg-neutral-100 bg-white')
            }`}
          >
            [00. DIRECTORY]
          </button>
          
          <button 
            id="nav-projects-btn"
            onClick={() => setCurrentView('projects')}
            className={`border px-3 py-1.5 uppercase font-bold tracking-wider transition-all duration-300 cursor-pointer ${
              currentView === 'projects' 
                ? (isDarkMode ? 'bg-white text-black border-white' : 'bg-black text-white border-black') 
                : (isDarkMode ? 'border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-500 bg-neutral-900/40' : 'border-neutral-300 text-neutral-600 hover:bg-neutral-100 bg-white')
            }`}
          >
            [01. COMPRESSED PROJECTS]
          </button>

          <button 
            id="nav-certificates-btn"
            onClick={() => setCurrentView('certificates')}
            className={`border px-3 py-1.5 uppercase font-bold tracking-wider transition-all duration-300 cursor-pointer ${
              currentView === 'certificates' 
                ? (isDarkMode ? 'bg-white text-black border-white' : 'bg-black text-white border-black') 
                : (isDarkMode ? 'border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-500 bg-neutral-900/40' : 'border-neutral-300 text-neutral-600 hover:bg-neutral-100 bg-white')
            }`}
          >
            [02. CERTIFICATES]
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[10px] md:text-xs relative z-10">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span className="font-bold uppercase tracking-tight">NAMANGAN, UZB</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span className="font-bold tracking-tight">{timeNamangan.substring(17, 25)} UZT</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              id="toggle-theme-btn"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`border px-2.5 py-1 text-[10px] uppercase font-extrabold transition-all duration-300 cursor-pointer flex items-center gap-1 ${
                isDarkMode 
                  ? 'border-neutral-800 text-yellow-400 hover:bg-neutral-900 hover:text-yellow-300 bg-neutral-900/50' 
                  : 'border-black text-indigo-950 hover:bg-neutral-100 bg-white'
              }`}
              title="Toggle system color mode"
            >
              {isDarkMode ? '☀ LIGHT' : '🌙 DARK'}
            </button>

            <button 
              id="toggle-grid-btn"
              onClick={() => setGridOverlay(!gridOverlay)}
              className={`border px-2 py-1 text-[10px] uppercase font-bold transition-all duration-300 cursor-pointer ${
                gridOverlay 
                  ? (isDarkMode ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/45' : 'bg-black text-white border-black') 
                  : (isDarkMode ? 'border-neutral-800 text-neutral-400 bg-neutral-900/40' : 'border-neutral-300 text-neutral-600 bg-white hover:bg-neutral-100')
              }`}
            >
              GRID: {gridOverlay ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 md:px-12 pt-16 md:pt-24 space-y-32">
        {currentView === 'home' ? (
          <>
            {/* ==========================================
                SECTION 1: HERO / ABOUT SECTION (Vast negative space)
                ========================================== */}
            <section id="hero-section" className="space-y-16">
          <div className="space-y-6">
            <div className="text-xs uppercase tracking-[0.2em] text-[#888] flex items-center gap-2">
              <span>[00. INITIALIZATION]</span>
              <span className={`w-12 h-px ${isDarkMode ? 'bg-neutral-800' : 'bg-black'}`}></span>
            </div>
            
            {/* Massive bold typographic layout */}
            <h1 id="hero-title" className={`text-4xl md:text-6xl lg:text-8xl font-sans font-extrabold leading-none tracking-tighter uppercase break-words ${isDarkMode ? 'text-white' : 'text-black'}`}>
              ABDULAZIZ<br />
              <span className="text-transparent" style={{ WebkitTextStroke: isDarkMode ? '1px #FFFFFF' : '1px #000000' }}>HAMIDJONOV</span><br />
              <span className={`px-2.5 py-1 inline-block mt-2 ${isDarkMode ? 'bg-white text-black' : 'bg-black text-white'}`}>BUILDER //</span><br />
              BACKEND // BOTS // CRYPTO
            </h1>
          </div>

          {/* Grid architecture layout */}
          <div className={`grid grid-cols-1 lg:grid-cols-12 gap-12 border-t pt-12 ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
            {/* Left: Terminal intro command */}
            <div className="lg:col-span-5 space-y-6">
              <div className={`border p-6 relative bg-black text-white ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                <div className="absolute top-2 right-2 flex gap-1.5">
                  <div className="w-2 h-2 rounded-none bg-white/20"></div>
                  <div className="w-2 h-2 rounded-none bg-white/40"></div>
                  <div className="w-2 h-2 rounded-none bg-white"></div>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-white/50 font-mono mb-4 pb-2 border-b border-white/10">
                  <TerminalIcon className="w-3.5 h-3.5 text-white" />
                  <span>root@hamidjonov:~/portfolio$ whoami</span>
                </div>
                <p className="font-mono text-sm leading-relaxed text-[#D1D1D1]">
                  "I construct robust, high-performance web backends, complex API structures, automation systems, and crypto-focused pipelines. Zero bloat, maximum velocity, custom logic."
                </p>
                <div className="mt-4 flex items-center gap-2 text-xs text-white/40">
                  <span className="inline-block w-2 h-2 rounded-none bg-emerald-500 animate-pulse"></span>
                  <span>System latency optimized: 1.8ms</span>
                </div>
              </div>

              {/* Technical Links displayed as monolithic blocks */}
              <div className="grid grid-cols-2 gap-4">
                <a 
                  id="link-github"
                  href="https://github.com/abdulaziz-python" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`border p-4 flex flex-col justify-between group transition-all duration-300 ${isDarkMode ? 'border-neutral-800 bg-neutral-900/40 text-white hover:bg-white hover:text-black' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                >
                  <span className="text-[10px] text-[#666] group-hover:text-white/60">GITHUB REPOSITORY</span>
                  <div className="flex items-center justify-between mt-4">
                    <span className="font-bold text-sm tracking-tight">abdulaziz-python</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </a>
                <a 
                  id="link-telegram"
                  href="https://t.me/ablaze_coder" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`border p-4 flex flex-col justify-between group transition-all duration-300 ${isDarkMode ? 'border-neutral-800 bg-neutral-900/40 text-white hover:bg-white hover:text-black' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                >
                  <span className="text-[10px] text-[#666] group-hover:text-white/60">TELEGRAM GATEWAY</span>
                  <div className="flex items-center justify-between mt-4">
                    <span className="font-bold text-sm tracking-tight">@ablaze_coder</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </a>
              </div>
            </div>

            {/* Right: Technical specifications list */}
            <div className="lg:col-span-7 space-y-6">
              <div className="text-xs font-bold uppercase tracking-widest text-[#666] mb-2">[ PERSONNEL SPECIFICATIONS ]</div>
              
              <div className={`border divide-y transition-colors duration-300 ${isDarkMode ? 'border-neutral-800 divide-neutral-800 bg-neutral-900/20 text-white' : 'border-black divide-black bg-white text-black'}`}>
                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="text-xs text-[#666] uppercase">IDENTITY</span>
                  <span className={`col-span-2 font-bold uppercase ${isDarkMode ? 'text-white' : 'text-black'}`}>Abdulaziz Hamidjonov</span>
                </div>
                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="text-xs text-[#666] uppercase">LOCATION</span>
                  <span className="col-span-2 font-bold uppercase">Namangan, Uzbekistan</span>
                </div>
                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="text-xs text-[#666] uppercase">CHRONOLOGICAL AGE</span>
                  <span className="col-span-2 font-bold">17 Years Old</span>
                </div>
                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="text-xs text-[#666] uppercase">EXPERIENCE RADAR</span>
                  <span className="col-span-2 font-bold">2+ Years Active Systems</span>
                </div>
                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="text-xs text-[#666] uppercase">CORE COMPETENCIES</span>
                  <span className="col-span-2 font-bold uppercase text-xs">Backend Infrastructure, Telegram Webhook Bots, Cryptographic Protocols</span>
                </div>
                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="text-xs text-[#666] uppercase">CONTACT NODE</span>
                  <span className={`col-span-2 font-bold text-xs select-all underline ${isDarkMode ? 'text-white' : 'text-black'}`}>ablaze.coder@proton.me</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            SECTION 2: THE INVENTORY / STOREFRONT
            ========================================== */}
        <section id="inventory-section" className="space-y-12">
          <div className={`border-b pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
            <div className="space-y-2">
              <div className="text-xs uppercase tracking-[0.2em] text-[#888] flex items-center gap-2">
                <span>[01. DIGITAL INVENTORY]</span>
                <span className={`w-12 h-px ${isDarkMode ? 'bg-neutral-800' : 'bg-black'}`}></span>
              </div>
              <h2 className={`text-3xl font-sans font-extrabold uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-black'}`}>
                COMPLETED SYSTEMS STOREFRONT
              </h2>
            </div>
            
            {/* Architectural Filter Tab Buttons */}
            <div className="flex flex-wrap gap-2">
              {projects.map(proj => (
                <button
                  key={proj.id}
                  id={`tab-btn-${proj.id}`}
                  onClick={() => setActiveProjectTab(proj.id)}
                  className={`border px-4 py-2 text-xs uppercase font-bold tracking-wider transition-all duration-300 cursor-pointer ${
                    activeProjectTab === proj.id 
                      ? (isDarkMode ? 'bg-white text-black border-white' : 'bg-black text-white border-black') 
                      : (isDarkMode ? 'border-neutral-800 bg-neutral-900/40 text-neutral-300 hover:border-neutral-500 hover:text-white' : 'border-black bg-white text-black hover:bg-black hover:text-white')
                  }`}
                >
                  {proj.title.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Active Project Grid Showcase */}
          <div className={`border grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x transition-colors duration-300 ${isDarkMode ? 'border-neutral-800 divide-neutral-800 bg-neutral-900/10' : 'border-black bg-white divide-black text-black'}`}>
            
            {/* Left Column: Details & Technical Breakdown */}
            <div className="lg:col-span-6 p-8 space-y-8 flex flex-col justify-between">
              {projects.filter(p => p.id === activeProjectTab).map(project => (
                <div key={project.id} className="space-y-8 h-full flex flex-col justify-between">
                  <div className="space-y-6">
                    {/* Big architectural header */}
                    <div className="flex justify-between items-start">
                      <span className={`text-5xl font-sans font-extrabold tracking-tighter ${isDarkMode ? 'text-neutral-800' : 'text-[#EAEAEA]'}`}>
                        {project.num}
                      </span>
                      <span className={`border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest transition-colors ${isDarkMode ? 'border-neutral-700 bg-neutral-900 text-neutral-300' : 'border-black bg-black text-white'}`}>
                        {project.category}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className={`text-3xl md:text-4xl font-sans font-extrabold leading-none uppercase ${isDarkMode ? 'text-white' : 'text-black'}`}>
                        {project.title}
                      </h3>
                      <p className={`text-xs uppercase tracking-wider font-bold ${isDarkMode ? 'text-neutral-300' : 'text-black'}`}>
                        {project.subtitle}
                      </p>
                    </div>

                    <p className={`text-sm leading-relaxed font-mono ${isDarkMode ? 'text-neutral-400' : 'text-black'}`}>
                      {project.description}
                    </p>

                    {/* Tech specs and requirements */}
                    <div className={`space-y-3 pt-4 border-t border-dashed ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                      <div className="text-[10px] text-[#666] uppercase tracking-widest font-bold">CORE ARCHITECTURE STACK</div>
                      <div className="flex flex-wrap gap-2">
                        {project.techStack.map(tech => (
                          <span key={tech} className={`border px-2 py-1 text-xs font-mono font-bold transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-900/60 text-neutral-300' : 'border-black bg-[#F5F5F5] text-black'}`}>
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Pricing and Action layout */}
                  <div className={`space-y-6 pt-8 border-t ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                    <div className={`border p-4 space-y-2 transition-colors ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-[#F5F5F5] border-black'}`}>
                      <div className="text-[10px] text-[#666] uppercase tracking-wider font-bold">COMMERCIAL LICENSE COST</div>
                      <div className="flex flex-col md:flex-row justify-between items-baseline gap-2">
                        <span className={`text-lg md:text-xl font-sans font-bold select-all ${isDarkMode ? 'text-white' : 'text-black'}`}>
                          UZB {project.pricing.uzb} UZS
                        </span>
                        <span className="text-xs text-[#666] hidden md:inline">|</span>
                        <span className={`text-lg font-sans font-bold select-all ${isDarkMode ? 'text-white' : 'text-black'}`}>
                          USD ${project.pricing.usd}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <a 
                        id={`btn-acquire-${project.id}`}
                        href={`https://t.me/ablaze_coder?text=Hello%20Abdulaziz,%20I%20am%20interested%20in%20acquiring%20the%20${encodeURIComponent(project.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`p-4 text-center text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 group cursor-pointer ${isDarkMode ? 'bg-white text-black border border-white hover:bg-neutral-200' : 'bg-black text-white border border-black hover:bg-[#333] hover:border-[#333]'}`}
                      >
                        <span>INQUIRE SOURCE</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                      <a 
                        id={`btn-source-${project.id}`}
                        href="https://github.com/abdulaziz-python"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`border p-4 text-center text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 group cursor-pointer ${isDarkMode ? 'border-neutral-800 bg-neutral-900 text-white hover:bg-white hover:text-black' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                      >
                        <span>EXPLORE ENGINE</span>
                        <Github className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Column: Architectural Live Emulator Mockups */}
            <div className={`lg:col-span-6 p-6 flex flex-col justify-between min-h-[500px] transition-colors ${isDarkMode ? 'bg-neutral-900/15' : 'bg-[#F9F9F9]'}`}>
              
              {/* Emulator Wrapper Header */}
              <div className={`border-b pb-4 mb-4 flex justify-between items-center text-xs uppercase ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 ${isDarkMode ? 'bg-white' : 'bg-black'}`}></div>
                  <span className={`font-bold tracking-widest text-[10px] ${isDarkMode ? 'text-white' : 'text-black'}`}>LIVE SYSTEM INTERACTIVE SIMULATOR</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className={`font-bold text-[9px] ${isDarkMode ? 'text-neutral-300' : 'text-black'}`}>SANDBOX ONLINE</span>
                </div>
              </div>

              {/* Dynamic Interactive Panel depending on active tab */}
              <div className="flex-1 flex flex-col justify-center">
                {activeProjectTab === 'trade-bot' && (
                  <div className={`w-full max-w-md mx-auto border rounded-none shadow-none flex flex-col overflow-hidden transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-white text-black'}`}>
                    {/* Phone Header */}
                    <div className={`px-4 py-2.5 flex justify-between items-center border-b text-xs ${isDarkMode ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-black border-black text-white'}`}>
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-white" />
                        <span className="font-bold font-sans tracking-wide">Ablaze Signal Bot</span>
                      </div>
                      <div className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 font-bold uppercase rounded-sm">Active</div>
                    </div>

                    {/* Chat screen body */}
                    <div className={`h-64 p-4 overflow-y-auto space-y-3 flex flex-col justify-end text-xs font-mono border-b ${isDarkMode ? 'bg-neutral-950/80 border-neutral-800 text-neutral-300' : 'bg-[#F5F5F5] border-black text-black'}`}>
                      {tgChatHistory.map((msg, idx) => (
                        <div 
                           key={idx} 
                          className={`max-w-[85%] p-2.5 rounded-none border ${
                            msg.sender === 'user' 
                              ? (isDarkMode ? 'bg-white text-black border-white self-end' : 'bg-black text-white border-black self-end') 
                              : (isDarkMode ? 'bg-neutral-900 text-white border-neutral-800 self-start' : 'bg-white text-black border-black self-start')
                          }`}
                        >
                          <div className="whitespace-pre-wrap">{msg.text}</div>
                        </div>
                      ))}
                      {isBotTyping && (
                        <div className={`border p-2 self-start flex items-center gap-1.5 rounded-none ${isDarkMode ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white text-black border-black'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full animate-bounce ${isDarkMode ? 'bg-white' : 'bg-black'}`}></span>
                          <span className={`w-1.5 h-1.5 rounded-full animate-bounce delay-100 ${isDarkMode ? 'bg-white' : 'bg-black'}`}></span>
                          <span className={`w-1.5 h-1.5 rounded-full animate-bounce delay-200 ${isDarkMode ? 'bg-white' : 'bg-black'}`}></span>
                        </div>
                      )}
                    </div>

                    {/* Quick Command Interface */}
                    <div className={`p-2 grid grid-cols-2 md:grid-cols-4 gap-1.5 text-[9px] font-bold border-b transition-colors ${isDarkMode ? 'bg-neutral-900 border-neutral-800 text-neutral-400' : 'bg-[#E5E5E5] border-black text-black'}`}>
                      <button onClick={() => handleTgSubmit('/start')} className={`border py-1 transition uppercase text-center cursor-pointer ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}>/start</button>
                      <button onClick={() => handleTgSubmit('/price BTC')} className={`border py-1 transition uppercase text-center cursor-pointer ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}>Price BTC</button>
                      <button onClick={() => handleTgSubmit('/portfolio')} className={`border py-1 transition uppercase text-center cursor-pointer ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}>Portfolio</button>
                      <button onClick={() => handleTgSubmit('/signals')} className={`border py-1 transition uppercase text-center cursor-pointer ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}>Signals</button>
                    </div>

                    {/* Form Input */}
                    <div className={`flex border-t ${isDarkMode ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-black'}`}>
                      <input 
                        type="text" 
                        value={tgInput}
                        onChange={(e) => setTgInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleTgSubmit()}
                        placeholder="Type standard command (e.g., /price ETH)..." 
                        className={`flex-1 px-3 py-2 text-xs focus:outline-none font-mono placeholder-neutral-500 ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-white text-black'}`}
                      />
                      <button 
                        onClick={() => handleTgSubmit()} 
                        className={`px-4 border-l transition cursor-pointer flex items-center ${isDarkMode ? 'bg-white text-black border-white hover:bg-neutral-200' : 'bg-black text-white border-black hover:bg-[#333]'}`}
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {activeProjectTab === 'web3-swap' && (
                  <div className={`w-full max-w-md mx-auto border p-5 space-y-4 transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-white text-black'}`}>
                    <div className={`flex justify-between items-center border-b pb-2.5 ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                      <div className={`flex items-center gap-1.5 text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>
                        <Layers className={`w-4 h-4 ${isDarkMode ? 'text-white' : 'text-black'}`} />
                        <span>LIQUIDITY ROUTER V4</span>
                      </div>
                      <div className={`text-[10px] font-bold px-2 py-0.5 uppercase border ${isDarkMode ? 'bg-neutral-900 border-neutral-800 text-neutral-300' : 'bg-[#F5F5F5] border-black text-black'}`}>
                        Slippage Auto
                      </div>
                    </div>

                    {/* From Input Box */}
                    <div className={`border p-3 space-y-1 transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-900/60' : 'border-black bg-[#F5F5F5]'}`}>
                      <div className="flex justify-between text-[10px] text-[#666666] font-bold">
                        <span>FROM</span>
                        <span>BALANCE: 4.821 ETH</span>
                      </div>
                      <div className="flex justify-between items-center gap-4">
                        <input 
                          type="number" 
                          value={swapFromAmount} 
                          onChange={(e) => {
                            setSwapFromAmount(e.target.value);
                            const val = parseFloat(e.target.value) || 0;
                            setSwapToAmount((val * 3245.50).toFixed(2));
                          }}
                          className={`w-2/3 text-lg font-bold bg-transparent border-none focus:outline-none font-mono ${isDarkMode ? 'text-white' : 'text-black'}`} 
                        />
                        <select 
                          value={swapTokenFrom} 
                          onChange={(e) => setSwapTokenFrom(e.target.value)}
                          className={`border px-2 py-1 text-xs font-bold focus:outline-none transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-white text-black'}`}
                        >
                          <option>ETH</option>
                          <option>BNB</option>
                          <option>SOL</option>
                        </select>
                      </div>
                    </div>

                    {/* Interactive routing connector design */}
                    <div className="flex flex-col items-center justify-center -my-2 relative z-10">
                      <button 
                        onClick={() => {
                          const f = swapTokenFrom;
                          setSwapTokenFrom(swapTokenTo);
                          setSwapTokenTo(f);
                        }}
                        className={`w-7 h-7 flex items-center justify-center transition rounded-none ${isDarkMode ? 'bg-neutral-950 border border-neutral-800 text-white hover:bg-white hover:text-black' : 'bg-white border border-black text-black hover:bg-black hover:text-white'}`}
                        title="Invert swap assets"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    </div>

                    {/* To Input Box */}
                    <div className={`border p-3 space-y-1 transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-900/60' : 'border-black bg-[#F5F5F5]'}`}>
                      <div className="flex justify-between text-[10px] text-[#666666] font-bold">
                        <span>TO (ESTIMATED OUT)</span>
                        <span>BALANCE: 2,510.00 USDT</span>
                      </div>
                      <div className="flex justify-between items-center gap-4">
                        <input 
                          type="text" 
                          value={swapToAmount} 
                          readOnly 
                          className="w-2/3 text-lg font-bold bg-transparent border-none focus:outline-none font-mono text-neutral-500" 
                        />
                        <select 
                          value={swapTokenTo} 
                          onChange={(e) => setSwapTokenTo(e.target.value)}
                          className={`border px-2 py-1 text-xs font-bold focus:outline-none transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-white text-black'}`}
                        >
                          <option>USDT</option>
                          <option>USDC</option>
                          <option>WBTC</option>
                        </select>
                      </div>
                    </div>

                    {/* Dynamic Swap telemetry status */}
                    <div className={`border p-3 font-mono text-[9px] h-28 overflow-y-auto space-y-1 ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-black text-white'}`}>
                      {swapLogs.map((log, i) => (
                        <div key={i} className="leading-tight select-all">
                          {log}
                        </div>
                      ))}
                    </div>

                    {/* Slippage tolerance slider */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-bold">
                        <span>SLIPPAGE TOLERANCE: {swapSlippage}%</span>
                        <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>OPTIMAL PROTOCOL ACTION</span>
                      </div>
                      <input 
                        type="range" 
                        min="0.1" 
                        max="3.0" 
                        step="0.1" 
                        value={swapSlippage} 
                        onChange={(e) => setSwapSlippage(e.target.value)}
                        className={`w-full cursor-pointer bg-neutral-200 ${isDarkMode ? 'accent-white' : 'accent-black'}`}
                      />
                    </div>

                    <button 
                      onClick={executeSimulatedSwap} 
                      disabled={isSwapping}
                      className={`w-full py-3 text-xs uppercase font-bold tracking-widest text-center border transition-all cursor-pointer ${
                        isSwapping 
                          ? (isDarkMode ? 'bg-neutral-900 text-neutral-500 border-neutral-800 cursor-not-allowed' : 'bg-neutral-100 text-neutral-400 border-neutral-300 cursor-not-allowed')
                          : (isDarkMode ? 'bg-white text-black border-white hover:bg-neutral-200' : 'bg-black text-white border-black hover:bg-neutral-800')
                      }`}
                    >
                      {isSwapping ? 'EXECUTING ROUTING ALGORITHM...' : 'EXECUTE OPTIMAL SWAP'}
                    </button>
                  </div>
                )}

                {activeProjectTab === 'core-backend' && (
                  <div className={`w-full max-w-md mx-auto border p-5 space-y-6 transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-white text-black'}`}>
                    <div className={`flex justify-between items-center border-b pb-3 ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                      <div className={`flex items-center gap-1.5 text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>
                        <Server className={`w-4 h-4 ${isDarkMode ? 'text-white' : 'text-black'}`} />
                        <span>ORION ENGINE BACKEND PERFORMANCE</span>
                      </div>
                      <span className={`inline-block px-1.5 py-0.5 text-[8px] font-mono uppercase ${isDarkMode ? 'bg-neutral-900 border border-neutral-800 text-neutral-300' : 'bg-black text-white'}`}>
                        PROMETHEUS LIVE
                      </span>
                    </div>

                    {/* Performance indicators list */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className={`border p-3 text-center space-y-1 transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-900/60' : 'border-black bg-white'}`}>
                        <div className="text-[8px] text-[#666666] uppercase tracking-wider font-bold">CPU LOAD</div>
                        <div className={`text-sm md:text-base font-extrabold font-mono transition-colors duration-300 ${sysCpu > 70 ? 'text-red-500' : (isDarkMode ? 'text-white' : 'text-black')}`}>
                          {sysCpu}%
                        </div>
                        <div className={`w-full h-1 border overflow-hidden ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-neutral-100 border-black/10'}`}>
                          <div 
                            className={`h-full transition-all duration-300 ${sysCpu > 70 ? 'bg-red-500' : (isDarkMode ? 'bg-white' : 'bg-black')}`}
                            style={{ width: `${sysCpu}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className={`border p-3 text-center space-y-1 transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-900/60' : 'border-black bg-white'}`}>
                        <div className="text-[8px] text-[#666666] uppercase tracking-wider font-bold">RAM ALLOC</div>
                        <div className={`text-sm md:text-base font-extrabold font-mono ${isDarkMode ? 'text-white' : 'text-black'}`}>
                          {sysRam} MB
                        </div>
                        <div className={`w-full h-1 border overflow-hidden ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-neutral-100 border-black/10'}`}>
                          <div 
                            className={`h-full transition-all duration-300 ${isDarkMode ? 'bg-white' : 'bg-black'}`}
                            style={{ width: `${(sysRam/32)*100}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className={`border p-3 text-center space-y-1 transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-900/60' : 'border-black bg-white'}`}>
                        <div className="text-[8px] text-[#666666] uppercase tracking-wider font-bold">REQ / SEC</div>
                        <div className={`text-sm md:text-base font-extrabold font-mono transition-colors duration-300 ${sysRequests > 1000 ? 'text-red-500' : (isDarkMode ? 'text-white' : 'text-black')}`}>
                          {sysRequests} r/s
                        </div>
                        <div className={`w-full h-1 border overflow-hidden ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-neutral-100 border-black/10'}`}>
                          <div 
                            className={`h-full transition-all duration-300 ${sysRequests > 1000 ? 'bg-red-500' : (isDarkMode ? 'bg-white' : 'bg-black')}`}
                            style={{ width: `${Math.min((sysRequests/300)*100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* Live System Logs console */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[9px] font-bold text-[#666666]">
                        <span>TELEMETRY STREAM OUT</span>
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
                          <span>STABLE FEED</span>
                        </span>
                      </div>
                      <div className={`border p-3 font-mono text-[9px] h-28 overflow-y-auto space-y-1 select-all ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-black text-white'}`}>
                        {backendLogs.map((log, i) => (
                          <div key={i} className="leading-tight">
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Custom interaction tool */}
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={triggerTrafficSpike}
                        disabled={isSimulatingSpike}
                        className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider text-center border transition-all cursor-pointer ${
                          isSimulatingSpike 
                            ? (isDarkMode ? 'bg-neutral-900 border-neutral-800 text-neutral-500 cursor-not-allowed' : 'bg-neutral-100 text-neutral-400 border-neutral-300 cursor-not-allowed')
                            : (isDarkMode ? 'bg-white text-black border-white hover:bg-neutral-200' : 'bg-black text-white border-black hover:bg-neutral-800')
                        }`}
                      >
                        {isSimulatingSpike ? 'PEAK SIMULATION ACTIVE...' : 'INJECT TRAFFIC SPIKE'}
                      </button>
                    </div>
                  </div>
                )}

                {!['trade-bot', 'web3-swap', 'core-backend'].includes(activeProjectTab) && (
                  <div className={`w-full max-w-md mx-auto border p-5 space-y-4 transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-white text-black'}`}>
                    {/* Header */}
                    <div className={`flex justify-between items-center border-b pb-2.5 ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                      <div className={`flex items-center gap-1.5 text-xs font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>
                        <TerminalIcon className={`w-4 h-4 ${isDarkMode ? 'text-white' : 'text-black'}`} />
                        <span>DYNAMIC MODULE SANDBOX</span>
                      </div>
                      <div className={`text-[10px] font-bold px-2 py-0.5 uppercase border ${isDarkMode ? 'bg-neutral-900 border-neutral-800 text-neutral-300' : 'bg-[#F5F5F5] border-black text-black'}`}>
                        ACTIVE FEED
                      </div>
                    </div>

                    {/* Active testing module */}
                    <div className={`text-xs p-3 border font-mono space-y-1 transition-colors ${isDarkMode ? 'bg-neutral-900 border-neutral-800 text-neutral-300' : 'bg-neutral-100 border-black text-black'}`}>
                      <div>🎯 ACTIVE TESTING PROTOCOL:</div>
                      <div className={`font-sans font-extrabold text-sm uppercase ${isDarkMode ? 'text-white' : 'text-black'}`}>
                        {projects.find(p => p.id === activeProjectTab)?.title || activeProjectTab}
                      </div>
                      <div className="text-[10px] text-[#666] tracking-tight uppercase">
                        Category: {projects.find(p => p.id === activeProjectTab)?.category || 'CUSTOM COMPONENT'}
                      </div>
                    </div>

                    {/* Endpoint payload sandbox options */}
                    <div className="space-y-2">
                      <div className="text-[10px] text-[#666] uppercase tracking-widest font-bold">TRANSMIT GATEWAY SIGNAL</div>
                      <div className="grid grid-cols-2 gap-2 text-[10px] font-bold font-mono">
                        <button 
                          onClick={() => handleCustomPing('GET', '/api/v1/health')} 
                          className={`border py-2 transition uppercase text-left pl-2.5 cursor-pointer ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                        >
                          → GET /health
                        </button>
                        <button 
                          onClick={() => handleCustomPing('GET', '/api/v1/status')} 
                          className={`border py-2 transition uppercase text-left pl-2.5 cursor-pointer ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                        >
                          → GET /status
                        </button>
                        <button 
                          onClick={() => handleCustomPing('POST', '/api/v1/sync')} 
                          className={`border py-2 transition uppercase text-left pl-2.5 cursor-pointer ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                        >
                          → POST /sync
                        </button>
                        <button 
                          onClick={() => handleCustomPing('POST', '/api/v1/trigger')} 
                          className={`border py-2 transition uppercase text-left pl-2.5 cursor-pointer ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                        >
                          → POST /trigger
                        </button>
                      </div>
                    </div>

                    {/* Console logger */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[9px] font-bold text-[#666666]">
                        <span>TELEMETRY TERMINAL OUTPUT</span>
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
                          <span>STABLE CONNECTED</span>
                        </span>
                      </div>
                      <div className={`border p-3 font-mono text-[9px] h-32 overflow-y-auto space-y-1 select-all ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-black text-white'}`}>
                        {customLogs.map((log, i) => (
                          <div key={i} className="leading-tight">
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>

                    <button 
                      onClick={() => handleCustomPing('GET', '/api/v1/telemetry')}
                      className={`w-full py-2.5 text-xs uppercase font-bold tracking-widest text-center border transition cursor-pointer ${isDarkMode ? 'bg-white text-black border-white hover:bg-neutral-200' : 'bg-black text-white border-black hover:bg-neutral-800'}`}
                    >
                      EXECUTE ROUTINE TELEMETRY SCAN
                    </button>
                  </div>
                )}
              </div>

              {/* Emulator Bottom Details */}
              <div className={`mt-4 pt-3 border-t border-dashed flex flex-col md:flex-row justify-between text-[10px] font-bold ${
                isDarkMode ? 'border-neutral-800 text-neutral-500' : 'border-neutral-300 text-[#666666]'
              }`}>
                <span>SIMULATOR METRIC: SYSTEM ISOLATED</span>
                <span>SANDBOX PORT: 3000 // ABLAZE CODER</span>
              </div>
            </div>

          </div>
        </section>

        {/* STUNNING BANNER: ACCESS DEDICATED DIRECTORY FOR COMPLETED PORTFOLIO */}
        <section className="pt-8">
          <button 
            onClick={() => {
              setCurrentView('projects');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`w-full border-2 border-dashed p-10 text-center uppercase tracking-widest font-extrabold text-sm transition-all duration-500 cursor-pointer flex flex-col md:flex-row justify-center items-center gap-4 ${
              isDarkMode 
                ? 'border-neutral-800 bg-neutral-900/20 text-neutral-100 hover:border-neutral-500 hover:bg-neutral-900/60' 
                : 'border-black bg-neutral-50 text-black hover:bg-black hover:text-white'
            }`}
          >
            <span className="text-xl">🗂️</span>
            <div>
              <span className="block text-base tracking-wide font-black">DECODE ENTIRE COMPLETED SYSTEMS REGISTRY →</span>
              <span className="block text-[10px] font-mono text-neutral-500 font-bold mt-1 uppercase">
                Access dedicated projects portal with live screenshots, filter metrics, and dynamic sandbox pipelines ({projects.length} modules configured)
              </span>
            </div>
          </button>
        </section>
        </>
        ) : currentView === 'certificates' ? (
          <CertificatesPage isDarkMode={isDarkMode} />
        ) : (
          <ProjectsPage 
            projects={projects}
            isDarkMode={isDarkMode}
            setCurrentView={setCurrentView}
            setActiveProjectTab={setActiveProjectTab}
          />
        )}

        {/* ==========================================
            SECTION 3: SYSTEM LOGS & SKILLS MATRIX
            ========================================== */}
        <section id="terminal-section" className="space-y-8">
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-[0.2em] text-[#888] flex items-center gap-2">
              <span>[02. ARCHITECTURAL MONITOR]</span>
              <span className="w-12 h-px bg-black"></span>
            </div>
            <h2 className="text-3xl font-sans font-extrabold uppercase text-black tracking-tight">
              SYSTEM LOG & CONSOLE INTERACTIVE
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Box: Fully Functional Interactive Terminal Emulator */}
            <div className="lg:col-span-7 border border-black bg-black text-white p-6 font-mono flex flex-col justify-between h-[400px] relative">
              <div className="absolute top-3 right-4 flex items-center gap-3 text-[10px] text-neutral-400">
                <span>PORTAL SHELL V3</span>
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-neutral-800"></span>
                  <span className="w-2 h-2 bg-neutral-600"></span>
                  <span className="w-2 h-2 bg-white"></span>
                </div>
              </div>

              <div className="space-y-4 overflow-y-auto flex-1 pr-2 max-h-[300px]">
                <div className="text-xs text-neutral-400 leading-relaxed">
                  SYSTEM LOG INTERNET CONSOLE // HAMIDJONOV.CORE<br />
                  TYPE <span className="text-white font-bold underline">help</span> TO EXPLORE CAPABILITIES AND INTEGRATION HISTORY.<br />
                  ----------------------------------------------------------------------
                </div>

                <div className="space-y-3 text-xs leading-relaxed">
                  {terminalHistory.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center gap-2 font-bold text-white">
                        <span>root@hamidjonov:~/portfolio$</span>
                        <span>{item.cmd}</span>
                      </div>
                      <div className="text-[#EAEAEA] whitespace-pre-wrap select-all pl-4 border-l border-neutral-700 py-0.5">
                        {item.output}
                      </div>
                    </div>
                  ))}
                  <div ref={terminalBottomRef}></div>
                </div>
              </div>

              {/* Input Form */}
              <form onSubmit={handleTerminalSubmit} className="mt-4 border-t border-neutral-700 pt-3 flex items-center gap-2">
                <label className="text-xs font-bold text-white" htmlFor="terminal-input">root@hamidjonov:~$</label>
                <input 
                  id="terminal-input"
                  type="text" 
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder="type whoami, skills, projects, contact, geo or clear..." 
                  className="flex-1 bg-transparent border-none focus:outline-none text-xs text-white font-mono placeholder-neutral-500"
                />
                <button type="submit" className="text-xs text-white hover:underline transition font-bold uppercase">
                  RUN
                </button>
              </form>
            </div>

            {/* Right Box: Static Technical Core Skills & Details */}
            <div className={`lg:col-span-5 border p-6 space-y-6 flex flex-col justify-between transition-colors duration-300 ${isDarkMode ? 'border-neutral-800 bg-neutral-900/20 text-white' : 'border-black bg-white text-black'}`}>
              <div className="space-y-4">
                <div className="text-xs font-extrabold uppercase tracking-widest text-[#888]">
                  [ SYSTEM STACK INDEX ]
                </div>
                
                <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>
                  The matrix details all proven backend integrations, data models, and high-performance protocols maintained by Abdulaziz Hamidjonov.
                </p>

                <div className={`space-y-4 divide-y pt-2 ${isDarkMode ? 'divide-neutral-800' : 'divide-black'}`}>
                  <div className="space-y-1">
                    <div className="text-xs font-bold flex justify-between">
                      <span>BACKEND AUTOMATION SYSTEMS</span>
                      <span className={`font-mono ${isDarkMode ? 'text-white' : 'text-black'}`}>95% EXP</span>
                    </div>
                    <div className={`text-[10px] ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>Python (Asynchronous, Aiogram), Golang, Node.js</div>
                  </div>

                  <div className="space-y-1 pt-3">
                    <div className="text-xs font-bold flex justify-between">
                      <span>DATABASE SYSTEMS & CACHING</span>
                      <span className={`font-mono ${isDarkMode ? 'text-white' : 'text-black'}`}>90% EXP</span>
                    </div>
                    <div className={`text-[10px] ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>PostgreSQL, Redis Clustering, SQL query tuning</div>
                  </div>

                  <div className="space-y-1 pt-3">
                    <div className="text-xs font-bold flex justify-between">
                      <span>CRYPTOCURRENCY & WEB3 INTEGRATION</span>
                      <span className={`font-mono ${isDarkMode ? 'text-white' : 'text-black'}`}>85% EXP</span>
                    </div>
                    <div className={`text-[10px] ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>Solidity, Ethers.js, Binance WebSockets, Mempool Analytics</div>
                  </div>

                  <div className="space-y-1 pt-3">
                    <div className="text-xs font-bold flex justify-between">
                      <span>MONITORING & CLOUD DEPLOYMENTS</span>
                      <span className={`font-mono ${isDarkMode ? 'text-white' : 'text-black'}`}>80% EXP</span>
                    </div>
                    <div className={`text-[10px] ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>Docker, Prometheus, Grafana metrics telemetry, Linux Shells</div>
                  </div>
                </div>
              </div>

              <div className={`border-t pt-4 flex justify-between items-center text-[10px] font-bold ${isDarkMode ? 'border-neutral-800 text-neutral-500' : 'border-black text-[#888]'}`}>
                <span>COMPILED ON INTEL CORE</span>
                <span>STATUS: SECURED SYSTEMS</span>
              </div>
            </div>

          </div>
        </section>

        {/* ==========================================
            SECTION 4: CONTACT & GEO WIREFRAME
            ========================================== */}
        <section id="contact-section" className="space-y-12">
          <div className={`border-b pb-6 ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
            <div className="text-xs uppercase tracking-[0.2em] text-[#888] flex items-center gap-2">
              <span>[03. CORE GATEWAY]</span>
              <span className={`w-12 h-px ${isDarkMode ? 'bg-neutral-800' : 'bg-black'}`}></span>
            </div>
            <h2 className={`text-4xl font-sans font-extrabold uppercase tracking-tight mt-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>
              INITIATE CONTACT PROTOCOL
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left: Contact Form details */}
            <div className="lg:col-span-6 space-y-6">
              <p className={`text-sm leading-relaxed font-mono ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>
                For architectural systems design, robust custom API implementations, Telegram bot automation integrations, or smart contract consultations, dispatch an electronic signal below.
              </p>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="contact-name">Sender Identity (Name)</label>
                    <input 
                      id="contact-name"
                      type="text" 
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                      placeholder="e.g., Alice Vance" 
                      className={`w-full border p-3 text-xs font-mono focus:outline-none transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:bg-neutral-900' : 'border-black bg-white text-black focus:bg-neutral-50'}`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="contact-email">Electronic Mail (Email)</label>
                    <input 
                      id="contact-email"
                      type="email" 
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                      placeholder="e.g., client@system.xyz" 
                      className={`w-full border p-3 text-xs font-mono focus:outline-none transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:bg-neutral-900' : 'border-black bg-white text-black focus:bg-neutral-50'}`}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="contact-message">Signal Transmission (Message Details)</label>
                  <textarea 
                    id="contact-message"
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                    placeholder="Describe backend architecture specifications or bot requirements in detail..." 
                    className={`w-full border p-3 text-xs font-mono focus:outline-none transition-colors ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:bg-neutral-900' : 'border-black bg-white text-black focus:bg-neutral-50'}`}
                  ></textarea>
                </div>

                <button 
                  id="submit-contact-btn"
                  type="submit" 
                  disabled={contactStatus === 'sending'}
                  className={`w-full py-3 text-xs uppercase font-bold tracking-widest border transition-all cursor-pointer ${
                    contactStatus === 'sending' 
                      ? (isDarkMode ? 'bg-neutral-900 text-neutral-500 border-neutral-800 cursor-not-allowed' : 'bg-neutral-100 text-neutral-400 border-neutral-300 cursor-not-allowed')
                      : (isDarkMode ? 'bg-white text-black border-white hover:bg-neutral-200' : 'bg-black text-white border-black hover:bg-neutral-800')
                  }`}
                >
                  {contactStatus === 'sending' ? 'TRANSMITTING SIGNAL...' : 'DISPATCH CONTRACT SIGNAL'}
                </button>

                <AnimatePresence>
                  {contactStatus === 'success' && (
                    <motion.div 
                      id="contact-success-alert"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`border p-4 text-xs font-bold uppercase text-center ${isDarkMode ? 'border-emerald-600 bg-neutral-900 text-emerald-400' : 'border-black bg-neutral-100 text-black'}`}
                    >
                      ✓ SIGNAL TRANSMITTED SUCCESSFULLY. ABDULAZIZ WILL REPLY VIA TELEGRAM / EMAIL WITHIN 12 HOURS.
                    </motion.div>
                  )}
                  {contactStatus === 'error' && (
                    <motion.div 
                      id="contact-error-alert"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`border p-4 text-xs font-bold uppercase text-center ${isDarkMode ? 'border-red-600 bg-red-950/40 text-red-400' : 'border-red-600 bg-red-50 text-red-600'}`}
                    >
                      ⚠ TRANSMISSION FAILURE. FILL IN ALL REQUISITE CHANNELS AND REDISPATCH.
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>

            {/* Right: Namangan Geo Representation Blueprint */}
            <div className={`lg:col-span-6 border p-6 flex flex-col justify-between min-h-[350px] transition-colors duration-300 ${isDarkMode ? 'border-neutral-800 bg-neutral-900/20 text-white' : 'border-black bg-white text-black'}`}>
              <div className="space-y-4">
                <div className="text-xs font-extrabold uppercase tracking-widest text-[#888] flex justify-between">
                  <span>[ GEO-COORDINATE BLUEPRINT ]</span>
                  <span className={isDarkMode ? 'text-white' : 'text-black'}>NAMANGAN // UZBEKISTAN</span>
                </div>

                {/* Styled Wireframe Map Visual Grid representation of Namangan */}
                <div className={`w-full h-56 border relative overflow-hidden flex items-center justify-center transition-colors duration-300 ${isDarkMode ? 'border-neutral-800 bg-neutral-950/80' : 'border-black bg-white'}`}>
                  
                  {/* Background architectural guidelines */}
                  <div className={`absolute inset-0 architectural-grid opacity-10 ${isDarkMode ? 'invert' : ''}`}></div>
                  <div className={`absolute top-1/2 left-0 w-full h-px ${isDarkMode ? 'bg-white/10' : 'bg-black/10'}`}></div>
                  <div className={`absolute left-1/2 top-0 w-px h-full ${isDarkMode ? 'bg-white/10' : 'bg-black/10'}`}></div>
                  
                  {/* Stylized concentric coordinate circles */}
                  <div className={`absolute w-44 h-44 rounded-full border animate-ping duration-[6000ms] ${isDarkMode ? 'border-white/5' : 'border-black/5'}`}></div>
                  <div className={`absolute w-28 h-28 rounded-full border ${isDarkMode ? 'border-white/10' : 'border-black/10'}`}></div>
                  <div className={`absolute w-12 h-12 rounded-full border border-dashed ${isDarkMode ? 'border-white/20' : 'border-black/20'}`}></div>

                  {/* Core Namangan Anchor point */}
                  <div className="absolute top-[48%] left-[52%] flex flex-col items-center">
                    <span className={`w-3 h-3 inline-block relative ${isDarkMode ? 'bg-white' : 'bg-black'}`}>
                      <span className={`absolute inset-0 animate-ping opacity-75 ${isDarkMode ? 'bg-white' : 'bg-black'}`}></span>
                    </span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 mt-2 whitespace-nowrap uppercase tracking-widest ${isDarkMode ? 'bg-white text-black' : 'bg-black text-white'}`}>
                      NAMANGAN ENGINE ROOM
                    </span>
                    <span className={`text-[8px] font-bold mt-1 px-1 border font-mono ${isDarkMode ? 'text-neutral-300 bg-neutral-900 border-neutral-800' : 'text-neutral-600 bg-white/80 border-black'}`}>
                      41.0011° N, 71.6683° E
                    </span>
                  </div>

                  {/* Aesthetic coordinate telemetry data overlays */}
                  <div className="absolute bottom-2 left-2 text-[8px] text-[#888] font-bold space-y-0.5">
                    <div>UZB DIRECT OVERHEAD PASS</div>
                    <div>SECTOR: CENTRAL ASIA</div>
                  </div>

                  <div className="absolute top-2 right-2 text-[8px] text-[#888] font-bold text-right space-y-0.5">
                    <div>AZIMUTH: 142.15°</div>
                    <div>ELEVATION: 476m</div>
                  </div>
                </div>
              </div>

              {/* Monolithic list of quick gateways */}
              <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] uppercase font-bold text-center">
                <a 
                  id="gate-telegram"
                  href="https://t.me/ablaze_coder" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`border p-2 transition ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                >
                  TELEGRAM
                </a>
                <a 
                  id="gate-github"
                  href="https://github.com/abdulaziz-python" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`border p-2 transition ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                >
                  GITHUB
                </a>
                <a 
                  id="gate-email"
                  href="mailto:ablaze.coder@proton.me" 
                  className={`border p-2 transition ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white hover:bg-white hover:text-black hover:border-white' : 'border-black bg-white text-black hover:bg-black hover:text-white'}`}
                >
                  EMAIL
                </a>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ==========================================
          SYSTEM FOOTER
          ========================================== */}
      <footer id="sys-footer" className={`mt-32 border-t text-xs py-8 px-6 md:px-12 transition-colors duration-300 ${isDarkMode ? 'border-neutral-800 bg-neutral-950 text-neutral-400' : 'border-black bg-[#F5F5F5] text-neutral-600'}`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <div className={`font-bold uppercase tracking-wider text-xs ${isDarkMode ? 'text-white' : 'text-black'}`}>
              ABDULAZIZ HAMIDJONOV // @ablaze_coder
            </div>
            <div className="text-[10px] font-mono">
              Designed with strict architectural bento rules. High-contrast architectural monochrome layout.
            </div>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-2 text-[10px] font-bold uppercase text-[#666]">
            <div>© 2026 ALL INTELLECTUAL ASSETS RESERVED</div>
            <div className={`transition ${isDarkMode ? 'text-white hover:underline' : 'text-black hover:underline'}`}>
              <a href="#hero-section">TOP LAYER ↑</a>
            </div>
          </div>
        </div>
      </footer>

      {/* ==========================================
          ADMIN GATEWAY AUTHENTICATION DIALOG (Passcode Modal)
          ========================================== */}
      <AnimatePresence>
        {isAdminOpen && !isAdminAuthenticated && (
          <motion.div 
            id="admin-auth-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-sm transition-colors duration-300 ${isDarkMode ? 'bg-black/90' : 'bg-white/95'}`}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`border-2 p-6 md:p-8 w-full max-w-md relative divide-y transition-colors duration-300 ${isDarkMode ? 'border-neutral-800 bg-neutral-950 divide-neutral-800' : 'border-black bg-white divide-black'}`}
            >
              <div className="pb-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 animate-pulse ${isDarkMode ? 'bg-white' : 'bg-black'}`}></div>
                  <span className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-black'}`}>CORE ACCESS INITIALIZATION</span>
                </div>
                <button 
                  onClick={() => {
                    setIsAdminOpen(false);
                    setPasscodeError('');
                    setPasscodeAttempt('');
                  }}
                  className={`text-xs uppercase font-bold hover:underline cursor-pointer ${isDarkMode ? 'text-white' : 'text-black'}`}
                >
                  [CLOSE X]
                </button>
              </div>

              <form onSubmit={handlePasscodeSubmit} className="pt-6 space-y-4 font-mono">
                <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>
                  🔐 Entering isolated administrative matrix. Submit security authorization key to unlock metrics & dynamic project modules.
                </p>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="admin-pass">SECURITY PASSCODE (DEFAULT: "admin")</label>
                  <input 
                    id="admin-pass"
                    type="password"
                    required
                    value={passcodeAttempt}
                    onChange={(e) => setPasscodeAttempt(e.target.value)}
                    placeholder="Enter security passcode..."
                    className={`w-full border p-3 text-xs font-mono focus:outline-none ${isDarkMode ? 'border-neutral-800 bg-neutral-900 text-white focus:border-white' : 'border-black bg-white text-black focus:border-black'}`}
                    autoFocus
                  />
                </div>

                {passcodeError && (
                  <div className="text-[10px] font-extrabold text-red-600 uppercase">
                    {passcodeError}
                  </div>
                )}

                <button 
                  type="submit"
                  className={`w-full py-3 text-xs uppercase font-bold tracking-widest border transition-all cursor-pointer ${isDarkMode ? 'bg-white text-black border-white hover:bg-neutral-200' : 'bg-black text-white border-black hover:bg-neutral-800'}`}
                >
                  DECRYPT & AUTHENTICATE CORE
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==========================================
          ADMINISTRATIVE CONTROL PANEL (Dashboard)
          ========================================== */}
      <AnimatePresence>
        {isAdminOpen && isAdminAuthenticated && (
          <motion.div 
            id="admin-dashboard-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[99] overflow-y-auto transition-colors duration-500 ${
              isDarkMode ? 'bg-neutral-950 text-white' : 'bg-white text-black'
            }`}
          >
            {/* Top Navigation Bar */}
            <div className={`border-b sticky top-0 z-[100] text-xs py-4 px-6 md:px-12 flex justify-between items-center transition-colors duration-500 ${
              isDarkMode ? 'bg-neutral-900/95 backdrop-blur border-neutral-800' : 'bg-white border-black'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-none animate-pulse"></div>
                <div>
                  <span className={`font-extrabold uppercase ${isDarkMode ? 'text-white' : 'text-black'}`}>[ ADMINISTRATIVE PORTAL ACCESS GRANTED ]</span>
                  <span className={`mx-2 ${isDarkMode ? 'text-neutral-700' : 'text-[#888]'}`}>|</span>
                  <span className={`hidden sm:inline uppercase font-mono ${isDarkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>CORE HOSTING SERVICES</span>
                </div>
              </div>

              <button 
                onClick={() => setIsAdminOpen(false)}
                className={`px-3 py-1 text-[10px] uppercase font-bold border transition cursor-pointer ${
                  isDarkMode 
                    ? 'bg-white text-black border-white hover:bg-neutral-200' 
                    : 'bg-black text-white border-black hover:bg-neutral-800'
                }`}
              >
                Exit Control Console [X]
              </button>
            </div>

            <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 space-y-12">
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`border p-6 space-y-1 ${
                  isDarkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-black'
                }`}>
                  <div className="text-[10px] text-[#888] uppercase font-bold tracking-wider">CUMULATIVE VIEW STATS</div>
                  <div className={`text-4xl font-sans font-extrabold ${isDarkMode ? 'text-white' : 'text-black'}`}>
                    {projects.reduce((acc, p) => acc + (p.views || 0), 0).toLocaleString()}
                  </div>
                  <div className="text-[9px] text-neutral-500 font-mono">Dynamic client-side counts verified</div>
                </div>

                <div className={`border p-6 space-y-1 ${
                  isDarkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-black'
                }`}>
                  <div className="text-[10px] text-[#888] uppercase font-bold tracking-wider">DEPLOYED ACTIVE MODULES</div>
                  <div className={`text-4xl font-sans font-extrabold ${isDarkMode ? 'text-white' : 'text-black'}`}>
                    {projects.length}
                  </div>
                  <div className="text-[9px] text-neutral-500 font-mono">Real-time indexed Firestore nodes</div>
                </div>

                <div className={`border p-6 space-y-1 ${
                  isDarkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-black'
                }`}>
                  <div className="text-[10px] text-[#888] uppercase font-bold tracking-wider">USER DISPATCH INBOX</div>
                  <div className={`text-4xl font-sans font-extrabold ${isDarkMode ? 'text-white' : 'text-black'}`}>
                    {messages.length}
                  </div>
                  <div className="text-[9px] text-neutral-500 font-mono">Total signals received from landing page</div>
                </div>
              </div>

              {/* Main Workspace Split Grid */}
              <div className={`grid grid-cols-1 lg:grid-cols-12 gap-12 border-t pt-8 ${
                isDarkMode ? 'border-neutral-800' : 'border-black'
              }`}>
                
                {/* Left Side: Stats and Messages Inbox */}
                <div className="lg:col-span-6 space-y-12">
                  
                  {/* Stats Leaderboard section */}
                  <div className="space-y-4">
                    <div className={`border-b pb-3 ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                      <h3 className={`text-sm uppercase tracking-widest font-extrabold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>
                        <Eye className="w-4 h-4" />
                        <span>MODULE VIEW STATS LEADERBOARD</span>
                      </h3>
                    </div>

                    <div className={`border p-6 space-y-4 ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-black'}`}>
                      {projects.map(proj => {
                        const views = proj.views || 0;
                        const maxViews = Math.max(...projects.map(p => p.views || 0), 1);
                        const percent = (views / maxViews) * 100;
                        return (
                          <div key={proj.id} className="space-y-1 font-mono text-xs">
                            <div className="flex justify-between items-baseline font-sans font-bold">
                              <span className={isDarkMode ? 'text-white' : 'text-black'}>{proj.title}</span>
                              <span className={isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}>{views} views</span>
                            </div>
                            <div className={`w-full h-4 border overflow-hidden relative ${isDarkMode ? 'bg-neutral-950 border-neutral-800' : 'bg-neutral-100 border-black/10'}`}>
                              <div 
                                className={`h-full transition-all duration-500 ${isDarkMode ? 'bg-emerald-500' : 'bg-black'}`}
                                style={{ width: `${percent}%` }}
                              ></div>
                              <span className="absolute right-2 top-0 text-[8px] leading-[15px] font-bold text-white mix-blend-difference">
                                {percent.toFixed(0)}% weight
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Messages Inbox section */}
                  <div className="space-y-4">
                    <div className={`border-b pb-3 ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                      <h3 className={`text-sm uppercase tracking-widest font-extrabold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>
                        <MessageSquare className="w-4 h-4" />
                        <span>ELECTRONIC DISPATCH INBOX ({messages.length})</span>
                      </h3>
                    </div>

                    <div className="max-h-[500px] overflow-y-auto space-y-4 pr-2">
                      {messages.length === 0 ? (
                        <div className={`border border-dashed p-8 text-center text-xs font-mono ${isDarkMode ? 'border-neutral-800 text-neutral-500' : 'border-black text-neutral-500'}`}>
                          NO SIGNALS TRANSMITTED YET. SYSTEM IDLE.
                        </div>
                      ) : (
                        messages.map(msg => (
                          <div key={msg.id} className={`border p-5 space-y-3 ${isDarkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-black'}`}>
                            <div className={`flex justify-between items-start text-xs font-bold border-b pb-2 ${
                              isDarkMode ? 'border-neutral-800' : 'border-neutral-100'
                            }`}>
                              <div>
                                <span className={`uppercase block ${isDarkMode ? 'text-white' : 'text-black'}`}>{msg.name}</span>
                                <a href={`mailto:${msg.email}`} className={`font-mono hover:underline block text-[10px] mt-0.5 ${
                                  isDarkMode ? 'text-neutral-400' : 'text-neutral-500'
                                }`}>
                                  {msg.email}
                                </a>
                              </div>
                              <span className={`text-[9px] font-mono ${isDarkMode ? 'text-neutral-500' : 'text-[#888]'}`}>
                                {new Date(msg.timestamp).toLocaleString('en-US', { hour12: false })}
                              </span>
                            </div>
                            <p className={`text-xs leading-relaxed font-mono p-3 border whitespace-pre-wrap ${
                              isDarkMode 
                                ? 'bg-neutral-950 border-neutral-800 text-neutral-200' 
                                : 'bg-neutral-50 border-neutral-200 text-black'
                            }`}>
                              {msg.message}
                            </p>
                            <div className="text-right">
                              <a 
                                href={`mailto:${msg.email}?subject=Regarding your Ablaze Portfolio signal inquiry&body=Hello ${msg.name},%0D%0DThank you for contacting me. I reviewed your specifications:`}
                                className={`inline-block border px-3 py-1 text-[9px] uppercase font-bold transition cursor-pointer ${
                                  isDarkMode 
                                    ? 'bg-neutral-950 text-white border-neutral-700 hover:bg-white hover:text-black' 
                                    : 'bg-white text-black border-black hover:bg-black hover:text-white'
                                }`}
                              >
                                DISPATCH EMAIL RESPONSE
                              </a>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

                {/* Right Side: Deploy New Module Form */}
                <div className="lg:col-span-6 space-y-4">
                  <div className={`border-b pb-3 ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                    <h3 className={`text-sm uppercase tracking-widest font-extrabold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>
                      <Plus className="w-4 h-4" />
                      <span>DEPLOY NEW SYSTEM MODULE</span>
                    </h3>
                  </div>

                  <form onSubmit={handleAddProject} className={`border p-6 space-y-4 font-mono text-xs transition-colors duration-500 ${
                    isDarkMode ? 'bg-neutral-900/40 border-neutral-800 text-white' : 'bg-white border-black text-black'
                  }`}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-slug">SYSTEM ID / SLUG</label>
                        <input 
                          id="proj-slug"
                          type="text" 
                          required
                          value={newProj.id}
                          onChange={(e) => setNewProj({...newProj, id: e.target.value})}
                          placeholder="e.g., scale-router" 
                          className={`w-full border p-2.5 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black focus:border-neutral-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-num">IDENTIFIER NUMBER</label>
                        <input 
                          id="proj-num"
                          type="text" 
                          required
                          value={newProj.num}
                          onChange={(e) => {
                            setNewProj({...newProj, num: e.target.value});
                          }}
                          placeholder="e.g., 04" 
                          className={`w-full border p-2.5 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black focus:border-neutral-700'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-title">ENTERPRISE TITLE</label>
                      <input 
                        id="proj-title"
                        type="text" 
                        required
                        value={newProj.title}
                        onChange={(e) => setNewProj({...newProj, title: e.target.value})}
                        placeholder="e.g., APEX WEBSOCKET ROUTER" 
                        className={`w-full border p-2.5 focus:outline-none transition-colors uppercase ${
                          isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black focus:border-neutral-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-sub">SUBTITLE DESCRIPTOR</label>
                      <input 
                        id="proj-sub"
                        type="text" 
                        required
                        value={newProj.subtitle}
                        onChange={(e) => setNewProj({...newProj, subtitle: e.target.value})}
                        placeholder="e.g., High-throughput connection signals proxy layer" 
                        className={`w-full border p-2.5 focus:outline-none transition-colors ${
                          isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black focus:border-neutral-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-cat">CLASSIFIED CATEGORY</label>
                      <select 
                        id="proj-cat"
                        value={newProj.category}
                        onChange={(e) => setNewProj({...newProj, category: e.target.value as any})}
                        className={`w-full border p-2.5 focus:outline-none transition-colors font-bold ${
                          isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white' : 'border-black bg-white text-black'
                        }`}
                      >
                        <option value="TELEGRAM BOT">TELEGRAM BOT</option>
                        <option value="DEFI & WEB3">DEFI & WEB3</option>
                        <option value="BACKEND ENGINE">BACKEND ENGINE</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-image">IMAGE URL (SCREENSHOT / GRAPHIC ART)</label>
                      <input 
                        id="proj-image"
                        type="text" 
                        value={newProj.imageUrl}
                        onChange={(e) => setNewProj({...newProj, imageUrl: e.target.value})}
                        placeholder="e.g., https://images.unsplash.com/photo-..." 
                        className={`w-full border p-2.5 focus:outline-none transition-colors ${
                          isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black focus:border-neutral-700'
                        }`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-desc">ARCHITECTURAL SPEC DETAILS (DESCRIPTION)</label>
                      <textarea 
                        id="proj-desc"
                        rows={4}
                        required
                        value={newProj.description}
                        onChange={(e) => setNewProj({...newProj, description: e.target.value})}
                        placeholder="Detailed documentation of features, speeds, latencies, caching models..." 
                        className={`w-full border p-2.5 focus:outline-none transition-colors ${
                          isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black focus:border-neutral-700'
                        }`}
                      ></textarea>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-puzb">UZB COST (Uzs)</label>
                        <input 
                          id="proj-puzb"
                          type="text" 
                          value={newProj.priceUzb}
                          onChange={(e) => setNewProj({...newProj, priceUzb: e.target.value})}
                          placeholder="e.g., 18,000,000" 
                          className={`w-full border p-2.5 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black focus:border-neutral-700'
                          }`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-pusd">USD COST ($)</label>
                        <input 
                          id="proj-pusd"
                          type="text" 
                          value={newProj.priceUsd}
                          onChange={(e) => setNewProj({...newProj, priceUsd: e.target.value})}
                          placeholder="e.g., 1,500" 
                          className={`w-full border p-2.5 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black focus:border-neutral-700'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-[#888]" htmlFor="proj-tech">TECH STACK (COMMA SEPARATED)</label>
                      <input 
                        id="proj-tech"
                        type="text" 
                        value={newProj.techStack}
                        onChange={(e) => setNewProj({...newProj, techStack: e.target.value})}
                        placeholder="e.g., Golang, Docker, Redis, gRPC, Protobuf" 
                        className={`w-full border p-2.5 focus:outline-none transition-colors ${
                          isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black focus:border-neutral-700'
                        }`}
                      />
                    </div>

                    {/* Specifications Section */}
                    <div className={`space-y-2 pt-2 border-t border-dashed ${isDarkMode ? 'border-neutral-800' : 'border-neutral-200'}`}>
                      <div className="text-[10px] text-[#888] font-bold uppercase">METRIC SPECIFICATIONS (UP TO 3 CHANNELS)</div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input 
                          type="text" 
                          value={newProj.spec1Label}
                          onChange={(e) => setNewProj({...newProj, spec1Label: e.target.value})}
                          placeholder="Spec 1 Label (e.g., Latency)" 
                          className={`border p-2 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black'
                          }`}
                        />
                        <input 
                          type="text" 
                          value={newProj.spec1Value}
                          onChange={(e) => setNewProj({...newProj, spec1Value: e.target.value})}
                          placeholder="Spec 1 Value (e.g., < 2ms)" 
                          className={`border p-2 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black'
                          }`}
                        />
                        <input 
                          type="text" 
                          value={newProj.spec2Label}
                          onChange={(e) => setNewProj({...newProj, spec2Label: e.target.value})}
                          placeholder="Spec 2 Label (e.g., Uptime)" 
                          className={`border p-2 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black'
                          }`}
                        />
                        <input 
                          type="text" 
                          value={newProj.spec2Value}
                          onChange={(e) => setNewProj({...newProj, spec2Value: e.target.value})}
                          placeholder="Spec 2 Value (e.g., 99.99%)" 
                          className={`border p-2 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black'
                          }`}
                        />
                        <input 
                          type="text" 
                          value={newProj.spec3Label}
                          onChange={(e) => setNewProj({...newProj, spec3Label: e.target.value})}
                          placeholder="Spec 3 Label (e.g., Throttle)" 
                          className={`border p-2 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black'
                          }`}
                        />
                        <input 
                          type="text" 
                          value={newProj.spec3Value}
                          onChange={(e) => setNewProj({...newProj, spec3Value: e.target.value})}
                          placeholder="Spec 3 Value (e.g., Token Bucket)" 
                          className={`border p-2 focus:outline-none transition-colors ${
                            isDarkMode ? 'border-neutral-800 bg-neutral-950 text-white focus:border-neutral-500' : 'border-black bg-white text-black'
                          }`}
                        />
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={formStatus === 'saving'}
                      className={`w-full py-3.5 text-xs uppercase font-bold tracking-widest border transition-all cursor-pointer ${
                        isDarkMode 
                          ? 'bg-white text-black border-white hover:bg-neutral-200' 
                          : 'bg-black text-white border-black hover:bg-neutral-800'
                      }`}
                    >
                      {formStatus === 'saving' ? 'UPLOADING BLUEPRINT TO REGISTRY...' : 'DEPLOY MODULE CODE'}
                    </button>

                    <AnimatePresence>
                      {formStatus === 'success' && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className={`border p-3 text-center uppercase font-extrabold ${
                            isDarkMode ? 'border-emerald-600 bg-neutral-900 text-emerald-400' : 'border-black bg-neutral-100 text-black'
                          }`}
                        >
                          ✓ DEPLOYMENT GRANTED. MODULE RE-INDEXED AND LIVE ON STOREFRONT.
                        </motion.div>
                      )}
                      {formStatus === 'error' && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className={`border p-3 text-center uppercase font-extrabold ${
                            isDarkMode ? 'border-red-600 bg-red-950/40 text-red-400' : 'border-red-600 bg-red-50 text-red-600'
                          }`}
                        >
                          ⚠ TRANSACTION REVERTED. SUBMIT ALL CORE FIELDS CORRECTLY.
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </form>
                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
