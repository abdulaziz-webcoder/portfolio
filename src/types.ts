export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  priceUzb: string;
  priceUsd: string;
  techStack: string[];
  features: string[];
  demoUrl: string;
  codeSnippet?: string;
  visualizations: {
    title: string;
    type: 'terminal' | 'flowchart' | 'chat' | 'stats';
    content: any; // Custom structured content for live render
  }[];
}

export interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'success';
  text: string;
}
