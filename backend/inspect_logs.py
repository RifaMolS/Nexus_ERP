import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from django.contrib.admin.models import LogEntry
from django.contrib.contenttypes.models import ContentType
from accounts.models import User

try:
    user_ct = ContentType.objects.get_for_model(User)
    logs = LogEntry.objects.filter(content_type=user_ct).order_by('-action_time')[:50]

    print(f"{'Time':<20} | {'User ID':<10} | {'Action':<10} | {'Message'}")
    print("-" * 100)
    for log in logs:
        print(f"{log.action_time.strftime('%Y-%m-%d %H:%M:%S'):<20} | {log.object_id:<10} | {log.action_flag:<10} | {log.change_message}")

except Exception as e:
    print(f"Error: {e}")
