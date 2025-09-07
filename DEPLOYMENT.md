# Deployment Guide

[![Deployment](https://img.shields.io/badge/deployment-ready-brightgreen)](https://github.com)
[![Docker](https://img.shields.io/badge/docker-supported-blue)](https://docker.com)
[![Cloud](https://img.shields.io/badge/cloud-ready-blue)](https://github.com)

Comprehensive deployment guide for the Mini ToDo application, covering various deployment strategies from development to production environments.

## Table of Contents

- [Overview](#overview)
- [Pre-deployment Checklist](#pre-deployment-checklist)
- [Environment Configuration](#environment-configuration)
- [Production Build](#production-build)
- [Deployment Options](#deployment-options)
- [Docker Deployment](#docker-deployment)
- [Cloud Deployment](#cloud-deployment)
- [Monitoring & Maintenance](#monitoring--maintenance)
- [Troubleshooting](#troubleshooting)

## Overview

The Mini ToDo application supports multiple deployment strategies:

- **Development**: Local development with hot-reload
- **Staging**: Production-like environment for testing
- **Production**: Optimized build for live deployment
- **Container**: Docker-based deployment
- **Cloud**: Platform-as-a-Service deployment

### Deployment Architecture

```mermaid
graph TB
    subgraph "Development"
        DevFE[React Dev Server :3001]
        DevBE[Express Dev Server :3000]
    end
    
    subgraph "Production"
        subgraph "Frontend Options"
            StaticHost[Static Hosting<br/>Netlify/Vercel]
            CDN[CDN Distribution]
        end
        
        subgraph "Backend Options"
            VPS[VPS/Server<br/>DigitalOcean/AWS]
            PaaS[Platform Service<br/>Heroku/Railway]
            Container[Container Platform<br/>Docker/K8s]
        end
    end
    
    DevFE -.->|Build| StaticHost
    DevBE -.->|Deploy| VPS
    DevBE -.->|Deploy| PaaS
    DevBE -.->|Containerize| Container
```

## Pre-deployment Checklist

### Code Quality
- [ ] All tests passing
- [ ] Code linted and formatted
- [ ] No console.log statements in production code
- [ ] Error handling implemented
- [ ] Security vulnerabilities addressed

### Configuration
- [ ] Environment variables configured
- [ ] Production API endpoints set
- [ ] CORS settings configured
- [ ] Rate limiting configured
- [ ] File permissions set correctly

### Performance
- [ ] Bundle size optimized
- [ ] Images optimized
- [ ] API responses cached where appropriate
- [ ] Database queries optimized (if applicable)

### Security
- [ ] Security headers configured
- [ ] Input validation in place
- [ ] File upload restrictions set
- [ ] HTTPS enabled
- [ ] Secrets properly managed

### Monitoring
- [ ] Logging configured
- [ ] Health check endpoints working
- [ ] Error tracking setup (optional)
- [ ] Performance monitoring setup (optional)

## Environment Configuration

### Environment Variables

Create appropriate `.env` files for each environment:

#### Development (`.env.development`)
```env
# Server Configuration
NODE_ENV=development
PORT=3000
HOST=localhost

# CORS Configuration
CORS_ORIGIN=http://localhost:3001

# Logging
LOG_LEVEL=debug

# File Storage
DATA_PATH=./data/tasks.json
BACKUP_PATH=./data/backups/

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

#### Production (`.env.production`)
```env
# Server Configuration
NODE_ENV=production
PORT=${PORT:-3000}
HOST=0.0.0.0

# CORS Configuration
CORS_ORIGIN=https://yourdomain.com

# Logging
LOG_LEVEL=info

# File Storage
DATA_PATH=/app/data/tasks.json
BACKUP_PATH=/app/data/backups/

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=1000

# Security
TRUST_PROXY=1
```

#### Staging (`.env.staging`)
```env
# Server Configuration
NODE_ENV=staging
PORT=3000
HOST=0.0.0.0

# CORS Configuration
CORS_ORIGIN=https://staging.yourdomain.com

# Logging
LOG_LEVEL=debug

# File Storage
DATA_PATH=/app/data/tasks.json
BACKUP_PATH=/app/data/backups/

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=500
```

### Frontend Environment Variables

#### Production (`.env.production`)
```env
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_VERSION=1.0.0
REACT_APP_ENVIRONMENT=production
GENERATE_SOURCEMAP=false
```

#### Staging (`.env.staging`)
```env
REACT_APP_API_URL=https://staging-api.yourdomain.com
REACT_APP_VERSION=1.0.0-staging
REACT_APP_ENVIRONMENT=staging
GENERATE_SOURCEMAP=true
```

## Production Build

### Backend Production Build

1. **Install production dependencies:**
```bash
npm ci --production
```

2. **Create production startup script:**
```bash
# scripts/start-prod.sh
#!/bin/bash
export NODE_ENV=production
export PORT=${PORT:-3000}
node server.js
```

3. **Set file permissions:**
```bash
chmod +x scripts/start-prod.sh
mkdir -p data/backups
chmod 755 data
chmod 644 data/tasks.json
```

### Frontend Production Build

1. **Build the React application:**
```bash
cd src
npm run build
```

2. **Optimize build:**
```bash
# The build folder contains optimized files:
# - Minified JavaScript and CSS
# - Optimized images
# - Service worker (if configured)
# - Static assets with cache headers
```

3. **Serve static files (optional):**
```bash
# Using serve package
npm install -g serve
serve -s build -l 3001
```

## Deployment Options

### Option 1: Traditional VPS Deployment

#### Server Setup (Ubuntu/Debian)

1. **Install Node.js:**
```bash
# Using NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

2. **Create application user:**
```bash
sudo adduser --system --group --home /opt/todoapp todoapp
sudo mkdir -p /opt/todoapp/app
sudo chown todoapp:todoapp /opt/todoapp/app
```

3. **Deploy application:**
```bash
# Copy files to server
scp -r . user@server:/opt/todoapp/app/

# Install dependencies
cd /opt/todoapp/app
sudo -u todoapp npm ci --production
```

4. **Setup process manager (PM2):**
```bash
# Install PM2 globally
sudo npm install -g pm2

# Create PM2 ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'todo-api',
    script: './server.js',
    user: 'todoapp',
    cwd: '/opt/todoapp/app',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    instances: 'max',
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '500M',
    error_file: '/var/log/pm2/todo-api-error.log',
    out_file: '/var/log/pm2/todo-api-out.log',
    log_file: '/var/log/pm2/todo-api-combined.log'
  }]
};
EOF

# Start application
sudo -u todoapp pm2 start ecosystem.config.js
sudo -u todoapp pm2 save
sudo pm2 startup
```

5. **Setup reverse proxy (Nginx):**
```bash
# Install Nginx
sudo apt update
sudo apt install nginx

# Create Nginx configuration
sudo tee /etc/nginx/sites-available/todoapp << EOF
server {
    listen 80;
    server_name yourdomain.com;

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    location / {
        root /var/www/todoapp;
        try_files \$uri \$uri/ /index.html;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/todoapp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

6. **SSL Setup with Let's Encrypt:**
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Option 2: Heroku Deployment

1. **Prepare for Heroku:**
```bash
# Create Procfile
echo "web: node server.js" > Procfile

# Update package.json
{
  "scripts": {
    "start": "node server.js",
    "heroku-postbuild": "cd src && npm install && npm run build"
  },
  "engines": {
    "node": "18.x"
  }
}
```

2. **Deploy to Heroku:**
```bash
# Install Heroku CLI
npm install -g heroku

# Login and create app
heroku login
heroku create your-todo-app

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set CORS_ORIGIN=https://your-todo-app.herokuapp.com

# Deploy
git add .
git commit -m "Prepare for Heroku deployment"
git push heroku main

# Check logs
heroku logs --tail
```

### Option 3: Netlify/Vercel (Frontend Only)

#### Netlify Deployment

1. **Build settings:**
```bash
# netlify.toml
[build]
  publish = "src/build"
  command = "cd src && npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  REACT_APP_API_URL = "https://your-api-domain.com"
```

2. **Deploy:**
```bash
# Via Netlify CLI
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=src/build
```

#### Vercel Deployment

1. **Configuration:**
```json
// vercel.json
{
  "builds": [
    {
      "src": "src/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "build"
      }
    }
  ],
  "routes": [
    {
      "src": "/static/(.*)",
      "headers": {
        "cache-control": "public, max-age=31536000, immutable"
      }
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
```

2. **Deploy:**
```bash
# Via Vercel CLI
npm install -g vercel
vercel --prod
```

## Docker Deployment

### Dockerfile for Backend

```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S todoapp -u 1001

# Create data directory
RUN mkdir -p /app/data && chown -R todoapp:nodejs /app/data

# Switch to non-root user
USER todoapp

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start application
CMD ["node", "server.js"]
```

### Docker Compose for Full Stack

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - CORS_ORIGIN=http://localhost:3001
    volumes:
      - todo_data:/app/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: ./src
      dockerfile: Dockerfile
    ports:
      - "3001:80"
    environment:
      - REACT_APP_API_URL=http://localhost:3000
    depends_on:
      - backend
    restart: unless-stopped

volumes:
  todo_data:
```

### Frontend Dockerfile

```dockerfile
# src/Dockerfile
FROM node:18-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Deploy with Docker

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Scale backend
docker-compose up -d --scale backend=3

# Update
docker-compose pull
docker-compose up -d
```

## Cloud Deployment

### AWS Deployment

#### Using AWS ECS

1. **Create task definition:**
```json
{
  "family": "todo-app",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::ACCOUNT:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "todo-backend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/todo-app:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/todo-app",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### Google Cloud Platform

#### Using Cloud Run

```bash
# Build and deploy
gcloud builds submit --tag gcr.io/PROJECT_ID/todo-app
gcloud run deploy --image gcr.io/PROJECT_ID/todo-app --platform managed
```

### Azure Container Instances

```bash
# Deploy container
az container create \
  --resource-group myResourceGroup \
  --name todo-app \
  --image your-registry/todo-app:latest \
  --cpu 1 \
  --memory 1 \
  --ports 3000 \
  --environment-variables NODE_ENV=production
```

## Monitoring & Maintenance

### Health Monitoring

1. **Application health check:**
```bash
# Simple health check script
#!/bin/bash
response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health)
if [ $response != "200" ]; then
  echo "Health check failed: $response"
  # Restart application or send alert
fi
```

2. **Automated monitoring with Uptime Robot:**
- Set up HTTP(s) monitoring for `/health` endpoint
- Configure alert notifications
- Monitor response times

### Log Management

1. **Log rotation:**
```bash
# /etc/logrotate.d/todoapp
/var/log/pm2/*.log {
    daily
    missingok
    rotate 14
    compress
    notifempty
    create 0644 todoapp todoapp
    postrotate
        /usr/bin/pm2 reloadLogs
    endscript
}
```

2. **Centralized logging (optional):**
```javascript
// Enhanced logging with Winston
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});
```

### Backup Strategy

1. **Data backup script:**
```bash
#!/bin/bash
# backup-data.sh
DATE=$(date +%Y-%m-%d_%H-%M-%S)
BACKUP_DIR="/opt/todoapp/backups"
DATA_FILE="/opt/todoapp/app/data/tasks.json"

mkdir -p $BACKUP_DIR
cp $DATA_FILE "$BACKUP_DIR/tasks_$DATE.json"

# Keep only last 30 days of backups
find $BACKUP_DIR -name "tasks_*.json" -mtime +30 -delete
```

2. **Automated backups:**
```bash
# Add to crontab
0 2 * * * /opt/todoapp/scripts/backup-data.sh
```

### Performance Monitoring

1. **Basic metrics collection:**
```javascript
// Add to server.js
const usage = process.memoryUsage();
const metrics = {
  memory: {
    rss: usage.rss,
    heapTotal: usage.heapTotal,
    heapUsed: usage.heapUsed,
    external: usage.external
  },
  uptime: process.uptime(),
  timestamp: new Date().toISOString()
};
```

### Security Updates

1. **Dependency updates:**
```bash
# Regular security updates
npm audit
npm audit fix

# Update all dependencies
npm update
```

2. **System updates:**
```bash
# Ubuntu/Debian
sudo apt update && sudo apt upgrade -y
sudo reboot
```

## Troubleshooting

### Common Issues

#### Backend Not Starting

1. **Check logs:**
```bash
# PM2 logs
pm2 logs todo-api

# Direct logs
node server.js
```

2. **Common causes:**
- Port already in use: `lsof -i :3000`
- Missing environment variables
- File permission issues
- Missing dependencies

#### Frontend Build Failures

1. **Clear cache:**
```bash
cd src
rm -rf node_modules
rm package-lock.json
npm install
npm run build
```

2. **Check memory:**
```bash
# Increase memory for build
NODE_OPTIONS="--max_old_space_size=4096" npm run build
```

#### Database Connection Issues

1. **Check file permissions:**
```bash
ls -la data/
# Should be readable/writable by application user
```

2. **Check disk space:**
```bash
df -h
# Ensure sufficient space for data and logs
```

### Performance Issues

1. **Memory leaks:**
```bash
# Monitor memory usage
top -p $(pgrep -f "node.*server.js")

# Restart if memory usage is high
pm2 restart todo-api
```

2. **High CPU usage:**
```bash
# Check process usage
htop

# Profile application
node --inspect server.js
```

### Network Issues

1. **CORS errors:**
- Check CORS_ORIGIN environment variable
- Verify frontend URL matches CORS settings

2. **Rate limiting:**
- Check rate limit logs
- Adjust rate limiting settings if needed

### Recovery Procedures

#### Application Recovery

1. **Service restart:**
```bash
# PM2 restart
pm2 restart todo-api

# System service restart
sudo systemctl restart todoapp
```

2. **Full system recovery:**
```bash
# Rollback to previous version
git checkout previous-stable-tag
npm ci --production
pm2 restart todo-api
```

#### Data Recovery

1. **Restore from backup:**
```bash
# Find latest backup
ls -la /opt/todoapp/backups/

# Restore data
cp /opt/todoapp/backups/tasks_2024-01-15_02-00-00.json /opt/todoapp/app/data/tasks.json
pm2 restart todo-api
```

---

## Summary

This deployment guide covers comprehensive deployment strategies for the Mini ToDo application:

- **Multiple Environment Support**: Development, staging, and production configurations
- **Flexible Deployment Options**: Traditional VPS, PaaS, and container deployments
- **Security Best Practices**: SSL, security headers, and access controls
- **Monitoring and Maintenance**: Health checks, logging, and backup strategies
- **Troubleshooting**: Common issues and recovery procedures

Choose the deployment strategy that best fits your infrastructure requirements and technical expertise.

**Deployment Guide Version**: 1.0.0  
**Last Updated**: January 2024  
**Status**: Production Ready