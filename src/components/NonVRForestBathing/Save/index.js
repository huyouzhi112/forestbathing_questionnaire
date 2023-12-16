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
          saveQuizData1(cp, '1', cp1quiz1);
          saveQuizData1(cp, '2', cp1quiz2);
        };
        if (cp ==='2'){
          saveQuizData1(cp, '1', cp2quiz1);
        };
        if (cp ==='3'){
          saveQuizData1(cp, '1', cp3quiz1);
          saveQuizData1(cp, '2', cp3quiz2);
        };
        if (cp ==='5'){
          saveQuizData2(cp, '1', 'a', cp5quiz1);
          saveQuizData2(cp, '1', 'b', cp5quiz1);
          saveQuizData2(cp, '1', 'c', cp5quiz1);
          saveQuizData2(cp, '1', 'd', cp5quiz1);
          saveQuizData2(cp, '1', 'e', cp5quiz1);
          saveQuizData2(cp, '2', 'a', cp5quiz2);
          saveQuizData2(cp, '2', 'b', cp5quiz2);
          saveQuizData2(cp, '2', 'c', cp5quiz2);
          saveQuizData2(cp, '2', 'd', cp5quiz2);
        };
        if (cp ==='7'){
          saveQuizData2(cp, '1', 'a', cp7quiz1);
          saveQuizData2(cp, '1', 'b', cp7quiz1);
          saveQuizData2(cp, '1', 'c', cp7quiz1);
          saveQuizData2(cp, '1', 'd', cp7quiz1);
          saveQuizData2(cp, '1', 'e', cp7quiz1);
          saveQuizData2(cp, '1', 'f', cp7quiz1);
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
        body: JSON.stringify({
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: gameTime[0],
          endTime: checkPoinTime,
          checkPointID: CPID,
          pathID: 'NA',
          conditionID: 'nonVR'
        }),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .then((response) => response.json())
      .catch((err) => console.log(err.message));
    };

    // Post quiz data
    const saveQuizData2 = async (cp, qID1, qID2, quizData) => {
      await fetch(`${global.config.BACKEND_URL}forest-bathing/game-data/quiz-data`, {
        method: 'POST',
        body: JSON.stringify({
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: quizData[0].startTime,
          endTime: quizData[0].endTime,
          checkPointID: `NA_c${cp}`,
          conditionID: 'nonVR',
          questionID: `${qID1}${qID2}`,
          response: quizData[0][qID2][0],
          accuracy: quizData[0][qID2][1]
        }),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .then((response) => response.json())
      .catch((err) => console.log(err.message));
    };
    const saveQuizData1 = async (cp, qID, quizData) => {
      await fetch(`${global.config.BACKEND_URL}forest-bathing/game-data/quiz-data`, {
        method: 'POST',
        body: JSON.stringify({
          participantNumber: partNum[0],
          sessionNumber: seNum[0],
          startTime: quizData[0][0],
          endTime: quizData[0][1],
          checkPointID: `NA_c${cp}`,
          conditionID: 'nonVR',
          questionID: qID,
          response: quizData[0][2],
          accuracy: quizData[0][3]
        }),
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