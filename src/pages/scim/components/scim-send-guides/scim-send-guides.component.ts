import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SetupGuideComponent } from '../../../../components/setup-guide/setup-guide.component';
import { CopyValueComponent } from '../../../../components/copy-value/copy-value.component';
import { WORLDPOSTA_SAML } from '../../mock-data';

@Component({
  selector: 'app-scim-send-guides',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SetupGuideComponent, CopyValueComponent],
  host: { class: 'block space-y-3' },
  template: `
    <app-setup-guide title="How App Provisioning works" icon="fas fa-circle-info">
      <p class="mt-3">
        WorldPosta <strong>creates your users' accounts in other apps</strong> (for example Datadog, GitLab or Vultr), keeps their name
        and email up to date, and deactivates the account when a user is disabled or removed here. It uses the SCIM 2.0 standard, the
        same one Okta, Microsoft Entra and Google use.
      </p>
      <ol>
        <li>In the other app's admin settings, turn on SCIM provisioning and copy its <strong>SCIM URL</strong> and <strong>token</strong>.</li>
        <li>Click <strong>Add App</strong>, paste them, choose who should be pushed, and save.</li>
        <li>Click <strong>Test</strong>. When it says <strong>Connected</strong>, turn the connection <strong>On</strong>.</li>
        <li>Open <strong>Users</strong> to see each user's status. Changes reach the app within seconds.</li>
      </ol>
      <ul>
        <li>Users sign in to the app with WorldPosta SSO (set it up under <strong>SAML Service Providers</strong> or <strong>OAuth Clients</strong>). Passwords are never sent to the app.</li>
        <li>The app must support SCIM 2.0. Many apps only allow it on paid plans.</li>
        <li>If an account with the same email already exists in the app, it is linked, not duplicated.</li>
        <li>Groups and teams are not pushed.</li>
        <li>Deleting a connection stops the syncing; accounts already in the app stay as they are.</li>
      </ul>
      <p><strong>Apps with "Sign in with Google"</strong>: choose <strong>Google</strong> as the type of app. The Google setup guide below walks you through every step.</p>
    </app-setup-guide>

    <app-setup-guide title='Google setup guide (for apps with "Sign in with Google")'>
      <h3>What this does</h3>
      <p>
        For apps that offer "Sign in with Google" (for example Slack, Zoom, Notion or Canva). WorldPosta <strong>creates a Google account
        for each of your users</strong> and keeps it in sync. When a user clicks "Sign in with Google" and types their email, Google sends
        them <strong>to WorldPosta to sign in</strong> (password, MFA, passkey) and then back to the app. Your users never get or need a
        Google password, and you manage everyone from WorldPosta.
      </p>

      <h3>What you need</h3>
      <ul>
        <li>A <strong>Google account for your company</strong>: Google Cloud Identity Free (no cost, no Gmail or Drive), or Google Workspace if you already have it.</li>
        <li><strong>Your email domain</strong> (the one your WorldPosta users have) verified in that Google account. This needs access to your domain's DNS.</li>
        <li>Super admin access to the Google Admin console (admin.google.com). About 30 minutes.</li>
      </ul>

      <h3>Step 1: Create the Google account (skip if you already have Cloud Identity or Workspace)</h3>
      <ol>
        <li>Sign up for <strong>Google Cloud Identity Free</strong> with your company domain and create your first admin, for example <code>admin&#64;yourcompany.com</code>.</li>
        <li>Verify your domain: Google gives you a <strong>TXT record</strong> to add at your DNS provider. Wait until <strong>Account → Domains</strong> in the Admin console shows it as Verified.</li>
        <li><strong>Do not change your domain's MX records</strong>, even if Google suggests "activate Gmail". That would move your company's email to Google. Only the TXT record is needed.</li>
        <li>The free edition starts with room for 50 users. If you have more, request a higher limit in the Admin console (free, decided by Google).</li>
      </ol>

      <h3>Step 2: Create a service account key (console.cloud.google.com)</h3>
      <p>WorldPosta uses a Google service account to create and update your users. Sign in as your Google admin.</p>
      <ol>
        <li>Create a project (for example <code>worldposta-provisioning</code>) and make sure it is selected at the top.</li>
        <li><strong>APIs &amp; Services → Library</strong> → search <strong>Admin SDK API</strong> → <strong>Enable</strong>.</li>
        <li><strong>IAM &amp; Admin → Service Accounts → Create service account</strong>. Name it <code>worldposta-provisioning</code>, skip the optional permission steps, click Done, and copy its email (<code>…&#64;….iam.gserviceaccount.com</code>).</li>
        <li>Open the service account → <strong>Keys → Add key → Create new key → JSON</strong>. A file downloads. Keep it safe: anyone with this file can manage your Google users.</li>
      </ol>
      <p>If Google says <strong>"Service account key creation is disabled"</strong> (the default on new Google accounts):</p>
      <ul>
        <li>Switch the picker at the top to your <strong>organisation</strong> → <strong>IAM &amp; Admin → IAM → Grant access</strong> → your admin email → role <strong>Organization Policy Administrator</strong> → Save.</li>
        <li>Switch back to your project → <strong>IAM &amp; Admin → Organization Policies</strong> → search <code>disableServiceAccountKeyCreation</code> → open <code>iam.managed.disableServiceAccountKeyCreation</code> → <strong>Manage policy → Override parent's policy, Enforcement Off → Set policy</strong>. Do the same for <code>iam.disableServiceAccountKeyCreation</code> if it is listed as enforced. This only affects this project.</li>
        <li>Wait a few minutes (up to about 15), then create the key again.</li>
      </ul>

      <h3>Step 3: Allow the service account to manage users (admin.google.com)</h3>
      <ol>
        <li><strong>Account → Admin roles → User Management Admin → Admins → Assign service accounts</strong>.</li>
        <li>Paste the service account's email → <strong>Add → Assign role</strong>.</li>
      </ol>

      <h3>Step 4: Connect Google here</h3>
      <ol>
        <li>Click <strong>Add App</strong> above. Type of app: <strong>Google</strong>, Name: <strong>Google</strong>.</li>
        <li>Open the JSON key file in a text editor, copy all of it and paste it into <strong>Google service account key</strong>.</li>
        <li>Who is pushed: start with <strong>Only users I select</strong> and a few users, then switch to All users when you're happy. When a user is removed: <strong>Suspend</strong> (recommended).</li>
        <li><strong>Test connection</strong> → it should say Connected. <strong>Save</strong>, then <strong>Select users</strong> (if you chose that) and <strong>Turn on</strong>.</li>
        <li>Within seconds the users appear in admin.google.com → <strong>Directory → Users</strong> (reload the page). Then delete the key file from your computer: WorldPosta keeps it encrypted.</li>
      </ol>

      <h3>Step 5: Send Google sign-in to WorldPosta (admin.google.com)</h3>
      <table class="guide-table">
        <tbody>
          <tr><th scope="row">IdP entity ID</th><td><app-copy-value [value]="saml.entityId" label="IdP entity ID" /></td></tr>
          <tr><th scope="row">Sign-in page URL</th><td><app-copy-value [value]="saml.ssoUrl" label="Sign-in page URL" /></td></tr>
          <tr><th scope="row">Sign-out page URL</th><td><app-copy-value [value]="saml.signOutUrl" label="Sign-out page URL" /></td></tr>
          <tr>
            <th scope="row">Verification certificate</th>
            <td>
              <button type="button" (click)="downloadCertificate()"
                      class="inline-flex items-center gap-2 rounded-md border border-[#679a41] px-3 py-1.5 text-sm font-medium text-[#679a41] dark:border-[#8cc866] dark:text-[#8cc866] hover:bg-[#679a41]/10 transition-colors">
                <i class="fas fa-download" aria-hidden="true"></i> Download certificate (.pem)
              </button>
              <span class="guide-note">Upload this file in Google. It is WorldPosta's public certificate, safe to share.</span>
            </td>
          </tr>
          <tr><th scope="row">Login hints</th><td>Don't use login hints</td></tr>
        </tbody>
      </table>
      <ol>
        <li><strong>Security → Authentication → SSO with third-party IdP → Add SAML profile</strong>. Name: <code>WorldPosta</code>. Enter the values above, upload the certificate, and Save.</li>
        <li>Google now shows <strong>SP details</strong>: an Entity ID and an ACS URL. Copy both.</li>
        <li>In WorldPosta, open <strong>SAML Service Providers → Add SP</strong>: Name <code>Google</code>, plus Google's Entity ID and ACS URL. Leave the other fields empty and Save.</li>
        <li>Back in Google: <strong>SSO with third-party IdPs → Manage SSO profile assignments</strong> → choose your organisation (or an organisational unit or group to start with) → SSO profile <strong>WorldPosta</strong> → Save. It can take a few minutes to apply.</li>
      </ol>

      <h3>Step 6: Test</h3>
      <ul>
        <li>Open a private browser window → accounts.google.com → type the email of a user WorldPosta pushed. You are sent to WorldPosta: sign in, and you come back signed in to Google.</li>
        <li>In any app with "Sign in with Google", choose Google with the same account. It works the same way.</li>
      </ul>

      <h3>Good to know</h3>
      <ul>
        <li><strong>Google super admins always sign in to Google with their Google password</strong>, never through WorldPosta (Google's rule). Keep one, so you can always get in if something is misconfigured.</li>
        <li>WorldPosta never changes, suspends or deletes Google admin accounts.</li>
        <li>Disable a user in WorldPosta → suspended in Google within seconds, which also ends their access to apps through Google. Enable them again → restored.</li>
        <li>Only users whose email domain is verified in your Google account can be created. Others show an error on the Users list.</li>
        <li>Google needs a first and last name. WorldPosta splits the display name ("Jane van Doe" → Jane / van Doe).</li>
        <li>Google can suspend an account itself if it suspects abuse (rare, mostly on brand-new Google accounts). WorldPosta can't lift that; restore it in admin.google.com.</li>
        <li>Passwords are never sent to Google. Groups are not pushed.</li>
        <li>If WorldPosta can't be reached, users can't sign in through Google (super admins still can).</li>
        <li>Changes can take a minute to appear in the Google Admin console.</li>
      </ul>
    </app-setup-guide>
  `,
})
export class ScimSendGuidesComponent {
  readonly saml = WORLDPOSTA_SAML;

  /** UX prototype: downloads a placeholder file. In production the real public certificate comes from the server. */
  downloadCertificate(): void {
    const placeholder = '# Placeholder for the WorldPosta IdP signing certificate (UX prototype).\n';
    const url = URL.createObjectURL(new Blob([placeholder], { type: 'application/x-pem-file' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: 'worldposta-idp-certificate.pem' });
    link.click();
    URL.revokeObjectURL(url);
  }
}
