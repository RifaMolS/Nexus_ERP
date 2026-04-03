from accounts.models import User
from employees.models import Department
print("--- USERS ---")
for u in User.objects.all(): 
    print(f"USER: {u.id} | {u.username} | {u.email} | {u.role}")
print("--- DEPARTMENTS ---")
for d in Department.objects.all(): 
    print(f"DEP: {d.name}")
