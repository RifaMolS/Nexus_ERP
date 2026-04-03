import os
import django
import sys

sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from employees.models import Attendance

print("--- ATTENDANCE RECORDS ---")
recs = Attendance.objects.all()
if not recs:
    print("No attendance records found.")
else:
    for r in recs:
        try:
            emp_id = r.employee.employee_id if r.employee else "None"
        except:
            emp_id = "Error"
        print(f"ID: {r.id} | Date: {r.date} | Employee: {emp_id} | Present: {r.is_present}")
