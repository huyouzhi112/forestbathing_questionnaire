import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C1_02_SocialAnxiety.mp3';
import './index.css';

export default function CP1Ins2() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show content with button want-to-read
  const [display, setDisplay] = useState('inline');

  // Show scrollbar and next button
  const startime = 52000;
  const duration = 60000;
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
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight;
    const scrollUnit = (scrollHeight / ((duration - startime) / scrollInterval));

    let timer2 = setInterval(() =>{
      if (text.current.scrollHeight - position.current <= text.current.clientHeight) {
        clearInterval(timer2)
      }
      position.current = position.current + scrollUnit;
      text.current.scrollTop = position.current;
    }, scrollInterval);
  };

  // To the next page
  const history = useHistory();

  function next() {
    history.push('/NonVRForestbathing/CheckPoint1/quiz1');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Meditation Exercise - Abdominal Breathing</h2>
        <div className='cover' style={{'display':display}}>
          <button className='want-to-read' onClick={showContent}>I also want to read the text.</button>
        </div>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            We would like to teach you about abdominal breathing. Place one of your hands on your stomach if it is helpful. Placing your hand on your stomach may help you focus on the breath. Breathe in through the nose, pushing the belly outwards, and then breathe out with your mouth, feeling the belly move inwards. Focus on the feeling of the abdomen rising and falling with the in-breath and the out-breath. Non-judgmentally observing one’s own breathing from moment to moment, and bringing one’s attention back to the breath and the present moment when the mind wanders. To observe non-judgmentally, we try to not label our thoughts as right or wrong, we just accept them as they are. Breathing in slowly down into the belly and then exhaling through the mouth. To control our rate of respiration, we will now count to three as you inhale, and count to three again as you exhale. Take a deep breath in….. one, two, three. Then a deep breath out …..one, two, three. Now continue on your own for a few breaths, breathing in through the nose and out through the mouth and taking three seconds each for the in and out breaths. One last time, breathing in through the nose, filling the belly, expanding the lungs, and then letting everything go out through the mouth. 
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
