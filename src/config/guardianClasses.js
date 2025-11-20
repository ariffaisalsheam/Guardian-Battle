export const GUARDIAN_CLASSES = {
    WARRIOR: 'Warrior',
    MAGE: 'Mage',
    ROGUE: 'Rogue'
};

export const AVATAR_SETS = ['set1', 'set2', 'set3', 'set4', 'set5', 'set6', 'set7', 'set8'];

export const CLASS_CONFIG = {
    [GUARDIAN_CLASSES.WARRIOR]: {
        name: 'Warrior',
        description: 'A balanced fighter with high durability and consistent damage.',
        stats: {
            hp: 10,
            attack: 5,
            defense: -2, // Lower defense base, but high HP
            maxEnergy: 0,
            speed: 0
        },
        specialAbility: {
            name: 'Iron Cleave',
            description: 'Deal heavy damage and gain a temporary defense boost.',
            energyCost: 30,
            damageMultiplier: 1.3,
            effect: 'defense_boost'
        }
    },
    [GUARDIAN_CLASSES.MAGE]: {
        name: 'Mage',
        description: 'Master of arcane arts, trading defense for explosive power.',
        stats: {
            hp: -5,
            attack: 0, // Base attack is normal, but abilities scale well
            defense: 0,
            maxEnergy: 20,
            speed: -2
        },
        specialAbility: {
            name: 'Arcane Blast',
            description: 'Launch a bolt of pure energy that ignores enemy defense.',
            energyCost: 20,
            damageMultiplier: 1.5,
            effect: 'ignore_defense'
        }
    },
    [GUARDIAN_CLASSES.ROGUE]: {
        name: 'Rogue',
        description: 'Swift and deadly, relying on critical hits and evasion.',
        stats: {
            hp: 0,
            attack: 3,
            defense: 2,
            maxEnergy: 0,
            speed: 5
        },
        specialAbility: {
            name: 'Shadow Strike',
            description: 'A precise strike with a high chance to critically hit.',
            energyCost: 30,
            damageMultiplier: 1.2,
            effect: 'high_crit'
        }
    }
};

export const getClassModifiers = (className) => {
    return CLASS_CONFIG[className]?.stats || { hp: 0, attack: 0, defense: 0, maxEnergy: 0, speed: 0 };
};
