import { expect, test } from '@playwright/test';
import axios from 'axios';
import { Api } from 'nocodb-sdk';
import { DashboardPage } from '../../../pages/Dashboard';
import { LoginPage } from '../../../pages/LoginPage';
import setup, { NcContext, unsetup } from '../../../setup';
import { getDefaultPwd } from '../../utils/general';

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
    // Unique per run: the invite below fails if the user already exists.
    const email = `table-desc-viewer-${process.env.TEST_PARALLEL_INDEX ?? '0'}-${Date.now()}@nocodb.com`;
    const password = getDefaultPwd();

    // Public signup is disabled (invite-only), so the super admin invites the user and the
    // invite token is then used to set a password. The token is only returned when no
    // mailer is configured, as in CI.
    const admin = await axios.post('http://localhost:8080/api/v1/auth/user/signin', {
      email: 'user@nocodb.com',
      password: getDefaultPwd(),
    });
    const adminApi = new Api({
      baseURL: `http://localhost:8080/`,
      headers: { 'xc-auth': admin.data.token },
    });
    const invite = await adminApi.orgUsers.add({ email, roles: 'org-level-viewer' });
    expect(invite.invite_token, 'invite token (is a mailer configured?)').toBeTruthy();
    await api.auth.signup({ email, password, token: invite.invite_token });

    await api.auth.baseUserAdd(context.base.id, { roles: 'viewer', email });

    await dashboard.signOut();
    await new LoginPage(page).signIn({ email, password, withoutPrefix: true });

    await dashboard.treeView.openTable({ title: 'Country', baseTitle: context.base.title });

    await expect(strip()).toBeVisible();
    await expect(strip()).toContainText(DESCRIPTION);
    await expect(editBtn()).toHaveCount(0);
  });
});
