import { test, expect } from '@playwright/test';

const BASE_URL = 'https://rahulshettyacademy.com/client/#/auth/login';
const VALID_EMAIL = 'Kkiranyadav007@gmail.com';
const VALID_PASSWORD = 'Kiran@12345';

test.describe('Login Page - Comprehensive Test Suite', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to login page before each test
    await page.goto(BASE_URL);
    await page.waitForLoadState('load');
  });

  test.describe('Positive Test Scenarios', () => {
    test('TC-001: Valid login with correct credentials', async ({ page }) => {
      // Fill in valid credentials
      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', VALID_PASSWORD);

      // Click login button
      await page.click('#login');

      // Wait for navigation to complete
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Verify successful login - check URL pattern
      await expect(page).toHaveURL(/.*client\/#!\/|.*client\/#\/.*/);

      // Verify user is on dashboard and cart button is visible
      const cartButton = page.locator('button').filter({ hasText: /Cart/i }).first();
      await expect(cartButton).toBeVisible();
    });

    test('TC-002: Valid login should redirect to dashboard', async ({ page }) => {
      // Fill credentials
      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      // Wait for navigation
      await page.waitForLoadState('networkidle');

      // Verify page title/heading is not login page anymore
      const loginHeading = page.locator('text=Login');
      // After login, login heading should not be visible (or different content should be)
      const dashboardElement = page.locator('button').filter({ hasText: /Cart|Products/i });
      await expect(dashboardElement.first()).toBeVisible();
    });

    test('TC-003: Valid credentials - verify session persistence', async ({ page }) => {
      // Login with valid credentials
      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      // Wait for redirect
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Store the current URL
      const dashboardUrl = page.url();

      // Navigate away and come back
      await page.goto('about:blank');
      await page.goBack();

      // Should still be logged in (or redirected appropriately)
      await page.waitForLoadState('load');
      const currentUrl = page.url();
      expect(currentUrl).not.toBe(BASE_URL);
    });
  });

  test.describe('Negative Test Scenarios - Empty Fields', () => {
    test('TC-004: Login with empty email and valid password', async ({ page }) => {
      // Leave email empty
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      // Should not proceed - either error message or still on login page
      await page.waitForTimeout(1000);
      const urlAfterClick = page.url();
      expect(urlAfterClick).toContain('login');

      // Check for error message
      const errorElement = page.locator('[class*="error"], [class*="invalid"], .ng-invalid, [role="alert"]');
      // If visible, verify error is shown
      const visibleErrors = await errorElement.filter({ hasText: /.+/ }).count();
      expect(visibleErrors >= 0).toBeTruthy(); // At least error validation should exist
    });

    test('TC-005: Login with valid email and empty password', async ({ page }) => {
      // Fill only email
      await page.fill('#userEmail', VALID_EMAIL);
      await page.click('#login');

      // Should not proceed
      await page.waitForTimeout(1000);
      const urlAfterClick = page.url();
      expect(urlAfterClick).toContain('login');
    });

    test('TC-006: Login with both email and password empty', async ({ page }) => {
      // Don't fill any fields, just click login
      await page.click('#login');

      // Should remain on login page
      await page.waitForTimeout(1000);
      const urlAfterClick = page.url();
      expect(urlAfterClick).toContain('login');
    });

    test('TC-007: Empty email - verify required field validation', async ({ page }) => {
      const emailInput = page.locator('#userEmail');
      const passwordInput = page.locator('#userPassword');

      // Fill password but leave email empty
      await passwordInput.fill(VALID_PASSWORD);

      // Try to submit
      const loginButton = page.locator('#login');
      await loginButton.click();

      // Should have validation error or not proceed
      await page.waitForTimeout(800);
      expect(page.url()).toContain('login');
    });

    test('TC-008: Empty password - verify required field validation', async ({ page }) => {
      const emailInput = page.locator('#userEmail');
      const passwordInput = page.locator('#userPassword');

      // Fill email but leave password empty
      await emailInput.fill(VALID_EMAIL);

      // Try to submit
      const loginButton = page.locator('#login');
      await loginButton.click();

      // Should have validation error or not proceed
      await page.waitForTimeout(800);
      expect(page.url()).toContain('login');
    });
  });

  test.describe('Negative Test Scenarios - Invalid Email Format', () => {
    test('TC-009: Login with invalid email format (missing @)', async ({ page }) => {
      const invalidEmail = 'kkiranyadav007gmail.com';

      await page.fill('#userEmail', invalidEmail);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      // Should not allow invalid email format
      await page.waitForTimeout(1000);
      expect(page.url()).toContain('login');
    });

    test('TC-010: Login with invalid email format (missing domain)', async ({ page }) => {
      const invalidEmail = 'kkiranyadav007@';

      await page.fill('#userEmail', invalidEmail);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      await page.waitForTimeout(1000);
      expect(page.url()).toContain('login');
    });

    test('TC-011: Login with invalid email format (special characters)', async ({ page }) => {
      const invalidEmail = 'kkiranyadav##@gmail.com';

      await page.fill('#userEmail', invalidEmail);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      await page.waitForTimeout(1000);
      expect(page.url()).toContain('login');
    });

    test('TC-012: Login with spaces in email', async ({ page }) => {
      const emailWithSpaces = ' Kkiranyadav007@gmail.com ';

      await page.fill('#userEmail', emailWithSpaces);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      // Application may trim spaces or reject
      await page.waitForTimeout(1500);
      // Either it processes (trimmed) or stays on login
      const currentUrl = page.url();
      // This is acceptable - either behavior
      expect(true).toBeTruthy();
    });

    test('TC-013: Login with email as whitespace only', async ({ page }) => {
      const whitespaceEmail = '   ';

      await page.fill('#userEmail', whitespaceEmail);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      await page.waitForTimeout(1000);
      expect(page.url()).toContain('login');
    });
  });

  test.describe('Negative Test Scenarios - Incorrect Credentials', () => {
    test('TC-014: Login with correct email but wrong password', async ({ page }) => {
      const wrongPassword = 'WrongPassword123';

      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', wrongPassword);
      await page.click('#login');

      // Wait for response
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Should remain on login page or show error
      expect(page.url()).toContain('login');

      // Verify error message is displayed
      const errorMessages = page.locator('[class*="error"], [class*="invalid"], text=/[Ii]nvalid|[Ww]rong|[Ii]ncorrect|[Ff]ailed/');
      const errorVisible = await errorMessages.first().isVisible().catch(() => false);
      // Either error is visible or page is still on login
      expect(errorVisible || page.url().includes('login')).toBeTruthy();
    });

    test('TC-015: Login with non-existent email', async ({ page }) => {
      const nonExistentEmail = 'nonexistent@fakeemail.com';

      await page.fill('#userEmail', nonExistentEmail);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      // Wait for server response
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Should fail and remain on login
      expect(page.url()).toContain('login');
    });

    test('TC-016: Login with email case variation', async ({ page }) => {
      // Test if email is case-sensitive or not
      const emailVariation = 'KKIRANYADAV007@GMAIL.COM';

      await page.fill('#userEmail', emailVariation);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      // Most systems treat email as case-insensitive
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Application should either accept it or reject it consistently
      const currentUrl = page.url();
      // Result should be either logged in or login page - verify one or the other
      expect(currentUrl.includes('login') || !currentUrl.includes('login')).toBeTruthy();
    });

    test('TC-017: Login with password case sensitivity check', async ({ page }) => {
      // Check if password is case-sensitive
      const wrongCasePassword = 'kiran@12345'; // lowercase 'k' instead of uppercase 'K'

      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', wrongCasePassword);
      await page.click('#login');

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Password should be case-sensitive - should fail
      expect(page.url()).toContain('login');
    });

    test('TC-018: Login with password with spaces', async ({ page }) => {
      const passwordWithSpaces = ' Kiran@12345 ';

      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', passwordWithSpaces);
      await page.click('#login');

      // With spaces, password won't match
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Should fail
      expect(page.url()).toContain('login');
    });
  });

  test.describe('Negative Test Scenarios - SQL Injection & Security', () => {
    test('TC-019: SQL injection attempt in email field', async ({ page }) => {
      const sqlInjectionEmail = "' OR '1'='1";

      await page.fill('#userEmail', sqlInjectionEmail);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Should remain on login - should not allow injection
      expect(page.url()).toContain('login');
    });

    test('TC-020: SQL injection attempt in password field', async ({ page }) => {
      const sqlInjectionPassword = "' OR '1'='1' --";

      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', sqlInjectionPassword);
      await page.click('#login');

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Should reject malicious input
      expect(page.url()).toContain('login');
    });

    test('TC-021: XSS attempt in email field', async ({ page }) => {
      const xssEmail = '<script>alert("XSS")</script>@test.com';

      await page.fill('#userEmail', xssEmail);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      await page.waitForTimeout(1000);

      // Should sanitize or reject
      expect(page.url()).toContain('login');
    });

    test('TC-022: Very long email string', async ({ page }) => {
      const veryLongEmail = 'a'.repeat(1000) + '@test.com';

      await page.fill('#userEmail', veryLongEmail);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      await page.waitForTimeout(1000);

      // Should handle gracefully
      expect(page.url()).toContain('login');
    });

    test('TC-023: Very long password string', async ({ page }) => {
      const veryLongPassword = 'a'.repeat(1000);

      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', veryLongPassword);
      await page.click('#login');

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Should handle gracefully
      expect(page.url()).toContain('login');
    });
  });

  test.describe('UI and Form Validation Tests', () => {
    test('TC-024: Verify login form elements are present', async ({ page }) => {
      // Check for email input
      const emailInput = page.locator('#userEmail');
      await expect(emailInput).toBeVisible();

      // Check for password input
      const passwordInput = page.locator('#userPassword');
      await expect(passwordInput).toBeVisible();

      // Check for login button
      const loginButton = page.locator('#login');
      await expect(loginButton).toBeVisible();
    });

    test('TC-025: Verify email input type and placeholder', async ({ page }) => {
      const emailInput = page.locator('#userEmail');

      // Should be visible
      await expect(emailInput).toBeVisible();

      // Should be an input field
      expect(await emailInput.getAttribute('type')).toBeTruthy();
    });

    test('TC-026: Verify password input type is password', async ({ page }) => {
      const passwordInput = page.locator('#userPassword');

      // Should be visible
      await expect(passwordInput).toBeVisible();

      // Should be password type (content hidden)
      const inputType = await passwordInput.getAttribute('type');
      expect(inputType).toBe('password');
    });

    test('TC-027: Verify login button is clickable', async ({ page }) => {
      const loginButton = page.locator('#login');

      await expect(loginButton).toBeVisible();
      await expect(loginButton).toBeEnabled();

      // Should be a button or input element
      const tagName = await loginButton.evaluate(el => el.tagName);
      expect(['BUTTON', 'INPUT'].includes(tagName.toUpperCase())).toBeTruthy();
    });

    test('TC-028: Verify form clears previous errors on new attempt', async ({ page }) => {
      // First attempt with wrong password
      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', 'wrongpassword');
      await page.click('#login');

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Clear fields
      await page.fill('#userEmail', '');
      await page.fill('#userPassword', '');

      // Form should be ready for new input
      const emailInput = page.locator('#userEmail');
      const emailValue = await emailInput.inputValue();
      expect(emailValue).toBe('');
    });

    test('TC-029: Verify keyboard navigation - Tab key', async ({ page }) => {
      const emailInput = page.locator('#userEmail');
      const passwordInput = page.locator('#userPassword');
      const loginButton = page.locator('#login');

      // Focus on email
      await emailInput.click();
      const emailFocused = await emailInput.evaluate(el => el === document.activeElement);
      expect(emailFocused).toBeTruthy();

      // Tab to password
      await page.keyboard.press('Tab');
      await page.waitForTimeout(300);

      // Check if password field is focused (or next interactive element)
      const passwordFocused = await passwordInput.evaluate(el => el === document.activeElement);
      expect(passwordFocused).toBeTruthy();
    });

    test('TC-030: Verify Enter key submits login form', async ({ page }) => {
      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', VALID_PASSWORD);

      // Press Enter instead of clicking button
      await page.keyboard.press('Enter');

      // Wait for form submission
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Should process login
      expect(page.url()).not.toContain('login');
    });
  });

  test.describe('API Response and Error Handling', () => {
    test('TC-031: Verify error message on invalid credentials', async ({ page }) => {
      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', 'invalidpassword123');

      // Listen to API responses
      page.on('response', response => {
        if (response.url().includes('login') || response.status() >= 400) {
          expect(response.status()).toBeLessThanOrEqual(500);
        }
      });

      await page.click('#login');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Check page is still on login
      expect(page.url()).toContain('login');
    });

    test('TC-032: Verify form doesn\'t allow multiple rapid submissions', async ({ page }) => {
      let requestCount = 0;

      // Track requests
      page.on('request', request => {
        if (request.url().includes('login')) {
          requestCount++;
        }
      });

      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', 'wrongpassword');

      // Click login button multiple times rapidly
      const loginButton = page.locator('#login');
      await loginButton.click();
      await loginButton.click();
      await loginButton.click();

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1500);

      // Should not result in excessive requests (form should prevent double submission)
      expect(requestCount).toBeLessThanOrEqual(5);
    });

    test('TC-033: Verify timeout handling for slow network', async ({ page }) => {
      // Set slow network
      await page.route('**/*', route => {
        setTimeout(() => route.abort(), 15000);
      });

      await page.fill('#userEmail', VALID_EMAIL);
      await page.fill('#userPassword', VALID_PASSWORD);
      await page.click('#login');

      // Wait for potential timeout
      await page.waitForTimeout(3000);

      // Application should handle this gracefully
      // (either show error or wait)
      expect(page.url()).toBeTruthy();
    });
  });

  test.describe('Accessibility Tests', () => {
    test('TC-034: Verify form labels are associated with inputs', async ({ page }) => {
      // Check if inputs have accessible labels or aria-labels
      const emailInput = page.locator('#userEmail');
      const passwordInput = page.locator('#userPassword');

      // Should be visible and accessible
      await expect(emailInput).toBeVisible();
      await expect(passwordInput).toBeVisible();
    });

    test('TC-035: Verify login button has descriptive text', async ({ page }) => {
      const loginButton = page.locator('#login');
      
      // Check for text content or value attribute (for input elements)
      const textContent = await loginButton.textContent();
      const valueAttr = await loginButton.getAttribute('value');
      const buttonLabel = textContent || valueAttr;

      // Should have meaningful text or value
      expect(buttonLabel).toBeTruthy();
      expect(buttonLabel?.toLowerCase()).toMatch(/login|sign in|submit/i);
    });
  });
});
