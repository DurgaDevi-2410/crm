from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from datetime import timedelta
from django.utils import timezone
from django.db.models import Count, Sum

class Course(models.Model):
    courseName = models.CharField(max_length=100)
    duration = models.CharField(max_length=50)
    fees = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField()
    mode = models.CharField(max_length=20, choices=[
        ('Online', 'Online'),
        ('Offline', 'Offline'),
    ])
    trainer = models.CharField(max_length=100)

    def __str__(self):
        return self.courseName


from django.db import models
from decimal import Decimal

from django.db import models
from decimal import Decimal

class Student(models.Model):
    studentID = models.CharField(max_length=20, unique=True)
    studentName = models.CharField(max_length=100)
    gender = models.CharField(max_length=10)
    dob = models.DateField()

    photo = models.ImageField(upload_to='photos/', null=True, blank=True)

    contact = models.CharField(max_length=15)
    email = models.EmailField()

    address = models.TextField(blank=True)
    city = models.CharField(max_length=50, blank=True)
    state = models.CharField(max_length=50, blank=True)
    pincode = models.CharField(max_length=10, blank=True)

    course = models.CharField(max_length=100)
    batch = models.CharField(max_length=50)
    enrollDate = models.DateField(blank=True, null=True)

    previousEducation = models.CharField(max_length=100, blank=True)
    feePlan = models.CharField(max_length=50, blank=True)
    package = models.CharField(max_length=50, blank=True)

    # ✅ NEW FIELD – Full-Time / Part-Time
    STUDENT_TYPE_CHOICES = [
        ("Full-Time", "Full-Time"),
        ("Part-Time", "Part-Time"),
    ]

    studentType = models.CharField(
        max_length=20,
        choices=STUDENT_TYPE_CHOICES,
        default="Full-Time"
    )

    totalFee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    amountPaid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    dueAmount = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    payments = models.JSONField(default=list, blank=True)

    paymentStatus = models.CharField(max_length=20, blank=True)

    idProof = models.FileField(upload_to='idproofs/', null=True, blank=True)
    resume = models.FileField(upload_to='resumes/', null=True, blank=True)

    leadSource = models.CharField(max_length=50, blank=True)
    counselor = models.CharField(max_length=50, blank=True)

    # Course progress
    courseCompletedStatus = models.CharField(
        max_length=20,
        blank=True,
        default="Not Started"
    )

    def save(self, *args, **kwargs):
        self.dueAmount = max(
            Decimal(self.totalFee) - Decimal(self.amountPaid),
            Decimal(0)
        )
        self.paymentStatus = "Paid" if self.dueAmount == 0 else "Pending"
        super().save(*args, **kwargs)

    def __str__(self):
        return self.studentName



class Staff(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15)
    address = models.TextField(blank=True)
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, blank=True)
    photo = models.ImageField(upload_to='staff_photos/', null=True, blank=True)

    role = models.CharField(max_length=100)
    expertise = models.CharField(max_length=100, blank=True)
    joiningDate = models.DateField()
    status = models.CharField(max_length=20, default='Active')

    salary = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    paymentType = models.CharField(max_length=50, blank=True)
    bankName = models.CharField(max_length=100, blank=True)
    accountNumber = models.CharField(max_length=30, blank=True)
    ifscCode = models.CharField(max_length=20, blank=True)
    
    
    password = models.CharField(max_length=255) 

    def __str__(self):
        return self.name

class Attendance(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    course = models.CharField(max_length=100, default="")
    date = models.DateField()
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    working_hours = models.CharField(max_length=20, blank=True)
    status = models.CharField(
        max_length=10,
        choices=[("Present","Present"),("Absent","Absent"),("Leave","Leave")],
        default="Absent"
    )
    note = models.TextField(blank=True)



class StaffAttendance(models.Model):
    STATUS_CHOICES = [
        ("Present", "Present"),
        ("Absent", "Absent"),
        ("Leave", "Leave"),
    ]

    staff = models.ForeignKey(Staff, on_delete=models.CASCADE)
    date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="Absent")
    note = models.TextField(blank=True, null=True)

    class Meta:
        unique_together = ("staff", "date")

    def __str__(self):
        return f"{self.staff.name} - {self.date}"



class Enquiry(models.Model):
    name = models.CharField(max_length=200)
    phone = models.CharField(max_length=15)
    email = models.EmailField(blank=True, null=True)
    course_interested = models.ForeignKey(Course, on_delete=models.SET_NULL, null=True)

    source = models.CharField(max_length=50, default="Walk-in")
    status = models.CharField(max_length=50, default="New")
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name
    
    
class Followup(models.Model):
    enquiry = models.ForeignKey(Enquiry, on_delete=models.CASCADE)
    followup_date = models.DateField()
    response = models.TextField(null=True, blank=True)
    next_followup_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=50, default="Pending")
    staff = models.ForeignKey("Staff", on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Follow-up for {self.enquiry.name}"





class ExpenseCategory(models.TextChoices):
    RENT = "Rent", "Rent"
    SALARY = "Salary", "Salary"
    ELECTRICITY = "Electricity", "Electricity"
    MAINTENANCE = "Maintenance", "Maintenance"
    MISC = "Misc", "Miscellaneous"

class Expense(models.Model):
    category = models.CharField(max_length=50, choices=ExpenseCategory.choices)
    title = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    date = models.DateField()  # date of expense
    note = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey("Staff", on_delete=models.SET_NULL, null=True, blank=True)  # optional

    def __str__(self):
        return f"{self.title} - {self.category} - {self.amount}"
    
    
    
    
class Event(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    date = models.DateField()
    start_time = models.TimeField(blank=True, null=True)
    end_time = models.TimeField(blank=True, null=True)
    event_type = models.CharField(max_length=100, default="General")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title




class StudyMaterial(models.Model):
    VISIBILITY_CHOICES = [
        ("all", "All"),
        ("students", "Students"),
        ("staff", "Staff"),
    ]

    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    file = models.FileField(upload_to="study_materials/")
    course = models.ForeignKey("Course", on_delete=models.SET_NULL, null=True, blank=True)
    uploaded_by = models.ForeignKey("Staff", on_delete=models.SET_NULL, null=True, blank=True)
    visibility = models.CharField(max_length=20, choices=VISIBILITY_CHOICES, default="all")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
    
    
    
