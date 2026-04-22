import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Trash2, ChevronRight } from 'lucide-react';

function HistoryPanel({ history, onSelectItem, onClearHistory }) {
  const getStatusColor = (prediction) => {
    const colors = {
      'Clean': 'border-green-500/50 bg-green-500/10',
      'Dusty': 'border-yellow-500/50 bg-yellow-500/10',
      'Bird-drop': 'border-yellow-500/50 bg-yellow-500/10',
      'Snow-Covered': 'border-yellow-500/50 bg-yellow-500/10',
      'Electrical-damage': 'border-red-500/50 bg-red-500/10',
      'Physical-Damage': 'border-red-500/50 bg-red-500/10'
    };
    return colors[prediction] || 'border-white/20 bg-white/5';
  };

  const getTextColor = (prediction) => {
    const colors = {
      'Clean': 'text-green-300',
      'Dusty': 'text-yellow-300',
      'Bird-drop': 'text-yellow-300',
      'Snow-Covered': 'text-yellow-300',
      'Electrical-damage': 'text-red-300',
      'Physical-Damage': 'text-red-300'
    };
    return colors[prediction] || 'text-slate-300';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="h-full flex flex-col"
    >
      {/* Header */}
      <div className="relative backdrop-blur-xl border border-white/10 bg-white/5 rounded-2xl p-5 mb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-white">Scan History</h3>
          </div>
          {history.length > 0 && (
            <motion.button
              onClick={onClearHistory}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
              title="Clear history"
            >
              <Trash2 className="w-4 h-4" />
            </motion.button>
          )}
        </div>

        {/* Stats */}
        <div className="text-xs text-slate-400">
          <p>Total Scans: <span className="font-bold text-cyan-300">{history.length}</span></p>
        </div>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto space-y-3">
        <AnimatePresence mode="popLayout">
          {history.length > 0 ? (
            history.map((item, idx) => (
              <motion.button
                key={`${item.timestamp}-${idx}`}
                onClick={() => onSelectItem(item)}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="w-full group text-left"
              >
                <div
                  className={`relative overflow-hidden rounded-xl backdrop-blur-md border transition-all duration-300 hover:scale-105 cursor-pointer ${getStatusColor(
                    item.prediction
                  )}`}
                >
                  {/* Hover glow */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-white/10 transition-opacity duration-300"></div>

                  <div className="relative p-4">
                    {/* Thumbnail */}
                    {item.imagePreview && (
                      <img
                        src={item.imagePreview}
                        alt="History"
                        className="w-full h-24 object-cover rounded-lg mb-3"
                      />
                    )}

                    {/* Info */}
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className={`font-bold text-sm ${getTextColor(item.prediction)}`}>
                          {item.prediction}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">{item.timestamp}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                    </div>

                    {/* Confidence */}
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Confidence</span>
                        <span className="font-bold text-slate-300">
                          {Math.round((item.confidence || 0.95) * 100)}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${(item.confidence || 0.95) * 100}%` }}
                          transition={{ duration: 0.6 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.button>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-32 flex items-center justify-center rounded-xl backdrop-blur-md border border-white/10 bg-white/5"
            >
              <p className="text-sm text-slate-400 text-center">
                No scans yet.<br />
                Upload an image to begin.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer hint */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 p-3 rounded-lg bg-white/5 border border-white/10 text-center"
        >
          <p className="text-xs text-slate-400">
            Click any item to view details
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}

export default HistoryPanel;
