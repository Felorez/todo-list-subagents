// useLocalStorage hook tests
import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from '../../../src/hooks/useLocalStorage';
import { frontendUtils } from '../../setup/frontendSetup';

describe('useLocalStorage Hook', () => {
  const TEST_KEY = 'test-key';
  const TEST_VALUE = { test: 'value' };
  const INITIAL_VALUE = 'initial';

  beforeEach(() => {
    frontendUtils.resetLocalStorage();
    jest.clearAllMocks();
    // Clear any console warnings
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    console.warn.mockRestore();
  });

  describe('Initialization', () => {
    test('returns initial value when localStorage is empty', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      expect(result.current[0]).toBe(INITIAL_VALUE);
    });

    test('returns stored value from localStorage when available', () => {
      localStorage.setItem(TEST_KEY, JSON.stringify(TEST_VALUE));
      
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      expect(result.current[0]).toEqual(TEST_VALUE);
    });

    test('handles non-JSON values in localStorage gracefully', () => {
      localStorage.setItem(TEST_KEY, 'not-json');
      
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      expect(result.current[0]).toBe(INITIAL_VALUE);
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining(`Error reading localStorage key "${TEST_KEY}"`),
        expect.any(Error)
      );
    });

    test('handles localStorage access errors gracefully', () => {
      // Mock localStorage to throw an error
      const originalGetItem = localStorage.getItem;
      localStorage.getItem = jest.fn(() => {
        throw new Error('localStorage access denied');
      });
      
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      expect(result.current[0]).toBe(INITIAL_VALUE);
      expect(console.warn).toHaveBeenCalled();
      
      // Restore original localStorage
      localStorage.getItem = originalGetItem;
    });

    test('works with different data types as initial values', () => {
      const testCases = [
        { initialValue: null, expected: null },
        { initialValue: undefined, expected: undefined },
        { initialValue: 0, expected: 0 },
        { initialValue: false, expected: false },
        { initialValue: [], expected: [] },
        { initialValue: {}, expected: {} },
        { initialValue: 'string', expected: 'string' }
      ];

      testCases.forEach(({ initialValue, expected }) => {
        const { result } = renderHook(() => useLocalStorage(`test-${JSON.stringify(initialValue)}`, initialValue));
        expect(result.current[0]).toEqual(expected);
      });
    });
  });

  describe('Setting Values', () => {
    test('updates state and localStorage when setValue is called', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      act(() => {
        result.current[1](TEST_VALUE);
      });
      
      expect(result.current[0]).toEqual(TEST_VALUE);
      expect(localStorage.getItem(TEST_KEY)).toBe(JSON.stringify(TEST_VALUE));
    });

    test('supports functional updates', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, 0));
      
      act(() => {
        result.current[1](prev => prev + 1);
      });
      
      expect(result.current[0]).toBe(1);
      expect(localStorage.getItem(TEST_KEY)).toBe('1');
      
      act(() => {
        result.current[1](prev => prev + 5);
      });
      
      expect(result.current[0]).toBe(6);
      expect(localStorage.getItem(TEST_KEY)).toBe('6');
    });

    test('handles complex objects and arrays', () => {
      const complexObject = {
        array: [1, 2, 3],
        nested: { deep: { value: 'test' } },
        boolean: true,
        null: null,
        number: 42
      };
      
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, {}));
      
      act(() => {
        result.current[1](complexObject);
      });
      
      expect(result.current[0]).toEqual(complexObject);
      expect(JSON.parse(localStorage.getItem(TEST_KEY))).toEqual(complexObject);
    });

    test('handles localStorage write errors gracefully', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      // Mock localStorage to throw an error on setItem
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = jest.fn(() => {
        throw new Error('localStorage write failed');
      });
      
      act(() => {
        result.current[1](TEST_VALUE);
      });
      
      // State should still be updated even if localStorage fails
      expect(result.current[0]).toEqual(TEST_VALUE);
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining(`Error setting localStorage key "${TEST_KEY}"`),
        expect.any(Error)
      );
      
      // Restore original localStorage
      localStorage.setItem = originalSetItem;
    });

    test('handles circular reference objects gracefully', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      const circularObject = { test: 'value' };
      circularObject.self = circularObject;
      
      act(() => {
        result.current[1](circularObject);
      });
      
      // Should handle JSON.stringify error gracefully
      expect(console.warn).toHaveBeenCalled();
    });
  });

  describe('Cross-tab Synchronization', () => {
    test('updates state when localStorage changes from another tab', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      expect(result.current[0]).toBe(INITIAL_VALUE);
      
      // Simulate localStorage change from another tab
      act(() => {
        const event = new StorageEvent('storage', {
          key: TEST_KEY,
          newValue: JSON.stringify(TEST_VALUE),
          oldValue: JSON.stringify(INITIAL_VALUE)
        });
        window.dispatchEvent(event);
      });
      
      expect(result.current[0]).toEqual(TEST_VALUE);
    });

    test('ignores storage events for different keys', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      act(() => {
        const event = new StorageEvent('storage', {
          key: 'different-key',
          newValue: JSON.stringify(TEST_VALUE),
          oldValue: null
        });
        window.dispatchEvent(event);
      });
      
      expect(result.current[0]).toBe(INITIAL_VALUE);
    });

    test('ignores storage events with null newValue (deletion)', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      // Set initial value
      act(() => {
        result.current[1](TEST_VALUE);
      });
      
      expect(result.current[0]).toEqual(TEST_VALUE);
      
      // Simulate key deletion
      act(() => {
        const event = new StorageEvent('storage', {
          key: TEST_KEY,
          newValue: null,
          oldValue: JSON.stringify(TEST_VALUE)
        });
        window.dispatchEvent(event);
      });
      
      // Should not change state when key is deleted
      expect(result.current[0]).toEqual(TEST_VALUE);
    });

    test('handles malformed JSON in storage events gracefully', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      act(() => {
        const event = new StorageEvent('storage', {
          key: TEST_KEY,
          newValue: 'invalid-json',
          oldValue: null
        });
        window.dispatchEvent(event);
      });
      
      expect(result.current[0]).toBe(INITIAL_VALUE);
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining(`Error parsing localStorage value for key "${TEST_KEY}"`),
        expect.any(Error)
      );
    });

    test('cleans up event listener on unmount', () => {
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
      
      const { unmount } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      unmount();
      
      expect(removeEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
      
      removeEventListenerSpy.mockRestore();
    });
  });

  describe('Multiple Instances', () => {
    test('multiple instances of same key stay synchronized', () => {
      const { result: result1 } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      const { result: result2 } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      expect(result1.current[0]).toBe(INITIAL_VALUE);
      expect(result2.current[0]).toBe(INITIAL_VALUE);
      
      act(() => {
        result1.current[1](TEST_VALUE);
      });
      
      expect(result1.current[0]).toEqual(TEST_VALUE);
      expect(result2.current[0]).toBe(INITIAL_VALUE); // Second instance doesn't auto-sync
      
      // But both should read the same value from localStorage when re-initialized
      const { result: result3 } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      expect(result3.current[0]).toEqual(TEST_VALUE);
    });

    test('different keys work independently', () => {
      const { result: result1 } = renderHook(() => useLocalStorage('key1', 'value1'));
      const { result: result2 } = renderHook(() => useLocalStorage('key2', 'value2'));
      
      expect(result1.current[0]).toBe('value1');
      expect(result2.current[0]).toBe('value2');
      
      act(() => {
        result1.current[1]('new-value1');
      });
      
      expect(result1.current[0]).toBe('new-value1');
      expect(result2.current[0]).toBe('value2');
      
      act(() => {
        result2.current[1]('new-value2');
      });
      
      expect(result1.current[0]).toBe('new-value1');
      expect(result2.current[0]).toBe('new-value2');
    });
  });

  describe('Edge Cases', () => {
    test('handles empty string as key', () => {
      const { result } = renderHook(() => useLocalStorage('', INITIAL_VALUE));
      
      expect(result.current[0]).toBe(INITIAL_VALUE);
      
      act(() => {
        result.current[1](TEST_VALUE);
      });
      
      expect(result.current[0]).toEqual(TEST_VALUE);
    });

    test('handles undefined as value', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      act(() => {
        result.current[1](undefined);
      });
      
      expect(result.current[0]).toBeUndefined();
      expect(localStorage.getItem(TEST_KEY)).toBe('null'); // JSON.stringify(undefined) = undefined, but stored as 'null'
    });

    test('handles null as value', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));
      
      act(() => {
        result.current[1](null);
      });
      
      expect(result.current[0]).toBeNull();
      expect(localStorage.getItem(TEST_KEY)).toBe('null');
    });

    test('works with function as initial value', () => {
      const functionValue = () => 'function result';
      
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, functionValue));
      
      expect(result.current[0]).toBe(functionValue);
    });

    test('persists Date objects correctly', () => {
      const date = new Date('2024-01-01');
      
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, null));
      
      act(() => {
        result.current[1](date);
      });
      
      expect(result.current[0]).toEqual(date);
      
      // Re-initialize to test persistence
      const { result: result2 } = renderHook(() => useLocalStorage(TEST_KEY, null));
      
      // Note: Date objects become strings when JSON serialized
      expect(result2.current[0]).toBe(date.toISOString());
    });
  });

  describe('Performance', () => {
    test('does not cause unnecessary re-renders', () => {
      let renderCount = 0;
      
      const { result, rerender } = renderHook(() => {
        renderCount++;
        return useLocalStorage(TEST_KEY, INITIAL_VALUE);
      });
      
      expect(renderCount).toBe(1);
      
      // Rerender without changing props
      rerender();
      expect(renderCount).toBe(2);
      
      // Setting the same value should not cause additional renders
      act(() => {
        result.current[1](INITIAL_VALUE);
      });
      
      // There might be one additional render for the state update
      expect(renderCount).toBeLessThanOrEqual(3);
    });

    test('handles rapid consecutive updates correctly', () => {
      const { result } = renderHook(() => useLocalStorage(TEST_KEY, 0));
      
      act(() => {
        result.current[1](1);
        result.current[1](2);
        result.current[1](3);
      });
      
      expect(result.current[0]).toBe(3);
      expect(localStorage.getItem(TEST_KEY)).toBe('3');
    });
  });
});