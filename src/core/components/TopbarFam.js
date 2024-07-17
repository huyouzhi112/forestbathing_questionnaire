import React, { useState } from "react";
import { styled } from "@mui/system";
import { COLORS, Spacer, BREAK, Logo, AccountMenu, HStack } from "../";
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
import Modal from "@mui/material/Modal";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import AccountCircle from "@mui/icons-material/AccountCircle";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { logout } from "../../backend/user-api-calls";
import { Link, useLocation } from "react-router-dom";
import UsageIcon from "../../../public/asset/icons/usage.svg";
import TopbarUsersIcon from "../../../public/asset/icons/topbarUsers.svg";
import NewsletterIcon from "../../../public/asset/icons/newsletter.svg";
import UnitsIcon from "../../../public/asset/icons/topbarUnits.svg";
import Divider from '@mui/material/Divider';
import { ManageIcon } from "../../../public/asset/icons/Icons.jsx";

const StyledTopbar = styled("div")({
    zIndex: 900,
    position: "sticky",
    header: {
        backgroundColor: "#FFFFFF",
        boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
        borderRadius: "11px",
        borderTop: "1px solid #0000000D",
        marginTop: "4px",
        whiteSpace: "nowrap",
    },
    a: {
        textDecoration: "none",
    },
    marginBottom: "100px !important",
});

const ColListItem = styled(ListItem)(({ setActive, activeColor }) => ({
    borderRadius: 4,
    svg: {
        width: "23px",
        height: "23px",
        marginRight: "10px",
        fill: setActive ? activeColor : "#686868",
    },
    "div span": {
        margin: 0,
        fontFamily:
            '"Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", "sans-serif"',
        fontSize: "20px",
        fontWeight: setActive ? 800 : 600,
        color: setActive ? activeColor : "#686868",
    },
    ":hover": {
        svg: {
            fill: COLORS.ADMIN_GREEN,
        },
        "div span": {
            color: COLORS.ADMIN_GREEN,
        },
    },
    padding: "0 10px",
}));

const ProfileButton = styled(Button)({
    color: COLORS.BLACK,
    fontSize: 20,
    fontWeight: 500,
    letterSpacing: 0,
    padding: 0,
});

const StyledManageIcon = styled(ManageIcon)({
    width: "22px",
    height: "21px",
    margin: "0 10px 0 0",
  });

