import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  increment, 
  setDoc,
  getDoc,
  query,
  orderBy,
  onSnapshot
} from "firebase/firestore";

// Firebase App Configuration from firebase-applet-config.json
const firebaseConfig = {
  projectId: "trim-zephyr-72t1j",
  appId: "1:477063094824:web:1722ee86c1be4fcb0e0b1d",
  apiKey: "AIzaSyB3paBed8Tme6Z2QqvbEOZ7juzQOOHiQn4",
  authDomain: "trim-zephyr-72t1j.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-abdulazizhamidjo-db11b575-a1cd-46d8-bbc1-d44f7ee575d7",
  storageBucket: "trim-zephyr-72t1j.firebasestorage.app",
  messagingSenderId: "477063094824"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export interface Project {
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
  views: number;
  createdAt: number;
  image?: string;
}

export interface UserMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  timestamp: number;
}

// 5 different very minimalist and awesome images
export const MINIMALIST_IMAGES = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80', // Elegant curved black & white abstract
  'https://images.unsplash.com/photo-1604871000636-074fa5117945?auto=format&fit=crop&w=800&q=80', // Minimal line artwork
  'https://images.unsplash.com/photo-1618005198143-e52834e57aa6?auto=format&fit=crop&w=800&q=80', // Brutalist concrete shapes
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80', // Modern architecture shadow play
  'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80'  // Dark monochrome geometric design
];

// Default projects to seed if collection is empty
const SEED_PROJECTS: Omit<Project, 'views' | 'createdAt'>[] = [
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
    accent: '#000000',
    image: MINIMALIST_IMAGES[0]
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
    accent: '#000000',
    image: MINIMALIST_IMAGES[1]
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
    accent: '#000000',
    image: MINIMALIST_IMAGES[2]
  }
];

// Helper to seed database if empty and fetch projects
export async function getProjects(): Promise<Project[]> {
  try {
    const projectsCol = collection(db, "projects");
    const snapshot = await getDocs(projectsCol);
    
    if (snapshot.empty) {
      // Seed default projects
      const seeded: Project[] = [];
      for (const p of SEED_PROJECTS) {
        const docRef = doc(projectsCol, p.id);
        const projectData: Project = {
          ...p,
          views: 0,
          createdAt: Date.now()
        };
        await setDoc(docRef, projectData);
        seeded.push(projectData);
      }
      return seeded.sort((a, b) => Number(a.num) - Number(b.num));
    }
    
    const projects: Project[] = [];
    snapshot.forEach((doc) => {
      projects.push({ id: doc.id, ...doc.data() } as Project);
    });
    return projects.sort((a, b) => Number(a.num) - Number(b.num));
  } catch (error) {
    console.error("Error getting projects:", error);
    // Fallback to offline defaults
    return SEED_PROJECTS.map((p, index) => ({
      ...p,
      views: 0,
      createdAt: Date.now()
    }));
  }
}

// Increment project view count
export async function incrementProjectViews(projectId: string): Promise<void> {
  try {
    const projectRef = doc(db, "projects", projectId);
    await updateDoc(projectRef, {
      views: increment(1)
    });
  } catch (error) {
    console.error("Error incrementing project views:", error);
  }
}

// Add a new project
export async function addProject(project: Omit<Project, 'views' | 'createdAt'>): Promise<void> {
  const projectRef = doc(db, "projects", project.id);
  const newProject: Project = {
    ...project,
    views: 0,
    createdAt: Date.now()
  };
  await setDoc(projectRef, newProject);
}

// Delete project
export async function deleteProject(projectId: string): Promise<void> {
  const projectRef = doc(db, "projects", projectId);
  // Optional if we want deletion support in the admin panel
  // await deleteDoc(projectRef);
}

// Send contact message
export async function sendContactMessage(name: string, email: string, message: string): Promise<void> {
  const messagesCol = collection(db, "messages");
  await addDoc(messagesCol, {
    name,
    email,
    message,
    timestamp: Date.now()
  });
}

// Listen to contact messages (real-time stream)
export function subscribeToMessages(callback: (messages: UserMessage[]) => void) {
  const messagesCol = collection(db, "messages");
  const q = query(messagesCol, orderBy("timestamp", "desc"));
  return onSnapshot(q, (snapshot) => {
    const messages: UserMessage[] = [];
    snapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() } as UserMessage);
    });
    callback(messages);
  });
}

// Listen to projects (real-time stream)
export function subscribeToProjects(callback: (projects: Project[]) => void) {
  const projectsCol = collection(db, "projects");
  return onSnapshot(projectsCol, (snapshot) => {
    const projects: Project[] = [];
    snapshot.forEach((doc) => {
      projects.push({ id: doc.id, ...doc.data() } as Project);
    });
    callback(projects.sort((a, b) => Number(a.num) - Number(b.num)));
  });
}
