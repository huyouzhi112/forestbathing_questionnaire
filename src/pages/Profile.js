import React, { useEffect, useState } from "react";
import { Topbar, TopbarNew, HStack, VStack, COLORS, BREAK } from "../core";
import Typography from "@mui/material/Typography";
import Avatar from "@mui/material/Avatar";
import {
  PersonalityCard,
  PersonalCard,
  GameProfileCard,
  ContactCard,
} from "../components/ProfileCards";
import { isExpired, decodeToken } from "react-jwt";
import axios from "axios";
const API_PREFIX =
  process.env.REACT_APP_BACKEND_URL + "/api/braintaggerDashboard/";
const token = localStorage.getItem("token");
const API_PREFIX_USER = process.env.REACT_APP_BACKEND_URL + "/api/hamUser/";

const Profile = () => {
  // Get this info from the backend
  // const user =  {
  //   name: `${localStorage.getItem("first_name")} ${localStorage.getItem(
  //     "last_name"
  //   )}`,
  //   birthday: null,
  //   gender: null,
  //   number:
  //     localStorage.getItem("phone") == "null"
  //       ? JSON.parse(localStorage.getItem("phone"))
  //       : localStorage.getItem("phone"),
  //   email: localStorage.getItem("email"),
  //   activeSince: "January 2019",
  //   imgSrc: "https://www.jquery-az.com/html/images/banana.jpg",
  //   friends: 437,
  //   gamesDiscovered: 11,
  //   likes: 1302,
  //   nick_name: localStorage.getItem("nick_name"),
  // };
  const [user, setUser] = useState();
  const [personality, setPersonality] = useState({});

  useEffect(() => {
    axios
      .get(API_PREFIX + "personality", {
        headers: { Authorization: token },
      })
      .then((res) => {
        setPersonality(res.data.data);
      })
      .catch((err) => {
        console.log(err);
      });
    axios
      .get(API_PREFIX_USER + "getUserInfo", {
        headers: { Authorization: token },
      })
      .then((res) => {
        console.log(res.data.data);
        setUser(res.data.data);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  // Get this info from the backend

  return (
    <>
      {/* <Topbar h1="Profile" /> */}
      <TopbarNew />

      <HStack gap={20} padding={{ bottom: 24 }}>
        {user?.imgSrc ? (
          <Avatar
            alt="Profile"
            src={user?.imgSrc}
            sx={{ width: 214, height: 214 }}
          />
        ) : (
          <Avatar sx={{ width: 214, height: 214 }}>
            {user?.name.charAt(0)}
          </Avatar>
        )}
        <div>
          <Typography variant="h2" sx={{ mt: 3, mb: 1, fontWeight: 300 }}>
            Welcome Back{" "}
            <span style={{ color: COLORS.BLUE, fontWeight: 600 }}>
              {user?.name}!
            </span>
          </Typography>
          <Typography sx={{ fontWeight: 300 }}>
            Active member since {user?.activeSince}
          </Typography>
        </div>
      </HStack>

      <HStack gap={12} breakpoint={{ media: BREAK.mdDown, gap: 12 }}>
        <VStack gap={12}>
          <HStack gap={12}>
            <PersonalCard user={user} />

            <ContactCard user={user} />
          </HStack>

          <GameProfileCard
            friends={user?.friends}
            gamesDiscovered={user?.gamesDiscovered}
            likes={user?.likes}
            nick_name={user?.nick_name}
          />
        </VStack>

        <PersonalityCard personality={personality} />
      </HStack>
    </>
  );
};

export default Profile;
