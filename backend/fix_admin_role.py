import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User

try:
    user = User.objects.get(email='sree@gmail.com')
    print(f"Current Role: {user.role}")
    user.role = 'ADMIN'
    user.save()
    print(f"New Role: {user.role}")
    print("Successfully updated role to ADMIN.")
except User.DoesNotExist:
    print("User sree@gmail.com not found.")
except Exception as e:
    print(f"Error: {e}")
