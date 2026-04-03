from django.urls import path
from .views import (
    AttendanceListCreateView, 
    AttendanceDetailView,
    LeaveListCreateView,
    LeaveDetailView,
    GeneratePayrollView,
    PayrollListView,
    PayrollDetailView,
    approve_leave,
    pay_payroll,
    AttendanceSaveView, 
    AttendanceListView,
    HolidayListCreateView,
    HolidayDetailView,
    TaskListCreateView,
    TaskDetailView,
    ClockInView,
    ClockOutView,
    AttendanceStatusView
)


urlpatterns = [

    # Attendance
    path('attendance/', AttendanceListCreateView.as_view()),
    path('attendance/save/', AttendanceSaveView.as_view(), name='save-attendance'),
    path('attendance/list/', AttendanceListView.as_view(), name='list-attendance'),
    path('attendance-tracker/clock-in/', ClockInView.as_view(), name='clock-in'),
    path('attendance-tracker/clock-out/', ClockOutView.as_view(), name='clock-out'),
    path('attendance-tracker/status/', AttendanceStatusView.as_view(), name='attendance-status'),
    path('attendance/<str:employee_id>/', AttendanceDetailView.as_view()),

    # Leave
    path('leave/', LeaveListCreateView.as_view()),
    path('leave/<str:pk>/', LeaveDetailView.as_view()),
    path('leave/<pk>/approve/', approve_leave),

    # Payroll
    path('payroll/generate/', GeneratePayrollView.as_view()),
    path('payroll/', PayrollListView.as_view()),
    path('payroll/<int:pk>/', PayrollDetailView.as_view()),
    path('payroll/<pk>/pay/', pay_payroll),
    
    # Holiday
    path('holidays/', HolidayListCreateView.as_view()),
    path('holidays/<int:pk>/', HolidayDetailView.as_view()),

    # Tasks
    path('tasks/', TaskListCreateView.as_view()),
    path('tasks/<int:pk>/', TaskDetailView.as_view()),
]







