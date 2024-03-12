import React from "react";
import { Routes, Route, Navigate } from "react-router-dom-v5-compat";

import { Home, Profile, Usage, Layout, Units, Newsletter } from "./pages";

const Private = (props) => {
  const { isLoggedIn } = props;

  return (
    <Routes>
      <Route path="/*" element={!isLoggedIn ?? <Navigate to="/login" />} />

      {window.location.pathname === "/login" ? <Navigate to="/" /> : <></>}

      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="units" element={<Units />} />
        <Route path="profile" element={<Profile />} />
        <Route path="usage" element={<Usage />} />
        <Route path="newsletter" element={<Newsletter />} />
      </Route>
    </Routes>
  );
};

export default Private;
