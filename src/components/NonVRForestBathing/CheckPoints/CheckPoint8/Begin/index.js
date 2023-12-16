import React, {useEffect} from "react";
import {useHistory} from 'react-router-dom';
import {useGlobalAudioPlayer} from 'react-use-audio-player'

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/forestBackgroundMusic.mp3';
import './index.css';

export default function CP8() {
  // Load the bgm
  const {load, playing} = useGlobalAudioPlayer();
  useEffect(() =>{
    if (!playing) {
      load(audio, {
        autoplay: true,
        html5: true,
        format: 'wav',
        loop: true
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  
  // To the next page
  const history = useHistory();

  function next() {
    history.push('/NonVRForestbathing/CheckPoint8/ins1');
  };
  
  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <div id='ins'>
          <h3 className="begin-content">
            Welcome to the eighth checkpoint’s module on closure and review!
            <br></br>
            <br></br>
            You can solely listen to the audio instructions, or you can simultaneously read the text while listening to the audio instructions that have the same content.
            <br></br>
            <br></br>
            Are you ready for the eighth module?
          </h3>
        </div>
        <button className="cp-button" onClick={next}>I am ready!</button>
      </div>
    </div>
  );
}
