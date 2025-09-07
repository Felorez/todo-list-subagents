// Accessibility test setup
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';

// Extend Jest matchers with axe accessibility matchers
expect.extend(toHaveNoViolations);

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Configure axe for consistent testing
const axeConfig = {
  rules: {
    // Enable all wcag2a and wcag2aa rules
    'color-contrast': { enabled: true },
    'keyboard-nav': { enabled: true },
    'focus-management': { enabled: true },
    'aria-labels': { enabled: true },
    'semantic-markup': { enabled: true }
  },
  tags: ['wcag2a', 'wcag2aa', 'wcag21aa'],
  // Disable some rules that might not apply to testing environment
  disableOtherRules: false
};

// Global utilities for accessibility testing
global.a11yUtils = {
  // Run axe accessibility tests with custom config
  checkA11y: async (container, config = {}) => {
    const mergedConfig = { ...axeConfig, ...config };
    const results = await axe(container, mergedConfig);
    return results;
  },
  
  // Check specific accessibility rule
  checkRule: async (container, rule) => {
    const config = {
      rules: {
        [rule]: { enabled: true }
      }
    };
    return await axe(container, config);
  },
  
  // Mock screen reader announcements
  mockScreenReader: () => {
    const announcements = [];
    
    // Mock aria-live regions
    const ariaLiveObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          const target = mutation.target;
          if (target.getAttribute('aria-live')) {
            announcements.push({
              type: target.getAttribute('aria-live'),
              text: target.textContent,
              timestamp: Date.now()
            });
          }
        }
      });
    });
    
    // Start observing aria-live regions
    ariaLiveObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    return {
      getAnnouncements: () => announcements,
      clearAnnouncements: () => announcements.length = 0,
      disconnect: () => ariaLiveObserver.disconnect()
    };
  },
  
  // Test keyboard navigation
  testKeyboardNav: async (user, startElement, expectedFocusSequence) => {
    startElement.focus();
    const focusedElements = [document.activeElement];
    
    for (let i = 0; i < expectedFocusSequence.length - 1; i++) {
      await user.tab();
      focusedElements.push(document.activeElement);
    }
    
    return focusedElements;
  },
  
  // Check for proper heading hierarchy
  checkHeadingHierarchy: (container) => {
    const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const levels = Array.from(headings).map(h => parseInt(h.tagName.charAt(1)));
    
    let isValid = true;
    let previousLevel = 0;
    
    for (const level of levels) {
      if (level > previousLevel + 1) {
        isValid = false;
        break;
      }
      previousLevel = level;
    }
    
    return {
      isValid,
      levels,
      headings: Array.from(headings)
    };
  }
};

// Mock window methods for accessibility testing
Object.defineProperty(window, 'getComputedStyle', {
  value: () => ({
    getPropertyValue: () => '',
    color: '#000000',
    backgroundColor: '#ffffff'
  })
});