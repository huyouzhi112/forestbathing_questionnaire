import React, {useState, useContext} from 'react';
import {useHistory} from 'react-router-dom';

import { Context } from '../../../contexts/NonVRForestBathing/ConfigContext.js';
import './index.css';

export default function NewConfirm() {
  // Set login information
  const {setValue} = useContext(Context);
  const [code, setCode] = useState('');
  // To the next page
  const history = useHistory();

  function handleConfirm() {
    if (code === '1357') {
      setValue("gameTime", new Date().toLocaleString());
      history.push('/NonVRForestbathing/CheckPoint1');
    };
  }

  function handleCancel() {
    history.push('/NonVRForestbathing');
  }

  return (
    <div className='main'>
      <div className='main-menu-page'>
        <div className='main-menu-container'>
          <h1 className='new-title'>Main Menu</h1>
          <div className='new-confirm-container'>
            <div className='new-confirm-title'>Do you want to start a new session?</div>
            <div className='new-confirm-ins'>You will lose your previous progress data. Please let the staff know if you want to start a new session. They will enter the code below to let you restart from the very beginning.</div>
            <div className='input-label'>Code</div>
            <input className='new-input' value={code} onChange={e => setCode(e.target.value)}/>
            <p></p>
            <button className='new-button' onClick={handleConfirm}>Confirm</button>
            <button className='new-button' onClick={handleCancel}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}