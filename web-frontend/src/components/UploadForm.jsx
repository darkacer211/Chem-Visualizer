import React, { useState } from 'react';
import { uploadCSV } from '../api';

const UploadForm = ({ onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return;

        setLoading(true);
        try {
            const response = await uploadCSV(file);
            console.log("Upload success:", response.data);
            onUploadSuccess(response.data); // Pass stats back to parent
            setFile(null);
            // Reset input (optional, requires ref)
        } catch (err) {
            console.error(err);
            if (err.response && err.response.status === 401) {
                alert("Session expired. Please login again.");
                window.location.href = '/login';
                return;
            }
            setError("Upload failed. Please check the console or ensure file is valid.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-card mb-6">
            <h3 className="text-xl font-bold mb-4 text-industrial-accent">Upload CSV Data</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-400
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-sm file:font-semibold
                        file:bg-industrial-accent file:text-industrial-bg
                        hover:file:bg-cyan-600 cursor-pointer"
                />
                {error && <p className="text-industrial-danger text-sm">{error}</p>}
                <button
                    type="submit"
                    disabled={!file || loading}
                    className={`px-4 py-2 rounded font-bold transition-all
                        ${!file || loading
                            ? 'bg-gray-600 cursor-not-allowed'
                            : 'bg-industrial-accent text-industrial-bg hover:bg-cyan-400 shadow-[0_0_10px_#00e5ff]'}`}
                >
                    {loading ? 'Processing...' : 'Visualize Data'}
                </button>
            </form>
        </div>
    );
};

export default UploadForm;
