import React, { useState } from 'react'; 
import GraphCard, { SelectTimeCard } from './GraphCard';
import { getWeeklyRange } from './graphTimeHelper';
import './Leaderboard.css'; 


const Leaderboard = ({ data, residentsData, userId }) => {

  const maxWeek =  data.newWeekDataMinutes.length - 1;
  const [currentWeek, setCurrentWeek] = useState(maxWeek);

  const getLeaderboardData = () => {
    const topPlayerData = [{
      name: 'You',
      id: userId,
      numMinutes: data.newWeekDataMinutes[currentWeek].reduce((a, b) => a + b, 0)
    }];
    residentsData.forEach(d => {
      topPlayerData.push({
        name: d.name,
        id: d.id,
        numMinutes: d.data.newWeekDataMinutes.length > currentWeek ? 
          d.data.newWeekDataMinutes[currentWeek].reduce((a, b) => a + b, 0)
          : 0
      });
    });
    topPlayerData.sort((p1, p2) => p2.numMinutes - p1.numMinutes); 
    return topPlayerData;
  }

  const handlePrevWeek = () => {
    if (currentWeek > 0) {
      setCurrentWeek(currentWeek - 1);
    }
  }

  const handleNextWeek = () => {
    if (currentWeek < maxWeek) {
      setCurrentWeek(currentWeek + 1);
    }
  }

  getLeaderboardData()

  return (
    <GraphCard title="Resident Activity">
      <SelectTimeCard handlePrev={handlePrevWeek} handleNext={handleNextWeek} timeRange={getWeeklyRange(data.sundays || [], currentWeek)} />
      <div className='leaderboard-list-wrapper'>
        {getLeaderboardData().slice(0, 6).map((p, i) => (
          <p className={`leaderboard-list-item ${p.id === userId ? 'user' : ''}`} key={p.id}>
            <span className='index'>{i + 1}.</span> 
            <span className='name'>{p.name}:</span> 
            <span className='minutes'>{p.numMinutes.toFixed(1)} min.</span></p>
        ))}
      </div>
    </GraphCard>
  );
}

export default Leaderboard;
