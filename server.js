const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let sessions = {}; // { PIN: {players: [], currentQuestion: 0, scores: {}} }

io.on("connection", (socket) => {
  console.log("Nuovo client connesso");

  socket.on("createSession", (pin) => {
    sessions[pin] = { players: [], currentQuestion: 0, scores: {} };
    socket.join(pin);
    io.to(pin).emit("sessionCreated", pin);
  });

  socket.on("joinSession", ({ pin, name }) => {
    if (sessions[pin]) {
      sessions[pin].players.push(name);
      sessions[pin].scores[name] = 0;
      socket.join(pin);
      io.to(pin).emit("updatePlayers", sessions[pin].players);
    }
  });

  socket.on("startQuestion", ({ pin, question }) => {
    io.to(pin).emit("newQuestion", question);
  });

  socket.on("answer", ({ pin, name, correct }) => {
    if (correct) sessions[pin].scores[name] += 10;
    io.to(pin).emit("updateScores", sessions[pin].scores);
  });
});

server.listen(3000, () => {
  console.log("Server in ascolto su http://localhost:3000");
});
