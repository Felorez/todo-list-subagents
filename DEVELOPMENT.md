# Development Guide

[![Development](https://img.shields.io/badge/development-friendly-blue)](https://github.com)
[![Code Style](https://img.shields.io/badge/code_style-standard-brightgreen)](https://standardjs.com)
[![Contributing](https://img.shields.io/badge/contributing-welcome-green)](CONTRIBUTING.md)

Comprehensive development workflow guide for the Mini ToDo application, covering setup, coding standards, testing practices, and contribution guidelines.

## Table of Contents

- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Git Workflow](#git-workflow)
- [Code Review Process](#code-review-process)
- [Performance Guidelines](#performance-guidelines)
- [Debugging Guide](#debugging-guide)
- [Contributing](#contributing)

## Development Setup

### Prerequisites

- **Node.js**: Version 18.0.0 or higher
- **npm**: Latest version (comes with Node.js)
- **Git**: Version 2.0 or higher
- **VS Code** (recommended): With suggested extensions

### Initial Setup

1. **Clone the repository:**
```bash
git clone <repository-url>
cd todo-list-subagents
```

2. **Install dependencies:**
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd src
npm install
cd ..
```

3. **Setup environment:**
```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

4. **Verify setup:**
```bash
# Start backend
npm run dev

# In another terminal, start frontend
cd src
npm start
```

### Recommended Development Tools

#### VS Code Extensions

Create `.vscode/extensions.json`:
```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-json",
    "redhat.vscode-yaml",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

#### VS Code Settings

Create `.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "javascript.updateImportsOnFileMove.enabled": "always",
  "typescript.updateImportsOnFileMove.enabled": "always",
  "emmet.includeLanguages": {
    "javascript": "javascriptreact"
  }
}
```

#### Development Scripts

Common development commands:

```bash
# Backend development
npm run dev          # Start with nodemon (auto-restart)
npm start           # Start production server
npm test            # Run backend tests
npm run lint        # Lint backend code

# Frontend development (from src/ directory)
npm start           # Start React dev server
npm run build       # Build for production
npm test            # Run React tests
npm run eject       # Eject from Create React App

# Full-stack development
npm run dev:full    # Start both backend and frontend
npm run test:all    # Run all tests
npm run lint:all    # Lint all code
```

## Project Structure

### Directory Layout

```
todo-list-subagents/
├── 📁 Backend (Node.js/Express)
│   ├── server.js              # Main server entry point
│   ├── package.json           # Backend dependencies
│   ├── .env                   # Environment variables
│   │
│   ├── 📁 routes/             # API route handlers
│   │   └── taskRoutes.js      # Task CRUD endpoints
│   │
│   ├── 📁 services/           # Business logic layer
│   │   └── TaskService.js     # Task operations
│   │
│   ├── 📁 models/             # Data models
│   │   └── Task.js            # Task model definition
│   │
│   ├── 📁 middleware/         # Express middleware
│   │   ├── errorHandler.js    # Global error handling
│   │   └── validation.js      # Input validation & security
│   │
│   ├── 📁 data/               # Data storage
│   │   └── tasks.json         # Task data persistence
│   │
│   └── 📁 tests/              # Backend tests
│       ├── unit/              # Unit tests
│       ├── integration/       # Integration tests
│       └── fixtures/          # Test data
│
├── 📁 Frontend (React)
│   ├── public/
│   │   └── index.html         # HTML template
│   │
│   ├── src/
│   │   ├── App.js             # Main application component
│   │   ├── App.css            # App-specific styles
│   │   ├── index.js           # React entry point
│   │   ├── index.css          # Global styles
│   │   │
│   │   ├── 📁 components/     # React components
│   │   ├── 📁 hooks/          # Custom React hooks
│   │   ├── 📁 utils/          # Utility functions
│   │   ├── 📁 styles/         # Shared styles
│   │   └── 📁 __tests__/      # Frontend tests
│   │
│   └── package.json           # Frontend dependencies
│
└── 📁 Documentation
    ├── README.md              # Main documentation
    ├── API.md                 # API documentation
    ├── ARCHITECTURE.md        # System design
    └── ...                    # Other docs
```

### File Naming Conventions

- **Components**: PascalCase (`TaskForm.js`, `TaskItem.js`)
- **Hooks**: camelCase with 'use' prefix (`useTasks.js`, `useLocalStorage.js`)
- **Utilities**: camelCase (`taskHelpers.js`, `storage.js`)
- **Constants**: UPPER_SNAKE_CASE (`API_ENDPOINTS.js`)
- **Styles**: Match component name (`TaskForm.css`)

## Development Workflow

### Daily Development Process

1. **Start the day:**
```bash
# Pull latest changes
git pull origin main

# Check for dependency updates
npm outdated
cd src && npm outdated

# Start development servers
npm run dev:full
```

2. **Development cycle:**
```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes
# ... development work ...

# Test changes
npm run test:all
npm run lint:all

# Commit changes
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/new-feature
```

3. **End of day:**
```bash
# Save work
git add .
git commit -m "wip: work in progress on feature"
git push origin feature/new-feature
```

### Feature Development Workflow

```mermaid
graph LR
    A[Create Branch] --> B[Develop Feature]
    B --> C[Write Tests]
    C --> D[Run Tests]
    D --> E{Tests Pass?}
    E -->|No| B
    E -->|Yes| F[Code Review]
    F --> G{Review OK?}
    G -->|No| B
    G -->|Yes| H[Merge to Main]
```

## Coding Standards

### JavaScript/React Standards

#### General Principles

1. **Consistency**: Follow existing code patterns
2. **Readability**: Write self-documenting code
3. **Maintainability**: Keep functions small and focused
4. **Performance**: Optimize for user experience

#### Code Style

**Use Prettier for formatting:**
```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

**ESLint configuration:**
```json
// .eslintrc.js
module.exports = {
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended'
  ],
  rules: {
    'no-console': 'warn',
    'no-unused-vars': 'error',
    'react/prop-types': 'error',
    'react/jsx-key': 'error'
  }
};
```

#### React Best Practices

**Component Structure:**
```javascript
// Good component structure
import React, { useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import './TaskItem.css';

const TaskItem = ({ task, onToggle, onUpdate, onDelete }) => {
  // 1. State declarations
  const [isEditing, setIsEditing] = useState(false);
  
  // 2. Computed values
  const displayText = useMemo(() => 
    task.text.length > 50 ? `${task.text.slice(0, 50)}...` : task.text
  , [task.text]);
  
  // 3. Event handlers
  const handleToggle = useCallback(() => {
    onToggle(task.id);
  }, [task.id, onToggle]);
  
  // 4. Effects (if any)
  // useEffect calls
  
  // 5. Render helpers (if needed)
  const renderEditMode = () => {
    // Complex render logic
  };
  
  // 6. Main render
  return (
    <div className="task-item">
      {/* JSX */}
    </div>
  );
};

// 7. PropTypes
TaskItem.propTypes = {
  task: PropTypes.shape({
    id: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    completed: PropTypes.bool.isRequired
  }).isRequired,
  onToggle: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default TaskItem;
```

**Custom Hooks Pattern:**
```javascript
// Custom hook best practices
import { useState, useEffect, useCallback } from 'react';

export const useTasks = () => {
  // State
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Operations
  const addTask = useCallback((text) => {
    try {
      // Implementation
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    }
  }, []);
  
  // Return stable API
  return {
    tasks,
    loading,
    error,
    addTask,
    // ... other operations
  };
};
```

#### Backend Best Practices

**Route Handler Structure:**
```javascript
// routes/taskRoutes.js
const express = require('express');
const router = express.Router();
const TaskService = require('../services/TaskService');
const { validateRequest } = require('../middleware/validation');
const { createTaskSchema } = require('../schemas/taskSchemas');

/**
 * POST /api/tasks
 * Create a new task
 */
router.post('/', validateRequest(createTaskSchema), async (req, res, next) => {
  try {
    const taskData = req.body;
    const newTask = await TaskService.createTask(taskData);
    
    res.status(201).json({
      success: true,
      data: newTask.toJSON(),
      message: 'Task created successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
```

**Service Layer Pattern:**
```javascript
// services/TaskService.js
const fs = require('fs').promises;
const Task = require('../models/Task');

class TaskService {
  static async createTask(taskData) {
    // 1. Validate input
    if (!taskData.title || taskData.title.trim().length === 0) {
      throw new Error('Task title is required');
    }
    
    // 2. Create task
    const task = new Task({
      title: taskData.title.trim(),
      completed: taskData.completed || false
    });
    
    // 3. Save to storage
    await this.saveTask(task);
    
    // 4. Return result
    return task;
  }
  
  static async saveTask(task) {
    // Implementation
  }
}

module.exports = TaskService;
```

### CSS/Styling Standards

#### CSS Organization

```css
/* TaskItem.css */
/* 1. Component root */
.task-item {
  /* Layout */
  display: flex;
  align-items: center;
  
  /* Spacing */
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
  
  /* Visual */
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius);
  
  /* Interaction */
  transition: all 0.2s ease;
}

/* 2. Component states */
.task-item:hover {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-sm);
}

.task-item--completed {
  opacity: 0.7;
}

/* 3. Child elements */
.task-item__checkbox {
  margin-right: var(--spacing-sm);
}

.task-item__text {
  flex: 1;
  font-size: var(--font-size-base);
  line-height: 1.5;
}

.task-item__actions {
  display: flex;
  gap: var(--spacing-xs);
}

/* 4. Responsive design */
@media (max-width: 768px) {
  .task-item {
    padding: var(--spacing-sm);
  }
  
  .task-item__text {
    font-size: var(--font-size-sm);
  }
}
```

#### CSS Custom Properties

```css
/* index.css - Design tokens */
:root {
  /* Colors */
  --color-primary: #007bff;
  --color-success: #28a745;
  --color-warning: #ffc107;
  --color-danger: #dc3545;
  --color-white: #ffffff;
  --color-gray-100: #f8f9fa;
  --color-gray-500: #6c757d;
  --color-border: #e9ecef;
  
  /* Spacing */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 3rem;
  
  /* Typography */
  --font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.25rem;
  --font-size-xl: 1.5rem;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
  
  /* Border radius */
  --border-radius: 0.375rem;
  --border-radius-lg: 0.5rem;
}
```

### Error Handling Standards

#### Frontend Error Handling

```javascript
// Error boundary component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Log to error reporting service
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <details>
            {this.state.error && this.state.error.toString()}
          </details>
        </div>
      );
    }
    
    return this.props.children;
  }
}
```

#### Backend Error Handling

```javascript
// middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  
  // Log error
  console.error(err);
  
  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }
  
  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error = { message, statusCode: 400 };
  }
  
  res.status(error.statusCode || 500).json({
    error: true,
    message: error.message || 'Server Error',
    timestamp: new Date().toISOString()
  });
};

module.exports = errorHandler;
```

## Testing Guidelines

### Testing Strategy

```mermaid
graph TB
    A[Unit Tests] --> D[Integration Tests]
    B[Component Tests] --> D
    C[API Tests] --> D
    D --> E[End-to-End Tests]
    E --> F[Manual Testing]
```

### Frontend Testing

#### Component Testing with React Testing Library

```javascript
// __tests__/TaskItem.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskItem from '../components/TaskItem';

const mockTask = {
  id: '1',
  text: 'Test task',
  completed: false,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z'
};

const mockHandlers = {
  onToggle: jest.fn(),
  onUpdate: jest.fn(),
  onDelete: jest.fn()
};

describe('TaskItem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  test('renders task text correctly', () => {
    render(<TaskItem task={mockTask} {...mockHandlers} />);
    expect(screen.getByText('Test task')).toBeInTheDocument();
  });
  
  test('calls onToggle when checkbox is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskItem task={mockTask} {...mockHandlers} />);
    
    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);
    
    expect(mockHandlers.onToggle).toHaveBeenCalledWith('1');
  });
  
  test('enters edit mode when text is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskItem task={mockTask} {...mockHandlers} />);
    
    const taskText = screen.getByText('Test task');
    await user.click(taskText);
    
    expect(screen.getByDisplayValue('Test task')).toBeInTheDocument();
  });
});
```

#### Hook Testing

```javascript
// __tests__/useTasks.test.js
import { renderHook, act } from '@testing-library/react';
import { useTasks } from '../hooks/useTasks';

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn()
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

describe('useTasks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue('[]');
  });
  
  test('should initialize with empty tasks', () => {
    const { result } = renderHook(() => useTasks());
    expect(result.current.tasks).toEqual([]);
  });
  
  test('should add a task', () => {
    const { result } = renderHook(() => useTasks());
    
    act(() => {
      result.current.addTask('New task');
    });
    
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].text).toBe('New task');
  });
});
```

### Backend Testing

#### API Integration Testing

```javascript
// tests/integration/taskRoutes.test.js
const request = require('supertest');
const app = require('../../server');

describe('/api/tasks', () => {
  describe('POST /api/tasks', () => {
    test('should create a new task', async () => {
      const taskData = {
        title: 'Test task',
        completed: false
      };
      
      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Test task');
      expect(response.body.data.id).toBeDefined();
    });
    
    test('should return validation error for empty title', async () => {
      const taskData = { title: '' };
      
      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(400);
      
      expect(response.body.error).toBe(true);
      expect(response.body.message).toContain('title');
    });
  });
});
```

#### Unit Testing Services

```javascript
// tests/unit/TaskService.test.js
const TaskService = require('../../services/TaskService');
const fs = require('fs').promises;

// Mock file system
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
    writeFile: jest.fn()
  }
}));

describe('TaskService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  describe('createTask', () => {
    test('should create a task with valid data', async () => {
      fs.readFile.mockResolvedValue('[]');
      fs.writeFile.mockResolvedValue();
      
      const taskData = { title: 'Test task' };
      const result = await TaskService.createTask(taskData);
      
      expect(result.title).toBe('Test task');
      expect(result.id).toBeDefined();
      expect(result.completed).toBe(false);
    });
    
    test('should throw error for invalid data', async () => {
      const taskData = { title: '' };
      
      await expect(TaskService.createTask(taskData))
        .rejects.toThrow('Task title is required');
    });
  });
});
```

### Test Configuration

#### Jest Configuration

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapping: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy'
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/index.js',
    '!src/reportWebVitals.js'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

#### Test Setup

```javascript
// src/setupTests.js
import '@testing-library/jest-dom';

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};
```

## Git Workflow

### Branch Naming Convention

- **Feature branches**: `feature/description` (e.g., `feature/add-task-categories`)
- **Bug fixes**: `fix/description` (e.g., `fix/task-deletion-error`)
- **Hotfixes**: `hotfix/description` (e.g., `hotfix/security-patch`)
- **Releases**: `release/version` (e.g., `release/1.2.0`)

### Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

**Types:**
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Changes that do not affect the meaning of the code
- `refactor`: A code change that neither fixes a bug nor adds a feature
- `perf`: A code change that improves performance
- `test`: Adding missing tests or correcting existing tests
- `chore`: Changes to the build process or auxiliary tools

**Examples:**
```
feat(tasks): add task priority levels
fix(api): resolve task deletion validation error
docs(readme): update installation instructions
style(components): format TaskItem component
refactor(hooks): simplify task state management
perf(frontend): optimize task list rendering
test(api): add integration tests for task endpoints
chore(deps): update dependencies to latest versions
```

### Git Hooks

#### Pre-commit Hook

```bash
#!/bin/sh
# .git/hooks/pre-commit

# Run linting
npm run lint
if [ $? -ne 0 ]; then
  echo "Linting failed. Please fix the issues before committing."
  exit 1
fi

# Run tests
npm test -- --watchAll=false
if [ $? -ne 0 ]; then
  echo "Tests failed. Please fix the issues before committing."
  exit 1
fi
```

#### Commit Message Hook

```bash
#!/bin/sh
# .git/hooks/commit-msg

# Check commit message format
commit_regex='^(feat|fix|docs|style|refactor|perf|test|chore)(\(.+\))?: .{1,50}'

if ! grep -qE "$commit_regex" "$1"; then
  echo "Invalid commit message format."
  echo "Use: <type>[optional scope]: <description>"
  echo "Example: feat(tasks): add task priority levels"
  exit 1
fi
```

## Code Review Process

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Code is commented where necessary
- [ ] Documentation updated
- [ ] No new warnings or errors
```

### Review Guidelines

#### For Authors

1. **Self-review first**: Review your own code before requesting review
2. **Small PRs**: Keep changes focused and manageable
3. **Clear description**: Explain what and why, not just how
4. **Test coverage**: Include appropriate tests
5. **Documentation**: Update docs if needed

#### For Reviewers

1. **Be constructive**: Provide helpful feedback
2. **Ask questions**: Understand the reasoning
3. **Suggest improvements**: Offer better alternatives
4. **Check thoroughly**: Review code, tests, and documentation
5. **Approve explicitly**: Use GitHub's review features

## Performance Guidelines

### Frontend Performance

#### React Performance

```javascript
// Use React.memo for expensive components
const TaskItem = React.memo(({ task, onToggle, onUpdate, onDelete }) => {
  // Component implementation
}, (prevProps, nextProps) => {
  // Custom comparison function if needed
  return prevProps.task.id === nextProps.task.id &&
         prevProps.task.completed === nextProps.task.completed;
});

// Use useCallback for event handlers
const TaskList = ({ tasks, onToggle, onUpdate, onDelete }) => {
  const handleToggle = useCallback((taskId) => {
    onToggle(taskId);
  }, [onToggle]);

  const handleUpdate = useCallback((taskId, newText) => {
    onUpdate(taskId, newText);
  }, [onUpdate]);

  // Rest of component
};

// Use useMemo for expensive calculations
const TaskStats = ({ tasks }) => {
  const stats = useMemo(() => {
    return calculateTaskStatistics(tasks);
  }, [tasks]);

  return <div>{/* Render stats */}</div>;
};
```

#### Bundle Optimization

```javascript
// Lazy loading components
const TaskSettings = React.lazy(() => import('./TaskSettings'));

// Code splitting with dynamic imports
const loadTaskExporter = () => import('./utils/taskExporter');

// Use the component with Suspense
<Suspense fallback={<div>Loading...</div>}>
  <TaskSettings />
</Suspense>
```

### Backend Performance

#### Database Optimization

```javascript
// Efficient file operations
const TaskService = {
  async batchUpdateTasks(updates) {
    // Read once
    const tasks = await this.getAllTasks();
    
    // Apply all updates in memory
    updates.forEach(update => {
      const taskIndex = tasks.findIndex(t => t.id === update.id);
      if (taskIndex !== -1) {
        tasks[taskIndex] = { ...tasks[taskIndex], ...update };
      }
    });
    
    // Write once
    await this.saveTasks(tasks);
  }
};
```

#### Caching Strategies

```javascript
// Simple in-memory cache
class CacheService {
  constructor() {
    this.cache = new Map();
    this.ttl = 5 * 60 * 1000; // 5 minutes
  }
  
  get(key) {
    const item = this.cache.get(key);
    if (item && Date.now() - item.timestamp < this.ttl) {
      return item.data;
    }
    this.cache.delete(key);
    return null;
  }
  
  set(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }
}
```

## Debugging Guide

### Frontend Debugging

#### React DevTools

1. **Install React DevTools** browser extension
2. **Component inspection**: View props, state, and hooks
3. **Performance profiling**: Identify slow components
4. **Time travel debugging**: Replay component changes

#### Browser DevTools

```javascript
// Debug hooks
const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  
  // Debug logging in development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Tasks updated:', tasks);
    }
  }, [tasks]);
  
  return { tasks, setTasks };
};

// Error boundaries for better error handling
const TaskErrorBoundary = ({ children }) => {
  return (
    <ErrorBoundary fallback={<TaskErrorFallback />}>
      {children}
    </ErrorBoundary>
  );
};
```

### Backend Debugging

#### Node.js Debugging

```bash
# Start with debugger
node --inspect server.js

# Debug with nodemon
nodemon --inspect server.js

# Chrome DevTools debugging
# Open chrome://inspect in Chrome
```

#### Logging

```javascript
// Enhanced logging
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.simple()
    }),
    new winston.transports.File({ 
      filename: 'logs/app.log',
      level: 'info'
    }),
    new winston.transports.File({ 
      filename: 'logs/error.log',
      level: 'error'
    })
  ]
});

