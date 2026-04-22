import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

function RecommendationCard({ prediction, config }) {
  const recommendations = {
    'Clean': [
      '✅ Panel is operating at peak efficiency',
      '✅ No maintenance required at this time',
      '✅ Continue regular monitoring schedule'
    ],
    'Dusty': [
      '🧹 Clean panel surface with soft cloth',
      '💧 Use distilled water to avoid mineral deposits',
      '📅 Schedule cleaning every 3-6 months'
    ],
    'Bird-drop': [
      '🦅 Remove droppings using soft materials',
      '🛡️ Install bird deterrent or netting',
      '📅 Check monthly for additional droppings'
    ],
    'Snow-Covered': [
      '❄️ Clear snow carefully to avoid damage',
      '🧊 Check for ice formation underneath',
      '⏰ Monitor weather forecasts for clearance'
    ],
    'Electrical-damage': [
      '⚡ STOP: Turn off system immediately',
      '👨‍🔧 Contact qualified electrician urgently',
      '⚠️ Do not attempt repairs yourself'
    ],
    'Physical-Damage': [
      '🔧 URGENT: Inspect for cracks/fractures',
      '📞 Request professional assessment',
      '💰 Evaluate repair vs replacement costs'
    ]
  };

  const priorityLevel = {
    'Clean': { level: 'Low', color: 'green', icon: CheckCircle2 },
    'Dusty': { level: 'Medium', color: 'yellow', icon: AlertCircle },
    'Bird-drop': { level: 'Medium', color: 'yellow', icon: AlertCircle },
    'Snow-Covered': { level: 'Medium', color: 'yellow', icon: AlertCircle },
    'Electrical-damage': { level: 'CRITICAL', color: 'red', icon: AlertTriangle },
    'Physical-Damage': { level: 'CRITICAL', color: 'red', icon: AlertTriangle }
  };

  const priority = priorityLevel[prediction];
  const PriorityIcon = priority.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="relative group rounded-2xl overflow-hidden"
    >
      {/* Glow effect */}
      <div
        className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 blur-xl transition-all duration-300 ${
          priority.color === 'green'
            ? 'bg-green-500/30'
            : priority.color === 'yellow'
            ? 'bg-yellow-500/30'
            : 'bg-red-500/30'
        }`}
      ></div>

      {/* Content */}
      <div
        className={`relative backdrop-blur-xl border-2 rounded-2xl p-6 transition-all duration-300 ${
          priority.color === 'green'
            ? 'border-green-500/30 bg-green-500/5'
            : priority.color === 'yellow'
            ? 'border-yellow-500/30 bg-yellow-500/5'
            : 'border-red-500/30 bg-red-500/5'
        }`}
      >
        <div className="flex items-start gap-4 mb-5">
          <motion.div
            className={`flex-shrink-0 p-2 rounded-lg ${
              priority.color === 'green'
                ? 'bg-green-500/20'
                : priority.color === 'yellow'
                ? 'bg-yellow-500/20'
                : 'bg-red-500/20'
            }`}
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <PriorityIcon
              className={`w-6 h-6 ${
                priority.color === 'green'
                  ? 'text-green-400'
                  : priority.color === 'yellow'
                  ? 'text-yellow-400'
                  : 'text-red-400'
              }`}
            />
          </motion.div>

          <div>
            <h3 className="font-bold text-white">Maintenance Priority</h3>
            <p
              className={`text-sm font-semibold ${
                priority.color === 'green'
                  ? 'text-green-300'
                  : priority.color === 'yellow'
                  ? 'text-yellow-300'
                  : 'text-red-300'
              }`}
            >
              {priority.level}
            </p>
          </div>
        </div>

        {/* Recommendations list */}
        <div className="space-y-3 mb-5">
          {recommendations[prediction]?.map((rec, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * (idx + 1) }}
              className="flex items-start gap-3 p-3 rounded-lg bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/20 transition-colors"
            >
              <span className="flex-shrink-0 text-lg">→</span>
              <span className="text-slate-300 text-sm leading-relaxed">{rec}</span>
            </motion.div>
          ))}
        </div>

        {/* Timeline suggestion */}
        <div className="p-3 rounded-lg bg-white/5 border border-white/10">
          <p className="text-xs text-slate-400 font-semibold mb-2">NEXT ACTION</p>
          {prediction === 'Clean' && (
            <p className="text-sm text-green-300">Schedule next inspection in 3 months</p>
          )}
          {(prediction === 'Dusty' || prediction === 'Bird-drop' || prediction === 'Snow-Covered') && (
            <p className="text-sm text-yellow-300">Address maintenance within 1-2 weeks</p>
          )}
          {(prediction === 'Electrical-damage' || prediction === 'Physical-Damage') && (
            <p className="text-sm text-red-300">Take action immediately - Do not delay</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default RecommendationCard;
