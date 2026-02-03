# Chemical Equipment Parameter Visualizer

A professional hybrid application (Web + Desktop) for visualizing chemical equipment parameters. This project demonstrates a full-stack implementation with a Flask/Django backend, a modern React frontend with dynamic theming, and a PyQt5 desktop client.

## 🚀 Features

### **Backend (Django REST Framework)**
- **API**: RESTful endpoints for file upload, statistical analysis, and history tracking.
- **Data Processing**: `pandas` integration for efficient CSV parsing and analysis.
- **Reporting**: Automated PDF report generation with `reportlab`.
- **Security**: JWT Authentication (Login/Logout) for secure access.

### **Web Frontend (React + Tailwind CSS)**
- **Dynamic Theming**: Toggle between **Light Mode** (default, clean cream/pastel) and **Industrial Dark Mode** (neon/glassmorphism).
- **Interactive Charts**: Responsive Bar, Radar, and Doughnut charts using `chart.js` that adapt to the active theme.
- **Glassmorphism**: Modern UI design with translucent cards and soft shadows.
- **Report Download**: One-click download of analysis reports.

### **Desktop Frontend (PyQt5)**
- **Native Client**: A standalone desktop application for monitoring.
- **Live Sync**: Pulls data from the backend API.
- **Visualization**: Embedded `matplotlib` charts.

## 🛠️ Prerequisites
- Python 3.10+
- Node.js 16+

## 📦 Installation

### 1. Backend Setup
```bash
cd backend
# Create virtual environment
python -m venv venv
..\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run Migrations
python manage.py migrate

# Create Superuser (Optional)
python manage.py createsuperuser

# Start Server
python manage.py runserver
```
*Server runs at `http://localhost:8000`*

### 2. Web Frontend Setup
```bash
cd web-frontend
npm install
npm run dev
```
*Access the dashboard at `http://localhost:5173`*

### 3. Desktop Frontend Setup
```bash
cd desktop-frontend
pip install -r requirements-desktop.txt
python main.py
```

## 🖥️ Usage
1. **Login**: Use your credentials (or create a superuser) to log in.
2. **Upload**: Drag & Drop a CSV file (format: `Equipment,Timestamp,Flowrate,Pressure,Temperature`).
3. **Analyze**: View the interactive dashboard with health metrics and charts.
4. **Theme**: Toggle the Sun/Moon icon to switch between Light and Dark modes.
5. **Report**: Click "Download Report" to get a PDF summary.

## 🎨 Themes
- **Light Mode**: High-contrast, clean aesthetics for office environments.
- **Dark Mode**: "Industrial" high-contrast neon styling for low-light control rooms.
