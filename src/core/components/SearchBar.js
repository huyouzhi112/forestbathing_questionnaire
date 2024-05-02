import React from "react";
import { COLORS } from "../";
import { styled } from "@mui/system";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import SearchIcon from "@mui/icons-material/Search";

const StyledTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    fontFamily:
      '"Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", "sans-serif"',
    fontSize: "12px",
    fontWeight: 400,
    color: "#4C4C4C",

    height: "32px",
    padding: 0,
    margin: "0 0 20px 0 !important",

    backgroundColor: "#F6F9FC",
    border: "1px solid #E9ECEF",
    borderRadius: "4px",
    "& .MuiOutlinedInput-notchedOutline": {
      border: "none",
    },

    "&:hover": {
      backgroundColor: "transparent",
      border: "1px solid #E9ECEF",
      "& .MuiOutlinedInput-notchedOutline": {
        backgroundColor: "transparent",
        border: "1px solid #E9ECEF",
      },
    },
    "&.Mui-focused": {
      backgroundColor: "transparent",
      border: "1px solid #B9BDBC",
    },
  },

  svg: {
    fill: COLORS.BLUE,
    marginLeft: "5px",
  },
});

export const SearchBar = ({ placeholder, onSearchTermChange }) => {
  return (
    <StyledTextField
      className="search-bar"
      variant="outlined"
      fullWidth
      placeholder={placeholder}
      onChange={(e) => onSearchTermChange(e.target.value)}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon />
          </InputAdornment>
        ),
      }}
    />
  );
};
