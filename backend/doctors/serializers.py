from rest_framework import serializers

from doctors.models import DoctorProfile, Specialization


class SpecializationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Specialization
        fields = ("id", "name", "slug")


class DoctorProfileSerializer(serializers.ModelSerializer):
    """Full read/write shape used by the logged-in doctor to edit their own profile."""

    email = serializers.EmailField(source="user.email", read_only=True)
    first_name = serializers.CharField(source="user.first_name")
    last_name = serializers.CharField(source="user.last_name")
    phone = serializers.CharField(source="user.phone", required=False, allow_blank=True)
    city = serializers.CharField(source="user.city", required=False, allow_blank=True)
    specializations = SpecializationSerializer(many=True, read_only=True)
    specialization_ids = serializers.PrimaryKeyRelatedField(
        queryset=Specialization.objects.all(),
        many=True,
        write_only=True,
        source="specializations",
        required=False,
    )
    hospital_name = serializers.CharField(source="hospital.name", read_only=True)

    class Meta:
        model = DoctorProfile
        fields = (
            "id",
            "email",
            "first_name",
            "last_name",
            "phone",
            "city",
            "registration_number",
            "qualifications",
            "years_of_experience",
            "bio",
            "consultation_fee",
            "hospital",
            "hospital_name",
            "specializations",
            "specialization_ids",
            "is_accepting_patients",
        )

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        specs = validated_data.pop("specializations", None)
        for attr, value in user_data.items():
            setattr(instance.user, attr, value)
        instance.user.save()
        instance = super().update(instance, validated_data)
        if specs is not None:
            instance.specializations.set(specs)
        return instance


class DoctorSearchSerializer(serializers.ModelSerializer):
    """Read-only shape used everywhere else (patients searching for a doctor)."""

    name = serializers.SerializerMethodField()
    city = serializers.CharField(source="user.city")
    specializations = SpecializationSerializer(many=True, read_only=True)
    hospital_name = serializers.CharField(source="hospital.name", read_only=True)

    class Meta:
        model = DoctorProfile
        fields = (
            "id",
            "name",
            "city",
            "years_of_experience",
            "specializations",
            "hospital",
            "hospital_name",
            "consultation_fee",
            "is_accepting_patients",
            "bio",
        )

    def get_name(self, obj):
        return obj.user.get_full_name() or obj.user.email
