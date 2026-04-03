import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User

try:
    u = User.objects.get(email='admin23@gmail.com')
    print(f"Email: {u.email}")
    print(f"Username: {u.username}")
    print(f"Role: {u.role}")
    print(f"Is Staff: {u.is_staff}")
    print(f"Is Superuser: {u.is_superuser}")
except User.DoesNotExist:
    print("User admin23@gmail.com not found")
except Exception as e:
    print(f"Error: {e}")
