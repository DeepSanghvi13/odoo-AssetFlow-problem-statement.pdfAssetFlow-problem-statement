'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Search, Copy, Check, Play, BookOpen } from 'lucide-react';

interface DocArticle {
  id: string;
  category: string;
  title: string;
  snippet: string;
  codeBlock: string;
  apiMethod?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  apiUrl?: string;
  apiResponse?: string;
}

export default function DocumentationPage() {
  const [activeDoc, setActiveDoc] = useState<string>('setup-init');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [explorerRunning, setExplorerRunning] = useState(false);
  const [explorerResponse, setExplorerResponse] = useState<any>(null);

  const docArticles: DocArticle[] = [
    {
      id: 'setup-init',
      category: 'Getting Started',
      title: 'Initialize SDK Workspace',
      snippet: 'Configure your environment key links and initialize the AssetFlow client instance inside your client server setup.',
      codeBlock: `import { AssetFlowClient } from '@assetflow/sdk';\n\nconst client = new AssetFlowClient({\n  apiKey: process.env.ASSETFLOW_API_KEY,\n  environment: 'production'\n});`
    },
    {
      id: 'api-auth',
      category: 'API Reference',
      title: 'Sign JWT Access Tokens',
      snippet: 'Generates secure login access key scopes. Restricts actions according to user authorization levels.',
      apiMethod: 'POST',
      apiUrl: '/api/auth/login',
      codeBlock: `const response = await fetch('http://localhost:5000/api/auth/login', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ email: 'admin@assetflow.ai', password: 'admin123' })\n});\nconst data = await response.json();`,
      apiResponse: `{\n  "token": "eyJhbGciOiJIUzI1NiIsInR5...",\n  "refreshToken": "d83kjas87a...",\n  "employee": {\n    "name": "John Admin",\n    "role": "Admin",\n    "email": "admin@assetflow.ai"\n  }\n}`
    },
    {
      id: 'api-asset-list',
      category: 'API Reference',
      title: 'List Hardware Registry',
      snippet: 'Fetch active hardware configurations, specifications, GPS telemetry, and current holders details.',
      apiMethod: 'GET',
      apiUrl: '/api/assets',
      codeBlock: `const response = await fetch('http://localhost:5000/api/assets', {\n  headers: { 'Authorization': 'Bearer <token>' }\n});\nconst assets = await response.json();`,
      apiResponse: `[\n  {\n    "id": "AF-100",\n    "name": "Quantum Blade Laptop Pro",\n    "tag": "AF-EL-100",\n    "status": "Allocated",\n    "condition": "Excellent",\n    "healthScore": 94\n  }\n]`
    }
  ];

  const currentDoc = docArticles.find((d) => d.id === activeDoc) || docArticles[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentDoc.codeBlock);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunExplorer = () => {
    setExplorerRunning(true);
    setExplorerResponse(null);
    setTimeout(() => {
      setExplorerRunning(false);
      setExplorerResponse(currentDoc.apiResponse ? JSON.parse(currentDoc.apiResponse) : { status: 'success', message: 'Task completed successfully' });
    }, 1200);
  };

  // Filter docs
  const filteredDocs = docArticles.filter((d) => 
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    d.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-4 gap-8 relative z-10 min-h-[70vh]">
      
      {/* Sidebar Navigation */}
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search API keys..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-white/5 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
          />
        </div>

        {/* Sidebar link tree */}
        <div className="space-y-4">
          {['Getting Started', 'API Reference'].map((cat) => {
            const catDocs = filteredDocs.filter((d) => d.category === cat);
            if (catDocs.length === 0) return null;
            return (
              <div key={cat} className="space-y-1.5">
                <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block px-2.5">{cat}</span>
                <div className="space-y-1">
                  {catDocs.map((doc) => {
                    const active = doc.id === activeDoc;
                    return (
                      <button
                        key={doc.id}
                        onClick={() => { setActiveDoc(doc.id); setExplorerResponse(null); }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition ${
                          active 
                            ? 'bg-blue-600/10 text-blue-400 border border-blue-500/15' 
                            : 'text-slate-400 hover:text-slate-200 hover:bg-white/3'
                        }`}
                      >
                        {doc.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* Header */}
        <div className="border-b border-white/5 pb-6 space-y-2">
          <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-extrabold uppercase">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{currentDoc.category}</span>
          </div>
          <h1 className="text-2xl font-black text-white uppercase tracking-wider digital-font">{currentDoc.title}</h1>
          <p className="text-slate-400 text-xs leading-relaxed">{currentDoc.snippet}</p>
        </div>

        {/* Code Block Panel */}
        <div className="border border-white/5 bg-slate-950/80 rounded-2xl overflow-hidden relative">
          {/* Header toolbar */}
          <div className="flex justify-between items-center px-4 py-2 border-b border-white/5 bg-slate-900/50">
            <div className="flex items-center space-x-1 text-slate-500">
              <Terminal className="w-3.5 h-3.5" />
              <span className="text-[8px] uppercase tracking-wider font-extrabold">TypeScript / ES6</span>
            </div>
            <button
              onClick={handleCopy}
              className="p-1.5 hover:bg-white/5 text-slate-400 hover:text-white rounded-lg transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Code */}
          <pre className="p-4 overflow-x-auto text-[10px] text-emerald-400 font-mono leading-relaxed">
            <code>{currentDoc.codeBlock}</code>
          </pre>
        </div>

        {/* Interactive API Explorer Section */}
        {currentDoc.apiUrl && (
          <div className="glass-panel border border-white/5 p-6 rounded-2xl space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider digital-font">API Request Explorer</h3>
                <span className="text-[8px] text-slate-500 uppercase tracking-widest font-extrabold">Interact with live simulated server API</span>
              </div>

              <button
                onClick={handleRunExplorer}
                disabled={explorerRunning}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition flex items-center space-x-1"
              >
                <Play className="w-3 h-3 fill-current shrink-0" />
                <span>{explorerRunning ? 'Querying...' : 'Send Request'}</span>
              </button>
            </div>

            {/* URL Display */}
            <div className="flex items-center space-x-2 bg-slate-950 border border-white/5 px-3 py-2 rounded-xl text-[10px] font-mono">
              <span className={`px-1.5 py-0.5 rounded font-black text-[8px] ${
                currentDoc.apiMethod === 'GET' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'
              }`}>
                {currentDoc.apiMethod}
              </span>
              <span className="text-slate-300">http://localhost:5000{currentDoc.apiUrl}</span>
            </div>

            {/* Response Console */}
            <div className="bg-slate-950/80 border border-white/3 rounded-xl overflow-hidden min-h-[120px]">
              <div className="px-3 py-1.5 bg-slate-900/40 border-b border-white/3 text-[8px] text-slate-500 font-extrabold uppercase">
                Response Console
              </div>
              <pre className="p-3 text-[10px] font-mono leading-relaxed text-slate-300">
                {explorerResponse ? (
                  <code>{JSON.stringify(explorerResponse, null, 2)}</code>
                ) : (
                  <span className="text-slate-600 tracking-wider">Console idle. Send a request payload to analyze logs.</span>
                )}
              </pre>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
