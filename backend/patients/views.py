from rest_framework import generics, permissions
from rest_framework.exceptions import NotFound, PermissionDenied

from common.audit import write_access_log
from common.models import AccessLog
from common.permissions import doctor_has_relationship
from patients.models import PatientProfile
from patients.serializers import PatientProfileSerializer, PatientSummarySerializer


class MyPatientProfileView(generics.RetrieveUpdateAPIView):
    """The logged-in patient's own profile (health details, blood group, etc.)."""

    serializer_class = PatientProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        if self.request.user.role != "patient":
            raise PermissionDenied("Only patients can access this profile endpoint.")
        obj, _ = PatientProfile.objects.get_or_create(user=self.request.user)
        return obj


class PatientProfileDetailView(generics.RetrieveAPIView):
    """A doctor may view a patient's profile once they share an appointment."""

    serializer_class = PatientProfileSerializer
    queryset = PatientProfile.objects.select_related("user")
    lookup_field = "id"

    def retrieve(self, request, *args, **kwargs):
        obj = self.get_object()
        user = request.user
        is_owner = user.role == "patient" and obj.user_id == user.id
        if not (is_owner or user.is_staff):
            if user.role != "doctor" or not doctor_has_relationship(user, obj):
                raise PermissionDenied("You do not have access to this patient's record.")
            write_access_log(
                actor=user,
                action=AccessLog.Action.VIEW,
                resource_type="patient_profile",
                resource_id=obj.id,
                patient_user=obj.user,
            )
        return super().retrieve(request, *args, **kwargs)


class PatientLookupByCodeView(generics.RetrieveAPIView):
    """Doctors use this to find a patient by their patient code (e.g. before booking)."""

    serializer_class = PatientSummarySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        code = self.kwargs["code"].upper()
        try:
            return PatientProfile.objects.select_related("user").get(patient_code=code)
        except PatientProfile.DoesNotExist:
            raise NotFound("No patient found with that code.")
