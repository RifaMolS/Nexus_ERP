from rest_framework import serializers
from accounts.models import User
from .models import (
    EmployeeProfile, 
    Department,
    Attendance, 
    Employee,
    LeaveRequest,
    Payroll,
    Holiday,
    Task
)
from django.db.models import Q

class UserSlugRelatedField(serializers.SlugRelatedField):
    def to_internal_value(self, data):
        queryset = self.get_queryset()
        
        # 1. Try by numeric ID if data looks like an integer
        if str(data).isdigit():
            try:
                return queryset.get(id=data)
            except User.DoesNotExist:
                pass
        
        # 2. Try by the primary slug field (e.g. employee_id)
        try:
            return queryset.get(**{self.slug_field: data})
        except (User.DoesNotExist, ValueError, TypeError):
            pass

        # 3. Fallback to username (email)
        try:
            return queryset.get(username=data)
        except User.DoesNotExist:
            self.fail('does_not_exist', slug_name=self.slug_field, value=data)
        except (TypeError, ValueError):
            self.fail('invalid')


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'


class EmployeeSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmployeeProfile
        fields = '__all__'


class AttendanceSerializer(serializers.ModelSerializer):
    userid = UserSlugRelatedField(
        slug_field='employee_id',
        queryset=User.objects.all(),
        source='user'
    )
    is_present = serializers.BooleanField(required=False)
    
    class Meta:
        model = Attendance
        fields = ['id', 'userid', 'date', 'clock_in', 'clock_out', 'total_hours', 'status', 'is_present']
        extra_kwargs = {'user': {'required': False}}
        validators = []  # Allow update_or_create in the view

class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_id = UserSlugRelatedField(
        slug_field='employee_id',
        queryset=User.objects.all(),
        source='user'
    )
    user = serializers.PrimaryKeyRelatedField(read_only=True)
    name = serializers.SerializerMethodField()
    employee_name = serializers.SerializerMethodField()
    role = serializers.CharField(source='user.role', read_only=True)
    leave_type = serializers.ChoiceField(choices=LeaveRequest.leave_type_choices)
    leave_type_display = serializers.CharField(source='get_leave_type_display', read_only=True)
    status = serializers.ChoiceField(choices=LeaveRequest.status_choices, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = LeaveRequest
        fields = [
            'id', 'user', 'employee_id', 'employee_name', 'name', 'role',
            'start_date', 'end_date', 'reason', 'admin_comment', 'leave_type', 'leave_type_display', 
            'status', 'status_display'
        ]

    def get_employee_name(self, obj):
        try:
            return obj.user.employeeprofile.name
        except Exception:
            try:
                return obj.user.hrprofile.name
            except Exception:
                return obj.user.username
    
    def get_name(self, obj):
        return self.get_employee_name(obj)

    def validate(self, data):
        user = self.context['request'].user if 'request' in self.context else data.get('user')
        if not user:
             return data
             
        start_date = data.get('start_date')
        end_date = data.get('end_date')
        leave_type = data.get('leave_type')

        requested_days = (end_date - start_date).days + 1
        if requested_days > 1:
            raise serializers.ValidationError(f"You can only request 1 day of {leave_type} at a time.")

        month = start_date.month
        year = start_date.year
        existing_leaves = LeaveRequest.objects.filter(
            user=user,
            leave_type=leave_type,
            start_date__month=month,
            start_date__year=year
        ).exclude(status='REJECTED')

        total_existing_days = sum([(l.end_date - l.start_date).days + 1 for l in existing_leaves])
        if total_existing_days + requested_days > 1:
            raise serializers.ValidationError(f"Monthly limit for {leave_type} reached (1 day per month).")

        return data


class PayrollSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()
    role = serializers.CharField(source='user.role', read_only=True)
    employee_id = serializers.CharField(source='user.employee_id', read_only=True)
    department = serializers.SerializerMethodField()
    designation = serializers.SerializerMethodField()

    def get_employee_name(self, obj):
        try:
            return obj.user.employeeprofile.name
        except Exception:
            try:
                return obj.user.hrprofile.name
            except Exception:
                return obj.user.username

    def get_department(self, obj):
        try:
            if obj.user.role == 'HR' and hasattr(obj.user, 'hrprofile') and obj.user.hrprofile.department:
                return obj.user.hrprofile.department.name
            elif obj.user.role == 'EMPLOYEE' and hasattr(obj.user, 'employeeprofile') and obj.user.employeeprofile.department:
                return obj.user.employeeprofile.department.name
        except Exception:
            pass
        return "N/A"

    def get_designation(self, obj):
        return obj.user.role

    class Meta:
        model = Payroll
        fields = '__all__'


class HolidaySerializer(serializers.ModelSerializer):
    class Meta:
        model = Holiday
        fields = '__all__'


class TaskSerializer(serializers.ModelSerializer):
    user_id = UserSlugRelatedField(
        slug_field='employee_id',
        queryset=User.objects.all(),
        source='user',
        required=False
    )
    user = serializers.PrimaryKeyRelatedField(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Task
        fields = ['id', 'user', 'user_id', 'title', 'description', 'hours', 'status', 'status_display', 'date', 'created_at']
        read_only_fields = ['created_at']

class BulkAttendanceSerializer(serializers.Serializer):
    attendance_data = serializers.ListField()

    def create(self, validated_data):
        from accounts.models import User
        attendance_data = validated_data.get('attendance_data')
        
        for entry in attendance_data:
            emp_id = entry.get('userid')
            records = entry.get('attendance', [])
            
            try:
                query = Q(employee_id=emp_id) | Q(username=emp_id)
                if str(emp_id).isdigit():
                    query |= Q(id=emp_id)
                user = User.objects.filter(query).first()
                if not user:
                    continue
            except Exception:
                continue
                
            for rec in records:
                date = rec.get('date')
                status = rec.get('status', False)
                Attendance.objects.update_or_create(
                    user=user,
                    date=date,
                    defaults={'status': 'PRESENT' if status else 'ABSENT'}
                )
        return {}

class PayrollGenerateSerializer(serializers.Serializer):
    employee = serializers.CharField()
    month = serializers.CharField()
    year = serializers.IntegerField()
    pay = serializers.ChoiceField(choices=['PENDING', 'PAID', 'UNPAID'], default='UNPAID')

class PayrollStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['PENDING', 'PAID', 'UNPAID'])

class LeaveStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['PENDING', 'APPROVED', 'REJECTED'])
    message = serializers.CharField(required=False, allow_blank=True)
