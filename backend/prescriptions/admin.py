from django.contrib import admin

from prescriptions.models import Prescription, PrescriptionItem

admin.site.register(Prescription)
admin.site.register(PrescriptionItem)
