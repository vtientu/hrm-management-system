export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Disable lowercase enforcement — Vietnamese commit messages use natural capitalization
    'subject-case': [0],
  },
}
