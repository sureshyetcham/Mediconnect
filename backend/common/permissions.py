from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Django admin / superuser accounts (created via createsuperuser)."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class IsPatient(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "patient")


class IsDoctor(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "doctor")


def doctor_has_relationship(doctor_user, patient_profile):
    """Return True if a doctor is allowed to view/add records for a patient.

    Simplified access-control rule for this trimmed-down project: a doctor
    may access a patient's records once there is at least one appointment
    (of any status) between them. This keeps the "who can see what" logic
    easy to explain in a viva while still enforcing real access control
    instead of letting any doctor browse any patient's data.
    """
    from appointments.models import Appointment

    return Appointment.objects.filter(doctor__user=doctor_user, patient=patient_profile).exists()
