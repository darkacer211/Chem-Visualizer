import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadForm from './UploadForm';
import { EquipmentBarChart, ParameterRadarChart, TypesDoughnutChart } from './Charts';
import { getStats, getHistory, downloadPDF } from '../api';
import ThemeToggle from './ThemeToggle';
import { useTheme } from './ThemeContext';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { theme } = useTheme();

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            await fetchHistory();
            await fetchLatestStats();
        } catch (error) {
            if (error.response && error.response.status === 401) {
                navigate('/login');
            }
        }
    };

    const fetchHistory = async () => {
        try {
            const res = await getHistory();
            setHistory(res.data);
        } catch (err) {
            console.error("Failed to fetch history", err);
            if (err.response && err.response.status === 401) {
                navigate('/login');
            }
        }
    };

    const fetchLatestStats = async (batchId = null) => {
        setLoading(true);
        try {
            const res = await getStats(batchId);
            setStats(res.data);
        } catch (err) {
            console.log("No data found or error fetching stats", err);
            if (err.response && err.response.status === 401) {
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleUploadSuccess = () => {
        fetchHistory();
        fetchLatestStats();
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="flex min-h-screen bg-industrial-bg text-industrial-text font-sans transition-colors duration-300">
            {/* Sidebar */}
            <aside className="w-64 bg-industrial-sidebar border-r border-industrial-secondary p-6 hidden md:block shadow-sm z-10 transition-colors duration-300">
                <div className="mb-10">
                    <h2 className="text-xl font-bold text-industrial-text tracking-tight flex items-center gap-2">
                        <span className="w-2 h-8 bg-industrial-accent rounded-full inline-block"></span>
                        HISTORY
                    </h2>
                    <p className="text-sm opacity-60 mt-1 ml-4">Last 5 Uploads</p>
                </div>
                <ul className="space-y-3">
                    {history.map((batch) => (
                        <li key={batch.id}>
                            <button
                                onClick={() => fetchLatestStats(batch.id)}
                                className={`group w-full text-left p-3 rounded-xl transition-all duration-300 relative overflow-hidden ${stats && stats.batch_id === batch.id
                                    ? 'bg-industrial-card shadow-md text-industrial-text font-semibold'
                                    : 'hover:bg-industrial-card hover:shadow-sm opacity-60 hover:opacity-100'
                                    }`}
                            >
                                <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-industrial-accent rounded-r-full transition-all duration-300 ${stats && stats.batch_id === batch.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
                                    }`}></div>

                                <div className="pl-3 truncate">{batch.filename}</div>
                                <div className="pl-3 text-xs opacity-60 font-medium">{new Date(batch.uploaded_at).toLocaleDateString()}</div>
                            </button>
                        </li>
                    ))}
                </ul>
                <div className="mt-auto pt-8 border-t border-industrial-secondary absolute bottom-6 w-48">
                    <button onClick={handleLogout} className="text-industrial-danger hover:text-red-500 text-sm flex items-center gap-2 font-medium transition-colors">
                        <span>Log Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 p-8 overflow-y-auto">
                <header className="mb-10 flex justify-between items-center bg-industrial-card p-6 rounded-3xl shadow-soft">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-industrial-text">
                            Chem Visualizer
                        </h1>
                        <p className="opacity-60 text-sm font-medium">Industrial Equipment Parameter Analysis</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        {stats && (
                            <button
                                onClick={async () => {
                                    try {
                                        const response = await downloadPDF(stats.batch_id);
                                        const url = window.URL.createObjectURL(new Blob([response.data]));
                                        const link = document.createElement('a');
                                        link.href = url;
                                        link.setAttribute('download', `report_${stats.batch_id}.pdf`);
                                        document.body.appendChild(link);
                                        link.click();
                                        link.parentNode.removeChild(link);
                                    } catch (err) {
                                        alert("Failed to download report.");
                                    }
                                }}
                                className="px-6 py-2.5 bg-industrial-accent/10 border border-industrial-accent/20 text-industrial-accent font-semibold rounded-xl hover:bg-industrial-accent hover:text-industrial-bg transition-all duration-300 shadow-sm hover:shadow-md"
                            >
                                Download Report
                            </button>
                        )}
                    </div>
                </header>

                <main className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Left col: Upload & Summary */}
                    <div className="lg:col-span-1 space-y-8">
                        <UploadForm onUploadSuccess={handleUploadSuccess} />

                        {stats && (
                            <div className="glass-card">
                                <h3 className="text-lg font-bold mb-6 text-industrial-text border-b border-industrial-secondary pb-4">Session Summary</h3>
                                <div className="space-y-5">
                                    <div className="flex justify-between items-center group">
                                        <span className="opacity-60 font-medium">Batch ID</span>
                                        <span className="font-mono bg-industrial-bg text-industrial-text px-3 py-1 rounded-lg border border-industrial-secondary group-hover:border-industrial-accent/30 transition-colors">#{stats.batch_id}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="opacity-60 font-medium">Total Items</span>
                                        <span className="text-industrial-accent font-bold text-2xl">{Object.values(stats.distribution).reduce((a, b) => a + b, 0)}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {stats && (
                            <div className="glass-card">
                                <h3 className="text-lg font-bold mb-4 text-industrial-text">Health Metrics</h3>
                                <div className="space-y-3">
                                    <MetricCard label="Avg Flowrate" value={stats.averages.avg_flow} unit="L/min" color="text-emerald-500" bg="bg-emerald-500/10" />
                                    <MetricCard label="Avg Pressure" value={stats.averages.avg_press} unit="PSI" color="text-amber-500" bg="bg-amber-500/10" />
                                    <MetricCard label="Avg Temperature" value={stats.averages.avg_temp} unit="°C" color="text-rose-500" bg="bg-rose-500/10" />
                                    <MetricCard label="Avg Vibration" value={stats.averages.avg_vib || 0} unit="mm/s" color="text-purple-500" bg="bg-purple-500/10" />
                                    <MetricCard label="Avg Efficiency" value={stats.averages.avg_eff || 0} unit="%" color="text-blue-500" bg="bg-blue-500/10" />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right col: Charts */}
                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8">
                        {loading && <p className="text-center col-span-2 opacity-50 animate-pulse font-medium">Loading dashboard data...</p>}
                        {!loading && !stats && <p className="text-center col-span-2 opacity-50 font-medium py-20">No data available. Please upload a CSV to begin.</p>}

                        {stats && (
                            <>
                                <div className="glass-card col-span-2 md:col-span-1">
                                    <h3 className="mb-6 font-semibold text-center opacity-70">Equipment Distribution</h3>
                                    <EquipmentBarChart data={stats.distribution} />
                                </div>
                                <div className="glass-card col-span-2 md:col-span-1">
                                    <h3 className="mb-6 font-semibold text-center opacity-70">Parameter Profile</h3>
                                    <ParameterRadarChart avgs={stats.averages} />
                                </div>
                                <div className="glass-card col-span-2">
                                    <h3 className="mb-6 font-semibold text-center opacity-70">Equipment Types (Proportion)</h3>
                                    <div className="h-64 flex justify-center">
                                        <TypesDoughnutChart data={stats.distribution} />
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

const MetricCard = ({ label, value, unit, color, bg }) => (
    <div className={`p-4 rounded-2xl flex justify-between items-center transition-all duration-300 hover:shadow-md ${bg || 'bg-industrial-bg'}`}>
        <span className="text-sm opacity-60 font-medium">{label}</span>
        <span className={`text-lg font-mono font-bold ${color}`}>
            {typeof value === 'number' ? value.toFixed(2) : value} <span className="text-xs opacity-60 ml-1">{unit}</span>
        </span>
    </div>
);

export default Dashboard;
