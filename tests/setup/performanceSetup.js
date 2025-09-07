// Performance test setup
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Performance testing utilities
global.performanceUtils = {
  // Measure rendering performance
  measureRenderTime: async (renderFunction) => {
    const startTime = performance.now();
    const result = await renderFunction();
    const endTime = performance.now();
    
    return {
      renderTime: endTime - startTime,
      result
    };
  },
  
  // Measure memory usage
  measureMemoryUsage: (operationFunction) => {
    // Force garbage collection if available
    if (global.gc) {
      global.gc();
    }
    
    const initialMemory = process.memoryUsage();
    
    const result = operationFunction();
    
    if (global.gc) {
      global.gc();
    }
    
    const finalMemory = process.memoryUsage();
    
    return {
      result,
      memoryDelta: {
        heapUsed: finalMemory.heapUsed - initialMemory.heapUsed,
        heapTotal: finalMemory.heapTotal - initialMemory.heapTotal,
        external: finalMemory.external - initialMemory.external
      },
      initialMemory,
      finalMemory
    };
  },
  
  // Create performance benchmark
  benchmark: async (name, operation, iterations = 100) => {
    const times = [];
    
    for (let i = 0; i < iterations; i++) {
      const startTime = performance.now();
      await operation();
      const endTime = performance.now();
      times.push(endTime - startTime);
    }
    
    const total = times.reduce((sum, time) => sum + time, 0);
    const average = total / iterations;
    const min = Math.min(...times);
    const max = Math.max(...times);
    const median = times.sort((a, b) => a - b)[Math.floor(iterations / 2)];
    
    return {
      name,
      iterations,
      average,
      min,
      max,
      median,
      total,
      times
    };
  },
  
  // Generate large dataset for testing
  generateLargeTaskList: (count) => {
    return Array.from({ length: count }, (_, i) => ({
      id: `task-${i}`,
      text: `Task ${i} - ${Math.random().toString(36).substring(7)}`,
      completed: Math.random() > 0.5,
      createdAt: new Date(Date.now() - Math.random() * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    }));
  },
  
  // Test component performance under load
  testComponentLoad: async (Component, props, loadSize = 1000) => {
    const largeProps = {
      ...props,
      tasks: this.generateLargeTaskList(loadSize)
    };
    
    return await this.measureRenderTime(() => {
      return render(<Component {...largeProps} />);
    });
  },
  
  // Performance budget checker
  checkPerformanceBudget: (actualTime, budgetMs, testName) => {
    const withinBudget = actualTime <= budgetMs;
    const percentage = (actualTime / budgetMs) * 100;
    
    return {
      withinBudget,
      actualTime,
      budgetMs,
      percentage,
      message: withinBudget 
        ? `✅ ${testName} completed in ${actualTime.toFixed(2)}ms (${percentage.toFixed(1)}% of budget)`
        : `❌ ${testName} took ${actualTime.toFixed(2)}ms, exceeding budget of ${budgetMs}ms (${percentage.toFixed(1)}%)`
    };
  }
};

// Performance budgets in milliseconds
global.performanceBudgets = {
  componentRender: 16, // 60fps budget
  largeListRender: 100,
  stateUpdate: 1,
  apiCall: 200,
  fullPageLoad: 1000
};

// Mock performance.now() if not available
if (!global.performance) {
  global.performance = {
    now: () => Date.now()
  };
}

// Mock performance.mark and performance.measure
if (!global.performance.mark) {
  const marks = new Map();
  const measures = new Map();
  
  global.performance.mark = (name) => {
    marks.set(name, performance.now());
  };
  
  global.performance.measure = (name, startMark, endMark) => {
    const start = marks.get(startMark) || 0;
    const end = marks.get(endMark) || performance.now();
    const duration = end - start;
    measures.set(name, { duration, start, end });
    return { duration, start, end };
  };
  
  global.performance.getEntriesByName = (name) => {
    return measures.has(name) ? [measures.get(name)] : [];
  };
}