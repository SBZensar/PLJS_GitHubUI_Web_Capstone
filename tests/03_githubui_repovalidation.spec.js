// tests/repository.spec.js
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage.js');
const { RepositoryPage } = require('../pages/RepositoryPage.js');
const { TEST_DATA } = require('../config/testData.js');

// ── Shared login fixture ─────────────────────────────────────────────────────
test.beforeEach(async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(
    TEST_DATA.validUser.username,
    TEST_DATA.validUser.password
  );
  await loginPage.isLoginSuccessful();
});

test.describe('GitHub Repository Scenarios', () => {

  // ─── TC-03: Duplicate repository name validation ─────────────────────────
  test('TC-03: Should show error when creating a repo with a duplicate name', async ({ page }) => {
    const repoPage = new RepositoryPage(page);
    const { username } = TEST_DATA.validUser;
    const { name: repoName } = TEST_DATA.repository;

    // Use a repo that is known to already exist (e.g. the same test repo name)
    // If you want to guarantee it exists, create it first via the API or pick
    // an existing one like "<username>" (GitHub creates this automatically).
    const existingRepoName = username; // GitHub auto-creates a repo matching the username

    await repoPage.gotoNewRepo();

    const errorMessage = await repoPage.getDuplicateNameError(existingRepoName);

    console.log(`Duplicate name error: "${errorMessage?.trim()}"`);
    expect(errorMessage).not.toBeNull();
    expect(errorMessage.toLowerCase()).toMatch(
      /already exists|taken|not available|unavailable/i
    );
  });

  // ─── TC-04: Create repo if it does not exist ─────────────────────────────
  test('TC-04: Should create a new public repository with README if it does not exist', async ({ page }) => {
    const repoPage    = new RepositoryPage(page);
    const { username } = TEST_DATA.validUser;
    const { name: repoName, description, isPublic, initWithReadme } = TEST_DATA.repository;

    // Check existence
    const exists = await repoPage.doesRepoExist(username, repoName);
    console.log(`Repository "${username}/${repoName}" exists: ${exists}`);

    if (exists) {
      console.log('Repository already exists – skipping creation.');
      test.skip(); // Skip instead of failing
      return;
    }

    // Repository does NOT exist → create it
    await repoPage.gotoNewRepo();

    await repoPage.createRepository({
      name: repoName,
      description,
      isPublic,
      initWithReadme,
    });

    // Verify successful creation
    const isCreated = await repoPage.isRepoCreated(repoName);
    expect(isCreated).toBe(true);

    // Confirm we are on the new repo's page
    expect(page.url()).toContain(`/${repoName}`);

    // Confirm README is present
    const readmeLocator = page.locator('article, [data-target="readme-toc.content"], #readme');
    await readmeLocator.waitFor({ state: 'visible', timeout: 10000 });
    const isReadmeVisible = await readmeLocator.isVisible();
    expect(isReadmeVisible).toBe(true);

    console.log(`Repository "${username}/${repoName}" created successfully.`);
  });

  // ─── TC-05: Settings – rename validation (duplicate name) ─────────────────
  test('TC-05: Should show error in settings when renaming to an already-taken name', async ({ page }) => {
    const repoPage    = new RepositoryPage(page);
    const { username } = TEST_DATA.validUser;
    const { name: repoName } = TEST_DATA.repository;

    // Pre-condition: the test repo must exist for settings to be accessible
    const exists = await repoPage.doesRepoExist(username, repoName);
    if (!exists) {
      console.log(`Repo "${repoName}" not found – skipping TC-05.`);
      test.skip();
      return;
    }

    await repoPage.gotoRepoSettings(username, repoName);

    // Try to rename it to the user's profile repo (always exists)
    const duplicateName = username;
    const errorMessage  = await repoPage.renameToDuplicate(duplicateName);

    console.log(`Rename duplicate error: "${errorMessage?.trim()}"`);
    expect(errorMessage).not.toBeNull();
    expect(errorMessage.toLowerCase()).toMatch(
      /already exists|taken|not available|unavailable/i
    );
  });
});
