import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from employees.models import EmployeeProfile, SalaryStructure
from hr.models import HRProfile

def migrate_allowances():
    print("Starting allowance migration...")
    
    # 1. Update Employee profiles
    for ss in SalaryStructure.objects.all():
        user = ss.user
        try:
            if user.role == 'EMPLOYEE':
                profile = EmployeeProfile.objects.get(user=user)
                profile.allowances = ss.allowances
                profile.save()
                print(f"Migrated allowances for Employee: {user.username}")
            elif user.role == 'HR':
                profile = HRProfile.objects.get(user=user)
                profile.allowances = ss.allowances
                profile.save()
                print(f"Migrated allowances for HR: {user.username}")
        except Exception as e:
            print(f"Error migrating {user.username}: {e}")

    print("Finished allowance migration.")

if __name__ == "__main__":
    migrate_allowances()
