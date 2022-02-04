import React, { createRef, useEffect, useState } from "react";
import GraphCard from "./GraphCard";
import { Bar } from 'react-chartjs-2'
import { Chart } from 'chart.js';
import { SelectTimeCard } from "./GraphCard";
import { getWeeklyRange, monthNames, getMonthlyData } from "./graphTimeHelper";


const getWeeklyDataGraphConfigWithFamily = (dailyDataArray, currWeekIndex, dailyWithFamilyDataArray) => {
  return {
    labels:['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
    datasets: [{
      label:'solo',
      data: dailyDataArray[currWeekIndex],
      backgroundColor:"#60b4b8"
    },
    {
      label:'with family',
      data: dailyWithFamilyDataArray.length > currWeekIndex ? dailyWithFamilyDataArray[currWeekIndex] : [],
      backgroundColor:"#6bd4db"
    }]
  };
};

const getMonthlyDataGraphConfigWithFamily = (weeklyDataArray, currMonthIndex, displayFormatSundays, weeklyWithFamilyDataArray) => {
  return {
    labels: displayFormatSundays[currMonthIndex],
    datasets:[{
      label: 'solo',
      data: weeklyDataArray[currMonthIndex],
      backgroundColor:"#60b4b8"
    }, {
      label: 'with family',
      data: weeklyWithFamilyDataArray.length > currMonthIndex ? weeklyWithFamilyDataArray[currMonthIndex] : [],
      backgroundColor:"#6bd4db"
    }]
  }
}

const getYearDataGraphConfigWithFamily = (monthlyDataArray, currYearIndex, monthlyWithFamilyDataArray) => {
  return {
    labels:['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
    datasets:[{
      label: 'solo',
      data: monthlyDataArray[currYearIndex],
      backgroundColor: "#60b4b8"
    }, {
      label: 'with family',
      
      data: monthlyWithFamilyDataArray,
      backgroundColor: '#6bd4db'
    }]
  };
};


const setBarChart = (chartElement, chartData) => {
  const barChart = new Chart(chartElement, {
    type:'bar',
    data: chartData,
    options:{
      maintainAspectRatio: false,
      responsive: false,
      plugins: {
        legend: {
          display: true,
          position: 'bottom'
        }
      },
      scales: {
        x: {
          stacked: true,
        },
        y: {
          stacked: true,
          ticks: {
            callback: function(value, index, values) {
              return value + 'min';
            }
          }
        }
      }
    }
  });

  return barChart
}


const DataCardWithFamily = ({ title, data, dailyWithFamilyData, weeklyWithFamilyDataArray, monthlyWithFamilyDataArray }) => {
  const [choice, setChoice] = useState("week"); // Can be week, month, or year.
  const weeklyDataArray = [[1, 3, 5, 2, 1, 2, 2], [0, 1, 2, 3, 1, 3, 0]];
  const sundays = [new Date("2022-01-22"), new Date("2022-01-29")]
  
  // const weeklyDataArray = data.newWeekDataMinutes;
  // const sundays = data.sundays;

  const {monthlyDataArray, displayFormatSundays} = getMonthlyData(sundays || [], weeklyDataArray);
  const maxWeek = weeklyDataArray.length - 1;
  console.log('month', monthlyDataArray)
  const maxMonth = monthlyDataArray.length - 1;
  const maxYear = data.newYearDataMinutes.length - 1; // (new Date()).getFullYear();
  const [currentWeek, setCurrentWeek] = useState(maxWeek);
  const [currentMonth, setCurrentMonth] = useState(maxMonth);
  const [currentYear, setCurrentYear] = useState(maxYear);



  const handlePrevData = () => {
    if (choice === "week") {
      if (currentWeek > 0) {
        setCurrentWeek(currentWeek - 1);
      }
    } else if (choice === "month") {
      if (currentMonth > 0) {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      if (currentYear > 0) {
        setCurrentYear(currentYear - 1);
      }
    }
  }

  const handleNextData = () => {
    if (choice === "week") {
      if (currentWeek < maxWeek) {
        setCurrentWeek(currentWeek + 1);
      }
    } else if (choice === "month") {
      if (currentMonth < maxMonth) {
        setCurrentMonth(currentMonth + 1);
      }
    } else {
      if (currentYear < maxYear) {
        setCurrentYear(currentYear + 1);
      }
    }
  }

  const getTimeRangeName = () => {
    if (choice === "week") {
      return getWeeklyRange(sundays || [], currentWeek);
    } else if (choice === "month") {
      return monthNames[currentMonth];
    } else {
      console.log(typeof (new Date()).getFullYear())
      return (new Date()).getFullYear() - currentYear;
    }
  }

  const ref = createRef();

  useEffect(() => {
    let chart;
    if (choice === "week") {
      chart = setBarChart(ref.current.getContext('2d'), getWeeklyDataGraphConfigWithFamily(weeklyDataArray, currentWeek, dailyWithFamilyData));
    } else if (choice === "month") {
      chart = setBarChart(ref.current.getContext('2d'), getMonthlyDataGraphConfigWithFamily(monthlyDataArray, currentMonth, displayFormatSundays, weeklyWithFamilyDataArray));
    } else {
      chart = setBarChart(ref.current.getContext('2d'), getYearDataGraphConfigWithFamily(data.newYearDataMinutes, currentYear, monthlyWithFamilyDataArray));
    }
    return () => {
      chart.destroy();
    }
  }, [choice, currentWeek, currentMonth]);

  return (
    <GraphCard title={title} >
      <canvas ref={ref} width="325" height="325"></canvas>
      <SelectTimeCard handlePrev={handlePrevData} handleNext={handleNextData} timeRange={getTimeRangeName()} />
      <div className="date-button-wrapper">
        <button className={`date-button ${choice === "week" ? "active" : ""}`} onClick={() => setChoice("week")}>week</button>
        <button className={`date-button ${choice === "month" ? "active" : ""}`} onClick={() => setChoice("month")}>month</button>
        <button className={`date-button ${choice === "year" ? "active" : ""}`} onClick={() => setChoice("year")}>year</button>
      </div>
    </GraphCard>
  )
};

export default DataCardWithFamily;