from rest_framework import serializers
from .models import EquipmentBatch, EquipmentData

class EquipmentDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = EquipmentData
        fields = '__all__'

class EquipmentBatchSerializer(serializers.ModelSerializer):
    items = EquipmentDataSerializer(many=True, read_only=True)

    class Meta:
        model = EquipmentBatch
        fields = ['id', 'uploaded_at', 'filename', 'total_items', 'items']
