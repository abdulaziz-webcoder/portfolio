import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowUpRight, Github, Play } from 'lucide-react';

const MINIMALIST_IMAGES = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80', // Elegant curved black & white abstract
  'https://images.unsplash.com/photo-1604871000636-074fa5117945?auto=format&fit=crop&w=800&q=80', // Minimal line artwork
  'https://images.unsplash.com/photo-1618005198143-e52834e57aa6?auto=format&fit=crop&w=800&q=80', // Brutalist concrete shapes
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80', // Modern architecture shadow play
  'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80'  // Dark monochrome geometric design
];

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

interface ProjectsPageProps {
  projects: Project[];
  isDarkMode: boolean;
  setCurrentView: (view: 'home' | 'projects' | 'certificates') => void;
  setActiveProjectTab: (id: string) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  projects,
  isDarkMode,
  setCurrentView,
  setActiveProjectTab
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Filter and search logic
  const filteredProjects = projects.filter(project => {
    const matchesCategory = selectedCategory === 'ALL' || project.category === selectedCategory;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      project.title.toLowerCase().includes(searchLower) ||
      project.subtitle.toLowerCase().includes(searchLower) ||
      project.description.toLowerCase().includes(searchLower) ||
      project.techStack.some(t => t.toLowerCase().includes(searchLower));
    return matchesCategory && matchesSearch;
  });

