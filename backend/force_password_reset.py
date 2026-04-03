import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

def reset_password():
    email = "admin123@gmail.com"
    new_pass = "password123"
    
    try:
        u = User.objects.get(email=email)
        u.set_password(new_pass)
        u.save()
        print(f"✅ Password for {email} has been reset to: {new_pass}")
        print(f"Username is: {u.username}")
        print(f"Role is: {u.role}")
    except User.DoesNotExist:
        print(f"❌ User with email {email} not found!")

if __name__ == "__main__":
    reset_password()
