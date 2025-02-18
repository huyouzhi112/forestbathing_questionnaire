import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom-v5-compat";
import FUSAGE_REPORTS from "../backend/mockData/familyUsageReports";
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
import { COLORS, SearchBar, HStack, BarChart, VStack, LineChart } from "../core";

import GraphDataPicker from "../components/GraphDataPicker";
import { TopbarFam } from "../core/components/TopbarFam";
import { styled } from "@mui/system";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Grid from "@mui/material/Grid";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import UsageReportRow from "../components/UsageReportRow";
import UsageStatisticsReportRow from "../components/UsageStatisticsReportRow";
import UsageVideoReportRow from "../components/UsageVideoReportRow";
import {
  TriangleUpIcon as SortDescIcon,
  TriangleDownIcon as SortAscIcon,
} from "../../public/asset/icons/Icons.jsx";
import FilterSearchIcon from "../../public/asset/icons/filterSearch.svg";
import {
  DownloadIcon,
  LeftArrowIcon,
  RightArrowIcon,
  BackButtonIcon,
} from "../../public/asset/icons/Icons.jsx";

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

const StyledTabs = styled(Tabs)({
  "& .MuiTabs-indicator": {
    backgroundColor: COLORS.ADMIN_GREEN,
    height: "3px",
  },
});

const StyledTab = styled(Tab)({
  "&.Mui-selected": {
    color: COLORS.ADMIN_GREEN,
    fontWeight: 800,
  },

  "&:focus": {
    outline: "none",
  },

  textTransform: "none",
  color: COLORS.BLACK,
  fontFamily:
    '"Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", "sans-serif"',
  fontSize: "20px",
  fontWeight: 600,

  width: "115px",
});

const DownloadButtonStrip = styled(Box)({
  display: "flex",
  justifyContent: "flex-end",
  alignItems: "center",

  marginRight: `${overallLeftRightMargin}px`,
});

const DownloadButtonBox = styled(Box)({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",

  color: "#237171",
  fontSize: "15px",
  fontWeight: 700,
  textDecoration: "underline",
  textDecorationThickness: "0px",
  textUnderlineOffset: "1px",

  gap: "5px",

  svg: {
    width: "20px",
    height: "20px",
  },

  "&:hover": {
    textDecoration: "none",
    cursor: "pointer",
  },
});

const FilterButton = styled(Box)({
  width: "59px",
  height: "32px",
  backgroundColor: "#F6F9FC",
  border: "1px solid #B9BDBC",
  borderRadius: "12px",

  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "5px",

  color: "#4C4C4C",
  fontFamily:
    '"Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", "sans-serif"',
  fontSize: "12px",
  fontWeight: 400,

  svg: {
    width: "16px",
    height: "16px",
  },

  "&:hover": {
    backgroundColor: "transparent",
    cursor: "pointer",
  },
});

const StyledCell = styled(Grid)({
  padding: "0 !important",
});

const StyledBox = styled(Box)({
  color: "#8898AA",
  fontSize: "12px",
  fontWeight: 700,
  textAlign: "center",
});

const CardBox = styled(Box)({
  width: "500px",

  boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
  borderRadius: "11px",
  borderTop: "1px solid #0000001A",

  padding: "40px",
});

const SortingBox = styled(Box)({
  color: "#8898AA",
  fontSize: "12px",
  fontWeight: 700,
  textAlign: "center",

  svg: {
    width: "22px",
    height: "14px",
    fill: "#8898AA",
    paddingTop: "2px",
    marginLeft: "-4px",
  },

  display: "flex",
  justifyContent: "center",
  alignItems: "center",

  textDecoration: "underline",
  textDecorationColor: "transparent",
  transition: "text-decoration-color 0.3s ease-in-out",
  "&:hover": {
    cursor: "pointer",
    textDecorationColor: "#8898AA",
  },
});

const StyledPagination = styled(Pagination)({
  "& .MuiPaginationItem-root": {
    fontFamily:
      '"Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", "sans-serif"',
    fontSize: "12px",
    fontWeight: 600,
    color: "#4C4C4C",
    backgroundColor: "#E6E6E6",

    minWidth: "20px",
    height: "20px",
    borderRadius: "50%",
  },
  "& .Mui-selected": {
    color: "#FFFFFF",
    backgroundColor: "#63BEB2 !important",
  },
  "& .MuiPaginationItem-previousNext": {
    backgroundColor: "transparent",
  },
});

const BarChartTimeframeSelector = styled(Select)({});

const PrevPageButton = () => {
  return "Previous page";
};

const NextPageButton = () => {
  return "Next page";
};

