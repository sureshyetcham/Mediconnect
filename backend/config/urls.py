import os

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import FileResponse, Http404
from django.urls import include, path, re_path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

admin.site.site_url = os.getenv("FRONTEND_URL", "/")
admin.site.site_header = "MediConnect Administration"
admin.site.site_title = "MediConnect Admin"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/triage/", include("triage.urls")),
    path("api/auth/", include("accounts.urls")),
    path("api/patients/", include("patients.urls")),
    path("api/doctors/", include("doctors.urls")),
    path("api/hospitals/", include("hospitals.urls")),
    path("api/appointments/", include("appointments.urls")),
    path("api/records/", include("medical_records.urls")),
    path("api/prescriptions/", include("prescriptions.urls")),
    path("api/audit/", include("common.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)


def react_app(request):
    index = settings.FRONTEND_DIST / "index.html"
    if not index.exists():
        raise Http404("Run `npm run build` inside frontend/ first.")
    return FileResponse(index.open("rb"), content_type="text/html")


urlpatterns += [re_path(r"^(?!api/|admin/|static/|media/).*$", react_app)]