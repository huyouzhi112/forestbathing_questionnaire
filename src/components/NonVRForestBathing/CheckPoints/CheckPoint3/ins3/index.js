import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C3_03_CognitiveRestructuring.mp3';

export default function CP3Ins3() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next button
  const startime = 45000;
  const duration = 53000;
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
  function textScroll(){
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight;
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
  
  function next(){
    history.push('/NonVRForestbathing/Save/3');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Challenging the Way You Think (III)</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            In the first situation, someone may feel compelled to worry or to fall into other unproductive habitual behaviours. You may think of reasons why Sarah is also upset with you, or you might think that the entire office is working together against you. In the second situation, maybe you would see Sarah's actions to be less about you. It is important to acknowledge that the experience with Jim, i.e., whether it is positive or negative, is going to affect the way that you interpret Sarah's actions. By making this acknowledgement, you can respond more wisely to Sarah's actions and perhaps appreciate that their actions may have been independent of your interaction with Jim.
            <br></br>
            <br></br>
            Your feelings are always valid. We do not want you to reject the way that these uninvited thoughts make you feel; it is natural and valid to feel rejected, isolated, or sad if Jim or Sarah seemed upset with you. Rather, we want you to acknowledge and accept the way you feel, but also to be critical of the appraisals and interpretations you make in social situations, with the intention of restructuring those uninvited thoughts. 
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