// Usage in routes
router.post('/tasks', async (req, res, next) => {
  try {
    logger.info('Creating task', { body: req.body });
    const task = await TaskService.createTask(req.body);
    logger.info('Task created successfully', { taskId: task.id });
    res.json({ success: true, data: task });
  } catch (error) {
    logger.error('Failed to create task', { error: error.message, stack: error.stack });
    next(error);
  }
});
```

## Contributing

### Getting Started

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Write tests**
5. **Submit a pull request**

### Contribution Checklist

- [ ] Code follows project style guidelines
- [ ] Tests written and passing
- [ ] Documentation updated
- [ ] Commit messages follow convention
- [ ] PR description is clear and complete
- [ ] No breaking changes (or clearly documented)

### Areas for Contribution

- **Features**: New functionality and improvements
- **Bug fixes**: Issues and error corrections
- **Documentation**: Guides, examples, and API docs
- **Testing**: Test coverage and quality improvements
- **Performance**: Optimization and efficiency improvements
- **Accessibility**: A11y enhancements and compliance

### Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes for significant contributions
- Project documentation acknowledgments

---

## Summary

This development guide provides comprehensive guidelines for:

- **Setup**: Complete development environment configuration
- **Standards**: Coding, testing, and documentation standards
- **Workflow**: Git workflow and collaboration processes
- **Quality**: Code review and performance guidelines
- **Debugging**: Tools and techniques for troubleshooting

Following these guidelines ensures consistent, maintainable, and high-quality code across the project.

**Development Guide Version**: 1.0.0  
**Last Updated**: January 2024  
**Status**: Complete and Ready for Use