# Startup-Order Web Server System

A containerized system demonstrating parallel server startup with chronological ordering tracking using Docker, Node.js, Nginx, and Redis.

## Overview

This project launches multiple web servers (N containers) simultaneously, with each server reporting its startup order. When you visit the application, you'll see which server responded and its position in the startup sequence.

**Example response:**
```
Hello! I am server #3
```

The number indicates this server was the 3rd to become ready among all running instances.

## Tech Stack

- **Node.js** - Lightweight HTTP server handling requests
- **Redis** - Global atomic counter for tracking startup sequence
- **Nginx** - Reverse proxy exposing the system on port 80
- **Docker Compose** - Container orchestration with easy scaling
- **Docker DNS** - Built-in round-robin load balancing

## Key Features

### 🔢 Dynamic Scaling
Launch any number of servers with a single command:
```bash
docker compose up --build --scale web=N
```

### 📊 Sequential Startup Tracking
Each server connects to Redis and executes `INCR startup_counter`. Redis atomically returns sequential numbers (1, 2, 3...) based on connection order.

### ⚖️ Automatic Load Balancing
Nginx forwards all traffic to the service name `web:8000`. Docker's internal DNS automatically distributes requests across all running containers using round-robin.

### 💾 Stateless Architecture
Web servers only store their assigned startup number. No session state or inter-server communication required.

### 🔄 Ephemeral Counter
Redis runs without persistence, so the startup counter automatically resets with each deployment.

## Project Structure

```
startup-order-system/
├── docker-compose.yml
├── nginx/
│   └── nginx.conf
└── web/
    ├── Dockerfile
    ├── package.json
    └── server.js
```

## How It Works

### 1. Redis - Counter Service
A single Redis instance maintains the `startup_counter` key. Each web server atomically increments this value to determine its position in the startup sequence.

### 2. Web Servers - Node.js
Each server follows this startup flow:
1. Connect to Redis
2. Execute `INCR startup_counter`
3. Store the returned number
4. Start HTTP listener on port 8000
5. Respond to requests with: `Hello! I am server #X`

### 3. Nginx - Reverse Proxy
Nginx listens on port 80 and forwards all traffic to `web:8000`. Docker's DNS resolution automatically distributes requests among all containers.

### 4. Docker Compose - Orchestration
The `--scale` flag creates multiple instances of the web service. Docker DNS resolves the service name `web` to all running containers (`web_1`, `web_2`, `web_3`, etc.).

## Usage

### Start the System

1. **Navigate to project directory:**
   ```bash
   cd startup-order-system
   ```

2. **Launch with N servers (example: 5 servers):**
   ```bash
   docker compose up --build --scale web=5
   ```

3. **Access the application:**
   ```
   http://localhost
   ```

Each browser refresh will display a response from a different server, showing its startup order number (1 through N).

### Stop the System
```bash
docker compose down
```

## Example Output

Starting 3 servers:
```bash
docker compose up --build --scale web=3
```

Visiting `http://localhost` multiple times might show:
- `Hello! I am server #2`
- `Hello! I am server #1`
- `Hello! I am server #3`
- `Hello! I am server #1`
- ...

The numbers represent startup order, while the sequence depends on Nginx's load balancing rotation.

## Notes

- The startup order reflects when each server successfully connected to Redis, not when the container started
- Redis counter resets when the system is restarted (no data persistence)
- All servers run identically - the only difference is their assigned number
- Load balancing is handled automatically by Docker's internal DNS

## Requirements

- Docker
- Docker Compose

No other dependencies needed - everything runs in containers!