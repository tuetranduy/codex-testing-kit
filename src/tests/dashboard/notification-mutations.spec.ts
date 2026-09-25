import { test, expect } from '../../fixtures/auth.fixture';

const isolatedNotificationFixture = process.env.DASHBOARD_DATASET === 'NOTIFICATIONS'
  && process.env.ALLOW_DASHBOARD_MUTATIONS === 'true';

test.describe('Isolated notification mutations @controlled', () => {
  test.skip(
    !isolatedNotificationFixture,
    'Set DASHBOARD_DATASET=NOTIFICATIONS and ALLOW_DASHBOARD_MUTATIONS=true only for an isolated notification account',
  );

  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.waitUntilLoaded();
    await dashboardPage.openNotifications();
  });

  test('DASH_NOTIFY_TC_003 marks all notifications as read and persists the state', async ({ page, dashboardPage }) => {
    await dashboardPage.markAllAsReadButton.click();
    await expect(dashboardPage.newNotificationCount).toBeHidden();
    await page.reload({ waitUntil: 'load' });
    await dashboardPage.waitUntilLoaded();
    await dashboardPage.openNotifications();
    await expect(dashboardPage.newNotificationCount).toBeHidden();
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
