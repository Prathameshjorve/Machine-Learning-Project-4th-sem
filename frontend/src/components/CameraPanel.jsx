import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Activity, Camera, CheckCircle2, Power, PowerOff, Radar, ScanLine } from 'lucide-react';

function CameraPanel({ faultConfig, onPrediction }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const monitoringIntervalRef = useRef(null);
  const isPredictingRef = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [monitoringEnabled, setMonitoringEnabled] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraPrediction, setCameraPrediction] = useState(null);
  const [lastAutoCheck, setLastAutoCheck] = useState(null);
  const [schedulerRunning, setSchedulerRunning] = useState(false);

  const cleanupMonitoring = useCallback(() => {
    if (monitoringIntervalRef.current) {
      clearInterval(monitoringIntervalRef.current);
      monitoringIntervalRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    cleanupMonitoring();
    setMonitoringEnabled(false);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
  }, [cleanupMonitoring]);

  const startCamera = useCallback(async () => {
    setCameraError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment'
        },
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraActive(true);
    } catch (error) {
      setCameraError('❌ Unable to access camera. Please allow camera permission and try again.');
      setCameraActive(false);
    }
  }, []);

  const getCapturedBlob = useCallback(async () => {
    const videoElement = videoRef.current;
    const canvasElement = canvasRef.current;

    if (!videoElement || !canvasElement || !videoElement.videoWidth || !videoElement.videoHeight) {
      throw new Error('Camera frame is not ready yet.');
    }

    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;

    const context = canvasElement.getContext('2d');
    context.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);

    const imageDataUrl = canvasElement.toDataURL('image/jpeg', 0.92);
    setCapturedImage(imageDataUrl);

    const blob = await new Promise((resolve) => canvasElement.toBlob(resolve, 'image/jpeg', 0.92));

    if (!blob) {
      throw new Error('Failed to convert captured frame to image file.');
    }

    return blob;
  }, []);

  const fetchAutoCaptureStatus = useCallback(async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/auto-capture/status');
      setLastAutoCheck(response.data?.last_auto_check || null);
      setSchedulerRunning(Boolean(response.data?.scheduler_running));
    } catch (error) {
      // Keep UI working even if status endpoint is temporarily unavailable.
    }
  }, []);

  const captureAndPredict = useCallback(async () => {
    if (!cameraActive || !streamRef.current) {
      setCameraError('❌ Start Camera before capturing an image.');
      return;
    }

    if (isPredictingRef.current) {
      return;
    }

    isPredictingRef.current = true;
    setCameraLoading(true);
    setCameraError(null);

    try {
      const blob = await getCapturedBlob();
      const formData = new FormData();
      formData.append('file', blob, 'camera_capture.jpg');

      console.log('Camera capture payload prepared:', {
        fileName: 'camera_capture.jpg',
        fileSize: blob.size,
        mimeType: blob.type
      });

      const response = await axios.post('http://127.0.0.1:8000/predict', formData);
      console.log('Camera prediction response:', response.data);

      if (!response.data?.prediction) {
        throw new Error('Invalid prediction response from backend.');
      }

      const result = {
        prediction: response.data.prediction,
        confidence: response.data.confidence || 0.95,
        timestamp: new Date().toLocaleTimeString(),
        imagePreview: canvasRef.current.toDataURL('image/jpeg', 0.8)
      };

      setCameraPrediction(result);
      if (onPrediction) {
        onPrediction(result);
      }
    } catch (error) {
      console.error('Camera prediction error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      });

      setCameraError(
        error.response?.data?.detail ||
        error.message ||
        '❌ Camera prediction failed. Ensure backend is running on http://127.0.0.1:8000'
      );
    } finally {
      setCameraLoading(false);
      isPredictingRef.current = false;
    }
  }, [cameraActive, getCapturedBlob, onPrediction]);

  useEffect(() => {
    if (!monitoringEnabled) {
      cleanupMonitoring();
      return;
    }

    if (!cameraActive) {
      setMonitoringEnabled(false);
      setCameraError('❌ Start Camera before enabling Live Monitoring Mode.');
      return;
    }

    monitoringIntervalRef.current = setInterval(() => {
      captureAndPredict();
    }, 7000);

    return cleanupMonitoring;
  }, [cameraActive, captureAndPredict, cleanupMonitoring, monitoringEnabled]);

  useEffect(() => {
    fetchAutoCaptureStatus();
    const statusInterval = setInterval(fetchAutoCaptureStatus, 20000);

    return () => {
      clearInterval(statusInterval);
      stopCamera();
    };
  }, [fetchAutoCaptureStatus, stopCamera]);

  const currentConfig = cameraPrediction ? faultConfig[cameraPrediction.prediction] : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className="relative group rounded-2xl overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-cyan-500 to-blue-500 opacity-20 blur-xl group-hover:opacity-30 transition-opacity duration-300"></div>

      <div className="relative backdrop-blur-xl border border-white/10 rounded-2xl p-6 bg-white/5 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-cyan-300 uppercase">Camera Monitoring</p>
            <h3 className="text-2xl font-black text-white mt-1">Live Feed Analyzer</h3>
          </div>
          <div className="p-3 rounded-xl bg-cyan-500/15 border border-cyan-400/20">
            <Camera className="w-6 h-6 text-cyan-300" />
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-white/10 bg-slate-950/80 aspect-video relative">
          <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />

          {!cameraActive && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-sm text-slate-400">Camera is off. Click Start Camera to begin.</p>
            </div>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />

        <div className="flex flex-wrap gap-3">
          <motion.button
            onClick={startCamera}
            disabled={cameraActive}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/30 text-cyan-100 text-sm font-semibold disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              <Power className="w-4 h-4" />
              Start Camera
            </span>
          </motion.button>

          <motion.button
            onClick={stopCamera}
            disabled={!cameraActive}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-100 text-sm font-semibold disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              <PowerOff className="w-4 h-4" />
              Stop Camera
            </span>
          </motion.button>

          <motion.button
            onClick={captureAndPredict}
            disabled={!cameraActive || cameraLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 min-w-[180px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-bold disabled:opacity-60"
          >
            <span className="flex items-center justify-center gap-2">
              <ScanLine className="w-4 h-4" />
              {cameraLoading ? 'Analyzing...' : 'Capture Image'}
            </span>
          </motion.button>
        </div>

        <label className="flex items-center justify-between gap-4 p-3 rounded-xl border border-white/10 bg-white/5">
          <div>
            <p className="text-sm font-semibold text-white">Live Monitoring Mode</p>
            <p className="text-xs text-slate-400">Capture and analyze a frame every 7 seconds</p>
          </div>
          <button
            type="button"
            onClick={() => setMonitoringEnabled((previous) => !previous)}
            className={`w-14 h-8 rounded-full p-1 transition-colors ${monitoringEnabled ? 'bg-cyan-500' : 'bg-slate-700'}`}
          >
            <span
              className={`block h-6 w-6 rounded-full bg-white transition-transform ${monitoringEnabled ? 'translate-x-6' : 'translate-x-0'}`}
            ></span>
          </button>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300">
            <span className="font-semibold">Status:</span> {cameraActive ? 'Camera Active' : 'Camera Inactive'}
          </div>
          <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300">
            <span className="font-semibold">Monitor:</span> {monitoringEnabled ? 'Monitoring Running' : 'Monitoring Off'}
          </div>
          <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300">
            <span className="font-semibold">Last Auto Check:</span>{' '}
            {lastAutoCheck ? new Date(lastAutoCheck).toLocaleString() : 'Not yet'}
          </div>
        </div>

        {schedulerRunning && (
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-100 text-xs">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Radar className="w-4 h-4" />
              Scheduled monitoring is running every 12 hours.
            </span>
          </div>
        )}

        {cameraError && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-200 text-sm">
            {cameraError}
          </div>
        )}

        {capturedImage && (
          <div className="space-y-2">
            <p className="text-xs text-slate-400 font-semibold">Captured Frame</p>
            <img src={capturedImage} alt="Captured from camera" className="w-full rounded-xl border border-white/10" />
          </div>
        )}

        {cameraPrediction && currentConfig && (
          <div className={`p-4 rounded-xl border ${currentConfig.color === 'green' ? 'bg-green-500/10 border-green-500/30' : currentConfig.color === 'yellow' ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${currentConfig.color === 'green' ? 'bg-green-500/20' : currentConfig.color === 'yellow' ? 'bg-yellow-500/20' : 'bg-red-500/20'}`}>
                {currentConfig.color === 'green' ? (
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                ) : (
                  <Activity className="w-5 h-5 text-yellow-300" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-white">Detected: {cameraPrediction.prediction}</p>
                <p className="text-xs text-slate-300 mt-1">{currentConfig.recommendation}</p>
                <p className="text-xs text-slate-400 mt-2">Confidence: {Math.round((cameraPrediction.confidence || 0.95) * 100)}%</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}

export default CameraPanel;
