/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  // Skip component tests that require @testing-library/react-native
  // These need a proper React Native test runner (Detox, Maestro)
  testPathIgnorePatterns: [
    '/node_modules/',
    'Button\\.test\\.tsx$',
    'CardFrame\\.test\\.tsx$',
    'LifeCounter\\.test\\.tsx$',
    'Toast\\.test\\.tsx$',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/index.ts',
    // Exclude React components (would need React Native testing setup)
    '!src/components/**',
    '!src/screens/**',
    '!src/navigation/**',
    '!src/App.tsx',
    // Exclude mana folder (not fully tested yet)
    '!src/mana/**',
  ],
  coverageThreshold: {
    global: {
      branches: 40,
      functions: 60,
      lines: 60,
      statements: 60,
    },
    'src/engine/': {
      branches: 90,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    'src/store/': {
      branches: 70,
      functions: 85,
      lines: 90,
      statements: 85,
    },
    'src/types/': {
      branches: 95,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    'src/data/': {
      branches: 80,
      functions: 80,
      lines: 85,
      statements: 85,
    },
  },
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-reanimated|expo-linear-gradient|expo-haptics)/)',
  ],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: {
        jsx: 'react',
        esModuleInterop: true,
      },
    }],
  },
};
