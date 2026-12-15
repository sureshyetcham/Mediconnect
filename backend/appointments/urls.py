from django.urls import path

from appointments.views import AppointmentActionView, AppointmentListCreateView, AvailabilityListCreateView

urlpatterns = [
    path("availability/", AvailabilityListCreateView.as_view(), name="availability"),
    path("", AppointmentListCreateView.as_view(), name="appointment-list"),
    path("<uuid:pk>/action/", AppointmentActionView.as_view(), name="appointment-action"),
]
