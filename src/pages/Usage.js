import React, { useState, useEffect } from "react";
import USAGE_REPORTS from "../backend/mockData/usageReports";
import HOURLY_STATS from "../backend/mockData/statistics/hourlyData";
import DAILY_STATS from "../backend/mockData/statistics/dailyData";
import WEEKLY_STATS from "../backend/mockData/statistics/weeklyData";
import MONTHLY_STATS from "../backend/mockData/statistics/monthlyData";
import QUARTERLY_STATS from "../backend/mockData/statistics/quarterlyData";
import FAV_VIDEOS_USER_DATA from "../backend/mockData/videos/favouriteVideoUserData";
import HOURLY_FAV_VIDEOS from "../backend/mockData/videos/favourite_video_graph_data/hourlyData";
import DAILY_FAV_VIDEOS from "../backend/mockData/videos/favourite_video_graph_data/dailyData";
import WEEKLY_FAV_VIDEOS from "../backend/mockData/videos/favourite_video_graph_data/weeklyData";
import MONTHLY_FAV_VIDEOS from "../backend/mockData/videos/favourite_video_graph_data/monthlyData";
import QUARTERLY_FAV_VIDEOS from "../backend/mockData/videos/favourite_video_graph_data/quarterlyData";
import { COLORS, TopbarNew, SearchBar, HStack, BarChart } from "../core";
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
} from "../../public/asset/icons/Icons.jsx";

const overallLeftRightMargin = 40;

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

