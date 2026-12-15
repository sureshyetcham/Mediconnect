from django.db import models

from common.models import UUIDModel


class Prescription(UUIDModel):
    patient = models.ForeignKey("patients.PatientProfile", on_delete=models.CASCADE, related_name="prescriptions")
    doctor = models.ForeignKey("doctors.DoctorProfile", on_delete=models.CASCADE, related_name="prescriptions")
    consultation = models.ForeignKey(
        "medical_records.Consultation",
        on_delete=models.CASCADE,
        related_name="prescriptions",
        null=True,
        blank=True,
    )
    notes = models.TextField(blank=True)
    valid_until = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Prescription {self.id} - {self.patient}"


class PrescriptionItem(UUIDModel):
    prescription = models.ForeignKey(Prescription, on_delete=models.CASCADE, related_name="items")
    medication_name = models.CharField(max_length=180)
    dosage = models.CharField(max_length=80)
    frequency = models.CharField(max_length=80)
    duration = models.CharField(max_length=80, blank=True)
    instructions = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return self.medication_name
