import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, signup } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                await login(email, password);
            } else {
                await signup(email, password, username || email.split('@')[0]);
            }
            navigate('/');
        } catch (err) {
            setError('Failed to ' + (isLogin ? 'log in' : 'create an account') + ': ' + err.message);
        }

        setLoading(false);
    }

    return (
        <div className="min-h-screen bg-bg-dark text-white font-rajdhani flex items-center justify-center relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1515630278258-407f66498911?q=80&w=2098&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-bg-dark"></div>

            {/* Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.03)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none"></div>

            <div className="cyber-card p-5 sm:p-8 md:p-10 lg:p-12 w-full max-w-sm sm:max-w-md lg:max-w-lg mx-3 sm:mx-4 relative z-10 border-t-4 border-t-neon-cyan group">
                {/* Corner Accents */}
                <div className="corner-accent corner-accent-tl"></div>
                <div className="corner-accent corner-accent-tr"></div>
                <div className="corner-accent corner-accent-bl"></div>
                <div className="corner-accent corner-accent-br"></div>

                {/* Scanline Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_50%,rgba(0,243,255,0.02)_50%)] bg-[length:100%_4px] pointer-events-none animate-scan-lines"></div>

                <div className="text-center mb-8 sm:mb-10 relative z-10">
                    <h2
                        className="text-3xl sm:text-4xl md:text-5xl font-black font-orbitron mb-2 tracking-widest text-white text-glitch"
                        data-text={isLogin ? 'ACCESS' : 'REGISTER'}
                    >
                        {isLogin ? 'ACCESS' : 'REGISTER'}
                    </h2>
                    <div className="h-1 w-16 sm:w-24 md:w-32 bg-neon-cyan mx-auto shadow-[0_0_10px_var(--neon-cyan)]"></div>
                    <p className="text-neon-cyan/70 text-xs sm:text-sm mt-2 font-mono tracking-widest">SECURE TERMINAL V.2.0</p>
                </div>

                {error && (
                    <div className="mb-6 p-3 sm:p-4 bg-red-900/20 border border-red-500/50 text-red-400 text-xs sm:text-sm font-bold text-center rounded relative overflow-hidden animate-shake">
                        <div className="absolute inset-0 bg-red-500/5 animate-pulse"></div>
                        <span className="relative z-10 flex items-center justify-center gap-2">
                            <span>⚠️</span> {error}
                        </span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6 relative z-10">
                    <div className="input-cyber-wrapper">
                        <input
                            type="email"
                            placeholder=" "
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full p-3 sm:p-4 text-sm sm:text-base input-cyber focus:outline-none"
                        />
                        <label className="absolute left-3 sm:left-4 top-3 sm:top-4 text-gray-500 text-sm sm:text-base transition-all duration-300 pointer-events-none">
                            EMAIL ADDRESS
                        </label>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-neon-cyan/50 pointer-events-none">
                            ✉
                        </div>
                    </div>

                    {!isLogin && (
                        <div className="input-cyber-wrapper animate-fade-in">
                            <input
                                type="text"
                                placeholder=" "
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                minLength={3}
                                maxLength={20}
                                className="w-full p-3 sm:p-4 text-sm sm:text-base input-cyber focus:outline-none"
                            />
                            <label className="absolute left-3 sm:left-4 top-3 sm:top-4 text-gray-500 text-sm sm:text-base transition-all duration-300 pointer-events-none">
                                USERNAME (OPTIONAL)
                            </label>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-neon-cyan/50 pointer-events-none">
                                👤
                            </div>
                        </div>
                    )}

                    <div className="input-cyber-wrapper">
                        <input
                            type="password"
                            placeholder=" "
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full p-3 sm:p-4 text-sm sm:text-base input-cyber focus:outline-none"
                        />
                        <label className="absolute left-3 sm:left-4 top-3 sm:top-4 text-gray-500 text-sm sm:text-base transition-all duration-300 pointer-events-none">
                            PASSWORD
                        </label>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-neon-cyan/50 pointer-events-none">
                            🔒
                        </div>
                    </div>

                    <button
                        disabled={loading}
                        type="submit"
                        className="w-full py-3 sm:py-4 bg-neon-cyan text-black font-black text-base sm:text-lg md:text-xl uppercase tracking-widest hover:bg-white hover:shadow-[0_0_20px_rgba(0,243,255,0.5)] transition-all duration-300 clip-path-polygon mt-2 sm:mt-4 touch-target-comfortable relative overflow-hidden group/btn"
                    >
                        <span className="relative z-10">{loading ? 'PROCESSING...' : (isLogin ? 'ESTABLISH LINK' : 'INITIALIZE')}</span>
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300"></div>
                    </button>
                </form>

                <div className="mt-8 sm:mt-10 text-center text-gray-400 text-xs sm:text-sm relative z-10 flex flex-col gap-4">
                    <div>
                        {isLogin ? 'NEW OPERATIVE? ' : 'ALREADY REGISTERED? '}
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-neon-cyan hover:text-white font-bold uppercase tracking-wider underline decoration-neon-cyan/50 hover:decoration-white underline-offset-4 transition-all touch-target ml-1"
                        >
                            {isLogin ? 'INITIALIZE PROTOCOL' : 'ACCESS TERMINAL'}
                        </button>
                    </div>
                    <button
                        onClick={() => navigate('/guide')}
                        className="text-gray-500 hover:text-neon-cyan transition-colors text-xs uppercase tracking-widest"
                    >
                        [ ACCESS OPERATIVE MANUAL ]
                    </button>
                </div>
            </div>
        </div>
    );
}
