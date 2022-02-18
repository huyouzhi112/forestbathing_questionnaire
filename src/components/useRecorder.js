// import { useEffect, useState } from "react";
// import { isBrowser, isMobile } from 'react-device-detect';

// const useRecorder = () => {
//   const [audioData, setAudioData] = useState(null)
//   const [audioURL, setAudioURL] = useState("");
//   const [isRecording, setIsRecording] = useState(false);
//   const [recorder, setRecorder] = useState(null);

//   useEffect(() => {
//     // Lazily obtain recorder first time we're recording.
//     if (recorder === null) {
//       if (isRecording) {
//         requestRecorder().then(setRecorder, console.error);
//       }
//       return;
//     }

//     // Manage recorder state.
//     if (isRecording) { 
//       recorder.start();
//     } else {
//       recorder.stop();
//     }

//     // Obtain the audio when ready.
//     const handleData = event => {
//       setAudioData(event.data)
//       let url = URL.createObjectURL(event.data)
//       setAudioURL(url);
//     };

//     recorder.addEventListener("dataavailable", handleData);
//     return () => recorder.removeEventListener("dataavailable", handleData);
//   }, [recorder, isRecording]);

//   const startRecording = () => {
//     setIsRecording(true);
//   };

//   const stopRecording = () => {
//     setIsRecording(false);
//   };

//   return [audioData, audioURL, isRecording, startRecording, stopRecording];
// };

// async function requestRecorder() {
//   if (isBrowser) {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     return new MediaRecorder(stream);
//   }
//   if (isMobile) {
    
//   }
// }

// // constraints { audio: true }
// async function enumerateSources(constraints) {
//   if( navigator 
//       && navigator.mediaDevices 
//       && typeof navigator.mediaDevices.enumerateDevices === 'function' ) {
//     try {
//       /* open a generic stream to get permission to see devices; 
//        * Mobile Safari insists */
//       const stream = await navigator.mediaDevices.getUserMedia(constraints)
//       let devices = await navigator.mediaDevices.enumerateDevices()
//       const cameras = devices.filter( device => {
//         return device.kind === 'videoinput'
//       })
//       if (cameras.length >= 1) console.log ('cameras avail')
//       const mics = devices.filter( device => {
//         return device.kind === 'audioinput'
//       })
//       if (mics.length >= 1) console.log ('mics avail')

//      /* release stream */
//       const tracks = stream.getTracks()
//       if( tracks ) {
//         for( let t = 0; t < tracks.length; t++ ) tracks[t].stop()
//       }
//       return ({cameras, mics})
//     } catch(error) {
//       /* user refused permission, or media busy, or some other problem */
//       console.error(error.name, error.message)
//       return {cameras:[], mics:[]}
//     }
//   }
//   else throw ('media device stuff not available in this browser')
// }
// export default useRecorder;

import { BucketLifecycleConfiguration } from "@aws-sdk/client-s3";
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
        console.log(recorder)
      }
      return;
    }

    console.log(recorder)
    // Manage recorder state.
    if (isRecording) { 
      recorder.start().then(() => {
        console.log("is recording....")
      }).catch((e) => {
        console.error(e);
      });
    } else {
        recorder.stop().getMp3().then(([buffer, blob]) => {
          console.log(buffer, blob);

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

// async function requestRecorder() {
//   if (isBrowser) {
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     return new MediaRecorder(stream);
//   }
//   if (isMobile) {
    
//   }
// }

// constraints { audio: true }
// async function enumerateSources(constraints) {
//   if( navigator 
//       && navigator.mediaDevices 
//       && typeof navigator.mediaDevices.enumerateDevices === 'function' ) {
//     try {
//       /* open a generic stream to get permission to see devices; 
//        * Mobile Safari insists */
//       const stream = await navigator.mediaDevices.getUserMedia(constraints)
//       let devices = await navigator.mediaDevices.enumerateDevices()
//       const cameras = devices.filter( device => {
//         return device.kind === 'videoinput'
//       })
//       if (cameras.length >= 1) console.log ('cameras avail')
//       const mics = devices.filter( device => {
//         return device.kind === 'audioinput'
//       })
//       if (mics.length >= 1) console.log ('mics avail')

//      /* release stream */
//       const tracks = stream.getTracks()
//       if( tracks ) {
//         for( let t = 0; t < tracks.length; t++ ) tracks[t].stop()
//       }
//       return ({cameras, mics})
//     } catch(error) {
//       /* user refused permission, or media busy, or some other problem */
//       console.error(error.name, error.message)
//       return {cameras:[], mics:[]}
//     }
//   }
//   else throw ('media device stuff not available in this browser')
// }
export default useRecorder;
