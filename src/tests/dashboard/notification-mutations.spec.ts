import { test, expect } from '../../fixtures/auth.fixture';

test.describe('Live notification mutations', () => {

  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.waitUntilLoaded();
    await dashboardPage.openNotifications();
  });

  test('DASH_NOTIFY_TC_004 clears all notifications and persists the empty state', async ({ page, dashboardPage }) => {
    await dashboardPage.clearAllNotificationsButton.click();
    await expect(dashboardPage.notificationCardHeading('Data sync warning')).toBeHidden();
    await expect(dashboardPage.newNotificationCount).toBeHidden();
    await page.reload({ waitUntil: 'load' });
    await dashboardPage.waitUntilLoaded();
    await dashboardPage.openNotifications();
    await expect(dashboardPage.notificationCardHeading('Data sync warning')).toBeHidden();
  });

  test('DASH_NOTIFY_TC_005 executes notification card actions without breaking the drawer', async ({ dashboardPage }) => {
    await dashboardPage.page.getByRole('button', { name: 'Button', exact: true }).first().click();
    await expect(dashboardPage.notificationHeading).toBeVisible();
    await dashboardPage.retrySyncButton.click();
    await expect(dashboardPage.notificationHeading).toBeVisible();
    await dashboardPage.dismissNotificationButton.click();
    await expect(dashboardPage.notificationCardHeading('Data sync warning')).toBeHidden();
  });
});
