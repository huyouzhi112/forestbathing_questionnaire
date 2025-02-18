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
import { getReportsData, getAllTimeFav, getStatistics } from "../api-calls/data-dashboard-api-calls";
import { setMonth } from "date-fns";
import CircularProgress from "@mui/material/CircularProgress";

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

const Usage = ({ notificationsCount, setNotificationsCount, usageState }) => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [
    usageReports,
    setUsageReports,
    dailyStats,
    setDailyStats,
    weeklyStats,
    setWeeklyStats,
    monthlyStats,
    setMonthlyStats,
    favouriteVideosUserData,
    setFavouriteVideosUserData,
    todayFavouriteVideosGraphData,
    setTodayFavouriteVideosGraphData,
    weekFavouriteVideosGraphData,
    setWeekFavouriteVideosGraphData,
    monthFavouriteVideosGraphData,
    setMonthFavouriteVideosGraphData,
  ] = usageState;
  
  const onChangeTab = (e, newTabValue) => {
    e.preventDefault();

    setSelectedTab(newTabValue);
  };

  useEffect(() => {
    // getReportsData('monthly').then((resp) => {
    //   const monthlyData = resp.data;
    //   setUsageReports(monthlyData.usageReports.sort((a, b) => new Date(a.startTime) - new Date(b.startTime)));
    //   setFavouriteVideosUserData(monthlyData.allTimeFavUserData.sort((a, b) => {
    //     if (a.favouriteVideoName === b.favouriteVideoName) {
    //       if (a.timePlayed >= b.timePlayed) {
    //         return -1;
    //       } else {
    //         return 1;
    //       }
    //     } else {
    //       return 0;
    //     }
    //   }));
    //   setMonthlyStats(monthlyData.statistics.sort((a, b) => a.yearStartDate - b.yearStartDate));
    //   setMonthFavouriteVideosGraphData(monthlyData.favouriteVideoGraphData);
    // });
    // getReportsData('weekly').then((resp) => {
    //   const weeklyData = resp.data;
    //   setWeeklyStats(weeklyData.statistics.sort((a, b) => a.monthStartDate - b.monthStartDate));
    //   setWeekFavouriteVideosGraphData(weeklyData.favouriteVideoGraphData);
    // });
    // getReportsData('daily').then((resp) => {
    //   const dailyData = resp.data;
    //   setDailyStats(dailyData.statistics.sort((a, b) => a.weekStartDate - b.weekStartDate));
    //   setTodayFavouriteVideosGraphData(dailyData.favouriteVideoGraphData);
    // });
    setIsLoading(true);
    getReportsData().then((resp) => {
      const usageReports = resp.data;
      setUsageReports(usageReports.sort((a, b) => new Date(a.startTime) - new Date(b.startTime)));
      setIsLoading(false);
    });
    
  }, []);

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
        <ReportTab usageReportsState={[usageReports, setUsageReports]} isLoading={isLoading} />
      )}
      {selectedTab === 1 && (
        <StatisticsTab
          usageReportsState={[usageReports, setUsageReports]}
          // hourlyStatsState={[hourlyStats, setHourlyStats]}
          dailyStatsState={[dailyStats, setDailyStats]}
          weeklyStatsState={[weeklyStats, setWeeklyStats]}
          monthlyStatsState={[monthlyStats, setMonthlyStats]}
          favVideoGraphState={
            [
              todayFavouriteVideosGraphData,
              setTodayFavouriteVideosGraphData,
              weekFavouriteVideosGraphData,
              setWeekFavouriteVideosGraphData,
              monthFavouriteVideosGraphData,
              setMonthFavouriteVideosGraphData,
            ]
          }
        />
      )}
      {selectedTab === 2 && (
        <VideosTab
          favouriteVideosUserDataState={[
            favouriteVideosUserData,
            setFavouriteVideosUserData,
          ]}
          // hourFavouriteVideosGraphDataState={[
          //   hourFavouriteVideosGraphData,
          //   setHourFavouriteVideosGraphData,
          // ]}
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
          statsState = {
            [
              dailyStats,
              setDailyStats,
              weeklyStats,
              setWeeklyStats,
              monthlyStats,
              setMonthlyStats,
            ]
          }
        />
      )}
    </>
  );
};

