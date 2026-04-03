import os
import django
import sys
import random

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User

users = User.objects.all()
for user in users:
    if not user.employee_id:
        # Generate a numeric ID like 1770984055671
        # Using 177 + random digits for now
        new_id = f"177{random.randint(1000000000, 9999999999)}"
        user.employee_id = new_id
        user.save()
        print(f"User: {user.username} | New ID: {user.employee_id}")
    else:
        print(f"User: {user.username} | Existing ID: {user.employee_id}")
