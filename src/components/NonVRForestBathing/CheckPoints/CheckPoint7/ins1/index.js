import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C7_01_SelfCompassion.mp3';
import './index.css';

export default function CP7Ins1() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next button
  const startime = 50000;
  const duration = 165000;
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
    history.push('/NonVRForestbathing/CheckPoint7/quiz1');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Self-Compassion</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            Think of all the New Year's resolutions people make. Why do they often fail? Let's say someone set the goal to go to the gym every day in the upcoming year. They are successful for the first 5 days, but then they can't get themselves to go for the 6th day. Instead of focusing on the success of going to the gym for 5 days, they fixate on their first failure, and appraise the situation as a loss. They beat themselves up, and they begin to think of themselves as a failure. However, they may have set themselves up for failure; asking yourself to go to the gym every single day, without any relapse, is very difficult to do.  
            <br></br>
            <br></br>
            Similarly, if your social-anxiety-related goals ask for perfection, then you may have a hard time achieving those goals, and that failure can spiral into negative self-talk. Often, people will abandon their goals and aspirations when they face a setback. However, setbacks are inevitable, and they are absolutely part of the process of change. Setbacks can be a learning experience and result in greater confidence.  
            <br></br>
            <br></br>
            Many sufferers of social anxiety have low self-esteem. They are highly critical of themselves when they fail to meet their own expectations. It is essential to learn how to give yourself support and encouragement - it means more when it comes from within. Be kind to yourself when you don't do as well as you'd have liked - how would you respond to someone else, or, especially, a child when they “fail”? Congratulate yourself on your effort as well as your successes. Consider setting yourself small rewards for meeting goals. Set your goals at realistic levels and learn to appreciate small successes. It may be only a small step, but if you keep taking small steps you will eventually reach your goals. Mastering anxiety is going to take time. It is challenging and tiring and difficult, and no one else really knows what it's like. Learn to be kind to yourself, and you'll not only endure but you'll find it easier to question how much others' opinions truly affect you. 
            <br></br>
            <br></br>
            Be kind to yourself, and you'll not only endure but also find it easier to.
            <br></br>
            <br></br>
            Don't panic when you face setbacks, but go back to basics - revise wh-----at you have learned today. Seek help from others if you need it. Learn to be kind to yourself. 
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
