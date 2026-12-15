from django.urls import path

from hospitals.views import HospitalDetailView, HospitalListView

urlpatterns = [
    path("", HospitalListView.as_view(), name="hospital-list"),
    path("<uuid:pk>/", HospitalDetailView.as_view(), name="hospital-detail"),
]
