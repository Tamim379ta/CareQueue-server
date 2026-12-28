import { Server } from "socket.io";
import config from "./env.js";

let io;
const room = (doctorId, date) => `queue:${doctorId}:${date}`;

export const initSocket = (server) => {
  io = new Server(server, { cors: { origin: config.clientUrl } });
  io.on("connection", (socket) => {
    socket.on("join", (data) => {
      if (data?.doctorId && data?.date) socket.join(room(data.doctorId, data.date));
    });
  });
};

export const notifyQueue = (doctorId, date) =>
  io?.to(room(doctorId, date)).emit("queue:changed");