export const TopbarFam = ({ notificationsCount, setNotificationsCount, subtitle, h1, back }) => {
    const location = useLocation();
    const mobile = useMediaQuery(BREAK.mdDown);
    const firstName = localStorage.getItem("first_name") || "John";
    const lastName = localStorage.getItem("last_name") || "Doe";
    const email = localStorage.getItem("email") || "john.doe@gmail.ca";
    const userId = localStorage.getItem("user_id") || "User ID";
    const displayName =
        firstName && lastName ? `${firstName} ${lastName.charAt(0)}` + "." : email;
    const displayFullName =
        firstName && lastName ? `${firstName} ${lastName}` : email;
    const profilePicture = localStorage.getItem("profile_picture") || "";



    const [profileAnchor, setProfileAnchor] = useState(null);
    const isProfileOpen = Boolean(profileAnchor);
    const [notificationAnchor, setNotificationAnchor] = useState(null);
    const isNotificationOpen = Boolean(notificationAnchor);

    const [signOutModalOpen, setSignOutModalOpen] = useState(false);

    const handleProfileClick = (event) => {
        setProfileAnchor(event.currentTarget);
    };
    const handleProfileClose = () => {
        setProfileAnchor(null);
    };
    const onSignOut = async () => {
        logout()
            .then(setSignOutModalOpen(false))
            .then(handleProfileClose())
            .then(() => {
                window.location.reload();
            });
    };

    //TODO - add useEffect with regular calls to get noticfications
    const handleNotificationClick = (event) => {
        setNotificationAnchor(event.currentTarget);
        setNotificationsCount(0);
    };
    const handleNotificationClose = () => {
        setNotificationAnchor(null);
    };

    return (
        <>
            <Modal open={signOutModalOpen} onClose={() => setSignOutModalOpen(false)}>
                <Box
                    sx={{
                        width: "798px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "20px",
                        padding: "50px 0 30px 0",
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        backgroundColor: COLORS.BACKGROUND,
                        boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
                        borderRadius: "20px",
                    }}
                >
                    <Typography
                        sx={{
                            textAlign: "center",
                            fontFamily:
                                '"Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", "sans-serif"',
                            fontSize: "25px",
                            fontWeight: 700,
                        }}
                    >
                        Are you sure you want to sign out?
                    </Typography>

                    <div
                        style={{
                            display: "flex",
                            gap: "40px",
                        }}
                    >
                        <Button
                            color="adminPrimaryReverse"
                            sx={{
                                marginTop: 2,
                                boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
                                padding: "5px 25px",
                                borderRadius: "10px",
                                border: "2px solid rgba(0, 0, 0, 0.20)",
                                fontSize: "25px",
                            }}
                            onClick={() => {
                                setSignOutModalOpen(false);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            color="adminPrimary"
                            sx={{
                                marginTop: 2,
                                boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
                                padding: "5px 25px",
                                borderRadius: "10px",
                                fontSize: "25px",
                            }}
                            onClick={() => {
                                onSignOut();
                            }}
                        >
                            Sign Out
                        </Button>
                    </div>
                </Box>
            </Modal>

            <StyledTopbar>
                <AppBar>
                    <Toolbar
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 15px 10px 20px",
                        }}
                    >
                        <Box
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "20px",
                                whiteSpace: "nowrap",
                            }}
                        >
                            <Link to="/family">
                                <Logo
                                    height="65"
                                    width="65"
                                    style={{
                                        padding: 0,
                                        margin: "5px 20px -10px 20px",
                                    }}
                                />
                            </Link>

                            <Link to="/family/users">
                                <ColListItem
                                    key="Users"
                                    setActive={location.pathname === "/family/users"}
                                    activeColor={COLORS.ADMIN_GREEN}
                                >
                                    <UsageIcon />
                                    <ListItemText primary="Usage Report" />
                                </ColListItem>
                            </Link>

                            <Link to="/family/chat">
                                <ColListItem
                                    key="Chat"
                                    setActive={location.pathname === "/family/chat"}
                                    activeColor={COLORS.ADMIN_GREEN}
                                >
                                    <TopbarUsersIcon />
                                    <ListItemText primary="Chat" />
                                </ColListItem>
                            </Link>

                            <Link to="/family/newsletter">
                                <ColListItem
                                    key="Report"
                                    setActive={location.pathname === "/family/newsletter"}
                                    activeColor={COLORS.ADMIN_GREEN}
                                >
                                    <NewsletterIcon />
                                    <ListItemText primary="Newsletter" />
                                </ColListItem>
                            </Link>
                        </Box>

                        <Box
                            style={{
                                display: "flex",
                                whiteSpace: "nowrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            <div>
                                <IconButton
                                    size="large"
                                    aria-label="show 17 new notifications"
                                    aria-expanded={isProfileOpen ? "true" : undefined}
                                    onClick={handleNotificationClick}
                                >
                                    <Badge
                                        badgeContent={notificationsCount}
                                        sx={{
                                            "& .MuiBadge-badge": {
                                                color: COLORS.BACKGROUND,
                                                backgroundColor: "#6F306D",
                                                overlap: "circular",
                                            },
                                        }}
                                    >
                                        <NotificationsIcon
                                            style={{
                                                color: COLORS.ADMIN_GREEN,
                                            }}
                                        />
                                    </Badge>
                                </IconButton>

                                <Menu
                                    anchorEl={notificationAnchor}
                                    open={isNotificationOpen}
                                    onClose={handleNotificationClose}
                                >
                                    <MenuItem>Newsletter updated!</MenuItem>
                                </Menu>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    borderLeft: "solid 1px" + COLORS.GREY,
                                }}
                            >
                                <Spacer x={10} />
                                <ProfileButton
                                    variant="text"
                                    aria-expanded={isProfileOpen ? "true" : undefined}
                                    onClick={handleProfileClick}
                                >
                                    {displayName ? displayName : "--"}
                                    {profilePicture ? (
                                        <img
                                            src={profilePicture}
                                            alt={firstName + lastName + " profile picture"}
                                            style={{
                                                borderRadius: "50%",
                                                padding: 0,
                                                margin: 0,
                                            }}
                                        />
                                    ) : (
                                        <AccountCircle
                                            sx={{
                                                width: "40px",
                                                height: "40px",
                                            }}
                                        />
                                    )}
                                </ProfileButton>
                                <Menu
                                    anchorEl={profileAnchor}
                                    open={isProfileOpen}
                                    onClose={handleProfileClose}
                                    sx={{
                                        flexShrink: 0,
                                        boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
                                        '& .MuiPaper-root': {
                                            borderRadius: "1em",
                                        },
                                    }}
                                >
                                    <MenuItem>
                                        <HStack>
                                        {profilePicture ? (
                                            <img
                                            src={profilePicture}
                                            alt={firstName + lastName + " profile picture"}
                                            style={{
                                                borderRadius: "50%",
                                                padding: 0,
                                                margin: 0,
                                            }}
                                            />
                                        ) : (
                                            <AccountCircle
                                            sx={{
                                                width: "57px",
                                                height: "60px",
                                            }}
                                            />
                                        )}
                                        <Box style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "flex-start",
                                            margin: "0 0 0 10px",
                                        }}>
                                            <span style={{fontWeight:700}}>{displayFullName ? displayFullName : "--"}</span>
                                            <span style={{color: 'rgba(0,0,0,0.65)'}}>{email ? email : "--"}</span>
                                            <span style={{color: 'rgba(0,0,0,0.65)'}}>{userId ? userId : "--"}</span>
                                        </Box>
                                        
                                        </HStack>
                                    </MenuItem>
                                    <Divider />
                                    <MenuItem><StyledManageIcon />Manage Account</MenuItem>
                                    <Divider />
                                    <MenuItem onClick={() => setSignOutModalOpen(true)}>
                                        Sign out
                                    </MenuItem>
                                </Menu>
                            </div>
                        </Box>
                    </Toolbar>
                </AppBar>
            </StyledTopbar >
        </>
    );
};
