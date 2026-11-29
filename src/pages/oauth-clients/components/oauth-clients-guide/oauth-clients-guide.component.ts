import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SetupGuideComponent } from '../../../../components/setup-guide/setup-guide.component';
import { CopyValueComponent } from '../../../../components/copy-value/copy-value.component';
import { OIDC_ENDPOINTS } from '../../mock-data';

@Component({
  selector: 'app-oauth-clients-guide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SetupGuideComponent, CopyValueComponent],
  template: `
    <app-setup-guide title="OAuth / OpenID Connect setup guide">
      <h3>What OAuth / OpenID Connect does</h3>
      <p>
        Lets your own web applications offer <strong>"Sign in with WorldPosta"</strong> using the OpenID Connect standard.
        WorldPosta signs the user in (password, MFA, passkey) and gives your application an ID token (who the user is) and an
        access token. Your application never sees the password.
      </p>

      <h3>WorldPosta details for your application</h3>
      <table class="guide-table">
        <tbody>
          @for (e of endpoints; track e.label) {
            <tr>
              <th scope="row">{{ e.label }}</th>
              <td>
                <app-copy-value [value]="e.value" [label]="e.label" />
                @if (e.note) { <span class="guide-note">{{ e.note }}</span> }
              </td>
            </tr>
          }
          <tr>
            <th scope="row">Supported</th>
            <td>
              Authorization Code flow (<code>response_type=code</code>) with PKCE S256 (recommended) · refresh tokens · scopes
              <code>openid</code>, <code>profile</code>, <code>email</code> · client authentication <code>client_secret_basic</code> or
              <code>client_secret_post</code> · ID tokens signed with RS256 (verify them with the JWKS) · access tokens valid for 1 hour
            </td>
          </tr>
        </tbody>
      </table>

      <h3>Steps</h3>
      <ol>
        <li>Click <strong>Create Client</strong>. Enter a name, your application's <strong>Redirect URI(s)</strong> (the address WorldPosta sends users back to after sign-in, comma-separated) and the scopes <code>openid, profile, email</code>.</li>
        <li>Copy the <strong>Client ID</strong> and <strong>Client Secret</strong>. The secret is shown <strong>once</strong>. If it is lost, use <strong>Rotate Secret</strong>: the old secret stops working immediately.</li>
        <li>In your application's OpenID Connect settings, enter the Issuer (or Discovery URL), Client ID, Client Secret, the same Redirect URI, response type <code>code</code> and scopes <code>openid profile email</code>.</li>
        <li>Test it: click your application's sign-in button. You are sent to WorldPosta, sign in, approve access the first time, and come back signed in.</li>
      </ol>

      <h3>Options</h3>
      <ul>
        <li><strong>First Party</strong>: skips the "allow access" screen. Use it only for your own trusted applications.</li>
        <li><strong>Cross-Tenant</strong>: lets users from other WorldPosta organisations sign in to this application. Leave it off unless you really need it.</li>
      </ul>

      <h3>Limitations</h3>
      <ul>
        <li>The Redirect URI must match exactly what is registered (scheme, host, port and path).</li>
        <li>A client secret is always required, so the token exchange must happen on your server. Never put the secret in a browser or mobile app.</li>
        <li>Only the Authorization Code flow. Implicit/hybrid flows and machine-to-machine (client_credentials) are not supported. Use API keys for server-to-server access.</li>
        <li>Only users of your organisation can sign in (unless Cross-Tenant is on), and they must already exist in WorldPosta.</li>
        <li>Each refresh returns a new refresh token, and the previous one stops working. Always store the latest one.</li>
        <li>There is no single sign-out endpoint: signing out of your application doesn't sign the user out of WorldPosta.</li>
      </ul>
    </app-setup-guide>
  `,
})
export class OAuthClientsGuideComponent {
  readonly endpoints = OIDC_ENDPOINTS;
}
