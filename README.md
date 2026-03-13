# Node.js DevOps Project

This is a containerized Node.js application orchestrated using Docker Compose. The application connects to a MongoDB database for persistence and a Redis server for caching.

## Prerequisites
- Docker installed on your system
- Docker Compose v2.0+ installed

## Project Structure
- `app.js` - Main application logic
- `package.json` - Node dependencies
- `Dockerfile` - Multi-stage optimized Docker build instructions
- `docker-compose.yml` - Services setup (`app`, `mongodb`, `redis`) with volumes and healthchecks
- `.env` - Environment variables configuration

---

## Environment Variables Configuration

The application Relies on environment variables to load connection strings and ports. These configuration values must never be hardcoded in the application code.

### Step 1: Set Up Your `.env` File
In the root directory of this project (`node-devops-project`), create a file named `.env`.

You can use the provided `.env` format as your base configuration. Here is the comprehensive baseline to get you started:

```env
# Application Port
PORT=8090

# MongoDB Connection String
# Connects to the 'devops_db' database in the 'mongodb' service
MONGO_URI=mongodb://mongodb:27017/devops_db

# Redis Host
# Refers to the 'redis' service defined in docker-compose.yml
REDIS_HOST=redis

# Redis Port
REDIS_PORT=6379
```

> **Note**: The `docker-compose.yml` is configured to read from this `.env` file automatically and pass these variables securely to the Node.js `app` container.

---

## Setup and Execution Steps

Follow these step-by-step instructions to compile the images and run the application stack.

### Step 1: Open Terminal
Navigate to the root directory where your `docker-compose.yml` is located:
```bash
cd node-devops-project
```

### Step 2: Build and Start Containers
Run the Docker Compose command to build the Node.js application image and start all backend services (MongoDB and Redis) simultaneously:
```bash
docker compose up --build
```

*(Optional: To run the containers in detached mode, use `docker compose up --build -d`. You can then view logs using `docker compose logs -f`)*

### Step 3: Wait for Healthchecks
The application has built-in smart orchestration. The Node.js application will wait until both MongoDB and Redis report a `healthy` status before booting the API. This guarantees no connection timeouts or race conditions on startup.

### Step 4: Access the Application
Once the terminal logs confirm the server is running on port `8090`, you can access the application through your web browser or `curl`:

- **Check base connectivity**:
  ```bash
  curl http://localhost:8090
  ```
  *Expected Output:* `{"message":"The application is running successfully!"}`

- **Check overall system health**:
  ```bash
  curl http://localhost:8090/health
  ```
  *Expected Output:* `{"app":"healthy","mongodb":"connected","redis":"connected","timestamp":"..."}`

### Step 5: Shutting Down
To elegantly stop and remove the containers, networks, and images created by `up`, press `CTRL+C` in the active terminal, or if running detached, execute:
```bash
docker compose down
```

*(Note: Data inside MongoDB and Redis will persist due to the configured Docker volumes (`mongo_data` and `redis_data`)).*

---

## Bonus Features Implemented
- **Multi-stage Docker Build**: Reduces the final image size and improves security by separating build operations from production execution layers.
- **Optimized Docker Image**: Used `node:18-alpine` for a tiny footprint, shrinking vulnerabilities. The app also runs as a non-root `node` user instead of root.
- **Container Health Checks**: Added native Docker healthchecks to the `mongodb` and `redis` services. The `app` gracefully waits until these dependencies are absolutely ready before starting itself to prevent crashed application containers.
- **Logging Configuration**: Integrated the `morgan` middleware to automatically capture and log incoming HTTP requests in standard "combined" format for easy operational visibility.
