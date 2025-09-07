# API Documentation

[![Version](https://img.shields.io/badge/API_version-1.0.0-blue)](https://github.com)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-green)](https://nodejs.org)
[![Status](https://img.shields.io/badge/status-stable-brightgreen)](https://github.com)

Complete API reference for the Mini ToDo backend service. This RESTful API provides full CRUD operations for task management with comprehensive validation, security features, and error handling.

## Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Base URL & Headers](#base-url--headers)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Endpoints](#endpoints)
- [Data Models](#data-models)
- [Examples](#examples)
- [Testing](#testing)

## Overview

The Mini ToDo API is built with Node.js and Express, featuring:

- **RESTful Design**: Standard HTTP methods and status codes
- **JSON API**: All requests and responses use JSON format
- **Input Validation**: Joi schema validation for all inputs
- **Security**: Helmet.js, CORS, rate limiting, and input sanitization
- **Error Handling**: Comprehensive error responses with helpful messages
- **Logging**: Request/response logging with Morgan

### Key Features

- ✅ Full CRUD operations for tasks
- 🔒 Security middleware (Helmet, CORS, rate limiting)
- 🛡️ Input validation and sanitization
- 📊 Task statistics and analytics
- 🚀 High performance with optimized JSON storage
- 📝 Comprehensive error handling and logging

## Authentication

Currently, the API does not require authentication. All endpoints are publicly accessible for development purposes.

> **Production Note**: In production environments, implement proper authentication and authorization mechanisms.

## Base URL & Headers

### Base URL
```
http://localhost:3000/api
```

### Required Headers
```http
Content-Type: application/json
```

### Optional Headers
```http
Accept: application/json
User-Agent: YourApp/1.0.0
```

## Response Format

All API responses follow a consistent JSON structure:

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation completed successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Response
```json
{
  "error": true,
  "message": "Error description",
  "details": {
    // Additional error details (optional)
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Error Handling

### HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input or request format |
| 404 | Not Found - Resource not found |
| 422 | Unprocessable Entity - Validation error |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |

### Common Error Types

**Validation Error (400)**
```json
{
  "error": true,
  "message": "Validation failed",
  "details": {
    "field": "title",
    "error": "Title is required and must be between 1-500 characters"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Not Found Error (404)**
```json
{
  "error": true,
  "message": "Task not found",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Rate Limit Error (429)**
```json
{
  "error": true,
  "message": "Too many requests, please try again later",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **Limit**: 100 requests per 15 minutes per IP
- **Headers**: Rate limit info included in response headers
- **Reset**: Limit resets every 15 minutes

### Rate Limit Headers
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642248600000
```

## Endpoints

### Health Check

#### GET /health

Check API health and status.

**Response:**
```json
{
  "status": "OK",
  "message": "Todo API is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

### Tasks

#### GET /api/tasks

Retrieve all tasks with statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "title": "Learn React",
        "completed": false,
        "createdAt": "2024-01-15T10:00:00.000Z",
        "updatedAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "stats": {
      "total": 5,
      "completed": 2,
      "active": 3,
      "completionRate": 40
    }
  },
  "message": "Tasks retrieved successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### GET /api/tasks/:id

Retrieve a specific task by ID.

**Parameters:**
- `id` (string) - Task UUID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "title": "Learn React",
    "completed": false,
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z"
  },
  "message": "Task retrieved successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Error Response (404):**
```json
{
  "error": true,
  "message": "Task not found",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### POST /api/tasks

Create a new task.

**Request Body:**
```json
{
  "title": "Learn React",
  "completed": false
}
```

**Validation Rules:**
- `title`: Required, string, 1-500 characters, trimmed
- `completed`: Optional, boolean, defaults to false

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "title": "Learn React",
    "completed": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "Task created successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### PUT /api/tasks/:id

Update an existing task.

**Parameters:**
- `id` (string) - Task UUID

**Request Body:**
```json
{
  "title": "Learn React Hooks",
  "completed": true
}
```

**Validation Rules:**
- `title`: Optional, string, 1-500 characters, trimmed
- `completed`: Optional, boolean
- At least one field must be provided

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "title": "Learn React Hooks",
    "completed": true,
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:35:00.000Z"
  },
  "message": "Task updated successfully",
  "timestamp": "2024-01-15T10:35:00.000Z"
}
```

#### DELETE /api/tasks/:id

Delete a task.

**Parameters:**
- `id` (string) - Task UUID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "title": "Learn React",
    "completed": false,
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z"
  },
  "message": "Task deleted successfully",
  "timestamp": "2024-01-15T10:35:00.000Z"
}
```

#### GET /api/tasks/stats

Get task statistics only.

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 5,
    "completed": 2,
    "active": 3,
    "completionRate": 40
  },
  "message": "Task statistics retrieved successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Data Models

### Task Model

```typescript
interface Task {
  id: string;           // UUID v4 identifier
  title: string;        // Task description (1-500 characters)
  completed: boolean;   // Completion status
  createdAt: string;    // ISO 8601 date string
  updatedAt: string;    // ISO 8601 date string
}
```

### Task Statistics Model

```typescript
interface TaskStats {
  total: number;        // Total number of tasks
  completed: number;    // Number of completed tasks
  active: number;       // Number of active (incomplete) tasks
  completionRate: number; // Completion percentage (0-100)
}
```

### Validation Schemas

**Create Task Schema:**
```javascript
{
  title: Joi.string().min(1).max(500).trim().required(),
  completed: Joi.boolean().default(false)
}
```

**Update Task Schema:**
```javascript
{
  title: Joi.string().min(1).max(500).trim().optional(),
  completed: Joi.boolean().optional()
}.min(1) // At least one field required
```

## Examples

### Using cURL

**Create a task:**
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Node.js", "completed": false}'
```

**Get all tasks:**
```bash
curl http://localhost:3000/api/tasks
```

**Update a task:**
```bash
curl -X PUT http://localhost:3000/api/tasks/123e4567-e89b-12d3-a456-426614174000 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

**Delete a task:**
```bash
curl -X DELETE http://localhost:3000/api/tasks/123e4567-e89b-12d3-a456-426614174000
```

### Using JavaScript Fetch

**Create a task:**
```javascript
const response = await fetch('http://localhost:3000/api/tasks', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'Learn Express.js',
    completed: false
  })
});

const result = await response.json();
console.log(result);
```

**Get all tasks:**
```javascript
const response = await fetch('http://localhost:3000/api/tasks');
const tasks = await response.json();
console.log(tasks.data.tasks);
```

### Using Python Requests

**Create a task:**
```python
import requests

response = requests.post(
    'http://localhost:3000/api/tasks',
    json={'title': 'Learn Python', 'completed': False},
    headers={'Content-Type': 'application/json'}
)

print(response.json())
```

## Testing

### Manual Testing

You can test the API using:

1. **Postman**: Import the collection from `/docs/postman_collection.json`
2. **cURL**: Use the examples above
3. **Browser DevTools**: For GET requests
4. **REST Client**: VS Code extension for testing

### Health Check Test

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "Todo API is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Load Testing

For production readiness testing:

```bash
# Install autocannon for load testing
npm install -g autocannon

# Test API performance
autocannon -c 10 -d 30 http://localhost:3000/api/tasks
```

## Common Integration Patterns

### Frontend Integration

**React Hook Example:**
```javascript
const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/tasks');
      const data = await response.json();
      setTasks(data.data.tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (title) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      });
      const data = await response.json();
      setTasks(prev => [...prev, data.data]);
      return data;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  };

  return { tasks, loading, fetchTasks, createTask };
};
```

### Error Handling Best Practices

```javascript
const handleApiCall = async (apiCall) => {
  try {
    const response = await apiCall();
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'API call failed');
    }
    
    return await response.json();
  } catch (error) {
    if (error.name === 'TypeError') {
      throw new Error('Network error - please check your connection');
    }
    throw error;
  }
};
```

---

## Support

For API support and questions:

1. **Documentation**: Check this API documentation first
2. **Issues**: Create an issue in the project repository
3. **Examples**: See the `/examples` directory for more usage patterns

**API Version**: 1.0.0  
**Last Updated**: January 2024  
**Stability**: Stable