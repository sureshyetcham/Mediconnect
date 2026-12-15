from django.urls import path

from common.views import AdminAccessLogListView, MyAccessLogListView

urlpatterns = [
    path("me/", MyAccessLogListView.as_view(), name="audit-me"),
    path("admin/", AdminAccessLogListView.as_view(), name="audit-admin"),
]
