from rest_framework import serializers

from appointments.models import Appointment, DoctorAvailability
from appointments.services import book_appointment


class DoctorAvailabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = DoctorAvailability
        fields = ("id", "doctor", "weekday", "start_time", "end_time", "slot_minutes", "is_active")
        read_only_fields = ("id", "doctor")


class AppointmentSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source="doctor.user.get_full_name", read_only=True)
    patient_name = serializers.CharField(source="patient.user.get_full_name", read_only=True)
    patient_code = serializers.CharField(source="patient.patient_code", read_only=True)
    hospital_name = serializers.CharField(source="hospital.name", read_only=True)

    class Meta:
        model = Appointment
        fields = (
            "id",
            "patient",
            "patient_code",
            "patient_name",
            "doctor",
            "doctor_name",
            "hospital",
            "hospital_name",
            "starts_at",
            "ends_at",
            "status",
            "reason",
            "notes",
        )
        read_only_fields = ("id", "ends_at", "status", "patient")


class AppointmentCreateSerializer(serializers.Serializer):
    doctor = serializers.UUIDField()
    starts_at = serializers.DateTimeField()
    reason = serializers.CharField(required=False, allow_blank=True)

    def create(self, validated_data):
        from doctors.models import DoctorProfile

        doctor = DoctorProfile.objects.select_related("hospital", "user").get(id=validated_data["doctor"])
        patient = self.context["request"].user.patient_profile
        return book_appointment(
            patient=patient,
            doctor=doctor,
            starts_at=validated_data["starts_at"],
            reason=validated_data.get("reason", ""),
        )
