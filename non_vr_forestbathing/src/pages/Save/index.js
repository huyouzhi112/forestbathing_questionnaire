import React, {useEffect, useState, useContext} from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {Context} from '../../context';
import './index.css';

export default function Save() {
    // Save progress
    // Init button color
    const avaliable = '#09345B';
    const untouchable = '#7D8285'
    const [color, setColor] = useState(avaliable);
    const {cp} = useParams();
    
    useEffect(() =>{
        let CPID = `c${cp}`;
        let checkPoinTime = new Date().toLocaleString();
        saveGameData(checkPoinTime, CPID);
        if (cp === '8'){
          setColor(untouchable);
        } else {
          setColor(avaliable);
        };
      // eslint-disable-next-line react-hooks/exhaustive-deps
      },[]);
    
    // Set button actions
    const navigate = useNavigate();

    // Post game data
    const {state:{partNum, seNum, gameTime}} = useContext(Context);
    const saveGameData = async (checkPoinTime, CPID) => {
      await fetch('/api/forest-bathing/game-data', {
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

    function Continue(){
        if (cp === '8') {
          ;
        } else {
          let next = parseInt(cp) + 1;
          let url = `/NonVRForestbathing/CheckPoint${next}`
          navigate(url);
        };
    };

    function End(){
      navigate('/NonVRForestbathing/Welcome');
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