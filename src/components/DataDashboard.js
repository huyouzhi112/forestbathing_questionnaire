import React, { useState, useEffect } from 'react';
import { getResidentData } from '../api-calls/data-dashboard-api-calls';
import './DataDashboard.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRoad,
  faBicycle,
  faClock,
  faMapMarkedAlt
} from '@fortawesome/free-solid-svg-icons';
import Navbar from './Navbar'


const SummaryCard = ({ icon, data, additionalDescription }) => {
  return (
    <div className='summary-card'>
      <FontAwesomeIcon className='icon' icon={icon} />
      <p className='data'>
        {data}
      </p>
      <p className='description'>
        {additionalDescription}
      </p>
    </div>
  )
};


const DataDashboard = ({ isLoggedIn }) => {

  const [residentData, setResidentData] = useState(null);
  const userId = localStorage.getItem('_id');

  useEffect(() => {
    getResidentData(userId)
    .then(data => {
      console.log('resident data', data);
      setResidentData(data);
    })
  }, [])

  return (
    <React.Fragment>
    <Navbar isLoggedIn={isLoggedIn} />
    <div className='container'>
      <div className='summary-cards'>
        <img src="/asset/dataDashboardBackground.png" className='bg' />
        {/* <p>
          User id: {localStorage.getItem('_id')}
        </p> */}
        <div className='data-wrapper'>
            <SummaryCard
              icon={faRoad} 
              data={residentData ? `${residentData.distanceCovered.toFixed(2)} km` : ''} 
              additionalDescription='total distance travelled'
            />
            <SummaryCard
              icon={faBicycle}
              data={residentData ? residentData.timesPlayed : ''}
              additionalDescription='total times played'
            />
            <SummaryCard
              icon={faClock}
              data={residentData ? residentData.totalTime.toFixed(0) : ''}
              additionalDescription='total hours played'
            />
            <SummaryCard 
              icon={faMapMarkedAlt}
              data={residentData ? residentData.totalMapsDiscovered : ''}
              additionalDescription='maps discovered'
            />
          </div>
      </div>
    </div>
    </React.Fragment> 
  )
};

export default DataDashboard;