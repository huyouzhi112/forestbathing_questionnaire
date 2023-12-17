import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C5_04_Avoidance.mp3';

export default function CP5Ins4() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next button
  const startime = 48000;
  const duration = 91000;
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
    history.push('/NonVRForestbathing/Save/5');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Avoidance and Aversion (II)</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            The other major problem with using avoidance to try to control anxiety is that fears often seem to spread or generalize across situations. For example, you might start out being anxious about speaking on the telephone only when someone who makes you nervous is close enough to overhear. You might then try to avoid that situation, but gradually you find that you're not really comfortable using the phone when anyone is nearby… with time, you find that you worry a lot about what the person on the other end might be thinking about what you have to say, too… eventually you find yourself trying to avoid all phone conversations… you don't make calls and you won't answer the phone… 
            <br></br>
            <br></br>
            In the situation with your friend's birthday party, we can generalize by saying that you experienced an unpleasant emotion, namely the fear of feeling awkward. Unpleasant emotions are a part of life, everyone experiences them. When you experience unpleasant emotions, like sadness, anger, embarrassment, or anxiety, how do you typically respond? For many, the answer is that they try to get rid of those feelings.  
            <br></br>
            <br></br>
            Mindfulness approaches are not about thought control or substituting negative for positive images of the past, present, or future. Rather, they offer ways for people to allow these feelings of disappointment and regret to be here. Our cell phones, TVs, laptops, etc., afford us the opportunity to distract ourselves from our painful experiences, instead of accepting them. On the other hand, when we worry or ruminate about our problems, although we may seem to be addressing the difficulty, such rumination actually takes us further away from a direct sense of calm, we are in a mode where we are thinking about the feelings rather than directly experiencing them.
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
