from django.urls import path

from prescriptions.views import PrescriptionListCreateView

urlpatterns = [
    path("", PrescriptionListCreateView.as_view(), name="prescriptions"),
]
