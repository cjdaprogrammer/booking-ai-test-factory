module.exports = {
  default: {
    requireModule: ["tsx/cjs"],
    require: [
      "features/support/**/*.ts",
      "features/step-definitions/**/*.ts"
    ],
    format: ["progress"],
    paths: ["features/**/*.feature"],
    parallel: 1,
    retry: 0,
    backtrace: true
  }
};
