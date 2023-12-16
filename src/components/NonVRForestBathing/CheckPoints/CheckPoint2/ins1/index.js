import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C2_01_Mindfulness.mp3';
import './index.css';

export default function CP2Ins1() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next button
  const startime = 36000;
  const duration = 171000;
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
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight- 60;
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
    history.push('/NonVRForestbathing/CheckPoint2/quiz1');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>What is Mindfulness?</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            To understand what mindfulness is, let us start with mindlessness. Often, we find ourselves doing things mindlessly, like driving a long distance in a car without being aware of the surroundings we are driving through. In a situation like a regular driving commute, we may end up driving on auto-pilot without really being aware of what is around us.   
            <br></br>
            <br></br>
            In contrast, mindfulness happens when we are fully aware of what we are sensing, doing, and thinking. It is as if we are committing to being in the place and situation where we are, rather than wishing to be somewhere else. Sometimes, being mindful is referred to as being present.   
            <br></br>
            <br></br>
            When we let our mind wander and do not practice mindfulness, we are at the whim of what thought passes into awareness. It has been said that the mind is like a naughty child that is always running off in different directions. And many of these directions may lead to negative thoughts that remind us of distressing or scary situations.  If we want to control our state of well-being we need to control our state of mind. 
            <br></br>
            <br></br>
            Mindfulness is the awareness that emerges through paying attention. When we are mindful we are living fully in the present moment. We are not thinking about the past or the future. We are not evaluating everything we perceive in terms of costs and benefits to us. We are not trying to grab something or run away. This concept of mindfulness is related to the idea of non-attachment, where we see things as they are without trying to attach ourselves to them in some way.
            <br></br>
            <br></br>
            Mindfulness practices aim to help us to identify and become aware of our emotions and thoughts, and to avoid repetitive and negative patterns that arise from our fears and obsessions. Social anxiety is an enemy of mindfulness. Negative self-beliefs can be intrusive thoughts that the naughty child-like mind is constantly injecting into situations where this type of thought is not helpful and is probably not even relevant.
            <br></br>
            <br></br>
            Mindfulness can teach us to foster self-compassion by treating these thoughts with curiosity and acceptance, rather than treating them with judgment and falling into repetitive thought patterns. When we love ourselves and feel compassion towards ourselves with respect to all the challenges we face, then it is easier to face situations in a constructive and mindful way. When we practice mindfulness, we are deliberately changing the focus of attention from our busy thoughts and speculations to the world that actually exists in front of, and around us.  
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
