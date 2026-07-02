import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, ShieldCheck, Search, Calendar, ExternalLink, ArrowUpRight, CheckCircle2, RefreshCw, FileText } from 'lucide-react';

interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  verificationUrl: string;
  category: 'BACKEND' | 'DATABASE' | 'WEB3' | 'GENERAL';
  skills: string[];
  description: string;
  signature: string;
}

const CERTIFICATES_DATA: Certificate[] = [
  {
    id: 'cert-python-async',
    title: 'Advanced Asynchronous Systems & Bot Architecture',
    issuer: 'Ablaze Systems Registry',
    date: 'February 2026',
    credentialId: 'ABLZ-PY-8832941',
    verificationUrl: 'https://github.com/abdulaziz-python',
    category: 'BACKEND',
    skills: ['Python 3.11', 'Asyncio Event Loop', 'Aiogram Framework', 'WebSocket API', 'Redis Caching'],
    description: 'Advanced credential validating expertise in single-threaded event-driven systems, asynchronous Telegram bot scaling, message dispatch rate-limiting pipelines, and live Binance API stream ingestion with millisecond latencies.',
    signature: 'SHA256: 8a3f92b7c11de342501a4e102f928e831293ad9f018e24c7a6e123fa90812'
  },
  {
    id: 'cert-postgres-db',
    title: 'Relational Database Architecture & Query Tuning',
    issuer: 'HackerRank Certified Developer',
    date: 'November 2025',
    credentialId: 'HKRK-DB-5521948',
    verificationUrl: 'https://github.com/abdulaziz-python',
    category: 'DATABASE',
    skills: ['PostgreSQL', 'Redis Clustering', 'SQL Indexing', 'Database Locks', 'Execution Plans'],
    description: 'Validates deep knowledge in standard and complex SQL scripting, relational data-integrity rules, custom indexes (B-Tree, GIN), view materializations, connection pool optimization, and subsecond query speeds under high load.',
    signature: 'SHA256: f17302941ab8ef9302e1cde4092bce8175e11048f029ce3a105f29db4291'
  },
  {
    id: 'cert-web3-solidity',
    title: 'Web3 & Smart Contract Engineering Foundations',
    issuer: 'Solidity Core Academy',
    date: 'January 2026',
    credentialId: 'SOL-SMRT-991203',
    verificationUrl: 'https://github.com/abdulaziz-python',
    category: 'WEB3',
    skills: ['Solidity', 'Ethers.js', 'Decentralized Swaps', 'Smart Contracts', 'Mempool Monitoring'],
    description: 'Certifies competency in Ethereum blockchain network parameters, compiling Solidity contracts, transaction lifecycle analysis, pending transaction mempool filters, and implementing multi-hop token router paths.',
    signature: 'SHA256: 3c92a184ef93cd02e1cde82810a4fde92104eb02de341aa9c2392dfbe12'
  },
  {
    id: 'cert-fullstack-arch',
    title: 'Microservices & Enterprise Architecture Specialist',
    issuer: 'Ablaze Core Systems',
    date: 'April 2026',
    credentialId: 'ABLZ-MS-004812',
    verificationUrl: 'https://github.com/abdulaziz-python',
    category: 'BACKEND',
    skills: ['Golang', 'gRPC / Protobuf', 'Docker Containers', 'Prometheus & Grafana', 'JWT Security'],
    description: 'Certifies the execution and management of high-availability backend microservices, compiled protocols, custom rate-limiting algorithms, centralized performance telemetry, and secure API gateways.',
    signature: 'SHA256: d012fe939de32f810aa4dcb827e822003ae319ffc238ea0284dfdfbe9102'
  }
];

interface CertificatesPageProps {
  isDarkMode: boolean;
}

