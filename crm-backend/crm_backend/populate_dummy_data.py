import os
import django
import random
from datetime import date, timedelta

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'crm_backend.settings')
django.setup()

from api.models import Course, Student, Staff, Expense, ExpenseCategory

def populate():
    print("Populating dummy data...")

    # 1. Create Courses
    courses_data = [
        {"name": "Full Stack Development", "duration": "6 Months", "fees": 50000, "trainer": "Arun Kumar"},
        {"name": "Data Science & AI", "duration": "4 Months", "fees": 45000, "trainer": "Priya Sharma"},
        {"name": "Digital Marketing", "duration": "3 Months", "fees": 25000, "trainer": "Suresh Raina"},
        {"name": "UI/UX Design", "duration": "3 Months", "fees": 30000, "trainer": "Deepa Devi"},
    ]

    for c in courses_data:
        Course.objects.get_or_create(
            courseName=c["name"],
            defaults={
                "duration": c["duration"],
                "fees": c["fees"],
                "description": f"Learn {c['name']} from scratch with hands-on projects.",
                "mode": "Online" if random.choice([True, False]) else "Offline",
                "trainer": c["trainer"]
            }
        )

    # 2. Create Staff
    staff_roles = ["Admin", "Counselor", "Trainer", "HR"]
    for i in range(5):
        name = f"Staff Member {i+1}"
        Staff.objects.get_or_create(
            email=f"staff{i+1}@example.com",
            defaults={
                "name": name,
                "phone": f"987654321{i}",
                "role": random.choice(staff_roles),
                "joiningDate": date.today() - timedelta(days=random.randint(30, 365)),
                "status": "Active",
                "salary": random.randint(25000, 60000),
                "password": "hashed_password_placeholder"
            }
        )

    # 3. Create Students
    first_names = ["Rahul", "Suresh", "Anita", "Divya", "Karthik", "Sneha", "Vikram", "Meera", "Abhishek", "Bhavna", "Chirag", "Deepika", "Eshwar", "Farhan", "Gita", "Hari", "Indu", "Jatin", "Kavya", "Lokesh"]
    last_names = ["R", "S", "M", "N", "K", "A", "P", "G", "V", "C"]
    courses_objs = Course.objects.all()
    
    for i in range(100):
        sname = f"{random.choice(first_names)} {random.choice(last_names)}"
        course_obj = random.choice(courses_objs)
        total_fee = course_obj.fees
        paid = random.choice([0, 5000, 10000, 15000, 20000, total_fee])
        
        Student.objects.get_or_create(
            studentID=f"STU{2000+i}",
            defaults={
                "studentName": sname,
                "gender": random.choice(["Male", "Female"]),
                "dob": date(1995, 1, 1) + timedelta(days=random.randint(0, 3650)),
                "contact": f"9{random.randint(100000000, 999999999)}",
                "email": f"student_new_{i+1}@example.com",
                "course": course_obj.courseName,
                "batch": random.choice(["Morning", "Evening", "Weekend"]),
                "totalFee": total_fee,
                "amountPaid": paid,
                "dueAmount": total_fee - paid,
                "paymentStatus": "Paid" if total_fee == paid else "Pending",
                "enrollDate": date.today() - timedelta(days=random.randint(0, 120)),
                "studentType": random.choice(["Full-Time", "Part-Time"])
            }
        )

    # 4. Create Expenses
    categories = [ExpenseCategory.RENT, ExpenseCategory.SALARY, ExpenseCategory.ELECTRICITY, ExpenseCategory.MAINTENANCE, ExpenseCategory.MISC]
    titles = ["Office Rent", "Electricity Bill", "Staff Salaries", "Internet Bill", "Cleaning Services", "Office Supplies"]
    
    for i in range(15):
        Expense.objects.create(
            category=random.choice(categories),
            title=random.choice(titles),
            amount=random.randint(500, 15000),
            date=date.today() - timedelta(days=random.randint(0, 60)),
            note="Auto-generated dummy data."
        )

    # 5. Create Enquiries & Follow-ups
    print("Creating Enquiries and Follow-ups...")
    from api.models import Enquiry, Followup
    enquiry_names = ["John Doe", "Jane Smith", "Bob Martin", "Alice Wong", "Chris Evans", "Sarah Parker"]
    all_courses = Course.objects.all()
    all_staff = Staff.objects.all()

    for i in range(20):
        enq, _ = Enquiry.objects.get_or_create(
            phone=f"99887766{i:02d}",
            defaults={
                "name": random.choice(enquiry_names) + f" {i}",
                "email": f"enquiry{i}@test.com",
                "course_interested": random.choice(all_courses) if all_courses else None,
                "status": random.choice(["New", "Follow-up", "Converted", "Closed"]),
                "notes": "Interested in full-time course."
            }
        )
        
        # Create follow-up for today or tomorrow
        Followup.objects.create(
            enquiry=enq,
            followup_date=date.today() if i < 10 else (date.today() + timedelta(days=1)),
            response="Wants to join next week.",
            status="Pending",
            staff=random.choice(all_staff) if all_staff else None
        )

    # 6. Create Attendance for Today
    print("Creating Attendance records...")
    from api.models import Attendance
    all_students = Student.objects.all()
    for student in all_students[:50]: # Mark first 50 students for today
        Attendance.objects.get_or_create(
            student=student,
            date=date.today(),
            defaults={
                "course": student.course,
                "status": random.choice(["Present", "Present", "Absent"]), # 2/3 chance present
                "note": "Regular session"
            }
        )

    print("Success! Dashboard data populated.")

if __name__ == "__main__":
    populate()
