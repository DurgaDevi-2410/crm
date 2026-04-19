from rest_framework import serializers
from .models import Student, Course, Staff, Attendance, StaffAttendance, Enquiry, Followup, Expense, Event, StudyMaterial

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = '__all__'


class StaffSerializer(serializers.ModelSerializer):
    class Meta:
        model = Staff
        fields = '__all__'


class AttendanceSerializer(serializers.ModelSerializer):
    studentName = serializers.CharField(source='student.studentName', read_only=True)
    courseName = serializers.CharField(source='course.courseName', read_only=True)

    class Meta:
        model = Attendance
        fields = '__all__'


class StudentSerializer(serializers.ModelSerializer):
    attendance = AttendanceSerializer(many=True, read_only=True, source='attendance_set')
    class Meta:
        model = Student
        fields = '__all__'


class StaffAttendanceSerializer(serializers.ModelSerializer):
    staffId = serializers.IntegerField(source='staff.id', read_only=True)
    staffName = serializers.CharField(source='staff.name', read_only=True)

    class Meta:
        model = StaffAttendance
        fields = '__all__'



class StaffSerializer(serializers.ModelSerializer):
    class Meta:
        model = Staff
        fields = "__all__"



class EnquirySerializer(serializers.ModelSerializer):
    course_name = serializers.CharField(
        source="course_interested.courseName",
        read_only=True
    )

    class Meta:
        model = Enquiry
        fields = "__all__"



class FollowupSerializer(serializers.ModelSerializer):
    enquiry_name = serializers.CharField(source="enquiry.name", read_only=True)
    staff_name = serializers.CharField(source="staff.name", read_only=True)

    class Meta:
        model = Followup
        fields = "__all__"
        
        
class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = "__all__"
        
        
class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = "__all__"




class StudyMaterialSerializer(serializers.ModelSerializer):
    course_name = serializers.CharField(source="course.courseName", read_only=True)
    file_url = serializers.SerializerMethodField()

    def get_file_url(self, obj):
        if obj.file:
            return obj.file.url
        return None

    class Meta:
        model = StudyMaterial
        fields = "__all__"
