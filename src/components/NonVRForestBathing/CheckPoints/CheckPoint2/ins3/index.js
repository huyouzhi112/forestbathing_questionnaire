import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';

export default function CP2Ins3() {
  const [scroll, setScorll] = useState('hidden');
  useEffect(() =>{
    setScorll('scroll');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  // To the next page
  const history = useHistory();
  
  function next() {
    history.push('/NonVRForestbathing/Save/2');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Something you should know...</h2>
        <div className='reading' style={{'overflowY': scroll}}>
          <text className='reading-content'>
            When engaging in mindfulness practices for the first time, people will often say, "Am I doing it right?", "My mind just keeps wandering," "The conditions aren't right," etc. Mind wandering can easily be regarded as a "mistake" that needs correction. But wandering is what minds do, it is their nature. The issue is how we relate to their wanderings. When we see mindfulness as trying to empty the mind or to stop thoughts, and a thought occurs, we tend to see it as something that has gone wrong.      
            <br></br>
            <br></br>
            We need to remember that mindfulness meditation is not about clearing the mind. Even very skilled meditation teachers find that thoughts are going through their minds much of the time. The issue is not learning how to switch thoughts off, but how best we can change the way we relate to them: seeing them as they are, simply, as streams of thinking, events in the mind, rather than getting lost in them. When the mind wanders, the instruction is to acknowledge that it has wandered, note where it went, and then gently return attention to the breath or body. This will help to relax the mind.  
          </text>
        </div>
        <button className='cp-button' onClick={next}>Next</button>
      </div>
    </div>
  );
}
