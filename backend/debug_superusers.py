import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User

print("--- SUPERUSERS ---")
users = User.objects.filter(is_superuser=True)
if not users:
    print("No superusers found.")
else:
    for u in users:
        print(f"ID: {u.id} | User: {u.username} | Email: {u.email} | Role: {u.role}")
