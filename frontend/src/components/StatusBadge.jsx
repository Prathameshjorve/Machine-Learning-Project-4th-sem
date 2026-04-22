import React from 'react';

function StatusBadge({ status }) {
  const colors = {
    green: 'bg-green-500/20 border border-green-500/50 text-green-300',
    yellow: 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-300',
    red: 'bg-red-500/20 border border-red-500/50 text-red-300'
  };

  const labels = {
    green: '✓ Healthy',
    yellow: '⚠ Warning',
    red: '! Critical'
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colors[status] || colors.yellow}`}>
      {labels[status]}
    </span>
  );
}

export default StatusBadge;
