import React, {useState, useEffect, useContext} from 'react';
import {useHistory, useLocation} from 'react-router-dom';

import { Context } from '../../../../../contexts/NonVRForestBathing/ConfigContext.js';
import './index.css';

export default function CP3Quiz1() {
    // Set button color
    const init = '#5A828F';
    const selected = '#09345BF0';
    const wrong = '#B25757';
    const correct = '#89AE3F';
    const [color, setColor] = useState({a:init,b:init,c:init,d:init});
    
    // Save selection
    const [choice, setChoice] = useState('');
    const [starTime, setStarTime] = useState('');
    const [accuracy, setAccuracy] = useState('0');

    useEffect(() => {
        setStarTime(new Date().toLocaleString());
    },[]);

    function handleSelection(select) {
        setChoice(select.toUpperCase());
        if (select === 'a') {
            setColor({a:selected,b:init,c:init,d:init});
            setAccuracy('0');
        } else if (select === 'b'){
            setColor({a:init,b:selected,c:init,d:init});
            setAccuracy('1');
        } else if (select === 'c'){
            setColor({a:init,b:init,c:selected,d:init});
            setAccuracy('0');
        } else {
            setColor({a:init,b:init,c:init,d:selected});
            setAccuracy('0');
        };
    };

    // Post quiz data
    const {state:{partNum, seNum}} = useContext(Context);
    const saveQuizData = async (endTime) => {
      await fetch(`${global.config.BACKEND_URL}forest-bathing/game-data/quiz-data`, {
        method: 'POST',
        body: JSON.stringify({
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: starTime,
          endTime: endTime,
          checkPointID: 'c3',
          pathID: 'NA',
          conditionID: 'nonVR',
          questionID: '1',
          response: choice,
          accuracy: accuracy
        }),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .then((response) => response.json())
      .catch((err) => console.log(err.message));
    };


    // Show answer and save quiz data
    const [isShow, setShow] = useState(true);

    function showAnswer() {
        // eslint-disable-next-line eqeqeq
        if (choice) {
            let endTime = new Date().toLocaleString();
            saveQuizData(endTime);
            setShow(false);
        };
    };

    // To the next page
    const history = useHistory();
    
    function next() {
        history.push('/NonVRForestbathing/CheckPoint3/ins2');
    };
  
    return (
      <div className='check-point'>
        <div className='instruction-container'>
            {isShow && <div className='quiz'>
                <h2 className='instruction-title'>Quiz Time!</h2>
                <h4 className="quiz-instruction">
                    Now let’s review what we have learned.
                    <br></br>
                    <br></br>
                    Question 1. How do we deal with negative thoughts when they come into our mind?
                </h4>
                <div className='choices'>
                    <button className='choice-3-1' onClick={()=>handleSelection('a')} style={{'backgroundColor': color.a}}>A. Tell yourself that you should not think that thought</button>
                    <button className='choice-3-1' onClick={()=>handleSelection('b')} style={{'backgroundColor': color.b}}>B. Become aware of the thought, challenge the thought, and reappraise the situation</button>
                    <button className='choice-3-1' onClick={()=>handleSelection('c')} style={{'backgroundColor': color.c}}>C. Think about that thought over and over again</button>
                    <button className='choice-3-1' onClick={()=>handleSelection('d')} style={{'backgroundColor': color.d}}>D. Treat the thought as fact</button>
                </div>
                <button className='cp-button' onClick={showAnswer}>Next</button>
            </div>}
            {!isShow && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <h4 className="quiz-instruction">
                Question 1. How do we deal with negative thoughts when they come into our mind?
                </h4>
                <div className='answer-choices-3-1'>
                    <div className='choice-container'>
                        <button className='answer-choice-3-1' style={{'backgroundColor': wrong}}>A. Tell yourself that you should not think that thought</button>
                        <div className='show-answer'>It is important to accept the thought non-judgmentally; it is okay to have negative thoughts, but we want to focus on finding better ways to react to our negative thoughts.</div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice-3-1' style={{'backgroundColor': correct}}>B. Become aware of the thought, challenge the thought, and reappraise the situation</button>
                        <div className='show-answer'>Correct answer: This is the procedure we followed in the example above. </div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice-3-1' style={{'backgroundColor': wrong}}>C. Think about that thought over and over again</button>
                        <div className='show-answer'>By thinking about something constantly, we are allowing it to distress us without acting on the thought.</div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice-3-1' style={{'backgroundColor': wrong}}>D. Treat the thought as fact</button>
                        <div className='show-answer'>As we saw previously, our thoughts lie to us all the time. Once we take the time to challenge them, we may reveal their falsehood.</div>
                    </div>
                </div>
                <button className='cp-button' onClick={next}>Next</button>
            </div>}
        </div>
      </div>
    );
  }
  
