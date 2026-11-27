
module.exports = {
  default: {
    requireModule: ["tsx/cjs"],
    require: [
      "features/support/**/*.ts",
      "features/step-definitions/**/*.ts"
    ],
    format: [
      "progress",
      "allure-cucumberjs/reporter",
      "json:reports/cucumber-report.json"
    ],
    formatOptions: {
      resultsDir: "reports/allure-results"
    },
    paths: ["features/**/*.feature"],
    parallel: 1,
    retry: 0
  }
};
