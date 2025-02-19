import React from "react";
import { styled } from "@mui/system";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import { Link } from "react-router-dom";

const StyledCell = styled(Grid)({
  padding: "0 !important",
});

const StyledBox = styled(Box)({
  color: "#525F7F",
  fontSize: "14px",
  fontWeight: 400,
  textAlign: "center",
});

const StyledLink = styled(Link)({
  display: "inline-block",
  color: "#237171",
  fontWeight: 700,
  textDecoration: "underline",
  textDecorationThickness: "1px",
  textUnderlineOffset: "1px",

  "&:hover": {
    textDecoration: "none",
    cursor: "pointer",
  },
});

const UserItemRow = ({ userItem }) => {
  const { userId, rfid, recentlyUsedUnitId, recentTimePlayed: recentTimePlayedNoDate } = userItem;
  const recentTimePlayed = new Date(recentTimePlayedNoDate);

  const maskUserId = (userId, firstToShow, lastToShow) => {
    if (typeof userId === "string") {
      return (
        userId.slice(0, firstToShow) +
        "*".repeat(userId.length - firstToShow - lastToShow) +
        userId.slice(-1 * lastToShow)
      );
    } else {
      return "Invalid UserID!";
    }
  };

  return (
    <Grid
      className="row-grid-container"
      container
      columns={9}
      sx={{
        minHeight: "50px",
        borderTop: "1px solid #E9ECEF",
        margin: "1px 0 0 0 !important",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        height: "auto",
      }}
    >
      <StyledCell item xs={1}>
        <StyledBox>
          <Box
            sx={{
              display: "inline-block",
              wordBreak: "break-all",
              paddingLeft: "9px",
            }}
          >
            <span>{maskUserId(userId, 1, 3).slice(0, -3)}</span>
            <span
              style={{
                fontWeight: 700,
              }}
            >
              {maskUserId(userId, 1, 3).slice(-3)}
            </span>
          </Box>
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>
          <span>{rfid.slice(0, -3)}</span>
          <span
            style={{
              fontWeight: 700,
            }}
          >
            {rfid.slice(-3)}
          </span>
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>{recentlyUsedUnitId}</StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>
          {recentTimePlayed.toLocaleString("en-US", {
            year: "numeric",
            month: "numeric",
            day: "numeric",
          })}
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={1}>
        <StyledBox>
          <StyledLink to={`/users/${userId}/${rfid}`}>View</StyledLink>
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={1}>
        <StyledBox>
          <StyledLink to={`/users/${rfid}/invite`}>Invite</StyledLink>
        </StyledBox>
      </StyledCell>
    </Grid>
  );
};

export default UserItemRow;
