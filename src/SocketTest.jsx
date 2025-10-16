import React, { useEffect } from "react";
import { io } from "socket.io-client";

const SocketTest = () => {
  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL, {
      auth: {
        token: localStorage.getItem("token"), // fixed → pass token
      },
      query: {
        projectId: "YOUR_PROJECT_ID_HERE", // must be valid ObjectId
      },
    });

    socket.on("connect", () => {
      console.log("✅ Connected! ID:", socket.id);
    });

    socket.on("pong", (msg) => {
      console.log("Server replied:", msg);
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected");
    });

    setTimeout(() => {
      socket.emit("ping", "Hello from client");
    }, 2000);

    return () => socket.disconnect();
  }, []);

  return 
};

export default SocketTest;
