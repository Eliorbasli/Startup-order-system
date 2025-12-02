const express = require("express");
const Redis = require("redis");

const app = express();

const REDIS_HOST = process.env.REDIS_HOST || "redis";
const REDIS_PORT = process.env.REDIS_PORT || 6379;
const PORT = process.env.PORT || 8000;

let startupNumber = null;

async function connectRedisWithRetry() {
  const client = Redis.createClient({
    socket: { host: REDIS_HOST, port: REDIS_PORT }
  });

  client.on("error", (err) => {
    console.log("Redis connection failed:", err.message);
  });

  while (true) {
    try {
      await client.connect();
      console.log("Connected to Redis!");

      // INCR to get startup order
      startupNumber = await client.incr("startup_counter");
      console.log(`Assigned startup order: #${startupNumber}`);

      return client;
    } catch (err) {
      console.log("Retrying Redis connection in 1 second...");
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

app.get("/", (req, res) => {
  res.send(`Hello! I am server #${startupNumber}`);
});

(async () => {
  await connectRedisWithRetry();

  app.listen(PORT, () => {
    console.log(
      `✨ Server #${startupNumber} is now UP and ready to serve HTTP requests on port ${PORT}!`
    );
  });
})();
