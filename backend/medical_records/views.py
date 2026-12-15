from django.utils import timezone
from rest_framework import generics
from rest_framework.exceptions import NotFound, PermissionDenied

from common.audit import write_access_log
from common.models import AccessLog
from common.permissions import doctor_has_relationship
from medical_records.models import Consultation
from medical_records.serializers import ConsultationSerializer
from patients.models import PatientProfile


class ConsultationListCreateView(generics.ListCreateAPIView):
    """GET ?patient=<id>  -> a patient's medical timeline (own records, or a doctor
    who shares an appointment with that patient).
    POST -> a doctor adds a new consultation entry."""

    serializer_class = ConsultationSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Consultation.objects.select_related("patient__user", "doctor__user")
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
                raise PermissionDenied("You do not have access to this patient's records.")
            write_access_log(
                actor=user,
                action=AccessLog.Action.VIEW,
                resource_type="consultation_list",
                patient_user=patient.user,
            )
            return qs.filter(patient=patient)

        if user.is_staff:
            return qs
        return qs.none()

    def perform_create(self, serializer):
        if self.request.user.role != "doctor":
            raise PermissionDenied("Only doctors can add consultations.")
        doctor = self.request.user.doctor_profile
        patient = serializer.validated_data["patient"]
        if not doctor_has_relationship(self.request.user, patient):
            raise PermissionDenied("You need an appointment with this patient before adding a consultation.")
        obj = serializer.save(doctor=doctor, occurred_at=serializer.validated_data.get("occurred_at") or timezone.now())
        write_access_log(
            actor=self.request.user,
            action=AccessLog.Action.CREATE,
            resource_type="consultation",
            resource_id=obj.id,
            patient_user=patient.user,
        )
