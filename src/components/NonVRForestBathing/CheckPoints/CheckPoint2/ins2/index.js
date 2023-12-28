import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C2_02_Mindfulness.mp3';
import './index.css';

export default function CP2Ins2() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show content with button want-to-read
  const [display, setDisplay] = useState('inline');

  // Show scorllbar and next button
  const startime = 45000;
  const duration = 77000;
  const scrollInterval = 100;
  const [scroll, setScorll] = useState('hidden');
  const [isShow, setButton] = useState(false);
  
  useEffect(() =>{
    load(audio, {
      autoplay: true,
      onend: () => {
        setScorll('scroll');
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
      };
      position.current = position.current + scrollUnit;
      text.current.scrollTop = position.current;
    }, scrollInterval);
  };

  // To the next page
  const history = useHistory();

  function next() {
    history.push('/NonVRForestbathing/CheckPoint2/ins3');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Meditation Exercise - Four Senses Exercises</h2>
        <div className='cover' style={{'display':display}}>
          <button className='want-to-read' onClick={showContent}>I also want to read the text.</button>
        </div>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            To begin with, we will bring our attention to each of our four senses to help ground ourselves in the present moment. We will also be training ourselves to put attention and awareness in different places at will.
            <br></br>
            <br></br>
              1.  Notice four things that you can see. Look around the forest and try to pick objects that you would not normally notice, like the vein of a leaf. 
            <br></br>
              2.  Notice three things that you can feel. Bring your attention to sensations that your body is feeling, like maybe the straps of the VR headset on your head. 
            <br></br>
              3.  Notice two things you can hear. Focus on two things that you can hear in the forest, maybe it is the bird chirping. 
            <br></br>
              4.  Notice one thing that you can smell. Take a moment to take note of one scent that you smell. Notice that normally, your attention is not focused on the scent, but mindfulness can help us return our attention to the scent when we wish. 
            <br></br>
            <br></br>
            This exercise helps us to turn our attention to the present moment. This is an exercise you can practice at any time if you find that your mind is not grounded in the here and now.
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
