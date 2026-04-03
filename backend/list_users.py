import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User

users = User.objects.all()
for u in users:
    print(f"Username: {u.username}, Email: {u.email}, Role: {u.role}")
