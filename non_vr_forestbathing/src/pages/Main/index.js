import React, {useEffect, useState, useContext} from 'react';
import {useNavigate} from 'react-router-dom';

import {Context} from '../../context';
import './index.css';

export default function Main() {
  // GET last check point
  const {state:{partNum}, setValue} = useContext(Context);
  const [data, setData] = useState([]);
  const [CPID, setCPID] = useState("");
  const fetchInfo = () => {
    let url = `/api/forest-bathing/game-progress?participant_number=${partNum}`;
    fetch(url)
      .then((res) => res.json())
      .then((d) => setData(d))
      .catch((err) => console.log(err))
  };

  // Set button color
  const avaliable = '#09345B';
  const untouchable = '#7D8285'
  const styles = {
    newButton:{
      backgroundColor: CPID ? untouchable : avaliable,
    },
    conButton:{
      backgroundColor: CPID === 'c8' ? untouchable : avaliable,
    }
  };
  
  useEffect(() => {
    fetchInfo();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  useEffect(() => {
    setCPID(data.lastCheckPointId)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[data]);

  // To the next page
  const navigate = useNavigate();

  function newSession() {
    if (CPID) {
      navigate('/NonVRForestbathing/NewConfirm');
    } else {
      setValue("gameTime", new Date().toLocaleString());
      navigate('/NonVRForestbathing/CheckPoint1');
    }
  };

  function Continue(){
    if (CPID) {
      if (CPID === 'c8') {
        ;
      } else {
        let cp = CPID.substring(CPID.length() - 1);
        let url = `/NonVRForestbathing/CheckPoint${cp}`;
        navigate(url);
      };
    } else {
      navigate('/NonVRForestbathing/CheckPoint1');
    };
  };

  function Tutorial() {
    console.log(CPID)
    // Wait to be implemented...
  };

  function exit() {
    navigate('/');
    window.location.reload(true);
  };

  return (
    <div className='main'>
      <div className='main-menu-page'>
        <div className='main-menu-container'>
          <h1 className='main-title'>Main Menu</h1>
          <button className='main-button' onClick={newSession} style={styles.newButton}>New Session</button>
          <p className='main-p'></p>
          <button className='main-button' onClick={Continue} style={styles.conButton}>Continue</button>
          <p className='main-p'></p>
          <button className='main-button'onClick={Tutorial}>Tutorial</button>
          <p className='main-p'></p>
          <button className='main-button' onClick={exit}>Exit</button>
        </div>
      </div>
    </div>
  );
}
