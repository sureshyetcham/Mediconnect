from django.conf import settings
from django.db import models

from common.models import UUIDModel


class Specialization(UUIDModel):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(unique=True)

    def __str__(self):
        return self.name


class DoctorProfile(UUIDModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="doctor_profile")
    registration_number = models.CharField(max_length=64, unique=True, null=True, blank=True)
    qualifications = models.CharField(max_length=255, blank=True)
    years_of_experience = models.PositiveSmallIntegerField(default=0)
    bio = models.TextField(blank=True)
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    hospital = models.ForeignKey(
        "hospitals.Hospital",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="doctors",
    )
    specializations = models.ManyToManyField(Specialization, blank=True, related_name="doctors")
    is_accepting_patients = models.BooleanField(default=True)

    def __str__(self):
        return self.user.get_full_name() or self.user.email
