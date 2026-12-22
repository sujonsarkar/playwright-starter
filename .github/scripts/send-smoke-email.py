import os
import smtplib
import ssl
from email.message import EmailMessage
from pathlib import Path


required = {
    "GMAIL_USERNAME": os.environ.get("GMAIL_USERNAME"),
    "GMAIL_APP_PASSWORD": os.environ.get("GMAIL_APP_PASSWORD"),
    "SMOKE_EMAIL_TO": os.environ.get("SMOKE_EMAIL_TO"),
}
missing = [name for name, value in required.items() if not value]

if missing:
    message = (
        "Smoke test email not sent. Configure GitHub Actions "
        f"settings for: {', '.join(missing)}."
    )
    print(f"::warning::{message}")
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_path:
        with open(summary_path, "a", encoding="utf-8") as summary:
            summary.write(f"\n> {message}\n")
    raise SystemExit(0)

template_path = Path("smoke-email-template.md")
if not template_path.exists():
    print("::warning::Smoke test email not sent because the email template was not generated.")
    raise SystemExit(0)

lines = template_path.read_text(encoding="utf-8").splitlines()
subject = lines[0].removeprefix("Subject:").strip()
body = "\n".join(lines[2:]).strip()

email = EmailMessage()
email["From"] = required["GMAIL_USERNAME"]
email["To"] = required["SMOKE_EMAIL_TO"]
email["Subject"] = subject
email.set_content(body)

context = ssl.create_default_context()
with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=context, timeout=30) as server:
    server.login(required["GMAIL_USERNAME"], required["GMAIL_APP_PASSWORD"].replace(" ", ""))
    server.send_message(email)

print(f"Smoke test email sent to {required['SMOKE_EMAIL_TO']}.")
