from rest_framework import serializers

from prescriptions.models import Prescription, PrescriptionItem


class PrescriptionItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrescriptionItem
        fields = ("id", "medication_name", "dosage", "frequency", "duration", "instructions")
        read_only_fields = ("id",)


class PrescriptionSerializer(serializers.ModelSerializer):
    items = PrescriptionItemSerializer(many=True)
    doctor_name = serializers.CharField(source="doctor.user.get_full_name", read_only=True)
    patient_code = serializers.CharField(source="patient.patient_code", read_only=True)

    class Meta:
        model = Prescription
        fields = (
            "id",
            "patient",
            "patient_code",
            "consultation",
            "notes",
            "valid_until",
            "items",
            "doctor_name",
            "created_at",
        )
        read_only_fields = ("id", "created_at", "doctor_name")

    def create(self, validated_data):
        items = validated_data.pop("items", [])
        doctor = self.context["request"].user.doctor_profile
        rx = Prescription.objects.create(doctor=doctor, **validated_data)
        for item in items:
            PrescriptionItem.objects.create(prescription=rx, **item)
        return rx
