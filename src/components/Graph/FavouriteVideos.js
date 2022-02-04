import React, {createRef, useEffect} from 'react';
// Cannot remove this import
import { Bar } from 'react-chartjs-2'
import { Chart } from 'chart.js';
import GraphCard from './GraphCard';

let colors = [
  'rgb(107,212,219)',
  'rgb(246,127,119)',
  'rgb(255,211,145)',
  'rgb(96,153,45)',
  'rgb(217,187,249)',
  'rgb(7,59,76)',
  'rgb(156,13,56)',
  'rgb(214,219,178)',
  'rgb(149,147,217)',
  'rgb(98,88,52)',
  'rgb(204,89,210)',
  'rgb(172,172,172)',
  'rgb(77,104,90)',
  'rgb(3,26,107)',
  'rgb(0,175,84)',
  'rgb(252,236,82)',
  'rgb(165,190,0)',
  'rgb(175,210,233)',
  'rgb(249,194,46)',
  'rgb(12,10,62)'
];

const setFavMapsBarChart = (chartElement, data) => {
  let favMapsBarChart = new Chart (chartElement, {
    type:'bar',
    data: {
      labels: data.labels,
      datasets: [{
        data: data.data,
        backgroundColor: colors
      }]
    },
    options:{
      maintainAspectRatio: false,
      responsive: true,
      indexAxis: 'y',
      plugins: {
        legend: {
          display: false,
          position: 'bottom',
        }
      }
    }
  });
  return favMapsBarChart;
}


const FavouriteVideosCard = ({ data, totalMapsDiscovered }) => {
  const ref = createRef();

  let labels = Object.keys(data);
  // grouping smalls slices method obtained from https://stackoverflow.com/questions/61212912/how-to-group-smaller-pie-chart-slices-together-to-improve-readability-in-chartjs
  const values = Object.values(data).map(v => Number(v));
  const valueSum = values.reduce((a, b) => a + b, 0);
  const thresholdPercent = 0; // point at which entries should be grouped under "Other"
  const slices = values.map((v, i) => ({ label: labels[i], value: v }))
  .reduce((accumulator, currObj) => {
      const percent = 100 * currObj.value / valueSum;
      if (percent < thresholdPercent) {
      const others = accumulator.find(o => o.label == 'Others');
      if (!others) {
          return accumulator.concat({ label: 'Others', value: currObj.value });
      }
      others.value += currObj.value;
      } else {
      accumulator.push(currObj);
      }
      return accumulator;
  }, []);

  let myLabels = slices.map(o => o.label);
  let myData = slices.map(o => o.value);

  const arrayOfObj = myLabels.map(function(d, i) {
    return {
      label: d,
      data: myData[i] || 0
    };
  });
  const sortedArrayOfObj = arrayOfObj.sort(function(a, b) {
    return b.data - a.data;
  });
  
  const newArrayLabel = [];
  const newArrayData = [];
  sortedArrayOfObj.forEach(function(d){
    newArrayLabel.push(d.label);
    newArrayData.push(d.data);
  });

  useEffect(() => {
    // TODO: delete the temp test data
    const chart = setFavMapsBarChart(ref.current.getContext('2d'), {
      labels: ['test', ...newArrayLabel],
      data: [20, ...newArrayData]
    });
    // component unmounts
    return () => {
      chart.destroy();
    }
  }, []);

  const entriesToShow = 8 // an approximation, reality is a bit more
  // 325/x = entriesToShow/total
  const adjustedHeight = (325 * (totalMapsDiscovered + 1) / entriesToShow).toFixed(0)

  return (
    <GraphCard title="Favourite Videos">
      <div style={{height: `${adjustedHeight}px`}}>
        <canvas ref={ref} width="325"></canvas>
      </div>
    </GraphCard>
  )
};

export default FavouriteVideosCard;