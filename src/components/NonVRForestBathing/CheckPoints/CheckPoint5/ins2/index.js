import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C5_02_Avoidance.mp3';

export default function CP5Ins2() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next button
  const startime = 28000;
  const duration = 120000;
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
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight- 40;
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
    history.push('/NonVRForestbathing/CheckPoint5/ins3');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Avoidance and Aversion (I)</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            Let’s say that your anxiety gets the best of you, and you come up with some excuse as to why you can no longer attend. You then feel much calmer. You may be thinking, “Phew! That was a lucky escape. I would have made a fool of myself”.    
            <br></br>
            <br></br>
            However, you probably also feel disappointed in yourself and perhaps even quite critical of yourself for not attending the party. You might see pictures of your friends celebrating the party, and this makes you feel ashamed. You also lose the opportunity to discover that maybe you would have had a good time at the party, maybe even meeting some new people. Note, once again, the importance of your appraisal/interpretation, and how it is shaping your behaviour and emotions. Your mind generated a thought, telling you that you were going to look silly if you attended the party, and you took that thought as truth.    
            <br></br>
            <br></br>
            In this situation, you used avoidance to deal with your anxieties. Acknowledge that your mind chooses avoidance because it appears to be helpful for you; that is you don’t have to risk the chance that you are embarrassed, you feel awkward, weird, etc., when attending the party. It is also important to acknowledge that there are several important consequences of avoidance:  
            <br></br>
            <br></br>
            First, the original fear is strengthened or reinforced. That is, you strongly believe that had you not avoided the situation you would surely have embarrassed yourself because of your incompetence. It makes it even harder to attend the next party, because your mind has learned to fear that situation even more. “If I do not find an excuse, I am sure to embarrass myself!”. 
            <br></br>
            <br></br>
            Second, you miss the opportunity to have an experience that might disprove or reduce your negative beliefs about yourself and start to build some confidence.  
            <br></br>
            <br></br>
            Third, you miss the opportunity to practice your social skills: most people only develop confidence in their social skills because of frequent practice, including learning from their mistakes.    
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
