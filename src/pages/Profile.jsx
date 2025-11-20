import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    getPlayerStats,
    updateUsername,
    updateAvatar,
    selectGuardianClass,
    getClassModifiers,
    deletePlayerProfile
} from '../services/profileService';
import { GUARDIAN_CLASSES, AVATAR_SETS, CLASS_CONFIG } from '../config/guardianClasses';
import { calculateLevel, calculateRank, getNextLevelProgress } from '../utils/levelUtils';
import { getPlayerAchievements } from '../services/achievementService';
import RankBadge from '../components/RankBadge';
import LevelProgress from '../components/LevelProgress';
import LevelDetailsModal from '../components/LevelDetailsModal';
import RatingDetailsModal from '../components/RatingDetailsModal';
import GuardianClassDetailsModal from '../components/GuardianClassDetailsModal';
import UserAvatar from '../components/UserAvatar';

export default function Profile() {
    const { currentUser, logout, deleteAccount } = useAuth();
    const { userId } = useParams();
    const navigate = useNavigate();

    const isOwnProfile = !userId || (currentUser && currentUser.uid === userId);
    const targetUserId = userId || (currentUser ? currentUser.uid : null);

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [newUsername, setNewUsername] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState('set1');
    const [selectedClass, setSelectedClass] = useState(GUARDIAN_CLASSES.WARRIOR);
    const [saving, setSaving] = useState(false);
    const [unlockedAchievements, setUnlockedAchievements] = useState([]);
    const [error, setError] = useState('');
    const [showLevelModal, setShowLevelModal] = useState(false);
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [showClassModal, setShowClassModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        if (targetUserId) {
            loadStats();
            loadAchievements();
        }
    }, [targetUserId, currentUser]);

    const loadStats = async () => {
        if (!targetUserId) return;
        try {
            const playerStats = await getPlayerStats(targetUserId);
            setStats(playerStats);
            setNewUsername(playerStats.username || '');
            setSelectedAvatar(playerStats.avatarStyle || 'set1');
            setSelectedClass(playerStats.guardianClass || GUARDIAN_CLASSES.WARRIOR);
        } catch (err) {
            console.error('Error loading stats:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadAchievements = async () => {
        try {
            const achievements = await getPlayerAchievements(targetUserId);
            setUnlockedAchievements(achievements.slice(0, 6)); // Show first 6
        } catch (error) {
            console.error('Error loading achievements:', error);
        }
    };

    const handleSaveProfile = async () => {
        if (!currentUser) return;
        setSaving(true);
        setError('');

        try {
            if (newUsername !== stats.username) {
                await updateUsername(currentUser.uid, newUsername);
            }
            if (selectedAvatar !== stats.avatarStyle) {
                await updateAvatar(currentUser.uid, selectedAvatar);
            }
            if (selectedClass !== stats.guardianClass) {
                await selectGuardianClass(currentUser.uid, selectedClass);
            }

            await loadStats();
            setEditMode(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!currentUser) return;
        setSaving(true);
        try {
            // Delete firestore data first
            await deletePlayerProfile(currentUser.uid);
            // Then delete auth account
            await deleteAccount();
            navigate('/login');
        } catch (err) {
            console.error("Error deleting account:", err);
            setError("Failed to delete account. You may need to re-login first.");
            setSaving(false);
            setShowDeleteConfirm(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-bg-dark flex items-center justify-center">
                <div className="text-neon-cyan text-xl font-orbitron animate-pulse">LOADING PROFILE...</div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="min-h-screen bg-bg-dark flex items-center justify-center">
                <div className="text-red-500 text-xl font-orbitron">Error loading profile</div>
            </div>
        );
    }

    const calculatedLevel = calculateLevel(stats.xp || 0);
    const currentRank = calculateRank(calculatedLevel);
    const levelProgress = getNextLevelProgress(stats.xp || 0, calculatedLevel);
    const classModifiers = getClassModifiers(editMode ? selectedClass : stats.guardianClass);

    return (
        <div className="min-h-screen bg-bg-dark text-white font-rajdhani pb-20 md:pb-8">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

            <div className="relative z-10 max-w-6xl mx-auto p-4 md:p-8">
                {/* Header */}
                <div className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <h1 className="text-3xl md:text-5xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-magenta mb-2 animate-gradient bg-[length:200%_auto]">
                            OPERATIVE PROFILE
                        </h1>
                        <p className="text-gray-400 text-sm md:text-base flex items-center gap-2">
                            <span className="inline-block w-2 h-2 bg-neon-cyan rounded-full animate-pulse"></span>
                            System ID: {targetUserId?.slice(0, 8).toUpperCase()}
                        </p>
                    </div>
                    <div
                        className="cursor-pointer hover:scale-105 transition-transform bg-black/40 p-2 rounded border border-white/10 hover:border-neon-cyan/50 backdrop-blur-sm"
                        onClick={() => setShowLevelModal(true)}
                    >
                        <RankBadge rank={currentRank} size="lg" layout="horizontal" />
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                    {/* Left Column - Avatar & Basic Info */}
                    <div className="lg:col-span-1">
                        <div className="cyber-card p-4 md:p-6">
                            {/* Avatar Display */}
                            <div className="flex justify-center mb-4 md:mb-6">
                                <UserAvatar
                                    username={stats.username}
                                    avatarStyle={editMode ? selectedAvatar : stats.avatarStyle}
                                    size="2xl"
                                    className="border-4 border-neon-cyan shadow-[0_0_40px_rgba(0,243,255,0.4)]"
                                />
                            </div>

                            {/* Username */}
                            {editMode ? (
                                <div className="mb-4">
                                    <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider">Username</label>
                                    <input
                                        type="text"
                                        value={newUsername}
                                        onChange={(e) => setNewUsername(e.target.value)}
                                        className="w-full px-3 py-2 bg-black border border-neon-cyan/30 text-white rounded focus:border-neon-cyan outline-none"
                                        maxLength={20}
                                    />
                                </div>
                            ) : (
                                <div className="text-center mb-4">
                                    <div className="text-2xl md:text-3xl font-bold text-white font-orbitron tracking-wider">
                                        {stats.username}
                                    </div>
                                    <div className="text-neon-cyan text-sm font-bold uppercase tracking-widest mt-1">
                                        Level {calculatedLevel} • {currentRank?.name}
                                    </div>
                                </div>
                            )}

                            {/* Class Selection */}
                            <div className="mb-6">
                                <div className="text-xs text-gray-400 uppercase mb-2">Guardian Class</div>
                                {editMode ? (
                                    <select
                                        value={selectedClass}
                                        onChange={(e) => setSelectedClass(e.target.value)}
                                        className="w-full px-3 py-2 bg-black border border-neon-magenta/30 text-neon-magenta rounded outline-none font-orbitron font-bold"
                                    >
                                        {Object.values(GUARDIAN_CLASSES).map(cls => (
                                            <option key={cls} value={cls}>{cls}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="text-xl md:text-2xl font-bold text-neon-magenta font-orbitron">
                                        {stats.guardianClass}
                                    </div>
                                )}
                            </div>

                            {/* Class Details */}
                            <div
                                className="mb-4 p-3 bg-black/30 rounded border border-gray-800 cursor-pointer hover:border-neon-cyan/50 hover:bg-black/50 transition-all group"
                                onClick={() => setShowClassModal(true)}
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <div className="text-xs text-gray-400 group-hover:text-neon-cyan transition-colors">
                                        {CLASS_CONFIG[editMode ? selectedClass : stats.guardianClass]?.description}
                                    </div>
                                    <div className="text-[10px] text-neon-cyan opacity-0 group-hover:opacity-100 transition-opacity">
                                        DETAILS →
                                    </div>
                                </div>
                                <div className="mt-2 pt-2 border-t border-gray-800">
                                    <div className="text-xs text-neon-cyan font-bold uppercase mb-1">
                                        Special Ability: {CLASS_CONFIG[editMode ? selectedClass : stats.guardianClass]?.specialAbility.name}
                                    </div>
                                    <div className="text-[10px] text-gray-500">
                                        {CLASS_CONFIG[editMode ? selectedClass : stats.guardianClass]?.specialAbility.description}
                                    </div>
                                </div>
                            </div>

                            {/* Class Modifiers */}
                            <div className="border border-gray-800 rounded p-3 mb-4">
                                <div className="text-xs text-gray-400 uppercase mb-2">Class Bonuses</div>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">HP:</span>
                                        <span className={classModifiers.hp >= 0 ? 'text-green-400' : 'text-red-400'}>
                                            {classModifiers.hp >= 0 ? '+' : ''}{classModifiers.hp}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">ATK:</span>
                                        <span className={classModifiers.attack >= 0 ? 'text-green-400' : 'text-red-400'}>
                                            {classModifiers.attack >= 0 ? '+' : ''}{classModifiers.attack}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">DEF:</span>
                                        <span className={classModifiers.defense >= 0 ? 'text-green-400' : 'text-red-400'}>
                                            {classModifiers.defense >= 0 ? '+' : ''}{classModifiers.defense}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Energy:</span>
                                        <span className={classModifiers.maxEnergy >= 0 ? 'text-green-400' : 'text-red-400'}>
                                            {classModifiers.maxEnergy >= 0 ? '+' : ''}{classModifiers.maxEnergy}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Avatar Selection in Edit Mode */}
                            {editMode && (
                                <div className="mb-4">
                                    <div className="text-xs text-gray-400 uppercase mb-2">Avatar Style</div>
                                    <div className="grid grid-cols-4 gap-2 max-h-60 overflow-y-auto custom-scrollbar">
                                        {[...AVATAR_SETS, ...(stats.ownedAvatars || [])].map(set => (
                                            <button
                                                key={set}
                                                onClick={() => setSelectedAvatar(set)}
                                                className={`rounded-full p-1 transition-all ${selectedAvatar === set ? 'ring-2 ring-neon-cyan ring-offset-2 ring-offset-black' : 'opacity-70 hover:opacity-100'
                                                    }`}
                                            >
                                                <UserAvatar
                                                    username={stats.username}
                                                    avatarStyle={set}
                                                    size="md"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Edit/Save Buttons */}
                            {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
                            {editMode ? (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleSaveProfile}
                                        disabled={saving}
                                        className="flex-1 cyber-btn px-4 py-2 text-sm font-bold disabled:opacity-50"
                                    >
                                        {saving ? 'SAVING...' : 'SAVE'}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setEditMode(false);
                                            setNewUsername(stats.username);
                                            setSelectedAvatar(stats.avatarStyle);
                                            setSelectedClass(stats.guardianClass);
                                            setError('');
                                        }}
                                        className="flex-1 cyber-btn-danger px-4 py-2 text-sm font-bold"
                                    >
                                        CANCEL
                                    </button>
                                </div>
                            ) : (
                                isOwnProfile && (
                                    <button
                                        onClick={() => setEditMode(true)}
                                        className="w-full cyber-btn px-4 py-2 text-sm font-bold"
                                    >
                                        EDIT PROFILE
                                    </button>
                                )
                            )}
                        </div>
                    </div>

                    {/* Right Column - Stats & Achievements */}
                    <div className="lg:col-span-2 space-y-4 md:space-y-6">

                        {/* Combat Stats */}
                        <div className="cyber-card p-4 md:p-6">
                            <h3 className="text-xl md:text-2xl font-bold font-orbitron text-neon-cyan mb-4 md:mb-6">COMBAT STATISTICS</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                                <StatCard label="Victories" value={stats.wins || 0} color="green" />
                                <StatCard label="Defeats" value={stats.losses || 0} color="red" />
                                <StatCard label="Win Rate" value={`${stats.winRate}%`} color="cyan" />
                                <StatCard label="Total Battles" value={stats.totalBattles || 0} color="yellow" />
                            </div>
                        </div>

                        {/* Economy Stats */}
                        <div className="cyber-card p-4 md:p-6">
                            <h3 className="text-xl md:text-2xl font-bold font-orbitron text-neon-yellow mb-4 md:mb-6">RESOURCES</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                                <StatCard label="Credits" value={stats.coins || 0} color="yellow" />
                                <StatCard label="Level" value={calculatedLevel} color="magenta" />
                                <div onClick={() => setShowRatingModal(true)} className="cursor-pointer hover:scale-105 transition-transform">
                                    <StatCard label="Rating" value={stats.rating || 1000} color="cyan" />
                                </div>
                            </div>
                        </div>

                        {/* Achievements */}
                        <div className="cyber-card p-4 md:p-6">
                            <div className="flex justify-between items-center mb-4 md:mb-6">
                                <h3 className="text-xl md:text-2xl font-bold font-orbitron text-neon-magenta">ACHIEVEMENTS</h3>
                                <button
                                    onClick={() => navigate('/achievements')}
                                    className="text-xs text-neon-cyan hover:text-white transition-colors font-bold"
                                >
                                    VIEW ALL →
                                </button>
                            </div>
                            {unlockedAchievements && unlockedAchievements.length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {unlockedAchievements.map((achievement) => (
                                        <div
                                            key={achievement.id}
                                            className="border border-neon-magenta/30 bg-neon-magenta/5 p-3 rounded text-center group hover:border-neon-magenta/60 transition-all cursor-pointer"
                                            onClick={() => navigate('/achievements')}
                                        >
                                            <div className="text-3xl mb-1 group-hover:scale-110 transition-transform">{achievement.icon}</div>
                                            <div className="text-xs text-gray-300 font-bold">{achievement.name}</div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 py-8">
                                    <div className="text-4xl mb-2">🔒</div>
                                    <p>No achievements unlocked yet</p>
                                    <p className="text-sm mt-1">Keep battling to earn rewards!</p>
                                    <button
                                        onClick={() => navigate('/achievements')}
                                        className="mt-3 text-xs text-neon-cyan hover:text-white font-bold"
                                    >
                                        View All Achievements →
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Inventory */}
                        <div className="cyber-card p-4 md:p-6">
                            <h3 className="text-xl md:text-2xl font-bold font-orbitron text-white mb-4 md:mb-6">INVENTORY</h3>
                            {stats.inventory && stats.inventory.length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
                                    {stats.inventory.map((item, idx) => (
                                        <div key={idx} className="border border-gray-700 bg-black/50 p-2 md:p-3 rounded text-center text-xs md:text-sm">
                                            {item}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 py-4">
                                    No items owned. Visit the marketplace!
                                </div>
                            )}
                        </div>

                        {/* System Purge (Danger Zone) - Only for own profile */}
                        {isOwnProfile && (
                            <div className="max-w-6xl mx-auto px-4 md:px-8 mt-8 mb-8">
                                <div className="border border-red-900/50 bg-black/80 p-4 md:p-6 rounded relative overflow-hidden group">
                                    {/* Scanline effect */}
                                    <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_50%,rgba(220,38,38,0.05)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
                                    <div className="absolute inset-0 border-2 border-red-900/30 rounded pointer-events-none group-hover:border-red-600/50 transition-colors duration-500"></div>

                                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
                                        <div>
                                            <h3 className="text-xl font-black font-orbitron text-red-600 mb-2 flex items-center gap-2">
                                                <span className="animate-pulse">⚠️</span> SYSTEM PURGE
                                            </h3>
                                            <p className="text-gray-400 text-sm">
                                                Irreversible data wipe. All progress will be lost.
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setShowDeleteConfirm(true)}
                                            className="px-6 py-3 border border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition-all duration-300 font-bold text-sm uppercase tracking-widest font-orbitron shadow-[0_0_15px_rgba(220,38,38,0.2)] hover:shadow-[0_0_25px_rgba(220,38,38,0.5)]"
                                        >
                                            INITIATE DELETION
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Delete Confirmation Modal */}
                        {showDeleteConfirm && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                                <div className="bg-black border-2 border-red-500 p-6 max-w-md w-full relative shadow-[0_0_50px_rgba(220,38,38,0.3)]">
                                    <h3 className="text-2xl font-black font-orbitron text-red-500 mb-4">CONFIRM DELETION</h3>
                                    <p className="text-gray-300 mb-6">
                                        Are you sure you want to delete your account? This action is <span className="text-red-500 font-bold">IRREVERSIBLE</span>.
                                        All your progress, items, and stats will be lost forever.
                                    </p>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => setShowDeleteConfirm(false)}
                                            className="flex-1 px-4 py-3 border border-gray-700 hover:bg-gray-800 text-white font-bold"
                                        >
                                            CANCEL
                                        </button>
                                        <button
                                            onClick={handleDeleteAccount}
                                            disabled={saving}
                                            className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-bold"
                                        >
                                            {saving ? 'DELETING...' : 'DELETE EVERYTHING'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {stats && (
                <LevelDetailsModal
                    isOpen={showLevelModal}
                    onClose={() => setShowLevelModal(false)}
                    stats={{ ...stats, level: calculatedLevel }}
                    rank={currentRank}
                    progress={levelProgress}
                />
            )}

            {stats && (
                <RatingDetailsModal
                    isOpen={showRatingModal}
                    onClose={() => setShowRatingModal(false)}
                    stats={stats}
                />
            )}

            {stats && (
                <GuardianClassDetailsModal
                    isOpen={showClassModal}
                    onClose={() => setShowClassModal(false)}
                    currentClass={stats.guardianClass}
                />
            )}
        </div>
    );
}

function StatCard({ label, value, color }) {
    const colorClasses = {
        green: 'text-green-400 border-green-500/30 bg-green-500/5',
        red: 'text-red-400 border-red-500/30 bg-red-500/5',
        cyan: 'text-neon-cyan border-neon-cyan/30 bg-neon-cyan/5',
        yellow: 'text-neon-yellow border-neon-yellow/30 bg-neon-yellow/5',
        magenta: 'text-neon-magenta border-neon-magenta/30 bg-neon-magenta/5'
    };

    return (
        <div className={`border rounded p-3 md:p-4 ${colorClasses[color]}`}>
            <div className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider mb-1">{label}</div>
            <div className={`text-2xl md:text-3xl font-black font-mono ${colorClasses[color].split(' ')[0]}`}>
                {value}
            </div>
        </div>
    );
}
