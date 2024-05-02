import React from "react";
import { HStack, VStack, SideNav, COLORS } from "../core";

import { Outlet } from "react-router-dom-v5-compat";

const Layout = () => {
  return (
    <HStack width="100%">
      <VStack
        width="100%"
        style={{ backgroundColor: COLORS.BACKGROUND }}
        padding={32}
      >
        <Outlet />
      </VStack>
    </HStack>
  );
};

export default Layout;
