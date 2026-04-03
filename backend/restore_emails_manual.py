import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erp.settings')
django.setup()

from accounts.models import User

# --- INSTRUCTIONS ---
# 1. Below is a list of all current users.
# 2. Update the 'CORRECT_EMAIL' (the value on the right) to what it should be.
# 3. Save this file.
# 4. Run: python restore_emails_manual.py

EMAIL_MAPPING = {
    # Current Email (DO NOT CHANGE) : Correct Email (CHANGE THIS)
}

# Pre-populate the mapping with current values for the user to edit
users = User.objects.all().order_by('id')
print(" Generating mapping template...")
for user in users:
    EMAIL_MAPPING[user.email] = user.email # Default to current email

def update_emails():
    print("-" * 50)
    print("Starting email update process...")
    print("-" * 50)
    
    # We need to process this carefully to avoid unique constraint errors
    # Strategy: 
    # 1. Check if the new email is different from old email
    # 2. If different, check if new email is already taken
    
    for current_email, new_email in EMAIL_MAPPING.items():
        if current_email == new_email:
            continue # No change needed
            
        try:
            user = User.objects.get(email=current_email)
            
            # Check if new email is already in use by ANOTHER user
            if User.objects.filter(email=new_email).exclude(pk=user.pk).exists():
                print(f"[SKIP] Cannot rename {current_email} -> {new_email}: Email already taken.")
                continue

            user.email = new_email
            user.username = new_email # Sync username
            user.save()
            print(f"[SUCCESS] Updated {current_email} -> {new_email}")
            
        except User.DoesNotExist:
            print(f"[ERROR] User with email {current_email} not found.")
        except Exception as e:
            print(f"[ERROR] Failed to update {current_email}: {e}")

    print("-" * 50)
    print("Update complete.")

if __name__ == "__main__":
    # In a real run, we would iterate, but for the template generation, 
    # we just print the code the user should copy/use
    
    print("\n--- COPY AND PASTE THE BLOCK BELOW INTO THIS FILE, THEN EDIT ---")
    print("EMAIL_MAPPING = {")
    for user in users:
        print(f"    '{user.email}': '{user.email}', # ID {user.id} ({user.role})")
    print("}")
    print("----------------------------------------------------------------")
    
    # Uncomment the line below to actually run the update after editing
    # update_emails()
