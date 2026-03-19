/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import UserView from './components/UserView';
import AdminView from './components/AdminView';
import { User, ShieldCheck } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'user' | 'admin'>('user');

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* View Switcher Overlay */}
      <div className="fixed top-6 right-6 z-50 flex bg-white/80 backdrop-blur-xl p-1.5 rounded-2xl border border-white/20 shadow-2xl">
        <button
          onClick={() => setView('user')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            view === 'user' 
            ? 'bg-neutral-900 text-white shadow-lg' 
            : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          <User className="w-4 h-4" />
          顾客端
        </button>
        <button
          onClick={() => setView('admin')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            view === 'admin' 
            ? 'bg-neutral-900 text-white shadow-lg' 
            : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          管理端
        </button>
      </div>

      {/* Main Content */}
      <main className="h-full w-full">
        {view === 'user' ? <UserView /> : <AdminView />}
      </main>
    </div>
  );
}

