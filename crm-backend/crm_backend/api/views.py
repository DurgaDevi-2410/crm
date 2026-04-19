from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import JSONParser, MultiPartParser, FormParser
from .models import Enquiry, Followup
from decimal import Decimal
from django.utils import timezone
from rest_framework.decorators import api_view
from datetime import datetime
from .models import Student
from django.db import models
from django.db.models import Sum 
from fpdf import FPDF 
from django.http import HttpResponse 
from .serializers import EnquirySerializer, FollowupSerializer
from .models import Expense
from .serializers import ExpenseSerializer 
from rest_framework import viewsets, permissions
from .models import StudyMaterial
from .serializers import StudyMaterialSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from datetime import timedelta
from django.utils import timezone
from django.db.models import Count, Sum
from rest_framework.permissions import AllowAny
from django.db.models.functions import TruncMonth



from .models import Student, Course, Staff ,Attendance, StaffAttendance, Event
from .serializers import StudentSerializer, CourseSerializer, StaffSerializer , AttendanceSerializer,StaffAttendanceSerializer, EventSerializer

# -------------------- COURSE CRUD --------------------
class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "✅ Course added successfully!", "data": serializer.data},
            status=status.HTTP_201_CREATED
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "✅ Course updated successfully!", "data": serializer.data}
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response(
            {"message": "✅ Course deleted successfully!"}, status=status.HTTP_204_NO_CONTENT
        )


# -------------------- STUDENT CRUD --------------------
class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]  # JSON for payment, multipart for files

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "✅ Student added successfully!", "data": serializer.data},
            status=status.HTTP_201_CREATED
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "✅ Student updated successfully!", "data": serializer.data}
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response(
            {"message": "✅ Student deleted successfully!"}, status=status.HTTP_204_NO_CONTENT
        )

    # -------------------- PAYMENT ENDPOINT --------------------
    @action(detail=True, methods=['post'])
    def payment(self, request, pk=None):
        """
        POST /api/students/{id}/payment/
        Payload: { "amount": 1000, "date": "YYYY-MM-DD" } (date optional)
        """
        try:
            student = self.get_object()
        except Student.DoesNotExist:
            return Response({"detail": "Student not found"}, status=status.HTTP_404_NOT_FOUND)

        # Extract amount and date
        amount = request.data.get('amount')
        date_str = request.data.get('date')

        # Validate amount
        try:
            amount = Decimal(str(amount))
        except Exception:
            return Response({"detail": "Invalid amount"}, status=status.HTTP_400_BAD_REQUEST)

        if amount <= 0:
            return Response({"detail": "Amount must be greater than zero"}, status=status.HTTP_400_BAD_REQUEST)

        # Cap the payment at dueAmount
        amount = min(amount, Decimal(student.dueAmount or 0))

        # Payment date
        payment_date = date_str if date_str else timezone.localdate().isoformat()

        # Update payments
        payments = student.payments or []
        payments.append({"amount": float(amount), "date": str(payment_date)})

        student.payments = payments
        student.amountPaid = Decimal(student.amountPaid) + amount
        student.save()  # dueAmount and paymentStatus recalculated in model save()

        serializer = StudentSerializer(student)
        return Response(
            {"message": f"✅ Payment of {amount} recorded!", "data": serializer.data},
            status=status.HTTP_200_OK
        )


# -------------------- STAFF CRUD --------------------
class StaffViewSet(viewsets.ModelViewSet):
    queryset = Staff.objects.all()
    serializer_class = StaffSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "✅ Staff added successfully!", "data": serializer.data},
            status=status.HTTP_201_CREATED
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "✅ Staff updated successfully!", "data": serializer.data}
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response(
            {"message": "✅ Staff deleted successfully!"}, status=status.HTTP_204_NO_CONTENT
        )

@api_view(['GET', 'POST'])
def attendance_api(request):

    # ---------------- GET -----------------
    if request.method == 'GET':
        date = request.GET.get('date')
        course = request.GET.get('course')

        if not date or not course:
            return Response({"detail": "Missing date or course"}, status=400)

        try:
            course_obj = Course.objects.get(courseName=course)
        except Course.DoesNotExist:
            return Response([])

        attendance = Attendance.objects.filter(date=date, course=course_obj)
        serializer = AttendanceSerializer(attendance, many=True)
        return Response(serializer.data)

    # ---------------- POST -----------------
    if request.method == 'POST':
        date = request.data.get('date')
        course_name = request.data.get('course')
        records = request.data.get('records')

        if not date or not course_name or not records:
            return Response({"detail": "Missing fields"}, status=400)

        try:
            course_obj = Course.objects.get(courseName=course_name)
        except Course.DoesNotExist:
            return Response({"detail": "Course not found"}, status=404)

        # Delete previous attendance
        Attendance.objects.filter(date=date, course=course_obj).delete()

        # Insert updated attendance
        for r in records:
            try:
                student = Student.objects.get(id=r["id"])
            except Student.DoesNotExist:
                continue

            Attendance.objects.create(
                student=student,
                course=course_obj,
                date=date,
                status=r["status"],
                note=r.get("note", "")
            )

        return Response({"message": "Attendance saved successfully!"})
    
