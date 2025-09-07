# Frontend Components Documentation

[![React](https://img.shields.io/badge/react-18%2B-blue)](https://reactjs.org)
[![Components](https://img.shields.io/badge/components-documented-green)](https://github.com)
[![Accessibility](https://img.shields.io/badge/a11y-WCAG_2.1_AA-green)](https://www.w3.org/WAI/WCAG21/AA/)

Comprehensive documentation for all React components in the Mini ToDo application, including usage examples, props, accessibility features, and implementation details.

## Table of Contents

- [Component Architecture](#component-architecture)
- [Core Components](#core-components)
- [Custom Hooks](#custom-hooks)
- [Utility Functions](#utility-functions)
- [Styling Guide](#styling-guide)
- [Accessibility Features](#accessibility-features)
- [Testing Components](#testing-components)
- [Performance Considerations](#performance-considerations)

## Component Architecture

### Component Hierarchy

```mermaid
graph TD
    App[App Component] --> TaskForm[TaskForm]
    App --> TaskStats[TaskStats]
    App --> FilterButtons[FilterButtons]
    App --> TaskList[TaskList]
    
    TaskList --> TaskItem[TaskItem]
    
    App --> useTasks[useTasks Hook]
    App --> useLocalStorage[useLocalStorage Hook]
    
    useTasks --> taskHelpers[Task Helpers]
    useLocalStorage --> storage[Storage Utils]
```

### Design Principles

- **Composition over Inheritance**: Components are composed of smaller, reusable parts
- **Single Responsibility**: Each component has a clear, focused purpose
- **Accessibility First**: WCAG 2.1 AA compliance built-in
- **Performance Optimized**: Efficient rendering with React best practices
- **Error Resilient**: Comprehensive error handling and validation

## Core Components

### App Component

**Location**: `src/App.js`

The root component that orchestrates the entire application state and layout.

#### Features
- Global error handling and display
- State management coordination
- Layout structure and accessibility
- Component integration and data flow

#### Structure
```javascript
function App() {
  // State management with custom hooks
  const { tasks, loading, error, /* operations */ } = useTasks();
  const [currentFilter, setCurrentFilter] = useLocalStorage('todo-filter', FILTER_TYPES.ALL);
  
  // Derived state with memoization
  const filteredTasks = useMemo(() => filterTasks(tasks, currentFilter), [tasks, currentFilter]);
  const taskCounts = useMemo(() => getTaskCounts(tasks), [tasks]);
  
  // Error handling
  const [appError, setAppError] = useState(null);
  
  // Event handlers
  const handleAddTask = (text) => { /* implementation */ };
  const handleUpdateTask = (id, text) => { /* implementation */ };
  
  return (
    <div className="app">
      {/* Header, main content, footer */}
    </div>
  );
}
```

#### Accessibility Features
- Semantic HTML structure with landmarks
- Skip navigation links
- Proper heading hierarchy (h1, h2)
- ARIA live regions for dynamic content
- Screen reader announcements
- High contrast mode support

#### Props
The App component doesn't accept props as it's the root component.

#### Usage Example
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
```

---

### TaskForm Component

**Location**: `src/components/TaskForm.js`

A form component for creating new tasks with validation and accessibility features.

#### Features
- Input validation with error display
- Keyboard shortcuts (Enter to submit, Escape to clear)
- Loading states and disabled states
- Accessibility compliance
- Character limit enforcement

#### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `onAddTask` | `function` | Yes | - | Callback function to handle task creation |
| `disabled` | `boolean` | No | `false` | Disables the form when true |

#### Prop Types
```javascript
TaskForm.propTypes = {
  onAddTask: PropTypes.func.isRequired,
  disabled: PropTypes.bool
};
```

#### State
- `inputValue` (string): Current input field value
- `error` (string): Validation error message
- `isSubmitting` (boolean): Loading state during submission

#### Methods
- `handleSubmit(e)`: Form submission handler
- `handleInputChange(e)`: Input change handler with error clearing
- `handleKeyDown(e)`: Keyboard shortcut handler

#### Usage Example
```javascript
import TaskForm from './components/TaskForm';

function MyApp() {
  const handleAddTask = (text) => {
    // Validation
    if (!text.trim()) {
      return { success: false, message: 'Task cannot be empty' };
    }
    
    // Add task logic
    const newTask = createTask(text);
    setTasks(prev => [...prev, newTask]);
    
    return { success: true, message: 'Task added successfully' };
  };

  return (
    <TaskForm 
      onAddTask={handleAddTask}
      disabled={loading}
    />
  );
}
```

#### CSS Classes
- `.task-form`: Root form container
- `.task-form__input-group`: Input and button wrapper
- `.task-form__input`: Text input field
- `.task-form__input--error`: Error state styling
- `.task-form__submit`: Submit button
- `.task-form__spinner`: Loading spinner
- `.task-form__error`: Error message container
- `.task-form__hint`: Keyboard shortcuts hint

#### Accessibility Features
- Proper form labeling with `aria-label`
- Error association with `aria-describedby`
- Invalid state indication with `aria-invalid`
- Live region for error announcements
- Screen reader friendly button states
- Keyboard navigation support

---

### TaskItem Component

**Location**: `src/components/TaskItem.js`

A component for displaying and editing individual tasks with comprehensive interaction support.

#### Features
- Inline editing with click-to-edit
- Task completion toggling
- Task deletion with confirmation
- Keyboard navigation and shortcuts
- Error handling and validation
- Accessibility compliance

#### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `task` | `object` | Yes | - | Task object with id, text, completed, createdAt |
| `onToggle` | `function` | Yes | - | Callback for toggling task completion |
| `onUpdate` | `function` | Yes | - | Callback for updating task text |
| `onDelete` | `function` | Yes | - | Callback for deleting task |
| `disabled` | `boolean` | No | `false` | Disables all interactions when true |

#### Task Object Structure
```javascript
{
  id: string,           // Unique identifier (UUID)
  text: string,         // Task description
  completed: boolean,   // Completion status
  createdAt: string,    // ISO date string
  updatedAt: string     // ISO date string
}
```

#### Prop Types
```javascript
TaskItem.propTypes = {
  task: PropTypes.shape({
    id: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    completed: PropTypes.bool.isRequired,
    createdAt: PropTypes.string.isRequired,
    updatedAt: PropTypes.string.isRequired
  }).isRequired,
  onToggle: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  disabled: PropTypes.bool
};
```

#### State
- `isEditing` (boolean): Whether task is in edit mode
- `editValue` (string): Current edit input value
- `error` (string): Validation error message

#### Methods
- `handleEdit()`: Enter edit mode
- `handleSave()`: Save edited task
- `handleCancel()`: Cancel editing
- `handleToggle()`: Toggle completion status
- `handleDelete()`: Delete task with confirmation
- `handleKeyDown(e)`: Keyboard shortcuts handler

#### Usage Example
```javascript
import TaskItem from './components/TaskItem';

function TaskList({ tasks, onToggle, onUpdate, onDelete }) {
  return (
    <ul className="task-list">
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
          disabled={loading}
        />
      ))}
    </ul>
  );
}
```

#### CSS Classes
- `.task-item`: Root list item container
- `.task-item--completed`: Completed task styling
- `.task-item__content`: Main content wrapper
- `.task-item__checkbox`: Toggle completion button
- `.task-item__checkbox-icon`: Checkmark icon
- `.task-item__text-container`: Text and metadata wrapper
- `.task-item__text`: Task text display
- `.task-item__edit-form`: Edit mode container
- `.task-item__edit-input`: Edit input field
- `.task-item__edit-input--error`: Error state styling
- `.task-item__error`: Error message display
- `.task-item__meta`: Metadata container
- `.task-item__date`: Creation date display
- `.task-item__actions`: Action buttons container
- `.task-item__action`: Individual action button
- `.task-item__action--edit`: Edit button styling
- `.task-item__action--delete`: Delete button styling

#### Keyboard Shortcuts
- **Enter**: Save edit
- **Escape**: Cancel edit
- **Space/Enter**: Activate buttons
- **Click**: Enter edit mode

#### Accessibility Features
- Semantic list structure
- Descriptive button labels
- Status announcements for screen readers
- Keyboard navigation support
- Focus management during edit mode
- Error association with form controls
- High contrast mode support

---

### TaskList Component

**Location**: `src/components/TaskList.js`

A container component for rendering the list of tasks with different states and empty states.

#### Features
- Task rendering with virtualization ready
- Empty state handling
- Loading state display
- Error state management
- Accessibility support

#### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `tasks` | `array` | Yes | - | Array of task objects to display |
| `onToggle` | `function` | Yes | - | Task completion toggle callback |
| `onUpdate` | `function` | Yes | - | Task update callback |
| `onDelete` | `function` | Yes | - | Task deletion callback |
| `loading` | `boolean` | No | `false` | Shows loading state when true |
| `error` | `string` | No | `null` | Error message to display |
| `emptyMessage` | `string` | No | `'No tasks yet. Add one above!'` | Message for empty state |

#### Usage Example
```javascript
import TaskList from './components/TaskList';

function App() {
  const { tasks, loading, error } = useTasks();
  
  return (
    <TaskList
      tasks={filteredTasks}
      onToggle={toggleTask}
      onUpdate={updateTaskText}
      onDelete={deleteTask}
      loading={loading}
      error={error}
      emptyMessage="No tasks match your filter."
    />
  );
}
```

---

### FilterButtons Component

**Location**: `src/components/FilterButtons.js`

A component for filtering tasks by completion status with visual indicators.

#### Features
- Filter state management
- Visual active state indication
- Task count display per filter
- Keyboard navigation
- Accessibility support

#### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `currentFilter` | `string` | Yes | - | Currently active filter |
| `onFilterChange` | `function` | Yes | - | Filter change callback |
| `taskCounts` | `object` | Yes | - | Object with task counts |
| `disabled` | `boolean` | No | `false` | Disables filter buttons when true |

#### Task Counts Object
```javascript
{
  total: number,        // Total number of tasks
  active: number,       // Number of incomplete tasks
  completed: number     // Number of completed tasks
}
```

#### Filter Types
- `FILTER_TYPES.ALL`: Show all tasks
- `FILTER_TYPES.ACTIVE`: Show only incomplete tasks
- `FILTER_TYPES.COMPLETED`: Show only completed tasks

#### Usage Example
```javascript
import FilterButtons from './components/FilterButtons';
import { FILTER_TYPES } from './utils/taskHelpers';

function App() {
  const [currentFilter, setCurrentFilter] = useState(FILTER_TYPES.ALL);
  const taskCounts = { total: 5, active: 3, completed: 2 };
  
  return (
    <FilterButtons
      currentFilter={currentFilter}
      onFilterChange={setCurrentFilter}
      taskCounts={taskCounts}
      disabled={loading}
    />
  );
}
```

---

### TaskStats Component

**Location**: `src/components/TaskStats.js`

A component displaying task statistics and bulk operations.

#### Features
- Progress visualization
- Task completion statistics
- Bulk operations (clear completed, clear all)
- Confirmation dialogs
- Accessibility support

#### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `taskCounts` | `object` | Yes | - | Task statistics object |
| `onClearCompleted` | `function` | Yes | - | Clear completed tasks callback |
| `onClearAll` | `function` | Yes | - | Clear all tasks callback |
| `disabled` | `boolean` | No | `false` | Disables operations when true |

#### Usage Example
```javascript
import TaskStats from './components/TaskStats';

function App() {
  const taskCounts = { total: 10, active: 6, completed: 4 };
  
  return (
    <TaskStats
      taskCounts={taskCounts}
      onClearCompleted={clearCompletedTasks}
      onClearAll={clearAllTasks}
      disabled={loading}
    />
  );
}
```

## Custom Hooks

### useTasks Hook

**Location**: `src/hooks/useTasks.js`

A custom hook that manages all task-related state and operations.

#### Features
- Task CRUD operations
- LocalStorage persistence
- Error handling
- Loading states
- Input validation

#### Returns

| Property | Type | Description |
|----------|------|-------------|
| `tasks` | `array` | Array of task objects |
| `loading` | `boolean` | Loading state indicator |
| `error` | `string\|null` | Error message if any |
| `addTask` | `function` | Add new task function |
| `toggleTask` | `function` | Toggle task completion function |
| `updateTaskText` | `function` | Update task text function |
| `deleteTask` | `function` | Delete task function |
| `clearCompleted` | `function` | Clear completed tasks function |
| `clearAll` | `function` | Clear all tasks function |

#### Usage Example
```javascript
import { useTasks } from './hooks/useTasks';

function TaskManager() {
  const {
    tasks,
    loading,
    error,
    addTask,
    toggleTask,
    updateTaskText,
    deleteTask,
    clearCompleted,
    clearAll
  } = useTasks();
  
  const handleAddTask = (text) => {
    const result = addTask(text);
    if (!result.success) {
      alert(result.message);
    }
  };
  
  return (
    <div>
      {/* Task management UI */}
    </div>
  );
}
```

#### Methods Detail

**addTask(text)**
- **Parameters**: `text` (string) - Task description
- **Returns**: `{ success: boolean, message: string }`
- **Validation**: Checks for empty text, length limits
- **Side Effects**: Updates tasks state, saves to localStorage

**toggleTask(id)**
- **Parameters**: `id` (string) - Task ID
- **Returns**: None
- **Side Effects**: Updates task completion status

**updateTaskText(id, text)**
- **Parameters**: `id` (string), `text` (string)
- **Returns**: `{ success: boolean, message: string }`
- **Validation**: Same as addTask
- **Side Effects**: Updates task text, saves to localStorage

**deleteTask(id)**
- **Parameters**: `id` (string) - Task ID
- **Returns**: None
- **Side Effects**: Removes task from state

**clearCompleted()**
- **Parameters**: None
- **Returns**: None
- **Side Effects**: Removes all completed tasks

**clearAll()**
- **Parameters**: None
- **Returns**: None
- **Side Effects**: Removes all tasks

---

### useLocalStorage Hook

**Location**: `src/hooks/useLocalStorage.js`

A generic hook for synchronizing state with localStorage.

#### Features
- Automatic localStorage synchronization
- Error handling for storage failures
- Type preservation with JSON serialization
- Default value support

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `key` | `string` | Yes | localStorage key |
| `defaultValue` | `any` | Yes | Default value if key doesn't exist |

#### Returns
- `[value, setValue]`: Array with current value and setter function

#### Usage Example
```javascript
import { useLocalStorage } from './hooks/useLocalStorage';

function Settings() {
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  const [language, setLanguage] = useLocalStorage('language', 'en');
  
  return (
    <div>
      <select value={theme} onChange={(e) => setTheme(e.target.value)}>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </div>
  );
}
```

## Utility Functions

### Task Helpers

**Location**: `src/utils/taskHelpers.js`

Utility functions for task operations and data manipulation.

#### Functions

**createTask(text)**
- Creates a new task object with generated ID and timestamps
- **Parameters**: `text` (string)
- **Returns**: Task object

**updateTask(task, updates)**
- Updates a task object with new properties
- **Parameters**: `task` (object), `updates` (object)
- **Returns**: Updated task object

**validateTaskText(text)**
- Validates task text input
- **Parameters**: `text` (string)
- **Returns**: `{ isValid: boolean, message: string }`

**filterTasks(tasks, filter)**
- Filters tasks based on completion status
- **Parameters**: `tasks` (array), `filter` (string)
- **Returns**: Filtered tasks array

**getTaskCounts(tasks)**
- Calculates task statistics
- **Parameters**: `tasks` (array)
- **Returns**: `{ total, active, completed, completionRate }`

#### Usage Example
```javascript
import { createTask, filterTasks, getTaskCounts } from './utils/taskHelpers';

// Create a new task
const newTask = createTask('Learn React');

// Filter tasks
const activeTasks = filterTasks(tasks, FILTER_TYPES.ACTIVE);

// Get statistics
const stats = getTaskCounts(tasks);
console.log(`${stats.completed}/${stats.total} tasks completed`);
```

---

### Storage Utils

**Location**: `src/utils/storage.js`

Utility functions for localStorage operations with error handling.

#### Functions

**getTasks()**
- Retrieves tasks from localStorage
- **Returns**: Array of task objects
- **Error Handling**: Returns empty array on failure

**saveTasks(tasks)**
- Saves tasks to localStorage
- **Parameters**: `tasks` (array)
- **Returns**: Boolean success indicator

**clearTasks()**
- Removes all tasks from localStorage
- **Returns**: Boolean success indicator

#### Usage Example
```javascript
import { storage } from './utils/storage';

// Load tasks
const tasks = storage.getTasks();

// Save tasks
const success = storage.saveTasks(updatedTasks);
if (!success) {
  console.error('Failed to save tasks');
}

// Clear all tasks
storage.clearTasks();
```

## Styling Guide

### CSS Architecture

The application uses a component-scoped CSS architecture with the following principles:

#### Naming Convention (BEM)
- **Block**: `.task-item`
- **Element**: `.task-item__text`
- **Modifier**: `.task-item--completed`

#### CSS Custom Properties
```css
:root {
  /* Color system */
  --color-primary: #007bff;
  --color-success: #28a745;
  --color-danger: #dc3545;
  
  /* Spacing system */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  
  /* Typography */
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.25rem;
}
```

#### Responsive Design
- **Mobile First**: Base styles for mobile, progressively enhanced
- **Breakpoints**: 
  - Small: `max-width: 480px`
  - Medium: `481px - 768px`
  - Large: `min-width: 769px`

#### Component Structure
```css
/* Component root */
.component-name {
  /* Layout properties */
  /* Visual properties */
  /* Interaction properties */
}

/* Component states */
.component-name:hover { }
.component-name--active { }
.component-name--disabled { }

/* Component elements */
.component-name__element { }

/* Responsive variations */
@media (max-width: 768px) {
  .component-name { }
}
```

## Accessibility Features

### WCAG 2.1 AA Compliance

The application implements comprehensive accessibility features:

#### Semantic HTML
- Proper heading hierarchy (h1 → h2 → h3)
- Semantic landmarks (header, main, nav, footer)
- List structures for task collections
- Form elements with proper labeling

#### ARIA Support
- **Live Regions**: Dynamic content announcements
- **Labels**: Descriptive labels for interactive elements
- **States**: aria-pressed, aria-expanded, aria-invalid
- **Properties**: aria-describedby, aria-labelledby

#### Keyboard Navigation
- **Tab Order**: Logical focus sequence
- **Shortcuts**: Enter to submit, Escape to cancel
- **Focus Management**: Proper focus handling in edit mode
- **Visual Indicators**: Clear focus indicators

#### Screen Reader Support
- **Alternative Text**: Meaningful descriptions
- **Status Announcements**: Operation feedback
- **Content Structure**: Proper heading and landmark usage
- **Form Validation**: Clear error messages

#### Color and Contrast
- **High Contrast**: WCAG AA compliant color ratios
- **Color Independence**: Information not conveyed by color alone
- **Dark Mode**: Automatic system preference detection
- **Focus Indicators**: High contrast focus outlines

### Testing Accessibility

```javascript
// Example accessibility test
import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('TaskForm has no accessibility violations', async () => {
  const { container } = render(
    <TaskForm onAddTask={jest.fn()} />
  );
  
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test('TaskForm has proper labeling', () => {
  render(<TaskForm onAddTask={jest.fn()} />);
  
  expect(screen.getByLabelText('New task description')).toBeInTheDocument();
  expect(screen.getByLabelText('Add new task')).toBeInTheDocument();
});
```

## Testing Components

### Testing Strategy

#### Unit Tests
- Component rendering
- Props handling
- Event handling
- State management

#### Integration Tests
- Component interaction
- Hook integration
- User workflows

#### Accessibility Tests
- ARIA compliance
- Keyboard navigation
- Screen reader support

### Example Test Suite

```javascript
// TaskItem.test.js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskItem from './TaskItem';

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
  
  test('renders task correctly', () => {
    render(<TaskItem task={mockTask} {...mockHandlers} />);
    
    expect(screen.getByText('Test task')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });
  
  test('toggles completion when checkbox clicked', async () => {
    const user = userEvent.setup();
    render(<TaskItem task={mockTask} {...mockHandlers} />);
    
    await user.click(screen.getByRole('checkbox'));
    
    expect(mockHandlers.onToggle).toHaveBeenCalledWith('1');
  });
  
  test('enters edit mode when text clicked', async () => {
    const user = userEvent.setup();
    render(<TaskItem task={mockTask} {...mockHandlers} />);
    
    await user.click(screen.getByText('Test task'));
    
    expect(screen.getByDisplayValue('Test task')).toBeInTheDocument();
  });
  
  test('saves edit on Enter key', async () => {
    const user = userEvent.setup();
    render(<TaskItem task={mockTask} {...mockHandlers} />);
    
    // Enter edit mode
    await user.click(screen.getByText('Test task'));
    
    // Edit text
    const input = screen.getByDisplayValue('Test task');
    await user.clear(input);
    await user.type(input, 'Updated task');
    
    // Save with Enter
    await user.keyboard('{Enter}');
    
    expect(mockHandlers.onUpdate).toHaveBeenCalledWith('1', 'Updated task');
  });
  
  test('cancels edit on Escape key', async () => {
    const user = userEvent.setup();
    render(<TaskItem task={mockTask} {...mockHandlers} />);
    
    // Enter edit mode
    await user.click(screen.getByText('Test task'));
    
    // Cancel with Escape
    await user.keyboard('{Escape}');
    
    expect(screen.getByText('Test task')).toBeInTheDocument();
    expect(screen.queryByDisplayValue('Test task')).not.toBeInTheDocument();
  });
  
  test('deletes task with confirmation', async () => {
    const user = userEvent.setup();
    window.confirm = jest.fn(() => true);
    
    render(<TaskItem task={mockTask} {...mockHandlers} />);
    
    await user.click(screen.getByLabelText(/delete task/i));
    
    expect(window.confirm).toHaveBeenCalled();
    expect(mockHandlers.onDelete).toHaveBeenCalledWith('1');
  });
});
```

## Performance Considerations

### React Performance Optimizations

#### Component Memoization
```javascript
// Memo for expensive components
const TaskItem = React.memo(({ task, onToggle, onUpdate, onDelete }) => {
  // Component implementation
}, (prevProps, nextProps) => {
  // Custom comparison if needed
  return prevProps.task.id === nextProps.task.id &&
         prevProps.task.completed === nextProps.task.completed &&
         prevProps.task.text === nextProps.task.text;
});
```

#### Callback Optimization
```javascript
// Memoized callbacks in parent component
const TaskList = ({ tasks, onToggle, onUpdate, onDelete }) => {
  const handleToggle = useCallback((taskId) => {
    onToggle(taskId);
  }, [onToggle]);

  const handleUpdate = useCallback((taskId, text) => {
    onUpdate(taskId, text);
  }, [onUpdate]);

  const handleDelete = useCallback((taskId) => {
    onDelete(taskId);
  }, [onDelete]);

  return (
    <ul>
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={handleToggle}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      ))}
    </ul>
  );
};
```

#### Virtual Scrolling Ready
```javascript
// Architecture supports virtual scrolling for large lists
const VirtualTaskList = ({ tasks, itemHeight = 60 }) => {
  const [startIndex, setStartIndex] = useState(0);
  const [endIndex, setEndIndex] = useState(10);
  
  const visibleTasks = tasks.slice(startIndex, endIndex + 1);
  
  return (
    <div 
      className="virtual-list"
      style={{ height: tasks.length * itemHeight }}
      onScroll={handleScroll}
    >
      {visibleTasks.map((task, index) => (
        <TaskItem
          key={task.id}
          task={task}
          style={{ 
            position: 'absolute',
            top: (startIndex + index) * itemHeight,
            height: itemHeight
          }}
          // ... other props
        />
      ))}
    </div>
  );
};
```

### Bundle Optimization

#### Code Splitting
```javascript
// Lazy loading for larger components
const TaskAnalytics = React.lazy(() => import('./TaskAnalytics'));
const TaskExporter = React.lazy(() => import('./TaskExporter'));

function App() {
  return (
    <div>
      <Suspense fallback={<div>Loading analytics...</div>}>
        <TaskAnalytics />
      </Suspense>
      
      <Suspense fallback={<div>Loading exporter...</div>}>
        <TaskExporter />
      </Suspense>
    </div>
  );
}
```

#### Tree Shaking
```javascript
// Import only what you need
import { createTask, filterTasks } from './utils/taskHelpers';
// Instead of: import * as taskHelpers from './utils/taskHelpers';

// Use named exports
export { createTask, updateTask, deleteTask };
// Instead of: export default { createTask, updateTask, deleteTask };
```

---

## Summary

This component documentation provides:

- **Complete API Reference**: All props, methods, and usage examples
- **Accessibility Guidelines**: WCAG 2.1 AA compliance features
- **Testing Strategies**: Unit and integration testing approaches
- **Performance Optimization**: React best practices and optimization techniques
- **Styling Guidelines**: CSS architecture and naming conventions

The components are designed to be:
- **Reusable**: Clear APIs and flexible props
- **Accessible**: Built-in accessibility features
- **Performant**: Optimized rendering and state management
- **Testable**: Clear interfaces and predictable behavior
- **Maintainable**: Clean code and comprehensive documentation

**Components Documentation Version**: 1.0.0  
**Last Updated**: January 2024  
**Status**: Complete and Production Ready