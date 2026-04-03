import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'Nexus_ERP.settings')
django.setup()

from accounts.models import User

users = User.objects.all().order_by('id')
print(f"{'ID':<5} {'Username':<30} {'Email':<30} {'Role':<10}")
print("-" * 80)
for user in users:
    print(f"{user.id:<5} {user.username:<30} {user.email:<30} {user.role:<10}")
