import os
import django
import sys

# Add the project root to sys.path if needed
sys.path.append(os.getcwd())

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User
from employees.models import Department

print("--- USERS ---")
try:
    users = User.objects.all().order_by('id')
    print(f"{'ID':<5} {'Username':<30} {'Email':<30} {'Role':<10}")
    print("-" * 80)
    for user in users:
        print(f"{user.id:<5} {user.username:<30} {user.email:<30} {user.role:<10}")
except Exception as e:
    print(f"Error listing users: {e}")

print("\n--- DEPARTMENTS ---")
try:
    deps = Department.objects.all()
    if not deps:
        print("No departments found.")
    else:
        for d in deps:
            print(f"- {d.name}")
except Exception as e:
    print(f"Error listing departments: {e}")
