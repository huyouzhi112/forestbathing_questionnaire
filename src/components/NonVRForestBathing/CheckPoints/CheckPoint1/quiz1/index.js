import React, {useState, useEffect, useContext} from 'react';
import {useHistory} from 'react-router-dom';

import { Context } from '../../../../../contexts/NonVRForestBathing/ConfigContext.js';
import './index.css';

export default function CP1Quiz1() {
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
        if (select === 'a'){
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
          checkPointID: 'c1',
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
            saveQuizData(endTime)
            setShow(false);
        };
    };

    // To the next page
    const history = useHistory();
    
    function next() {
        history.push('/NonVRForestbathing/CheckPoint1/quiz2');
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
                    Question 1. When we are feeling stressed, e.g., because of social anxiety, which of these symptoms are we likely to experience?
                </h4>
                <div className='choices'>
                    <button className='choice' onClick={()=>handleSelection('a')} style={{'backgroundColor': color.a}}>A. Clear thinking</button>
                    <button className='choice' onClick={()=>handleSelection('b')} style={{'backgroundColor': color.b}}>B. More rapid and shallow breathing</button>
                    <button className='choice' onClick={()=>handleSelection('c')} style={{'backgroundColor': color.c}}>C. Tiredness</button>
                    <button className='choice' onClick={()=>handleSelection('d')} style={{'backgroundColor': color.d}}>D. Slower breathing</button>
                </div>
                <button className='cp-button' onClick={showAnswer}>Next</button>
            </div>}
            {!isShow && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <h4 className="quiz-instruction">
                    Question 1. When we are feeling stressed, e.g., because of social anxiety, which of these symptoms are we likely to experience?
                </h4>
                <div className='answer-choices'>
                    <div className='choice-container'>
                        <button className='answer-choice' style={{'backgroundColor': wrong}}>A. Clear thinking</button>
                        <div className='show-answer'>Our mind bounces around a lot when we are anxious, so it can make it difficult to think clearly.</div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice' style={{'backgroundColor': correct}}>B. More rapid and shallow breathing</button>
                        <div className='show-answer'>Correct answer</div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice' style={{'backgroundColor': wrong}}>C. Tiredness</button>
                        <div className='show-answer'>Anxiety, or the fight-or-flight response, tends to make you more alert so that you can flee from the threat or fight it. </div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice' style={{'backgroundColor': wrong}}>D. Slower breathing</button>
                        <div className='show-answer'>Anxiety tends to increase the rate of breathing.</div>
                    </div>
                </div>
                <button className='cp-button' onClick={next}>Next</button>
            </div>}
        </div>
      </div>
    );
  }
  
