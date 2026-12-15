from django.urls import path

from doctors.views import DoctorDetailView, DoctorListView, MyDoctorProfileView, SpecializationListView

urlpatterns = [
    path("specializations/", SpecializationListView.as_view(), name="specializations"),
    path("me/", MyDoctorProfileView.as_view(), name="doctor-me"),
    path("", DoctorListView.as_view(), name="doctor-list"),
    path("<uuid:pk>/", DoctorDetailView.as_view(), name="doctor-detail"),
]
