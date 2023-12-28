import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C5_03_Avoidance.mp3';

export default function CP5Ins3() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next button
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
  function textScroll() {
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
    history.push('/NonVRForestbathing/CheckPoint5/quiz2');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Avoidance and Aversion (II)</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            There are plenty of instances where avoidance may appear as a useful tactic to deal with your social anxiety. Maybe you avoided a social gathering, or maybe you did not approach your boss when you were mistreated at work. Even in the party situation, you may sometimes have good reasons to avoid going. For example, you may want to avoid meeting someone you previously had a toxic relationship with.  
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
