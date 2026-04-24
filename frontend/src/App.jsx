import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Cloud, Zap, AlertTriangle, CheckCircle, Upload } from 'lucide-react';
import Header from './components/Header';
import UploadCard from './components/UploadCard';
import ResultCard from './components/ResultCard';
import RecommendationCard from './components/RecommendationCard';
import HistoryPanel from './components/HistoryPanel';
import AnimatedBackground from './components/AnimatedBackground';
import SensorPanel from './components/SensorPanel';
import CameraPanel from './components/CameraPanel';

const API_BASE = 'http://127.0.0.1:8000';

function App() {
  const fileInputRef = useRef(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [history, setHistory] = useState([]);

  const [temperature, setTemperature] = useState(30);
  const [irradiance, setIrradiance] = useState(600);
  const [yieldValue, setYieldValue] = useState(700);
  const [sensorLoading, setSensorLoading] = useState(false);
  const [sensorError, setSensorError] = useState(null);
  const [sensorResult, setSensorResult] = useState(null);
  const faultConfig = {
    Clean: {
      color: 'green',
      icon: CheckCircle,
      recommendation: '✅ Panel is in optimal condition. No maintenance needed.',
      badge: 'Healthy'
    },
    Dusty: {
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

  const handleDrag = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(event.type === 'dragenter' || event.type === 'dragover');
  };

  const processFile = async (file) => {
    if (!file.type.startsWith('image/')) {
      setError('❌ Please upload a valid image file (JPG, PNG, etc.)');
      return;
    }

    setUploadedImage(file);
    const reader = new FileReader();
    reader.onload = (event) => setImagePreview(event.target.result);
    reader.readAsDataURL(file);
    setError(null);
    setPrediction(null);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);

    const files = event.dataTransfer.files;
    if (files?.[0]) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (event) => {
    const files = event.target.files;
    if (files?.[0]) {
      processFile(files[0]);
    }
  };

  const sendPredictionRequest = async () => {
    if (!uploadedImage) {
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadedImage);
    formData.append('source', 'upload_test');

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE}/predict`, formData);

      if (response.data?.prediction) {
        const result = {
          prediction: response.data.prediction,
          confidence: response.data.confidence ?? 0,
          timestamp: new Date().toLocaleTimeString(),
          imagePreview
        };
        setPrediction(result);
        setHistory((currentHistory) => [result, ...currentHistory.slice(0, 9)]);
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

  const runSensorPrediction = async () => {
    setSensorLoading(true);
    setSensorError(null);

    try {
      const payload = {
        temperature,
        irradiance,
        yield: yieldValue
      };

      const response = await axios.post(`${API_BASE}/predict-sensor`, payload);

      setSensorResult({
        prediction: response.data.prediction,
        label: response.data.label,
        confidence: response.data.confidence,
        timestamp: new Date().toLocaleTimeString(),
        inputs: response.data.inputs
      });
    } catch (error) {
      setSensorError(
        error.response?.data?.detail ||
        error.message ||
        'Sensor prediction failed. Ensure backend is running on http://127.0.0.1:8000'
      );
    } finally {
      setSensorLoading(false);
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setImagePreview(null);
    setPrediction(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleResetSensor = () => {
    setTemperature(30);
    setIrradiance(600);
    setYieldValue(700);
    setSensorResult(null);
    setSensorError(null);
  };

  const handleSelectFromHistory = (item) => {
    setPrediction(item);
    setImagePreview(item.imagePreview);
  };

  const handleCameraPrediction = (cameraResult) => {
    setPrediction(cameraResult);
    setImagePreview(cameraResult.imagePreview);
    setHistory((currentHistory) => [cameraResult, ...currentHistory.slice(0, 9)]);
    setError(null);
  };

  const config = prediction ? faultConfig[prediction.prediction] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      <AnimatedBackground />

      <div className="relative z-10">
        <Header />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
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

              <CameraPanel faultConfig={faultConfig} onPrediction={handleCameraPrediction} />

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
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 opacity-75 group-hover:opacity-100 blur-lg transition-opacity duration-300"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"></div>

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

              <AnimatePresence>
                {prediction && config && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <RecommendationCard prediction={prediction.prediction} config={config} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-6"
            >
              <SensorPanel
                temperature={temperature}
                solarIrradiance={irradiance}
                totalYield={yieldValue}
                setTemperature={setTemperature}
                setSolarIrradiance={setIrradiance}
                setTotalYield={setYieldValue}
                onPredict={runSensorPrediction}
                loading={sensorLoading}
                result={sensorResult}
                error={sensorError}
                onReset={handleResetSensor}
                imagePrediction={prediction}
              />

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

