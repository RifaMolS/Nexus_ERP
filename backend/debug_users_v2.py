import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User
from employees.models import Department

print("--- RELEVANT USERS (ADMIN/HR) ---")
users = User.objects.filter(role__in=['ADMIN', 'HR'])
if not users:
    print("No ADMIN or HR users found.")
else:
    for user in users:
        print(f"ID: {user.id} | User: {user.username} | Email: {user.email} | Role: {user.role}")

print("\n--- ALL DEPARTMENTS ---")
deps = Department.objects.all()
if not deps:
    print("No departments found.")
else:
    for d in deps:
        print(f"- {d.name}")
