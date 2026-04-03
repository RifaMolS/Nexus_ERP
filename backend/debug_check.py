import os
import django
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

print("--- STARTING VERBOSE DEBUG ---")
try:
    print("Attempting to import accounts.models...")
    from accounts import models
    print("Success")
except Exception as e:
    print(f"FAILED accounts.models: {e}")
    import traceback; traceback.print_exc()

try:
    print("Attempting to import accounts.views...")
    from accounts import views
    print(f"Success. RegisterView in views? {'RegisterView' in dir(views)}")
except Exception as e:
    print(f"FAILED accounts.views: {e}")
    import traceback; traceback.print_exc()

try:
    print("Attempting to import accounts.urls...")
    from accounts import urls
    print("Success")
except Exception as e:
    print(f"FAILED accounts.urls: {e}")
    import traceback; traceback.print_exc()

print("--- DEBUG COMPLETE ---")
