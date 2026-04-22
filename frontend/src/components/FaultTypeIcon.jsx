import React from 'react';
import { Droplets, Bird, AlertTriangle, Cloud, Zap, CheckCircle } from 'lucide-react';

function FaultTypeIcon({ type, className = 'w-6 h-6' }) {
  const iconMap = {
    'Clean': <CheckCircle className={className} />,
    'Dusty': <Droplets className={className} />,
    'Bird-drop': <Bird className={className} />,
    'Snow-Covered': <Cloud className={className} />,
    'Electrical-damage': <Zap className={className} />,
    'Physical-Damage': <AlertTriangle className={className} />
  };

  return iconMap[type] || <AlertTriangle className={className} />;
}

export default FaultTypeIcon;
