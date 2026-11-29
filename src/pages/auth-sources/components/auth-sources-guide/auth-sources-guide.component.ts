import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SetupGuideComponent } from '../../../../components/setup-guide/setup-guide.component';

@Component({
  selector: 'app-auth-sources-guide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SetupGuideComponent],
  template: `
    <app-setup-guide title="Active Directory / LDAP setup guide">
      <h3>What an Auth Source does</h3>
      <p>
        Connects your company's Active Directory (or LDAP directory) so your users sign in to WorldPosta with their
        <strong>normal company password</strong>. At every sign-in WorldPosta checks the password directly against your
        directory. It doesn't keep a separate password for these users.
      </p>

      <h3>Before you start</h3>
      <ul>
        <li><strong>Network access:</strong> WorldPosta's servers must be able to reach your domain controller on port <strong>636 (LDAPS)</strong>. This usually means a firewall rule that allows WorldPosta's addresses, or a site-to-site VPN. Contact WorldPosta support for the addresses to allow.</li>
        <li><strong>Use LDAPS</strong> (<code>ldaps://…:636</code>). Plain LDAP on port 389 sends passwords unencrypted, and password changes only work over LDAPS.</li>
        <li><strong>A trusted certificate</strong> on the domain controller. Skip TLS Verify is for testing only, because it turns off protection against an impostor server.</li>
        <li><strong>A service account</strong> in your directory that WorldPosta uses to look users up. It only needs to read users. If users should be able to change their password from WorldPosta, it also needs the <strong>Reset password</strong> permission on those users.</li>
      </ul>

      <h3>Fields</h3>
      <table class="guide-table">
        <tbody>
          <tr><th scope="row">LDAP URL</th><td><code>ldaps://dc01.yourcompany.com:636</code>. Use the address of a domain controller, not of a mail or file server.</td></tr>
          <tr><th scope="row">Base DN</th><td>Where your users live; everything below it is searched. Usually your domain root, for example <code>DC=yourcompany,DC=com</code>. It must be in <code>DC=…</code> form, not an e-mail domain.</td></tr>
          <tr><th scope="row">Service DN / Password</th><td>The service account, for example <code>svc-worldposta&#64;yourcompany.com</code> or <code>CN=svc-worldposta,OU=Service Accounts,DC=yourcompany,DC=com</code>.</td></tr>
          <tr>
            <th scope="row">Bind Username Format</th>
            <td>
              <strong>UPN</strong>: users sign in with an email that equals their AD userPrincipalName (most common).<br />
              <strong>sAMAccountName</strong>: the part before &#64; is their Windows logon name.<br />
              <strong>DN</strong>: for non-AD LDAP servers (<code>uid=&lt;email&gt;,&lt;Base DN&gt;</code>).
            </td>
          </tr>
          <tr><th scope="row">Priority</th><td>With several sources, lower numbers are tried first.</td></tr>
          <tr><th scope="row">Enabled</th><td>Turn a source off without deleting it.</td></tr>
        </tbody>
      </table>

      <h3>Steps</h3>
      <ol>
        <li>Click <strong>Add Source</strong>, fill in the fields and save.</li>
        <li>Click <strong>Test Connection</strong> on the new source. It checks the network path and the service account.</li>
        <li>In <strong>User Management</strong>, open each user and set <strong>Authentication</strong> to <strong>External (Customer AD/LDAP)</strong>, then choose this source.</li>
        <li>The user signs in with their company email and company password.</li>
      </ol>

      <h3>Limitations</h3>
      <ul>
        <li>Users must already exist in WorldPosta (add them in User Management, or automatically with SCIM). Auto Create Users is not active yet.</li>
        <li>If your domain controller can't be reached, directory users can't sign in until it's back.</li>
        <li>Wrong passwords count toward your directory's own account-lockout policy.</li>
        <li>Active Directory and standard LDAP only.</li>
      </ul>
    </app-setup-guide>
  `,
})
export class AuthSourcesGuideComponent {}
