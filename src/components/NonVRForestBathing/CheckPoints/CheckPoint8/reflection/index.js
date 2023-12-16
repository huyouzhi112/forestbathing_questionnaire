import React, {useState} from 'react';
import {useHistory} from 'react-router-dom';

import './index.css';

export default function CP7Quiz1() {
    // Show answer
    const [isShow, setShow] = useState(true);

    function showNext() {
        setShow(false);
    };

    // To the next page
    const history = useHistory();
    
    function next() {
      history.push('/NonVRForestbathing/CheckPoint8/ins2');
    };
  
    return (
      <div className='check-point'>
        <div className='instruction-container'>
            {isShow && <div className='ref'>
                <h2 className='instruction-title'>Final Reflection Questions</h2>
                <div className="ref-ins">
                    To apply what we have learned from the previous sessions, take a moment to address one of the following questions: 
                    <ul>
                        <li>In the past, have you used any of the strategies we talked about today?</li>
                        <li>How can you incorporate what you learned into your everyday life? Maybe you can think of a situation, become aware of the thoughts your mind may generate, and challenge them, just like we did with the lunch-with-a-friend example.</li>
                        <li>What would your mind tell you if you went to a party?</li>
                        <li>What about in anticipation of presenting in front of the class or in front of your co-workers?</li>
                        <li>How did you feel before and after completing the various meditation practices? What practice worked best for you?</li>
                        <li>What are the biggest obstacles that might get in your way of practicing mindfulness or applying the strategies we learned today?</li>
                    </ul>
                </div>  
                <button className='cp-button' onClick={showNext}>Next</button>
            </div>}
            {!isShow && <div className='ref'>
                <h2 className='instruction-title'>Final Reflection Questions</h2>
                <div className="ref-ins">
                    To apply what we have learned from the previous sessions, take a moment to address one of the following questions: 
                    <ul>
                        <li>When you find yourself to be anxious in a social situation, what will you do to help yourself cope with your feelings? </li>
                        <li>If you were in the grocery store and someone gave you a weird look, think of 1-2 thoughts that you would have, then try to challenge them. </li>
                        <li>What did you want/hope for with this program? Do you think your hopes were satisfied?  </li>
                        <li>What meditative practice was the most beneficial to you?  </li>
                        <li>How will you know when you should consider challenging your thoughts? </li>
                    </ul>
                </div>
                <button className='cp-button' onClick={next}>Next</button>
            </div>}
        </div>
      </div>
    );
  }
  
