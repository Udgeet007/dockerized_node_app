import express from 'express'
import mongoose from 'mongoose'
import { createClient } from 'redis'
// import morgan from 'morgan'

const app = express();
const port = process.env.PORT || 8090;


// app.use(morgan('combined'));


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
  res.json({ message: 'The application is running successfully!', message1: 'Server is Dockerized...' });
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
