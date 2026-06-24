const { defineConfig } = require('cypress')
const stagingConfig = require('./cypress.json')

module.exports = defineConfig({
  e2e: {
    baseUrl: stagingConfig.baseUrl,
    supportFile: stagingConfig.supportFile,
    setupNodeEvents(on, config) {
      require('@cypress/code-coverage/task')(on, config)
      return config
    },
  },
})
