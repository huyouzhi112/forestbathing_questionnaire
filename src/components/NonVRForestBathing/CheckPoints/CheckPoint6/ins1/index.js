import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C6_SoundMeditation.mp3';
import './index.css';

export default function CP4Ins1() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show content with button want-to-read
  const [display, setDisplay] = useState('inline');

  // Show scrollbar and next button
  const startime = 33000;
  const duration = 140000;
  const scrollInterval = 100;
  const [scroll, setscroll] = useState('hidden');
  const [isShow, setButton] = useState(false);
  
  useEffect(() =>{
    load(audio, {
      autoplay: true,
      onend: () => {
        setscroll('scroll');
        setButton((isShow) => !isShow);
        clearTimeout(timer1)
      }
    });
    let timer1 = setTimeout(textScroll, startime);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  function showContent() {
    setDisplay('none');
  };

  const position = useRef(0)
  function textScroll() {
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight - 60;
    const scrollUnit = (scrollHeight / ((duration - startime) / scrollInterval));

    let timer2 = setInterval(() =>{
      if (text.current.scrollHeight - position.current <= text.current.clientHeight) {
        clearInterval(timer2)
      };
      position.current = position.current + scrollUnit;
      text.current.scrollTop = position.current;
    }, scrollInterval);
  };

  // To the next page
  const history = useHistory();

  function next() {
    history.push('/NonVRForestbathing/Save/6');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Meditation Exercise - Sounds Meditation</h2>
        <div className='cover' style={{'display':display}}>
          <button className='want-to-read' onClick={showContent}>I also want to read the text.</button>
        </div>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            In the previous sessions, we had worked on shifting our awareness to sensations from the five senses and now we will work on shifting our sensations strictly to hearing. 
            <br></br>
            <br></br>
            To settle ourselves, let’s take one big grounding deep breath in, and a big exhale through the mouth. 
            <br></br>
            <br></br>
            Bring your attention to the ears and then allow the awareness to open and expand, so that there is a receptiveness to sounds as they arise, wherever they arise. 
            <br></br>
            <br></br>
            There is no need to go searching for sounds or listening for particular sounds. Instead, as best you can, simply open your awareness so that it is receptive to sounds from all directions as they arise—sounds that are close, sounds that are far away, sounds that are in front, behind, to the side, above, or below. Open to a whole space of sound around you. Be aware of obvious sounds and of more subtle sounds, aware of the space between sounds, and aware of silence.
            <br></br>
            <br></br>
            Whenever you notice that your awareness is no longer focused on sounds at the moment, gently acknowledge where the mind had moved to, and then retune the awareness back to sounds as they arise and pass from one moment to the next.  
            <br></br>
            <br></br>
            And when you are ready, bring the sitting to a close by returning to the breath for one last inhale, and an exhale through the mouth.    
            <br></br>
            <br></br>
            As this practice comes to a close, reflect upon how you are feeling now… notice that when your mind is focused on the sounds, you are free from all your worries. Notice that you may be feeling refreshed, relaxed and/or rejuvenated. Thank yourself for taking the time to help yourself feel better.   
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
