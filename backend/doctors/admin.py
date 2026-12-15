from django.contrib import admin

from doctors.models import DoctorProfile, Specialization

admin.site.register(DoctorProfile)
admin.site.register(Specialization)
