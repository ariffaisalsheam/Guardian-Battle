import React, { useEffect } from 'react';

export default function Toast({ message, type = 'info', onClose, duration = 3000 }) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const typeStyles = {
        success: 'border-green-500 bg-green-900/90 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.3)]',
        error: 'border-red-500 bg-red-900/90 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]',
        info: 'border-neon-cyan bg-gray-900/90 text-neon-cyan shadow-[0_0_15px_rgba(0,243,255,0.3)]',
        warning: 'border-yellow-500 bg-yellow-900/90 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.3)]'
    };

    const icons = {
        success: '✅',
        error: '⚠️',
        info: 'ℹ️',
        warning: '⚡'
    };

    return (
        <div className={`
            flex items-center gap-3 px-4 py-3 rounded border-l-4 backdrop-blur-md
            animate-in slide-in-from-top-2 fade-in duration-300
            ${typeStyles[type]}
            min-w-[300px] max-w-md pointer-events-auto
        `}>
            <span className="text-xl">{icons[type]}</span>
            <p className="font-rajdhani font-bold tracking-wide text-sm flex-1">{message}</p>
            <button
                onClick={onClose}
                className="opacity-50 hover:opacity-100 transition-opacity p-1"
            >
                ✕
            </button>
        </div>
    );
}
