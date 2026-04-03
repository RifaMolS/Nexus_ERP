import os
import requests
from dotenv import load_dotenv

load_dotenv()

BREVO_API_KEY = os.getenv('BREVO_API_KEY')
SENDER_EMAIL = os.getenv('SENDER_EMAIL')

def send_brevo_email(recipient_emails, subject, html_content):
    if not BREVO_API_KEY:
        print("BREVO_API_KEY not found in environment.")
        return False

    url = "https://api.brevo.com/v3/smtp/email"
    headers = {
        "accept": "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json"
    }
    
    # Recipient format: [{"email": "recip@ex.com"}, ...]
    recipients = [{"email": email} for email in recipient_emails]
    
    payload = {
        "sender": {"email": SENDER_EMAIL, "name": "Nexus ERP System"},
        "to": recipients,
        "subject": subject,
        "htmlContent": html_content
    }

    try:
        response = requests.post(url, json=payload, headers=headers)
        if response.status_code == 201:
            print(f"Email sent successfully to {len(recipient_emails)} recipients.")
            return True
        else:
            print(f"Failed to send email. Status code: {response.status_code}, Response: {response.text}")
            return False
    except Exception as e:
        print(f"Error sending email: {e}")
        return False
