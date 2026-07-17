import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const VoicePlayer = ({ text }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Text to speech is not supported in this browser.');
      return;
    }

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      // Strip markdown tags before reading
      const cleanText = text.replace(/[*#`>⚠️]/g, '').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      
      utterance.onend = () => {
        setIsPlaying(false);
      };

      utterance.onerror = () => {
        setIsPlaying(false);
      };

      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <button
      onClick={handleSpeak}
      className="feedback-btn"
      title={isPlaying ? 'Stop voice reading' : 'Read response aloud'}
      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
    >
      {isPlaying ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
    </button>
  );
};

export default VoicePlayer;
