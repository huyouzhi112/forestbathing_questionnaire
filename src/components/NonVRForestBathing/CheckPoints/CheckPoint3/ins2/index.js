import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C3_02_CognitiveRestructuring.mp3';

export default function CP3Ins2() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next butto
  const scrollInterval = 100;
  const [scroll, setscroll] = useState('hidden');
  const [isShow, setButton] = useState(false);

  useEffect(() =>{
    load(audio, {
      autoplay: true,
      onend: () => {
        setscroll('scroll');
        setButton((isShow) => !isShow);
        clearTimeout(timer1);
      }
    });
    let timer1 = setTimeout(textScroll, 200);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const position = useRef(0);
  function textScroll(){
    let timer2 = setInterval(() =>{
      if (text.current.scrollHeight - position.current <= text.current.clientHeight) {
        clearInterval(timer2);
      };
      position.current = position.current + 10;
      text.current.scrollTop = position.current;
    }, scrollInterval);
  };

  // To the next page
  const history = useHistory();
  
  function next() {
    history.push('/NonVRForestbathing/CheckPoint3/quiz2');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Challenging the Way You Think (II)</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            To further illustrate the importance of being aware of your thoughts, consider the following example. Note your reaction to the two situations we are about to present:
            <br></br>
            <br></br>
            Situation A: "You are feeling down because you've just had a quarrel with a colleague, Jim, at work. Shortly afterward, you see another colleague, Sarah, in the General Office, and they rush off quickly, saying they couldn't stop to chat. What would you think?"
            <br></br>
            <br></br>
            Situation B: "You are feeling happy because you and a work colleague, Jim, have just been praised for good work. Shortly afterward, you see another colleague, Sarah, in the General Office, and they rush off quickly, saying they couldn't stop to chat. What would you think?"
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
