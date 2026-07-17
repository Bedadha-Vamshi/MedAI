import React, { useState, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';

const VoiceRecorder = ({ onTranscript, disabled = false }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recObj = new SpeechRecognition();
      recObj.continuous = false;
      recObj.interimResults = false;
      recObj.lang = 'en-US';

      recObj.onresult = (e) => {
        const transcriptText = e.results[0][0].transcript;
        if (onTranscript) onTranscript(transcriptText);
      };

      recObj.onend = () => {
        setIsRecording(false);
      };

      setRecognition(recObj);
    }
  }, [onTranscript]);

  const toggleRecording = () => {
    if (!recognition) {
      alert('Speech Recognition is not supported in this browser. Please try Chrome or Edge.');
      return;
    }

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      recognition.start();
    }
  };

  return (
    <button
      type="button"
      onClick={toggleRecording}
      disabled={disabled}
      className={`action-btn-circle ${isRecording ? 'active' : ''}`}
      title={isRecording ? 'Stop Recording' : 'Start Voice Search'}
    >
      {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
    </button>
  );
};

export default VoiceRecorder;
