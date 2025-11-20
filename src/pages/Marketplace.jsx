import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { marketplaceItems, buyItem, getUserData } from '../services/marketplaceService';
import { PREMIUM_AVATARS, purchaseAvatar } from '../services/profileService';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

export default function Marketplace() {
    const { currentUser } = useAuth();
    const { success, error: toastError } = useToast();
    const [coins, setCoins] = useState(0);
    const [inventory, setInventory] = useState([]);
    const [ownedAvatars, setOwnedAvatars] = useState([]);
    // const [message, setMessage] = useState(''); // Removed in favor of toasts
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('gear'); // 'gear' or 'avatars'
    const navigate = useNavigate();

    useEffect(() => {
        if (currentUser) {
            loadUserData();
        }
    }, [currentUser]);

    async function loadUserData() {
        const data = await getUserData(currentUser.uid);
        setCoins(data.coins || 500);
        setInventory(data.inventory || []);
        setOwnedAvatars(data.ownedAvatars || []);
    }

    async function handleBuy(item) {
        if (coins < item.price) {
            toastError('INSUFFICIENT FUNDS');
            return;
        }
        setLoading(true);
        try {
            await buyItem(currentUser.uid, item);
            success(`ACQUIRED: ${item.name}`);
            loadUserData(); // Refresh data
        } catch (error) {
            toastError(`TRANSACTION FAILED: ${error.message}`);
        } finally {
            setLoading(false);
        }
    }

    async function handleBuyAvatar(avatar) {
        if (coins < avatar.price) {
            toastError('INSUFFICIENT FUNDS');
            return;
        }
        setLoading(true);
        try {
            await purchaseAvatar(currentUser.uid, avatar.id, avatar.price);
            success(`ACQUIRED: ${avatar.name}`);
            loadUserData(); // Refresh data
        } catch (error) {
            toastError(`TRANSACTION FAILED: ${error.message}`);
        } finally {
            setLoading(false);
        }
    }

    const getItemCount = (itemName) => inventory.filter(i => i === itemName).length;

    return (
        <div className="min-h-screen bg-bg-dark text-white p-3 sm:p-4 md:p-6 lg:p-8 font-rajdhani relative overflow-x-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-l from-transparent via-neon-magenta to-transparent opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-neon-cyan/10 blur-[100px] rounded-full pointer-events-none"></div>

            <div className="flex flex-col sm:flex-row md:justify-end items-stretch sm:items-center mb-4 sm:mb-5 md:mb-6 lg:mb-8 gap-3 sm:gap-4">
                <div className="cyber-card w-full sm:w-auto px-4 sm:px-6 md:px-8 py-2.5 sm:py-3 md:py-4 border-neon-yellow flex justify-between sm:justify-center items-center gap-3 sm:gap-4">
                    <span className="text-gray-400 font-orbitron text-[10px] sm:text-xs md:text-sm">CREDITS</span>
                    <span className="text-xl sm:text-2xl md:text-3xl font-bold text-neon-yellow font-mono">{coins}</span>
                </div>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-1 sm:mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 font-orbitron tracking-wider text-center sm:text-left">
                BLACK <span className="text-neon-magenta">MARKET</span>
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-400 mb-4 sm:mb-5 md:mb-6 lg:mb-8 xl:mb-12 max-w-2xl text-center sm:text-left">Upgrade your guardian with illegal tech and combat enhancements.</p>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-white/10">
                <button
                    onClick={() => setActiveTab('gear')}
                    className={`pb-2 px-4 font-bold font-orbitron tracking-wider transition-colors ${activeTab === 'gear' ? 'text-neon-cyan border-b-2 border-neon-cyan' : 'text-gray-500 hover:text-white'}`}
                >
                    COMBAT GEAR
                </button>
                <button
                    onClick={() => setActiveTab('avatars')}
                    className={`pb-2 px-4 font-bold font-orbitron tracking-wider transition-colors ${activeTab === 'avatars' ? 'text-neon-magenta border-b-2 border-neon-magenta' : 'text-gray-500 hover:text-white'}`}
                >
                    PREMIUM AVATARS
                </button>
            </div>

            {/* Removed inline message display in favor of toasts */}

            {activeTab === 'gear' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 lg:gap-6 xl:gap-8 pb-20">
                    {marketplaceItems.map(item => {
                        const count = getItemCount(item.name);
                        const isOwned = count > 0;
                        const canBuy = coins >= item.price && (item.type === 'consumable' || !isOwned);

                        return (
                            <div key={item.id} className="cyber-card p-3 sm:p-4 md:p-5 lg:p-6 group hover:border-neon-magenta transition-colors duration-300 flex flex-col">
                                <div className="flex justify-between items-start mb-2 sm:mb-3 md:mb-4">
                                    <h3 className="text-base sm:text-lg md:text-xl font-bold font-orbitron text-white group-hover:text-neon-magenta transition-colors">{item.name}</h3>
                                    <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-gray-800 text-[9px] sm:text-[10px] md:text-xs text-gray-400 uppercase rounded flex-shrink-0 ml-2">{item.type}</span>
                                </div>
                                <p className="text-xs sm:text-sm md:text-base text-gray-400 mb-3 sm:mb-4 md:mb-5 lg:mb-6 min-h-[2.5rem] sm:min-h-[3rem] line-clamp-2">{item.description}</p>

                                {isOwned && (
                                    <div className="mb-2 sm:mb-3 md:mb-4 text-xs sm:text-sm text-neon-cyan font-bold">
                                        OWNED: {count}
                                    </div>
                                )}

                                <div className="flex justify-between items-center mt-auto">
                                    <span className="text-lg sm:text-xl md:text-2xl font-bold text-neon-yellow">{item.price} <span className="text-[10px] sm:text-xs text-gray-500">CR</span></span>
                                    <button
                                        onClick={() => handleBuy(item)}
                                        disabled={loading || !canBuy}
                                        className={`
                                            px-3 sm:px-4 md:px-5 lg:px-6 py-1.5 sm:py-2 text-xs sm:text-sm md:text-base font-bold uppercase tracking-wider transition-all duration-300 clip-path-polygon touch-target
                                            ${canBuy
                                                ? 'bg-neon-magenta text-black hover:bg-white hover:shadow-[0_0_15px_rgba(255,0,255,0.5)]'
                                                : 'bg-gray-800 text-gray-600 cursor-not-allowed'}
                                        `}
                                    >
                                        {item.type === 'consumable' ? 'BUY' : (isOwned ? 'OWNED' : 'BUY')}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 lg:gap-6 xl:gap-8 pb-20">
                    {PREMIUM_AVATARS.map(avatar => {
                        const isOwned = ownedAvatars.includes(avatar.id);
                        const canBuy = coins >= avatar.price && !isOwned;

                        return (
                            <div key={avatar.id} className="cyber-card p-3 sm:p-4 md:p-5 lg:p-6 group hover:border-neon-cyan transition-colors duration-300 flex flex-col">
                                <div className="aspect-square w-full mb-4 overflow-hidden rounded border border-white/10 group-hover:border-neon-cyan/50 transition-all">
                                    <img src={avatar.src} alt={avatar.name} className="w-full h-full object-cover" />
                                </div>

                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-base sm:text-lg md:text-xl font-bold font-orbitron text-white group-hover:text-neon-cyan transition-colors">{avatar.name}</h3>
                                </div>

                                {isOwned && (
                                    <div className="mb-2 sm:mb-3 md:mb-4 text-xs sm:text-sm text-neon-cyan font-bold">
                                        OWNED
                                    </div>
                                )}

                                <div className="flex justify-between items-center mt-auto">
                                    <span className="text-lg sm:text-xl md:text-2xl font-bold text-neon-yellow">{avatar.price} <span className="text-[10px] sm:text-xs text-gray-500">CR</span></span>
                                    <button
                                        onClick={() => handleBuyAvatar(avatar)}
                                        disabled={loading || !canBuy || isOwned}
                                        className={`
                                            px-3 sm:px-4 md:px-5 lg:px-6 py-1.5 sm:py-2 text-xs sm:text-sm md:text-base font-bold uppercase tracking-wider transition-all duration-300 clip-path-polygon touch-target
                                            ${isOwned
                                                ? 'bg-gray-800 text-neon-cyan cursor-default'
                                                : canBuy
                                                    ? 'bg-neon-cyan text-black hover:bg-white hover:shadow-[0_0_15px_rgba(0,255,255,0.5)]'
                                                    : 'bg-gray-800 text-gray-600 cursor-not-allowed'}
                                        `}
                                    >
                                        {isOwned ? 'OWNED' : 'BUY'}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
