from rest_framework import serializers

from hospitals.models import Hospital


class HospitalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hospital
        fields = ("id", "name", "phone", "email", "city", "address_line", "description")
        read_only_fields = ("id",)
