import React, { useEffect, useState } from 'react';

export default function AchievementToast({ achievement, onClose }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Slide in
        setTimeout(() => setVisible(true), 100);

        // Auto close after 4 seconds
        const timer = setTimeout(() => {
            setVisible(false);
            setTimeout(onClose, 300);
        }, 4000);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`fixed top-20 right-4 z-[200] transition-all duration-300 transform ${visible ? 'translate-x-0 opacity-100' : 'translate-x-[400px] opacity-0'
            }`}>
            <div className="bg-gradient-to-r from-neon-magenta/20 to-neon-cyan/20 backdrop-blur-md border-2 border-neon-cyan p-4 rounded-lg shadow-[0_0_30px_rgba(0,243,255,0.5)] min-w-[300px] max-w-[400px]">
                <div className="flex items-center gap-3">
                    <div className="text-4xl">{achievement.icon}</div>
                    <div className="flex-1">
                        <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Achievement Unlocked!</div>
                        <div className="text-lg font-bold font-orbitron text-neon-cyan mb-1">
                            {achievement.name}
                        </div>
                        <div className="text-sm text-gray-300">
                            {achievement.description}
                        </div>
                    </div>
                </div>

                {/* Progress bar animation */}
                <div className="mt-3 h-1 bg-gray-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-neon-cyan to-neon-magenta"
                        style={{
                            animation: 'progressBar 4s linear forwards'
                        }}
                    />
                </div>
            </div>

            <style>{`
                @keyframes progressBar {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `}</style>
        </div>
    );
}
