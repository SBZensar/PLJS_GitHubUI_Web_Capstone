// config/testData.js

const TEST_DATA = {
  validUser: {
    username: process.env.GITHUB_USERNAME || 'bathalasubbu',
    password: process.env.GITHUB_PASSWORD || 'Orsmg8ma@',
    email: process.env.GITHUB_EMAIL || 'bathala.subbu.ai@gmail.com',
  },
  invalidUser: {
    username: process.env.GITHUB_USERNAME || 'bathalasubbu2155',
    password: 'InvalidPassword123!',
  },
  repository: {
    name: process.env.REPO_NAME || 'test-repo-playwright-pljss',
    description: 'Created by BFSI QA Team',
    isPublic: true,
    initWithReadme: true,
  },
};

module.exports = { TEST_DATA };
s