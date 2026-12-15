from rest_framework import permissions, serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from triage.ml import suggest


class SymptomSerializer(serializers.Serializer):
    symptoms = serializers.CharField(min_length=3, max_length=500)


class TriageView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        data = SymptomSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        return Response(suggest(data.validated_data["symptoms"]))
