import React, {useEffect, useState, useContext} from 'react';
import { useHistory, useParams } from 'react-router-dom';

import { Context } from '../../../contexts/NonVRForestBathing/ConfigContext.js';
import './index.css';

export default function Save() {
    // Save progress
    // Init button color
    const avaliable = '#09345B';
    const untouchable = '#7D8285'
    const [color, setColor] = useState(avaliable);
    const {cp} = useParams();
    
    useEffect(() =>{
        let CPID = `NA_c${cp}`;
        let checkPoinTime = new Date().toLocaleString();
        saveGameData(checkPoinTime, CPID);
        if (cp ==='1'){
          saveQuizData1();
        };
        if (cp ==='2'){
          saveQuizData2();
        };
        if (cp ==='3'){
          saveQuizData3();
        };
        if (cp ==='5'){
          saveQuizData5();
        };
        if (cp ==='7'){
          saveQuizData7();
        };
        if (cp === '8'){
          setColor(untouchable);
        } else {
          setColor(avaliable);
        };
      // eslint-disable-next-line react-hooks/exhaustive-deps
      },[]);
    
    // Set button actions
    const history = useHistory();

    // Post game data
    const {state:{partNum, seNum, gameTime, cp1quiz1, cp1quiz2, cp2quiz1, cp3quiz1, cp3quiz2, cp5quiz1, cp5quiz2, cp7quiz1}} = useContext(Context);
    const saveGameData = async (checkPoinTime, CPID) => {
      await fetch(`${global.config.BACKEND_URL}forest-bathing/game-data`, {
        method: 'POST',
        body: JSON.stringify([{
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: gameTime[0],
          checkPointTime: checkPoinTime,
          checkPointId: CPID,
          numPedals: 0
        }]),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .then((response) => response.json())
      .catch((err) => console.log(err.message));
    };

    // Post quiz data
    const saveQuizData1 = async () => {
      await fetch(`${global.config.BACKEND_URL}forest-bathing/quiz-data`, {
        method: 'POST',
        body: JSON.stringify([{
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp1quiz1[0][0],
          endTime: cp1quiz1[0][1],
          checkPointId: 'NA_c1',
          questionId: '1',
          response: cp1quiz1[0][2]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp1quiz2[0][0],
          endTime: cp1quiz2[0][1],
          checkPointId: 'NA_c1',
          questionId: '2',
          response: cp1quiz2[0][2]
        }]),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .then((response) => response.json())
      .catch((err) => console.log(err.message));
    };
    const saveQuizData2 = async () => {
      await fetch(`${global.config.BACKEND_URL}forest-bathing/quiz-data`, {
        method: 'POST',
        body: JSON.stringify([{
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp2quiz1[0][0],
          endTime: cp2quiz1[0][1],
          checkPointId: 'NA_c2',
          questionId: '1',
          response: cp2quiz1[0][2]
        }]),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .then((response) => response.json())
      .catch((err) => console.log(err.message));
    };
    const saveQuizData3 = async () => {
      await fetch(`${global.config.BACKEND_URL}forest-bathing/quiz-data`, {
        method: 'POST',
        body: JSON.stringify([{
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp3quiz1[0][0],
          endTime: cp3quiz1[0][1],
          checkPointId: 'NA_c3',
          questionId: '1',
          response: cp2quiz1[0][2]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp3quiz2[0][0],
          endTime: cp3quiz2[0][1],
          checkPointId: 'NA_c3',
          questionId: '2',
          response: cp3quiz2[0][2]
        }]),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .then((response) => response.json())
      .catch((err) => console.log(err.message));
    };
    const saveQuizData5 = async () => {
      await fetch(`${global.config.BACKEND_URL}forest-bathing/quiz-data`, {
        method: 'POST',
        body: JSON.stringify([{
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp5quiz1[0].starTime,
          endTime: cp5quiz1[0].endTime,
          checkPointId: 'NA_c5',
          questionId: '1a',
          response: cp5quiz1[0]['a'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp5quiz1[0].starTime,
          endTime: cp5quiz1[0].endTime,
          checkPointId: 'NA_c5',
          questionId: '1b',
          response: cp5quiz1[0]['b'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp5quiz1[0].starTime,
          endTime: cp5quiz1[0].endTime,
          checkPointId: 'NA_c5',
          questionId: '1c',
          response: cp5quiz1[0]['c'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp5quiz1[0].starTime,
          endTime: cp5quiz1[0].endTime,
          checkPointId: 'NA_c5',
          questionId: '1d',
          response: cp5quiz1[0]['d'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp5quiz1[0].starTime,
          endTime: cp5quiz1[0].endTime,
          checkPointId: 'NA_c5',
          questionId: '1e',
          response: cp5quiz1[0]['e'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp5quiz2[0].starTime,
          endTime: cp5quiz2[0].endTime,
          checkPointId: 'NA_c5',
          questionId: '2a',
          response: cp5quiz2[0]['a'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp5quiz2[0].starTime,
          endTime: cp5quiz2[0].endTime,
          checkPointId: 'NA_c5',
          questionId: '2b',
          response: cp5quiz2[0]['b'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp5quiz2[0].starTime,
          endTime: cp5quiz2[0].endTime,
          checkPointId: 'NA_c5',
          questionId: '2c',
          response: cp5quiz2[0]['c'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp5quiz2[0].starTime,
          endTime: cp5quiz2[0].endTime,
          checkPointId: 'NA_c5',
          questionId: '2d',
          response: cp5quiz2[0]['d'][0]
        }]),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .then((response) => response.json())
      .catch((err) => console.log(err.message));
    };
    const saveQuizData7 = async () => {
      await fetch(`${global.config.BACKEND_URL}forest-bathing/quiz-data`, {
        method: 'POST',
        body: JSON.stringify([{
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp7quiz1[0].starTime,
          endTime: cp7quiz1[0].endTime,
          checkPointId: 'NA_c7',
          questionId: '1a',
          response: cp7quiz1[0]['a'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp7quiz1[0].starTime,
          endTime: cp7quiz1[0].endTime,
          checkPointId: 'NA_c7',
          questionId: '1b',
          response: cp7quiz1[0]['b'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp7quiz1[0].starTime,
          endTime: cp7quiz1[0].endTime,
          checkPointId: 'NA_c7',
          questionId: '1c',
          response: cp7quiz1[0]['c'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp7quiz1[0].starTime,
          endTime: cp7quiz1[0].endTime,
          checkPointId: 'NA_c7',
          questionId: '1d',
          response: cp7quiz1[0]['d'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp7quiz1[0].starTime,
          endTime: cp7quiz1[0].endTime,
          checkPointId: 'NA_c7',
          questionId: '1e',
          response: cp7quiz1[0]['e'][0]
        },
        {
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: cp7quiz1[0].starTime,
          endTime: cp7quiz1[0].endTime,
          checkPointId: 'NA_c7',
          questionId: '1f',
          response: cp7quiz1[0]['f'][0]
        }]),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .then((response) => response.json())
      .catch((err) => console.log(err.message));
    };
    
    function Continue(){
        if (cp === '8') {
          ;
        } else {
          let next = parseInt(cp) + 1;
          let url = `/NonVRForestbathing/CheckPoint${next}`
          history.push(url);
        };
    };

    function End(){
      history.push('/NonVRForestbathing/Welcome');
      window.location.reload(true);
    };

  return (
    <div className='save-page'>
      <div className='save-container'>
        <h2 className='save-title'>Your progress is saved!</h2>
        <div className='save-buttons'>
          <button className="save-button" onClick={Continue} style={{'backgroundColor': color}}>Continue</button>
          <button className="save-button" onClick={End}>End</button>
        </div>
      </div>
    </div>
  );
}