import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function GameGuide() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-bg-dark text-white font-rajdhani p-4 md:p-8 relative overflow-hidden">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none"></div>

            <div className="max-w-5xl mx-auto relative z-10">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-6xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-magenta mb-4 filter drop-shadow-[0_0_10px_rgba(0,243,255,0.5)]">
                        OPERATIVE MANUAL
                    </h1>
                    <p className="text-xl text-neon-cyan font-mono tracking-widest">GUARDIAN BATTLE SYSTEM V.2.0</p>
                    <button
                        onClick={() => navigate(-1)}
                        className="mt-6 px-6 py-2 border border-neon-cyan/50 text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all duration-300 font-bold uppercase tracking-wider"
                    >
                        ← Return to System
                    </button>
                </div>

                <div className="space-y-12">
                    {/* Section 1: Introduction */}
                    <section className="cyber-card p-6 md:p-8 border-l-4 border-l-neon-cyan">
                        <h2 className="text-2xl md:text-3xl font-bold font-orbitron text-white mb-4 flex items-center gap-3">
                            <span className="text-neon-cyan">01 //</span> MISSION OVERVIEW
                        </h2>
                        <p className="text-gray-300 leading-relaxed text-lg">
                            Guardian Battle is a high-stakes, turn-based tactical combat simulation. As a Guardian, you must engage in digital warfare against other operatives or AI systems. Your objective is simple: deplete your opponent's Integrity (HP) to zero before they do the same to you.
                        </p>
                    </section>

                    {/* Section 2: Classes */}
                    <section className="cyber-card p-6 md:p-8 border-l-4 border-l-neon-magenta">
                        <h2 className="text-2xl md:text-3xl font-bold font-orbitron text-white mb-6 flex items-center gap-3">
                            <span className="text-neon-magenta">02 //</span> GUARDIAN CLASSES
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Warrior */}
                            <div className="bg-black/40 p-4 rounded border border-red-500/30 hover:border-red-500/80 transition-all">
                                <h3 className="text-xl font-bold text-red-500 mb-2 font-orbitron">WARRIOR</h3>
                                <p className="text-sm text-gray-400 mb-4">Heavy melee specialist with high durability.</p>
                                <ul className="space-y-2 text-sm">
                                    <li className="flex justify-between"><span className="text-gray-500">HP:</span> <span className="text-green-400">High</span></li>
                                    <li className="flex justify-between"><span className="text-gray-500">ATK:</span> <span className="text-yellow-400">Medium</span></li>
                                    <li className="flex justify-between"><span className="text-gray-500">SPD:</span> <span className="text-red-400">Low</span></li>
                                </ul>
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <span className="text-xs font-bold text-red-500 uppercase">Special: Iron Cleave</span>
                                    <p className="text-xs text-gray-500 mt-1">Deals massive damage but requires high energy.</p>
                                </div>
                            </div>

                            {/* Mage */}
                            <div className="bg-black/40 p-4 rounded border border-neon-cyan/30 hover:border-neon-cyan/80 transition-all">
                                <h3 className="text-xl font-bold text-neon-cyan mb-2 font-orbitron">MAGE</h3>
                                <p className="text-sm text-gray-400 mb-4">Glass cannon with devastating spells.</p>
                                <ul className="space-y-2 text-sm">
                                    <li className="flex justify-between"><span className="text-gray-500">HP:</span> <span className="text-red-400">Low</span></li>
                                    <li className="flex justify-between"><span className="text-gray-500">ATK:</span> <span className="text-green-400">Very High</span></li>
                                    <li className="flex justify-between"><span className="text-gray-500">SPD:</span> <span className="text-yellow-400">Medium</span></li>
                                </ul>
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <span className="text-xs font-bold text-neon-cyan uppercase">Special: Arcane Blast</span>
                                    <p className="text-xs text-gray-500 mt-1">High damage magical attack that ignores some defense.</p>
                                </div>
                            </div>

                            {/* Rogue */}
                            <div className="bg-black/40 p-4 rounded border border-neon-yellow/30 hover:border-neon-yellow/80 transition-all">
                                <h3 className="text-xl font-bold text-neon-yellow mb-2 font-orbitron">ROGUE</h3>
                                <p className="text-sm text-gray-400 mb-4">Agile striker with critical hit potential.</p>
                                <ul className="space-y-2 text-sm">
                                    <li className="flex justify-between"><span className="text-gray-500">HP:</span> <span className="text-yellow-400">Medium</span></li>
                                    <li className="flex justify-between"><span className="text-gray-500">ATK:</span> <span className="text-green-400">High</span></li>
                                    <li className="flex justify-between"><span className="text-gray-500">SPD:</span> <span className="text-green-400">Very High</span></li>
                                </ul>
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <span className="text-xs font-bold text-neon-yellow uppercase">Special: Shadow Strike</span>
                                    <p className="text-xs text-gray-500 mt-1">Fast attack with high critical chance.</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 3: Combat System */}
                    <section className="cyber-card p-6 md:p-8 border-l-4 border-l-neon-yellow">
                        <h2 className="text-2xl md:text-3xl font-bold font-orbitron text-white mb-6 flex items-center gap-3">
                            <span className="text-neon-yellow">03 //</span> COMBAT PROTOCOLS
                        </h2>
                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="w-full md:w-1/3">
                                    <div className="bg-red-500/20 border border-red-500 p-3 text-center font-bold text-red-500 mb-2">ATTACK</div>
                                    <p className="text-sm text-gray-400">Basic offensive maneuver. Deals damage based on your ATK stat minus opponent's DEF. Generates small amount of Energy.</p>
                                </div>
                                <div className="w-full md:w-1/3">
                                    <div className="bg-blue-500/20 border border-blue-500 p-3 text-center font-bold text-blue-500 mb-2">DEFEND</div>
                                    <p className="text-sm text-gray-400">Defensive stance. Reduces incoming damage for the next turn and restores a significant amount of Energy.</p>
                                </div>
                                <div className="w-full md:w-1/3">
                                    <div className="bg-neon-magenta/20 border border-neon-magenta p-3 text-center font-bold text-neon-magenta mb-2">SPECIAL</div>
                                    <p className="text-sm text-gray-400">Ultimate ability. Requires full Energy bar. Unleashes your class-specific devastating move.</p>
                                </div>
                            </div>
                            <div className="bg-black/30 p-4 rounded border border-white/10">
                                <h4 className="font-bold text-neon-cyan mb-2">⚡ ENERGY SYSTEM</h4>
                                <p className="text-sm text-gray-300">Energy is required for Special attacks. You gain energy by taking actions (Attacking) or resting (Defending). Managing your energy is key to victory.</p>
                            </div>
                        </div>
                    </section>

                    {/* Section 4: Stats */}
                    <section className="cyber-card p-6 md:p-8 border-l-4 border-l-green-500">
                        <h2 className="text-2xl md:text-3xl font-bold font-orbitron text-white mb-6 flex items-center gap-3">
                            <span className="text-green-500">04 //</span> SYSTEM STATS
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex items-center gap-4 p-3 bg-black/40 rounded">
                                <div className="w-10 h-10 rounded bg-red-500/20 flex items-center justify-center text-red-500 font-bold">HP</div>
                                <div>
                                    <div className="font-bold text-white">INTEGRITY</div>
                                    <div className="text-xs text-gray-500">Your health points. Reach 0 and you are terminated.</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-black/40 rounded">
                                <div className="w-10 h-10 rounded bg-neon-magenta/20 flex items-center justify-center text-neon-magenta font-bold">ATK</div>
                                <div>
                                    <div className="font-bold text-white">FIREPOWER</div>
                                    <div className="text-xs text-gray-500">Determines damage dealt to opponents.</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-black/40 rounded">
                                <div className="w-10 h-10 rounded bg-blue-500/20 flex items-center justify-center text-blue-500 font-bold">DEF</div>
                                <div>
                                    <div className="font-bold text-white">PLATING</div>
                                    <div className="text-xs text-gray-500">Reduces incoming damage from attacks.</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-black/40 rounded">
                                <div className="w-10 h-10 rounded bg-neon-cyan/20 flex items-center justify-center text-neon-cyan font-bold">SPD</div>
                                <div>
                                    <div className="font-bold text-white">VELOCITY</div>
                                    <div className="text-xs text-gray-500">Determines turn order and dodge chance.</div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                <div className="mt-12 text-center">
                    <button
                        onClick={() => navigate('/')}
                        className="px-8 py-4 bg-neon-cyan text-black font-black text-xl tracking-widest uppercase hover:bg-white hover:shadow-[0_0_20px_rgba(0,243,255,0.5)] transition-all duration-300 clip-path-polygon"
                    >
                        INITIATE SYSTEM
                    </button>
                </div>
            </div>
        </div>
    );
}
