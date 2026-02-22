# HederaFit Backend — Mail Setup & Testing

This guide explains how to generate a Google App Password (recommended for quick testing with Gmail), set it in `backend/.env`, and run a one-off mail test.

1) Generate a Google App Password
- Sign in to the Google account you want to use and enable 2-Step Verification:
  - https://myaccount.google.com/security → "2-Step Verification" → follow the steps.
- Open App Passwords:
  - https://myaccount.google.com/apppasswords
- Create a new app password:
  - Select `Mail` as the app.
  - Select `Other (Custom name)` as the device and enter `HederaFit Backend`.
  - Click `Generate` and copy the 16-character password (remove spaces when pasting into `.env`).

2) Update `backend/.env`
- Open `backend/.env` and set:
  - `MAIL_USER=your.email@gmail.com`
  - `MAIL_PASS=the16charapppasswordwithoutspaces`

3) Test the mail configuration with the provided script
- In PowerShell, from the `backend` folder:
```powershell
cd "C:\Users\HP\OneDrive - EDGE Business School\Bureau\hederafit\backend"
node test-mail.js
```
- The script will send a test mail to `MAIL_USER` and print a result or error.

4) Quick test of the running backend
- Start the backend (dotenv will read `.env`):
```powershell
node index.js
```
- Trigger the `/send-code` endpoint (replace with recipient):
```powershell
Invoke-RestMethod -Uri "http://localhost:9000/send-code" -Method Post -ContentType "application/json" -Body (ConvertTo-Json @{ email = "recipient@example.com" })
```

5) Alternatives
- Gmail OAuth2: more secure for production; requires creating credentials in Google Cloud Console and using `XOAUTH2` with `nodemailer`.
- Transactional email providers: SendGrid, Mailgun, Postmark, Amazon SES — recommended for production reliability.

If you want, I can:
- Implement SendGrid support and add an example `.env` and code path.
- Add OAuth2 support for Gmail in the backend.
