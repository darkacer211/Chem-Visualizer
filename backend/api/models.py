from django.db import models

class EquipmentBatch(models.Model):
    uploaded_at = models.DateTimeField(auto_now_add=True)
    filename = models.CharField(max_length=255)
    total_items = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.filename} ({self.uploaded_at.strftime('%Y-%m-%d %H:%M')})"

class EquipmentData(models.Model):
    batch = models.ForeignKey(EquipmentBatch, related_name='items', on_delete=models.CASCADE)
    name = models.CharField(max_length=255)
    equipment_type = models.CharField(max_length=100)
    flowrate = models.FloatField()
    pressure = models.FloatField()
    temperature = models.FloatField()
    vibration = models.FloatField(default=0.0)
    efficiency = models.FloatField(default=0.0)
    runtime_hours = models.FloatField(default=0.0)
    status = models.CharField(max_length=50, default='Operating') # Operating, Maintenance, Error

    def __str__(self):
        return f"{self.name} - {self.equipment_type}"
