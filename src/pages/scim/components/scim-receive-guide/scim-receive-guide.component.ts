import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SetupGuideComponent } from '../../../../components/setup-guide/setup-guide.component';
import { CopyValueComponent } from '../../../../components/copy-value/copy-value.component';
import { SCIM_BASE_URL } from '../../mock-data';

@Component({
  selector: 'app-scim-receive-guide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SetupGuideComponent, CopyValueComponent],
  template: `
    <app-setup-guide title="SCIM setup guide">
      <h3>What SCIM does</h3>
      <p>
        SCIM lets your identity provider (Microsoft Entra ID / Azure AD, Okta, …) <strong>automatically create, update and disable
        your users</strong> in WorldPosta, so you never add or remove them by hand. SCIM only keeps the user list in sync. It does not
        sign anyone in.
      </p>

      <h3>Connection details</h3>
      <table class="guide-table">
        <tbody>
          <tr><th scope="row">SCIM base URL (Tenant URL)</th><td><app-copy-value [value]="baseUrl" label="SCIM base URL" /></td></tr>
          <tr><th scope="row">Authentication</th><td>Bearer token: click <strong>Create Token</strong> above. The token is shown <strong>once</strong>.</td></tr>
          <tr><th scope="row">Unique user identifier</th><td><code>userName</code>, which must be the user's <strong>email address</strong></td></tr>
        </tbody>
      </table>

      <h3>Set up in Microsoft Entra ID (Azure AD)</h3>
      <ol>
        <li>Entra admin center → <strong>Enterprise applications</strong> → <strong>New application</strong> → <strong>Create your own application</strong> → "Integrate any other application you don't find in the gallery".</li>
        <li>Open the app → <strong>Provisioning</strong> → <strong>Get started</strong> → Provisioning Mode: <strong>Automatic</strong>.</li>
        <li>Tenant URL: the SCIM base URL above. Secret Token: your SCIM token. Click <strong>Test Connection</strong>, then <strong>Save</strong>.</li>
        <li>Under <strong>Mappings</strong>: keep <em>Provision Microsoft Entra ID Users</em> and <strong>disable <em>Provision Microsoft Entra ID Groups</em></strong> (groups are not supported). Make sure <code>userName</code> is mapped to the user's email (usually <code>userPrincipalName</code> or <code>mail</code>).</li>
        <li><strong>Users and groups</strong>: assign the people who should get WorldPosta, then <strong>Start provisioning</strong>.</li>
      </ol>

      <h3>Set up in Okta</h3>
      <ol>
        <li>Create (or open) an app integration and enable <strong>SCIM provisioning</strong> on its General tab.</li>
        <li><strong>Provisioning → Integration</strong>: SCIM connector base URL = the SCIM base URL above. Unique identifier field for users = <code>userName</code>. Supported actions: <strong>Push New Users</strong> and <strong>Push Profile Updates</strong> (not Push Groups). Authentication Mode: <strong>HTTP Header</strong> with your SCIM token. Test, then Save.</li>
        <li><strong>Provisioning → To App</strong>: enable <strong>Create Users</strong>, <strong>Update User Attributes</strong>, <strong>Deactivate Users</strong> and <strong>Sync Password</strong> (so users sign in to WorldPosta with the same password).</li>
        <li><strong>Assignments</strong>: assign the people who should get WorldPosta.</li>
      </ol>

      <h3>Passwords (important)</h3>
      <ul>
        <li>A SCIM user's password is owned by your directory. It <strong>cannot be changed or reset inside WorldPosta</strong> (no "Forgot password", no profile change, no admin reset). Users change it in your directory, and the new one is sent to WorldPosta automatically.</li>
        <li><strong>Okta with Sync Password</strong>: users sign in with their Okta password, and changes are sent to WorldPosta automatically.</li>
        <li><strong>Microsoft Entra ID never sends passwords</strong> (Microsoft's design). Entra users can sign in to WorldPosta only if your company's Active Directory is connected under <strong>Auth Sources</strong>, using their normal company password. Without that, they cannot sign in yet.</li>
        <li>Passwords sent by your directory must meet the WorldPosta password policy: at least 8 characters, with an upper-case letter, a lower-case letter, a digit and a symbol.</li>
      </ul>

      <h3>What gets synced</h3>
      <ul>
        <li>Email (<code>userName</code>), display name, active / inactive, and the password (Okta only).</li>
        <li>New users are added to your organisation with the <strong>Default User</strong> permission group. Change their permissions in User Management.</li>
        <li>Deactivated or removed in your directory → the WorldPosta account is <strong>disabled</strong> (not deleted) and signed out immediately. Reactivating it restores access.</li>
      </ul>

      <h3>Limitations</h3>
      <ul>
        <li>Users only. Groups are not supported.</li>
        <li>An email that already belongs to another organisation in WorldPosta is rejected and never taken over.</li>
        <li>Your organisation's owner/admin account is never deactivated or removed by SCIM.</li>
        <li>If someone gets your token, they can manage your users. Store it securely, and revoke it here immediately if it leaks.</li>
      </ul>
    </app-setup-guide>
  `,
})
export class ScimReceiveGuideComponent {
  readonly baseUrl = SCIM_BASE_URL;
}
