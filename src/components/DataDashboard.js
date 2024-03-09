import React, { useState, useEffect } from 'react';
import { getResidentsData, getResidentData, getResidentDataWithTimeFilter } from '../api-calls/data-dashboard-api-calls';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRoad,
  faBicycle,
  faClock,
  faMapMarkedAlt,
} from '@fortawesome/free-solid-svg-icons';
import Navbar from './Navbar';
// import { DropDownList } from "@progress/kendo-react-dropdowns";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement,
} from 'chart.js';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import './DataDashboard.css';
import SpeedAnalysisCard from './Graph/SpeedAnalysis';
import FavouriteVideosCard from './Graph/FavouriteVideos';
import Leaderboard from './Graph/Leaderboard';
import DataCardWithFamily from './Graph/DataCardWithFamily';
import DataCard from './Graph/DataCard';
import { productArray } from './Graph/graphTimeHelper';
import {
  Row
} from "react-bootstrap";
import { downloadCSV } from '../api-calls/api-helper';
 
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement
);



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


const DataDashboard = ({ userInfo, residentList, history }) => {
  
  const { userId, userType } = userInfo;

  // no timezone offset
  const convertTime = (timeString) => {
    const newDate = new Date(timeString);
    const timezoneOffset = newDate.getTimezoneOffset() * 60000;
    return new Date(newDate.getTime() + timezoneOffset);
  }
  const [residentData, setResidentData] = useState(null);
  const [residentsData, setResidentsData] = useState([]);
  // const timeFilterOptions = ['Between', 'Before', 'After'];
  // const defaultTimeFilterOption = timeFilterOptions[0];
  // const [selectedTimeFilterOption, setSelectedTimeFilterOption] = useState(defaultTimeFilterOption);
  const [selectedStartTime, setSelectedStartTime] = useState(null);
  const [selectedEndTime, setSelectedEndTime] = useState(null);


  useEffect(() => {
    if (residentList) {   
      console.log('residentList', residentList);
      getResidentData(userId, userType)
      .then(data => {
        console.log('game data', data);
        if (data === undefined) {
          history.push('/video-conferencing-call/dashboard/profile');
        } else {
          setResidentData(data);
          setSelectedStartTime(convertTime(data.dateDuration.startDate.split('T')[0]));
          setSelectedEndTime(convertTime(data.dateDuration.endDate.split('T')[0]));
          getResidentsData(userId, residentList)
          .then(data => {
            console.log('residents data', data);
            setResidentsData(data);
          });
        }
      })
    }
  }, [residentList])

  // const handleChangeTimeFilterOption = (e) => {
  //   setSelectedStartTime(null);
  //   setSelectedEndTime(null);
  //   setSelectedTimeFilterOption(e.value)
  // }

  const handleFilterTime = () => {
    const startTime = selectedStartTime !== null ? selectedStartTime.toISOString().split('T')[0] : '';
    const endTime = selectedEndTime !== null ? selectedEndTime.toISOString().split('T')[0] : '';
    getResidentDataWithTimeFilter(startTime, endTime, userId, userType)
    .then(data => {
      console.log('Time filtered data', data);
      setResidentData({...residentData, ...data});
    })
  }

  const handleDownloadGameData = async () => {
    const startTime = selectedStartTime !== null ? selectedStartTime.toISOString().split('T')[0] : '';
    const endTime = selectedEndTime !== null ? selectedEndTime.toISOString().split('T')[0] : '';
    const blob = await downloadCSV(startTime, endTime, userType, userId);
    if (blob) {
      const url = URL.createObjectURL(blob);
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = "report.csv";
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  }

  return (
    <div className='dashboard-container'>
      { userInfo && <h3 className='title'>{`${userInfo.userType === "user-data" ? "User ID: " : "Unit ID: "} ${userInfo.userId}`}</h3> }
      <div className='summary-cards'>
        <img src="/asset/dataDashboardBackground2.png" aria-label='background image' className='bg' />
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
            additionalDescription='total minutes played'
          />
          <SummaryCard 
            icon={faMapMarkedAlt}
            data={residentData ? residentData.totalMapsDiscovered : ''}
            additionalDescription='maps discovered'
          />
        </div>
        <div className='time-filter-wrapper'>
            <DatePicker
              selected={selectedStartTime}
              onChange={(date) => setSelectedStartTime(date)}
              minDate={residentData && residentData.dateDuration && residentData.dateDuration.startDate ? convertTime(residentData.dateDuration.startDate.split('T')[0]) : null}
              maxDate={residentData && residentData.dateDuration && residentData.dateDuration.endDate ? convertTime(residentData.dateDuration.endDate.split('T')[0]) : null}
              placeholderText="mm/dd/yyyy"
            />
            <p className='separator'>
              and
            </p>
            <DatePicker 
              selected={selectedEndTime}
              onChange={(date) => setSelectedEndTime(date)}
              minDate={residentData && residentData.dateDuration && residentData.dateDuration.startDate ? convertTime(residentData.dateDuration.startDate.split('T')[0]) : null}
              maxDate={residentData && residentData.dateDuration && residentData.dateDuration.endDate ? convertTime(residentData.dateDuration.endDate.split('T')[0]) : null}
              placeholderText="mm/dd/yyyy"
            />
            <button onClick={handleFilterTime} className='button filter-button'>
              Filter
            </button>
            <div className='download-wrapper-filter'>
              <button onClick={handleDownloadGameData} className='button filter-button'>
                Download
              </button>
            </div>
          </div>
        <div className='opacity-div'>
        </div>
      </div>
      <div className='download-wrapper'>
        <button onClick={handleDownloadGameData} className='button download-button'>
          Download
        </button>
      </div>
      {residentData &&

          <div className='graph-data-wrapper'>
            <Leaderboard data={residentData} residentsData={residentsData} userId={userId} />
            <SpeedAnalysisCard data={residentData.speed} /> 
            <FavouriteVideosCard data={residentData.videos} totalMapsDiscovered={residentData.totalMapsDiscovered} />
            <DataCardWithFamily 
              title="Minutes Played" 
              data={residentData}
              dailyWithFamilyData={[]}
              weeklyWithFamilyDataArray={[]}
              montlyWithFamilyDataArray={[]}
            />
            <DataCard
              title="Distance Pedalled"
              dataInWeek={productArray(residentData.newWeekDataMinutes, residentData.newWeekDataSpeed)}
              dataInYear={productArray(residentData.newYearDataMinutes, residentData.newYearDataSpeed)}
              sundays={residentData.sundays}
              dataLabel="Distance"
              yUnit="km"
            />
            <DataCard
              title="Average Speed"
              dataInWeek={residentData.newWeekDataSpeed}
              dataInYear={residentData.newYearDataSpeed}
              sundays={residentData.sundays}
              dataLabel="Average Speed"
              yUnit="km/h"
            />
          </div>

      }
      
    </div>
  )
};

export default DataDashboard;