<div align="center">
  <img src="docs/screenshots/logo.png" alt="AfterMe Logo" width="120" height="120" style="border-radius: 20px;" />
  <h1>AfterMe: Cryptographic Digital Estate Planner</h1>
  <p>A True Zero-Knowledge Digital Vault & Automated Dead-Man's Switch</p>
  
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.io/)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
</div>

<br />

> **Why this matters:** Traditional password managers and cloud drives own your decryption keys. If their databases are breached, your data is compromised. **AfterMe** is built differently. We use a **True Zero-Knowledge Architecture** where data is mathematically encrypted in your browser *before* it ever touches the network. Not even the developers of this app can read your files.

AfterMe allows users to securely store passwords, legal documents, financial assets, and sealed messages for their loved ones. If the user passes away, or on a specific predetermined date, the vault unlocks and automatically delivers instructions and messages to their trusted contacts.

---

## 🔒 True Zero-Knowledge Architecture

Unlike traditional web applications, AfterMe is built on a Zero-Knowledge security model. 

We use the Web Crypto API (`AES-GCM` 256-bit) to encrypt all sensitive data locally in the browser.
- **No Stored Master Passwords:** Master passwords are never sent to the server. We use `PBKDF2` (210,000 iterations) and a truly random cryptographic salt to deterministically derive your encryption key in-memory.
- **Auto-Lockout:** If your device is inactive for 5 minutes, the decryption key is wiped from memory immediately, locking the vault.
- **Secure Deliveries:** Even when the Dead-Man's switch triggers, the backend cannot read your sealed messages. Recipients are sent a secure link and must enter the decryption key offline to read the message.
- **Two-Factor Authentication (MFA):** Access is protected by strict TOTP Authenticator App verification.

---

## 🚀 Key Features

- **Encrypted Vault:** Store accounts, passwords, insurance policies, and legal documents.
- **Sealed Messages:** Write letters to loved ones that are mathematically locked until a specific date or upon your passing.
- **Automated Dead-Man's Switch:** A background Deno Edge Function monitors the account. If you miss your annual check-ins by 14 days, your sealed messages are automatically dispatched to your Executor and Trusted People.
- **Instant UI:** Powered by TanStack React Query for completely seamless, flicker-free navigation and caching.

---

## 📸 Screenshots

*(Here are some core screens from the application)*

| Landing Page | Sign In |
| :---: | :---: |
| <img src="docs/screenshots/landing-page.png" alt="Landing Page" width="500"/> | <img src="docs/screenshots/signin.png" alt="Sign In" width="500"/> |

| Setup Master Password | Vault Creation |
| :---: | :---: |
| <img src="docs/screenshots/signup-step1.png" alt="Sign Up Step 1" width="500"/> | <img src="docs/screenshots/signup-step2.png" alt="Sign Up Step 2" width="500"/> |

---

## 💻 Local Development Setup

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/afterme-vault.git
cd afterme-vault
npm install
```

### 2. Environment Variables
Copy the `.env.example` file to `.env` and add your Supabase credentials:
```bash
cp .env.example .env
```

### 3. Database Migration
Run the following SQL script in your Supabase SQL Editor to configure the automated Check-In table and RLS policies:
```sql
CREATE TABLE "CheckinData" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "userId" UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  "lastCheckin" TIMESTAMP WITH TIME ZONE,
  "nextCheckin" TIMESTAMP WITH TIME ZONE,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE("userId")
);

ALTER TABLE "CheckinData" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own CheckinData" 
  ON "CheckinData" 
  FOR ALL 
  USING (auth.uid() = "userId");

-- Performance index for the Edge Function
CREATE INDEX idx_checkindata_nextcheckin ON "CheckinData"("nextCheckin");
```

### 4. Run the App
```bash
npm run dev
```

---

## ☁️ Edge Function Deployment

The Dead-Man's Switch requires a Supabase Edge Function to run daily.
1. Install the Supabase CLI.
2. Link your project: `supabase link --project-ref your_project_id`
3. Deploy the function: `supabase functions deploy process-triggers`
4. Set your Resend API Key: `supabase secrets set RESEND_API_KEY="re_12345"`
5. Schedule the cron job in your SQL editor:
```sql
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

SELECT cron.schedule(
  'process-afterme-triggers',
  '0 0 * * *', 
  $$
  SELECT net.http_post(
      url:='https://your_project.supabase.co/functions/v1/process-triggers',
      headers:='{"Content-Type": "application/json", "Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
  ) as request_id;
  $$
);
```

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check [issues page](https://github.com/yourusername/afterme-vault/issues).

## 📝 License
This project is [MIT](https://opensource.org/licenses/MIT) licensed.

<div align="center">
  <p>Built with privacy, security, and peace of mind at its core.</p>
</div>
