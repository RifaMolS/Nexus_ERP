import os
import django
import sys
import json
import traceback

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from django.test import RequestFactory
from accounts.models import User
from employees.views import AttendanceListCreateView

factory = RequestFactory()
admin = User.objects.filter(role='ADMIN').first()
hr_user = User.objects.filter(role='HR').first()

request = factory.get(f'/api/attendance/{hr_user.username}/')
try:
    from rest_framework.test import force_authenticate
    from employees.views import AttendanceDetailView
    view = AttendanceDetailView.as_view()
    force_authenticate(request, user=admin)
    response = view(request, employee_id=hr_user.username)
    print("Status:", response.status_code)
    print("Data:", response.data)
except Exception as e:
    print("CAUGHT ERROR")
    traceback.print_exc()
