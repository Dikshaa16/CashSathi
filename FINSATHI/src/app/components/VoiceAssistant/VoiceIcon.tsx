import React from 'react';

export const VoiceIcon: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="voiceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#667eea" />
          <stop offset="100%" stopColor="#764ba2" />
        </linearGradient>
      </defs>
      
      {/* Microphone body */}
      <path
        d="M12 2C10.34 2 9 3.34 9 5V11C9 12.66 10.34 14 12 14C13.66 14 15 12.66 15 11V5C15 3.34 13.66 2 12 2Z"
        fill="url(#voiceGradient)"
      />
      
      {/* Microphone stand */}
      <path
        d="M19 11C19 14.53 16.39 17.44 13 17.93V21H11V17.93C7.61 17.44 5 14.53 5 11H7C7 13.76 9.24 16 12 16C14.76 16 17 13.76 17 11H19Z"
        fill="url(#voiceGradient)"
      />
      
      {/* Sound waves */}
      <g opacity="0.6">
        <path
          d="M19 8V14"
          stroke="url(#voiceGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M21 9V13"
          stroke="url(#voiceGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M5 8V14"
          stroke="url(#voiceGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M3 9V13"
          stroke="url(#voiceGradient)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};
