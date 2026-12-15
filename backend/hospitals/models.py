from django.db import models

from common.models import UUIDModel


class Hospital(UUIDModel):
    name = models.CharField(max_length=180)
    phone = models.CharField(max_length=15, blank=True)
    email = models.EmailField(blank=True)
    city = models.CharField(max_length=80)
    address_line = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        indexes = [models.Index(fields=["city"]), models.Index(fields=["name"])]
        ordering = ["name"]

    def __str__(self):
        return self.name
