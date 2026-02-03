import React, { useMemo } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    ArcElement,
} from 'chart.js';
import { Bar, Radar, Doughnut } from 'react-chartjs-2';
import { useTheme } from './ThemeContext';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    ArcElement
);

const useChartTheme = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    return {
        textColor: isDark ? '#ffffff' : '#4A4A4A',
        gridColor: isDark ? '#444444' : '#F0F0F0',
        barColor: isDark ? 'rgba(0, 229, 255, 0.6)' : 'rgba(193, 225, 193, 0.7)',
        barBorder: isDark ? '#00e5ff' : '#A8D5A8',
        radarBg: isDark ? 'rgba(255, 99, 132, 0.2)' : 'rgba(167, 199, 231, 0.4)',
        radarBorder: isDark ? 'rgba(255, 99, 132, 1)' : '#7FB3D5',
        doughnutColors: isDark
            ? ['rgba(255, 99, 132, 0.6)', 'rgba(54, 162, 235, 0.6)', 'rgba(255, 206, 86, 0.6)', 'rgba(75, 192, 192, 0.6)', 'rgba(153, 102, 255, 0.6)', 'rgba(255, 159, 64, 0.6)']
            : ['rgba(193, 225, 193, 0.7)', 'rgba(167, 199, 231, 0.7)', 'rgba(250, 215, 160, 0.7)', 'rgba(245, 183, 177, 0.7)', 'rgba(215, 189, 226, 0.7)', 'rgba(235, 235, 235, 0.7)']
    };
};

export const EquipmentBarChart = ({ data }) => {
    const { textColor, gridColor, barColor, barBorder } = useChartTheme();

    const options = {
        responsive: true,
        plugins: {
            legend: { labels: { color: textColor } },
            title: { display: false }
        },
        scales: {
            x: { ticks: { color: textColor }, grid: { color: gridColor } },
            y: { ticks: { color: textColor }, grid: { color: gridColor } }
        }
    };

    const chartData = {
        labels: Object.keys(data),
        datasets: [{
            label: 'Equipment Count',
            data: Object.values(data),
            backgroundColor: barColor,
            borderColor: barBorder,
            borderWidth: 1,
            borderRadius: 4,
        }],
    };

    return <Bar options={options} data={chartData} />;
};

export const ParameterRadarChart = ({ avgs }) => {
    const { textColor, gridColor, radarBg, radarBorder } = useChartTheme();

    const options = {
        responsive: true,
        plugins: {
            legend: { labels: { color: textColor } },
            title: { display: false }
        },
        scales: {
            r: {
                angleLines: { color: gridColor },
                grid: { color: gridColor },
                pointLabels: { color: textColor, font: { size: 11 } },
                ticks: { display: false, backdropColor: 'transparent' }
            }
        }
    };

    const chartData = {
        labels: ['Flowrate', 'Pressure', 'Temperature', 'Vibration', 'Efficiency'],
        datasets: [{
            label: 'Average Parameters',
            data: [avgs.avg_flow, avgs.avg_press, avgs.avg_temp, avgs.avg_vib || 0, avgs.avg_eff || 0],
            backgroundColor: radarBg,
            borderColor: radarBorder,
            borderWidth: 2,
            pointBackgroundColor: '#fff',
            pointBorderColor: radarBorder,
        }],
    };
    return <Radar options={options} data={chartData} />;
};

export const TypesDoughnutChart = ({ data }) => {
    const { textColor, doughnutColors } = useChartTheme();

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: textColor } },
            title: { display: false }
        }
    };

    const chartData = {
        labels: Object.keys(data),
        datasets: [{
            data: Object.values(data),
            backgroundColor: doughnutColors,
            borderWidth: 1,
            borderColor: '#ffffff',
        }],
    };

    return <Doughnut data={chartData} options={options} />;
}