const Usage = ({ notificationsCount, setNotificationsCount }) => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [usageReports, setUsageReports] = useState([]);
  const [hourlyStats, setHourlyStats] = useState([]);
  const [dailyStats, setDailyStats] = useState([]);
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [quarterlyStats, setQuarterlyStats] = useState([]);
  const [favouriteVideosUserData, setFavouriteVideosUserData] = useState([]);
  const [hourFavouriteVideosGraphData, setHourFavouriteVideosGraphData] =
    useState([]);
  const [todayFavouriteVideosGraphData, setTodayFavouriteVideosGraphData] =
    useState([]);
  const [weekFavouriteVideosGraphData, setWeekFavouriteVideosGraphData] =
    useState([]);
  const [monthFavouriteVideosGraphData, setMonthFavouriteVideosGraphData] =
    useState([]);
  const [quarterFavouriteVideosGraphData, setQuarterFavouriteVideosGraphData] =
    useState([]);

  const onChangeTab = (e, newTabValue) => {
    e.preventDefault();

    setSelectedTab(newTabValue);
  };

  useEffect(() => {
    //TODO: fetch data from backend and use useEffect to set the states
    setUsageReports(USAGE_REPORTS.sort((a, b) => a.startTime - b.startTime));
    setHourlyStats(HOURLY_STATS.sort((a, b) => a.date - b.date));
    setDailyStats(
      DAILY_STATS.sort((a, b) => a.weekStartDate - b.weekStartDate)
    );
    setWeeklyStats(
      WEEKLY_STATS.sort((a, b) => a.monthStartDate - b.monthStartDate)
    );
    setMonthlyStats(
      MONTHLY_STATS.sort((a, b) => a.yearStartDate - b.yearStartDate)
    );
    setQuarterlyStats(
      QUARTERLY_STATS.sort((a, b) => a.yearStartDate - b.yearStartDate)
    );
    setFavouriteVideosUserData(
      FAV_VIDEOS_USER_DATA.sort((a, b) => {
        if (a.favouriteVideoName === b.favouriteVideoName) {
          if (a.timePlayed >= b.timePlayed) {
            return -1;
          } else {
            return 1;
          }
        } else {
          return 0;
        }
      })
    );
    setHourFavouriteVideosGraphData(
      HOURLY_FAV_VIDEOS.sort((a, b) => {
        if (a.favouriteVideoName === b.favouriteVideoName) {
          if (a.timePlayed >= b.timePlayed) {
            return -1;
          } else {
            return 1;
          }
        } else {
          return 0;
        }
      })
    );
    setTodayFavouriteVideosGraphData(
      DAILY_FAV_VIDEOS.sort((a, b) => {
        if (a.favouriteVideoName === b.favouriteVideoName) {
          if (a.timePlayed >= b.timePlayed) {
            return -1;
          } else {
            return 1;
          }
        } else {
          return 0;
        }
      })
    );
    setWeekFavouriteVideosGraphData(
      WEEKLY_FAV_VIDEOS.sort((a, b) => {
        if (a.favouriteVideoName === b.favouriteVideoName) {
          if (a.timePlayed >= b.timePlayed) {
            return -1;
          } else {
            return 1;
          }
        } else {
          return 0;
        }
      })
    );
    setMonthFavouriteVideosGraphData(
      MONTHLY_FAV_VIDEOS.sort((a, b) => {
        if (a.favouriteVideoName === b.favouriteVideoName) {
          if (a.timePlayed >= b.timePlayed) {
            return -1;
          } else {
            return 1;
          }
        } else {
          return 0;
        }
      })
    );
    setQuarterFavouriteVideosGraphData(
      QUARTERLY_FAV_VIDEOS.sort((a, b) => {
        if (a.favouriteVideoName === b.favouriteVideoName) {
          if (a.timePlayed >= b.timePlayed) {
            return -1;
          } else {
            return 1;
          }
        } else {
          return 0;
        }
      })
    );
  }, [
    usageReports,
    hourlyStats,
    dailyStats,
    weeklyStats,
    monthlyStats,
    quarterlyStats,
    favouriteVideosUserData,
    hourFavouriteVideosGraphData,
    todayFavouriteVideosGraphData,
    weekFavouriteVideosGraphData,
    monthFavouriteVideosGraphData,
    quarterFavouriteVideosGraphData,
  ]);

  return (
    <>
      <TopbarNew notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />

      <StyledTabs
        value={selectedTab}
        onChange={onChangeTab}
        centered
        style={{ backgroundColor: COLORS.WHITE }}
      >
        <StyledTab label="Report" />
        <StyledTab label="Statistics" />
        <StyledTab label="Videos" />
      </StyledTabs>

      <DownloadButtonStrip>
        <DownloadButtonBox>
          Download
          <DownloadIcon
            style={{
              width: "20px",
              height: "20px",
            }}
          />
        </DownloadButtonBox>
      </DownloadButtonStrip>

      {selectedTab === 0 && (
        <ReportTab usageReportsState={[usageReports, setUsageReports]} />
      )}
      {selectedTab === 1 && (
        <StatisticsTab
          usageReportsState={[usageReports, setUsageReports]}
          hourlyStatsState={[hourlyStats, setHourlyStats]}
          dailyStatsState={[dailyStats, setDailyStats]}
          weeklyStatsState={[weeklyStats, setWeeklyStats]}
          monthlyStatsState={[monthlyStats, setMonthlyStats]}
          quarterlyStatsState={[quarterlyStats, setQuarterlyStats]}
        />
      )}
      {selectedTab === 2 && (
        <VideosTab
          favouriteVideosUserDataState={[
            favouriteVideosUserData,
            setFavouriteVideosUserData,
          ]}
          hourFavouriteVideosGraphDataState={[
            hourFavouriteVideosGraphData,
            setHourFavouriteVideosGraphData,
          ]}
          todayFavouriteVideosGraphDataState={[
            todayFavouriteVideosGraphData,
            setTodayFavouriteVideosGraphData,
          ]}
          weekFavouriteVideosGraphDataState={[
            weekFavouriteVideosGraphData,
            setWeekFavouriteVideosGraphData,
          ]}
          monthFavouriteVideosGraphDataState={[
            monthFavouriteVideosGraphData,
            setMonthFavouriteVideosGraphData,
          ]}
          quarterFavouriteVideosGraphDataState={[
            quarterFavouriteVideosGraphData,
            setQuarterFavouriteVideosGraphData,
          ]}
        />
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

const StatisticsTab = ({
  usageReportsState,
  hourlyStatsState,
  dailyStatsState,
  weeklyStatsState,
  monthlyStatsState,
  quarterlyStatsState,
}) => {
  const [usageReports, setUsageReports] = usageReportsState;
  const [sortedByStartTimeAsc, setSortByStartTimeAsc] = useState(true);
  const [page, setPage] = useState(1);
  const maxReportsPerPage = 4; //TODO: make this dynamic for responsiveness

  const barColors = ["#63BEB2", "#FFDE88"];
  const barThickness = 16;

  const [hourlyStats, setHourlyStats] = hourlyStatsState; //Assume sorted by date
  const [currentDayIdx, setCurrentDayIdx] = useState(0);
  const [formattedHourlyStats, setFormattedHourlyStats] = useState({
    labels: [
      "12AM",
      "2AM",
      "4AM",
      "6AM",
      "8AM",
      "10AM",
      "12PM",
      "2PM",
      "4PM",
      "6PM",
      "8PM",
      "10PM",
    ],
    datasets: [
      {
        label: "Distance Travelled",
        data: hourlyStats[0].totalDistanceTravelledArray,
        backgroundColor: barColors,
        barThickness: barThickness,
      },
    ],
  });

  const [dailyStats, setDailyStats] = dailyStatsState; //Assume sorted by weekStartDate
  const [currentWeekIdx, setCurrentWeekIdx] = useState(0);
  const [formattedDailyStats, setFormattedDailyStats] = useState({
    labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [
      {
        label: "Distance Travelled",
        data: dailyStats[0].totalDistanceTravelledArray,
        backgroundColor: barColors,
        barThickness: barThickness,
      },
    ],
  });

  const [weeklyStats, setWeeklyStats] = weeklyStatsState; //Assume sorted by monthStartDate
  const [currentMonthIdx, setCurrentMonthIdx] = useState(0);
  const [formattedWeeklyStats, setFormattedWeeklyStats] = useState({
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Distance Travelled",
        data: weeklyStats[0].totalDistanceTravelledArray,
        backgroundColor: barColors,
        barThickness: barThickness,
      },
    ],
  });

  const [currentYearIdx, setCurrentYearIdx] = useState(0);

  const [monthlyStats, setMonthlyStats] = monthlyStatsState; //Assume sorted by yearStartDate
  const [formattedMonthlyStats, setFormattedMonthlyStats] = useState({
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
        label: "Distance Travelled",
        data: monthlyStats[0].totalDistanceTravelledArray,
        backgroundColor: barColors,
        barThickness: barThickness,
      },
    ],
  });

  const [quarterlyStats, setQuarterlyStats] = quarterlyStatsState; //Assume sorted by yearStartDate
  const [formattedQuarterlyStats, setFormattedQuarterlyStats] = useState({
    labels: ["Q1", "Q2", "Q3", "Q4"],
    datasets: [
      {
        label: "Distance Travelled",
        data: quarterlyStats[0].totalDistanceTravelledArray,
        backgroundColor: barColors,
        barThickness: barThickness,
      },
    ],
  });

  const [barChartTimeframe, setBarChartTimeframe] = useState("Daily");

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

  const onChangeDay = (e, nextDay) => {
    e.preventDefault();

    let newCurrentDayIdx = currentDayIdx;
    if (nextDay) {
      if (currentDayIdx + 1 < hourlyStats.length) {
        newCurrentDayIdx = currentDayIdx + 1;
      }
    } else {
      if (currentDayIdx - 1 >= 0) {
        newCurrentDayIdx = currentDayIdx - 1;
      }
    }

    setFormattedHourlyStats((prev) => ({
      ...prev,
      datasets: [
        {
          ...prev.datasets[0],
          data: hourlyStats[newCurrentDayIdx].totalDistanceTravelledArray,
        },
      ],
    }));
    setCurrentDayIdx(newCurrentDayIdx);
  };

  const onChangeWeek = (e, nextWeek) => {
    e.preventDefault();

    let newCurrentWeekIdx = currentWeekIdx;
    if (nextWeek) {
      if (currentWeekIdx + 1 < dailyStats.length) {
        newCurrentWeekIdx = currentWeekIdx + 1;
      }
    } else {
      if (currentWeekIdx - 1 >= 0) {
        newCurrentWeekIdx = currentWeekIdx - 1;
      }
    }

    setFormattedDailyStats((prev) => ({
      ...prev,
      datasets: [
        {
          ...prev.datasets[0],
          data: dailyStats[newCurrentWeekIdx].totalDistanceTravelledArray,
        },
      ],
    }));
    setCurrentWeekIdx(newCurrentWeekIdx);
  };

  const onChangeMonth = (e, nextMonth) => {
    e.preventDefault();

    let newCurrentMonthIdx = currentMonthIdx;
    if (nextMonth) {
      if (currentMonthIdx + 1 < weeklyStats.length) {
        newCurrentMonthIdx = currentMonthIdx + 1;
      }
    } else {
      if (currentMonthIdx - 1 >= 0) {
        newCurrentMonthIdx = currentMonthIdx - 1;
      }
    }

    setFormattedWeeklyStats((prev) => ({
      ...prev,
      datasets: [
        {
          ...prev.datasets[0],
          data: weeklyStats[newCurrentMonthIdx].totalDistanceTravelledArray,
        },
      ],
    }));
    setCurrentMonthIdx(newCurrentMonthIdx);
  };

  const onChangeYear = (e, nextYear, isQuarterly) => {
    e.preventDefault();

    let newCurrentYearIdx = currentYearIdx;
    if (nextYear) {
      if (
        currentYearIdx + 1 <
        (isQuarterly ? quarterlyStats.length : monthlyStats.length)
      ) {
        newCurrentYearIdx = currentYearIdx + 1;
      }
    } else {
      if (currentYearIdx - 1 >= 0) {
        newCurrentYearIdx = currentYearIdx - 1;
      }
    }

    if (isQuarterly) {
      setFormattedQuarterlyStats((prev) => ({
        ...prev,
        datasets: [
          {
            ...prev.datasets[0],
            data: quarterlyStats[newCurrentYearIdx].totalDistanceTravelledArray,
          },
        ],
      }));
    } else {
      setFormattedMonthlyStats((prev) => ({
        ...prev,
        datasets: [
          {
            ...prev.datasets[0],
            data: monthlyStats[newCurrentYearIdx].totalDistanceTravelledArray,
          },
        ],
      }));
    }
    setCurrentYearIdx(newCurrentYearIdx);
  };

  const onChangeBarChartTimeframe = (e) => {
    e.preventDefault();

    //Reset all the indices
    setCurrentDayIdx(0);
    setCurrentWeekIdx(0);
    setCurrentMonthIdx(0);
    setCurrentYearIdx(0);

    setBarChartTimeframe(e.target.value);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        margin: "30px 40px",
      }}
    >
      <Box
        className="statistics-graph-box"
        sx={{
          width: "45%",
          padding: "25px !important",
          boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
          borderRadius: "11px",
          borderTop: "1px solid #0000001A",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontSize: "24px",
          fontWeight: "700",
          color: "#32325D",
        }}
      >
        <HStack
          justification="space-around"
          alignment="center"
          style={{
            width: "100%",
            fontSize: "24px",
            fontWeight: "700",
            color: "#464255",
          }}
        >
          Distance Travelled
          <BarChartTimeframeSelector
            value={barChartTimeframe}
            sx={{
              border: "1px dashed #B9BBBD",
              transition: "border 0.3s",
              "&:hover": {
                border: "1px dashed #464255",
              },
              "&:focus": {
                border: "1px dashed #464255",
              },
            }}
            onChange={onChangeBarChartTimeframe}
            inputProps={{ "aria-label": "Without label" }}
            displayEmpty
          >
            <MenuItem value={"Hourly"}>Hourly</MenuItem>
            <MenuItem value={"Daily"} default>
              Daily
            </MenuItem>
            <MenuItem value={"Weekly"}>Weekly</MenuItem>
            <MenuItem value={"Monthly"}>Monthly</MenuItem>
            <MenuItem value={"Quarterly"}>Quarterly</MenuItem>
          </BarChartTimeframeSelector>
        </HStack>

        <div
          className="bar-chart-container"
          style={{
            width: "100%",
            padding: "0 20px",
            position: "relative",
          }}
        >
          <BarChart
            chartData={
              (barChartTimeframe === "Hourly" && formattedHourlyStats) ||
              (barChartTimeframe === "Daily" && formattedDailyStats) ||
              (barChartTimeframe === "Weekly" && formattedWeeklyStats) ||
              (barChartTimeframe === "Monthly" && formattedMonthlyStats) ||
              (barChartTimeframe === "Quarterly" && formattedQuarterlyStats)
            }
            chartOptions={{
              scales: {
                x: {
                  grid: {
                    display: false,
                  },
                  ticks: {
                    padding: 10,
                  },
                },
                y: {
                  ticks: {
                    stepSize: 20,
                    callback: (label, index, labels) => {
                      if (index === labels.length - 1) {
                        return `${label}(KM)`;
                      }
                      return label;
                    },
                    padding: 10,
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
          <LeftArrowIcon
            style={{
              position: "absolute",
              top: "90%",
              left: "1rem",
              width: "14px",
              height: "14px",
              padding: "2px",
              borderRadius: "50%",
              fill: "#4C4C4C",
              backgroundColor: "#E6E6E6",
              cursor:
                (barChartTimeframe === "Hourly" && currentDayIdx === 0) ||
                  (barChartTimeframe === "Daily" && currentWeekIdx === 0) ||
                  (barChartTimeframe === "Weekly" && currentMonthIdx === 0) ||
                  (barChartTimeframe === "Monthly" && currentYearIdx === 0) ||
                  (barChartTimeframe === "Quarterly" && currentYearIdx === 0)
                  ? "auto"
                  : "pointer",
              opacity:
                (barChartTimeframe === "Hourly" && currentDayIdx === 0) ||
                  (barChartTimeframe === "Daily" && currentWeekIdx === 0) ||
                  (barChartTimeframe === "Weekly" && currentMonthIdx === 0) ||
                  (barChartTimeframe === "Monthly" && currentYearIdx === 0) ||
                  (barChartTimeframe === "Quarterly" && currentYearIdx === 0)
                  ? 0.5
                  : 1,
            }}
            onClick={
              (barChartTimeframe === "Hourly" &&
                ((e) => onChangeDay(e, false))) ||
              (barChartTimeframe === "Daily" &&
                ((e) => onChangeWeek(e, false))) ||
              (barChartTimeframe === "Weekly" &&
                ((e) => onChangeMonth(e, false))) ||
              (barChartTimeframe === "Monthly" &&
                ((e) => onChangeYear(e, false, false))) ||
              (barChartTimeframe === "Quarterly" &&
                ((e) => onChangeYear(e, false, true)))
            }
          />
          <RightArrowIcon
            style={{
              position: "absolute",
              top: "90%",
              right: "0.5rem",
              width: "14px",
              height: "14px",
              padding: "2px",
              borderRadius: "50%",
              fill: "#4C4C4C",
              backgroundColor: "#E6E6E6",
              cursor:
                (barChartTimeframe === "Hourly" &&
                  currentDayIdx >= hourlyStats.length - 1) ||
                  (barChartTimeframe === "Daily" &&
                    currentWeekIdx >= dailyStats.length - 1) ||
                  (barChartTimeframe === "Weekly" &&
                    currentMonthIdx >= weeklyStats.length - 1) ||
                  (barChartTimeframe === "Monthly" &&
                    currentYearIdx >= monthlyStats.length - 1) ||
                  (barChartTimeframe === "Quarterly" &&
                    currentYearIdx >= quarterlyStats.length - 1)
                  ? "auto"
                  : "pointer",
              opacity:
                (barChartTimeframe === "Hourly" &&
                  currentDayIdx >= hourlyStats.length - 1) ||
                  (barChartTimeframe === "Daily" &&
                    currentWeekIdx >= dailyStats.length - 1) ||
                  (barChartTimeframe === "Weekly" &&
                    currentMonthIdx >= weeklyStats.length - 1) ||
                  (barChartTimeframe === "Monthly" &&
                    currentYearIdx >= monthlyStats.length - 1) ||
                  (barChartTimeframe === "Quarterly" &&
                    currentYearIdx >= quarterlyStats.length - 1)
                  ? 0.5
                  : 1,
            }}
            onClick={
              (barChartTimeframe === "Hourly" &&
                ((e) => onChangeDay(e, true))) ||
              (barChartTimeframe === "Daily" &&
                ((e) => onChangeWeek(e, true))) ||
              (barChartTimeframe === "Weekly" &&
                ((e) => onChangeMonth(e, true))) ||
              (barChartTimeframe === "Monthly" &&
                ((e) => onChangeYear(e, true, true))) ||
              (barChartTimeframe === "Quarterly" &&
                ((e) => onChangeYear(e, true, true)))
            }
          />
        </div>
      </Box>

      <Box
        className="statistics-table-box"
        sx={{
          width: "45%",
          padding: "25px 1px 25px 1px !important",
          boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
          borderRadius: "11px",
          borderTop: "1px solid #0000001A",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontSize: "24px",
          fontWeight: "700",
          color: "#32325D",
        }}
      >
        Total Usage Report
        <Grid
          className="table-grid-container"
          container
          direction="column"
          sx={{
            marginTop: "15px",
          }}
        >
          <Grid
            className="row-grid-container"
            container
            columns={3}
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
              <SortingBox onClick={() => onSortReportsByStartTime()}>
                Date
                {sortedByStartTimeAsc ? <SortAscIcon /> : <SortDescIcon />}
              </SortingBox>
            </StyledCell>
          </Grid>

          {usageReports &&
            usageReports
              .slice((page - 1) * maxReportsPerPage, page * maxReportsPerPage)
              .map((report) => <UsageStatisticsReportRow report={report} />)}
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
    </div>
  );
};

const VideosTab = ({
  favouriteVideosUserDataState,
  hourFavouriteVideosGraphDataState,
  todayFavouriteVideosGraphDataState,
  weekFavouriteVideosGraphDataState,
  monthFavouriteVideosGraphDataState,
  quarterFavouriteVideosGraphDataState,
}) => {
  const [favouriteVideosUserData, setFavouriteVideosUserData] =
    favouriteVideosUserDataState;
  const [page, setPage] = useState(1);
  const maxReportsPerPage = 4; //TODO: make this dynamic for responsiveness

  const barColors = ["#63BEB2", "#FFDE88"];
  const barThickness = 16;

  const [hourFavouriteVideosGraphData, setHourFavouriteVideosGraphData] =
    hourFavouriteVideosGraphDataState;
  const [todayFavouriteVideosGraphData, setTodayFavouriteVideosGraphData] =
    todayFavouriteVideosGraphDataState;
  const [weekFavouriteVideosGraphData, setWeekFavouriteVideosGraphData] =
    weekFavouriteVideosGraphDataState;
  const [monthFavouriteVideosGraphData, setMonthFavouriteVideosGraphData] =
    monthFavouriteVideosGraphDataState;
  const [quarterFavouriteVideosGraphData, setQuarterFavouriteVideosGraphData] =
    quarterFavouriteVideosGraphDataState;
  const [
    formattedFavouriteVideosGraphData,
    setFormattedFavouriteVideosGraphData,
  ] = useState({
    labels: todayFavouriteVideosGraphData.map(
      (video) => video.favouriteVideoName
    ),
    datasets: [
      {
        label: "Time Played",
        data: todayFavouriteVideosGraphData.map((video) => video.timePlayed),
        backgroundColor: barColors,
        barThickness: barThickness,
      },
    ],
  });

  const [barChartTimeframe, setBarChartTimeframe] = useState("Daily");

  const onChangePage = (e, newPage) => {
    e.preventDefault();
    setPage(newPage);
  };

  const onChangeBarChartTimeframe = (e) => {
    e.preventDefault();

    switch (e.target.value) {
      case "Hourly":
        setFormattedFavouriteVideosGraphData((prev) => ({
          labels: hourFavouriteVideosGraphData.map(
            (video) => video.favouriteVideoName
          ),
          datasets: [
            {
              ...prev.datasets[0],
              data: hourFavouriteVideosGraphData.map(
                (video) => video.timePlayed
              ),
            },
          ],
        }));
        break;

      case "Daily":
        setFormattedFavouriteVideosGraphData((prev) => ({
          labels: todayFavouriteVideosGraphData.map(
            (video) => video.favouriteVideoName
          ),
          datasets: [
            {
              ...prev.datasets[0],
              data: todayFavouriteVideosGraphData.map(
                (video) => video.timePlayed
              ),
            },
          ],
        }));
        break;

      case "Weekly":
        setFormattedFavouriteVideosGraphData((prev) => ({
          labels: weekFavouriteVideosGraphData.map(
            (video) => video.favouriteVideoName
          ),
          datasets: [
            {
              ...prev.datasets[0],
              data: weekFavouriteVideosGraphData.map(
                (video) => video.timePlayed
              ),
            },
          ],
        }));
        break;

      case "Monthly":
        setFormattedFavouriteVideosGraphData((prev) => ({
          labels: monthFavouriteVideosGraphData.map(
            (video) => video.favouriteVideoName
          ),
          datasets: [
            {
              ...prev.datasets[0],
              data: monthFavouriteVideosGraphData.map(
                (video) => video.timePlayed
              ),
            },
          ],
        }));
        break;

      case "Quarterly":
        setFormattedFavouriteVideosGraphData((prev) => ({
          labels: quarterFavouriteVideosGraphData.map(
            (video) => video.favouriteVideoName
          ),
          datasets: [
            {
              ...prev.datasets[0],
              data: quarterFavouriteVideosGraphData.map(
                (video) => video.timePlayed
              ),
            },
          ],
        }));
        break;
    }

    setBarChartTimeframe(e.target.value);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        margin: "30px 40px",
      }}
    >
      <Box
        className="statistics-graph-box"
        sx={{
          width: "45%",
          padding: "25px 25px 7px 25px !important",
          boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
          borderRadius: "11px",
          borderTop: "1px solid #0000001A",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          fontSize: "24px",
          fontWeight: "700",
          color: "#32325D",
        }}
      >
        <HStack
          justification="space-around"
          alignment="center"
          style={{
            width: "100%",
            fontSize: "24px",
            fontWeight: "700",
            color: "#464255",
          }}
        >
          Favorite Videos
          <BarChartTimeframeSelector
            value={barChartTimeframe}
            sx={{
              border: "1px dashed #B9BBBD",
              transition: "border 0.3s",
              "&:hover": {
                border: "1px dashed #464255",
              },
              "&:focus": {
                border: "1px dashed #464255",
              },
            }}
            onChange={onChangeBarChartTimeframe}
            inputProps={{ "aria-label": "Without label" }}
            displayEmpty
          >
            <MenuItem value={"Hourly"}>Hourly</MenuItem>
            <MenuItem value={"Daily"} default>
              Daily
            </MenuItem>
            <MenuItem value={"Weekly"}>Weekly</MenuItem>
            <MenuItem value={"Monthly"}>Monthly</MenuItem>
            <MenuItem value={"Quarterly"}>Quarterly</MenuItem>
          </BarChartTimeframeSelector>
        </HStack>

        <BarChart
          chartData={formattedFavouriteVideosGraphData}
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
      </Box>

      <Box
        className="statistics-table-box"
        sx={{
          width: "45%",
          padding: "25px 1px 25px 1px !important",
          boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
          borderRadius: "11px",
          borderTop: "1px solid #0000001A",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontSize: "24px",
          fontWeight: "700",
          color: "#32325D",
        }}
      >
        Individual User
        <Grid
          className="table-grid-container"
          container
          direction="column"
          sx={{
            marginTop: "15px",
          }}
        >
          <Grid
            className="row-grid-container"
            container
            columns={4}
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
              <StyledBox>User ID</StyledBox>
            </StyledCell>
            <StyledCell item xs={2}>
              <StyledBox>Favourite Video</StyledBox>
            </StyledCell>
            <StyledCell item xs={1}>
              <StyledBox>Time Played</StyledBox>
            </StyledCell>
          </Grid>

          {favouriteVideosUserData &&
            favouriteVideosUserData
              .slice((page - 1) * maxReportsPerPage, page * maxReportsPerPage)
              .map((report) => {
                console.log("report:", report);
                return <UsageVideoReportRow report={report} />;
              })}
        </Grid>
        <StyledPagination
          count={Math.ceil(favouriteVideosUserData.length / maxReportsPerPage)}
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
    </div>
  );
};

export default Usage;
