const WebSocket = require("ws");
const http = require("http");

const server = http.createServer();

const wss = new WebSocket.Server({ server });

const generateMockData = () => {
  return {
    d1: {
      v: Math.floor(Math.random() * 20) + 210, // 210-230V
      i: Math.random() * 2 + 0.1, // 0.1-2.1A
      p: Math.random() * 5 + 0.1, // 0.1-5.1W
      state: Math.random() > 0.1 ? 1 : 0, // 90% thời gian bật
    },
    d2: {
      v: Math.floor(Math.random() * 20) + 210,
      i: Math.random() * 2 + 0.1,
      p: Math.random() * 5 + 0.1,
      state: Math.random() > 0.1 ? 1 : 0,
    },
    d3: {
      v: Math.floor(Math.random() * 20) + 210,
      i: Math.random() * 2 + 0.1,
      p: Math.random() * 5 + 0.1,
      state: Math.random() > 0.1 ? 1 : 0,
    },
    d4: {
      v: Math.floor(Math.random() * 20) + 210,
      i: Math.random() * 2 + 0.1,
      p: Math.random() * 5 + 0.1,
      state: Math.random() > 0.1 ? 1 : 0,
    },
  };
};

wss.on("connection", (ws) => {
  console.log("Client connected");
  const interval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      const data = generateMockData();
      const message = `Data: ${JSON.stringify(data)}`;
      ws.send(message);
      console.log("Sent data:", data);
    }
  }, 2000);

  ws.on("close", () => {
    console.log("Client disconnected");
    clearInterval(interval);
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
    clearInterval(interval);
  });
});

const PORT = 81;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`WebSocket server running on ws://localhost:${PORT}`);
  console.log("Server will send mock data every 2 seconds");
});
