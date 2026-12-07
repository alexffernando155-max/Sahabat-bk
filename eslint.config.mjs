import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'android-sahabat-bk/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
