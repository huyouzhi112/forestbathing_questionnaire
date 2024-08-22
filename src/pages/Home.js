import React, { useEffect, useState } from "react";
import { styled } from "@mui/system";
import { VStack, COLORS, Topbar, TopbarNew, Spacer, BREAK } from "../core";
import useMediaQuery from "@mui/material/useMediaQuery";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import { decodeToken } from "react-jwt";
import UsersIcon from "../../public/asset/icons/racewithme/users.svg";
import MinutesIcon from "../../public/asset/icons/racewithme/minutesPlay.svg";
import TravelIcon from "../../public/asset/icons/racewithme/distanceTraveled.svg";
import EarthIcon from "../../public/asset/icons/racewithme/earth.svg";
import { getHomeData } from "../api-calls/data-dashboard-api-calls";

const Card = styled("div")(({ theme }) => ({
  color: COLORS.BLUE,
  textAlign: "center",
  maxWidth: "200px",
  maxHeight: "200px",
  minWidth: "130px",
  padding: 10,
  margin: "12px 0",
  borderRadius: 12,
  aspectRatio: "1 / 1",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",

  [theme.breakpoints.down("sm")]: {
    padding: 20,
  },
}));

const CardImg = styled("img")({
  width: "auto",
  height: "40px",
});

const HomeCard = ({ title, body, img }) => (
  <Card
    sx={{
      boxShadow:
        "0px 0px 4px 0px #D9EFE8 inset, 0px 4px 10px 0px rgba(0, 0, 0, 0.15)",
      background:
        "radial-gradient(164.79% 111.25% at 50.00% 0.00%, rgba(214, 238, 231, 0.00) 0.55%, rgba(214, 238, 231, 0.90) 24.48%, rgba(214, 238, 231, 0.91) 42.71%, rgba(214, 238, 231, 0.95) 52.89%, #D6EEE7 75.80%, rgba(214, 238, 231, 0.06) 99.99%)",
    }}
  >
    {img}

    <Spacer y={5} />

    <Typography sx={{ fontSize: 25, fontWeight: 700, color: "black" }}>
      {body}
    </Typography>

    <Spacer y={5} />

    <Typography sx={{ fontSize: 10, fontWeight: 700, color: "black" }}>
      {title}
    </Typography>
  </Card>
);

const Home = ({ isLoggedInNew, notificationsCount, setNotificationsCount }) => {
  const mobile = useMediaQuery(BREAK.mdDown);
  const firstName = localStorage.getItem("first_name");
  const lastName = localStorage.getItem("last_name");
  const email = localStorage.getItem("email");
  const displayName = firstName && lastName ? `Hello ${firstName}!` : email;
  const user_type = localStorage.getItem("user_type");
  let token = localStorage.getItem("token");
  const cookies = document.cookie.split(";");
  for (let cookie of cookies) {
    cookie = cookie.trim();
    if (cookie.startsWith("__TOKEN=")) {
      token = decodeURIComponent(cookie.substring("__TOKEN=".length));
      break;
    }
  }
  const decode = decodeToken(token);
  const [todayInfo, setTodayInfo] = useState({
    users: 0,
    minutes: 0,
    pedals: 0,
    videos: 0,
  });
  const [orgInfo, setOrgInfo] = useState({
    users: 0,
    hours: 0,
    pedals: 0,
    videos: 0,
  });
  // let game_site = "";
  // if (decode?.subscription_info === "Basic_Hamuser") {
  //   console.log("Basic_Hamuser game site ");
  //   game_site = process.env.REACT_APP_BASIC_VERSION_URL;
  // } else if (decode.subscription_info === "Invalid_Hamuser") {
  //   console.log("invalid user game site ");
  // } else if (decode.subscription_info === "Premium_Hamuser") {
  //   console.log("premium user game site ");
  //   game_site = process.env.REACT_APP_PREMIUM_VERSION_URL;
  // }
  //console.log("user_type", user_type);

  // const { subscription_info } = decode;
  useEffect(() => {
    if(isLoggedInNew){
      getHomeData().then((resp) => {
        const data = resp.data;
        setTodayInfo(data.today_info);
        setOrgInfo(data.organization_info);
      });
    }
  }, []);
  return (
    <>
      <TopbarNew notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />

      <VStack
        justification="center"
        style={{
          backgroundColor: COLORS.BACKGROUND,
          minHeight: "100vh",
        }}
      >
        <Grid marginLeft={"10%"} overflow="hidden">
          <h1>{displayName ? displayName : "Hello !"}</h1>
          <h3>Today's updates</h3>

          <Grid
            container
            direction="row"
            spacing={2}
            sx={{ maxWidth: 2000, minWidth: 1200 }}
          >
            <Grid item sm={2} md={2} lg={2}>
              <HomeCard
                title="Today’s users"
                // get number from dataset
                body={todayInfo.users}
                img={<UsersIcon />}
              />
            </Grid>
            <Grid item sm={2} md={2} lg={2}>
              <HomeCard
                title="minutes played"
                body={todayInfo.minutes}
                img={<MinutesIcon />}
              />
            </Grid>
            <Grid item sm={2} md={2} lg={2}>
              <HomeCard
                title="Today's Pedal rotations "
                body={todayInfo.pedals}
                img={<TravelIcon />}
              />
            </Grid>
            <Grid item sm={2} md={2} lg={2}>
              <HomeCard
                title="Unique Videos Played"
                body={todayInfo.videos}
                img={<EarthIcon />}
              />
            </Grid>
          </Grid>
          <h3>Your organization has</h3>
          <Grid
            container
            direction="row"
            spacing={2}
            sx={{ maxWidth: 2000, minWidth: 1200 }}
          >
            <Grid item sm={2} md={2} lg={2}>
              <HomeCard
                title="Total users"
                // get number from dataset
                body={orgInfo.users}
                img={<UsersIcon />}
              />
            </Grid>

            <Grid item sm={2} md={2} lg={2}>
              <HomeCard
                title="Total hours played "
                body={Math.round(orgInfo.hours)}
                img={<MinutesIcon />}
              />
            </Grid>
            <Grid item sm={2} md={2} lg={2}>
              <HomeCard
                title="Pedal rotations"
                body={orgInfo.pedals}
                img={<TravelIcon />}
              />
            </Grid>
            <Grid item sm={2} md={2} lg={2}>
              <HomeCard title="Videos played" body={orgInfo.videos} img={<EarthIcon />} />
            </Grid>
          </Grid>
        </Grid>
      </VStack>
    </>
  );
};

export default Home;
