import { createServer } from "node:http";
import app from "./app.js";
import config from "./config/env.js";
import { initSocket } from "./config/socket.js";

const server = createServer(app);
initSocket(server);

server.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});