import os
import sys

# Add the current directory to sys.path so we can import hr.utils
backend_path = r"d:\erp\backend"
if backend_path not in sys.path:
    sys.path.append(backend_path)

# Mocking os.environ for test if needed, but load_dotenv should handle it
try:
    from hr.utils import send_brevo_email
    print("Successfully imported send_brevo_email")
    
    test_email = "rifabrkt18@gmail.com" # Using the sender email as test recipient
    subject = "Test Email"
    content = "<h1>Test</h1>"
    
    result = send_brevo_email([test_email], subject, content)
    print(f"Result: {result}")
except Exception as e:
    print(f"Error: {e}")
