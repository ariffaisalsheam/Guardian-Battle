import React from 'react';
import { PREMIUM_AVATARS } from '../services/profileService';

const UserAvatar = ({ username, avatarStyle, size = 'md', className = '' }) => {
    const sizeMap = {
        sm: 'w-8 h-8',
        md: 'w-12 h-12',
        lg: 'w-24 h-24',
        xl: 'w-32 h-32',
        '2xl': 'w-48 h-48'
    };

    const pixelSize = {
        sm: '50x50',
        md: '100x100',
        lg: '200x200',
        xl: '300x300',
        '2xl': '400x400'
    };

    // Default to set1 if not provided
    const set = avatarStyle || 'set1';
    const name = username || 'player';

    // Check for Premium Avatar
    const premiumAvatar = PREMIUM_AVATARS.find(pa => pa.id === set);

    let avatarUrl;
    if (premiumAvatar) {
        avatarUrl = premiumAvatar.src;
    } else {
        // Map extended sets to RoboHash configurations
        const getAvatarConfig = (style) => {
            switch (style) {
                case 'set6': return { set: 'set1', bg: 'bg2' }; // Robots with bg2
                case 'set7': return { set: 'set2', bg: 'bg2' }; // Monsters with bg2
                case 'set8': return { set: 'set3', bg: 'bg2' }; // Heads with bg2
                default: return { set: style, bg: 'bg1' };
            }
        };

        const config = getAvatarConfig(set);
        avatarUrl = `https://robohash.org/${name}-${config.set}?set=${config.set}&bgset=${config.bg}&size=${pixelSize[size] || '100x100'}`;
    }

    return (
        <div className={`relative rounded-full overflow-hidden border-2 border-neon-cyan shadow-[0_0_10px_rgba(0,243,255,0.3)] ${sizeMap[size] || sizeMap.md} ${className}`}>
            <img
                src={avatarUrl}
                alt={`${name}'s avatar`}
                className="w-full h-full object-cover bg-black/50"
                onError={(e) => {
                    // Only fallback to UI Avatars if it's NOT a premium avatar (or if premium fails loading)
                    if (!premiumAvatar) {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${name}&background=0D8ABC&color=fff`;
                    }
                }}
            />
        </div>
    );
};

export default UserAvatar;
