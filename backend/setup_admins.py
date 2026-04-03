import os
import django
import sys

# Add the project root to sys.path
sys.path.append(os.getcwd())

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User

def setup_admin():
    print("--- SETTING UP ADMINS ---")
    
    # 1. Create admin23@gmail.com
    email_1 = 'admin23@gmail.com'
    pass_1 = 'admin123'
    
    admin23, created = User.objects.get_or_create(username=email_1)
    admin23.set_password(pass_1)
    admin23.is_staff = True
    admin23.is_superuser = True
    admin23.is_active = True
    admin23.save()
    print(f"User '{email_1}' updated/created with password '{pass_1}'.")

    # 2. Reset sree@gmail.com password to sree123
    email_2 = 'sree@gmail.com'
    pass_2 = 'sree123'
    
    sree = User.objects.filter(username=email_2).first()
    if sree:
        sree.set_password(pass_2)
        sree.is_staff = True
        sree.is_superuser = True
        sree.is_active = True
        sree.save()
        print(f"User '{email_2}' password reset to '{pass_2}'.")
    else:
        print(f"User '{email_2}' not found.")

if __name__ == "__main__":
    setup_admin()
