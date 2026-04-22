import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

function ResultCard({ prediction, config, onAnalyzeAnother }) {
  const statusGradient = {
    green: 'from-green-500 to-emerald-500',
    yellow: 'from-yellow-500 to-orange-500',
    red: 'from-red-500 to-pink-500'
  };

  const statusBg = {
    green: 'bg-green-500/10 border-green-500/50',
    yellow: 'bg-yellow-500/10 border-yellow-500/50',
    red: 'bg-red-500/10 border-red-500/50'
  };

  const statusText = {
    green: 'text-green-300',
    yellow: 'text-yellow-300',
    red: 'text-red-300'
  };

  const IconComponent = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="relative group rounded-2xl overflow-hidden"
    >
      {/* Glowing background */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${statusGradient[config.color]} opacity-20 blur-xl group-hover:opacity-30 transition-opacity duration-300`}
      ></div>

      {/* Animated gradient border */}
      <motion.div
        className={`absolute inset-0 rounded-2xl border-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
          config.color === 'green'
            ? 'border-green-500/50'
            : config.color === 'yellow'
            ? 'border-yellow-500/50'
            : 'border-red-500/50'
        }`}
      />

      {/* Main content */}
      <div className={`relative backdrop-blur-xl border-2 rounded-2xl p-8 ${statusBg[config.color]}`}>
        <div className="flex items-start gap-6">
          {/* Icon */}
          <motion.div
            className={`flex-shrink-0 p-4 rounded-xl ${
              config.color === 'green'
                ? 'bg-green-500/20'
                : config.color === 'yellow'
                ? 'bg-yellow-500/20'
                : 'bg-red-500/20'
            }`}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <IconComponent className={`w-8 h-8 ${statusText[config.color]}`} />
          </motion.div>

          {/* Text content */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <h2 className={`text-3xl font-black ${statusText[config.color]}`}>
                {prediction.prediction}
              </h2>
              <motion.span
                className={`px-4 py-1.5 rounded-full text-xs font-bold backdrop-blur-md ${
                  config.color === 'green'
                    ? 'bg-green-500/30 text-green-200'
                    : config.color === 'yellow'
                    ? 'bg-yellow-500/30 text-yellow-200'
                    : 'bg-red-500/30 text-red-200'
                }`}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {config.badge}
              </motion.span>
            </div>

            <p className="text-slate-300 text-base leading-relaxed mb-4">
              {config.recommendation}
            </p>

            {/* Confidence bar */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-400">Confidence</span>
              <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden backdrop-blur-md">
                <motion.div
                  className={`h-full bg-gradient-to-r ${
                    config.color === 'green'
                      ? 'from-green-400 to-emerald-500'
                      : config.color === 'yellow'
                      ? 'from-yellow-400 to-orange-500'
                      : 'from-red-400 to-pink-500'
                  } rounded-full`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(prediction.confidence || 0.95) * 100}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
              <span className="text-xs font-bold text-slate-300 min-w-fit">
                {Math.round((prediction.confidence || 0.95) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action button */}
      <motion.button
        onClick={onAnalyzeAnother}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full mt-4 relative px-6 py-3 rounded-xl font-semibold overflow-hidden group/btn"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 opacity-75 group-hover/btn:opacity-100 blur-lg transition-opacity duration-300"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"></div>
        <span className="relative text-white">Analyze Another Image</span>
      </motion.button>
    </motion.div>
  );
}

export default ResultCard;
