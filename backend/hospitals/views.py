from rest_framework import generics, permissions

from hospitals.models import Hospital
from hospitals.serializers import HospitalSerializer


class HospitalListView(generics.ListAPIView):
    """Public read-only hospital directory. Hospitals are managed via /admin/."""

    serializer_class = HospitalSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Hospital.objects.all()
    search_fields = ["name", "city"]
    filterset_fields = ["city"]


class HospitalDetailView(generics.RetrieveAPIView):
    serializer_class = HospitalSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Hospital.objects.all()
