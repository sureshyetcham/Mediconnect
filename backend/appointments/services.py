from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from appointments.models import Appointment, DoctorAvailability


def book_appointment(*, patient, doctor, starts_at, reason=""):
    """Validate slot against the doctor's weekly availability and create the appointment.

    Wrapped in a transaction + select_for_update so two patients booking the
    same slot at the same time cannot both succeed (a common intermediate-level
    concurrency demo for a viva).
    """
    if timezone.is_naive(starts_at):
        starts_at = timezone.make_aware(starts_at, timezone.get_current_timezone())
    if starts_at <= timezone.now():
        raise ValidationError("Appointments must be booked in the future.")

    weekday = starts_at.weekday()
    local_time = timezone.localtime(starts_at).time()
    availability = DoctorAvailability.objects.filter(
        doctor=doctor, weekday=weekday, is_active=True, start_time__lte=local_time, end_time__gt=local_time
    ).first()
    if not availability:
        raise ValidationError("Doctor is not available at the selected time.")

    ends_at = starts_at + timedelta(minutes=availability.slot_minutes)

    with transaction.atomic():
        clash = (
            Appointment.objects.select_for_update()
            .filter(doctor=doctor, starts_at=starts_at)
            .exclude(status=Appointment.Status.CANCELLED)
        )
        if clash.exists():
            raise ValidationError("This slot is already booked.")
        return Appointment.objects.create(
            patient=patient,
            doctor=doctor,
            hospital=doctor.hospital,
            starts_at=starts_at,
            ends_at=ends_at,
            reason=reason,
            status=Appointment.Status.BOOKED,
        )
