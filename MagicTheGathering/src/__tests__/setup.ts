// Jest setup file

// Mock console.error for cleaner test output in certain cases
const originalConsoleError = console.error;
console.error = (...args: any[]) => {
  // Filter out specific warnings if needed
  if (args[0]?.includes?.('Warning:')) {
    return;
  }
  originalConsoleError.apply(console, args);
};

// Extend Jest matchers if needed
expect.extend({
  toBeWithinRange(received: number, floor: number, ceiling: number) {
    const pass = received >= floor && received <= ceiling;
    if (pass) {
      return {
        message: () => `expected ${received} not to be within range ${floor} - ${ceiling}`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be within range ${floor} - ${ceiling}`,
        pass: false,
      };
    }
  },
});

// Type declaration for the custom matcher
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeWithinRange(floor: number, ceiling: number): R;
    }
  }
}

export {};
