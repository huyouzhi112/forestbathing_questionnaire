import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom-v5-compat";
import { TopbarNew, VStack, HStack, LineChart, BarChart } from "../core";
import GraphDataPicker from "../components/GraphDataPicker";
import {
  DownloadIcon,
  BackButtonIcon,
} from "../../public/asset/icons/Icons.jsx";
import Box from "@mui/material/Box";
import { styled, width } from "@mui/system";
import SPEED_ANALYSIS_DATA from "../backend/mockData/sample_user_unit_page_data/speedAnalysisData";

import DAILY_MINUTES_PLAYED from "../backend/mockData/sample_user_unit_page_data/minutes_played_data/dailyMinutesPlayed";
import WEEKLY_MINUTES_PLAYED from "../backend/mockData/sample_user_unit_page_data/minutes_played_data/weeklyMinutesPlayed";
import MONTHLY_MINUTES_PLAYED from "../backend/mockData/sample_user_unit_page_data/minutes_played_data/monthlyMinutesPlayed";

import DAILY_DISTANCE_PEDALLED from "../backend/mockData/sample_user_unit_page_data/distance_pedalled/dailyDistancePedalled";
import WEEKLY_DISTANCE_PEDALLED from "../backend/mockData/sample_user_unit_page_data/distance_pedalled/weeklyDistancePedalled";
import MONTHLY_DISTANCE_PEDALLED from "../backend/mockData/sample_user_unit_page_data/distance_pedalled/monthlyDistancePedalled";

import DAILY_AVERAGE_SPEED from "../backend/mockData/sample_user_unit_page_data/average_speed/dailyAverageSpeed";
import WEEKLY_AVERAGE_SPEED from "../backend/mockData/sample_user_unit_page_data/average_speed/weeklyAverageSpeed";
import MONTHLY_AVERAGE_SPEED from "../backend/mockData/sample_user_unit_page_data/average_speed/monthlyAverageSpeed";

import DAILY_FAV_VIDEOS from "../backend/mockData/videos/favourite_video_graph_data/dailyData";
import { getUnitAvgSpeed } from "../api-calls/data-dashboard-api-calls";
import { getUnit } from "@mui/material/styles/cssUtils.js";

const overallLeftRightMargin = 120;
const barColors = ["#63BEB2", "#95f0e4", "#FFDE88"];
const barThickness = 16;

