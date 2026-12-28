// Rules of the KinsuLabs toolkit for the test files. The toolkit updates this file, so do not edit it.
// They stop what makes a test pass sometimes and fail other times. They need no plugin.
// The reason of each one: .agents/skills/tests/references/writing.md

const TESTS = ['**/*.{test,spec}.{js,jsx,mjs,ts,tsx,mts}', '**/{e2e,tests}/**/*.{js,jsx,mjs,ts,tsx,mts}'];

export const toolkitTestRules = [
  {
    name: 'toolkit/stable-tests',
    files: TESTS,
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.object.name='Math'][callee.property.name='random']",
          message: 'A random value changes in each run. Write a fixed value, or use a seed.',
        },
        {
          selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']",
          message: 'The real time changes in each run. Fix the clock, or write the date.',
        },
        {
          selector: "NewExpression[callee.name='Date'][arguments.length=0]",
          message: 'The real time changes in each run. Fix the clock, or write the date.',
        },
        {
          selector: "CallExpression[callee.property.name='randomUUID'], CallExpression[callee.name='randomUUID']",
          message: 'A random ID changes in each run. Write a fixed one.',
        },
        {
          selector: "CallExpression[callee.property.name='waitForTimeout'], CallExpression[callee.name='setTimeout']",
          message: 'Do not wait a fixed time. Wait for what must happen, such as a text on the page.',
        },
        {
          selector: "CallExpression[callee.name='sleep'], CallExpression[callee.name='delay']",
          message: 'Do not wait a fixed time. Wait for what must happen, such as a text on the page.',
        },
        {
          selector: "MemberExpression[object.name=/^(test|it|describe)$/][property.name=/^(only|skip|fixme|todo)$/]",
          message: 'It leaves tests without running. Only the user decides that.',
        },
        {
          selector: "Property[key.name='waitUntil'][value.value='networkidle'], CallExpression[callee.property.name='waitForLoadState'][arguments.0.value='networkidle']",
          message: 'A quiet network does not mean that the page is ready. Wait for what the person sees.',
        },
      ],
    },
  },
];
