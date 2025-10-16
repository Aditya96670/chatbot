import { io } from "socket.io-client";

let socketInstance = null;

export const initializeSocket = (projectId) => {
  if (!socketInstance) {
    console.log(`Initializing Socket IO`);
    socketInstance = io(import.meta.env.VITE_API_URL, {
      auth: {
        token: localStorage.getItem("token"),
      },
      query: {
        projectId,
      },
    });
  }
  return socketInstance;
};

// 🔹 Listen to a socket event
export const receiveMessage = (eventName, cb) => {
  if (!socketInstance) return;
  socketInstance.on(eventName, cb);
};

// 🔹 Remove a specific socket listener
export const removeMessageListener = (eventName, cb) => {
  if (!socketInstance) return;
  socketInstance.off(eventName, cb);
};

// 🔹 Emit a socket event
export const sendSocketMessage = (eventName, data) => {
  if (!socketInstance) return;
  console.log(
    `Sending ${eventName} event with data: ${JSON.stringify(data, null, 2)} to the server`
  );
  socketInstance.emit(eventName, data);
};
