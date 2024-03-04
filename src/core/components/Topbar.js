import React, { useState } from "react";
import { styled } from "@mui/system";
import { COLORS, Spacer, BREAK, Logo } from "../";
import Box from "@mui/material/Box";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";

import Badge from "@mui/material/Badge";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import useMediaQuery from "@mui/material/useMediaQuery";
import AccountCircle from "@mui/icons-material/AccountCircle";
import NotificationsIcon from "@mui/icons-material/Notifications";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { logout } from "../../backend/user-api-calls";
import { Link, useLocation } from "react-router-dom";
import { ReactComponent as UsageIcon } from "../../../public/asset/icons/usage.svg";
import { ReactComponent as TopbarUsersIcon } from "../../../public/asset/icons/topbarUsers.svg";
import { ReactComponent as NewsletterIcon } from "../../../public/asset/icons/newsletter.svg";
import { ReactComponent as UnitsIcon } from "../../../public/asset/icons/topbarUnits.svg";

const StyledTopbar = styled("div")({
  zIndex: 900,
  position: "sticky",
  header: {
    height: "96px",
    backgroundColor: "#FFF",
    boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
    borderRadius: "11px",
    whiteSpace: "nowrap",
    overflow: "scroll",
  },
  a: {
    textDecoration: "none",
  },
  svg: {
    marginLeft: "20px",
    width: 50,
  },

  marginBottom: "32px !important",
});

const ColListItem = styled(ListItem)(({ setActive, activeColor }) => ({
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  borderRadius: 4,
  svg: {
    fill: setActive ? activeColor : COLORS.GREY,
  },
  "div span": {
    margin: 0,
    fontSize: 16,
    fontWeight: 500,
    color: setActive ? activeColor : COLORS.GREY,
  },
}));

const ProfileButton = styled(Button)({
  color: COLORS.BLACK,
  fontSize: 20,
  fontWeight: 500,
  letterSpacing: 0,
});

export const Topbar = ({ subtitle, h1, back }) => {
  const location = useLocation();
  const mobile = useMediaQuery(BREAK.mdDown);
  const [anchorEl, setAnchorEl] = useState(null);
  const [anchorEl_news, setAnchorEl_news] = useState(null);
  const firstName = localStorage.getItem("first_name");
  const lastName = localStorage.getItem("last_name");
  const email = localStorage.getItem("email");
  const displayName =
    firstName && lastName ? `${firstName} ${lastName.charAt(0)}` : email;
  const open = Boolean(anchorEl);
  const open_news = Boolean(anchorEl_news);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const onLogOutPressed = async () => {
    logout()
      .then(handleClose())
      .then(() => {
        window.location.reload();
      });
  };

  const handleClick_news = (event) => {
    setAnchorEl_news(event.currentTarget);
  };
  const handleClose_news = () => {
    setAnchorEl_news(null);
  };
  const onLogOutPressed_news = async () => {
    logout()
      .then(handleClose_news())
      .then(() => {
        window.location.reload();
      });
  };

  return (
    <StyledTopbar>
      <AppBar position="sticky">
        <Toolbar
          style={{ alignItems: "flex-start", minHeight: "auto", padding: 0 }}
        >
          <Box
            style={{
              display: "flex",
              whiteSpace: "nowrap",
              alignItems: "center",
            }}
          >
            <Link to="/">
              <Logo sx={{ marginLeft: "80px" }} />
            </Link>

            <Link to="/usage">
              <ColListItem
                key="Usage"
                setActive={location.pathname === "/usage"}
                activeColor={COLORS.MENU_PRIV}
              >
                <UsageIcon />
                <ListItemText primary="Usage" />
              </ColListItem>
            </Link>

            <Link to="/profile">
              <ColListItem
                key="Profile"
                setActive={location.pathname === "/profile"}
                activeColor={COLORS.MENU_PRIV}
              >
                <TopbarUsersIcon />
                <ListItemText primary="Users" />
              </ColListItem>
            </Link>

            <Link to="/units">
              <ColListItem
                key="Privacy"
                setActive={location.pathname === "/units"}
                activeColor={COLORS.MENU_PRIV}
              >
                <UnitsIcon />
                <ListItemText primary="Units" />
              </ColListItem>
            </Link>

            <Link to="/newsletter">
              <ColListItem
                key="Report"
                setActive={location.pathname === "/newsletter"}
                activeColor={COLORS.MENU_PRIV}
              >
                <NewsletterIcon />
                <ListItemText primary="Newsletter" />
              </ColListItem>
            </Link>

            <div>
              <IconButton
                size="large"
                aria-label="show 17 new notifications"
                color="inherit"
                aria-expanded={open ? "true" : undefined}
                onClick={handleClick_news}
                sx={{ marginLeft: "20%" }}
              >
                <Badge badgeContent={0} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>

              <Menu
                anchorEl={anchorEl_news}
                open={open_news}
                onClose={handleClose_news}
              >
                <MenuItem onClick={onLogOutPressed_news}>
                  Newsletter updated!
                </MenuItem>
              </Menu>
            </div>

            <div>
              <Spacer x={16} />
              <ProfileButton
                variant="text"
                aria-expanded={open ? "true" : undefined}
                onClick={handleClick}
                endIcon={open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              >
                {displayName ? displayName : "--"}
                <AccountCircle />
              </ProfileButton>

              <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                <MenuItem onClick={onLogOutPressed}>Logout</MenuItem>
              </Menu>
            </div>
          </Box>
        </Toolbar>
      </AppBar>
    </StyledTopbar>
  );
};
