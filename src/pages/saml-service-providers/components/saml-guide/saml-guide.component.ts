import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SetupGuideComponent } from '../../../../components/setup-guide/setup-guide.component';
import { CopyValueComponent } from '../../../../components/copy-value/copy-value.component';
import { SAML_IDP_DETAILS } from '../../mock-data';

@Component({
  selector: 'app-saml-guide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SetupGuideComponent, CopyValueComponent],
  template: `
    <app-setup-guide title="SAML setup guide">
      <h3>What SAML does</h3>
      <p>
        SAML lets your own applications (for example Salesforce, Zendesk or your company portal) offer
        <strong>"Sign in with WorldPosta"</strong>. WorldPosta checks who the user is (password, MFA, passkey) and sends the
        application a signed confirmation. The application never sees the password. SAML does not create users, neither in
        WorldPosta nor in your application.
      </p>

      <h3>WorldPosta details to enter in your application</h3>
      <table class="guide-table">
        <tbody>
          @for (d of details; track d.label) {
            <tr>
              <th scope="row">{{ d.label }}</th>
              <td>
                <app-copy-value [value]="d.value" [label]="d.label" />
                @if (d.note) { <span class="guide-note">{{ d.note }}</span> }
              </td>
            </tr>
          }
          <tr><th scope="row">Signing certificate</th><td>Included in the metadata (download it from the Metadata URL if your app asks for the certificate).</td></tr>
          <tr>
            <th scope="row">NameID (user identifier)</th>
            <td>
              The user's WorldPosta email address (format <code>emailAddress</code>)
              <span class="guide-note">Some applications match it case-sensitively, for example Salesforce's Federation ID, which must be exactly the WorldPosta email, with the same capital letters.</span>
            </td>
          </tr>
          <tr><th scope="row">Attributes sent</th><td><code>email</code>, <code>name</code>, <code>tenant_id</code> (your organisation's ID)</td></tr>
        </tbody>
      </table>

      <h3>Steps</h3>
      <ol>
        <li>In your application's SAML / SSO settings, import the <strong>Metadata URL</strong> above, or enter the Entity ID, SSO URL and certificate by hand.</li>
        <li>From your application, copy its <strong>Entity ID</strong> (also called SP Entity ID or Audience) and its <strong>ACS URL</strong> (also called Reply URL or Assertion Consumer Service URL).</li>
        <li>Here, click <strong>Add SP</strong> and enter a name, the Entity ID and the ACS URL. Audience URI, NameID format and certificate are optional: leave them empty unless your application asks for something specific.</li>
        <li>Test it: open your application and choose "Sign in with SSO". You are sent to WorldPosta, sign in, and come back signed in.</li>
      </ol>

      <h3>Limitations</h3>
      <ul>
        <li>Only users of your organisation can sign in to the applications you register here.</li>
        <li>Users must already exist in WorldPosta (add them in User Management, or automatically with SCIM). If your application doesn't create accounts on first sign-in, they must exist there too.</li>
        <li>Sign-in must start from your application (SP-initiated). Starting from WorldPosta (IdP-initiated), single logout and encrypted assertions are not supported.</li>
        <li>WorldPosta sends the confirmation only to the ACS URL registered here, never to another address. Each Entity ID can be registered once.</li>
        <li>Each confirmation is valid for 5 minutes, so your application's server clock must be accurate.</li>
        <li>If WorldPosta renews its signing certificate, re-import the metadata in your application.</li>
      </ul>
    </app-setup-guide>
  `,
})
export class SamlGuideComponent {
  readonly details = SAML_IDP_DETAILS;
}
