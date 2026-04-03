import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from django.contrib.auth import authenticate
from django.contrib.auth import get_user_model

User = get_user_model()

def test_login():
    print("--- Debugging Authentication ---")
    
    # 1. Check if user exists
    email = "admin123@gmail.com"
    username = "ADMIN1"
    password = "ADMIN@ERP"
    
    print(f"Checking for user with email: {email}")
    try:
        u = User.objects.get(email=email)
        print(f"FOUND USER: ID={u.id}, Username={u.username}, Role={u.role}, Active={u.is_active}", flush=True)
        print(f"Stored Password Hash: {u.password[:20]}...", flush=True)
        print(f"Check Password Result: {u.check_password(password)}", flush=True)
    except User.DoesNotExist:
        print("USER NOT FOUND BY EMAIL", flush=True)

    # 2. Test Django Authenticate Function (simulates what Views do)
    print("\nAttempting authenticate(username=email, password=password)...", flush=True)
    user_email = authenticate(username=email, password=password)
    if user_email:
        print("✅ SUCCESS via Email!", flush=True)
    else:
        print("❌ FAILED via Email", flush=True)

    print("\nAttempting authenticate(username=username, password=password)...", flush=True)
    user_name = authenticate(username=username, password=password)
    if user_name:
        print("✅ SUCCESS via Username!", flush=True)
    else:
        print("❌ FAILED via Username", flush=True)

if __name__ == "__main__":
    test_login()
