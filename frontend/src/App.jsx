import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Cloud, Zap, AlertTriangle, CheckCircle, Upload, Trash2 } from 'lucide-react';
import Header from './components/Header';
import UploadCard from './components/UploadCard';
import ResultCard from './components/ResultCard';
import RecommendationCard from './components/RecommendationCard';
import HistoryPanel from './components/HistoryPanel';
import AnimatedBackground from './components/AnimatedBackground';

function App() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const fileInputRef = useRef(null);

  const faultConfig = {
    'Clean': {
      color: 'green',
      icon: CheckCircle,
      recommendation: '✅ Panel is in optimal condition. No maintenance needed.',
      badge: 'Healthy'
    },
    'Dusty': {
      color: 'yellow',
      icon: Cloud,
      recommendation: '🧹 Clean the panel surface to restore efficiency. Use soft cloth and distilled water.',
      badge: 'Warning'
    },
    'Bird-drop': {
      color: 'yellow',
      icon: AlertTriangle,
      recommendation: '🦅 Remove bird droppings immediately. Install bird deterrent to prevent future issues.',
      badge: 'Warning'
    },
    'Snow-Covered': {
      color: 'yellow',
      icon: Cloud,
      recommendation: '❄️ Clear snow from panel surface. Check for ice formation underneath.',
      badge: 'Warning'
    },
    'Electrical-damage': {
      color: 'red',
      icon: Zap,
      recommendation: '⚡ URGENT: Check electrical connections immediately. Contact qualified electrician.',
      badge: 'Critical'
    },
    'Physical-Damage': {
      color: 'red',
      icon: AlertTriangle,
      recommendation: '🔧 URGENT: Panel requires repair or replacement. Contact service provider.',
      badge: 'Critical'
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const processFile = async (file) => {
    if (!file.type.startsWith('image/')) {
      setError('❌ Please upload a valid image file (JPG, PNG, etc.)');
      return;
    }

    setUploadedImage(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
    setError(null);
    setPrediction(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files?.[0]) processFile(files[0]);
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files?.[0]) processFile(files[0]);
  };

  const sendPredictionRequest = async () => {
    if (!uploadedImage) return;

    const formData = new FormData();
    formData.append('file', uploadedImage);

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('http://127.0.0.1:8000/predict', formData);

      if (response.data?.prediction) {
        const result = {
          prediction: response.data.prediction,
          confidence: response.data.confidence || 0.95,
          timestamp: new Date().toLocaleTimeString(),
          imagePreview: imagePreview
        };
        setPrediction(result);
        setHistory([result, ...history.slice(0, 9)]);
      } else {
        setError('❌ Invalid response from server');
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        '❌ Connection failed. Ensure backend is running on http://127.0.0.1:8000'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setImagePreview(null);
    setPrediction(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleSelectFromHistory = (item) => {
    setPrediction(item);
    setImagePreview(item.imagePreview);
    setShowHistory(false);
  };

  const config = prediction ? faultConfig[prediction.prediction] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      {/* Animated Background */}
      <AnimatedBackground />

      {/* Main Content */}
      <div className="relative z-10">
        <Header />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Upload & Results */}
            <div className="lg:col-span-2 space-y-6">
              {/* Upload Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <UploadCard
                  dragActive={dragActive}
                  imagePreview={imagePreview}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </motion.div>

              {/* Action Button */}
              {imagePreview && !prediction && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="flex gap-3"
                >
                  <motion.button
                    onClick={sendPredictionRequest}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 relative px-8 py-4 rounded-xl font-bold text-lg overflow-hidden group disabled:opacity-50"
                  >
                    {/* Glow Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 opacity-75 group-hover:opacity-100 blur-lg transition-opacity duration-300"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"></div>

                    {/* Content */}
                    <div className="relative flex items-center justify-center gap-2 text-white">
                      {loading ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          >
                            <Zap className="w-5 h-5" />
                          </motion.div>
                          Analyzing Panel...
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5" />
                          Analyze Panel
                        </>
                      )}
                    </div>
                  </motion.button>

                  <motion.button
                    onClick={handleReset}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 hover:border-white/40 text-white font-semibold transition-all duration-300"
                  >
                    Clear
                  </motion.button>
                </motion.div>
              )}

              {/* Error Message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm backdrop-blur-md"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Result Card */}
              <AnimatePresence>
                {prediction && config && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                  >
                    <ResultCard
                      prediction={prediction}
                      config={config}
                      onAnalyzeAnother={handleReset}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Recommendation Card */}
              <AnimatePresence>
                {prediction && config && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <RecommendationCard
                      prediction={prediction.prediction}
                      config={config}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Column - History */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <HistoryPanel
                history={history}
                onSelectItem={handleSelectFromHistory}
                onClearHistory={handleClearHistory}
              />
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;

