import express from 'express'
import mongoose from 'mongoose'
import { createClient } from 'redis'

const app = express();
const port = process.env.PORT || 8090;

const mongoUri = process.env.MONGO_URI;
const redisHost = process.env.REDIS_HOST;
const redisPort = process.env.REDIS_PORT;

let redisClient;

async function setupServices() {
  try {

    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');


    redisClient = createClient({
      url: `redis://${redisHost}:${redisPort}`
    });

    redisClient.on('error', (err) => console.log('Redis Client Error', err));
    await redisClient.connect();
    console.log('Connected to Redis');
  } catch (error) {
    console.error('Error connecting to services:', error);
  }
}

setupServices();


app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Node DevOps App</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        .text-blue { color: #2563eb; }
        .text-green { color: #16a34a; }
      </style>
    </head>
    <body>
      <h1 class="text-3xl font-bold text-blue-600 m-5 text-blue">Welcome to the Dockerized Node.js App</h1>
      <p class="text-2xl text-green-600 m-5 text-green">The application is running successfully and the server is Dockerized.</p>
    </body>
    </html>
  `);
});

app.get('/health', async (req, res) => {
  let mongoStatus = 'disconnected';
  if (mongoose.connection.readyState === 1) {
    mongoStatus = 'connected';
  }

  let redisStatus = 'disconnected';
  if (redisClient && redisClient.isOpen) {
    redisStatus = 'connected';
  }

  const health = {
    app: 'healthy',
    mongodb: mongoStatus,
    redis: redisStatus,
    timestamp: new Date()
  };

  if (mongoStatus !== 'connected' || redisStatus !== 'connected') {
    res.status(503).json(health);
  } else {
    res.status(200).json(health);
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
