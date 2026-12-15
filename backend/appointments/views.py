from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from appointments.models import Appointment, DoctorAvailability
from appointments.serializers import AppointmentCreateSerializer, AppointmentSerializer, DoctorAvailabilitySerializer
from common.audit import write_access_log
from common.models import AccessLog


class AvailabilityListCreateView(generics.ListCreateAPIView):
    """GET ?doctor=<id> -> public list of a doctor's weekly slots (used when booking).
    POST -> a doctor creates their own availability window."""

    serializer_class = DoctorAvailabilitySerializer

    def get_queryset(self):
        qs = DoctorAvailability.objects.select_related("doctor")
        doctor_id = self.request.query_params.get("doctor")
        if doctor_id:
            return qs.filter(doctor_id=doctor_id, is_active=True)
        if self.request.user.role == "doctor":
            return qs.filter(doctor__user=self.request.user)
        return qs.none()

    def perform_create(self, serializer):
        if self.request.user.role != "doctor":
            raise PermissionDenied("Only doctors can set their own availability.")
        serializer.save(doctor=self.request.user.doctor_profile)


class AppointmentListCreateView(generics.ListCreateAPIView):
    def get_serializer_class(self):
        if self.request.method == "POST":
            return AppointmentCreateSerializer
        return AppointmentSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Appointment.objects.select_related("patient__user", "doctor__user", "hospital")
        if user.role == "patient":
            return qs.filter(patient__user=user)
        if user.role == "doctor":
            return qs.filter(doctor__user=user)
        if user.is_staff:
            return qs
        return qs.none()

    def create(self, request, *args, **kwargs):
        if request.user.role != "patient":
            raise PermissionDenied("Only patients can book appointments.")
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        appt = serializer.save()
        write_access_log(
            actor=request.user,
            action=AccessLog.Action.BOOK,
            resource_type="appointment",
            resource_id=appt.id,
            patient_user=request.user,
        )
        return Response(AppointmentSerializer(appt).data, status=status.HTTP_201_CREATED)


class AppointmentActionView(APIView):
    """POST {"action": "cancel"} or {"action": "complete"}"""

    def post(self, request, pk):
        action = request.data.get("action")
        try:
            appt = Appointment.objects.select_related("patient__user", "doctor__user").get(pk=pk)
        except Appointment.DoesNotExist:
            return Response({"detail": "Appointment not found."}, status=status.HTTP_404_NOT_FOUND)

        user = request.user
        is_party = user in (appt.patient.user, appt.doctor.user) or user.is_staff
        if not is_party:
            raise PermissionDenied("This is not your appointment.")

        if action == "cancel":
            appt.status = Appointment.Status.CANCELLED
            appt.cancelled_at = timezone.now()
            appt.save(update_fields=["status", "cancelled_at", "updated_at"])
            write_access_log(
                actor=user,
                action=AccessLog.Action.CANCEL,
                resource_type="appointment",
                resource_id=appt.id,
                patient_user=appt.patient.user,
            )
            return Response(AppointmentSerializer(appt).data)

        if action == "complete" and (user.role == "doctor" or user.is_staff):
            appt.status = Appointment.Status.COMPLETED
            appt.save(update_fields=["status", "updated_at"])
            return Response(AppointmentSerializer(appt).data)

        raise PermissionDenied("Unsupported action.")