const ReportTab = ({ usageReportsState, isLoading }) => {
  const [usageReports, setUsageReports] = usageReportsState;
  const [sortedByStartTimeAsc, setSortByStartTimeAsc] = useState(true);
  const [page, setPage] = useState(1);
  const maxReportsPerPage = 5; //TODO: make this dynamic for responsiveness
  const [searchTerm, setSearchTerm] = useState("");

  const onSortReportsByStartTime = () => {
    const sortedReports = [...usageReports];
    if (sortedByStartTimeAsc) {
      sortedReports.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
    } else {
      sortedReports.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    }
    setUsageReports(sortedReports);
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

        {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "200px" }}>
              <CircularProgress />
            </Box>
          ) : (
            usageReports &&
            usageReports
              .slice((page - 1) * maxReportsPerPage, page * maxReportsPerPage)
              .map((report) => <UsageReportRow report={report} />)
          )}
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
  //hourlyStatsState, not needed
  dailyStatsState,
  weeklyStatsState,
  monthlyStatsState,
  favVideoGraphState,
}) => {
  const [usageReports, setUsageReports] = usageReportsState;
  const [sortedByStartTimeAsc, setSortByStartTimeAsc] = useState(true);
  const [page, setPage] = useState(1);
  const maxReportsPerPage = 4; //TODO: make this dynamic for responsiveness
  const [currentDate, setCurrentDate] = useState(new Date(new Date().setMonth(new Date().getMonth() - 11)));
  const now = new Date();

  const barColors = ["#63BEB2", "#FFDE88"];
  const barThickness = 16;
  const [barChartTimeframe, setBarChartTimeframe] = useState("Monthly");
  const [dailyStats, setDailyStats] = dailyStatsState; //Assume sorted by weekStartDate
  const [weeklyStats, setWeeklyStats] = weeklyStatsState; //Assume sorted by monthStartDate
  const [monthlyStats, setMonthlyStats] = monthlyStatsState; //Assume sorted by yearStartDate
  const [
    todayFavouriteVideosGraphData,
    setTodayFavouriteVideosGraphData,
    weekFavouriteVideosGraphData,
    setWeekFavouriteVideosGraphData,
    monthFavouriteVideosGraphData,
    setMonthFavouriteVideosGraphData,
  ] = favVideoGraphState;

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
  const generateNext12MonthsLabels = (currentDate) => {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let labels = [];
  
    for (let i = 0; i<12; i++) {
      let date = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
      console.log(date);
      labels.push(monthNames[date.getMonth()]);
    }
  
    return labels;
  };
  const generateNext7DaysLabels = (currentDate) => {
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let labels = [];
  
    for (let i = 0; i<7; i++) {
      let date = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + i);
      labels.push(dayNames[date.getDay()]);
    }
  
    return labels;
  }
  useEffect(() => {
    //inital fetch
    if(barChartTimeframe === "Monthly" && monthlyStats[0].yearStartDate === 0) { // default of useState has startdate of 0 indicating not fetched
      getStatistics("monthly", currentDate).then((resp) => {
        const monthlyStatistics = resp.data;
        const sortedMonthlyStats = monthlyStatistics.statistics.sort((a, b) => a.yearStartDate - b.yearStartDate);
        setMonthlyStats(sortedMonthlyStats);
        const next12MonthsLabels = generateNext12MonthsLabels(currentDate);
        setFormattedMonthlyStats({
          labels: next12MonthsLabels,
          datasets: [
            {
              label: "Distance Travelled",
              data: sortedMonthlyStats[0].totalDistanceTravelledArray,
              backgroundColor: barColors,
              barThickness: barThickness,
            },
          ],
        });
        setMonthFavouriteVideosGraphData(monthlyStatistics.favouriteVideoGraphData);
      });
    }
    else if(barChartTimeframe === "Weekly" && weeklyStats[0].monthStartDate === 0) {
      getStatistics("weekly", currentDate).then((resp) => {
        const weeklyStatistics = resp.data;
        const sortedWeeklyStats = weeklyStatistics.statistics.sort((a, b) => a.monthStartDate - b.monthStartDate);
        setWeeklyStats(sortedWeeklyStats);
        setFormattedWeeklyStats({
          labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
          datasets: [
            {
              label: "Distance Travelled",
              data: sortedWeeklyStats[0].totalDistanceTravelledArray,
              backgroundColor: barColors,
              barThickness: barThickness,
            },
          ],
        });
        setWeekFavouriteVideosGraphData(weeklyStatistics.favouriteVideoGraphData); // for videos tab
      });
    }
    else if(barChartTimeframe === "Daily" && dailyStats[0].weekStartDate === 0) {
      getStatistics("daily", currentDate).then((resp) => {
        const dailyStatistics = resp.data;
        const sortedDailyStats = dailyStatistics.statistics.sort((a, b) => a.weekStartDate - b.weekStartDate);
        setDailyStats(sortedDailyStats);
        const next7DaysLabels = generateNext7DaysLabels(currentDate);
        setFormattedDailyStats({
          labels: next7DaysLabels,
          datasets: [
            {
              label: "Distance Travelled",
              data: sortedDailyStats[0].totalDistanceTravelledArray,
              backgroundColor: barColors,
              barThickness: barThickness,
            },
          ],
        });
        setTodayFavouriteVideosGraphData(dailyStatistics.favouriteVideoGraphData);
      });
    }
    //subsequent fetches
    if (monthlyStats.length > 0) {
      setFormattedMonthlyStats((prev) => ({
        ...prev,
        datasets: [
          {
            ...prev.datasets[0],
            data: monthlyStats[currentYearIdx]?.totalDistanceTravelledArray || [], // Update with the correct week's data
          },
        ],
      }));
    }
    if (weeklyStats.length > 0) {
      setFormattedWeeklyStats((prev) => ({
        ...prev,
        datasets: [
          {
            ...prev.datasets[0],
            data: weeklyStats[currentMonthIdx]?.totalDistanceTravelledArray || [], // Update with the correct week's data
          },
        ],
      }));
    }
    if (dailyStats.length > 0) {
      setFormattedDailyStats((prev) => ({
        ...prev,
        datasets: [
          {
            ...prev.datasets[0],
            data: dailyStats[currentWeekIdx]?.totalDistanceTravelledArray || [], // Update with the correct week's data
          },
        ],
      }));
    }
  }, [barChartTimeframe, monthlyStats, weeklyStats, dailyStats]);

  const onSortReportsByStartTime = () => {
    const sortedReports = [...usageReports];
    if (sortedByStartTimeAsc) {
      sortedReports.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
    } else {
      sortedReports.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    }
    setUsageReports(sortedReports);
    setSortByStartTimeAsc(!sortedByStartTimeAsc);
  };

  const onChangePage = (e, newPage) => {
    e.preventDefault();
    setPage(newPage);
  };


  const onChangeWeek = (e, nextWeek) => {
    e.preventDefault();

    let newCurrentWeekIdx = currentWeekIdx;
    const newDate = new Date(currentDate);
    const oneWeekAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate()-6);
    if (nextWeek) {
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

        //fetch more data
        if(newCurrentWeekIdx>=dailyStats.length) {
          getStatistics("daily", newDate).then((resp) => {
            const newDailyStats = resp.data.statistics;
            setDailyStats((prevStats) => [...prevStats, ...newDailyStats]); // Append to the existing array
          });
        }
      }
    }

    setFormattedDailyStats((prev) => ({
      ...prev,
      datasets: [
        {
          ...prev.datasets[0],
          data: dailyStats[newCurrentWeekIdx]?.totalDistanceTravelledArray || [],
        },
      ],
    }));
    setCurrentWeekIdx(newCurrentWeekIdx);
  };

  const onChangeMonth = (e, nextMonth) => {
    e.preventDefault();

    let newCurrentMonthIdx = currentMonthIdx;
    const newDate = new Date(currentDate);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate()-27);
    if (nextMonth) {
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

        //fetch more data
        if(newCurrentMonthIdx>=weeklyStats.length) {
          getStatistics("weekly", newDate).then((resp) => {
            const newWeeklyStats = resp.data.statistics;
            setWeeklyStats((prevStats) => [...prevStats, ...newWeeklyStats]); // Append to the existing array
          });
        }
      }
    }

    setFormattedWeeklyStats((prev) => ({
      ...prev,
      datasets: [
        {
          ...prev.datasets[0],
          data: weeklyStats[newCurrentMonthIdx]?.totalDistanceTravelledArray || [],
        },
      ],
    }));
    setCurrentMonthIdx(newCurrentMonthIdx);
  };

  const onChangeYear = (e, nextYear) => {
    e.preventDefault();

    let newCurrentYearIdx = currentYearIdx;
    const newDate = new Date(currentDate);
    const oneYearAgo = new Date(now.getFullYear(), now.getMonth()-11, now.getDate());
    if (nextYear) {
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
        //fetch more data
        if(newCurrentYearIdx>=monthlyStats.length) {
          getStatistics("monthly", newDate).then((resp) => {
            const newMonthlyStats = resp.data.statistics;
            setMonthlyStats((prevStats) => [...prevStats, ...newMonthlyStats]); // Append to the existing array
          });
        }
      }
    }
    setFormattedMonthlyStats((prev) => ({
      ...prev,
      datasets: [
        {
          ...prev.datasets[0],
          data: monthlyStats[newCurrentYearIdx]?.totalDistanceTravelledArray || [],
        },
      ],
    }));
    setCurrentYearIdx(newCurrentYearIdx);
  };

  const onChangeBarChartTimeframe = (e) => {
    e.preventDefault();

    //Reset all the indices
    setCurrentWeekIdx(0);
    setCurrentMonthIdx(0);
    setCurrentYearIdx(0);
    //Set the correct dates
    if (e.target.value === "Daily") {
      setCurrentDate(new Date(new Date().setDate(new Date().getDate() - 6))); 
    }
    else if (e.target.value === "Weekly") {
      setCurrentDate(new Date(new Date().setDate(new Date().getDate() - 27)));
    }
    else if (e.target.value === "Monthly") {
      setCurrentDate(new Date(new Date().setMonth(new Date().getMonth() - 11)));
    }

    setBarChartTimeframe(e.target.value);
  };
  const getCurrentDateRange = (timeframe) => {
    let endDate = new Date(currentDate);

    switch (timeframe) {
      case 'Daily':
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

      case 'Weekly':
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
      case 'Monthly':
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
            <MenuItem value={"Daily"}>
              Daily
            </MenuItem>
            <MenuItem value={"Weekly"}>Weekly</MenuItem>
            <MenuItem value={"Monthly"} default>Monthly</MenuItem>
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
              (barChartTimeframe === "Daily" && formattedDailyStats) ||
              (barChartTimeframe === "Weekly" && formattedWeeklyStats) ||
              (barChartTimeframe === "Monthly" && formattedMonthlyStats)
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
        </div>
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
          <LeftArrowIcon
            style={{
              // position: "absolute",
              // top: "90%",
              // left: "1rem",
              width: "14px",
              height: "14px",
              padding: "2px",
              borderRadius: "50%",
              fill: "#4C4C4C",
              backgroundColor: "#E6E6E6",
              cursor:
                  (barChartTimeframe === "Daily" && new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-7).getTime()>= new Date("2021-01-01").getTime()) ||
                  (barChartTimeframe === "Weekly" && new Date(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-28).getTime() >= new Date("2021-01-01").getTime())) ||
                  (barChartTimeframe === "Monthly" && new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), currentDate.getDate()).getTime() >= new Date("2021-01-01").getTime()) 
                  ? "pointer"
                  : "auto",
              opacity:
                  (barChartTimeframe === "Daily" && new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-7).getTime()>= new Date("2021-01-01").getTime()) ||
                  (barChartTimeframe === "Weekly" && new Date(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-28).getTime() >= new Date("2021-01-01").getTime())) ||
                  (barChartTimeframe === "Monthly" && new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), currentDate.getDate()).getTime() >= new Date("2021-01-01").getTime())
                  ? 1
                  : 0.5,
            }}
            onClick={
              (barChartTimeframe === "Daily" &&
                ((e) => onChangeWeek(e, false))) ||
              (barChartTimeframe === "Weekly" &&
                ((e) => onChangeMonth(e, false))) ||
              (barChartTimeframe === "Monthly" &&
                ((e) => onChangeYear(e, false)))
            }
          />
          <span
            style={{
              // position: "absolute",
              // top: "90%",
              // left: "2.5rem",
              fontSize: "16px",
              fontWeight: "700",
              color: "#464255",
            }}
          >
            {getCurrentDateRange(barChartTimeframe)}
          </span>
          <RightArrowIcon
            style={{
              // position: "absolute",
              // top: "90%",
              // right: "0.5rem",
              width: "14px",
              height: "14px",
              padding: "2px",
              borderRadius: "50%",
              fill: "#4C4C4C",
              backgroundColor: "#E6E6E6",
              cursor:
                  (barChartTimeframe === "Daily" &&
                    new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+7).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-6).getTime()) ||
                  (barChartTimeframe === "Weekly" &&
                  new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+28).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-27).getTime()) ||
                  (barChartTimeframe === "Monthly" &&
                    new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), currentDate.getDate()).getTime() <= new Date(now.getFullYear(), now.getMonth()-11, now.getDate()).getTime())
                  ? "pointer"
                  : "auto",
              opacity:
                  (barChartTimeframe === "Daily" &&
                  new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+7).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-6).getTime()) ||
                  (barChartTimeframe === "Weekly" &&
                  new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+28).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-27).getTime()) ||
                  (barChartTimeframe === "Monthly" &&
                  new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), currentDate.getDate()).getTime() <= new Date(now.getFullYear(), now.getMonth()-11, now.getDate()).getTime())
                  ? 1
                  : 0.5,
            }}
            onClick={
              (barChartTimeframe === "Daily" &&
                ((e) => onChangeWeek(e, true))) ||
              (barChartTimeframe === "Weekly" &&
                ((e) => onChangeMonth(e, true))) ||
              (barChartTimeframe === "Monthly" &&
                ((e) => onChangeYear(e, true)))
            }
          />
        </HStack>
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
  // hourFavouriteVideosGraphDataState,
  todayFavouriteVideosGraphDataState,
  weekFavouriteVideosGraphDataState,
  monthFavouriteVideosGraphDataState,
  statsState,
}) => {
  const [favouriteVideosUserData, setFavouriteVideosUserData] =
    favouriteVideosUserDataState;
  const [page, setPage] = useState(1);
  const maxReportsPerPage = 4; //TODO: make this dynamic for responsiveness
  const [currentDate, setCurrentDate] = useState(new Date(new Date().setMonth(new Date().getMonth() - 11)));
  const now = new Date();

  const barColors = ["#63BEB2", "#FFDE88"];
  const barThickness = 16;

  // const [hourFavouriteVideosGraphData, setHourFavouriteVideosGraphData] =
  //   hourFavouriteVideosGraphDataState;
  const [todayFavouriteVideosGraphData, setTodayFavouriteVideosGraphData] =
    todayFavouriteVideosGraphDataState;
  const [weekFavouriteVideosGraphData, setWeekFavouriteVideosGraphData] =
    weekFavouriteVideosGraphDataState;
  const [monthFavouriteVideosGraphData, setMonthFavouriteVideosGraphData] =
    monthFavouriteVideosGraphDataState;
  const [dailyStats, setDailyStats, weeklyStats, setWeeklyStats, monthlyStats, setMonthlyStats] = statsState;
  const [currentWeekIdx, setCurrentWeekIdx] = useState(0);
  const [formattedDailyFavVidGraphData, setFormattedDailyFavVidGraphData] = useState({
    labels: todayFavouriteVideosGraphData[0].map(
      (video) => video.favouriteVideoName
    ),
    datasets: [
      {
        label: todayFavouriteVideosGraphData[0].map(
          (video) => video.startDate
        ),
        data: todayFavouriteVideosGraphData[0].map(
          (video) => video.timePlayed
        ),
        backgroundColor: barColors,
        //barThickness: barThickness,
      },
    ],
  });
  const [currentMonthIdx, setCurrentMonthIdx] = useState(0);
  const [formattedWeeklyFavVidGraphData, setFormattedWeeklyFavVidGraphData] = useState({
    labels: weekFavouriteVideosGraphData[0].map(
      (video) => video.favouriteVideoName
    ),
    datasets: [
      {
        label: weekFavouriteVideosGraphData[0].map(
          (video) => video.startDate
        ),
        data: weekFavouriteVideosGraphData[0].map(
          (video) => video.timePlayed
        ),
        backgroundColor: barColors,
        //barThickness: barThickness,
      },
    ],
  });
  const [currentYearIdx, setCurrentYearIdx] = useState(0);
  const [formattedMonthlyFavVidGraphData, setFormattedMonthlyFavVidGraphData] = useState({
    labels: monthFavouriteVideosGraphData[0].map(
      (video) => video.favouriteVideoName
    ),
    datasets: [
      {
        label: monthFavouriteVideosGraphData[0].map(
          (video) => video.startDate
        ),
        data: monthFavouriteVideosGraphData[0].map(
          (video) => video.timePlayed
        ),
        backgroundColor: barColors,
        //barThickness: barThickness,
      },
    ],
  });


  const [barChartTimeframe, setBarChartTimeframe] = useState("Monthly");

  useEffect(() => {
    if(favouriteVideosUserData[0].favouriteVideoName === "") {
      getAllTimeFav().then((resp) => {
        setFavouriteVideosUserData(resp.data);
      });
    }
    if(barChartTimeframe === "Monthly" && monthFavouriteVideosGraphData[0][0].favouriteVideoName === "") {
      getStatistics("monthly", currentDate).then((resp) => {
        const monthlyStatistics = resp.data;
        const sortedMonthlyStats = monthlyStatistics.statistics.sort((a, b) => a.yearStartDate - b.yearStartDate);
        setMonthlyStats(sortedMonthlyStats);
        setMonthFavouriteVideosGraphData(monthlyStatistics.favouriteVideoGraphData);
        setFormattedMonthlyFavVidGraphData({
          labels: monthlyStatistics.favouriteVideoGraphData[0].map(
            (video) => video.favouriteVideoName
          ),
          datasets: [
            {
              label: "Time played",
              data: monthlyStatistics.favouriteVideoGraphData[0].map(
                (video) => video.timePlayed
              ),
              backgroundColor: barColors,
              // we want the bars to dynamically adjust size, not fixed val
              //barThickness: barThickness,
              startDates: monthlyStatistics.favouriteVideoGraphData[0].map(
                (video) => video.startDate
              ),
            },
          ],
        });
      });
    }
    else if(barChartTimeframe === "Weekly" && weekFavouriteVideosGraphData[0][0].startDate === 0) {
      getStatistics("weekly", currentDate).then((resp) => {
        const weeklyStatistics = resp.data;
        const sortedWeeklyStats = weeklyStatistics.statistics.sort((a, b) => a.monthStartDate - b.monthStartDate);
        setWeeklyStats(sortedWeeklyStats);
        setWeekFavouriteVideosGraphData(weeklyStatistics.favouriteVideoGraphData); // for videos tab
        setFormattedWeeklyFavVidGraphData({
          labels: weeklyStatistics.favouriteVideoGraphData[0].map(
            (video) => video.favouriteVideoName
          ),
          datasets: [
            {
              label: "Time played",
              data: weeklyStatistics.favouriteVideoGraphData[0].map(
                (video) => video.timePlayed
              ),
              backgroundColor: barColors,
              //barThickness: barThickness,
              startDates: weeklyStatistics.favouriteVideoGraphData[0].map(
                (video) => video.startDate
              ),
            },
          ],
        });
      });
    }
    else if(barChartTimeframe === "Daily" && todayFavouriteVideosGraphData[0][0].startDate === 0) {
      getStatistics("daily", currentDate).then((resp) => {
        const dailyStatistics = resp.data;
        const sortedDailyStats = dailyStatistics.statistics.sort((a, b) => a.weekStartDate - b.weekStartDate);
        setDailyStats(sortedDailyStats);
        setTodayFavouriteVideosGraphData(dailyStatistics.favouriteVideoGraphData);
        setFormattedDailyFavVidGraphData({
          labels: dailyStatistics.favouriteVideoGraphData[0].map(
            (video) => video.favouriteVideoName
          ),
          datasets: [
            {
              label: "Time played",
              data: dailyStatistics.favouriteVideoGraphData[0].map(
                (video) => video.timePlayed
              ),
              backgroundColor: barColors,
              //barThickness: barThickness,
              startDates: dailyStatistics.favouriteVideoGraphData[0].map(
                (video) => video.startDate
              ),
            },
          ],
        });
      });
    }
    if (monthFavouriteVideosGraphData.length > 0) { // updating on subsequent fetches
      setFormattedMonthlyFavVidGraphData({
        labels: monthFavouriteVideosGraphData[currentYearIdx]?.map(
          (video) => video.favouriteVideoName
        ) || [],
        datasets: [
          {
            label: "Time played",
            data: monthFavouriteVideosGraphData[currentYearIdx]?.map(
              (video) => video.timePlayed
            ) || [],
            backgroundColor: barColors,
            //barThickness: barThickness,
            startDates: monthFavouriteVideosGraphData[currentYearIdx]?.map(
              (video) => video.startDate
            ) || [],
          },
        ],
      });
    }
    if (weekFavouriteVideosGraphData.length > 0) {
      setFormattedWeeklyFavVidGraphData({
        labels: weekFavouriteVideosGraphData[currentMonthIdx]?.map(
          (video) => video.favouriteVideoName
        ) || [],
        datasets: [
          {
            label: "Time played",
            data: weekFavouriteVideosGraphData[currentMonthIdx]?.map(
              (video) => video.timePlayed
            ) || [],
            backgroundColor: barColors,
            //barThickness: barThickness,
            startDates: weekFavouriteVideosGraphData[currentMonthIdx]?.map(
              (video) => video.startDate
            ) || [],
          },
        ],
      });
    }
    if (todayFavouriteVideosGraphData.length > 0) {
      setFormattedDailyFavVidGraphData({
        labels: todayFavouriteVideosGraphData[currentWeekIdx]?.map(
          (video) => video.favouriteVideoName
        ) || [],
        datasets: [
          {
            label: "Time played",
            data: todayFavouriteVideosGraphData[currentWeekIdx]?.map(
              (video) => video.timePlayed
            ) || [],
            backgroundColor: barColors,
            //barThickness: barThickness,
            startDates: todayFavouriteVideosGraphData[currentWeekIdx]?.map(
              (video) => video.startDate
            ) || [],
          },
        ],
      });
    }

  }, [barChartTimeframe, monthFavouriteVideosGraphData, weekFavouriteVideosGraphData, todayFavouriteVideosGraphData]);

  const formatDate = (dateString) => {
    const [year, month, day] = dateString.split("-");
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const monthName = months[parseInt(month, 10) - 1];
    return `${monthName} ${parseInt(day, 10)}, ${year}`;
  };

  const onChangePage = (e, newPage) => {
    e.preventDefault();
    setPage(newPage);
  };

  const onChangeWeek = (e, nextWeek) => {
    e.preventDefault();

    let newCurrentWeekIdx = currentWeekIdx;
    const newDate = new Date(currentDate);
    const oneWeekAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate()-6);
    if (nextWeek) {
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

        //fetch more data
        if(newCurrentWeekIdx>=todayFavouriteVideosGraphData.length) {
          getStatistics("daily", newDate).then((resp) => {
            const newDailyFavVidGraphData = resp.data.favouriteVideoGraphData;
            setTodayFavouriteVideosGraphData((prevFavVid) => [...prevFavVid, ...newDailyFavVidGraphData]); // Append to the existing array
          });
        }
      }
    }

    setFormattedDailyFavVidGraphData({
      labels: todayFavouriteVideosGraphData[newCurrentWeekIdx]?.map(
        (video) => video.favouriteVideoName
      ) || [],
      datasets: [
        {
          label: "Time played",
          data: todayFavouriteVideosGraphData[newCurrentWeekIdx]?.map(
            (video) => video.timePlayed
          ) || [],
          backgroundColor: barColors,
          //barThickness: barThickness,
          startDates: todayFavouriteVideosGraphData[newCurrentWeekIdx]?.map(
            (video) => video.startDate
          ) || [],
        },
      ],
    });
    setCurrentWeekIdx(newCurrentWeekIdx);
  };

  const onChangeMonth = (e, nextMonth) => {
    e.preventDefault();

    let newCurrentMonthIdx = currentMonthIdx;
    const newDate = new Date(currentDate);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate()-27);
    if (nextMonth) {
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

        //fetch more data
        if(newCurrentMonthIdx>=weekFavouriteVideosGraphData.length) {
          getStatistics("weekly", newDate).then((resp) => {
            const newWeeklyFavVidGraphData = resp.data.favouriteVideoGraphData;
            setWeekFavouriteVideosGraphData((prevFavVid) => [...prevFavVid, ...newWeeklyFavVidGraphData]); // Append to the existing array
          });
        }
      }
    }

    setFormattedWeeklyFavVidGraphData({
      labels: weekFavouriteVideosGraphData[newCurrentMonthIdx]?.map(
        (video) => video.favouriteVideoName
      ) || [],
      datasets: [
        {
          label: "Time played",
          data: weekFavouriteVideosGraphData[newCurrentMonthIdx]?.map(
            (video) => video.timePlayed
          ) || [],
          backgroundColor: barColors,
          //barThickness: barThickness,
          startDates: weekFavouriteVideosGraphData[newCurrentMonthIdx]?.map(
            (video) => video.startDate
          ) || [],
        },
      ],
    });
    setCurrentMonthIdx(newCurrentMonthIdx);
  };

  const onChangeYear = (e, nextYear) => {
    e.preventDefault();

    let newCurrentYearIdx = currentYearIdx;
    const newDate = new Date(currentDate);
    const oneYearAgo = new Date(now.getFullYear(), now.getMonth()-11, now.getDate());
    if (nextYear) {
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
        //fetch more data
        if(newCurrentYearIdx>=monthFavouriteVideosGraphData.length) {
          getStatistics("monthly", newDate).then((resp) => {
            const newMonthlyFavVidGraphData = resp.data.favouriteVideoGraphData;
            setMonthFavouriteVideosGraphData((prevFavVid) => [...prevFavVid, ...newMonthlyFavVidGraphData]); // Append to the existing array
          });
        }
      }
    }

    setFormattedMonthlyFavVidGraphData({
      labels: monthFavouriteVideosGraphData[newCurrentYearIdx]?.map(
        (video) => video.favouriteVideoName
      ) || [],
      datasets: [
        {
          label: "Time played",
          data: monthFavouriteVideosGraphData[newCurrentYearIdx]?.map(
            (video) => video.timePlayed
          ) || [],
          backgroundColor: barColors,
          //barThickness: barThickness,
          startDates: monthFavouriteVideosGraphData[newCurrentYearIdx]?.map(
            (video) => video.startDate
          ) || [],
        },
      ],
    });
    setCurrentYearIdx(newCurrentYearIdx);
  };

  const onChangeBarChartTimeframe = (e) => {
    e.preventDefault();

    //Reset all the indices
    setCurrentWeekIdx(0);
    setCurrentMonthIdx(0);
    setCurrentYearIdx(0);
    //Set the correct dates
    if (e.target.value === "Daily") {
      setCurrentDate(new Date(new Date().setDate(new Date().getDate() - 6)));
    }
    else if (e.target.value === "Weekly") {
      setCurrentDate(new Date(new Date().setDate(new Date().getDate() - 27)));
    }
    else if (e.target.value === "Monthly") {
      setCurrentDate(new Date(new Date().setMonth(new Date().getMonth() - 11)));
    }

    setBarChartTimeframe(e.target.value);
  };
  const getCurrentDateRange = (timeframe) => {
    let endDate = new Date(currentDate);

    switch (timeframe) {
      case 'Daily':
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

      case 'Weekly':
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
      case 'Monthly':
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
          Favourite Videos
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
            <MenuItem value={"Daily"}>
              Daily
            </MenuItem>
            <MenuItem value={"Weekly"}>Weekly</MenuItem>
            <MenuItem value={"Monthly"} default>Monthly</MenuItem>
          </BarChartTimeframeSelector>
        </HStack>
        <div
          className="bar-chart-container"
          style={{
            width: "100%",
            height: "350px",
            padding: "0 20px",
            position: "relative",
          }}
        >
          <BarChart
            chartData={
              (barChartTimeframe === "Daily" && formattedDailyFavVidGraphData) ||
              (barChartTimeframe === "Weekly" && formattedWeeklyFavVidGraphData) ||
              (barChartTimeframe === "Monthly" && formattedMonthlyFavVidGraphData)
            }
            chartOptions={{
              indexAxis: "y",
              maintainAspectRatio: false,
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
                tooltip: {
                  callbacks: {
                    label: function(tooltipItem) {
                      const dataset = tooltipItem.dataset;
                      const index = tooltipItem.dataIndex;
                      const startDate = formatDate(dataset.startDates[index]); 
                      const value = dataset.data[index];           
                      return `Start Date: ${startDate}, Time played: ${value} (min)`;
                    },
                  },
                },
              },
            }}
          />
        </div>
        <HStack
          justification="space-around"
          alignment="center"
          style={{
            width: "100%",
            fontSize: "24px",
            fontWeight: "700",
            color: "#464255",
            marginBottom: "10px",
          }}
        >
          <LeftArrowIcon
              style={{
                width: "14px",
                height: "14px",
                padding: "2px",
                borderRadius: "50%",
                fill: "#4C4C4C",
                backgroundColor: "#E6E6E6",
                cursor:
                    (barChartTimeframe === "Daily" && new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-7).getTime()>= new Date("2021-01-01").getTime()) ||
                    (barChartTimeframe === "Weekly" && new Date(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-28).getTime() >= new Date("2021-01-01").getTime())) ||
                    (barChartTimeframe === "Monthly" && new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), currentDate.getDate()).getTime() >= new Date("2021-01-01").getTime()) 
                    ? "pointer"
                    : "auto",
                opacity:
                    (barChartTimeframe === "Daily" && new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-7).getTime()>= new Date("2021-01-01").getTime()) ||
                    (barChartTimeframe === "Weekly" && new Date(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()-28).getTime() >= new Date("2021-01-01").getTime())) ||
                    (barChartTimeframe === "Monthly" && new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), currentDate.getDate()).getTime() >= new Date("2021-01-01").getTime())
                    ? 1
                    : 0.5,
              }}
              onClick={
                (barChartTimeframe === "Daily" &&
                  ((e) => onChangeWeek(e, false))) ||
                (barChartTimeframe === "Weekly" &&
                  ((e) => onChangeMonth(e, false))) ||
                (barChartTimeframe === "Monthly" &&
                  ((e) => onChangeYear(e, false)))
              }
            />
            <span
              style={{
                fontSize: "16px",
                fontWeight: "700",
                color: "#464255",
              }}
            >
              {getCurrentDateRange(barChartTimeframe)}
            </span>
            <RightArrowIcon
              style={{
                width: "14px",
                height: "14px",
                padding: "2px",
                borderRadius: "50%",
                fill: "#4C4C4C",
                backgroundColor: "#E6E6E6",
                cursor:
                    (barChartTimeframe === "Daily" &&
                      new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+7).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-6).getTime()) ||
                    (barChartTimeframe === "Weekly" &&
                    new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+28).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-27).getTime()) ||
                    (barChartTimeframe === "Monthly" &&
                      new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), currentDate.getDate()).getTime() <= new Date(now.getFullYear(), now.getMonth()-11, now.getDate()).getTime())
                    ? "pointer"
                    : "auto",
                opacity:
                    (barChartTimeframe === "Daily" &&
                    new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+7).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-6).getTime()) ||
                    (barChartTimeframe === "Weekly" &&
                    new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()+28).getTime() <= new Date(now.getFullYear(), now.getMonth(), now.getDate()-27).getTime()) ||
                    (barChartTimeframe === "Monthly" &&
                    new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), currentDate.getDate()).getTime() <= new Date(now.getFullYear(), now.getMonth()-11, now.getDate()).getTime())
                    ? 1
                    : 0.5,
              }}
              onClick={
                (barChartTimeframe === "Daily" &&
                  ((e) => onChangeWeek(e, true))) ||
                (barChartTimeframe === "Weekly" &&
                  ((e) => onChangeMonth(e, true))) ||
                (barChartTimeframe === "Monthly" &&
                  ((e) => onChangeYear(e, true)))
              }
            />
          </HStack>
        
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
