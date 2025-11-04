# How to Disable Email Confirmation in Supabase (For Development)

The "try after 52 seconds" message means Supabase is requiring email confirmation and rate-limiting signup attempts. For development, you can disable email confirmation.

## Steps to Disable Email Confirmation:

1. **Go to Supabase Dashboard**
   - Visit https://supabase.com/dashboard
   - Select your project: `yahakhepvnaobbzwrkyo`

2. **Navigate to Authentication Settings**
   - In the left sidebar, click on **"Authentication"**
   - Click on **"Providers"** or go to **Settings** → **Auth**

3. **Disable Email Confirmation**
   - Look for **"Email"** settings or **"Auth"** settings
   - Find the option: **"Enable email confirmations"** or **"Confirm email"**
   - **Turn it OFF** (toggle should be disabled/gray)

4. **Alternative: Find in Project Settings**
   - Go to **Settings** (gear icon in sidebar)
   - Click **"Auth"** in the settings menu
   - Scroll to **"Email Auth"** section
   - Uncheck **"Enable email confirmations"**
   - Click **"Save"**

5. **Save the Changes**
   - Make sure to click "Save" if there's a save button

## After Disabling:

- Users can sign up and be immediately authenticated (no email confirmation needed)
- The "52 seconds" rate limit error should stop appearing
- Registration will work immediately after signup

## Important Notes:

⚠️ **For Production:** You should re-enable email confirmation for security in production environments. This setting is only recommended for development/testing.

## If You Still See Rate Limiting:

- Wait a few minutes before trying again
- The rate limit resets after some time
- Once email confirmation is disabled, you shouldn't hit this issue anymore

