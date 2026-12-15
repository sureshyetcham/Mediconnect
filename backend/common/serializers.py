from rest_framework import serializers

from common.models import AccessLog


class AccessLogSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.get_full_name", read_only=True)
    actor_email = serializers.EmailField(source="actor.email", read_only=True)

    class Meta:
        model = AccessLog
        fields = (
            "id",
            "actor",
            "actor_name",
            "actor_email",
            "patient_user",
            "action",
            "resource_type",
            "resource_id",
            "created_at",
        )
        read_only_fields = fields
