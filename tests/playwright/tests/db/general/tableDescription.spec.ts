import { expect, test } from '@playwright/test';
import { Api } from 'nocodb-sdk';
import { DashboardPage } from '../../../pages/Dashboard';
import { LoginPage } from '../../../pages/LoginPage';
import setup, { NcContext, unsetup } from '../../../setup';

const DESCRIPTION =
  'The rooms, buildings, stages, etc. at the venue. Assign each event to a location, and see which events are being held where.';

test.describe('Table description strip', () => {
  let dashboard: DashboardPage;
  let context: NcContext;
  let api: Api<any>;

  const strip = () => dashboard.rootPage.getByTestId('nc-table-description-strip');
  const editBtn = () => dashboard.rootPage.getByTestId('nc-table-description-edit-btn');

  test.beforeEach(async ({ page }) => {
    context = await setup({ page, isEmptyProject: false });
    dashboard = new DashboardPage(page, context.base);

    api = new Api({
      baseURL: `http://localhost:8080/`,
      headers: {
        'xc-auth': context.token,
      },
    });

    const tables = await api.dbTable.list(context.base.id);
    const country = tables.list.find((t: any) => t.title === 'Country');
    await api.dbTable.update(country.id, { base_id: context.base.id, description: DESCRIPTION } as any);

    await page.reload();
  });

  test.afterEach(async () => {
    await unsetup(context);
  });

  test('shows the full description and an edit button to the owner', async () => {
    await dashboard.treeView.openTable({ title: 'Country', baseTitle: context.base.title });

    await expect(strip()).toBeVisible();
    await expect(strip()).toContainText(DESCRIPTION);
    await expect(editBtn()).toBeVisible();

    // Tables without a description show no strip
    await dashboard.treeView.openTable({ title: 'City', baseTitle: context.base.title });
    await expect(strip()).toHaveCount(0);
  });

  test('shows the description without an edit button to a viewer', async ({ page }) => {
    const email = `table-desc-viewer-${process.env.TEST_PARALLEL_INDEX ?? '0'}@nocodb.com`;
    const password = '12345678';

    try {
      await api.auth.signup({ email, password });
    } catch (e) {
      // user may already exist from an earlier run
    }
    await api.auth.baseUserAdd(context.base.id, { roles: 'viewer', email });

    await dashboard.signOut();
    await new LoginPage(page).signIn({ email, password, withoutPrefix: true });

    await dashboard.treeView.openTable({ title: 'Country', baseTitle: context.base.title });

    await expect(strip()).toBeVisible();
    await expect(strip()).toContainText(DESCRIPTION);
    await expect(editBtn()).toHaveCount(0);
  });
});
