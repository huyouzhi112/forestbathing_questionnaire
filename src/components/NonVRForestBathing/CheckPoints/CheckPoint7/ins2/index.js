import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C7_02_SelfCompassion.mp3';
import './index.css';

export default function CP7Ins2() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show content with button want-to-read
  const [display, setDisplay] = useState('inline');

  // Show scrollbar and next button
  const startime = 38000;
  const duration = 238000;
  const scrollInterval = 100;
  const [scroll, setscroll] = useState('hidden');
  const [isShow, setButton] = useState(false);
  
  useEffect(() =>{
    load(audio, {
      autoplay: true,
      onend: () => {
        setscroll('scroll');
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
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight- 100;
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
    history.push('/NonVRForestbathing/Save/7');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Meditation Exercise -Loving-kindness Meditation</h2>
        <div className='cover' style={{'display':display}}>
          <button className='want-to-read' onClick={showContent}>I also want to read the text.</button>
        </div>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            The loving-kindness meditation that we will now practice can help us recognize qualities of warmth and compassion, towards yourself and others. 
            <br></br>
            <br></br>
            Whenever you are ready, bring your awareness to the breathing and the body as a whole breathing. Resting here for a period of time, establishing a relatively stable platform of moment-to-moment awareness, riding on the waves of the breath. 
            <br></br>
            <br></br>
            When you feel comfortable resting within the natural flow of your breathing, picturing in your mind’s eye someone in your life who loves you or loved you totally and unconditionally.
            <br></br>
            <br></br>
            Recalling the feeling of the love and kindness they accorded you, the whole aura of their love for you. Breathing with these feelings, bathing in them, resting in their total acceptance and embracing of you just as you are or were. Acknowledging that you are loved and accepted without having to be different, without having to be worthy of their love, without having to be particularly deserving. In fact, you may not feel particularly worthy or deserving. That does not matter. In fact, it is irrelevant. The relevant fact is that you were or are loved wholeheartedly. Their love is or was for you just as you are, for who you are now, already, and perhaps always have been. It is truly unconditional.
            <br></br>
            <br></br>
            Now, whenever you feel ready, see if you can become the source as well as the receiver of these same feelings—in other words, take on these very same loving feelings for yourself as if they were your own rather than those of another. Linger with the rhythmic beating of your own heart, inviting into your own heart these feelings of love and acceptance and kindness for yourself, beyond the judgment of any kind, just basking in feelings of loving-kindness akin to the embrace of a mother for her child, where you are simultaneously both the mother and the child. Resting here in these feelings as best you can from moment to moment, breath by breath, bathing in your own kind regard and acceptance of yourself as you are. Letting this feeling be self-sustaining, natural, in no way forced or coerced. Even tiny tastes of it can help to relieve you from all the negativity and self-criticism, and self-loathing that can lie beneath the surface of our psyches.
            <br></br>
            <br></br>
            In resting here in this field of loving-kindness, this embrace of loving-kindness, you may find it useful to whisper to yourself inwardly the following phrases or hear them being whispered to you by the wind, by the air, by the breath, by the world:
            <br></br>
            <br></br>
            May I be safe and protected and free from inner and outer harm 
            <br></br>
            May I be happy and contented
            <br></br>
            May I be healthy and whole to whatever degree possible 
            <br></br>
            May I experience ease of well-being… 
            <br></br>
            <br></br>
            Now, as the loving-kindness practice comes to a close, thank yourself for participating. We who choose to practice and embody loving-kindness, formally or informally, if even just a little bit, are undisputedly its first but hardly its only beneficiaries.
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
