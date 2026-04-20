# OAuth Credential Acquisition Guide

Follow these steps to acquire the `CLIENT_ID` and `CLIENT_SECRET` for each service integration.

## 🦊 GitLab Setup

1. Sign in to your [GitLab.com](https://gitlab.com) account.
2. Navigate to **User Settings** > **Applications** ([direct link](https://gitlab.com/-/profile/applications)).
3. Click **Add new application**.
4. Fill in the details:
   - **Name**: `Flow`
   - **Redirect URI**: `http://localhost:3001/api/auth/gitlab/callback`
   - **Confidential**: Yes (checked)
   - **Scopes**: Select `api` and `read_user`.
5. Click **Save application**.
6. Store the **Application ID** as `GITLAB_CLIENT_ID` and the **Secret** as `GITLAB_CLIENT_SECRET`.

---

## 👾 Discord Setup

1. Log in to the [Discord Developer Portal](https://discord.com/developers/applications).
2. Click **New Application** and give it a name (e.g., `Flow`).
3. On the left sidebar, click **OAuth2** > **General**.
4. Under **Redirects**, click **Add Redirect** and enter:
   - `http://localhost:3001/api/auth/discord/callback`
5. Click **Save Changes**.
6. Copy the **Client ID** for `DISCORD_CLIENT_ID`.
7. Click **Reset Secret** (or **View**) to get your `DISCORD_CLIENT_SECRET`.

---

## 📐 Linear Setup

### Option A: OAuth (Requires Admin)

1. Open your [Linear](https://linear.app) workspace.
2. Click your workspace name > **Settings** > **API**.
3. Under **OAuth Applications**, click **Create New**.
4. Fill in the details:
   - **Name**: `Flow`
   - **Callback URL**: `http://localhost:3001/api/auth/linear/callback`
5. Click **Create**.
6. Your **Client ID** and **Client Secret** will be displayed immediately.

### Option B: Personal API Key (Workaround - No Admin Required)

1. Open [Linear Settings](https://linear.app/settings/api).
2. Go to **Account** > **API**.
3. Under **Personal API keys**, click **New API key**.
4. Name it `Flow` and click **Create**.
5. Copy the key immediately. You will use this key to link your account manually via the Flow UI (or `POST /auth/link/manual`).

---

> [!TIP]
> Since Linear requires Workspace Admin permissions to create OAuth applications, **Option B** is recommended for most users. GitLab and Discord OAuth apps can be created by any user in their personal settings.
