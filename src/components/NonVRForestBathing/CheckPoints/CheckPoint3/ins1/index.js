import React, {useEffect, useState, useRef}from 'react';
import {useHistory,} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C3_01_CognitiveRestructuring.mp3';
import './index.css';

export default function CP3Ins1() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show scrollbar and next button
  const startime = 38000;
  const duration = 355000;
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
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight- 160;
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
    history.push('/NonVRForestbathing/CheckPoint3/quiz1');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Challenging the Way You Think (I)</h2>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            Consider the following situation: You build up the courage to text one of your good friends, asking them to go out for lunch this weekend. They thank you for asking but tell you that they are busy this weekend.  
            <br></br>
            <br></br>
            Think about how you would feel in this situation. You may experience sadness, isolation, rejection, and resentment. Now think of the thoughts that would appear in your mind, and notice that the flavour of those thoughts is fueled by the emotions you would have felt: 
            <br></br>
              &#x2022;  “They aren’t actually busy; they just do not want to hang out with me” 
            <br></br>
              &#x2022;  “I built up the courage to ask, and the result is the same, I’m still lonely” 
            <br></br>
              &#x2022;  “No one likes me” 
            <br></br>
              &#x2022;  “I'm awkward, boring, weird, etc.” 
            <br></br>
            <br></br>
            When we experience emotions in situations, it is due to how we interpret those situations. In some situations, it is natural to feel stressed or experience emotions like fear because the situation is genuinely dangerous, just like being chased by a grizzly bear. But in most everyday situations, much of the stress and negative emotion that we experience is due to our interpretations of situations. And negative interpretations often happen because of bad habits of thinking that we have built up over time. For instance, think of how stress-inducing ordering food at a restaurant is for you. Notice that your level of stress is not universal; everyone experiences a different amount of stress when ordering food at a restaurant because it is our interpretation of the threat of the situation that causes the anxiety.
            <br></br>
            <br></br>
            The exercises that we are asking you to do are designed to help you rethink how you see yourself and how you experience the world. We want you to re-examine the habits of thinking that are making you unhappy and anxious, whether it be ordering food or any other social situation. Identifying your existing habits of thinking is a necessary step towards creating new ways/habits of thinking, and new ways of interpreting situations that will make your life easier and happier. 
            <br></br>
            <br></br>
            Going back to the lunch example where your friend declined your offer, we will take a series of steps to re-evaluate the situation and create more helpful conclusions.  
            <br></br>
            <br></br>
            Step one: Become aware of the thoughts that populate in your mind, and accept them. These thoughts may be different for you, but for now, we will use the ones that we listed earlier. 
            <br></br>
            <br></br>
            Step two: Challenge the thoughts, deciding if they represent reasonable assessments of the situation. If you become critical of the first thought, such as “They aren’t actually busy, or they just do not want to hang out with me,” you may realize that it does not consider the possibility that they may have a packed weekend. Maybe their family is visiting, or maybe they are going on a trip, or maybe they have a fear of eating in public. Really, there are an infinite number of reasons that they said that, but the conclusion that your mind focuses on is the one that makes you feel bad about yourself. 
            <br></br>
            <br></br>
            Step three: Reappraise the situation. It may be worth giving yourself a moment to be proud of yourself for asking your friend to hang out - that may have required a lot of courage on your end. Acknowledge your effort and bravery in reaching out to your friend, regardless of their response. It's essential to recognize that taking any step to connect with someone is a significant accomplishment, especially if you feel uncomfortable in social situations. Celebrate the fact that you initiated contact and that alone may have required a lot of courage on your end. 
            <br></br>
            <br></br>
            Next, you will try to challenge the “No one likes me” thought. Is this a reasonable thought? Why or why not?
            <br></br>
            <br></br>
            If you do not know why the other person is unavailable in the example you just thought about, then it is unfair to interpret their response as evidence that they do not like you, and even more unfair to conclude that no one likes you. Even if this particular person does not want to hang out with you, it does not mean that there are no people out there who you can connect with and will value your presence. Sometimes, it can be difficult to find those people, but they are out there. Not everyone is compatible, as every individual has different values, interests, beliefs, etc. It is about finding the people who you share these things with.
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
