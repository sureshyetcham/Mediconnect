from django.db import models

from common.models import UUIDModel


class Consultation(UUIDModel):
    """One clinical encounter entered by a doctor. Forms the patient's medical timeline."""

    patient = models.ForeignKey("patients.PatientProfile", on_delete=models.CASCADE, related_name="consultations")
    doctor = models.ForeignKey("doctors.DoctorProfile", on_delete=models.CASCADE, related_name="consultations")
    appointment = models.ForeignKey(
        "appointments.Appointment", on_delete=models.SET_NULL, null=True, blank=True, related_name="consultations"
    )
    occurred_at = models.DateTimeField()
    symptoms = models.TextField(blank=True)
    diagnosis = models.TextField(blank=True)
    treatment_notes = models.TextField(blank=True)
    follow_up_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-occurred_at"]
        indexes = [models.Index(fields=["patient", "-occurred_at"])]

    def __str__(self):
        return f"Consultation {self.id} - {self.patient}"
