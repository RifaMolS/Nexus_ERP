# hr/urls.py
from django.urls import path
from .views import (DepartmentListCreateView, 
                    DepartmentDetailView, 
                    AttendanceSummaryView,
                    PayrollReportView,
                    DepartmentWorkforceView,
                    AttendanceTrendsView,
                    CompanyStatsView,
                    EventListCreateView,
                    EventDetailView,
                    MeetingListCreateView,
                    MeetingDetailView
                    )

urlpatterns = [
    path('departments/', DepartmentListCreateView.as_view()),
    path('departments/<int:pk>/', DepartmentDetailView.as_view()),
    path('attendance-summary/', AttendanceSummaryView.as_view()),
    path('payroll-report/', PayrollReportView.as_view()),
    path('attendance-trends/', AttendanceTrendsView.as_view()),
    path('company-stats/', CompanyStatsView.as_view()),
    path('events/', EventListCreateView.as_view()),
    path('events/<int:pk>/', EventDetailView.as_view()),
    path('meetings/', MeetingListCreateView.as_view()),
    path('meetings/<int:pk>/', MeetingDetailView.as_view()),
]
