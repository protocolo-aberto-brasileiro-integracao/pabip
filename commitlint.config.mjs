// Mesma regra do monorepo sos: Conventional Commits, assunto livre (em português).
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'subject-empty': [0],
  },
};
