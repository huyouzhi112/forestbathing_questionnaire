import socketio from "socket.io-client";
import React from "react";

export const socket = socketio.connect("http://192.168.2.14:3000/", {
      // below are engine.IO options
      transports: ['websocket'],
      reconnection: true,             // whether to reconnect automatically
      reconnectionAttempts: Infinity, // number of reconnection attempts before giving up
      reconnectionDelay: 1000,        // how long to initially wait before attempting a new reconnection
      reconnectionDelayMax: 5000,     // maximum amount of time to wait between reconnection attempts. Each attempt increases the reconnection delay by 2x along with a randomization factor
      randomizationFactor: 0.5,
    });
export const SocketContext = React.createContext();