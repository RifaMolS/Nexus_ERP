import os
import django
import sys

# Add the project root to sys.path
sys.path.append(os.getcwd())

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User
from employees.models import SalaryStructure

print("--- POPULATING SALARY STRUCTURES ---")
users = User.objects.all()
created_count = 0
existed_count = 0

for user in users:
    struct, created = SalaryStructure.objects.get_or_create(
        user=user,
        defaults={
            'base_salary': 20000.00,
            'allowances': 2000.00
        }
    )
    if created:
        print(f"Created salary structure for: {user.username}")
        created_count += 1
    else:
        existed_count += 1

print("-" * 40)
print(f"Total users processed: {len(users)}")
print(f"New structures created: {created_count}")
print(f"Existing structures skipped: {existed_count}")
