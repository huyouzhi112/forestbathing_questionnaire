import React, {createRef, useEffect, useState} from 'react';
// Cannot remove this import
import { Line } from 'react-chartjs-2';
import { Chart } from 'chart.js';
import GraphCard from './GraphCard';
import { DropDownList } from "@progress/kendo-react-dropdowns";
import "./SpeedAnalysis.css";

const speedData = {
  labels: [5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,100,105,110,115,120,125,130,135,140,145,150,155,160,165,170,175,180,185,190,195],
  datasets: [{
    label: 'Speed',
    data: [50, 100, 50, 100],
    backgroundColor: "#3eb4ba",
  }]
}

const setSpeedLineChart = (chartElement, speedData) => {
  const speedLineChart = new Chart(chartElement, {
    type:'line',
    data:speedData,
    options:{
        maintainAspectRatio: false,
        responsive: false,
        plugins: {
            legend: {
                display: false,
            },
            title:{
                display:false,
                text:'Toronto Harbourfront', // name of video
            },
        },
        scales: {
            x: {
                // title: {
                //     display: true,
                //     text: 'seconds'
                // },
                // suggestedMin: 0,
                ticks: {
                // beginAtZero: true,
                    callback: function(value, index, seconds) {
                        return 5*value + 's';
                    }
                }
            },
            y: {
                suggestedMin: 0,
                ticks: {
                    beginAtZero: true,
                    callback: function(value, index, values) {
                        return value + 'km/h';
                    }
                }
            }
        }
    }
  });

  return speedLineChart;
}


const SpeedAnalysisCard = ({ data }) => {

  const ref = createRef();
  
  // Set the options for the dropdown
  const speedOptions = Object.keys(data);
  const defaultOption = speedOptions[0]
  const [selectedOptions, setSelectedOptions] = useState(defaultOption);
  
  
  useEffect(() => {
    const chart = setSpeedLineChart(ref.current.getContext('2d'), {
      labels: data[selectedOptions] === undefined ? [] : Array.from(Array(data[selectedOptions].length)).map((_, i) => 5 + i * 5),
      datasets: [{
        label: 'Speed',
        data: data[selectedOptions] === undefined ? [] : data[selectedOptions],
        backgroundColor: "#3eb4ba"
      }]
    });

    // component unmounts
    return () => {
      chart.destroy();
    }

  }, [selectedOptions]);

  const handleChangeOption = (e) => {
    setSelectedOptions(e.value);
  }

  return (
    <GraphCard title="Speed Analysis">
      <div className='selected-options'>
        <DropDownList 
          data={speedOptions}
          defaultValue={speedOptions[0]}
          onChange={(e) => handleChangeOption(e)}
        />
      </div> 
      <canvas ref={ref} width="325" height="325"></canvas>
    </GraphCard>
  )
};

export default SpeedAnalysisCard;


