from django.urls import path

from medical_records.views import ConsultationListCreateView

urlpatterns = [
    path("consultations/", ConsultationListCreateView.as_view(), name="consultations"),
]
