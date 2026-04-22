import React from 'react';
import { motion } from 'framer-motion';
import { Upload, Cloud } from 'lucide-react';

function UploadCard({ dragActive, imagePreview, onDragEnter, onDragLeave, onDragOver, onDrop, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onClick={onClick}
      className="relative group cursor-pointer"
    >
      {/* Glowing background */}
      <div
        className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 blur-xl transition-all duration-300 ${
          dragActive
            ? 'opacity-100 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500'
            : 'bg-gradient-to-r from-cyan-500 to-blue-500'
        }`}
      ></div>

      {/* Main card */}
      <div
        className={`relative backdrop-blur-xl border-2 rounded-2xl p-12 transition-all duration-300 ${
          dragActive
            ? 'border-cyan-400 bg-white/15 shadow-2xl shadow-cyan-500/40'
            : 'border-white/20 bg-white/5 hover:border-cyan-400/60 hover:bg-white/10'
        }`}
      >
        {imagePreview ? (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Cloud className="w-4 h-4 text-cyan-400" />
              Image Preview
            </h3>
            <div className="relative group/img overflow-hidden rounded-xl">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-72 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity duration-300"></div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 py-8">
            <motion.div
              className={`p-5 rounded-full transition-all duration-300 ${
                dragActive ? 'bg-cyan-500/30 scale-110' : 'bg-white/10 group-hover:bg-cyan-500/20'
              }`}
              animate={dragActive ? { scale: 1.1 } : { scale: 1 }}
            >
              <Upload
                className={`w-12 h-12 transition-colors duration-300 ${
                  dragActive ? 'text-cyan-300' : 'text-cyan-400'
                }`}
              />
            </motion.div>

            <div className="text-center">
              <p className="text-xl font-bold text-white">
                {dragActive ? '📍 Drop your image here' : '📤 Drag & drop your image'}
              </p>
              <p className="text-sm text-slate-400 mt-2">
                or click to browse your files
              </p>
              <p className="text-xs text-slate-500 mt-3">
                Supported: JPG, PNG, WebP (Max 10MB)
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default UploadCard;
