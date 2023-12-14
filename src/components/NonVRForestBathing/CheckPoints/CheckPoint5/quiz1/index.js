import React, {useState, useEffect, useContext} from 'react';
import {useHistory} from 'react-router-dom';

import { Context } from '../../../../../contexts/NonVRForestBathing/ConfigContext.js';
import './index.css';

export default function CP5Quiz1() {
    // Set button color
    const init = '#5A828F';
    const selected = '#09345BF0';
    const f = '#B25757';
    const t = '#89AE3F';
    const [color, setColor] = useState({a:[init,init],b:[init,init],c:[init,init],d:[init,init],e:[init,init]});
    
    // Save selection
    const [choice, setChoice] = useState('');
    const [starTime, setStarTime] = useState('');
    const correct = {'a':'t','b':'f','c':'t','d':'f','e':'t'};

    useEffect(() => {
        setStarTime(new Date().toLocaleString());
    },[]);

    function handleSelection([question, answer]){
        setChoice({...choice, [question]: answer});
        if (answer === 't') {
            setColor({...color, [question]: [selected, init]});
        } else {
            setColor({...color, [question]: [init, selected]});
        };
    };

    // Post quiz data
    const {state:{partNum, seNum}} = useContext(Context);
    const saveQuizData = async (endTime, question) => {
        var response = '';
        var accuracy = '0';
        let qID = `1${question}`;

        if (choice[question] === 't') {
            response = 'constructive';
        } else {
            response = 'destructive';
        };

        if (choice[question] === correct[question]) {
            accuracy = '1';
        };

        await fetch(`${global.config.BACKEND_URL}forest-bathing/game-data/quiz-data`, {
            method: 'POST',
            body: JSON.stringify({
            participantNumber: partNum[0],
            sessionNumber: seNum[0],
            startTime: starTime,
            endTime: endTime,
            checkPointID: 'c5',
            pathID: 'NA',
            conditionID: 'nonVR',
            questionID: qID,
            response: response,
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
    const [isShowQuestion, setShowQuestion] = useState(true);
    const [isShowAnswer1, setShowAnswer1] = useState(false);
    const [isShowAnswer2, setShowAnswer2] = useState(false);

    function showAnswer(){
        // eslint-disable-next-line eqeqeq
        if (choice.a && choice.b && choice.c && choice.d && choice.e) {
            let endTime = new Date().toLocaleString();
            saveQuizData(endTime, 'a');
            saveQuizData(endTime, 'b');
            saveQuizData(endTime, 'c');
            saveQuizData(endTime, 'd');
            saveQuizData(endTime, 'e');
            setShowQuestion(false);
            setShowAnswer1(true);
        };
    };

    function nextAnswer() {
        setShowAnswer1(false);
        setShowAnswer2(true);
    }

    // To the next page
    const history = useHistory();
    
    function next() {
        history.push('/NonVRForestbathing/CheckPoint5/ins2');
    };
  
    return (
      <div className='check-point'>
        <div className='instruction-container'>
            {isShowQuestion && <div className='quiz'>
                <h2 className='instruction-title'>Quiz Time!</h2>
                <h4 className="tf-question-ins">
                    Question 1. Here are some thoughts on this situation. Try to decide if they are <span style={{ fontWeight: 900 }}>constructive</span> or <span style={{ fontWeight: 900 }}>destructive</span> thoughts:
                </h4>
                <div className='tf-container'>
                    <div className='tf-item'>
                        <div className='tf-instruction'>A. It is okay that I am feeling anxious about meeting new people.</div>
                        <button className='tf-button' onClick={()=>handleSelection(['a','t'])} style={{'backgroundColor': color.a[0]}}>constructive</button>
                        <button className='tf-button' onClick={()=>handleSelection(['a','f'])} style={{'backgroundColor': color.a[1]}}>destructive</button>
                    </div>
                    <div className='tf-item'>
                        <div className='tf-instruction'>B. I will not have fun at the party.</div>
                        <button className='tf-button' onClick={()=>handleSelection(['b','t'])} style={{'backgroundColor': color.b[0]}}>constructive</button>
                        <button className='tf-button' onClick={()=>handleSelection(['b','f'])} style={{'backgroundColor': color.b[1]}}>destructive</button>
                    </div>
                    <div className='tf-item'>
                        <div className='tf-instruction'>C. By going to the party, I am giving myself the opportunity to meet new people that I might  get along with.</div>
                        <button className='tf-button' onClick={()=>handleSelection(['c','t'])} style={{'backgroundColor': color.c[0]}}>constructive</button>
                        <button className='tf-button' onClick={()=>handleSelection(['c','f'])} style={{'backgroundColor': color.c[1]}}>destructive</button>
                    </div>
                    <div className='tf-item'>
                        <div className='tf-instruction'>D. They will have more fun without me.</div>
                        <button className='tf-button' onClick={()=>handleSelection(['d','t'])} style={{'backgroundColor': color.d[0]}}>constructive</button>
                        <button className='tf-button' onClick={()=>handleSelection(['d','f'])} style={{'backgroundColor': color.d[1]}}>destructive</button>
                    </div>
                    <div className='tf-item'>
                        <div className='tf-instruction'>E.  It is worse to not go than to go and have a bad time.</div>
                        <button className='tf-button' onClick={()=>handleSelection(['e','t'])} style={{'backgroundColor': color.e[0]}}>constructive</button>
                        <button className='tf-button' onClick={()=>handleSelection(['e','f'])} style={{'backgroundColor': color.e[1]}}>destructive</button>
                    </div>
                </div>
                <button className='cp-button' onClick={showAnswer}>Next</button>
            </div>}
            {isShowAnswer1 && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <h4 className="tf-answer-ins">
                    Question 1. Here are some thoughts on this situation. Try to decide if they are <span style={{ fontWeight: 900 }}>constructive</span> or <span style={{ fontWeight: 900 }}>destructive</span> thoughts:
                </h4>
                <div className='tf-answer-container'>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>A. It is okay that I am feeling anxious about meeting new people.</div>
                        <button className='tf-button' style={{'backgroundColor': t}}>constructive</button>
                        <div className='tf-answer'>It is absolutely okay to feel anxious about this situation, lots of people would have similar emotions. In fact, it is helpful to acknowledge that you are feeling anxious. However, we still want to act in spite of that anxiety.</div>
                    </div>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>B. I will not have fun at the party.</div>
                        <button className='tf-button' style={{'backgroundColor': f}}>destructive</button>
                        <div className='tf-answer'>This is your mind trying to convince you not to go. Even though you really do not know how the party is going to go, your mind is telling you that you are guaranteed not to have fun, not considering the possibility that it is fun.</div>
                    </div>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>C. By going to the party, I am giving myself the opportunity to meet new people that I might get along with.</div>
                        <button className='tf-button' style={{'backgroundColor': t}}>constructive</button>
                        <div className='tf-answer'>Meeting others through friends is a great way to meet new people, as you may have something in common with them.</div>
                    </div>
                </div>
                <button className='cp-button' onClick={nextAnswer}>Next</button>
            </div>}
            {isShowAnswer2 && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <div className='tf-answer-container' style={{'marginTop' : '-210px'}}>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>D. They will have more fun without me.</div>
                        <button className='tf-button' style={{'backgroundColor': f}}>destructive</button>
                        <div className='tf-answer'>You were invited for a reason, your friend wants you to be there!</div>
                    </div>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>E. It is worse not to go than to go and have a bad time.</div>
                        <button className='tf-button' style={{'backgroundColor': t}}>constructive</button>
                        <div className='tf-answer'>By going, you are loosening the grip that social anxiety has on your life. It does not have to dictate how you live your life. So, by going to the party, you are proving to your social anxiety that it does not have control over your life. </div>
                    </div>
                </div>
                <button className='cp-button' onClick={next}>Next</button>
            </div>}
        </div>
      </div>
    );
  }
  
