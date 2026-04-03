import os
import django
import sys

# Add the project root to sys.path
sys.path.append(os.getcwd())

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User
from employees.models import Attendance

print("--- USERS AND EMPLOYEE_IDs ---")
users = User.objects.all().order_by('id')
print(f"{'ID':<5} {'Username':<30} {'Employee ID':<20}")
print("-" * 60)
for user in users:
    print(f"{user.id:<5} {user.username:<30} {user.employee_id}")

print("\n--- ATTENDANCE RECORDS ---")
attendance = Attendance.objects.all().order_by('-date')[:20]
print(f"{'Date':<12} {'User':<30} {'User ID (Employee ID)':<20}")
print("-" * 70)
for record in attendance:
    user_name = record.user.username if record.user else "NULL USER"
    emp_id = record.user.employee_id if record.user else "N/A"
    print(f"{str(record.date):<12} {user_name:<30} {emp_id}")

print("\n--- CHECKING FOR NULL EMPLOYEE_IDs IN USERS ---")
null_emp_id_users = User.objects.filter(employee_id__isnull=True)
if null_emp_id_users.exists():
    print(f"Found {null_emp_id_users.count()} users with null employee_id:")
    for u in null_emp_id_users:
        print(f"- {u.username} (Email: {u.email})")
else:
    print("All users have an employee_id (or at least none are NULL).")

print("\n--- CHECKING FOR BLANK EMPLOYEE_IDs IN USERS ---")
blank_emp_id_users = User.objects.filter(employee_id='')
if blank_emp_id_users.exists():
    print(f"Found {blank_emp_id_users.count()} users with blank employee_id:")
    for u in blank_emp_id_users:
        print(f"- {u.username} (Email: {u.email})")
else:
    print("No users have blank employee_id.")
