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
import { getUnitData } from "../api-calls/data-dashboard-api-calls";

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

  const [dailyAverageSpeedData, setDailyAverageSpeedData] = useState([]);
  const [weeklyAverageSpeedData, setWeeklyAverageSpeedData] = useState([]);
  const [monthlyAverageSpeedData, setMonthlyAverageSpeedData] = useState([]);

  const [dailyFavouriteVideosData, setDailyFavouriteVideosData] = useState([]);

  useEffect(() => {
    setSpeedAnalysisData(SPEED_ANALYSIS_DATA);

    setDailyMinutesPlayedData(DAILY_MINUTES_PLAYED);
    setWeeklyMinutesPlayedData(WEEKLY_MINUTES_PLAYED);
    setMonthlyMinutesPlayedData(MONTHLY_MINUTES_PLAYED);

    setDailyDistancePedalledData(DAILY_DISTANCE_PEDALLED);
    setWeeklyDistancePedalledData(WEEKLY_DISTANCE_PEDALLED);
    setMonthlyDistancePedalledData(MONTHLY_DISTANCE_PEDALLED);

    setDailyAverageSpeedData(DAILY_AVERAGE_SPEED);
    setWeeklyAverageSpeedData(WEEKLY_AVERAGE_SPEED);
    setMonthlyAverageSpeedData(MONTHLY_AVERAGE_SPEED);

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
                dailyAverageSpeedData={dailyAverageSpeedData}
                weeklyAverageSpeedData={weeklyAverageSpeedData}
                monthlyAverageSpeedData={monthlyAverageSpeedData}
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
  dailyAverageSpeedData,
  weeklyAverageSpeedData,
  monthlyAverageSpeedData,
}) => {
  const [selectedTimeframeType, setSelectedTimeframeType] = useState("week");
  const [chosenTimeframe, setChosenTimeframe] = useState(
    getWeekLabel(dailyAverageSpeedData[0].weekStartDate)
  );

  const [formattedDailyAverageSpeedData, setFormattedDailyAverageSpeedData] =
    useState({
      labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      datasets: [
        {
          label: "Average Speed",
          data: dailyAverageSpeedData[0].averageSpeedArray,
          backgroundColor: barColors[0],
          barThickness: barThickness,
        },
      ],
    });

  const [formattedWeeklyAverageSpeedData, setFormattedWeeklyAverageSpeedData] =
    useState({
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      datasets: [
        {
          label: "Average Speed",
          data: weeklyAverageSpeedData[0].averageSpeedArray,
          backgroundColor: barColors[0],
          barThickness: barThickness,
        },
      ],
    });

  const [
    formattedMonthlyAverageSpeedData,
    setFormattedMonthlyAverageSpeedData,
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
        label: "Average Speed",
        data: monthlyAverageSpeedData[0].averageSpeedArray,
        backgroundColor: barColors[0],
        barThickness: barThickness,
      },
    ],
  });

  const [timeIndex, setTimeIndex] = useState(0);

  const handleTimeframeTypeChange = (newTimeframe) => {
    setTimeIndex(0);
    if (newTimeframe === "week") {
      setFormattedDailyAverageSpeedData({
        labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        datasets: [
          {
            label: "Average Speed",
            data: dailyAverageSpeedData[0].averageSpeedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(getWeekLabel(dailyAverageSpeedData[0].weekStartDate));
    } else if (newTimeframe === "month") {
      setFormattedWeeklyAverageSpeedData({
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
        datasets: [
          {
            label: "Average Speed",
            data: weeklyAverageSpeedData[0].averageSpeedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(weeklyAverageSpeedData[0].month);
    } else if (newTimeframe === "year") {
      setFormattedMonthlyAverageSpeedData({
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"],
        datasets: [
          {
            label: "Average Speed",
            data: monthlyAverageSpeedData[0].averageSpeedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(monthlyAverageSpeedData[0].year);
    }
    setSelectedTimeframeType(newTimeframe);
  };

  const handleWeekChange = (incrOrDecr) => {
    if (timeIndex + incrOrDecr < 0) setTimeIndex(0);
    else if (timeIndex + incrOrDecr >= dailyAverageSpeedData.length)
      setTimeIndex(dailyAverageSpeedData.length - 1);
    else {
      setFormattedDailyAverageSpeedData({
        labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        datasets: [
          {
            label: "Average Speed",
            data: dailyAverageSpeedData[timeIndex + incrOrDecr]
              .averageSpeedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(
        getWeekLabel(
          dailyAverageSpeedData[timeIndex + incrOrDecr].weekStartDate
        )
      );
      setTimeIndex(timeIndex + incrOrDecr);
    }
  };

  const handleMonthChange = (incrOrDecr) => {
    if (timeIndex + incrOrDecr < 0) setTimeIndex(0);
    else if (timeIndex + incrOrDecr >= weeklyAverageSpeedData.length)
      setTimeIndex(weeklyAverageSpeedData.length - 1);
    else {
      setFormattedWeeklyAverageSpeedData({
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
        datasets: [
          {
            label: "Average Speed",
            data: weeklyAverageSpeedData[timeIndex + incrOrDecr]
              .averageSpeedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(weeklyAverageSpeedData[timeIndex + incrOrDecr].month);
      setTimeIndex(timeIndex + incrOrDecr);
    }
  };

  const handleYearChange = (incrOrDecr) => {
    if (timeIndex + incrOrDecr < 0) setTimeIndex(0);
    else if (timeIndex + incrOrDecr >= monthlyAverageSpeedData.length)
      setTimeIndex(monthlyAverageSpeedData.length - 1);
    else {
      setFormattedMonthlyAverageSpeedData({
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"],
        datasets: [
          {
            label: "Average Speed",
            data: monthlyAverageSpeedData[timeIndex + incrOrDecr]
              .averageSpeedArray,
            backgroundColor: barColors[0],
            barThickness: barThickness,
          },
        ],
      });
      setChosenTimeframe(monthlyAverageSpeedData[timeIndex + incrOrDecr].year);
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
              timeIndex >= dailyAverageSpeedData.length - 1) ||
            (selectedTimeframeType === "month" &&
              timeIndex >= weeklyAverageSpeedData.length - 1) ||
            (selectedTimeframeType === "year" &&
              timeIndex >= monthlyAverageSpeedData.length - 1)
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
