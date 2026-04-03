import os
import django
import json
from decimal import Decimal

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from employees.models import Payroll
from accounts.models import User
from rest_framework.test import APIRequestFactory, force_authenticate
from employees.views import PayrollListView

class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return str(obj)
        return super(DecimalEncoder, self).default(obj)

def debug_api():
    diva = User.objects.filter(username__icontains='diva').first()
    if not diva:
        print("Diva not found")
        return

    factory = APIRequestFactory()
    request = factory.get('/api/payroll/')
    force_authenticate(request, user=diva)
    
    view = PayrollListView.as_view()
    response = view(request)
    
    print(f"Logged in as: {diva.username} (Role: {diva.role})")
    print(f"Total records in response: {len(response.data)}")
    
    # Check roles for all items in response
    results = []
    for item in response.data:
        user_id = item['user']
        user = User.objects.get(id=user_id)
        results.append({
            'name': item['employee_name'],
            'user_id': user_id,
            'role': user.role,
            'month': item['month']
        })
    
    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    debug_api()