@api_view(['GET'])
def attendance_all(request):
    data = Attendance.objects.all().order_by('-date')
    return Response(AttendanceSerializer(data, many=True).data)



@api_view(['GET', 'POST'])
def staff_attendance(request):

    # --------------- GET ---------------
    if request.method == 'GET':
        role = request.GET.get('role')
        date_str = request.GET.get('date')

        if not role or not date_str:
            return Response({"detail": "role and date are required"}, status=400)

        date_obj = datetime.strptime(date_str, "%Y-%m-%d").date()

        attendance_qs = StaffAttendance.objects.filter(
            staff__role=role,
            date=date_obj
        )

        serializer = StaffAttendanceSerializer(attendance_qs, many=True)
        return Response(serializer.data)

    # --------------- POST ---------------
    if request.method == 'POST':
        records = request.data.get('records', [])

        for rec in records:
            staff_id = rec.get("staffId")
            status_val = rec.get("status", "Absent")
            note = rec.get("note", "")
            date_val = rec.get("date")

            staff = Staff.objects.get(id=staff_id)
            date_obj = datetime.strptime(date_val, "%Y-%m-%d").date()

            StaffAttendance.objects.update_or_create(
                staff=staff,
                date=date_obj,
                defaults={"status": status_val, "note": note}
            )

        return Response({"message": "Staff attendance saved successfully!"})
    
    
    
@api_view(['GET'])
def staff_attendance_all(request):
    attendance = StaffAttendance.objects.all().order_by('-date')
    serializer = StaffAttendanceSerializer(attendance, many=True)
    return Response(serializer.data)



@api_view(['GET'])
def dashboard_stats(request):
    total_students = Student.objects.count()

    total_fees_collected = Student.objects.aggregate(
        total=models.Sum('amountPaid')
    )['total'] or 0

    # Fees Collected vs Pending
    fees_data = Student.objects.values(
        "studentName", "amountPaid", "dueAmount"
    )

    return Response({
        "total_students": total_students,
        "total_fees_collected": total_fees_collected,
        "fees_data": list(fees_data)
    })
    


    
@api_view(["POST"])
def login_view(request):
    email = request.data.get("email")
    password = request.data.get("password")

    try:
        staff = Staff.objects.get(email=email, password=password)

        return Response({
            "success": True,
            "id": staff.id,
            "name": staff.name,
            "email": staff.email,
            "role": staff.role,    # Admin / Staff
        })

    except Staff.DoesNotExist:
        return Response({"success": False, "message": "Invalid Credentials"})




class EnquiryViewSet(viewsets.ModelViewSet):
    queryset = Enquiry.objects.all().order_by("-id")
    serializer_class = EnquirySerializer
    


class FollowupViewSet(viewsets.ModelViewSet):
    queryset = Followup.objects.all().order_by("-id")
    serializer_class = FollowupSerializer





class ExpenseViewSet(viewsets.ModelViewSet):
    queryset = Expense.objects.all().order_by("-date")
    serializer_class = ExpenseSerializer

    # ---- FILTER EXPENSE ----
    def get_queryset(self):
        qs = super().get_queryset()

        category = self.request.query_params.get("category")
        month = self.request.query_params.get("month")

        if category:
            qs = qs.filter(category=category)

        if month:
            try:
                year, mon = month.split("-")
                qs = qs.filter(date__year=int(year), date__month=int(mon))
            except:
                pass

        return qs

    # ---- MONTHLY SUMMARY ----
    @action(detail=False, methods=["get"])
    def monthly_summary(self, request):
        month = request.query_params.get("month")
        if not month:
            return Response({"error": "Provide ?month=YYYY-MM"}, status=400)

        try:
            year, mon = map(int, month.split("-"))
        except:
            return Response({"error": "Invalid month format"}, status=400)

        expenses = Expense.objects.filter(date__year=year, date__month=mon)

        total = expenses.aggregate(total=Sum("amount"))["total"] or 0
        by_category = expenses.values("category").annotate(sum_amount=Sum("amount"))

        return Response({
            "month": month,
            "total": total,
            "by_category": list(by_category),
            "items": ExpenseSerializer(expenses, many=True).data
        })


