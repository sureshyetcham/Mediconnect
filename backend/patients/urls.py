from django.urls import path

from patients.views import MyPatientProfileView, PatientLookupByCodeView, PatientProfileDetailView

urlpatterns = [
    path("me/", MyPatientProfileView.as_view(), name="patient-me"),
    path("lookup/<str:code>/", PatientLookupByCodeView.as_view(), name="patient-lookup"),
    path("<uuid:id>/", PatientProfileDetailView.as_view(), name="patient-detail"),
]
