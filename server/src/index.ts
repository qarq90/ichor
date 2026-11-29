import { createServer } from "node:http";
import { env } from "./env";
import { createApp } from "./app";
import { createSocketServer } from "./sockets";
import { startExpirySweep } from "./jobs/expiry-sweep";

const httpServer = createServer(createApp());
createSocketServer(httpServer);
startExpirySweep();

httpServer.listen(env.PORT, () => {
  console.log(`API + sockets listening on :${env.PORT}`);
});
