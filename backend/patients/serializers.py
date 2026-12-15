from rest_framework import serializers

from patients.models import PatientProfile


class PatientProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    first_name = serializers.CharField(source="user.first_name", required=False)
    last_name = serializers.CharField(source="user.last_name", required=False)
    phone = serializers.CharField(source="user.phone", required=False, allow_blank=True)
    city = serializers.CharField(source="user.city", required=False, allow_blank=True)

    class Meta:
        model = PatientProfile
        fields = (
            "id",
            "patient_code",
            "email",
            "first_name",
            "last_name",
            "phone",
            "city",
            "date_of_birth",
            "gender",
            "emergency_contact_name",
            "emergency_contact_phone",
            "blood_group",
            "allergies",
            "existing_conditions",
            "current_medications",
        )
        read_only_fields = ("id", "patient_code", "email")

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        for attr, value in user_data.items():
            setattr(instance.user, attr, value)
        instance.user.save()
        return super().update(instance, validated_data)


class PatientSummarySerializer(serializers.ModelSerializer):
    """Small read-only shape used by doctors when looking up a patient by code."""

    name = serializers.SerializerMethodField()
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = PatientProfile
        fields = ("id", "patient_code", "name", "email", "blood_group")

    def get_name(self, obj):
        return obj.user.get_full_name() or obj.user.email
