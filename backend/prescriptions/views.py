from rest_framework import generics
from rest_framework.exceptions import NotFound, PermissionDenied

from common.permissions import doctor_has_relationship
from patients.models import PatientProfile
from prescriptions.models import Prescription
from prescriptions.serializers import PrescriptionSerializer


class PrescriptionListCreateView(generics.ListCreateAPIView):
    """GET ?patient=<id> -> a patient's prescriptions (own, or a doctor with an
    appointment relationship). POST -> a doctor writes a new prescription."""

    serializer_class = PrescriptionSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Prescription.objects.select_related("patient__user", "doctor__user").prefetch_related("items")
        patient_id = self.request.query_params.get("patient")

        if user.role == "patient":
            return qs.filter(patient__user=user)

        if user.role == "doctor":
            if not patient_id:
                return qs.filter(doctor__user=user)
            try:
                patient = PatientProfile.objects.get(id=patient_id)
            except PatientProfile.DoesNotExist:
                raise NotFound("Patient not found.")
            if not doctor_has_relationship(user, patient):
                raise PermissionDenied("You do not have access to this patient's prescriptions.")
            return qs.filter(patient=patient)

        if user.is_staff:
            return qs
        return qs.none()

    def perform_create(self, serializer):
        if self.request.user.role != "doctor":
            raise PermissionDenied("Only doctors can create prescriptions.")
        patient = serializer.validated_data["patient"]
        if not doctor_has_relationship(self.request.user, patient):
            raise PermissionDenied("You need an appointment with this patient before prescribing.")
        serializer.save()
