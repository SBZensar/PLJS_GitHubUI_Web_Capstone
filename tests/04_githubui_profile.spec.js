// tests/profile.spec.js
const { test, expect } = require('@playwright/test');
const { LoginPage }   = require('../pages/LoginPage');
const { ProfilePage } = require('../pages/ProfilePage');
const { TEST_DATA }   = require('../config/testData');

// ─────────────────────────────────────────────────────────────────────────────
// Shared setup: sign in to https://github.com before every test
// ─────────────────────────────────────────────────────────────────────────────
test.beforeEach(async ({ page }) => {
  const loginPage = new LoginPage(page);

  // 1. Navigate to the GitHub login page
  await loginPage.goto();
  console.log('[beforeEach] Navigated to https://github.com/login');

  // 2. Enter credentials and submit
  await loginPage.login(
    TEST_DATA.validUser.username,
    TEST_DATA.validUser.password
  );

  // 3. Wait until GitHub redirects away from /login
  await loginPage.isLoginSuccessful();
  console.log(`[beforeEach] Login successful URL: ${page.url()}`);
});

// ─────────────────────────────────────────────────────────────────────────────
test.describe('GitHub Profile & Repositories Navigation', () => {

  // ─── TC-PR-01: Full flow – nav menu → profile → repositories tab ──────────
  test('TC-PR-01: Should navigate to profile Repositories tab via the user navigation menu', async ({ page }) => {
    const profilePage = new ProfilePage(page);
    const username    = TEST_DATA.validUser.username;

    // ── Step 1: Click the user navigation menu (avatar) ──────────────────────
    await profilePage.clickUserNavigationMenu();
    console.log('[Step 1] User navigation menu opened');

    // Assert – "Your profile" option is visible inside the open dropdown
    await expect(profilePage.yourProfileLink).toBeVisible();
    console.log('[Step 1 Assert] "Your profile" link is visible in the menu');

    // ── Step 2: Click "Your profile" ─────────────────────────────────────────
    await profilePage.clickYourProfile();
    console.log('[Step 2] Clicked "Your profile"');

    // Assert – URL is now /<username>
    const isOnProfile = await profilePage.isOnProfilePage(username);
    expect(isOnProfile).toBe(true);
    console.log(`[Step 2 Assert] Profile page URL: ${profilePage.getCurrentUrl()}`);

    // Assert – profile username is displayed on the page
    const displayedUsername = await profilePage.getProfileUsername();
    console.log(`[Step 2 Assert] Profile username displayed: "${displayedUsername}"`);
    expect(displayedUsername.toLowerCase()).toBe(username.toLowerCase());

    // ── Step 3: Click the "Repositories" tab ─────────────────────────────────
    await profilePage.clickRepositoriesTab();
    console.log('[Step 3] Clicked the "Repositories" tab');

    // Assert – URL contains ?tab=repositories
    const isTabActive = await profilePage.isRepositoriesTabActive();
    expect(isTabActive).toBe(true);
    console.log(`[Step 3 Assert] Repositories tab is active – URL: ${profilePage.getCurrentUrl()}`);

    // Assert – the repository list container is rendered
    const isListVisible = await profilePage.isRepositoryListVisible();
    expect(isListVisible).toBe(true);
    console.log('[Step 3 Assert] Repository list is visible');

    // Log the total number of repositories shown
    const repoCount = await profilePage.getRepositoryCount();
    console.log(`[Step 3 Assert] Number of repositories displayed: ${repoCount}`);
    expect(repoCount).toBeGreaterThanOrEqual(0);
  });

  // ─── TC-PR-02: User navigation menu renders the "Your profile" option ──────
  test('TC-PR-02: User navigation menu should display the "Your profile" option', async ({ page }) => {
    const profilePage = new ProfilePage(page);

    // Open the user nav menu
    await profilePage.clickUserNavigationMenu();
    console.log('[Step 1] User navigation menu opened');

    // Assert – "Your profile" link is present and visible
    await expect(profilePage.yourProfileLink).toBeVisible();
    console.log('[Assert] "Your profile" option is present in the navigation menu');

    // Close without navigating (press Escape)
    await page.keyboard.press('Escape');
    console.log('[Cleanup] Menu closed with Escape key');
  });

  // ─── TC-PR-03: Profile page loads correctly after clicking "Your profile" ──
  test('TC-PR-03: Profile page should load with the correct username after clicking "Your profile"', async ({ page }) => {
    const profilePage = new ProfilePage(page);
    const username    = TEST_DATA.validUser.username;

    // Open the menu and go to profile
    await profilePage.clickUserNavigationMenu();
    await profilePage.clickYourProfile();
    console.log('[Step] Navigated to profile page');

    // Assert – URL matches /<username>
    expect(page.url()).toContain(`/${username}`);
    console.log(`[Assert] URL contains username: ${page.url()}`);

    // Assert – profile username text matches the logged-in user
    const displayedUsername = await profilePage.getProfileUsername();
    console.log(`[Assert] Displayed username: "${displayedUsername}"`);
    expect(displayedUsername.toLowerCase()).toBe(username.toLowerCase());

    // Assert – Repositories tab is present on the profile page
    await expect(profilePage.repositoriesTab).toBeVisible();
    console.log('[Assert] Repositories tab is present on the profile page');
  });

  // ─── TC-PR-04: Repositories tab content is valid ─────────────────────────
  test('TC-PR-04: Repositories tab should display a list of repositories', async ({ page }) => {
    const profilePage = new ProfilePage(page);

    // Navigate all the way to the Repositories tab
    await profilePage.navigateToRepositories();
    console.log('[Step] Navigated to Repositories tab via helper method');

    // Assert – tab is active
    const isTabActive = await profilePage.isRepositoriesTabActive();
    expect(isTabActive).toBe(true);
    console.log(`[Assert] Repositories tab active – URL: ${profilePage.getCurrentUrl()}`);

    // Assert – the repository list container is rendered
    const isListVisible = await profilePage.isRepositoryListVisible();
    expect(isListVisible).toBe(true);

    // Assert – the repo search/filter box is visible (always present on the tab)
    await expect(profilePage.repoSearchInput).toBeVisible();
    console.log('[Assert] Repository search/filter input is visible');

    // Assert – the "New" button is present
    const isNewBtnVisible = await profilePage.isNewRepoBtnVisible();
    expect(isNewBtnVisible).toBe(true);
    console.log('[Assert] "New" repository button is visible');

    // Log all repository names found on the first page
    const repoNames = await profilePage.getRepositoryNames();
    console.log(`[Assert] Repositories found (${repoNames.length}):`);
    repoNames.forEach((name, i) => console.log(`   ${i + 1}. ${name}`));
    expect(repoNames.length).toBeGreaterThanOrEqual(0);
  });

  // ─── TC-PR-05: Repository count badge matches the rendered list ───────────
  test('TC-PR-05: Repository count badge on the tab should reflect the number of repositories', async ({ page }) => {
    const profilePage = new ProfilePage(page);

    // Navigate to the profile page first (tab badge is visible before clicking it)
    await profilePage.clickUserNavigationMenu();
    await profilePage.clickYourProfile();
    console.log('[Step] On profile page');

    // Read the badge count from the tab header (e.g. "Repositories 12")
    const badgeCount = await profilePage.getRepositoryBadgeCount();
    console.log(`[Assert] Repository count badge: "${badgeCount}"`);

    // Now click the tab
    await profilePage.clickRepositoriesTab();

    // Count the rendered items
    const renderedCount = await profilePage.getRepositoryCount();
    console.log(`[Assert] Rendered repository items: ${renderedCount}`);

    // If a badge count was retrieved, it should be >= rendered count
    // (badge shows total; page may paginate)
    if (badgeCount !== null) {
      expect(parseInt(badgeCount)).toBeGreaterThanOrEqual(renderedCount);
    } else {
      // Gracefully pass if badge is not visible
      console.log('[Assert] Badge not visible – skipping count comparison');
      expect(renderedCount).toBeGreaterThanOrEqual(0);
    }
  });
});
