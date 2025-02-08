import React, { useState, useEffect, useContext } from "react";
import USERS_LIST from "../backend/mockData/familyChatList";
import { TopbarNew, SearchBar, HStack } from "../core";
import { TopbarFam } from "../core/components/TopbarFam";
import { styled } from "@mui/system";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import FamilyChatItemRow from "../components/FamilyChatItemRow";
import { DownloadIcon } from "../../public/asset/icons/Icons.jsx";
import {
  TriangleUpIcon as SortDescIcon,
  TriangleDownIcon as SortAscIcon,
} from "../../public/asset/icons/Icons.jsx";
import FilterSearchIcon from "../../public/asset/icons/filterSearch.svg";
import { getUnitsList } from "../api-calls/data-dashboard-api-calls";
import {SocketContext, OnlinesContext} from '../socket.js';

const overallLeftRightMargin = 120;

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
  padding: "0 3px",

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

const PrevPageButton = () => {
  return "Previous page";
};

const NextPageButton = () => {
  return "Next page";
};

const FamilyChat = ({ notificationsCount, setNotificationsCount }) => {
  const [familyChatList, setfamilyChatList] = useState([]);
  const [sortedByRecentTimePlayed, setSortedByRecentTimePlayed] =
    useState(true);
  const [page, setPage] = useState(1);
  const maxReportsPerPage = 5; //TODO: make this dynamic for responsiveness
  const [searchTerm, setSearchTerm] = useState("");
  const onlines = useContext(OnlinesContext);

  const onSortUsersByRecentTimePlayed = () => {
    if (sortedByRecentTimePlayed) {
      setfamilyChatList(
        familyChatList.sort((a, b) => b.recentTimePlayed - a.recentTimePlayed)
      );
    } else {
      setfamilyChatList(
        familyChatList.sort((a, b) => a.recentTimePlayed - b.recentTimePlayed)
      );
    }
    setSortedByRecentTimePlayed(!sortedByRecentTimePlayed);
  };

  const onChangePage = (e, newPage) => {
    e.preventDefault();
    setPage(newPage);
  };

  useEffect(() => {
    //TODO: fetch data from backend and use useEffect to set the states
    // setfamilyChatList(
    //   USERS_LIST.sort((a, b) => a.recentTimePlayed - b.recentTimePlayed)
    // );
    getUnitsList().then((resp) => {
      const unitsLst = resp.data;
      setfamilyChatList(unitsLst.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)));
    });
    console.log(onlines)
  }, [familyChatList]);

  return (
    <>
      <TopbarFam notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />


      <Box
        sx={{
          padding: "25px 1px 40px 1px !important",
          margin: `150px ${overallLeftRightMargin}px 25px ${overallLeftRightMargin}px`,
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
          <span
            style={{
              color: "#32325D",
              fontSize: "18px",
              fontWeight: 400,
              whiteSpace: "nowrap",
              paddingTop: "3px",
            }}
          >
            User Profiles
          </span>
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
          {/* <Grid
            className="row-grid-container"
            container
            columns={6}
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
              <StyledBox>Name</StyledBox>
            </StyledCell>

            <StyledCell item xs={2}>
              <StyledBox>RFID</StyledBox>
            </StyledCell>

            <StyledCell item xs={2}>
              <StyledBox>Status</StyledBox>
            </StyledCell>

            <StyledCell item xs={1}>
              <StyledBox></StyledBox> this was for the call button
            </StyledCell>
          </Grid> */}
          <Grid
            className="row-grid-container"
            container
            columns={9}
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

            <StyledCell item xs={2}>
              <StyledBox>Version Number</StyledBox>
            </StyledCell>

            <StyledCell item xs={2}>
              <StyledBox>WIFI Connection</StyledBox>
            </StyledCell>

            <StyledCell item xs={2}>
              <SortingBox>
                Recent Time Played
                {sortedByRecentTimePlayed ? <SortAscIcon /> : <SortDescIcon />}
              </SortingBox>
            </StyledCell>

            <StyledCell item xs={1}>
              <StyledBox>{/* Column for "View" buttons */}</StyledBox>
            </StyledCell>
            <StyledCell item xs={1}>
              <StyledBox></StyledBox>
            </StyledCell>
          </Grid>

          {familyChatList &&
            familyChatList
              .slice((page - 1) * maxReportsPerPage, page * maxReportsPerPage)
              .map((familyChatItem) => <FamilyChatItemRow familyChatItem={familyChatItem} onlines={onlines}/>)}
        </Grid>
        <StyledPagination
          count={Math.ceil(familyChatList.length / maxReportsPerPage)}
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
    </>
  );
};

export default FamilyChat;
