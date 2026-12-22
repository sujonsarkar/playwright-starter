import os
import smtplib
import ssl
from html import escape
from email.message import EmailMessage
from pathlib import Path


required = {
    "GMAIL_USERNAME": os.environ.get("GMAIL_USERNAME"),
    "GMAIL_APP_PASSWORD": os.environ.get("GMAIL_APP_PASSWORD"),
    "SMOKE_EMAIL_TO": os.environ.get("SMOKE_EMAIL_TO"),
}


def markdown_to_html(body):
    lines = body.splitlines()
    html_lines = []
    index = 0

    while index < len(lines):
        line = lines[index].strip()
        if not line:
            index += 1
            continue

        if line.startswith("|"):
            rows = []
            while index < len(lines) and lines[index].strip().startswith("|"):
                cells = [cell.strip() for cell in lines[index].strip().strip("|").split("|")]
                if not all(set(cell) <= {"-", ":"} for cell in cells):
                    rows.append(cells)
                index += 1

            if rows:
                header = "".join(f"<th>{escape(cell)}</th>" for cell in rows[0])
                data_rows = "".join(
                    "<tr>" + "".join(f"<td>{escape(cell)}</td>" for cell in row) + "</tr>"
                    for row in rows[1:]
                )
                html_lines.append(
                    '<table style="border-collapse:collapse;margin:16px 0;min-width:280px">'
                    f"<thead><tr>{header}</tr></thead><tbody>{data_rows}</tbody></table>"
                )
            continue

        if line.startswith("- "):
            items = []
            while index < len(lines) and lines[index].strip().startswith("- "):
                items.append(f"<li>{escape(lines[index].strip()[2:])}</li>")
                index += 1
            html_lines.append("<ul>" + "".join(items) + "</ul>")
            continue

        if line.startswith("Subject:") or line.startswith("To:"):
            index += 1
            continue

        html_lines.append(f"<p>{escape(line)}</p>")
        index += 1

    return (
        '<html><body style="font-family:Arial,sans-serif;color:#222;line-height:1.5">'
        + "".join(html_lines)
        + '<style>th,td{border:1px solid #d0d7de;padding:8px 12px;text-align:left} '
        "th{background:#f6f8fa} td:last-child,th:last-child{text-align:right}</style>"
        + "</body></html>"
    )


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
email.add_alternative(markdown_to_html(body), subtype="html")

context = ssl.create_default_context()
with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=context, timeout=30) as server:
    server.login(required["GMAIL_USERNAME"], required["GMAIL_APP_PASSWORD"].replace(" ", ""))
    server.send_message(email)

print(f"Smoke test email sent to {required['SMOKE_EMAIL_TO']}.")
