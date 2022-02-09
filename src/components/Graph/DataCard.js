import React, { createRef, useEffect, useState } from "react";
import GraphCard from "./GraphCard";
import { Bar } from 'react-chartjs-2'
import { Chart } from 'chart.js';
import { SelectTimeCard } from "./GraphCard";
import { getWeeklyRange, monthNames, getMonthlyData } from "./graphTimeHelper";


const getWeeklyDataGraphConfig = (dailyDataArray, currWeekIndex, dataLabel) => {
  return {
    labels:['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
    datasets: [{
      label: dataLabel,
      data: dailyDataArray[currWeekIndex],
      backgroundColor: "#3eb4ba"
    }]
  };
};

const getMonthlyDataGraphConfig = (weeklyDataArray, currMonthIndex, displayFormatSundays, dataLabel) => {
  return {
    labels: displayFormatSundays[currMonthIndex],
    datasets:[{
      label: dataLabel,
      data: weeklyDataArray[currMonthIndex],
      backgroundColor: "#3eb4ba"
    }]
  }
}

const getYearDataGraphConfig = (monthlyDataArray, currYearIndex, dataLabel) => {
  return {
    labels:['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
    datasets:[{
      label: dataLabel,
      data: monthlyDataArray[currYearIndex],
      backgroundColor: "#60b4b8"
    }]
  };
};


const setBarChart = (chartElement, chartData, yUnit) => {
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
          // stacked: true,
        },
        y: {
          // stacked: true,
          ticks: {
            callback: function(value, index, values) {
              return value + yUnit;
            }
          }
        }
      }
    }
  });

  return barChart
}


const DataCard = ({ title, dataInWeek, dataInYear, sundays, dataLabel, yUnit }) => {
  const [choice, setChoice] = useState("week"); // Can be week, month, or year.

  const weeklyDataArray = dataInWeek;
  const {monthlyDataArray, displayFormatSundays} = getMonthlyData(sundays || [], weeklyDataArray);
  const maxWeek = weeklyDataArray.length - 1;

  const maxMonth = monthlyDataArray.length - 1;
  const maxYear = dataInYear.length - 1; // (new Date()).getFullYear();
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
      chart = setBarChart(ref.current.getContext('2d'), getWeeklyDataGraphConfig(weeklyDataArray, currentWeek, dataLabel), yUnit);
    } else if (choice === "month") {
      chart = setBarChart(ref.current.getContext('2d'), getMonthlyDataGraphConfig(monthlyDataArray, currentMonth, displayFormatSundays, dataLabel), yUnit);
    } else {
      chart = setBarChart(ref.current.getContext('2d'), getYearDataGraphConfig(dataInYear, currentYear, dataLabel), yUnit);
    }
    return () => {
      chart.destroy();
    }
  }, [choice, currentWeek, currentMonth]);

  return (
    <GraphCard title={title} >
      <canvas className="graph-canvas" ref={ref} width="325" height="325"></canvas>
      <SelectTimeCard handlePrev={handlePrevData} handleNext={handleNextData} timeRange={getTimeRangeName()} />
      <div className="date-button-wrapper">
        <button className={`date-button ${choice === "week" ? "active" : ""}`} onClick={() => setChoice("week")}>week</button>
        <button className={`date-button ${choice === "month" ? "active" : ""}`} onClick={() => setChoice("month")}>month</button>
        <button className={`date-button ${choice === "year" ? "active" : ""}`} onClick={() => setChoice("year")}>year</button>
      </div>
    </GraphCard>
  )
};

export default DataCard;