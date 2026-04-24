import React from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, CheckCircle2, RefreshCcw, SunMedium, Thermometer, Waves } from 'lucide-react';

function SliderField({ label, icon: Icon, value, min, max, step, onChange, valueLabel, accentClass }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`p-2 rounded-lg ${accentClass}`}>
            <Icon className="w-4 h-4 text-white" />
          </span>
          <span className="text-sm font-semibold text-slate-200">{label}</span>
        </div>
        <span className="text-xs font-bold text-cyan-200 bg-cyan-500/10 border border-cyan-400/20 rounded-full px-3 py-1">
          {valueLabel}
        </span>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-cyan-400"
      />

      <div className="flex justify-between text-[11px] text-slate-500 font-medium">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

function SensorPanel({
  temperature,
  solarIrradiance,
  totalYield,
  setTemperature,
  setSolarIrradiance,
  setTotalYield,
  onPredict,
  loading,
  result,
  error,
  onReset,
  imagePrediction
}) {
  const sensorFault = result?.prediction === 1;
  const imageFault = imagePrediction ? imagePrediction.prediction !== 'Clean' : null;
  const combinedReady = result && imagePrediction;
  const combinedFault = sensorFault || imageFault;

  return (
    <motion.section
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      className="relative group rounded-2xl overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 opacity-20 blur-xl group-hover:opacity-30 transition-opacity duration-300"></div>

      <div className="relative backdrop-blur-xl border border-white/10 rounded-2xl p-6 bg-white/5 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-cyan-300 uppercase">Sensor Input</p>
            <h3 className="text-2xl font-black text-white mt-2">Live Fault Check</h3>
            <p className="text-sm text-slate-400 mt-1">Enter the three sensor readings used by the trained classifier.</p>
          </div>
          <div className="p-3 rounded-xl bg-cyan-500/15 border border-cyan-400/20">
            <Activity className="w-6 h-6 text-cyan-300" />
          </div>
        </div>

        <div className="space-y-5">
          <SliderField
            label="Temperature"
            icon={Thermometer}
            value={temperature}
            min={20}
            max={50}
            step={0.1}
            onChange={setTemperature}
            valueLabel={`${temperature.toFixed(1)} °C`}
            accentClass="bg-gradient-to-br from-orange-400 to-red-500"
          />

          <SliderField
            label="Solar Irradiance"
            icon={SunMedium}
            value={solarIrradiance}
            min={300}
            max={1000}
            step={0.1}
            onChange={setSolarIrradiance}
            valueLabel={`${solarIrradiance.toFixed(1)}`}
            accentClass="bg-gradient-to-br from-yellow-400 to-orange-500"
          />

          <SliderField
            label="Total Yield"
            icon={Waves}
            value={totalYield}
            min={100}
            max={1000}
            step={1}
            onChange={setTotalYield}
            valueLabel={`${totalYield.toFixed(0)}`}
            accentClass="bg-gradient-to-br from-cyan-400 to-blue-500"
          />
        </div>

        <div className="flex gap-3">
          <motion.button
            onClick={onPredict}
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 relative px-5 py-3 rounded-xl font-semibold overflow-hidden disabled:opacity-60"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 opacity-80 blur-lg"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"></div>
            <span className="relative text-white flex items-center justify-center gap-2">
              {loading ? 'Analyzing...' : 'Check Sensor Status'}
            </span>
          </motion.button>

          <motion.button
            onClick={onReset}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="px-4 py-3 rounded-xl bg-white/8 backdrop-blur-md border border-white/15 hover:border-white/30 text-white transition-all duration-300"
          >
            <RefreshCcw className="w-4 h-4" />
          </motion.button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-200 text-sm leading-relaxed">
            {error}
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-xl border ${sensorFault ? 'bg-red-500/10 border-red-500/30' : 'bg-green-500/10 border-green-500/30'}`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${sensorFault ? 'bg-red-500/20' : 'bg-green-500/20'}`}>
                {sensorFault ? (
                  <AlertTriangle className="w-5 h-5 text-red-300" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                )}
              </div>

              <div className="flex-1">
                <p className={`text-sm font-bold ${sensorFault ? 'text-red-200' : 'text-green-200'}`}>
                  {sensorFault ? '⚠️ Fault Detected' : '✅ Working Normally'}
                </p>
                <p className="text-xs text-slate-300 mt-1">{result.label}</p>
                <p className="text-xs text-slate-400 mt-2">
                  Confidence: {Math.round((result.confidence || 0) * 100)}%
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {combinedReady && (
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">Unified Summary</p>
                <h4 className={`text-lg font-black ${combinedFault ? 'text-red-200' : 'text-green-200'}`}>
                  {combinedFault ? 'Attention Required' : 'All Clear'}
                </h4>
              </div>
              <div className={`p-2 rounded-lg ${combinedFault ? 'bg-red-500/15' : 'bg-green-500/15'}`}>
                {combinedFault ? (
                  <AlertTriangle className="w-5 h-5 text-red-300" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 text-sm text-slate-300">
              <p>Sensor: {sensorFault ? 'Fault Detected' : 'Working Normally'}</p>
              <p>Image: {imageFault ? `Issue detected (${imagePrediction.prediction})` : 'Panel looks clean/normal'}</p>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              {combinedFault
                ? 'At least one detection path indicates a possible issue. Review the panel and schedule inspection if needed.'
                : 'Both detection paths agree that the panel is operating normally.'}
            </p>
          </div>
        )}
      </div>
    </motion.section>
  );
}

export default SensorPanel;