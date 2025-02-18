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

const UnitItemRow = ({ unitItem }) => {
  const { unitId, versionNumber, wifiConnection, timestamp: timestampNoDate } = unitItem;
  const timestamp = new Date(timestampNoDate);

  const maskUnitId = (unitId, firstToShow, lastToShow) => {
    if (typeof unitId === "string") {
      return (
        unitId.slice(0, firstToShow) +
        "*".repeat(unitId.length - firstToShow - lastToShow) +
        unitId.slice(-1 * lastToShow)
      );
    } else {
      return "Invalid UnitID!";
    }
  };

  return (
    <Grid
      className="row-grid-container"
      container
      columns={8}
      sx={{
        height: "50px",
        borderTop: "1px solid #E9ECEF",
        margin: "1px 0 0 0 !important",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
      }}
    >
      <StyledCell item xs={1}>
        <StyledBox
          sx={{
            fontWeight: 700,
          }}
        >
          {unitId}
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>{versionNumber}</StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox
          sx={{
            color: wifiConnection ? "#525F7F" : "#FF0000",
          }}
        >
          {wifiConnection ? "Yes" : "No"}
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>
          {timestamp.toLocaleString("en-US", {
            year: "numeric",
            month: "numeric",
            day: "numeric",
          })}
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={1}>
        <StyledBox>
          <StyledLink to={`/units/${unitId}`}>View</StyledLink>
        </StyledBox>
      </StyledCell>
    </Grid>
  );
};

export default UnitItemRow;
