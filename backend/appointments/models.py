from django.db import models

from common.models import UUIDModel


class DoctorAvailability(UUIDModel):
    doctor = models.ForeignKey("doctors.DoctorProfile", on_delete=models.CASCADE, related_name="availability")
    weekday = models.PositiveSmallIntegerField(help_text="0=Monday ... 6=Sunday")
    start_time = models.TimeField()
    end_time = models.TimeField()
    slot_minutes = models.PositiveSmallIntegerField(default=20)
    is_active = models.BooleanField(default=True)

    class Meta:
        constraints = [
            models.CheckConstraint(check=models.Q(end_time__gt=models.F("start_time")), name="avail_end_after_start"),
            models.CheckConstraint(check=models.Q(weekday__gte=0, weekday__lte=6), name="avail_weekday_range"),
        ]
        unique_together = ("doctor", "weekday", "start_time", "end_time")
        ordering = ["weekday", "start_time"]


class Appointment(UUIDModel):
    class Status(models.TextChoices):
        BOOKED = "booked", "Booked"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    patient = models.ForeignKey("patients.PatientProfile", on_delete=models.CASCADE, related_name="appointments")
    doctor = models.ForeignKey("doctors.DoctorProfile", on_delete=models.CASCADE, related_name="appointments")
    hospital = models.ForeignKey("hospitals.Hospital", on_delete=models.SET_NULL, null=True, blank=True)
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.BOOKED)
    reason = models.CharField(max_length=255, blank=True)
    notes = models.TextField(blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-starts_at"]
        constraints = [
            models.CheckConstraint(check=models.Q(ends_at__gt=models.F("starts_at")), name="appt_end_after_start"),
            models.UniqueConstraint(
                fields=["doctor", "starts_at"],
                condition=~models.Q(status="cancelled"),
                name="uniq_active_doctor_slot",
            ),
        ]
        indexes = [
            models.Index(fields=["doctor", "starts_at"]),
            models.Index(fields=["patient", "starts_at"]),
        ]
