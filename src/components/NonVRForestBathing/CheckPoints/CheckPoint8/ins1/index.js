import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C8_01_Closure.mp3';
import './index.css';

export default function CP8Ins1() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next button
  const startime = 45000;
  const duration = 61000;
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
    let timer1 = setTimeout(textScroll, startime);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const position = useRef(0);
  function textScroll() {
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight - 40;
    const scrollUnit = (scrollHeight / ((duration - startime) / scrollInterval));

    let timer2 = setInterval(() =>{
      if (text.current.scrollHeight - position.current <= text.current.clientHeight) {
        clearInterval(timer2);
      };
      position.current = position.current + scrollUnit;
      text.current.scrollTop = position.current;
    }, scrollInterval);
  };

  // To the next page
  const history = useHistory();
  
  function next() {
    history.push('/NonVRForestbathing/CheckPoint8/reflection');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Closure & Review</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            We deeply appreciate your active participation until the final session! We started off with the introduction of social anxiety, and discussed abdomen breathing as a breathing technique that can help us manage anxiety. Mindfulness was then introduced as a practice that can help us abandon our “autopilot” mode, and instead become aware of our relapse-related automatic thought patterns when they are triggered. We then learned about skillful ways of responding to those thoughts, like in the lunch-with-a-friend example. We do not deny that these automatic, negative thoughts exist, rather we choose to hold those thoughts and feelings into a more spacious awareness, anchored in the present moment by the breath. Furthermore, an unproductive way of responding to unpleasant thoughts is avoidance, as avoiding the situations we fear tightens the grip that they have on our lives. We allow ourselves to see the unpleasant feelings clearly, to explore the difficulty itself and our reactions to it with gentleness and compassion. We practiced awareness of bodily sensations and sounds, and finished with awareness of our thoughts, working to appreciate the temporary nature of these events. Finally, we talked about the importance of being kind to yourself, as it will be paramount to treat yourself with compassion when you face setbacks in your journey to tackle social anxiety.
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
