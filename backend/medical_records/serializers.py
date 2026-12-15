from rest_framework import serializers

from medical_records.models import Consultation


class ConsultationSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source="doctor.user.get_full_name", read_only=True)
    patient_code = serializers.CharField(source="patient.patient_code", read_only=True)

    class Meta:
        model = Consultation
        fields = (
            "id",
            "patient",
            "patient_code",
            "doctor",
            "doctor_name",
            "appointment",
            "occurred_at",
            "symptoms",
            "diagnosis",
            "treatment_notes",
            "follow_up_date",
            "created_at",
        )
        read_only_fields = ("id", "doctor", "created_at")
