import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User
from employees.models import Employee, EmployeeProfile

print("--- USERS ---")
for u in User.objects.all():
    print(f"User: {u.username} | Role: {u.role}")

print("\n--- EMPLOYEES (Model: Employee) ---")
for e in Employee.objects.all():
    print(f"Employee ID: {e.employee_id} | Name: {e.full_name}")

print("\n--- EMPLOYEE PROFILES (Model: EmployeeProfile) ---")
for ep in EmployeeProfile.objects.all():
    print(f"Profile User: {ep.user.username} | Name: {ep.name}")
