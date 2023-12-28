import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C8_02_Closure.mp3';
import './index.css';

export default function CP8Ins2() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show content with button want-to-read
  const [display, setDisplay] = useState('inline');

  // Show scrollbar and next button
  const startime = 41000;
  const duration = 179000;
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
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight - 120;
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
    history.push('/NonVRForestbathing/Save/8');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Meditation Exercise - Three-Minute Breathing Space</h2>
        <div className='cover' style={{'display':display}}>
          <button className='want-to-read' onClick={showContent}>I also want to read the text.</button>
        </div>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            To come full circle, we will finish with a final 3-minute meditative practice that can help us step out of automatic pilot, into the present moment and slow down so you can respond more skillfully to stressful situations.
            <br></br>
            <br></br>
            Step 1:
            <br></br>
            Notice what is going on with you right now 
            <br></br>
            Whatever thoughts may be around
            <br></br>
            Whatever feelings or emotions…any sensations in the body
            <br></br>
            Just tuning into what the weather pattern inside you is right now
            <br></br>
            Continue being open to this for a few moments 
            <br></br>
            <br></br>
            As best you can let go of the tendency that we all have to want things to be different than they are right now.
            <br></br>
            <br></br>
            See if you can allow things to be just as they are right now in your mind and in your body. 
            <br></br>
            <br></br>
            Step 2: 
            <br></br>
            Gathering your attention on your breath…down in your abdomen as you breathe in and out. Not trying to make the breath do anything special or be different than how you found it…just focusing on the sensations of the in-breath and the out-breath. 
            <br></br>
            <br></br>
            And if the mind wanders, gently escorting the attention back to the breath and the sensations of breathing. 
            <br></br>
            Step 3: 
            <br></br>
            <br></br>
            Expand attention to the body of the whole…as if the whole body could breathe right now. You could be aware of all the sensations in the body from the top of the head to the toes to the fingertips…to the sensations of the skin…and all the sensations inside your body as well. Aware of the whole landscape of sensations in the body. 
            <br></br>
            <br></br>
            Once again, see if you can allow the sensations to be exactly as find them…not trying to change them in any way. A sense of opening to what's here right now. 
            <br></br>
            <br></br>
            A sense of coming home to the body and allowing yourself to be exactly as you are…moment by moment…breath by breath. 
            <br></br>
            <br></br>
            And then, at a certain point, begin to move your fingers and toes…letting your eyes open if they were closed…and resuming the activities of your day.  This 3-minute breathing space provides a way to step out of automatic pilot and reconnect with the present moment.
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
