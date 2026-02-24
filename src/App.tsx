/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Youtube, Loader2, Play, Music, AlertCircle, CheckCircle2, ExternalLink, Settings, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface VideoFormat {
  quality: string;
  container: string;
  url: string;
  hasVideo: boolean;
  hasAudio: boolean;
  size?: string;
}

interface AudioFormat {
  quality: string;
  container: string;
  url: string;
  size?: string;
}

interface VideoInfo {
  title: string;
  thumbnail: string;
  duration: string;
  author: string;
  formats: VideoFormat[];
  audioFormats: AudioFormat[];
}

export default function App() {
  const [url, setUrl] = useState('');
  const [cookie, setCookie] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setVideoInfo(null);

    try {
      const headers: any = {};
      if (cookie.trim()) {
        headers['x-youtube-cookie'] = cookie;
      }

      const response = await fetch(`/api/info?url=${encodeURIComponent(url)}`, {
        headers
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch video info');
      }

      setVideoInfo(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: string) => {
    const s = parseInt(seconds);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rs = s % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${rs.toString().padStart(2, '0')}`;
  };

  const formatSize = (bytes?: string) => {
    if (!bytes) return 'Unknown size';
    const b = parseInt(bytes);
    const mb = b / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#1a1a1a] font-sans selection:bg-black selection:text-white">
      <div className="max-w-4xl mx-auto px-6 py-12 md:py-24">
        {/* Header */}
        <header className="mb-12 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm border border-black/5 mb-6"
          >
            <Youtube className="w-8 h-8 text-red-600" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-medium tracking-tight mb-4"
          >
            YouTube Downloader
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-[#9e9e9e] text-lg max-w-md mx-auto"
          >
            Paste a link below to extract video and audio formats instantly.
          </motion.p>
        </header>

        {/* Search Form */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <form onSubmit={fetchInfo} className="relative mb-4">
            <div className="relative flex items-center">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full bg-white border border-black/10 rounded-2xl px-6 py-5 pr-36 text-lg focus:outline-none focus:ring-2 focus:ring-black/5 transition-all shadow-sm"
              />
              <button
                type="submit"
                disabled={loading || !url.trim()}
                className="absolute right-2 bg-[#1a1a1a] text-white px-6 py-3 rounded-xl font-medium hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                <span>Analyze</span>
              </button>
            </div>
          </form>
          
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="text-xs text-[#9e9e9e] hover:text-black flex items-center gap-1 transition-colors ml-2"
          >
            <Settings className="w-3 h-3" />
            {showSettings ? "Hide Advanced Settings" : "Bypass IP Block (Advanced)"}
          </button>

          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-white border border-black/5 rounded-2xl shadow-sm"
              >
                <label className="block text-xs font-medium uppercase tracking-wider text-[#9e9e9e] mb-2">
                  YouTube Cookie (Optional)
                </label>
                <textarea
                  value={cookie}
                  onChange={(e) => setCookie(e.target.value)}
                  placeholder="Paste your YouTube cookies here to bypass IP blocking..."
                  className="w-full h-24 bg-[#fafafa] border border-black/5 rounded-xl p-3 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-black/10"
                />
                <p className="mt-2 text-[10px] text-[#9e9e9e]">
                  Cara ambil cookie: Buka YouTube di Chrome {'>'} F12 {'>'} Network {'>'} Klik salah satu request {'>'} Copy isi "Cookie" di bagian Request Headers.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {videoInfo && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="grid md:grid-cols-[300px_1fr] gap-8"
            >
              {/* Sidebar: Video Details */}
              <div className="space-y-6">
                <div className="bg-white p-2 rounded-2xl shadow-sm border border-black/5 overflow-hidden">
                  <img 
                    src={videoInfo.thumbnail} 
                    alt={videoInfo.title}
                    className="w-full aspect-video object-cover rounded-xl"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 space-y-4">
                  <div>
                    <h2 className="font-medium text-lg leading-tight mb-1">{videoInfo.title}</h2>
                    <p className="text-[#9e9e9e] text-sm">{videoInfo.author}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-4 border-t border-black/5">
                    <span className="text-[#9e9e9e]">Duration</span>
                    <span className="font-medium">{formatDuration(videoInfo.duration)}</span>
                  </div>
                </div>
              </div>

              {/* Main Content: Formats */}
              <div className="space-y-6">
                {/* Video Formats */}
                <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
                  <div className="px-6 py-4 border-bottom border-black/5 bg-[#fafafa] flex items-center gap-2">
                    <Play className="w-4 h-4" />
                    <span className="text-sm font-medium uppercase tracking-wider">Video + Audio</span>
                  </div>
                  <div className="divide-y divide-black/5">
                    {videoInfo.formats.map((format, i) => (
                      <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-[#fafafa] transition-colors">
                        <div className="flex flex-col">
                          <span className="font-medium">{format.quality}</span>
                          <span className="text-xs text-[#9e9e9e] uppercase">{format.container} • {formatSize(format.size)}</span>
                        </div>
                        <a
                          href={format.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 hover:bg-black/5 rounded-lg transition-colors text-[#1a1a1a]"
                        >
                          <ExternalLink className="w-5 h-5" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audio Formats */}
                <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
                  <div className="px-6 py-4 border-bottom border-black/5 bg-[#fafafa] flex items-center gap-2">
                    <Music className="w-4 h-4" />
                    <span className="text-sm font-medium uppercase tracking-wider">Audio Only</span>
                  </div>
                  <div className="divide-y divide-black/5">
                    {videoInfo.audioFormats.map((format, i) => (
                      <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-[#fafafa] transition-colors">
                        <div className="flex flex-col">
                          <span className="font-medium">{format.quality}</span>
                          <span className="text-xs text-[#9e9e9e] uppercase">{format.container} • {formatSize(format.size)}</span>
                        </div>
                        <a
                          href={format.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 hover:bg-black/5 rounded-lg transition-colors text-[#1a1a1a]"
                        >
                          <ExternalLink className="w-5 h-5" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Features/Footer */}
        {!videoInfo && !loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12"
          >
            {[
              { icon: CheckCircle2, title: "High Quality", desc: "Extract up to 4K resolution videos when available." },
              { icon: Music, title: "MP3 Support", desc: "Convert any video to high-quality audio formats." },
              { icon: Download, title: "Direct Links", desc: "Get direct download links without annoying ads." }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
                <feature.icon className="w-6 h-6 mb-4 text-[#1a1a1a]" />
                <h3 className="font-medium mb-1">{feature.title}</h3>
                <p className="text-sm text-[#9e9e9e]">{feature.desc}</p>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
