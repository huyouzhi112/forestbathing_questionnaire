import React, {useState, useEffect, useContext} from 'react';
import {useHistory} from 'react-router-dom';

import { Context } from '../../../../../contexts/NonVRForestBathing/ConfigContext.js';

export default function CP1Quiz2() {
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
            setAccuracy('1');
        } else if (select === 'b'){
            setColor({a:init,b:selected,c:init,d:init});
            setAccuracy('0');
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
        history.push('/NonVRForestbathing/Save/1');
    };
  
    return (
      <div className='check-point'>
        <div className='instruction-container'>
            {isShow && <div className='quiz'>
                <h2 className='instruction-title'>Quiz Time!</h2>
                <h4 className="quiz-instruction" style={{'marginTop': '-180px'}}>
                    Question 2. Social anxiety can be described as…
                </h4>
                <div className='choices' style={{'marginTop': '-130px'}}>
                    <button className='choice' onClick={()=>handleSelection('a')} style={{'backgroundColor': color.a}}>A. A fear of being judged by others</button>
                    <button className='choice' onClick={()=>handleSelection('b')} style={{'backgroundColor': color.b}}>B. A fear of missing out</button>
                    <button className='choice' onClick={()=>handleSelection('c')} style={{'backgroundColor': color.c}}>C. Tiredness</button>
                    <button className='choice' onClick={()=>handleSelection('d')} style={{'backgroundColor': color.d}}>D. Depression</button>
                </div>
                <button className='cp-button' onClick={showAnswer}>Next</button>
            </div>}
            {!isShow && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <h4 className="quiz-instruction" style={{'marginTop': '-200px'}}>
                    Question 2. Social anxiety can be described as…
                </h4>
                <div className='answer-choices' style={{'marginTop': '-150px'}}>
                    <div className='choice-container'>
                        <button className='answer-choice' style={{'backgroundColor': correct}}>A. Clear thinking</button>
                        <div className='show-answer'>Correct answer</div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice' style={{'backgroundColor': wrong}}>B. More rapid and shallow breathing</button>
                        <div className='show-answer'>This is a different concept - the fear that you are not in the know or are missing out on social events or information. </div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice' style={{'backgroundColor': wrong}}>C. Tiredness</button>
                        <div className='show-answer'>You can be lonely without being socially anxious, but lots of people with social anxiety struggle with feelings of loneliness.  </div>
                    </div>
                    <div className='choice-container'>
                        <button className='answer-choice' style={{'backgroundColor': wrong}}>D. Slower breathing</button>
                        <div className='show-answer'>You can be depressed without being socially anxious, but lots of people with social anxiety struggle with depression. </div>
                    </div>
                </div>
                <button className='cp-button' onClick={next}>Next</button>
            </div>}
        </div>
      </div>
    );
  }
  
