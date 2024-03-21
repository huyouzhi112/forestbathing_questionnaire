import React from "react";
import {
  Bar,
  Line
} from "react-chartjs-2";
import { Chart as ChartJS } from "chart.js/auto";
import { defaults } from "chart.js";

export const BarChart = ({
  chartData,
  chartOptions = {}
}) => {
  defaults.font.family = "'Barlow', 'Source Sans Pro', 'Roboto', 'Noto Sans', 'Lato', 'Helvetica Neue', Arial, sans-serif";
  defaults.font.size = 15;
  defaults.font.weight = 500;
  defaults.color = "#A3A3A3";

  return (
    <Bar
      data={chartData}
      options={chartOptions}
    />
  );
};

export const LineChart = ({
  chartData,
  chartOptions = {}
}) => {
  defaults.font.family = "'Barlow', 'Source Sans Pro', 'Roboto', 'Noto Sans', 'Lato', 'Helvetica Neue', Arial, sans-serif";
  defaults.font.size = 15;
  defaults.font.weight = 500;
  defaults.color = "#A3A3A3";

  return (
    <Line
      data={chartData}
      options={chartOptions}
    />
  );
};