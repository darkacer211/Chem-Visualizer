import pandas as pd
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status, permissions
from django.db.models import Avg, Count
from django.http import HttpResponse

from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet

from .models import EquipmentBatch, EquipmentData
from .serializers import EquipmentBatchSerializer

class CSVUploadView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        file_obj = request.data.get('file')
        if not file_obj:
            return Response({"error": "No file uploaded"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            df = pd.read_csv(file_obj)
        except Exception as e:
            return Response({"error": f"Failed to parse CSV: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

        required_columns = ['Name', 'Type', 'Flowrate', 'Pressure', 'Temperature']
        if not all(col in df.columns for col in required_columns):
            return Response({"error": f"Missing required columns. Expected: {required_columns}"}, status=status.HTTP_400_BAD_REQUEST)

        # Basic Data Cleaning
        df['Pressure'] = pd.to_numeric(df['Pressure'], errors='coerce').fillna(0)
        df['Flowrate'] = pd.to_numeric(df['Flowrate'], errors='coerce').fillna(0)
        df['Temperature'] = pd.to_numeric(df['Temperature'], errors='coerce').fillna(0)

        # History Logic: Keep only last 5 batches
        existing_batches = EquipmentBatch.objects.order_by('-uploaded_at')
        if existing_batches.count() >= 5:
            # Delete the oldest ones (keeping 4, so this new one becomes the 5th)
            # Or just delete everything after the 4th index
            to_delete = existing_batches[4:] 
            for b in to_delete:
                b.delete()

        batch = EquipmentBatch.objects.create(filename=file_obj.name, total_items=len(df))

        items_to_create = [
            EquipmentData(
                batch=batch,
                name=row['Name'],
                equipment_type=row['Type'],
                flowrate=row['Flowrate'],
                pressure=row['Pressure'],
                temperature=row['Temperature'],
                vibration=pd.to_numeric(row.get('Vibration', 0), errors='coerce'),
                efficiency=pd.to_numeric(row.get('Efficiency', 0), errors='coerce'),
                runtime_hours=pd.to_numeric(row.get('Runtime', 0), errors='coerce'),
                status=row.get('Status', 'Operating')
            )
            for _, row in df.iterrows()
        ]
        EquipmentData.objects.bulk_create(items_to_create)

        # Calculate immediate stats for response
        stats = {
            "total_count": len(df),
            "avg_flowrate": df['Flowrate'].mean(),
            "avg_pressure": df['Pressure'].mean(),
            "avg_temperature": df['Temperature'].mean(),
            "type_distribution": df['Type'].value_counts().to_dict(),
            "avg_vibration": df.get('Vibration', pd.Series([0])).mean() if 'Vibration' in df else 0,
            "avg_efficiency": df.get('Efficiency', pd.Series([0])).mean() if 'Efficiency' in df else 0
        }

        return Response({"batch_id": batch.id, "stats": stats}, status=status.HTTP_201_CREATED)

class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, batch_id=None):
        if batch_id:
            batch = EquipmentBatch.objects.filter(id=batch_id).first()
        else:
            batch = EquipmentBatch.objects.last()
        
        if not batch:
             return Response({"error": "No data found"}, status=status.HTTP_404_NOT_FOUND)

        data = batch.items.all()
        
        type_counts = data.values('equipment_type').annotate(count=Count('id'))
        dist = {item['equipment_type']: item['count'] for item in type_counts}
        
        avgs = data.aggregate(
            avg_flow=Avg('flowrate'), 
            avg_press=Avg('pressure'), 
            avg_temp=Avg('temperature'),
            avg_vib=Avg('vibration'),
            avg_eff=Avg('efficiency')
        )
        
        # Prepare data for charts
        # Bar Chart: Count by Type (already in dist)
        # Radar Chart: Normalized distribution (just sending raw for now, frontend can normalize)
        
        return Response({
            "batch_id": batch.id,
            "filename": batch.filename,
            "uploaded_at": batch.uploaded_at,
            "distribution": dist,
            "averages": avgs,
            "raw_data": list(data.values()) # For table view if needed
        })

class PDFReportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, batch_id):
        batch = EquipmentBatch.objects.filter(id=batch_id).first()
        if not batch:
            return Response({"error": "Batch not found"}, status=status.HTTP_404_NOT_FOUND)

        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="report_{batch_id}.pdf"'

        doc = SimpleDocTemplate(response, pagesize=letter)
        elements = []
        styles = getSampleStyleSheet()

        elements.append(Paragraph(f"Equipment Parameter Report", styles['Title']))
        elements.append(Paragraph(f"Batch: {batch.filename}", styles['Normal']))
        elements.append(Paragraph(f"Date: {batch.uploaded_at.strftime('%Y-%m-%d %H:%M')}", styles['Normal']))
        elements.append(Paragraph("<br/>", styles['Normal']))

        # Stats Table
        data = batch.items.all()
        avgs = data.aggregate(Avg('flowrate'), Avg('pressure'), Avg('temperature'))
        
        stats_data = [
            ["Metric", "Value"],
            ["Total Items", str(batch.total_items)],
            ["Avg Flowrate", f"{avgs['flowrate__avg']:.2f}"],
            ["Avg Pressure", f"{avgs['pressure__avg']:.2f}"],
            ["Avg Temperature", f"{avgs['temperature__avg']:.2f}"],
        ]
        
        t = Table(stats_data)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (0, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ]))
        elements.append(t)
        elements.append(Paragraph("<br/>", styles['Normal']))

        # CHART GENERATION
        try:
            import matplotlib
            matplotlib.use('Agg') # Non-interactive backend
            import matplotlib.pyplot as plt
            import io
            from reportlab.platypus import Image

            # Generate Chart (e.g., Equipment Type Distribution)
            type_counts = batch.items.values('equipment_type').annotate(count=Count('id'))
            labels = [item['equipment_type'] for item in type_counts]
            counts = [item['count'] for item in type_counts]

            plt.figure(figsize=(6, 4))
            plt.bar(labels, counts, color='skyblue')
            plt.title('Equipment Distribution')
            plt.xlabel('Type')
            plt.ylabel('Count')
            plt.tight_layout()

            buffer = io.BytesIO()
            plt.savefig(buffer, format='png')
            buffer.seek(0)
            plt.close()

            # Embed in PDF
            elements.append(Paragraph("Equipment Distribution Chart", styles['Heading2']))
            img = Image(buffer, width=400, height=300)
            elements.append(img)
        except Exception as e:
            elements.append(Paragraph(f"Could not generate chart: {str(e)}", styles['Normal']))
        
        doc.build(elements)
        return response

class BatchHistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Return last 5 batches
        batches = EquipmentBatch.objects.order_by('-uploaded_at')[:5]
        serializer = EquipmentBatchSerializer(batches, many=True)
        return Response(serializer.data)
