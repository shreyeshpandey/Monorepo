'use client';

import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [status, setStatus] = useState<'idle' | 'capturing'>('idle');
  const [suggestion, setSuggestion] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Connect to WebSocket on mount
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3000';
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to backend');
      setIsConnected(true);
      // Identify as dashboard
      ws.send(JSON.stringify({ type: 'IDENTIFY', role: 'dashboard' }));
    };

    ws.onclose = () => {
      console.log('Disconnected from backend');
      setIsConnected(false);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('Received:', data);

        if (data.type === 'SUGGESTION') {
          setSuggestion(data);
        } else if (data.type === 'TRANSCRIPT_UPDATE') {
          // Handle transcript if needed
        }
      } catch (e) {
        console.error('Error parsing message', e);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  const handleStart = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'START_CAPTURE' }));
      setStatus('capturing');
      setSuggestion(null); // Clear previous
    }
  };

  const handleStop = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'STOP_CAPTURE' }));
      setStatus('idle');
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-6 bg-gray-900 text-white">
      {/* Header / Status */}
      <div className="w-full max-w-md flex justify-between items-center mb-8">
        <h1 className="text-xl font-bold tracking-tight">Meeting Copilot</h1>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500 shadow-green-500/50 shadow-lg' : 'bg-red-500'}`}></div>
          <span className="text-xs text-gray-400 uppercase tracking-widest">{isConnected ? 'ONLINE' : 'OFFLINE'}</span>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex flex-col items-center justify-center flex-1 w-full max-w-md gap-8">

        {/* Status Indicator Ring */}
        <div className={`relative flex items-center justify-center w-48 h-48 rounded-full border-4 transition-all duration-500 ${status === 'capturing' ? 'border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.3)]' : 'border-gray-700'}`}>
          <div className={`absolute w-full h-full rounded-full bg-red-500 opacity-10 animate-ping ${status === 'capturing' ? 'block' : 'hidden'}`}></div>
          <span className="text-2xl font-mono font-bold">
            {status === 'capturing' ? 'ON AIR' : 'READY'}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 w-full">
          {status === 'idle' ? (
            <button
              onClick={handleStart}
              disabled={!isConnected}
              className="w-full py-6 text-xl font-bold rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all active:scale-95"
            >
              START CAPTURE
            </button>
          ) : (
            <button
              onClick={handleStop}
              className="w-full py-6 text-xl font-bold rounded-2xl bg-gray-800 border border-red-500/30 text-red-500 hover:bg-red-950/30 shadow-lg transition-all active:scale-95"
            >
              STOP CAPTURE
            </button>
          )}
        </div>

      </div>

      {/* AI Suggestions Area */}
      <div className="w-full max-w-md mt-8 min-h-[300px]">
        {suggestion ? (
          <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-3xl border border-gray-700 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-start mb-3">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">AI Suggestion</span>
              <span className="text-xs text-gray-500">{suggestion.confidence_score || 'Calculating...'}</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-4 leading-relaxed">
              {suggestion.short_answer}
            </h3>
            <ul className="space-y-2">
              {suggestion.bullet_points?.map((point: string, i: number) => (
                <li key={i} className="flex items-start gap-2 text-gray-300 text-sm">
                  <span className="text-indigo-500 mt-1">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-600 text-sm italic">
            Waiting for context...
          </div>
        )}
      </div>

    </main>
  );
}
