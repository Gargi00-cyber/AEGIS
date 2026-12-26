# AEGIS M5 · Connect an optional analyst account

Local mode and all practice examples work without Supabase. The hosted service is optional. The standalone HTML and GitHub Pages builds always stay local. Use the Next.js project for accounts and the NVD route.

## 1. Prepare a development project

1. Sign in at [Supabase](https://supabase.com/dashboard) and create a dedicated development project. Keep the database password in your password manager.
2. In SQL Editor, open a new query. Copy the entire [migration](supabase/001_reviews.sql) and run it once. It creates a new table, index, permissions and three ownership policies in one transaction. If the table already exists, stop and compare the schema before applying changes.
3. Under Authentication, enable email sign-in and allow new sign-ups for the test. In Email Templates, use the following body in **Magic Link** and **Confirm signup**. Use a dedicated project because these templates apply to all its users.

```html
<p>Your AEGIS sign-in code is <strong>{{ .Token }}</strong>.</p>
<p>Enter this code only in the AEGIS window where you requested it.</p>
```

4. Use an approved test address that can receive project mail. Review [Supabase email delivery restrictions](https://supabase.com/docs/guides/auth/auth-smtp) before testing with a second address. If needed, configure your own SMTP provider. The application never needs SMTP credentials.
5. From the project's Connect panel or API settings copy its HTTPS URL and the **publishable** key beginning with `sb_publishable_`. Never put a secret or service-role key into the browser.

## 2. Configure the project in Windows PowerShell

Open the folder containing package.json. Stop any running development server. If you already have .env.local, edit it without overwriting other settings.

```powershell
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
code .env.local
```

Set both variables to your project values. The following lines are placeholders.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

Save and restart. Run npm.cmd ci first if dependencies are missing.

```powershell
npm.cmd run dev -- --hostname 127.0.0.1
```

Open [Settings](http://127.0.0.1:3000/#settings). Enter your email, choose **Send code**, then enter the emailed code and select **Verify code**. The first successful verification registers the address when registration is enabled. Use the same flow to sign in later. Passwordless sign-in has no password reset step. Sessions are in memory. Use Sign out when finished. Reloading drops the local session.

## 3. Test before claiming hosted support

Use two accounts that you control. These checks require your configured service. The supplied local SQL tests do not send email.

| Action | Expected behaviour |
|---|---|
| Before sign-in, review a local file | It stays in guest history. |
| Sign in as A, run one IPv4 review | A sees a new event. No previous guest history is imported. |
| Open the table in the project dashboard | The row has an ID, owner, tool, review flag and server timestamp. No IP address is stored. |
| Use Practice, then check a personal password candidate | Neither adds a cloud event. Practice stays on the device. |
| Sign out and sign in as B | B cannot see A's private event. Guest storage is shared by users of that browser profile. |
| Add and delete B's events | B's history clears. A's event remains when A signs in again. |
| Check A on another device and choose Refresh account history | A sees events within the last 30 days. |
| Disconnect while saving | The app warns that the event could not be saved. It does not copy failed writes to guest storage. |

Account history shows up to 30 calendar days. Older rows remain until explicitly deleted. **Delete account history** removes all events for the current account. **Clear history** under the separate browser section affects local guest and practice entries only.

## 4. Troubleshooting and boundaries

- If Settings shows only local mode, verify you used Next.js, restarted after editing the environment file and supplied a publishable key.
- If your email contains a link, review both email templates. Check provider limits before repeating requests.
- If sign-in succeeds but activity fails, check the migration and table grants. Leave row-level security enabled.
- Before public deployment, test provider limits, account deletion, retention and service availability. This build has no administrator role, daily guest limit or tamper-proof audit log. Review flags are client assertions.

[Email authentication](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [API keys](https://supabase.com/docs/guides/api/api-keys)
