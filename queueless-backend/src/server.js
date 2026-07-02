require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  },
});

// Clients join a room per queue to receive live token/position updates
io.on('connection', (socket) => {
  socket.on('queue:subscribe', (queueId) => {
    socket.join(`queue:${queueId}`);
  });

  socket.on('queue:unsubscribe', (queueId) => {
    socket.leave(`queue:${queueId}`);
  });

  socket.on('disconnect', () => {
    // no-op; rooms are cleaned up automatically
  });
});

app.set('io', io);

const start = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`QueueLess API listening on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  });
};

start();

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});
