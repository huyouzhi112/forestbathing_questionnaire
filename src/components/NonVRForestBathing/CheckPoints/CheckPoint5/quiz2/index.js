import React, {useState, useEffect, useContext} from 'react';
import {useHistory} from 'react-router-dom';

import { Context } from '../../../../../contexts/NonVRForestBathing/ConfigContext.js';

export default function CP5Quiz2() {
    // Set button color
    const init = '#5A828F';
    const selected = '#09345BF0';
    const f = '#B25757';
    const t = '#89AE3F';
    const [color, setColor] = useState({a:[init,init],b:[init,init],c:[init,init],d:[init,init]});
    
    // Save selection
    const [choice, setChoice] = useState('');
    const [starTime, setStarTime] = useState('');
    const correct = {'a':'f','b':'f','c':'t','d':'t'};

    useEffect(() => {
        setStarTime(new Date().toLocaleString());
    },[]);

    function handleSelection([question, answer]) {
        setChoice({...choice, [question]: answer});
        if (answer === 't'){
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
        let qID = `2${question}`;

        if (choice[question] === 't') {
            response = 'true';
        } else {
            response = 'false';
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

    function showAnswer() {
        // eslint-disable-next-line eqeqeq
        if (choice.a && choice.b && choice.c && choice.d) {
            let endTime = new Date().toLocaleString();
            saveQuizData(endTime, 'a');
            saveQuizData(endTime, 'b');
            saveQuizData(endTime, 'c');
            saveQuizData(endTime, 'd');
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
        history.push('/NonVRForestbathing/CheckPoint5/ins4');
    };
  
    return (
      <div className='check-point'>
        <div className='instruction-container'>
            {isShowQuestion && <div className='quiz'>
                <h2 className='instruction-title'>Quiz Time!</h2>
                <h4 className="tf-question-ins">
                    Question 2. Consider the following situation: You have something to add to a discussion in class, but you do not raise your hand because you are afraid you might say something stupid. Label the following statements as <span style={{ fontWeight: 900 }}>true</span> or <span style={{ fontWeight: 900 }}>false</span>:
                </h4>
                <div className='tf-container' style={{'marginTop' : '-100px'}}>
                    <div className='tf-item' style={{'marginTop' : '15px'}}>
                        <div className='tf-instruction'>A. By not raising your hand in this situation, it will make it easier to raise your hand the next time this situation pops up</div>
                        <button className='tf-button' onClick={()=>handleSelection(['a','t'])} style={{'backgroundColor': color.a[0]}}>true</button>
                        <button className='tf-button' onClick={()=>handleSelection(['a','f'])} style={{'backgroundColor': color.a[1]}}>false</button>
                    </div>
                    <div className='tf-item' style={{'marginTop' : '15px'}}>
                        <div className='tf-instruction'>B. If I say something stupid, everyone is definitely going to judge me and laugh at me.</div>
                        <button className='tf-button' onClick={()=>handleSelection(['b','t'])} style={{'backgroundColor': color.b[0]}}>true</button>
                        <button className='tf-button' onClick={()=>handleSelection(['b','f'])} style={{'backgroundColor': color.b[1]}}>false</button>
                    </div>
                    <div className='tf-item' style={{'marginTop' : '15px'}}>
                        <div className='tf-instruction'>C. You may have said something that was well-received by the class.</div>
                        <button className='tf-button' onClick={()=>handleSelection(['c','t'])} style={{'backgroundColor': color.c[0]}}>true</button>
                        <button className='tf-button' onClick={()=>handleSelection(['c','f'])} style={{'backgroundColor': color.c[1]}}>false</button>
                    </div>
                    <div className='tf-item' style={{'marginTop' : '15px'}}>
                        <div className='tf-instruction'>D. You may have said something that was incorrect.</div>
                        <button className='tf-button' onClick={()=>handleSelection(['d','t'])} style={{'backgroundColor': color.d[0]}}>true</button>
                        <button className='tf-button' onClick={()=>handleSelection(['d','f'])} style={{'backgroundColor': color.d[1]}}>false</button>
                    </div>
                </div>
                <button className='cp-button' onClick={showAnswer}>Next</button>
            </div>}
            {isShowAnswer1 && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <h4 className="tf-answer-ins">
                    Question 2. Consider the following situation: You have something to add to a discussion in class, but you do not raise your hand because you are afraid you might say something stupid. Label the following statements as <span style={{ fontWeight: 900 }}>true</span> or <span style={{ fontWeight: 900 }}>false</span>:
                </h4>
                <div className='tf-answer-container' style={{'marginTop' : '-150px'}}>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>A. By not raising your hand in this situation, it will make it easier to raise your hand the next time this situation pops up.</div>
                        <button className='tf-button' style={{'backgroundColor': f}}>false</button>
                        <div className='tf-answer'>Your fear that you will look silly has been reinforced, so your mind will have gathered more “evidence” that proves that you should not raise your hand. It’s like you have a hypothesis that you never put to the test, but it becomes truer and truer every time you do not put it to the test. </div>
                    </div>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>B. If I say something stupid, everyone is definitely going to judge me and laugh at me.</div>
                        <button className='tf-button' style={{'backgroundColor': f}}>false</button>
                        <div className='tf-answer'>While this thought is likely to be false, it may be a valid reflection of how you feel, and how you are feeling is always valid. However, if the feelings are harmful and lead to bad outcomes, such as what happens with social anxiety then we will want to become critical of them. Generally, if we want to change our way of thinking, we should start by challenging it.</div>
                    </div>
                </div>
                <button className='cp-button' onClick={nextAnswer}>Next</button>
            </div>}
            {isShowAnswer2 && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <div className='tf-answer-container' style={{'marginTop' : '-210px'}}>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>C. You may have said something that was well-received by the class. </div>
                        <button className='tf-button' style={{'backgroundColor': t}}>true</button>
                        <div className='tf-answer'>It is important to remember that choosing to do the difficult thing could lead to a positive experience. You should try to take a moment to congratulate yourself when you do the difficult thing. </div>
                    </div>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>D. You may have said something that was incorrect. </div>
                        <button className='tf-button' style={{'backgroundColor': t}}>true</button>
                        <div className='tf-answer'>It is equally important to remember that choosing to do the difficult thing (in this situation - raising your hand) could lead to a “negative” result. We do not want you to deny this reality, we want you to act in spite of that possibility. A good way to build confidence is for you to tackle your fears, fail, and then realize that you can survive. Our fears convince us that if we do act on them, the world will come falling down around us. Sometimes, we find the strength to act on those fears and realize that they are not as bad as we told ourselves. You should be proud of yourself for doing the action, not attaining a result. If you choose to raise your hand, you should be proud of yourself, whether it goes well or poorly. </div>
                    </div>
                </div>
                <button className='cp-button' onClick={next}>Next</button>
            </div>}
        </div>
      </div>
    );
  }
  
