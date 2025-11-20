import React from 'react';

export default function Modal({ isOpen, onClose, title, message, type = 'info', children }) {
    if (!isOpen) return null;

    const typeStyles = {
        error: 'border-red-500 bg-red-950/50',
        success: 'border-green-500 bg-green-950/50',
        info: 'border-neon-cyan bg-gray-900/95'
    };

    const iconMap = {
        error: '⚠️',
        success: '✅',
        info: 'ℹ️'
    };

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-3 sm:p-4 md:p-6">
            <div className={`cyber-card max-w-full sm:max-w-lg md:max-w-2xl w-full border-2 ${typeStyles[type]} animate-fade-in relative max-h-[90vh] sm:max-h-[85vh] flex flex-col`}>
                {/* Header - Fixed */}
                <div className="flex-shrink-0 p-4 sm:p-6 pb-3 sm:pb-4">
                    <button
                        onClick={onClose}
                        className="absolute top-3 sm:top-4 right-3 sm:right-4 text-gray-400 hover:text-white transition-colors text-xl sm:text-2xl z-10"
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                    {title && (
                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold font-orbitron text-white mb-2 pr-8 sm:pr-10">
                            {title}
                        </h3>
                    )}
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-4 sm:pb-6 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
                    <div className="flex items-start gap-3 sm:gap-4">
                        {message && <div className="text-3xl sm:text-4xl flex-shrink-0">{iconMap[type]}</div>}
                        <div className="flex-1 min-w-0">
                            {message && <p className="text-sm sm:text-base text-gray-300">{message}</p>}
                            {children}
                        </div>
                    </div>
                </div>

                {/* Footer - Fixed */}
                <div className="flex-shrink-0 flex justify-end px-4 sm:px-6 pb-4 sm:pb-6 pt-2 border-t border-gray-800/50">
                    <button
                        onClick={onClose}
                        className="cyber-btn px-4 sm:px-6 py-2 text-sm font-bold"
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>
    );
}
