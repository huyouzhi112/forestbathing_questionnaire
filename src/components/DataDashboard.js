import React, { useState, useEffect } from 'react';
import { getResidentData, getResidentDataWithTimeFilter } from '../api-calls/data-dashboard-api-calls';
import './DataDashboard.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRoad,
  faBicycle,
  faClock,
  faMapMarkedAlt
} from '@fortawesome/free-solid-svg-icons';
import Navbar from './Navbar';
import { DropDownList } from "@progress/kendo-react-dropdowns";
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";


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
  const timeFilterOptions = ['Between', 'Start From', 'After'];
  const defaultTimeFilterOption = timeFilterOptions[0];
  const [selectedTimeFilterOption, setSelectedTimeFilterOption] = useState(defaultTimeFilterOption);
  const [selectedStartTime, setSelectedStartTime] = useState(null);
  const [selectedEndTime, setSelectedEndTime] = useState(null);

  // no timezone offset
  const convertTime = (timeString) => {
    const newDate = new Date(timeString);
    const timezoneOffset = newDate.getTimezoneOffset() * 60000;
    return new Date(newDate.getTime() + timezoneOffset);
  }

  useEffect(() => {
    getResidentData(userId)
    .then(data => {
      console.log('resident data', data);
      setResidentData(data);
    })
  }, [])

  const handleChangeTimeFilterOption = (e) => {
    setSelectedStartTime(null);
    setSelectedEndTime(null);
    setSelectedTimeFilterOption(e.value)
  }

  const handleFilterTime = () => {
    const startTime = selectedStartTime !== null ? selectedStartTime.toISOString().split('T')[0] : '';
    const endTime = selectedEndTime !== null ? selectedEndTime.toISOString().split('T')[0] : '';
    getResidentDataWithTimeFilter(startTime, endTime, userId)
    .then(data => {
      console.log('Time filtered data', data);
      setResidentData({...residentData, ...data});
    })
  }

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
          {/* Time filter */}
          <div className='time-filter-wrapper'>
            {/* Selecting the options */}
            <form>
              <DropDownList
                data={timeFilterOptions}
                onChange={(e) => handleChangeTimeFilterOption(e)}
                defaultValue={defaultTimeFilterOption}
              />
            </form>

            {/* Selecting the start time */}
            {
              (selectedTimeFilterOption === 'Start From' || selectedTimeFilterOption === 'Between') &&
              <DatePicker
                selected={selectedStartTime}
                onChange={(date) => setSelectedStartTime(date)}
                minDate={residentData && residentData.dateDuration && residentData.dateDuration.startDate ? convertTime(residentData.dateDuration.startDate.split('T')[0]) : null}
                maxDate={residentData && residentData.dateDuration && residentData.dateDuration.endDate ? convertTime(residentData.dateDuration.endDate.split('T')[0]) : null}
                placeholderText="Select start time"
              />
            }
            {/* Add and if between */}
            {
              (selectedTimeFilterOption === 'Between') && 
              <span>
                and
              </span>
            }
            {/* Selecting the end time */}
            {
              (selectedTimeFilterOption === 'After' || selectedTimeFilterOption === 'Between') &&
              <DatePicker 
                selected={selectedEndTime}
                onChange={(date) => setSelectedEndTime(date)}
                minDate={residentData && residentData.dateDuration && residentData.dateDuration.startDate ? convertTime(residentData.dateDuration.startDate.split('T')[0]) : null}
                maxDate={residentData && residentData.dateDuration && residentData.dateDuration.endDate ? convertTime(residentData.dateDuration.endDate.split('T')[0]) : null}
                placeholderText="Select end time"
              />
            }
            {/* Filter Button */}
            <button onClick={handleFilterTime}>
              Filter
            </button>
          </div>
        </div>
      </div>
    </div>
    </React.Fragment> 
  )
};

export default DataDashboard;