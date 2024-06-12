import React, {useContext} from 'react';
import {useHistory} from 'react-router-dom';

import './index.css';
import { Context } from '../../../contexts/NonVRForestBathing/ConfigContext.js';

export default function Welcome() {
  // Set login information
  const {state:{partNum, seNum}, setValue} = useContext(Context);
  // To the next page
  const history = useHistory();
  
  function handleLogin() {
    if (partNum && seNum) {
      history.push('/NonVRForestbathing');
    };
  };

  return (
    <div className='welcome'>
        <div className = 'welcome-page'>
            <div className = 'login-container'>
            <h1 className='welcome-title'>Welcome</h1>
            <form style={{ textAlign: 'center', transform: 'translateY(-15%)' }}>
                <label className='login-lable'>Participant Number</label>
                <p></p>
                <input value={partNum} onChange={e => setValue("partNum", e.target.value)} className='login-input' />
                <p></p>
                <label className='login-lable'>Session Number</label>
                <p></p>
                <input value={seNum} onChange={e => setValue("seNum", e.target.value)} className='login-input' />
                <p></p>
                <button className='welcome-button' onClick={handleLogin}>Start</button>
          </form>
        </div>
      </div>
    </div>
  );
}
