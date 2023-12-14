import React, {useState, useEffect, useContext} from 'react';
import {useHistory} from 'react-router-dom';

import { Context } from '../../../../../contexts/NonVRForestBathing/ConfigContext.js';

export default function CP7Quiz1() {
    // Set button color
    const init = '#5A828F';
    const selected = '#09345BF0';
    const f = '#B25757';
    const t = '#89AE3F';
    const [color, setColor] = useState({a:[init,init],b:[init,init],c:[init,init],d:[init,init],e:[init,init],f:[init,init]});
        
    // Save selection
    const [choice, setChoice] = useState('');
    const [starTime, setStarTime] = useState('');
    const correct = {'a':'t','b':'f','c':'t','d':'t','f':'t'};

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
            response = 'yes';
        } else {
            response = 'no';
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
            checkPointID: 'c7',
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
        if (choice.a && choice.b && choice.c && choice.d && choice.e && choice.f) {
            let endTime = new Date().toLocaleString();
            saveQuizData(endTime, 'a');
            saveQuizData(endTime, 'b');
            saveQuizData(endTime, 'c');
            saveQuizData(endTime, 'd');
            saveQuizData(endTime, 'e');
            saveQuizData(endTime, 'f');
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
      history.push('/NonVRForestbathing/CheckPoint7/ins2');
    };
  
    return (
      <div className='check-point'>
        <div className='instruction-container'>
            {isShowQuestion && <div className='quiz'>
                <h2 className='instruction-title'>Quiz Time!</h2>
                <h4 className="tf-question-ins">
                    Question 1. Should you do the following when you experience a setback? Answer <span style={{ fontWeight: 900 }}>yes</span> or <span style={{ fontWeight: 900 }}>no</span>.
                </h4>
                <div className='tf-container' style={{'marginTop' : '-180px'}}>
                    <div className='tf-item'>
                        <div className='tf-instruction'>A. Try to be kind to yourself</div>
                        <button className='tf-button' onClick={()=>handleSelection(['a','t'])} style={{'backgroundColor': color.a[0]}}>yes</button>
                        <button className='tf-button' onClick={()=>handleSelection(['a','f'])} style={{'backgroundColor': color.a[1]}}>no</button>
                    </div>
                    <div className='tf-item'>
                        <div className='tf-instruction'>B. Give up, abandon all your goals</div>
                        <button className='tf-button' onClick={()=>handleSelection(['b','t'])} style={{'backgroundColor': color.b[0]}}>yes</button>
                        <button className='tf-button' onClick={()=>handleSelection(['b','f'])} style={{'backgroundColor': color.b[1]}}>no</button>
                    </div>
                    <div className='tf-item'>
                        <div className='tf-instruction'>C. Consider if your goals are realistic at this stage</div>
                        <button className='tf-button' onClick={()=>handleSelection(['c','t'])} style={{'backgroundColor': color.c[0]}}>yes</button>
                        <button className='tf-button' onClick={()=>handleSelection(['c','f'])} style={{'backgroundColor': color.c[1]}}>no</button>
                    </div>
                    <div className='tf-item'>
                        <div className='tf-instruction'>D. Allow yourself to feel the emotions associated with that setback</div>
                        <button className='tf-button' onClick={()=>handleSelection(['d','t'])} style={{'backgroundColor': color.d[0]}}>yes</button>
                        <button className='tf-button' onClick={()=>handleSelection(['d','f'])} style={{'backgroundColor': color.d[1]}}>no</button>
                    </div>
                    <div className='tf-item'>
                        <div className='tf-instruction'>E. When you are ready, try to set a small goal to help you bounce back</div>
                        <button className='tf-button' onClick={()=>handleSelection(['e','t'])} style={{'backgroundColor': color.e[0]}}>yes</button>
                        <button className='tf-button' onClick={()=>handleSelection(['e','f'])} style={{'backgroundColor': color.e[1]}}>no</button>
                    </div>
                    <div className='tf-item'>
                        <div className='tf-instruction'>F. Seek support from somebody you trust</div>
                        <button className='tf-button' onClick={()=>handleSelection(['f','t'])} style={{'backgroundColor': color.f[0]}}>yes</button>
                        <button className='tf-button' onClick={()=>handleSelection(['f','f'])} style={{'backgroundColor': color.f[1]}}>no</button>
                    </div>
                </div>
                <button className='cp-button' onClick={showAnswer}>Next</button>
            </div>}
            {isShowAnswer1 && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <h4 className="tf-answer-ins">
                    Question 1. Should you do the following when you experience a setback? Answer <span style={{ fontWeight: 900 }}>yes</span> or <span style={{ fontWeight: 900 }}>no</span>.
                </h4>
                <div className='tf-answer-container'>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>A. Try to be kind to yourself</div>
                        <button className='tf-button' style={{'backgroundColor': t}}>yes</button>
                        <div className='tf-answer'>It is important to not beat yourself up when you fail, beating yourself up will make it more difficult to act the next time.</div>
                    </div>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>B. Give up, abandon all your goals</div>
                        <button className='tf-button' style={{'backgroundColor': f}}>no</button>
                        <div className='tf-answer'>Setbacks are part of the process, they do not mean that you are a failure. </div>
                    </div>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>Consider if your goals are realistic at this stage</div>
                        <button className='tf-button' style={{'backgroundColor': t}}>yes</button>
                        <div className='tf-answer'>If you are having a hard time achieving a goal, maybe it is worth breaking up your next step into even smaller steps. For example, if your goal is to make a friend tomorrow, it may be worth reconstructing your goal to something like “try to start a conversation with somebody tomorrow at school.” This goal is a lot easier to achieve, and it is still progress. </div>
                    </div>
                </div>
                <button className='cp-button' onClick={nextAnswer}>Next</button>
            </div>}
            {isShowAnswer2 && <div className='answer'>
                <h2 className='instruction-title'>Answer</h2>
                <div className='tf-answer-container' style={{'margin-top' : '-210px'}}>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>D. Allow yourself to feel the emotions associated with that setback</div>
                        <button className='tf-button' style={{'backgroundColor': t}}>yes</button>
                        <div className='tf-answer'>Always accept the way that you feel and remember to challenge any unhelpful thoughts.</div>
                    </div>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>E. When you are ready, try to set a small goal to help you bounce back</div>
                        <button className='tf-button' style={{'backgroundColor': t}}>yes</button>
                        <div className='tf-answer'>Achieving a small goal is progress, and helps to build confidence that you can continue on your journey. </div>
                    </div>
                    <div className='tf-answer-item'>
                        <div className='tf-answer-ques'>F. Seek support from somebody you trust</div>
                        <button className='tf-button' style={{'backgroundColor': t}}>yes</button>
                        <div className='tf-answer'>Talking to somebody about what you are feeling/thinking can be helpful, as they may be able to provide reassurance and support.</div>
                    </div>
                </div>
                <button className='cp-button' onClick={next}>Next</button>
            </div>}
        </div>
      </div>
    );
  }
  
