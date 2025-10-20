import React, { useState } from 'react';
import { motion } from 'framer-motion';

const MediaDownloader = () => {
    const [url, setUrl] = useState('');
    const [format, setFormat] = useState('mp4');
    const [loadingDownload, setLoadingDownload] = useState(false);
    const [loadingInfo, setLoadingInfo] = useState(false);
    const [error, setError] = useState('');
    const [info, setInfo] = useState(null);

    const API = process.env.REACT_APP_API_URL ;

    const cleanYouTubeURL = (rawUrl) => {
        try {
            const parsed = new URL(rawUrl);
            if (parsed.hostname.includes('youtube.com')) {
                const videoId = parsed.searchParams.get('v');
                return videoId ? `https://www.youtube.com/watch?v=${videoId}` : rawUrl;
            }
            if (parsed.hostname.includes('youtu.be')) {
                const videoId = parsed.pathname.slice(1);
                return videoId ? `https://www.youtube.com/watch?v=${videoId}` : rawUrl;
            }
            return rawUrl;
        } catch {
            return rawUrl;
        }
    };

    const fetchInfo = async () => {
        setError('');
        setInfo(null);
        setLoadingInfo(true);

        const cleanedURL = cleanYouTubeURL(url);

        try {
            const res = await fetch(`${API}/info`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: cleanedURL }),
            });
            if (!res.ok) throw new Error('No se pudo obtener información');
            const data = await res.json();
            setInfo(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoadingInfo(false);
        }
    };

    const handleDownload = async (e) => {
        e.preventDefault();
        setError('');
        setLoadingDownload(true);

        const cleanedURL = cleanYouTubeURL(url);

        try {
            const res = await fetch(`${API}/download`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: cleanedURL, format }),
            });
            if (!res.ok) throw new Error('Error en descarga');

            const blob = await res.blob();

            // Extrae filename del header, si no existe usa info.title o fallback
            const disposition = res.headers.get('Content-Disposition');
            const filenameFromHeader =
                disposition?.split('filename=')[1]?.replace(/"/g, '');
            const filename =
                filenameFromHeader || (info?.title ? `${info.title}.${format}` : `file.${format}`);

            const downloadUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(downloadUrl);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoadingDownload(false);
        }
    };

    return (
        <div className="p-6 bg-gradient-to-br from-gray-900 via-indigo-900 to-black text-white rounded-2xl shadow-2xl w-full max-w-2xl mx-auto sm:px-8">
            <h2 className="text-3xl font-bold text-center text-indigo-400 mb-6">🎵 JandoTube</h2>

            <form onSubmit={handleDownload} className="space-y-5">
                <input
                    type="text"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full p-3 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    required
                />

                <div className="flex flex-col sm:flex-row gap-2">
                    <select
                        value={format}
                        onChange={(e) => setFormat(e.target.value)}
                        className="flex-1 p-3 rounded bg-gray-800 border border-gray-700"
                    >
                        <option value="mp4">🎥 MP4 (Video)</option>
                        <option value="mp3">🎧 MP3 (Audio)</option>
                    </select>
                    <button
                        type="button"
                        onClick={fetchInfo}
                        className={`px-6 py-3 rounded text-white ${
                            loadingInfo ? 'bg-gray-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                        }`}
                        disabled={loadingInfo}
                    >
                        {loadingInfo ? 'Obteniendo info...' : 'Info'}
                    </button>
                </div>

                <motion.button
                    type="submit"
                    whileHover={{ scale: 1.05 }}
                    className={`w-full py-3 rounded-md transition font-semibold ${
                        loadingDownload ? 'bg-gray-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                    disabled={loadingDownload}
                >
                    {loadingDownload ? 'Descargando...' : 'Descargar'}
                </motion.button>
            </form>

            {info && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 text-center">
                    <img src={info.thumbnail} alt={info.title} className="rounded-lg shadow-lg mx-auto mb-3 max-w-full" />
                    <h3 className="font-bold text-lg text-indigo-300">{info.title}</h3>
                    <p className="text-sm text-gray-400">{info.uploader}</p>
                </motion.div>
            )}

            {error && <p className="text-red-500 mt-4 text-center">{error}</p>}
        </div>
    );
};

export default MediaDownloader;
