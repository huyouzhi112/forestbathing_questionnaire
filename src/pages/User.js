import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom-v5-compat";
import { TopbarNew, VStack, HStack, LineChart, BarChart } from "../core";
import GraphDataPicker from "../components/GraphDataPicker";
import {
  DownloadIcon,
  BackButtonIcon,
} from "../../public/asset/icons/Icons.jsx";
import Box from "@mui/material/Box";
import { styled } from "@mui/system";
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

const BackButtonRFIDBox = styled(Box)({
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
  alignContent: "center",
});

const User = ({ notificationsCount, setNotificationsCount }) => {
  const { rfid } = useParams();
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
  //temp test data
  const [totalMaps, setTotalMaps] = useState(89);
  const [videos, setVideos] = useState({
    "Algonquin Drive 1": 10,
    "Vieux Montréal 1": 6,
    "Aegean Islands": 17,
    "Grey County 2": 3,
    "Chicago 1, Michigan Avenue": 12,
    "Fredericton to YCC": 2,
    "Grey County 3": 2,
    "Grey County 4": 2,
    "Grey County 5": 1,
    "Grey County 6": 1,
    "Grey County 7": 2,
    "Arnprior": 4,
    "Chinatown 1": 2,
    "Chinatown 2": 1,
    "Atholville Lunch Stop": 4,
    "Granville Island": 70,
    "San Francisco 4": 10,
    "O'Leary Drive": 1,
    "Austria": 14,
    "Hiking Trails": 18,
    "San Francisco 2": 33,
    "Chicago 2, To the Art Institute": 4,
    "Country Inn": 1,
    "Charlottetown": 2,
    "Pyramids 1": 19,
    "Highway Rock Cuts": 14,
    "Stanley Park 1": 11,
    "UBC Vancouver": 10,
    "Sphinx 2": 26,
    "San Francisco 1": 18,
    "Zurich Bike Ride 1": 6,
    "Past Beddeck": 2,
    "Mt St Helens 2": 3,
    "Stanley Park 2": 8,
    "Cabot Trail 1": 8,
    "Queen St West 2": 2,
    "Green Lake 2": 1,
    "2 Montreal Parks": 3,
    "Montreal Streets": 1,
    "To Baddeck and the Bell Museum": 1,
    "Farmers Market North Bay": 2,
    "Amusement Park North Bay": 5,
    "Amalfi Drive 2": 1,
    "Eastern Canada": 16,
    "2 Shinto Shrines": 24,
    "Nice": 13,
    "Pont Jacques Cartier Bridge": 4,
    "Seattle Waterfront 1": 1,
    "Brockville": 1,
    "Paris 6": 7,
    "Bailieboro Fall Drive": 1,
    "New London > Seaview": 6,
    "Aragonese Castle 1": 2,
    "Akihabara 1": 14,
    "San Francisco 3": 4,
    "Assisi 1": 1,
    "North Near Edmundston": 1,
    "La Dune de Bouctouche": 5,
    "St John Reversing Falls": 2,
    "Portugal 1": 21,
    "Vieux Montréal 3": 7,
    "Zurich Bike Ride 4": 13,
    "Portugal 7": 13,
    "South Korea 4": 7,
    "Malpeque > Kensington": 4,
    "Fredericton 3": 1,
    "Portugal 3": 4,
    "South Korea 1": 4,
    "Seattle Waterfront 2": 5,
    "Naples Via Chiaia 1": 1,
    "South Korea 2": 1,
    "Pyramids 2": 6,
    "Paris 3": 7,
    "Vancouver 3 - Capilano": 10,
    "Vancouver 1": 20,
    "Portugal 6": 14,
    "Fredericton 1": 5,
    "O'Leary from Above": 5,
    "Cape Breton Highlands": 2,
    "Collingwood 2": 1,
    "Cloudy Bewdley": 3,
    "Paris 4": 4,
    "St Lawrence / St Laurent": 6,
    "Venice Canals 2": 2,
    "Venice Night Walk 3": 1,
    "Path of the Gods 2": 2,
    "Matera 2": 1,
    "Confederation Bridge": 1,
    "Herculaneum 1": 1,
    "Christmas Lights": 1,
    "Portugal 5": 2,
    "At the Ballgame": 2,
    "Glace Bay Museums": 4,
    "Skyline Trail": 1,
    "Lucca Wall": 1,
    "South Korea 3": 6,
    "Portugal 11": 1,
    "Florence 1": 1,
    "Aqueduct Park 1": 2,
    "Middlehead Trail": 3,
    "BANFF ALBERTA": 6,
    "MORAINE LAKE": 5,
    "LAKE LOUISE": 5,
    "TUNNEL MOUNTAIN TRAIL": 9,
    "Crests of Kennisis 2": 2,
    "Autumn Bike Ride": 1,
    "Portugal 2": 6,
    "Seattle Waterfront 3": 2,
    "South Korea 6": 4,
    "To Stanley Bridge": 2,
    "Portugal 4": 2,
    "Procida Bike Ride 2": 1,
    "Campbellton": 1,
    "Portugal 10": 3,
    "Autumn by the Water": 1,
    "Vieux Montréal 2": 2,
    "North of Meaford": 2,
    "Phoenician Steps 2": 1,
    "Green Lake 1": 3,
    "Nagoya Expressways": 10,
    "Fredericton 9": 5,
    "Niagara Drive": 2,
    "McDougall Mill Museum": 2,
    "Winter Trail Walk": 4,
    "Martin Goodman Trail 4": 1,
    "Toward Margaree": 1,
    "South toward Moncton": 1,
    "Tumwater Falls 2": 1,
    "Portofino 1": 4,
    "A Walk in Venice": 2,
    "Aqueduct Park 2": 2,
    "Autumn in High Park 1": 2,
    "Koreatown 1": 1,
    "Gravenhurst": 3,
    "Akihabara 2": 8,
    "Zurich Bike Ride 2": 5,
    "Through Moncton and South": 2,
    "Sermoneta 1": 1,
    "Naples Via Chiaia 2": 3,
    "Venice Night Walk 1": 3,
    "Sant Angelo 2": 2,
    "Paris 8": 3,
    "Paestum": 2,
    "Colosseum": 1,
    "Sphinx 1": 1,
    "Autumn in High Park 2": 2,
    "Paris 5": 5,
    "Philosopher's Walk": 2,
    "Portugal 9": 3,
    "Fall Colours Toronto": 2,
    "Afternoon in Niagara Falls": 3,
    "Island Ferry": 5,
    "Centre Island": 1,
    "Centreville": 1,
    "Hwy 30 to Cheticamp": 2,
    "Capri 1": 2,
    "Ward's Island": 1,
    "Sunset Park, North Bay": 1,
    "St Lawrence Market": 1,
    "Pitigliano 1": 1,
    "Sorrento 2": 2,
    "Seal Island Bridge": 2,
    "Amalfi Walk": 6,
    "Pompeii 2": 1,
    "Herculaneum 2": 1,
    "Perth 1": 1,
    "Canso Causeway": 1,
    "Fredericton 8": 1,
    "Zurich Bike Ride 3": 5,
    "Koreatown 2": 1,
    "Whycocomagh Bay": 1,
    "Campbellton Prov Border": 1,
    "North Central TCH, NS": 1,
    "At the Cottage": 1,
    "Ball's Falls": 1,
    "Roundhouse Park": 1,
    "Venice Canals 1": 2,
    "Burano": 5,
    "Paris 1": 3,
    "University of Toronto": 13,
    "To Hunter River": 6,
    "Fredericton 6": 1,
    "Paris 7": 5,
    "Kingsbrae Garden 1": 1,
    "Fredericton 5": 2,
    "Into Truro": 2,
    "Vancouver 2": 3,
    "Heritage Architecture Toronto": 1,
    "Fredericton 7": 1,
    "Queen St West 1": 1,
    "Uisge Ban Falls Trail": 1,
    "South Korea 5": 1,
    "Tumwater Falls 1": 5,
    "Kingsbrae Garden 2": 1,
    "Rivière Matapédia River": 1,
    "Meaford": 1,
    "Toward Truro": 1,
    "Kleinburg Sculpture": 1,
    "Bangkok Markets": 1,
    "Mt St Helens 1": 1,
    "South Korea 7": 1,
    "Mont Royal Park": 4,
    "Cabot Trail 2": 2,
    "Appian Way": 2,
    "Naples Waterfront 2": 1,
    "Crests of Kennisis 1": 1
});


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
  }, []);

  const cardGap = 40;

  return (
    <>
      <TopbarNew notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />

      <TopStrip>
        <BackButtonRFIDBox>
          <Link to="/users">
            <StyledBackButtonIcon />
          </Link>
          <div>
            <span
              style={{
                marginRight: "5px",
              }}
            >
              RFID:
            </span>
            <span
              style={{
                fontWeight: 400,
              }}
            >
              {rfid.slice(0, -3)}
            </span>
            <span>{rfid.slice(-3)}</span>
          </div>
        </BackButtonRFIDBox>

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
            {/* {dailyFavouriteVideosData.length > 0 && (
            <FavouriteVideosCard
              dailyFavouriteVideosData={dailyFavouriteVideosData}
            /> 
            
          )} */}
          <FavouriteVideosCard data={videos}/>
          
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
        justification="center"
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
          label: "Minutes played",
          data: dailyMinutesPlayedData[0].soloMinutesPlayedArray,
          backgroundColor: barColors[0],
          barThickness: barThickness,
        },
        // { //sample code if you want to display another dataset side by side on the bar graph
        //   label: "With Family",
        //   data: dailyMinutesPlayedData[0].withFamilyMinutesPlayedArray,
        //   backgroundColor: barColors[1],
        //   barThickness: barThickness,
        // },
      ],
    });

  const [
    formattedWeeklyMinutesPlayedData,
    setFormattedWeeklyMinutesPlayedData,
  ] = useState({
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Minutes played",
        data: weeklyMinutesPlayedData[0].soloMinutesPlayedArray,
        backgroundColor: barColors[0],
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
        label: "Minutes played",
        data: monthlyMinutesPlayedData[0].soloMinutesPlayedArray,
        backgroundColor: barColors[0],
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
            label: "Minutes played",
            data: dailyMinutesPlayedData[0].soloMinutesPlayedArray,
            backgroundColor: barColors[0],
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
            label: "Minutes played",
            data: weeklyMinutesPlayedData[0].soloMinutesPlayedArray,
            backgroundColor: barColors[0],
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
            label: "Minutes played",
            data: monthlyMinutesPlayedData[0].soloMinutesPlayedArray,
            backgroundColor: barColors[0],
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
            label: "Minutes played",
            data: dailyMinutesPlayedData[timeIndex + incrOrDecr]
              .soloMinutesPlayedArray,
            backgroundColor: barColors[0],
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
            label: "Minutes played",
            data: weeklyMinutesPlayedData[timeIndex + incrOrDecr]
              .soloMinutesPlayedArray,
            backgroundColor: barColors[0],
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
            label: "Minutes played",
            data: monthlyMinutesPlayedData[timeIndex + incrOrDecr]
              .soloMinutesPlayedArray,
            backgroundColor: barColors[0],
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

const FavouriteVideosCard = ({ data }) => {
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: "Video count",
        data: [],
        backgroundColor: [barColors[0], barColors[2]],
        barThickness: barThickness,
      },
    ],
  });
  useEffect(() => {
    let labels = Object.keys(data);
    let values = Object.values(data);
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
    setChartData({
      labels: newArrayLabel,
      datasets: [{
        label: "Video count",
        data: newArrayData,
        backgroundColor: [barColors[0], barColors[2]],
        barThickness: barThickness,
      }]
    });
  }, [data]); // process the data whenever 'data' prop changes
  const entriesToShow = 8;
  const adjustedHeight = (325 * (Object.keys(data).length +1) / entriesToShow).toFixed(0);

  return (
    <StyledBox style={{maxHeight: '400px', overflowY: 'auto'}}>
      
      <VStack
        alignment="center"
        style={{
          fontSize: "24px",
          fontWeight: "700",
          
        }}
      >
        <div style={{height: `${adjustedHeight}px`, width: '100%'}}>
          <BarChart
            chartData={chartData}
            chartOptions={{
              animation: false,
              maintainAspectRatio: false,
              responsive: true,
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
                title: {
                  text: 'Favourite Videos',
                  display: true,
                  align: 'center',
                  color: "#464255",
                  font:{
                    size: 24,
                    weight: 'bold',
                  }
                }
              },
            }}
          />
        </div>
      </VStack>
    </StyledBox>
  );
};

export default User;
