import { test } from '@playwright/test';
import { DashboardPage } from '../../../pages/Dashboard';
import setup, { NcContext, unsetup } from '../../../setup';

test.describe('Base operations', () => {
  let dashboard: DashboardPage;
  let context: NcContext;
  test.setTimeout(150000);

  test.beforeEach(async ({ page }) => {
    page.setDefaultTimeout(70000);
    context = await setup({ page });
    dashboard = new DashboardPage(page, context.base);
  });

  test.afterEach(async () => {
    await unsetup(context);
  });

  test('rename, delete', async () => {
    await dashboard.leftSidebar.createProject({ title: 'base-firstName', context });
    await dashboard.treeView.renameProject({ title: 'base-firstName', newTitle: 'base-rename', context });
    await dashboard.treeView.openProject({ title: 'base-rename', context });
    await dashboard.treeView.deleteProject({ title: 'base-rename', context });
  });

  test('base list is only shown with multiple bases', async () => {
    // Other bases of the test user may be around, so don't assume there's only the one from setup
    const initialBaseCount = (await context.api.base.list()).list.length;

    await dashboard.leftSidebar.verifyMiniSidebarActions({ types: ['base'], isVisible: initialBaseCount > 1 });

    await dashboard.leftSidebar.createProject({ title: 'base-second', context });
    await dashboard.leftSidebar.verifyMiniSidebarActions({ types: ['base'], isVisible: true });

    await dashboard.treeView.deleteProject({ title: 'base-second', context });
    await dashboard.leftSidebar.verifyMiniSidebarActions({ types: ['base'], isVisible: initialBaseCount > 1 });
  });
});