# ---- PDF GENERATION ----
@api_view(["GET"])
def monthly_expense_pdf(request):
    month = request.query_params.get("month")
    if not month:
        return Response({"error": "Provide ?month=YYYY-MM"}, status=400)

    try:
        year, mon = map(int, month.split("-"))
    except:
        return Response({"error": "Invalid month format"}, status=400)

    qs = Expense.objects.filter(date__year=year, date__month=mon).order_by("date")
    total = qs.aggregate(total=Sum("amount"))["total"] or 0

    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Arial", "B", 16)
    pdf.cell(0, 10, f"Monthly Expense Report - {month}", ln=1, align="C")

    pdf.set_font("Arial", size=12)
    pdf.ln(5)

    # TABLE HEADER
    pdf.cell(40, 8, "Date", 1)
    pdf.cell(60, 8, "Title", 1)
    pdf.cell(40, 8, "Category", 1)
    pdf.cell(30, 8, "Amount", 1)
    pdf.ln()

    # TABLE ROWS
    for e in qs:
        pdf.cell(40, 8, e.date.strftime("%Y-%m-%d"), 1)
        pdf.cell(60, 8, e.title[:30], 1)
        pdf.cell(40, 8, e.category, 1)
        pdf.cell(30, 8, str(e.amount), 1)
        pdf.ln()

    pdf.ln(5)
    pdf.set_font("Arial", "B", 12)
    pdf.cell(0, 10, f"Total: ₹{total}", ln=1, align="R")

    pdf_output = pdf.output(dest="S").encode("latin-1")
    response = HttpResponse(pdf_output, content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="expense_{month}.pdf"'
    return response



class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.all().order_by("date")
    serializer_class = EventSerializer



class IsStaffOrReadOnly(permissions.BasePermission):
    """
    Allow only staff (uploaded_by) or admin to create/delete.
    Everyone can read (list/download) if visibility permits — example simple version.
    """

    def has_permission(self, request, view):
        # Allow SAFE_METHODS to everyone (list, retrieve)
        if request.method in permissions.SAFE_METHODS:
            return True
        # For write actions require authenticated user and staff role (simplified)
        return request.user and request.user.is_authenticated and getattr(request.user, "is_staff", False)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        # only uploader or superuser can edit/delete
        return request.user.is_superuser or (obj.uploaded_by and obj.uploaded_by.email == getattr(request.user, "email", None))

class StudyMaterialViewSet(viewsets.ModelViewSet):
    queryset = StudyMaterial.objects.all().order_by('-uploaded_at')
    serializer_class = StudyMaterialSerializer
    permission_classes = [permissions.AllowAny]   # IMPORTANT

    def create(self, request, *args, **kwargs):
        """
        Custom create to handle file uploads safely.
        """
        file = request.FILES.get("file")

        if not file:
            return Response({"error": "File is required"}, status=400)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        serializer.save(file=file)

        return Response(serializer.data, status=201)
    
    
    
    
    
def last_n_months_labels(n, end_date=None):
    if end_date is None:
        end_date = timezone.localdate()

    months = []
    year = end_date.year
    month = end_date.month

    for i in range(n - 1, -1, -1):
        m = month - i
        y = year

        while m <= 0:
            m += 12
            y -= 1

        months.append(f"{y:04d}-{m:02d}")

    return months


# -------------------------
# MERGED DASHBOARD API
# -------------------------
class DashboardAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, format=None):
        today = timezone.localdate()

        # ---------------------------
        # 1. TOP CARDS & ALERTS
        # ---------------------------
        total_students = Student.objects.count()
        total_courses = Course.objects.count()
        active_students = Student.objects.filter(status="Active").count() if hasattr(Student, 'status') else total_students
        
        todays_followups = Followup.objects.filter(followup_date=today, status="Pending").count()
        pending_fees = Student.objects.aggregate(total_due=Sum('dueAmount'))['total_due'] or 0
        
        # New Admissions (Current Month)
        new_admissions_month = Student.objects.filter(
            enrollDate__year=today.year, enrollDate__month=today.month
        ).count()
        
        # Fees Collected (Current Month)
        # Note: In Student model, payments are in JSONField 'payments'. We need to iterate or use a better structure.
        # For now, let's sum up from students who enrolled this month as a proxy or if you have a Payment model.
        # Since there's no Payment model, we check the JSON payments.
        fees_collected_month = 0
        all_students = Student.objects.all()
        for s in all_students:
            for p in s.payments:
                p_date = p.get('date')
                if p_date and p_date.startswith(f"{today.year}-{str(today.month).zfill(2)}"):
                    fees_collected_month += p.get('amount', 0)

        # Attendance Today (%)
        total_marked = Attendance.objects.filter(date=today).count()
        present_count = Attendance.objects.filter(date=today, status="Present").count()
        attendance_today = round((present_count / total_marked * 100), 1) if total_marked > 0 else 0

        # Alerts
        # 1. Fees Due Today (using dob as placeholder or if you have a due_date field)
        # Let's assume students with pending fees are "due" for the sake of the dashboard demo.
        fees_due_today = Student.objects.filter(dueAmount__gt=0).count()
        followup_alerts = todays_followups
        low_attendance_alerts = Student.objects.annotate(
            att_count=Count('attendance', filter=models.Q(attendance__status="Absent"))
        ).filter(att_count__gt=3).count()

        # ---------------------------
        # 2. ENQUIRY TREND - LAST 7 DAYS
        # ---------------------------
        last_7 = []
        for i in range(6, -1, -1):
            d = today - timedelta(days=i)
            cnt = Enquiry.objects.filter(created_at__date=d).count()
            last_7.append({"date": d.strftime("%Y-%m-%d"), "count": cnt})

        # ---------------------------
        # 3. COURSE WISE ENQUIRIES (Pie chart)
        # ---------------------------
        course_counts_qs = (
            Enquiry.objects
            .values("course_interested__courseName")
            .annotate(count=Count("id"))
            .order_by("-count")
        )
        course_counts = [
            {
                "name": item["course_interested__courseName"] or "Unknown",
                "value": item["count"]
            }
            for item in course_counts_qs
        ]

        # ---------------------------
        # 4. REVENUE & EXPENSE (Bar chart)
        # ---------------------------
        months = []
        revenue_series = []
        expense_series = []

        for i in range(5, -1, -1):
            date = today - timedelta(days=30 * i)
            y, m = date.year, date.month

            rev = Student.objects.filter(
                enrollDate__year=y, enrollDate__month=m
            ).aggregate(total=Sum("amountPaid"))["total"] or 0

            exp = Expense.objects.filter(
                date__year=y, date__month=m
            ).aggregate(total=Sum("amount"))["total"] or 0

            months.append(f"{y}-{str(m).zfill(2)}")
            revenue_series.append(float(rev))
            expense_series.append(float(exp))

        # ---------------------------
        # 5. MONTHLY STUDENTS (NEW)
        # ---------------------------
        last6months = last_n_months_labels(6)

        enrolled_qs = (
            Student.objects
            .filter(enrollDate__isnull=False)
            .annotate(month=TruncMonth("enrollDate"))
            .values("month")
            .annotate(count=Count("id"))
        )

        enrolled_map = {
            f"{row['month'].year}-{str(row['month'].month).zfill(2)}": row["count"]
            for row in enrolled_qs
            if row["month"]
        }

        monthly_students = [
            {"month": m, "count": enrolled_map.get(m, 0)}
            for m in last6months
        ]

        # ---------------------------
        # 6. GENDER COUNTS (NEW)
        # ---------------------------
        gender_counts_raw = Student.objects.values("gender").annotate(count=Count("id"))

        gender_counts = {"male": 0, "female": 0, "other": 0}

        for row in gender_counts_raw:
            g = (row["gender"] or "").lower()
            c = row["count"]

            if g in ["male", "m"]:
                gender_counts["male"] += c
            elif g in ["female", "f"]:
                gender_counts["female"] += c
            else:
                gender_counts["other"] += c

        # ---------------------------
        # 7. COURSE POPULARITY (NEW)
        # ---------------------------
        course_pop_qs = (
            Student.objects
            .values("course")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        course_popularity = [
            {"course": row["course"] or "Unknown", "count": row["count"]}
            for row in course_pop_qs
        ]

        # ---------------------------
        # ⭐ MERGED FINAL RESPONSE
        # ---------------------------
        data = {
            "cards": {
                "total_students": total_students,
                "total_courses": total_courses,
                "active_students": active_students,
                "todays_followups": todays_followups,
                "pending_fees": float(pending_fees),
                "attendance_today": attendance_today,
                "new_admissions_month": new_admissions_month,
                "fees_collected_month": fees_collected_month,
                "fees_due_today": fees_due_today,
                "followup_alerts": followup_alerts,
                "low_attendance_alerts": low_attendance_alerts,
            },
            "enquiry_trend": last_7,
            "course_counts": course_counts,
            "months": months,
            "revenue_series": revenue_series,
            "expense_series": expense_series,
            "monthly_students": monthly_students,
            "course_wise_enquiries": course_counts,
            "gender_counts": gender_counts,
            "course_popularity": course_popularity,
        }
        return Response(data)
    
    
    
from datetime import date
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Attendance
from .serializers import AttendanceSerializer

@api_view(['GET'])
def student_attendance(request):
    student_id = request.GET.get("student")
    today = date.today()   # 👈 current date (2025)

    attendance = Attendance.objects.filter(
        student_id=student_id,
        date__year=today.year   # 👈 ONLY CURRENT YEAR
    ).order_by("-date")

    serializer = AttendanceSerializer(attendance, many=True)
    return Response(serializer.data)
