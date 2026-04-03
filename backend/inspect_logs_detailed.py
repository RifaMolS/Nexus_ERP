import os
import django
import json
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from django.contrib.admin.models import LogEntry
from django.contrib.contenttypes.models import ContentType
from accounts.models import User

try:
    user_ct = ContentType.objects.get_for_model(User)
    logs = LogEntry.objects.filter(content_type=user_ct).order_by('-action_time')[:100]

    print(f"Found {logs.count()} log entries for User model")
    for log in logs:
        try:
            message = log.change_message
            # Try to parse JSON message if possible
            try:
                msg_json = json.loads(message)
                message = msg_json
            except:
                pass
            
            print(f"Time: {log.action_time}, Object: {log.object_repr}, Action: {log.action_flag}")
            print(f"Message: {message}")
            print("-" * 50)
        except Exception as e:
             print(f"Error printing log: {e}")

except Exception as e:
    print(f"Error: {e}")
