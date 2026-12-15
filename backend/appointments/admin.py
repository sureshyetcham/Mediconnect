from django.contrib import admin

from appointments.models import Appointment, DoctorAvailability

admin.site.register(Appointment)
admin.site.register(DoctorAvailability)
