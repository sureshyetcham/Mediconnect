from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from doctors.models import DoctorProfile, Specialization
from doctors.serializers import DoctorProfileSerializer, DoctorSearchSerializer, SpecializationSerializer


class SpecializationListView(generics.ListAPIView):
    queryset = Specialization.objects.all().order_by("name")
    serializer_class = SpecializationSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class MyDoctorProfileView(generics.RetrieveUpdateAPIView):
    """The logged-in doctor's own profile."""

    serializer_class = DoctorProfileSerializer

    def get_object(self):
        if self.request.user.role != "doctor":
            raise PermissionDenied("Only doctors can access this profile.")
        obj, _ = DoctorProfile.objects.get_or_create(user=self.request.user)
        return obj


class DoctorListView(generics.ListAPIView):
    """Public doctor directory - patients search/filter by city, specialization, hospital."""

    serializer_class = DoctorSearchSerializer
    permission_classes = [permissions.AllowAny]
    search_fields = ["user__first_name", "user__last_name", "user__city", "specializations__name", "hospital__name"]
    filterset_fields = ["user__city", "hospital", "is_accepting_patients"]

    def get_queryset(self):
        qs = DoctorProfile.objects.select_related("user", "hospital").prefetch_related("specializations")
        spec = self.request.query_params.get("specialization")
        if spec:
            qs = qs.filter(specializations__slug=spec)
        return qs.distinct()


class DoctorDetailView(generics.RetrieveAPIView):
    serializer_class = DoctorSearchSerializer
    permission_classes = [permissions.AllowAny]
    queryset = DoctorProfile.objects.select_related("user", "hospital").prefetch_related("specializations")
