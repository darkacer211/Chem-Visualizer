from django.urls import path
from rest_framework.authtoken.views import obtain_auth_token
from .views import CSVUploadView, DashboardStatsView, PDFReportView, BatchHistoryView

urlpatterns = [
    path('upload/', CSVUploadView.as_view(), name='csv-upload'),
    path('stats/', DashboardStatsView.as_view(), name='dashboard-stats-latest'),
    path('stats/<int:batch_id>/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('history/', BatchHistoryView.as_view(), name='batch-history'),
    path('pdf/<int:batch_id>/', PDFReportView.as_view(), name='pdf-report'),
    path('token-auth/', obtain_auth_token, name='api_token_auth'),
]
