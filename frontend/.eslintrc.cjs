module.exports = {
  root: true,
  env: {
    es2021: true,
    node: true
  },
  globals: {
    wx: "readonly",
    App: "readonly",
    Page: "readonly",
    Component: "readonly",
    getApp: "readonly",
    getCurrentPages: "readonly"
  },
  extends: ["eslint:recommended", "prettier"],
  rules: {
    "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    "no-undef": "error"
  }
};


