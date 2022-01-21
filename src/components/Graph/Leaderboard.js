import React, { useState, useEffect } from 'react'; 
import GraphCard from './GraphCard';
import { getWeekName, MAX_NUM_WEEKS } from './graphTimeHelper';


const Leaderboard = ({ data, residentsData, userId }) => {

  const [currentWeek, setCurrentWeek] = useState(data.currentWeek);
  const maxWeek = data.currentWeek;

  const getLeaderboardData = () => {
    const topPlayerData = [{
      name: 'You',
      id: userId,
      numMinutes: data.dailyMinutesByWeek[currentWeek].reduce((a, b) => a + b, 0)
    }];
    residentsData.forEach(d => {
      topPlayerData.push({
        name: d.name,
        id: d.id,
        numMinutes: d.data.dailyMinutesByWeek[currentWeek].reduce((a, b) => a + b, 0)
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
      <p>{getWeekName(currentWeek, data.weekStartDates)}</p>
      <button onClick={handlePrevWeek}>
        Prev
      </button>
      <button onClick={handleNextWeek}>
        Next
      </button>
      <ul>
        {getLeaderboardData().map((p, i) => (
          <li key={p.id}>{i + 1}. {p.name}: {p.numMinutes.toFixed(1)} min.</li>
        ))}
      </ul>
    </GraphCard>
  );
}

export default Leaderboard;
