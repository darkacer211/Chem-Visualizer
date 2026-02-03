import sys
import requests
import matplotlib.pyplot as plt
from matplotlib.backends.backend_qt5agg import FigureCanvasQTAgg as FigureCanvas
from PyQt5.QtWidgets import (QApplication, QMainWindow, QWidget, QVBoxLayout, 
                             QHBoxLayout, QPushButton, QLabel, QFileDialog, 
                             QTableWidget, QTableWidgetItem, QMessageBox, QDialog, QLineEdit)
from PyQt5.QtCore import Qt

API_URL = "http://127.0.0.1:8000/api/"

class LoginDialog(QDialog):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Login - Chem Visualizer")
        self.setFixedWidth(300)
        
        layout = QVBoxLayout()
        
        self.username_input = QLineEdit()
        self.username_input.setPlaceholderText("Username")
        layout.addWidget(self.username_input)
        
        self.password_input = QLineEdit()
        self.password_input.setPlaceholderText("Password")
        self.password_input.setEchoMode(QLineEdit.Password)
        layout.addWidget(self.password_input)
        
        self.login_btn = QPushButton("Login")
        self.login_btn.clicked.connect(self.handle_login)
        layout.addWidget(self.login_btn)
        
        self.setLayout(layout)
        self.token = None

    def handle_login(self):
        username = self.username_input.text()
        password = self.password_input.text()
        
        try:
            response = requests.post(f"{API_URL}token-auth/", json={
                "username": username, 
                "password": password
            })
            if response.status_code == 200:
                self.token = response.json()['token']
                self.accept()
            else:
                QMessageBox.warning(self, "Error", "Invalid credentials")
        except Exception as e:
            QMessageBox.critical(self, "Error", f"Connection failed: {e}")

class EquipmentApp(QMainWindow):
    def __init__(self, token):
        super().__init__()
        self.token = token
        self.setWindowTitle("Chemical Equipment Visualizer (Desktop)")
        self.setGeometry(100, 100, 1200, 800)
        self.initUI()
        self.setup_graphs()

    def initUI(self):
        # Main Widget
        main_widget = QWidget()
        self.setCentralWidget(main_widget)
        layout = QHBoxLayout()
        
        # Left Panel (Controls & Info)
        left_panel = QVBoxLayout()
        
        self.label = QLabel("Upload CSV to Visualize Data")
        self.label.setAlignment(Qt.AlignCenter)
        left_panel.addWidget(self.label)
        
        self.upload_btn = QPushButton("Upload CSV")
        self.upload_btn.clicked.connect(self.upload_csv)
        left_panel.addWidget(self.upload_btn)
        
        self.stats_label = QLabel("Waiting for data...")
        self.stats_label.setWordWrap(True)
        left_panel.addWidget(self.stats_label)
        
        left_panel.addStretch()
        layout.addLayout(left_panel, 1)
        
        # Right Panel (Graphs)
        self.figure, (self.ax1, self.ax2, self.ax3) = plt.subplots(3, 1, figsize=(8, 10))
        self.canvas = FigureCanvas(self.figure)
        layout.addWidget(self.canvas, 3)
        
        main_widget.setLayout(layout)

    def setup_graphs(self):
        self.figure.tight_layout(pad=3.0)

    # Helper for requests
    def get_headers(self):
        return {"Authorization": f"Token {self.token}"}

    def upload_csv(self):
        options = QFileDialog.Options()
        file_path, _ = QFileDialog.getOpenFileName(self, "Open CSV", "", "CSV Files (*.csv);;All Files (*)", options=options)
        
        if file_path:
            with open(file_path, 'rb') as f:
                files = {'file': f}
                try:
                    response = requests.post(f"{API_URL}upload/", files=files, headers=self.get_headers())
                    if response.status_code == 201:
                        data = response.json()
                        self.update_stats(data['stats'])
                        self.update_graphs(data['batch_id'])
                        QMessageBox.information(self, "Success", "File uploaded successfully!")
                    else:
                        QMessageBox.warning(self, "Error", f"Upload failed: {response.text}")
                except Exception as e:
                    QMessageBox.critical(self, "Error", f"Connection error: {e}")

    def update_stats(self, stats):
        processed_stats = (
            f"Total Items: {stats['total_count']}\n"
            f"Avg Flowrate: {stats['avg_flowrate']:.2f}\n"
            f"Avg Pressure: {stats['avg_pressure']:.2f}\n"
            f"Avg Temperature: {stats['avg_temperature']:.2f}\n"
            f"Avg Vibration: {stats.get('avg_vibration', 0):.2f}\n"
            f"Avg Efficiency: {stats.get('avg_efficiency', 0):.2f}%"
        )
        self.stats_label.setText(processed_stats)

    def update_graphs(self, batch_id):
        try:
            # Fetch full stats for graphs
            response = requests.get(f"{API_URL}stats/{batch_id}/", headers=self.get_headers())
            data = response.json()
            
            # Bar Chart: Distribution
            dist = data['distribution']
            self.ax1.clear()
            self.ax1.bar(dist.keys(), dist.values(), color=['#3498db', '#e74c3c', '#2ecc71'])
            self.ax1.set_title("Equipment Distribution")
            
            # Pie Chart
            self.ax2.clear()
            self.ax2.pie(dist.values(), labels=dist.keys(), autopct='%1.1f%%', startangle=90)
            self.ax2.set_title("Type Share")
            
            # New Chart: Average Metrics
            avgs = data['averages']
            metrics = ['Flow', 'Press', 'Temp', 'Vib', 'Eff']
            values = [
                avgs['avg_flow'], 
                avgs['avg_press'], 
                avgs['avg_temp'],
                avgs.get('avg_vib', 0),
                avgs.get('avg_eff', 0)
            ]
            
            self.ax3.clear()
            self.ax3.barh(metrics, values, color='purple')
            self.ax3.set_title("Average Metrics")

            self.canvas.draw()
        except Exception as e:
            print(f"Graph update error: {e}")

if __name__ == '__main__':
    app = QApplication(sys.argv)
    
    # Login Flow
    login = LoginDialog()
    if login.exec_() == QDialog.Accepted:
        ex = EquipmentApp(login.token)
        ex.show()
        sys.exit(app.exec_())
    else:
        sys.exit(0)