const FamilyUser = ({ notificationsCount, setNotificationsCount }) => {
  const { rfid } = useParams();
  const [selectedTab, setSelectedTab] = useState(0);
  const [usageReports, setUsageReports] = useState([]);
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

  const onChangeTab = (e, newTabValue) => {
    e.preventDefault();

    setSelectedTab(newTabValue);
  };

  useEffect(() => {
    //TODO: fetch data from backend and use useEffect to set the states
    setUsageReports(FUSAGE_REPORTS.sort((a, b) => a.startTime - b.startTime));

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
  }, [
    usageReports,
  ]);

  const cardGap = 40;

  return (
    <>
      <TopbarFam notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
      <TopStrip>

        <BackButtonRFIDBox>
          <Link to="/family/users">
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

        <StyledTabs
          value={selectedTab}
          onChange={onChangeTab}
          centered
          style={{ backgroundColor: COLORS.WHITE }}
        >
          <StyledTab label="Usage" />
          <StyledTab label="Report" />
        </StyledTabs>
        <StyledDownloadIcon />

      </TopStrip>


      {selectedTab === 0 && (
        <ReportTab usageReportsState={[usageReports, setUsageReports]} />
      )}
      {selectedTab === 1 && (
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
            {speedAnalysisData.length > 0 && (
              <SpeedAnalysisCard speedAnalysisData={speedAnalysisData} />
            )}
            {dailyMinutesPlayedData.length > 0 &&
              weeklyMinutesPlayedData.length > 0 &&
              monthlyMinutesPlayedData.length > 0 && (
                <MinutesPlayedCard
                  dailyMinutesPlayedData={dailyMinutesPlayedData}
                  weeklyMinutesPlayedData={weeklyMinutesPlayedData}
                  monthlyMinutesPlayedData={monthlyMinutesPlayedData}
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

          <HStack
            alignment="center"
            justification="center"
            style={{
              width: "100%",
              gap: `${cardGap}px`,
            }}
          >
            {dailyFavouriteVideosData.length > 0 && (
              <FavouriteVideosCard
                dailyFavouriteVideosData={dailyFavouriteVideosData}
              />
            )}
          </HStack>
        </VStack>
      )}
    </>
  );
};

const ReportTab = ({ usageReportsState }) => {
  const [usageReports, setUsageReports] = usageReportsState;
  const [sortedByStartTimeAsc, setSortByStartTimeAsc] = useState(true);
  const [page, setPage] = useState(1);
  const maxReportsPerPage = 5; //TODO: make this dynamic for responsiveness
  const [searchTerm, setSearchTerm] = useState("");

  const onSortReportsByStartTime = () => {
    if (sortedByStartTimeAsc) {
      setUsageReports(usageReports.sort((a, b) => b.startTime - a.startTime));
    } else {
      setUsageReports(usageReports.sort((a, b) => a.startTime - b.startTime));
    }
    setSortByStartTimeAsc(!sortedByStartTimeAsc);
  };

  const onChangePage = (e, newPage) => {
    e.preventDefault();
    setPage(newPage);
  };

  return (
    <Box
      sx={{
        padding: "25px 1px 40px 1px !important",
        margin: `20px ${overallLeftRightMargin}px 25px ${overallLeftRightMargin}px`,
        boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
        borderRadius: "11px",
        borderTop: "1px solid #0000001A",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <HStack
        style={{
          width: "95%",
          gap: "20px",
          margin: "0 20px",
        }}
      >
        <SearchBar
          placeholder="Search by User ID, Unit ID, or Video Title"
          onSearchTermChange={setSearchTerm}
        />

        <FilterButton>
          <FilterSearchIcon />
          Filter
        </FilterButton>
      </HStack>

      <Grid className="table-grid-container" container direction="column">
        <Grid
          className="row-grid-container"
          container
          columns={15}
          sx={{
            height: "50px",
            backgroundColor: "#F6F9FC",
            justifyContent: "space-evenly",
            alignItems: "center",
            margin: 0,
            width: "100%",
          }}
        >
          <StyledCell item xs={1}>
            <StyledBox>Unit ID</StyledBox>
          </StyledCell>
          <StyledCell item xs={1}>
            <StyledBox>User ID</StyledBox>
          </StyledCell>
          <StyledCell item xs={1}>
            <StyledBox>Video Title</StyledBox>
          </StyledCell>
          <StyledCell item xs={2}>
            <SortingBox onClick={() => onSortReportsByStartTime()}>
              Start Time
              {sortedByStartTimeAsc ? <SortAscIcon /> : <SortDescIcon />}
            </SortingBox>
          </StyledCell>
          <StyledCell item xs={1}>
            <StyledBox>Pedals</StyledBox>
          </StyledCell>
          <StyledCell item xs={2}>
            <StyledBox>Time Pedalling</StyledBox>
          </StyledCell>
          <StyledCell item xs={1}>
            <StyledBox>Duration</StyledBox>
          </StyledCell>
          <StyledCell item xs={2}>
            <StyledBox>Pedals Per Minute</StyledBox>
          </StyledCell>
          <StyledCell item xs={2}>
            <StyledBox>Total Distance (km)</StyledBox>
          </StyledCell>
          <StyledCell item xs={2}>
            <StyledBox>Video Playthrough</StyledBox>
          </StyledCell>
        </Grid>

        {usageReports &&
          usageReports
            .slice((page - 1) * maxReportsPerPage, page * maxReportsPerPage)
            .map((report) => <UsageReportRow report={report} />)}
      </Grid>

      <StyledPagination
        count={Math.ceil(usageReports.length / maxReportsPerPage)}
        page={page}
        onChange={onChangePage}
        renderItem={(item) => (
          <PaginationItem
            slots={{ previous: PrevPageButton, next: NextPageButton }}
            {...item}
            sx={{
              "&:focus": {
                outline: "none",
              },
            }}
          />
        )}
      />
    </Box>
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
    <CardBox>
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
    </CardBox>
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
    <CardBox>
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
    </CardBox>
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
    <CardBox>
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
    </CardBox>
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
    <CardBox>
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
    </CardBox>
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
    <CardBox>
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
    </CardBox>
  );
};


export default FamilyUser;
