import os
import django
import sys
from datetime import date

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from employees.serializers import AttendanceSerializer
from accounts.models import User
from employees.models import Attendance

# 1. Ensure test user exists
user = User.objects.filter(username='varsha@gmail.com').first()
if not user:
    user = User.objects.create(username='varsha@gmail.com', email='varsha@gmail.com', role='HR')

test_date = "2026-03-01"
print(f"Testing with User: {user.username} (ID: {user.id}) on Date: {test_date}")

# Cleanup to avoid IntegrityError
deleted_count, _ = Attendance.objects.filter(user=user, date=test_date).delete()
print(f"Deleted {deleted_count} existing records.")

# 2. Mock payload
data = {
    "userid": user.id, # Use actual ID to be safe
    "date": test_date,
    "is_present": True
}

# 3. Test Serializer
serializer = AttendanceSerializer(data=data)
if serializer.is_valid():
    attendance = serializer.save()
    print(f"Success: Attendance created for {attendance.user.username} on {attendance.date}")
else:
    print(f"Error: {serializer.errors}")

# 4. cleanup test data if needed
# attendance.delete()
