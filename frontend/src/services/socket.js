import { io } from "socket.io-client";

const apiUrl = import.meta.env.VITE_API_URL || "";
const socketUrl = apiUrl.replace(/\/api\/?$/, "") || window.location.origin;

const socket = io(socketUrl, {
  transports: ["websocket", "polling"],
  auth: {
    token: localStorage.getItem("token"),
  },
});

socket.on("connect", () => {
  console.log("🟢 Socket connected:", socket.id);
});

socket.on("disconnect", () => {
  console.log("🔴 Socket disconnected");
});

export default socket;