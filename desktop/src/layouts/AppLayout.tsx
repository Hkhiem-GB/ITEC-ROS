import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Toaster } from 'sonner';

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-[#EAEFFE] via-[#F3EDFB] to-[#E9F6FB] text-slate-900 font-sans relative">
      {/* Ambient Multi-Hue Living Aurora Neon Mist Background Orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Top-Left Lavender Glow */}
        <div className="absolute -top-32 -left-32 w-[750px] h-[750px] rounded-full bg-gradient-to-br from-indigo-500/28 via-purple-500/20 to-transparent blur-3xl transform-gpu" />
        {/* Top-Right Cyan Glow */}
        <div className="absolute -top-40 right-0 w-[800px] h-[800px] rounded-full bg-gradient-to-bl from-cyan-400/28 via-blue-500/20 to-transparent blur-3xl transform-gpu" />
        {/* Center-Right Coral/Peach Glow */}
        <div className="absolute top-1/3 right-1/4 w-[650px] h-[650px] rounded-full bg-gradient-to-br from-orange-400/22 via-rose-400/18 to-transparent blur-3xl transform-gpu" />
        {/* Bottom-Left Pink Glow */}
        <div className="absolute -bottom-40 left-1/4 w-[850px] h-[850px] rounded-full bg-gradient-to-tr from-pink-500/25 via-purple-400/18 to-transparent blur-3xl transform-gpu" />
        {/* Center Soft Aurora Mist */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-r from-purple-400/16 via-indigo-400/14 to-transparent blur-3xl transform-gpu" />
        {/* Subtle dot mesh texture overlay */}
        <div className="absolute inset-0 bg-grid-subtle opacity-40" />
      </div>

      {/* Sidebar */}
      <Sidebar collapsed={collapsed} onToggleCollapse={() => setCollapsed(!collapsed)} />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 h-screen overflow-hidden relative z-10">
        {/* Header */}
        <Header />

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          <Outlet />
        </main>
      </div>

      {/* Modern Glass Toast Provider */}
      <Toaster
        position="top-right"
        theme="light"
        toastOptions={{
          className:
            'border border-indigo-100 bg-white/95 backdrop-blur-xl text-slate-900 text-xs shadow-2xl rounded-2xl shadow-indigo-500/10',
          duration: 3500,
        }}
      />
    </div>
  );
}