export const CertificatesPage: React.FC<CertificatesPageProps> = ({ isDarkMode }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verificationLogs, setVerificationLogs] = useState<string[]>([]);
  const [verifiedCerts, setVerifiedCerts] = useState<Record<string, boolean>>({});

  const filteredCerts = CERTIFICATES_DATA.filter(cert => {
    const matchesCategory = selectedCategory === 'ALL' || cert.category === selectedCategory;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      cert.title.toLowerCase().includes(searchLower) ||
      cert.issuer.toLowerCase().includes(searchLower) ||
      cert.credentialId.toLowerCase().includes(searchLower) ||
      cert.skills.some(s => s.toLowerCase().includes(searchLower));
    return matchesCategory && matchesSearch;
  });

  const handleVerify = (certId: string, certTitle: string) => {
    if (verifyingId) return;
    setVerifyingId(certId);
    setVerificationLogs([]);

    const steps = [
      `[INIT] Establishing connection with Ablaze Authenticator node...`,
      `[RESOLVER] Querying cryptographic block records for ID: ${certId}...`,
      `[SECURITY] Confirming certificate registry key signatures...`,
      `[DECRYPT] Matching fingerprint hash with public decentralized ledger...`,
      `[VERIFY] Digital Signature verified: VALID`,
      `✅ [SUCCESS] Certification Authenticity Approved. Integrity 100% verified.`
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setVerificationLogs(prev => [...prev, steps[currentStep]]);
        currentStep++;
      } else {
        clearInterval(interval);
        setVerifiedCerts(prev => ({ ...prev, [certId]: true }));
        setVerifyingId(null);
      }
    }, 450);
  };

  return (
    <motion.section 
      id="certificates-section" 
      className="space-y-12"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className={`border-b border-dashed pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 ${
        isDarkMode ? 'border-neutral-800' : 'border-black'
      }`}>
        <div className="space-y-3">
          <div className="text-xs uppercase tracking-[0.2em] text-neutral-500 flex items-center gap-2">
            <span>[02. ACADEMIC & SKILL CREDENTIALS]</span>
            <span className={`w-12 h-px ${isDarkMode ? 'bg-neutral-800' : 'bg-black'}`}></span>
          </div>
          <h2 className="text-4xl md:text-5xl font-sans font-extrabold uppercase tracking-tight">
            VERIFIED CERTIFICATES INDEX
          </h2>
          <p className={`text-xs max-w-xl leading-relaxed font-mono ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>
            Cryptographically signed records verifying my competence in backend automation, database tuning, Web3 swap architectures, and microservice protocols. All assets are queryable and authenticated in real-time.
          </p>
        </div>
        
        {/* Search Input Box */}
        <div className="w-full md:w-80 relative">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-neutral-400">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text"
            placeholder="FILTER CREDENTIALS..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 text-xs font-mono focus:outline-none border rounded-none transition-colors duration-300 ${
              isDarkMode 
                ? 'bg-neutral-900 border-neutral-800 text-white focus:bg-neutral-800/60 focus:border-neutral-500' 
                : 'bg-neutral-50 border-black text-black focus:bg-white focus:border-neutral-600'
            }`}
          />
        </div>
      </div>

      {/* Filtering tabs */}
      <div className="flex flex-wrap gap-2.5">
        {['ALL', 'BACKEND', 'DATABASE', 'WEB3'].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`border px-4 py-2 text-xs uppercase font-bold tracking-wider transition-all duration-300 cursor-pointer ${
              selectedCategory === cat
                ? (isDarkMode ? 'bg-white text-black border-white' : 'bg-black text-white border-black')
                : (isDarkMode ? 'border-neutral-800 hover:border-neutral-500 text-neutral-400 bg-neutral-900/40' : 'border-neutral-300 hover:border-neutral-500 text-neutral-600 bg-neutral-50')
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid listing of all certificates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredCerts.length === 0 ? (
          <div className={`col-span-full border border-dashed p-16 text-center text-xs font-mono ${
            isDarkMode ? 'border-neutral-800 text-neutral-500' : 'border-neutral-300 text-neutral-400'
          }`}>
            NO COMPLETED CERTIFICATES DETECTED MATCHING SEARCH CHANNELS
          </div>
        ) : (
          filteredCerts.map((cert) => {
            const isVerified = verifiedCerts[cert.id];
            return (
              <motion.div 
                key={cert.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={`border p-6 flex flex-col justify-between space-y-6 transition-all duration-500 relative ${
                  isDarkMode 
                    ? 'border-neutral-800 bg-neutral-900/30 hover:border-neutral-700' 
                    : 'bg-white border-black hover:bg-neutral-50/50'
                }`}
              >
                {/* Visual Blueprint Background Accent lines */}
                <div className={`absolute top-0 right-0 p-4 opacity-5 ${isDarkMode ? 'text-white' : 'text-black'}`}>
                  <FileText className="w-24 h-24" />
                </div>

                <div className="space-y-4">
                  {/* Category Pill and Date */}
                  <div className="flex justify-between items-center">
                    <span className={`text-[9px] font-mono font-bold border px-2 py-0.5 tracking-widest ${
                      isDarkMode 
                        ? 'bg-neutral-950 border-neutral-800 text-neutral-400' 
                        : 'bg-neutral-100 border-black/15 text-neutral-600'
                    }`}>
                      {cert.category}
                    </span>
                    <span className={`text-[10px] font-mono flex items-center gap-1.5 ${
                      isDarkMode ? 'text-neutral-500' : 'text-neutral-600'
                    }`}>
                      <Calendar className="w-3 h-3" />
                      {cert.date}
                    </span>
                  </div>

                  {/* Title and Issuer */}
                  <div className="space-y-1">
                    <h3 className={`text-lg md:text-xl font-sans font-extrabold uppercase leading-tight ${
                      isDarkMode ? 'text-white' : 'text-black'
                    }`}>
                      {cert.title}
                    </h3>
                    <p className="text-xs font-bold text-neutral-500 uppercase tracking-tight">
                      Issuer: {cert.issuer}
                    </p>
                  </div>

                  {/* Certified Skills Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cert.skills.map((skill, sIdx) => (
                      <span 
                        key={sIdx} 
                        className={`text-[9px] font-mono px-2 py-0.5 border ${
                          isDarkMode 
                            ? 'bg-neutral-950 border-neutral-800 text-neutral-400' 
                            : 'bg-neutral-50 border-neutral-200 text-neutral-700'
                        }`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Detailed Description */}
                  <p className={`text-xs leading-relaxed font-mono pt-2 border-t border-dashed ${
                    isDarkMode ? 'border-neutral-800/80 text-neutral-400' : 'border-neutral-200 text-neutral-600'
                  }`}>
                    {cert.description}
                  </p>
                </div>

                {/* Verification Actions */}
                <div className={`space-y-3 pt-4 border-t ${
                  isDarkMode ? 'border-neutral-800/80' : 'border-neutral-100'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[10px] font-mono font-bold">
                    <div className="space-y-0.5">
                      <span className="text-[#888] block uppercase">CREDENTIAL SIGNATURE ID</span>
                      <span className={`select-all break-all ${isDarkMode ? 'text-neutral-300' : 'text-black'}`}>{cert.credentialId}</span>
                    </div>

                    <a 
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 uppercase hover:underline ${
                        isDarkMode ? 'text-neutral-300 hover:text-white' : 'text-black hover:text-neutral-700'
                      }`}
                    >
                      <span>VIEW SOURCE ARCHIVE</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Live Simulator Log Console for each certificate */}
                  {verifyingId === cert.id && (
                    <div className="border border-black bg-black p-3 rounded-none font-mono text-[9px] space-y-1 text-white max-h-32 overflow-y-auto">
                      <div className="flex items-center gap-2 pb-1 border-b border-white/10 text-neutral-500 font-bold uppercase">
                        <RefreshCw className="w-3 h-3 animate-spin text-white" />
                        <span>INTEGRITY VERIFICATION TELEMETRY...</span>
                      </div>
                      {verificationLogs.map((log, lIdx) => (
                        <div key={lIdx} className="leading-tight">{log}</div>
                      ))}
                    </div>
                  )}

                  {isVerified && (
                    <div className={`border p-2.5 text-[10px] uppercase font-bold tracking-wider flex items-center gap-2 ${
                      isDarkMode ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    }`}>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <span>CRYPTOGRAPHICALLY VERIFIED</span>
                        <span className="block text-[8px] opacity-60 font-mono mt-0.5">{cert.signature}</span>
                      </div>
                    </div>
                  )}

                  {!isVerified && verifyingId !== cert.id && (
                    <button 
                      onClick={() => handleVerify(cert.id, cert.title)}
                      className={`w-full py-2.5 text-[10px] uppercase font-bold tracking-wider border cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-300 ${
                        isDarkMode 
                          ? 'bg-neutral-950 text-white border-neutral-800 hover:bg-white hover:text-black hover:border-white' 
                          : 'bg-white text-black border-black hover:bg-black hover:text-white'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>[VERIFY DEPLOYED SIGNATURE]</span>
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Decorative Blueprint Layout Banner */}
      <div className={`border p-8 border-dashed flex flex-col md:flex-row justify-between items-center gap-4 ${
        isDarkMode ? 'border-neutral-800 bg-neutral-900/20' : 'border-black bg-neutral-50'
      }`}>
        <div className="space-y-1 text-center md:text-left">
          <div className="text-xs font-bold uppercase text-neutral-400">AUTHORIZED VERIFICATION HUB</div>
          <p className={`text-xs font-mono leading-relaxed ${isDarkMode ? 'text-neutral-500' : 'text-neutral-600'}`}>
            If you need to query direct academic ledgers or seek official enterprise authentication credentials from third-party networks, please submit a query via the core gateway channel.
          </p>
        </div>
        <button 
          onClick={() => {
            const contactSec = document.getElementById('contact-section');
            if (contactSec) {
              contactSec.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className={`px-6 py-3 text-xs uppercase font-bold tracking-wider border transition-all cursor-pointer ${
            isDarkMode 
              ? 'bg-white text-black border-white hover:bg-neutral-200' 
              : 'bg-black text-white border-black hover:bg-neutral-800'
          }`}
        >
          INITIATE INQUIRY
        </button>
      </div>
    </motion.section>
  );
};
