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

# 1. Get a test user with employee_id
user = User.objects.get(username='varsha@gmail.com')
emp_id = user.employee_id
print(f"Testing with User: {user.username}, Employee ID: {emp_id}")

# 2. Mock payload using numeric ID
data = {
    "userid": emp_id,
    "date": "2026-02-18",
    "check_in": "09:00 AM",
    "check_out": "05:00 PM",
    "is_present": True
}

# 3. Test first POST (Create)
print("--- TEST 1: CREATE ---")
serializer = AttendanceSerializer(data=data)
if serializer.is_valid():
    # Simulate the view's create logic
    obj, created = Attendance.objects.update_or_create(
        user=serializer.validated_data['user'],
        date=serializer.validated_data['date'],
        defaults={
            'is_present': serializer.validated_data.get('is_present', False),
            'check_in': serializer.validated_data.get('check_in'),
            'check_out': serializer.validated_data.get('check_out'),
        }
    )
    print(f"Status: {'Created' if created else 'Updated'}")
else:
    print(f"Error: {serializer.errors}")

# 4. Test second POST (Update)
print("--- TEST 2: UPDATE (Idempotency) ---")
data["check_in"] = "10:00 AM" # Change something
serializer2 = AttendanceSerializer(data=data)
if serializer2.is_valid():
    obj, created = Attendance.objects.update_or_create(
        user=serializer2.validated_data['user'],
        date=serializer2.validated_data['date'],
        defaults={
            'is_present': serializer2.validated_data.get('is_present', False),
            'check_in': serializer2.validated_data.get('check_in'),
            'check_out': serializer2.validated_data.get('check_out'),
        }
    )
    print(f"Status: {'Created' if created else 'Updated'}")
    print(f"New Check-in: {obj.check_in}")
else:
    print(f"Error: {serializer2.errors}")
