from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    StudentViewSet,
    CourseViewSet,
    StaffViewSet,

    attendance_api,
    attendance_all,

    staff_attendance,
    staff_attendance_all,

    dashboard_stats,
    login_view,

    EnquiryViewSet,
    FollowupViewSet,
    
    ExpenseViewSet,
    monthly_expense_pdf,
    EventViewSet,
    student_attendance
)
from .views import DashboardAPIView

# ==================== ROUTER ====================
router = DefaultRouter()
router.register(r"students", StudentViewSet, basename="students")
router.register(r"courses", CourseViewSet, basename="courses")
router.register(r"staff", StaffViewSet, basename="staff")

# From new APIs:
router.register(r"enquiry", EnquiryViewSet, basename="enquiry")
router.register(r"followup", FollowupViewSet, basename="followup")

router.register("expense", ExpenseViewSet, basename="expense")

router.register("events", EventViewSet, basename="events")



# ==================== URLS ====================
urlpatterns = [

    # Router paths (CRUD)
    path("", include(router.urls)),

    # ================= STUDENT ATTENDANCE =================
    path("attendance/", attendance_api, name="student-attendance"),
    path("attendance/all/", attendance_all, name="student-attendance-all"),

    # ================= STAFF ATTENDANCE =================
    path("staff-attendance/", staff_attendance, name="staff-attendance"),
    path("staff-attendance/all/", staff_attendance_all, name="staff-attendance-all"),

    # ================= DASHBOARD =================
    path("dashboard/", DashboardAPIView.as_view(), name="dashboard"),


    # ================= LOGIN =================
    path("login/", login_view, name="login"),
    
    
     path("expense/report/pdf/", monthly_expense_pdf, name="expense-pdf"),
     
       path("attendance/",student_attendance),
]
