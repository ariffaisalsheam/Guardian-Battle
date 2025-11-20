import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ errorInfo });
    }

    handleReload = () => {
        window.location.reload();
    };

    handleHome = () => {
        window.location.href = '/';
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-black text-white font-rajdhani flex items-center justify-center p-4 relative overflow-hidden">
                    {/* Background Glitch Effect */}
                    <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,0,0,0.05)_50%,transparent_75%,transparent_100%)] bg-[length:20px_20px] animate-scan-lines pointer-events-none"></div>

                    <div className="cyber-card max-w-lg w-full p-8 border-red-500 shadow-[0_0_50px_rgba(220,38,38,0.2)] relative z-10 text-center">
                        <div className="text-6xl mb-4 animate-pulse">⚠️</div>
                        <h1 className="text-3xl md:text-4xl font-black font-orbitron text-red-500 mb-2 tracking-widest">
                            SYSTEM FAILURE
                        </h1>
                        <div className="h-px w-full bg-gradient-to-r from-transparent via-red-500 to-transparent mb-6"></div>

                        <p className="text-gray-300 mb-6 font-mono text-sm md:text-base">
                            A critical error has occurred in the neural link. The system has been compromised.
                        </p>

                        {this.state.error && (
                            <div className="bg-red-950/30 border border-red-900/50 p-4 rounded mb-6 text-left overflow-auto max-h-32 scrollbar-thin">
                                <code className="text-red-400 text-xs font-mono">
                                    {this.state.error.toString()}
                                </code>
                            </div>
                        )}

                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={this.handleReload}
                                className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold font-orbitron tracking-wider rounded clip-path-polygon transition-all hover:shadow-[0_0_20px_rgba(220,38,38,0.5)]"
                            >
                                REBOOT SYSTEM
                            </button>
                            <button
                                onClick={this.handleHome}
                                className="px-6 py-3 border border-red-500 text-red-500 hover:bg-red-500/10 font-bold font-orbitron tracking-wider rounded clip-path-polygon transition-all"
                            >
                                EMERGENCY EXIT
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
