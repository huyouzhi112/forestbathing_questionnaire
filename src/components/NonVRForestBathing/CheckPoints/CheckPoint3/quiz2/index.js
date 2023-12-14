import React, {useState, useEffect, useContext} from 'react';
import {useHistory} from 'react-router-dom';

import { Context } from '../../../../../contexts/NonVRForestBathing/ConfigContext.js';
import './index.css';

export default function CP3Quiz2() {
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

    function handleSelection(select){
        setChoice(select.toUpperCase());
        if (select === 'a') {
            setColor({a:selected,b:init,c:init,d:init});
            setAccuracy('0');
        } else if (select === 'b'){
            setColor({a:init,b:selected,c:init,d:init});
            setAccuracy('0');
        } else if (select === 'c'){
            setColor({a:init,b:init,c:selected,d:init});
            setAccuracy('0');
        } else {
            setColor({a:init,b:init,c:init,d:selected});
            setAccuracy('1');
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
          questionID: '2',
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
        history.push('/NonVRForestbathing/CheckPoint3/ins3');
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
                    Question 2. What do you think the correct interpretation of these two situations is?
                </h4>
                <div className='choices'>
                    <button className='choice-3-2' onClick={()=>handleSelection('a')} style={{'backgroundColor': color.a}}>A. In both situations, Sarah was upset with me, so she ran off</button>
                    <button className='choice-3-2' onClick={()=>handleSelection('b')} style={{'backgroundColor': color.b}}>B. Sarah was only upset with me in situation A, she was just busy in situation B</button>
                    <button className='choice-3-2' onClick={()=>handleSelection('c')} style={{'backgroundColor': color.c}}>C. Sarah was only upset with me in situation B, she was just busy in situation A</button>
                    <button className='choice-3-2' onClick={()=>handleSelection('d')} style={{'backgroundColor': color.d}}>D. There are many reasons that would explain why Sarah was in a rush, lots of which are independent of me</button>
                </div>
                <button className='cp-button' onClick={showAnswer}>Next</button>
            </div>}
            {!isShow && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <h4 className="quiz-instruction">
                Question 2. What do you think the correct interpretation of these two situations is?
                </h4>
                <div className='answer-choices-3-2'>
                    <div className='choice-container'>
                        <button className='answer-choice-3-2' style={{'backgroundColor': wrong}}>A. In both situations, Sarah was upset with me, so she ran off</button>
                        <div className='show-answer'>We do not know why Sarah had to rush off. Even more so, we do not know that it has anything to do with you! </div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice-3-2' style={{'backgroundColor': wrong}}>B. Sarah was only upset with me in situation A, she was just busy in situation B</button>
                        <div className='show-answer'>Sarah’s actions in both situations were the exact same, so it would not make sense to say that she was only upset with you in one situation. </div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice-3-2' style={{'backgroundColor': wrong}}>C. Sarah was only upset with me in situation B, she was just busy in situation A</button>
                        <div className='show-answer'>Sarah’s actions in both situations were the exact same, so it would not make sense to say that she was only upset with you in one situation. </div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice-3-2' style={{'backgroundColor': correct}}>Correct answer</button>
                        <div className='show-answer'>Correct answer</div>
                    </div>
                </div>
                <button className='cp-button' onClick={next}>Next</button>
            </div>}
        </div>
      </div>
    );
  }
  
