import os

file_path = 'employees/views.py'
with open(file_path, 'r') as f:
    lines = f.readlines()

new_lines = []
skip = 0
for i, line in enumerate(lines):
    if skip > 0:
        skip -= 1
        continue
    
    # Update LeaveListCreateView.get_queryset
    if 'class LeaveListCreateView' in line:
        new_lines.append(line)
        # Look for def get_queryset
        j = i + 1
        while j < len(lines) and 'def get_queryset' not in lines[j]:
            new_lines.append(lines[j])
            j += 1
        if j < len(lines) and 'def get_queryset' in lines[j]:
            new_lines.append("    def get_queryset(self):\n")
            new_lines.append("        user = self.request.user\n")
            new_lines.append("        queryset = LeaveRequest.objects.all()\n")
            new_lines.append("        \n")
            new_lines.append("        # 1. Base filtering by role\n")
            new_lines.append("        if user.role == 'EMPLOYEE':\n")
            new_lines.append("            queryset = queryset.filter(user=user)\n")
            new_lines.append("        \n")
            new_lines.append("        # 2. Optional filtering by userid (employee_id) or username\n")
            new_lines.append("        userid = self.request.query_params.get('userid')\n")
            new_lines.append("        username = self.request.query_params.get('username')\n")
            new_lines.append("        \n")
            new_lines.append("        if userid:\n")
            new_lines.append("            queryset = queryset.filter(user__employee_id=userid)\n")
            new_lines.append("        if username:\n")
            new_lines.append("            queryset = queryset.filter(user__username=username)\n")
            new_lines.append("            \n")
            new_lines.append("        return queryset\n")
            # Skip original body
            skip_count = 0
            k = j + 1
            while k < len(lines) and (lines[k].startswith('            ') or lines[k].strip() == ''):
                k += 1
            skip = k - i - 1
            continue

    # Update LeaveDetailView.get_queryset and add get_object
    if 'class LeaveDetailView' in line:
        new_lines.append(line)
        # Look for def get_queryset
        j = i + 1
        while j < len(lines) and 'def get_queryset' not in lines[j]:
            new_lines.append(lines[j])
            j += 1
        if j < len(lines) and 'def get_queryset' in lines[j]:
            new_lines.append("    def get_queryset(self):\n")
            new_lines.append("        user = self.request.user\n")
            new_lines.append("        if user.role == 'EMPLOYEE':\n")
            new_lines.append("            return LeaveRequest.objects.filter(user=user)\n")
            new_lines.append("        return LeaveRequest.objects.all()\n")
            new_lines.append("\n")
            new_lines.append("    def get_object(self):\n")
            new_lines.append("        # The PK from URL can be a record ID (int) or a user identifier (string)\n")
            new_lines.append("        pk = self.kwargs.get('pk')\n")
            new_lines.append("        user = self.request.user\n")
            new_lines.append("        \n")
            new_lines.append("        leave = None\n")
            new_lines.append("        \n")
            new_lines.append("        # 1. Try finding by record PK if it's numeric/digit\n")
            new_lines.append("        if str(pk).isdigit():\n")
            new_lines.append("            try:\n")
            new_lines.append("                leave = LeaveRequest.objects.get(pk=pk)\n")
            new_lines.append("            except LeaveRequest.DoesNotExist:\n")
            new_lines.append("                pass\n")
            new_lines.append("                \n")
            new_lines.append("        # 2. If not found, try finding the LATEST leave for user identifier (employee_id or username)\n")
            new_lines.append("        if not leave:\n")
            new_lines.append("            try:\n")
            new_lines.append("                from django.db.models import Q\n")
            new_lines.append("                leave = LeaveRequest.objects.filter(\n")
            new_lines.append("                    Q(user__employee_id=pk) | Q(user__username=pk)\n")
            new_lines.append("                ).order_by('-id').first()\n")
            new_lines.append("                if not leave:\n")
            new_lines.append("                    raise LeaveRequest.DoesNotExist\n")
            new_lines.append("            except LeaveRequest.DoesNotExist:\n")
            new_lines.append("                from django.http import Http404\n")
            new_lines.append("                raise Http404(\"No leave request found for this ID or identifier.\")\n")
            new_lines.append("        \n")
            new_lines.append("        # 3. Check permissions\n")
            new_lines.append("        if user.role == 'EMPLOYEE' and leave.user != user:\n")
            new_lines.append("            from rest_framework.exceptions import PermissionDenied\n")
            new_lines.append("            raise PermissionDenied(\"You do not have permission to view this leave request.\")\n")
            new_lines.append("            \n")
            new_lines.append("        return leave\n")
            # Skip original body
            k = j + 1
            while k < len(lines) and (lines[k].startswith('            ') or lines[k].strip() == ''):
                k += 1
            skip = k - i - 1
            continue

    new_lines.append(line)

with open(file_path, 'w') as f:
    f.writelines(new_lines)

print("Successfully updated employees/views.py")
