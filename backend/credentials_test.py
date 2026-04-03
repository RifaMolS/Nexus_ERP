import os
import django
import sys

# Add the project root to sys.path
sys.path.append(os.getcwd())

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User
from django.contrib.auth import authenticate

print("--- TESTING CREDENTIALS ---")
email = 'sree@gmail.com'
password = 'sree123'

user = User.objects.filter(username=email).first()

if user:
    print(f"User '{email}' found.")
    print(f"Is Active: {user.is_active}")
    print(f"Is Staff: {user.is_staff}")
    print(f"Is Superuser: {user.is_superuser}")
    
    # Check password via check_password method
    pw_check = user.check_password(password)
    print(f"Password Check (check_password): {pw_check}")
    
    # Check via authenticate() to see if backends allow it
    auth_user = authenticate(username=email, password=password)
    print(f"Authenticate() result: {auth_user}")
else:
    print(f"User '{email}' NOT found.")
