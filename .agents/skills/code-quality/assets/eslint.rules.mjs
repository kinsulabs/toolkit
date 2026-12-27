// Rules of the KinsuLabs toolkit for ESLint. The toolkit updates this file, so do not edit it.
// The exceptions of the project go in its own eslint.config.*, after these rules.
// What each rule protects: .agents/skills/code-quality/references/linter.md

const CODE = ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'];
const TYPESCRIPT = ['**/*.{ts,tsx,mts,cts}'];
const TESTS = ['**/*.{test,spec}.*', '**/{test,tests,e2e,__tests__}/**'];
const GENERATED = ['**/components/ui/**'];

const withoutDecisionLimits = { complexity: 'off', 'max-depth': 'off' };

// For every project. It needs no plugin.
export const toolkitRules = [
  {
    name: 'toolkit/ignores',
    ignores: ['.agents/**', '.claude/**', '.github/**', '.worktrees/**', 'commitlint.config.mjs'],
  },
  {
    name: 'toolkit/code',
    files: CODE,
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      // Errors that hide
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-constant-binary-expression': 'error',
      'no-empty': 'error',
      'no-fallthrough': 'error',
      'preserve-caught-error': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],

      // Easy to read
      'no-else-return': 'error',
      'no-nested-ternary': 'error',
      'no-param-reassign': 'error',
      'no-var': 'error',
      'prefer-const': 'error',

      // Easy to follow. They count decisions, never lines: when to divide is in principles.md
      complexity: ['error', { max: 15, variant: 'modified' }],
      'max-depth': ['error', 4],
    },
  },
  { name: 'toolkit/tests', files: TESTS, rules: withoutDecisionLimits },
  {
    name: 'toolkit/generated',
    files: GENERATED,
    rules: { ...withoutDecisionLimits, 'no-nested-ternary': 'off', 'no-param-reassign': 'off' },
  },
];

// For projects with TypeScript. The configuration that uses it must already include
// typescript-eslint, and each file must belong to a tsconfig.
export const toolkitTypescriptRules = [
  {
    name: 'toolkit/typescript',
    files: TYPESCRIPT,
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      // Errors that hide
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/only-throw-error': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error',
        { considerDefaultExhaustiveForUnions: true },
      ],

      // Names
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'typeLike', format: ['PascalCase'] },
        {
          selector: 'variable',
          format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
          leadingUnderscore: 'allowSingleOrDouble',
        },
        // The names of an API or a database are not ours, so taking them as they come is allowed.
        { selector: ['variable', 'parameter'], modifiers: ['destructured'], format: null },
        { selector: 'function', format: ['camelCase', 'PascalCase'] },
        {
          selector: 'parameter',
          format: ['camelCase', 'PascalCase'],
          leadingUnderscore: 'allow',
        },
        {
          selector: ['classMethod', 'classProperty'],
          format: ['camelCase', 'UPPER_CASE'],
          leadingUnderscore: 'allow',
        },
      ],
    },
  },
];