  return (
    <motion.section 
      id="dedicated-projects-section" 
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
            <span>[01. DIGITAL MODULE REGISTRY]</span>
            <span className={`w-12 h-px ${isDarkMode ? 'bg-neutral-800' : 'bg-black'}`}></span>
          </div>
          <h2 className="text-4xl md:text-5xl font-sans font-extrabold uppercase tracking-tight">
            COMPILED PORTFOLIO REGISTER
          </h2>
          <p className={`text-xs max-w-xl leading-relaxed font-mono ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>
            Isolated database archives containing high-performance cryptocurrency algorithms, custom telemetry agents, and advanced webhook bots. All entries are fully compiled, visualised with graphics, and sandbox integrated.
          </p>
        </div>
        
        {/* Search Input Box */}
        <div className="w-full md:w-80 relative">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-neutral-400">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text"
            placeholder="SEARCH REGISTRY..."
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

      {/* Filtering controls (All, Telegram Bot, DeFi, Backend) */}
      <div className="flex flex-wrap gap-2.5">
        {['ALL', 'TELEGRAM BOT', 'DEFI & WEB3', 'BACKEND ENGINE'].map(cat => (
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

      {/* Grid list of all projects */}
      <div className="space-y-16">
        {filteredProjects.length === 0 ? (
          <div className={`border border-dashed p-16 text-center text-xs font-mono ${
            isDarkMode ? 'border-neutral-800 text-neutral-500' : 'border-neutral-300 text-neutral-400'
          }`}>
            NO PROJECTS REGISTERED MATCHING FILTER CRITERIA
          </div>
        ) : (
          filteredProjects.map((project, index) => {
            const isEven = index % 2 === 0;
            return (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`border transition-all duration-500 grid grid-cols-1 lg:grid-cols-12 overflow-hidden ${
                  isDarkMode 
                    ? 'border-neutral-800 bg-neutral-900 bg-opacity-20 hover:border-neutral-600' 
                    : 'border-black bg-white hover:border-neutral-600 shadow-sm'
                }`}
              >
                
                {/* Left/Right Column: Image with details layout */}
                <div className={`lg:col-span-5 relative overflow-hidden min-h-[300px] border-b lg:border-b-0 ${
                  isEven ? 'lg:order-last lg:border-l' : 'lg:border-r'
                } ${isDarkMode ? 'border-neutral-800' : 'border-black'}`}>
                  <img 
                    src={
                      project.image && 
                      !project.image.includes('unsplash.com/photo-1642790106117') && 
                      !project.image.includes('unsplash.com/photo-1639762681485') && 
                      !project.image.includes('unsplash.com/photo-1600132806370')
                        ? project.image
                        : MINIMALIST_IMAGES[index % MINIMALIST_IMAGES.length]
                    } 
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  {/* Dark overlay with numbers and category */}
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent p-6 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <span className="text-3xl font-extrabold tracking-tighter text-white font-mono bg-neutral-950 px-2 py-0.5 border border-neutral-800">
                        {project.num}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-widest bg-emerald-500 text-black px-2 py-0.5 border border-emerald-400">
                        {project.category}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white tracking-widest flex items-center gap-1.5 bg-neutral-950/85 backdrop-blur-sm self-start px-2.5 py-1 rounded-none border border-neutral-800">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                      <span>ACTIVE TELEMETRY PROTOCOL</span>
                    </div>
                  </div>
                </div>

                {/* Content Column */}
                <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-2xl md:text-3xl font-sans font-extrabold tracking-tight uppercase leading-tight">
                        {project.title}
                      </h3>
                      <p className="text-xs font-bold uppercase tracking-wider text-neutral-400 mt-1">
                        {project.subtitle}
                      </p>
                    </div>

                    <p className={`text-xs md:text-sm leading-relaxed font-mono ${isDarkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>
                      {project.description}
                    </p>

                    {/* Specs Matrix Grid */}
                    <div className={`grid grid-cols-2 md:grid-cols-3 gap-4 py-4 border-t border-b border-dashed font-mono text-[10px] md:text-xs ${
                      isDarkMode ? 'border-neutral-800' : 'border-neutral-300'
                    }`}>
                      {project.specs.map((spec, sIdx) => (
                        <div key={sIdx} className="space-y-0.5">
                          <span className="text-neutral-500 uppercase block">{spec.label}</span>
                          <span className="font-bold block uppercase">{spec.value}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech stack pills */}
                    <div className="space-y-2">
                      <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">CORE ARCHITECTURE STACK</span>
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.map(tech => (
                          <span 
                            key={tech} 
                            className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase border ${
                              isDarkMode 
                                ? 'bg-neutral-800 text-neutral-300 border-neutral-700' 
                                : 'bg-neutral-100 text-black border-neutral-300'
                            }`}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Pricing and Action buttons */}
                  <div className={`pt-6 border-t border-dashed space-y-4 ${
                    isDarkMode ? 'border-neutral-800' : 'border-neutral-200'
                  }`}>
                    {/* Commercial License Pricing Banner */}
                    <div className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 border ${
                      isDarkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-neutral-50 border-black'
                    }`}>
                      <div className="text-[10px] text-neutral-400 uppercase tracking-wider font-extrabold">COMMERCIAL CONFIGURATION ESTIMATE</div>
                      <div className="flex items-center gap-4 text-xs font-bold">
                        <span className="text-xs md:text-sm select-all">UZS {project.pricing.uzb} UZS</span>
                        <span className="text-neutral-500 font-normal">|</span>
                        <span className="text-xs md:text-sm select-all">USD ${project.pricing.usd}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <button 
                        onClick={() => {
                          setActiveProjectTab(project.id);
                          setCurrentView('home');
                          setTimeout(() => {
                            document.getElementById('inventory-section')?.scrollIntoView({ behavior: 'smooth' });
                          }, 300);
                        }}
                        className={`px-4 py-3 text-center text-xs font-extrabold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                          isDarkMode 
                            ? 'bg-emerald-500 text-black border border-emerald-400 hover:bg-emerald-400' 
                            : 'bg-black text-white border border-black hover:bg-neutral-800'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 animate-pulse" />
                        <span>LAUNCH SANDBOX</span>
                      </button>
                      
                      <a 
                        href={`https://t.me/ablaze_coder?text=Hello%20Abdulaziz,%20I%20am%20interested%20in%20acquiring%20the%20${encodeURIComponent(project.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`border px-4 py-3 text-center text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-1 group cursor-pointer ${
                          isDarkMode 
                            ? 'border-neutral-700 bg-neutral-900 text-white hover:border-neutral-500 hover:bg-neutral-800' 
                            : 'border-black bg-white text-black hover:bg-black hover:text-white'
                        }`}
                      >
                        <span>INQUIRE LICENSE</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>

                      <a 
                        href="https://github.com/abdulaziz-python"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`border px-4 py-3 text-center text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                          isDarkMode 
                            ? 'border-neutral-700 bg-neutral-900 text-white hover:border-neutral-500 hover:bg-neutral-800' 
                            : 'border-black bg-white text-black hover:bg-black hover:text-white'
                        }`}
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>GITHUB ARCHIVE</span>
                      </a>
                    </div>
                  </div>

                </div>

              </motion.div>
            );
          })
        )}
      </div>

      {/* Quick Return Section */}
      <div className={`pt-12 border-t border-dashed text-center ${isDarkMode ? 'border-neutral-800' : 'border-neutral-300'}`}>
        <button 
          onClick={() => {
            setCurrentView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`border px-6 py-3 text-xs uppercase font-bold tracking-widest transition-all duration-300 cursor-pointer ${
            isDarkMode 
              ? 'border-neutral-800 bg-neutral-900/60 text-white hover:bg-neutral-800 hover:border-neutral-500' 
              : 'border-black bg-white text-black hover:bg-black hover:text-white'
          }`}
        >
          ← RETURN TO SYSTEM HOME DIRECTORY
        </button>
      </div>

    </motion.section>
  );
};
