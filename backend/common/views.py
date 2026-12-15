from rest_framework import generics, permissions

from common.models import AccessLog
from common.permissions import IsAdminRole
from common.serializers import AccessLogSerializer


class MyAccessLogListView(generics.ListAPIView):
    """Each user can see the audit trail relevant to them:
    patients see who accessed their data, doctors see their own actions."""

    serializer_class = AccessLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return AccessLog.objects.select_related("actor", "patient_user")
        if user.role == "patient":
            return AccessLog.objects.filter(patient_user=user).select_related("actor")
        return AccessLog.objects.filter(actor=user).select_related("patient_user")


class AdminAccessLogListView(generics.ListAPIView):
    serializer_class = AccessLogSerializer
    permission_classes = [IsAdminRole]
    queryset = AccessLog.objects.select_related("actor", "patient_user")