const getWeekLabel = (startDate) => {
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6); // Assuming a week is 7 days

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const startMonth = monthNames[startDate.getMonth()];
  const startDay = startDate.getDate();
  const endMonth = monthNames[endDate.getMonth()];
  const endDay = endDate.getDate();

  return `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
};

const TopStrip = styled(Box)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",

  margin: `0 ${overallLeftRightMargin}px`,
});

const StyledBackButtonIcon = styled(BackButtonIcon)({
  width: "20px",
  height: "22px",

  transition: "all 0.1s ease-in-out",

  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.9)",
  },
});

const StyledDownloadIcon = styled(DownloadIcon)({
  width: "25px",
  height: "25px",

  transition: "all 0.1s ease-in-out",

  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.8)",
  },
});

const BackButtonUnitIdBox = styled(Box)({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "10px",

  color: "#3B6F70",
  fontSize: "20px",
  fontWeight: 700,
});

const StyledBox = styled(Box)({
  width: "500px",

  boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
  borderRadius: "11px",
  borderTop: "1px solid #0000001A",

  padding: "40px",
  alignContent: "center"
});

const Unit = ({ notificationsCount, setNotificationsCount }) => {
  const { unitId } = useParams();
  const [speedAnalysisData, setSpeedAnalysisData] = useState([]);

  const [dailyMinutesPlayedData, setDailyMinutesPlayedData] = useState([]);
  const [weeklyMinutesPlayedData, setWeeklyMinutesPlayedData] = useState([]);
  const [monthlyMinutesPlayedData, setMonthlyMinutesPlayedData] = useState([]);

  const [dailyDistancePedalledData, setDailyDistancePedalledData] = useState(
    []
  );
  const [weeklyDistancePedalledData, setWeeklyDistancePedalledData] = useState(
    []
  );
  const [monthlyDistancePedalledData, setMonthlyDistancePedalledData] =
    useState([]);

  const [dailyAverageSpeedData, setDailyAverageSpeedData] = useState([[],]);
  const [weeklyAverageSpeedData, setWeeklyAverageSpeedData] = useState([[],]);
  const [monthlyAverageSpeedData, setMonthlyAverageSpeedData] = useState([
    [],
  ]);

  const [dailyFavouriteVideosData, setDailyFavouriteVideosData] = useState([]);

  useEffect(() => {
    setSpeedAnalysisData(SPEED_ANALYSIS_DATA);

    setDailyMinutesPlayedData(DAILY_MINUTES_PLAYED);
    setWeeklyMinutesPlayedData(WEEKLY_MINUTES_PLAYED);
    setMonthlyMinutesPlayedData(MONTHLY_MINUTES_PLAYED);

    setDailyDistancePedalledData(DAILY_DISTANCE_PEDALLED);
    setWeeklyDistancePedalledData(WEEKLY_DISTANCE_PEDALLED);
    setMonthlyDistancePedalledData(MONTHLY_DISTANCE_PEDALLED);


    setDailyFavouriteVideosData(DAILY_FAV_VIDEOS);
    // getUnitData(unitId, "week", new Date()).then((resp) => {
    //   console.log(resp.data);

    // });
    
  }, []);

  const cardGap = 40;

  return (
    <>
      <TopbarNew notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />

      <TopStrip>
        <BackButtonUnitIdBox>
          <Link to="/units">
            <StyledBackButtonIcon />
          </Link>
          <div>
            <span
              style={{
                marginRight: "5px",
              }}
            >
              Unit ID:
            </span>
            <span
              style={{
                fontWeight: 400,
              }}
            >
              {unitId}
            </span>
          </div>
        </BackButtonUnitIdBox>

        <StyledDownloadIcon />
      </TopStrip>

      <VStack
        alignment="start"
        justification="center"
        style={{
          margin: `30px ${overallLeftRightMargin}px`,
          gap: "30px",
        }}
      >
        <HStack
          alignment="stretch"
          justification="center"
          style={{
            width: "100%",
            gap: `${cardGap}px`,
          }}
        >
          {/* {speedAnalysisData.length > 0 && (
            <SpeedAnalysisCard speedAnalysisData={speedAnalysisData} />
          )} */}
          {dailyMinutesPlayedData.length > 0 &&
            weeklyMinutesPlayedData.length > 0 &&
            monthlyMinutesPlayedData.length > 0 && (
              <MinutesPlayedCard
                dailyMinutesPlayedData={dailyMinutesPlayedData}
                weeklyMinutesPlayedData={weeklyMinutesPlayedData}
                monthlyMinutesPlayedData={monthlyMinutesPlayedData}
              />
            )}
            {dailyFavouriteVideosData.length > 0 && (
            <FavouriteVideosCard
              dailyFavouriteVideosData={dailyFavouriteVideosData}
            />
          )}
        </HStack>

        <HStack
          alignment="center"
          justification="center"
          style={{
            width: "100%",
            gap: `${cardGap}px`,
          }}
        >
          {dailyDistancePedalledData.length > 0 &&
            weeklyDistancePedalledData.length > 0 &&
            monthlyDistancePedalledData.length > 0 && (
              <DistancePedalledCard
                dailyDistancePedalledData={dailyDistancePedalledData}
                weeklyDistancePedalledData={weeklyDistancePedalledData}
                monthlyDistancePedalledData={monthlyDistancePedalledData}
              />
            )}
          {dailyAverageSpeedData.length > 0 &&
            weeklyAverageSpeedData.length > 0 &&
            monthlyAverageSpeedData.length > 0 && (
              <AverageSpeedCard
                dailyAverageSpeedState={[dailyAverageSpeedData, setDailyAverageSpeedData]}
                weeklyAverageSpeedState={[weeklyAverageSpeedData, setWeeklyAverageSpeedData]}
                monthlyAverageSpeedState={[monthlyAverageSpeedData, setMonthlyAverageSpeedData]}
                unitId = {unitId}
              />
            )}
        </HStack>

        {/* <HStack
          alignment="center"
          justification="center"
          style={{
            width: "100%",
            gap: `${cardGap}px`,
          }}
        >
          
        </HStack> */}
      </VStack>
    </>
  );
};

const SpeedAnalysisCard = ({ speedAnalysisData }) => {
  const [formattedSpeedAnalysisData, setFormattedSpeedAnalysisData] = useState({
    labels: speedAnalysisData.map(
      (dataPoint) => `${dataPoint.videoTimePoint}s`
    ),
    datasets: [
      {
        label: "Speed",
        data: speedAnalysisData.map((dataPoint) => dataPoint.speed),
        backgroundColor: "#C7C7C7",
        pointBackgroundColor: "#63BEB2",
      },
    ],
  });

  return (
    <StyledBox>
      <VStack
        alignment="center"
        justification="space-between"
        style={{
          fontSize: "24px",
          fontWeight: "700",
          color: "#464255",
        }}
      >
        Speed Analysis
        <LineChart
          chartData={formattedSpeedAnalysisData}
          chartOptions={{
            scales: {
              y: {
                ticks: {
                  beginAtZero: true,
                  stepSize: 50,
                  callback: (label, index, labels) => {
                    return `${label}km/h`;
                  },
                },
              },
            },
            plugins: {
              legend: {
                display: false,
              },
            },
          }}
        />
      </VStack>
    </StyledBox>
  );
};

const MinutesPlayedCard = ({
  dailyMinutesPlayedData,
  weeklyMinutesPlayedData,
  monthlyMinutesPlayedData,
}) => {
  const [selectedTimeframeType, setSelectedTimeframeType] = useState("week");
  const [chosenTimeframe, setChosenTimeframe] = useState(
    getWeekLabel(dailyMinutesPlayedData[0].weekStartDate)
  );

  const [formattedDailyMinutesPlayedData, setFormattedDailyMinutesPlayedData] =
    useState({
      labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      datasets: [
        {
          label: "Solo",
          data: dailyMinutesPlayedData[0].soloMinutesPlayedArray,
          backgroundColor: barColors[0],
          barThickness: barThickness,
        },
        {
          label: "With Family",
          data: dailyMinutesPlayedData[0].withFamilyMinutesPlayedArray,
          backgroundColor: barColors[1],
          barThickness: barThickness,
        },
      ],
    });

  const [
    formattedWeeklyMinutesPlayedData,
    setFormattedWeeklyMinutesPlayedData,
  ] = useState({
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Solo",
        data: weeklyMinutesPlayedData[0].soloMinutesPlayedArray,
        backgroundColor: barColors[0],
        barThickness: barThickness,
      },
      {
        label: "With Family",
        data: weeklyMinutesPlayedData[0].withFamilyMinutesPlayedArray,
        backgroundColor: barColors[1],
        barThickness: barThickness,
      },
    ],
  });

  const [
    formattedMonthlyMinutesPlayedData,
    setFormattedMonthlyMinutesPlayedData,
  ] = useState({
    labels: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    datasets: [
      {
        label: "Solo",
        data: monthlyMinutesPlayedData[0].soloMinutesPlayedArray,
        backgroundColor: barColors[0],
        barThickness: barThickness,
      },
      {
        label: "With Family",
        data: monthlyMinutesPlayedData[0].withFamilyMinutesPlayedArray,
        backgroundColor: barColors[1],
        barThickness: barThickness,
      },
    ],
  });

  const [timeIndex, setTimeIndex] = useState(0);

  const handleTimeframeTypeChange = (newTimeframe) => {
    setTimeIndex(0);
    if (newTimeframe === "week") {
      setFormattedDailyMinutesPlayedData({
        labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        datasets: [
          {
            label: "Solo",
            data: dailyMinutesPlayedData[0].soloMinutesPlayedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
          {
            label: "With Family",
            data: dailyMinutesPlayedData[0].withFamilyMinutesPlayedArray,
            backgroundColor: barColors[1],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(getWeekLabel(dailyMinutesPlayedData[0].weekStartDate));
    } else if (newTimeframe === "month") {
      setFormattedWeeklyMinutesPlayedData({
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
        datasets: [
          {
            label: "Solo",
            data: weeklyMinutesPlayedData[0].soloMinutesPlayedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
          {
            label: "With Family",
            data: weeklyMinutesPlayedData[0].withFamilyMinutesPlayedArray,
            backgroundColor: barColors[1],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(weeklyMinutesPlayedData[0].month);
    } else if (newTimeframe === "year") {
      setFormattedMonthlyMinutesPlayedData({
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"],
        datasets: [
          {
            label: "Solo",
            data: monthlyMinutesPlayedData[0].soloMinutesPlayedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
          {
            label: "With Family",
            data: monthlyMinutesPlayedData[0].withFamilyMinutesPlayedArray,
            backgroundColor: barColors[1],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(monthlyMinutesPlayedData[0].year);
    }
    setSelectedTimeframeType(newTimeframe);
  };

  const handleWeekChange = (incrOrDecr) => {
    if (timeIndex + incrOrDecr < 0) setTimeIndex(0);
    else if (timeIndex + incrOrDecr >= dailyMinutesPlayedData.length)
      setTimeIndex(dailyMinutesPlayedData.length - 1);
    else {
      setFormattedDailyMinutesPlayedData({
        labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        datasets: [
          {
            label: "Solo",
            data: dailyMinutesPlayedData[timeIndex + incrOrDecr]
              .soloMinutesPlayedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
          {
            label: "With Family",
            data: dailyMinutesPlayedData[timeIndex + incrOrDecr]
              .withFamilyMinutesPlayedArray,
            backgroundColor: barColors[1],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(
        getWeekLabel(
          dailyMinutesPlayedData[timeIndex + incrOrDecr].weekStartDate
        )
      );
      setTimeIndex(timeIndex + incrOrDecr);
    }
  };

  const handleMonthChange = (incrOrDecr) => {
    if (timeIndex + incrOrDecr < 0) setTimeIndex(0);
    else if (timeIndex + incrOrDecr >= weeklyMinutesPlayedData.length)
      setTimeIndex(weeklyMinutesPlayedData.length - 1);
    else {
      setFormattedWeeklyMinutesPlayedData({
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
        datasets: [
          {
            label: "Solo",
            data: weeklyMinutesPlayedData[timeIndex + incrOrDecr]
              .soloMinutesPlayedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
          {
            label: "With Family",
            data: weeklyMinutesPlayedData[timeIndex + incrOrDecr]
              .withFamilyMinutesPlayedArray,
            backgroundColor: barColors[1],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(weeklyMinutesPlayedData[timeIndex + incrOrDecr].month);
      setTimeIndex(timeIndex + incrOrDecr);
    }
  };

  const handleYearChange = (incrOrDecr) => {
    if (timeIndex + incrOrDecr < 0) setTimeIndex(0);
    else if (timeIndex + incrOrDecr >= monthlyMinutesPlayedData.length)
      setTimeIndex(monthlyMinutesPlayedData.length - 1);
    else {
      setFormattedMonthlyMinutesPlayedData({
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"],
        datasets: [
          {
            label: "Solo",
            data: monthlyMinutesPlayedData[timeIndex + incrOrDecr]
              .soloMinutesPlayedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
          {
            label: "With Family",
            data: monthlyMinutesPlayedData[timeIndex + incrOrDecr]
              .withFamilyMinutesPlayedArray,
            backgroundColor: barColors[1],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(monthlyMinutesPlayedData[timeIndex + incrOrDecr].year);
      setTimeIndex(timeIndex + incrOrDecr);
    }
  };

  return (
    <StyledBox>
      <VStack
        alignment="center"
        style={{
          fontSize: "24px",
          fontWeight: "700",
          color: "#464255",
        }}
      >
        Minutes Played
        <BarChart
          chartData={
            selectedTimeframeType === "week"
              ? formattedDailyMinutesPlayedData
              : selectedTimeframeType === "month"
                ? formattedWeeklyMinutesPlayedData
                : formattedMonthlyMinutesPlayedData
          }
          chartOptions={{
            scales: {
              x: {},
              y: {
                ticks: {
                  stepSize: 1,
                  callback: (label, index, labels) => {
                    return `${label}min`;
                  },
                  padding: 10,
                },
              },
            },
          }}
        />
        <GraphDataPicker
          color={barColors[2]}
          selectedType={selectedTimeframeType}
          chosenTimeframe={chosenTimeframe}
          onTimeframeTypeChange={handleTimeframeTypeChange}
          onWeekChange={handleWeekChange}
          onMonthChange={handleMonthChange}
          onYearChange={handleYearChange}
          disableLeftBtn={timeIndex <= 0}
          disableRightBtn={
            (selectedTimeframeType === "week" &&
              timeIndex >= dailyMinutesPlayedData.length - 1) ||
            (selectedTimeframeType === "month" &&
              timeIndex >= weeklyMinutesPlayedData.length - 1) ||
            (selectedTimeframeType === "year" &&
              timeIndex >= monthlyMinutesPlayedData.length - 1)
          }
        />
      </VStack>
    </StyledBox>
  );
};

const DistancePedalledCard = ({
  dailyDistancePedalledData,
  weeklyDistancePedalledData,
  monthlyDistancePedalledData,
}) => {
  const [selectedTimeframeType, setSelectedTimeframeType] = useState("week");
  const [chosenTimeframe, setChosenTimeframe] = useState(
    getWeekLabel(dailyDistancePedalledData[0].weekStartDate)
  );

  const [
    formattedDailyDistancePedalledData,
    setFormattedDailyDistancePedalledData,
  ] = useState({
    labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [
      {
        label: "Distance",
        data: dailyDistancePedalledData[0].distancePedalledArray,
        backgroundColor: barColors[0],
        barThickness: barThickness,
      },
    ],
  });

  const [
    formattedWeeklyDistancePedalledData,
    setFormattedWeeklyDistancePedalledData,
  ] = useState({
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Distance",
        data: weeklyDistancePedalledData[0].distancePedalledArray,
        backgroundColor: barColors[0],
        barThickness: barThickness,
      },
    ],
  });

  const [
    formattedMonthlyDistancePedalledData,
    setFormattedMonthlyDistancePedalledData,
  ] = useState({
    labels: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    datasets: [
      {
        label: "Distance",
        data: monthlyDistancePedalledData[0].distancePedalledArray,
        backgroundColor: barColors[0],
        barThickness: barThickness,
      },
    ],
  });

  const [timeIndex, setTimeIndex] = useState(0);

  const handleTimeframeTypeChange = (newTimeframe) => {
    setTimeIndex(0);
    if (newTimeframe === "week") {
      setFormattedDailyDistancePedalledData({
        labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        datasets: [
          {
            label: "Distance",
            data: dailyDistancePedalledData[0].distancePedalledArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(
        getWeekLabel(dailyDistancePedalledData[0].weekStartDate)
      );
    } else if (newTimeframe === "month") {
      setFormattedWeeklyDistancePedalledData({
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
        datasets: [
          {
            label: "Distance",
            data: weeklyDistancePedalledData[0].distancePedalledArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(weeklyDistancePedalledData[0].month);
    } else if (newTimeframe === "year") {
      setFormattedMonthlyDistancePedalledData({
        labels: [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ],
        datasets: [
          {
            label: "Distance",
            data: monthlyDistancePedalledData[0].distancePedalledArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(monthlyDistancePedalledData[0].year);
    }
    setSelectedTimeframeType(newTimeframe);
  };

  const handleWeekChange = (incrOrDecr) => {
    if (timeIndex + incrOrDecr < 0) setTimeIndex(0);
    else if (timeIndex + incrOrDecr >= dailyDistancePedalledData.length)
      setTimeIndex(dailyDistancePedalledData.length - 1);
    else {
      setFormattedDailyDistancePedalledData({
        labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        datasets: [
          {
            label: "Distance",
            data: dailyDistancePedalledData[timeIndex + incrOrDecr]
              .distancePedalledArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(
        getWeekLabel(
          dailyDistancePedalledData[timeIndex + incrOrDecr].weekStartDate
        )
      );
      setTimeIndex(timeIndex + incrOrDecr);
    }
  };

  const handleMonthChange = (incrOrDecr) => {
    if (timeIndex + incrOrDecr < 0) setTimeIndex(0);
    else if (timeIndex + incrOrDecr >= weeklyDistancePedalledData.length)
      setTimeIndex(weeklyDistancePedalledData.length - 1);
    else {
      setFormattedWeeklyDistancePedalledData({
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
        datasets: [
          {
            label: "Distance",
            data: weeklyDistancePedalledData[timeIndex + incrOrDecr]
              .distancePedalledArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(
        weeklyDistancePedalledData[timeIndex + incrOrDecr].month
      );
      setTimeIndex(timeIndex + incrOrDecr);
    }
  };

  const handleYearChange = (incrOrDecr) => {
    if (timeIndex + incrOrDecr < 0) setTimeIndex(0);
    else if (timeIndex + incrOrDecr >= monthlyDistancePedalledData.length)
      setTimeIndex(monthlyDistancePedalledData.length - 1);
    else {
      setFormattedMonthlyDistancePedalledData({
        labels: [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ],
        datasets: [
          {
            label: "Distance",
            data: monthlyDistancePedalledData[timeIndex + incrOrDecr]
              .distancePedalledArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(
        monthlyDistancePedalledData[timeIndex + incrOrDecr].year
      );
      setTimeIndex(timeIndex + incrOrDecr);
    }
  };

  return (
    <StyledBox>
      <VStack
        alignment="center"
        style={{
          fontSize: "24px",
          fontWeight: "700",
          color: "#464255",
        }}
      >
        Distance Pedalled
        <BarChart
          chartData={
            selectedTimeframeType === "week"
              ? formattedDailyDistancePedalledData
              : selectedTimeframeType === "month"
                ? formattedWeeklyDistancePedalledData
                : formattedMonthlyDistancePedalledData
          }
          chartOptions={{
            scales: {
              x: {},
              y: {
                ticks: {
                  stepSize: 5,
                  callback: (label, index, labels) => {
                    return `${label}km`;
                  },
                  padding: 10,
                },
              },
            },
            plugins: {
              legend: {
                display: false,
              },
            },
          }}
        />
        <GraphDataPicker
          color={barColors[2]}
          selectedType={selectedTimeframeType}
          chosenTimeframe={chosenTimeframe}
          onTimeframeTypeChange={handleTimeframeTypeChange}
          onWeekChange={handleWeekChange}
          onMonthChange={handleMonthChange}
          onYearChange={handleYearChange}
          disableLeftBtn={timeIndex <= 0}
          disableRightBtn={
            (selectedTimeframeType === "week" &&
              timeIndex >= dailyDistancePedalledData.length - 1) ||
            (selectedTimeframeType === "month" &&
              timeIndex >= weeklyDistancePedalledData.length - 1) ||
            (selectedTimeframeType === "year" &&
              timeIndex >= monthlyDistancePedalledData.length - 1)
          }
        />
      </VStack>
    </StyledBox>
  );
};

const AverageSpeedCard = ({
  dailyAverageSpeedState,
  weeklyAverageSpeedState,
  monthlyAverageSpeedState,
  unitId,
}) => {
  const [selectedTimeframeType, setSelectedTimeframeType] = useState("year");
  const [currentDate, setCurrentDate] = useState(new Date(new Date().setMonth(new Date().getMonth() - 11)));
  const now = new Date();
  const [dailyAverageSpeedData, setDailyAverageSpeedData] = dailyAverageSpeedState;
  const [weeklyAverageSpeedData, setWeeklyAverageSpeedData] = weeklyAverageSpeedState;
  const [monthlyAverageSpeedData, setMonthlyAverageSpeedData] = monthlyAverageSpeedState;
  const barColors = ["#63BEB2", "#FFDE88"];
  const barThickness = 16;

  const getCurrentDateRange = () => {
    let endDate = new Date(currentDate);

    switch (selectedTimeframeType) {
      case 'week':
        endDate.setDate(currentDate.getDate() + 6);
        return `${currentDate.toLocaleString("default", {
          month: "short",
          year: "numeric",
          day: "2-digit",
        })} - ${endDate.toLocaleString("default", {
          month: "short",
          year: "numeric",
          day: "2-digit",
        })}`;

      case 'month':
        endDate.setDate(currentDate.getDate() + 27);
        return `${currentDate.toLocaleString("default", {
          month: "short",
          year: "numeric",
          day: "2-digit",
        })} - ${endDate.toLocaleString("default", {
          month: "short",
          year: "numeric",
          day: "2-digit",
        })}`;
      case 'year':
        endDate.setMonth(currentDate.getMonth() + 11);
        return `${currentDate.toLocaleString("default", {
          month: "short",
          year: "numeric",
          day: "2-digit",
        })} - ${endDate.toLocaleString("default", {
          month: "short",
          year: "numeric",
          day: "2-digit",
        })}`;

      default:
        return currentDate.toLocaleString("default", {
          month: "short",
          year: "numeric",
          day: "2-digit",
        });
    }
  };

  // Chart data states
  const [currentWeekIdx, setCurrentWeekIdx] = useState(0);
  const [formattedDailyAverageSpeedData, setFormattedDailyAverageSpeedData] = useState({
    labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [
      {
        label: "Average Speed",
        data: dailyAverageSpeedData[0]?.averageSpeedArray || [],
        backgroundColor: barColors[0],
        barThickness: barThickness,
      },
    ],
  });

  const [currentMonthIdx, setCurrentMonthIdx] = useState(0);
  const [formattedWeeklyAverageSpeedData, setFormattedWeeklyAverageSpeedData] = useState({
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Average Speed",
        data: weeklyAverageSpeedData[0]?.averageSpeedArray || [],
        backgroundColor: barColors[0],
        barThickness: barThickness,
      },
    ],
  });

  const [currentYearIdx, setCurrentYearIdx] = useState(0);
  const [formattedMonthlyAverageSpeedData, setFormattedMonthlyAverageSpeedData] = useState({
    labels: [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ],
    datasets: [
      {
        label: "Average Speed",
        data: monthlyAverageSpeedData[0]?.averageSpeedArray || [],
        backgroundColor: barColors[0],
        barThickness: barThickness,
      },
    ],
  });

  const generateNext12MonthsLabels = (currentDate) => {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let labels = [];
  
    for (let i = 0; i < 12; i++) {
      let date = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
      labels.push(monthNames[date.getMonth()]);
    }
  
    return labels;
  };

  const generateNext7DaysLabels = (currentDate) => {
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let labels = [];
  
    for (let i = 0; i < 7; i++) {
      let date = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + i);
      labels.push(dayNames[date.getDay()]);
    }
  
    return labels;
  }

  const fetchAndSetAverageSpeedData = () => {
    switch (selectedTimeframeType) {
      case "week":
        //initial state is [[],]
        if(dailyAverageSpeedData[0].length===0){
          getUnitAvgSpeed(unitId, "daily", currentDate).then((resp) => {
            const newData = resp.data.average_speed;
            setDailyAverageSpeedData([[newData]]);
            const labels = generateNext7DaysLabels(currentDate);
            setFormattedDailyAverageSpeedData({
              labels,
              datasets: [
                {
                  label: "Average Speed",
                  data: newData,
                  backgroundColor: barColors[0],
                  barThickness: barThickness,
                },
              ],
            });
          });
        }
        if (currentWeekIdx>=dailyAverageSpeedData.length) {
          getUnitAvgSpeed(unitId, "daily", currentDate).then((resp) => {
            const newData = resp.data.average_speed;
            setDailyAverageSpeedData((prevData)=>[...prevData, newData]);
            const labels = generateNext7DaysLabels(currentDate);
            setFormattedDailyAverageSpeedData({
              labels,
              datasets: [
                {
                  label: "Average Speed",
                  data: newData,
                  backgroundColor: barColors[0],
                  barThickness: barThickness,
                },
              ],
            });
          });
        }else{
          const labels = generateNext7DaysLabels(currentDate);
          setFormattedDailyAverageSpeedData({
            labels,
            datasets: [
              {
                label: "Average Speed",
                data: dailyAverageSpeedData[currentWeekIdx] || [],
                backgroundColor: barColors[0],
                barThickness: barThickness,
              },
            ],
          });
        }
        break;
      case "month":
        //initial state is [[],]
        if(weeklyAverageSpeedData[0].length===0){
          getUnitAvgSpeed(unitId, "weekly", currentDate).then((resp) => {
            const newData = resp.data.average_speed;
            setWeeklyAverageSpeedData([[newData]]);
            setFormattedWeeklyAverageSpeedData({
              labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
              datasets: [
                {
                  label: "Average Speed",
                  data: newData,
                  backgroundColor: barColors[0],
                  barThickness: barThickness,
                },
              ],
            });
          });
        }
        if (currentMonthIdx>=weeklyAverageSpeedData.length) {
          getUnitAvgSpeed(unitId, "weekly", currentDate).then((resp) => {
            const newData = resp.data.average_speed;
            setWeeklyAverageSpeedData((prevData)=>[...prevData, newData]);
            setFormattedWeeklyAverageSpeedData({
              labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
              datasets: [
                {
                  label: "Average Speed",
                  data: newData,
                  backgroundColor: barColors[0],
                  barThickness: barThickness,
                },
              ],
            });
          });
        }else{
          setFormattedWeeklyAverageSpeedData({
            labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
            datasets: [
              {
                label: "Average Speed",
                data: weeklyAverageSpeedData[currentMonthIdx] || [],
                backgroundColor: barColors[0],
                barThickness: barThickness,
              },
            ],
          });
        }
        break;
      case "year":
        //initial state is [[],]
        if(monthlyAverageSpeedData[0].length===0){
          getUnitAvgSpeed(unitId, "monthly", currentDate).then((resp) => {
            const newData = resp.data.average_speed;
            setMonthlyAverageSpeedData([[newData]]);
            const labels = generateNext12MonthsLabels(currentDate);
            setFormattedMonthlyAverageSpeedData({
              labels,
              datasets: [
                {
                  label: "Average Speed",
                  data: newData,
                  backgroundColor: barColors[0],
                  barThickness: barThickness,
                },
              ],
            });
          });
        }
        //subsequent loads
        if (currentYearIdx>=monthlyAverageSpeedData.length) {
          getUnitAvgSpeed(unitId, "monthly", currentDate).then((resp) => {
            const newData = resp.data.average_speed;
            setMonthlyAverageSpeedData((prevData)=>[...prevData, newData]);
            const labels = generateNext12MonthsLabels(currentDate);
            setFormattedMonthlyAverageSpeedData({
              labels,
              datasets: [
                {
                  label: "Average Speed",
                  data: newData,
                  backgroundColor: barColors[0],
                  barThickness: barThickness,
                },
              ],
            });
          });
        }else{
          const labels = generateNext12MonthsLabels(currentDate);
          setFormattedMonthlyAverageSpeedData({
            labels,
            datasets: [
              {
                label: "Average Speed",
                data: monthlyAverageSpeedData[currentYearIdx] || [],
                backgroundColor: barColors[0],
                barThickness: barThickness,
              },
            ],
          });
        }
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    fetchAndSetAverageSpeedData();
  }, [selectedTimeframeType, currentDate, currentWeekIdx, currentMonthIdx, currentYearIdx]);

  const onChangeTimeframe = (e) => {
    e.preventDefault();
    const timeframe = e.target.value;
    setSelectedTimeframeType(timeframe);

    if (timeframe === "Daily") {
      setCurrentDate(new Date(new Date().setDate(new Date().getDate() - 6)));
    } else if (timeframe === "Weekly") {
      setCurrentDate(new Date(new Date().setDate(new Date().getDate() - 27)));
    } else if (timeframe === "Monthly") {
      setCurrentDate(new Date(new Date().setMonth(new Date().getMonth() - 11)));
    }
  };

  const handleTimeframeTypeChange = (newTimeframe) => {
    //Reset all the indices
    setCurrentWeekIdx(0);
    setCurrentMonthIdx(0);
    setCurrentYearIdx(0);
    //Set the correct dates
    if (newTimeframe === "week") {
      setCurrentDate(new Date(new Date().setDate(new Date().getDate() - 6))); 
    }
    else if (newTimeframe === "month") {
      setCurrentDate(new Date(new Date().setDate(new Date().getDate() - 27)));
    }
    else if (newTimeframe === "year") {
      setCurrentDate(new Date(new Date().setMonth(new Date().getMonth() - 11)));
    }
    setSelectedTimeframeType(newTimeframe);
  };

  const handleWeekChange = (incrOrDecr) => {
    let newCurrentWeekIdx = currentWeekIdx;
    const newDate = new Date(currentDate);
    const oneWeekAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate()-6);
    if (incrOrDecr === 1) {
      if (new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate()+7).getTime()<= oneWeekAgo.getTime()) {
        newCurrentWeekIdx = currentWeekIdx - 1;
        newDate.setDate(newDate.getDate() + 7);
        setCurrentDate(newDate);
      }
    } else {
      if (new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate()-7).getTime()>= new Date("2021-01-01").getTime()) { //2021-01-01 is the oldest logged data
        newCurrentWeekIdx = currentWeekIdx + 1; //to go back one week, the array is sorted in descending order
        newDate.setDate(newDate.getDate() - 7); 
        setCurrentDate(newDate);
      }
    }
    setCurrentWeekIdx(newCurrentWeekIdx);
  };

  const handleMonthChange = (incrOrDecr) => {
    let newCurrentMonthIdx = currentMonthIdx;
    const newDate = new Date(currentDate);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate()-27);
    if (incrOrDecr===1) {
      if (new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate()+28).getTime() <= oneMonthAgo.getTime()) {
        newCurrentMonthIdx = currentMonthIdx - 1;
        newDate.setDate(newDate.getDate() + 28);
        setCurrentDate(newDate);
      }
    } else {
      if (new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate()-28).getTime() >= new Date("2021-01-01").getTime()) { //lower bound: 2021-01-01 is the oldest logged data
        newCurrentMonthIdx = currentMonthIdx + 1;
        newDate.setDate(newDate.getDate() - 28);
        setCurrentDate(newDate);
      }
    }
    setCurrentMonthIdx(newCurrentMonthIdx);
  };

  const handleYearChange = (incrOrDecr) => {
    //console.log(monthlyAverageSpeedData.length);
    let newCurrentYearIdx = currentYearIdx;
    const newDate = new Date(currentDate);
    const oneYearAgo = new Date(now.getFullYear(), now.getMonth()-11, now.getDate());
    if (incrOrDecr===1) {
      if (
        new Date(newDate.getFullYear() + 1, newDate.getMonth(), newDate.getDate()).getTime() <= oneYearAgo.getTime() // upper bound; fetches max one year before now to get up to now
      ) {
        newCurrentYearIdx = currentYearIdx - 1;
        newDate.setFullYear(newDate.getFullYear() + 1);
        setCurrentDate(newDate);
      }
    } else {
      if ( new Date(newDate.getFullYear() - 1, newDate.getMonth(), newDate.getDate()).getTime() >= new Date("2021-01-01").getTime()) { //lower bound: 2021-01-01 is the oldest logged data
        newCurrentYearIdx = currentYearIdx + 1;
        newDate.setFullYear(newDate.getFullYear() - 1);
        setCurrentDate(newDate);
      }
    }
    setCurrentYearIdx(newCurrentYearIdx);
  };

  return (
    <StyledBox>
      <VStack
        alignment="center"
        style={{
          fontSize: "24px",
          fontWeight: "700",
          color: "#464255",
        }}
      >
        Average Speed
        <BarChart
          chartData={
            selectedTimeframeType === "week"
              ? formattedDailyAverageSpeedData
              : selectedTimeframeType === "month"
                ? formattedWeeklyAverageSpeedData
                : formattedMonthlyAverageSpeedData
          }
          chartOptions={{
            scales: {
              x: {},
              y: {
                ticks: {
                  stepSize: 50,
                  callback: (label, index, labels) => {
                    return `${label}km`;
                  },
                  padding: 10,
                },
              },
            },
            plugins: {
              legend: {
                display: false,
              },
            },
          }}
        />
        <GraphDataPicker
          color={barColors[1]}
          selectedType={selectedTimeframeType}
          chosenTimeframe={getCurrentDateRange()}
          onTimeframeTypeChange={handleTimeframeTypeChange}
          onWeekChange={handleWeekChange}
          onMonthChange={handleMonthChange}
          onYearChange={handleYearChange}
          disableLeftBtn={
            (selectedTimeframeType === "week" && new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-7).getTime()>= new Date("2021-01-01").getTime()) ||
            (selectedTimeframeType === "month" && new Date(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-28).getTime() >= new Date("2021-01-01").getTime())) ||
            (selectedTimeframeType === "year" && new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), currentDate.getDate()).getTime() >= new Date("2021-01-01").getTime()) 
          }
          disableRightBtn={
            (selectedTimeframeType === "week" &&
              new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+7).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-6).getTime()) ||
            (selectedTimeframeType === "month" &&
            new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+28).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-27).getTime()) ||
            (selectedTimeframeType === "year" &&
              new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), currentDate.getDate()).getTime() <= new Date(now.getFullYear(), now.getMonth()-11, now.getDate()).getTime())
          }
        />
      </VStack>
    </StyledBox>
  );
};

const FavouriteVideosCard = ({ dailyFavouriteVideosData }) => {
  const [
    formattedDailyFavouriteVideosData,
    setFormattedDailyFavouriteVideosData,
  ] = useState({
    labels: dailyFavouriteVideosData.map((video) => video.favouriteVideoName),
    datasets: [
      {
        label: "Time Played",
        data: dailyFavouriteVideosData.map((video) => video.timePlayed),
        backgroundColor: [barColors[0], barColors[2]],
        barThickness: barThickness,
      },
    ],
  });

  return (
    <StyledBox>
      <VStack
        alignment="center"
        style={{
          fontSize: "24px",
          fontWeight: "700",
          color: "#464255",
        }}
      >
        Favourite Videos
        <BarChart
          chartData={formattedDailyFavouriteVideosData}
          chartOptions={{
            indexAxis: "y",
            scales: {
              y: {
                grid: {
                  display: false,
                },
                ticks: {
                  padding: 7,
                },
              },
              x: {
                ticks: {
                  stepSize: 20,
                  callback: (label, index, labels) => {
                    if (index === labels.length - 1) {
                      return `${label}(Min)`;
                    }
                    return label;
                  },
                  padding: 20,
                },
                border: {
                  display: false,
                },
              },
            },
            plugins: {
              legend: {
                display: false,
              },
            },
          }}
        />
      </VStack>
    </StyledBox >
  );
};

export default Unit;
