import { useEffect, useState } from "react";
import { isBrowser, isMobile } from 'react-device-detect';
const MicRecorder = require('mic-recorder-to-mp3');

const useRecorder = () => {
  const [audioData, setAudioData] = useState(null)
  const [audioBlob, setAudioBlob] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recorder, setRecorder] = useState(null);
  

  useEffect(() => {
    // Lazily obtain recorder first time we're recording.
    if (recorder === null) {
      if (isRecording) {
        setRecorder(new MicRecorder({ bitRate: 160 }))
      }
      return;
    }

    // Manage recorder state.
    if (isRecording) { 
      recorder.start().then(() => {
      }).catch((e) => {
        console.error(e);
      });
    } else {
        recorder.stop().getMp3().then(([buffer, blob]) => {
          setAudioData(buffer)
          setAudioBlob(blob)      
        }).catch((e) => {
          console.error(e);
        })
    }
  }, [recorder, isRecording]);

  const startRecording = () => {
    setIsRecording(true);
  };
 
  const stopRecording = () => {
    setIsRecording(false);
  };

  return [audioData, audioBlob, isRecording, startRecording, stopRecording];
};

export default useRecorder;
