import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C1_01_SocialAnxiety.mp3';
import './index.css';

export default function CP1Ins1() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next button
  const startime = 57000;
  const duration = 130000;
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
    history.push('/NonVRForestbathing/CheckPoint1/ins2');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>What is Social Anxiety?</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            Anxiety is a normal part of life. Anxiety is part of an automatic response to threats that all animals share, known as the fight or flight response. It is designed to give the animal extra strength and speed in order to successfully flee from the threat, or, if trapped, to fight it. We often experience anxiety in anticipation of potentially troubling events, like an upcoming exam, an interview, a doctor’s appointment, or the focus of today’s activities. While there is a normal amount of nervousness to experience in social situations, it may be considered an anxiety disorder if the anxiety makes it difficult for you to function.  
            <br></br>
            <br></br>
            Do you constantly feel afraid that others are judging you? Does anxiety make it difficult for you to engage in everyday social situations, like at school, work, or a store?   
            <br></br>
            <br></br>
            If you are dealing with these feelings, you may have social anxiety, which is a fear of being scrutinized, evaluated, or the center of attention. However, the real underlying fear is of being evaluated negatively. Think of the reasons that you may believe you are being judged negatively: 
            <br></br>
              &#x2022;  Will you say something that is embarrassing or awkward? 
            <br></br>
              &#x2022;  Will others notice that you are anxious? 
            <br></br>
              &#x2022;  Will you make a mistake? 
            <br></br>
            <br></br>
            You may worry that this negative evaluation will occur when interacting with others when you are doing something under observation or even in situations where there is a chance you will attract attention.  
            <br></br>
            <br></br>
            One of the common symptoms of the fight or flight response is the increase in the rate of respiration or overbreathing, which can contribute to feelings of anxiety. Breathing practices can be used as the foundation of your strategy to manage your anxiety, helping to calm you down so that you can think more clearly and apply the ‘‘straight thinking’’ strategies you will learn in the next few checkpoints. It can also be a useful strategy to shift your focus away from your anxious concerns and towards the breath and your body. 
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
