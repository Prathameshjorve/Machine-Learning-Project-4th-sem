import React from 'react';
import { motion } from 'framer-motion';
import { Sun } from 'lucide-react';

function Header() {
  return (
    <header className="relative backdrop-blur-xl bg-white/5 border-b border-white/10">
      {/* Gradient line animation */}
      <motion.div
        className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"
        initial={{ width: 0 }}
        animate={{ width: '100%' }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-center gap-4"
        >
          {/* Icon with glow */}
          <motion.div
            className="relative p-3 rounded-xl"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl blur-lg opacity-75"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl"></div>
            <Sun className="relative w-8 h-8 text-white" />
          </motion.div>

          {/* Title */}
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-300 bg-clip-text text-transparent">
              AI Solar Monitor
            </h1>
            <p className="text-sm md:text-base text-slate-400 mt-2">
              Real-time Fault Detection using Deep Learning
            </p>
          </div>
        </motion.div>
      </div>
    </header>
  );
}

export default Header;
