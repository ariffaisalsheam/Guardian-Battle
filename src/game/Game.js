import { INVALID_MOVE } from 'boardgame.io/core';

// Guardian class modifiers
import { CLASS_CONFIG, getClassModifiers } from '../config/guardianClasses';

// AI Difficulty Configurations
const AI_OPPONENTS = {
    easy: {
        name: 'Training Bot Alpha',
        username: 'Training Bot',
        guardianClass: 'Warrior',
        avatarStyle: 'set3',
        hp: 80,
        attack: 8,
        defense: 3,
        potions: 1
    },
    medium: {
        name: 'Combat Drone MK-II',
        username: 'Combat Drone',
        guardianClass: 'Rogue',
        avatarStyle: 'set4',
        hp: 100,
        attack: 12,
        defense: 7,
        potions: 2
    },
    hard: {
        name: 'Elite Guardian Omega',
        username: 'Elite Guardian',
        guardianClass: 'Mage',
        avatarStyle: 'set5',
        hp: 120,
        attack: 15,
        defense: 10,
        potions: 3
    }
};

export const GuardianBattle = {
    setup: (ctx, setupData) => {
        const guardianClass = setupData?.guardianClass || 'Warrior';
        const modifiers = getClassModifiers(guardianClass);

        // Use player's upgraded baseStats if available, with fallback
        const playerBaseStats = setupData?.baseStats || { hp: 100, attack: 10, defense: 5, speed: 10 };

        const baseStats = {
            hp: playerBaseStats.hp + modifiers.hp,
            maxHp: playerBaseStats.hp + modifiers.hp,
            energy: 50,
            maxEnergy: 100 + modifiers.maxEnergy,
            attack: playerBaseStats.attack + modifiers.attack,
            defense: playerBaseStats.defense + modifiers.defense,
            speed: playerBaseStats.speed || 10
        };

        let potions = 0;

        // Apply inventory bonuses
        if (setupData && setupData.inventory) {
            setupData.inventory.forEach(item => {
                if (item === 'Iron Sword') baseStats.attack += 5;
                if (item === 'Wooden Shield') baseStats.defense += 3;
                if (item === 'Health Potion') potions += 1;
                if (item === 'Energy Core') baseStats.maxEnergy += 20;
            });
        }

        // Initial energy full
        baseStats.energy = baseStats.maxEnergy;

        // Get AI opponent based on difficulty (passed via query param)
        const difficulty = setupData?.difficulty || 'medium';
        const aiConfig = AI_OPPONENTS[difficulty] || AI_OPPONENTS.medium;
        const aiModifiers = getClassModifiers(aiConfig.guardianClass);

        // Helper to get avatar URL (supports premium avatars)
        const getAvatarUrl = (username, avatarStyle) => {
            // Check if it's a premium avatar
            if (avatarStyle && avatarStyle.startsWith('premium_')) {
                // Return path to premium avatar image
                return `/src/assets/avatars/${avatarStyle}.png`;
            }
            // Otherwise use RoboHash
            return `https://robohash.org/${username || 'Guardian'}?set=${avatarStyle || 'set1'}&bgset=bg1&size=200x200`;
        };

        return {
            players: {
                '0': {
                    guardian: {
                        ...baseStats,
                        potions: potions,
                        gold: setupData?.coins || 0,
                        name: setupData?.username || "Guardian Alpha",
                        username: setupData?.username || "Guardian Alpha",
                        avatarStyle: setupData?.avatarStyle || 'set1',
                        image: getAvatarUrl(setupData?.username, setupData?.avatarStyle),
                        guardianClass: guardianClass,
                        defending: false,
                        buffs: []
                    }
                },
                '1': {
                    guardian: {
                        hp: aiConfig.hp + aiModifiers.hp,
                        maxHp: aiConfig.hp + aiModifiers.hp,
                        energy: 100,
                        maxEnergy: 100 + aiModifiers.maxEnergy,
                        attack: aiConfig.attack + aiModifiers.attack,
                        defense: aiConfig.defense + aiModifiers.defense,
                        potions: aiConfig.potions,
                        gold: 0,
                        name: aiConfig.name,
                        username: aiConfig.username,
                        avatarStyle: aiConfig.avatarStyle,
                        image: getAvatarUrl(aiConfig.username, aiConfig.avatarStyle),
                        guardianClass: aiConfig.guardianClass,
                        defending: false,
                        buffs: []
                    }
                }
            }
        };
    },

    turn: {
        minMoves: 1,
        maxMoves: 1,
        onBegin: ({ G, ctx }) => {
            const playerID = ctx.currentPlayer;
            const guardian = G.players[playerID]?.guardian;
            if (guardian) {
                guardian.energy = Math.min(guardian.maxEnergy, guardian.energy + 10);
                // Reset defending status
                guardian.defending = false;
            }
        },
    },

    moves: {
        attackOpponent: ({ G, events, playerID }) => {
            if (!playerID) return;

            const opponentID = playerID === '0' ? '1' : '0';
            const attacker = G.players[playerID]?.guardian;
            const defender = G.players[opponentID]?.guardian;

            if (!attacker || !defender) return;

            // Calculate damage with some randomness
            let variance = Math.floor(Math.random() * 5);
            let damage = Math.max(1, (attacker.attack + variance) - defender.defense);

            // Check for critical hit (Rogue class has 20% crit chance)
            let isCrit = false;
            if (attacker.guardianClass === 'Rogue' && Math.random() < 0.2) {
                damage *= 2;
                isCrit = true;
            }

            // Apply defending bonus (50% damage reduction)
            if (defender.defending) {
                damage = Math.floor(damage * 0.5);
            }

            defender.hp = Math.max(0, defender.hp - damage);

            // Store crit information for UI
            if (isCrit) {
                G.lastAction = { type: 'crit', damage, playerID };
            }
        },

        specialAttack: ({ G, events, playerID }) => {
            if (!playerID) return;

            const opponentID = playerID === '0' ? '1' : '0';
            const attacker = G.players[playerID]?.guardian;
            const defender = G.players[opponentID]?.guardian;

            if (!attacker || !defender) return;

            const config = CLASS_CONFIG[attacker.guardianClass];
            const ability = config?.specialAbility;

            if (!ability) return INVALID_MOVE;

            const energyCost = ability.energyCost;
            if (attacker.energy < energyCost) return INVALID_MOVE;

            let damage = Math.floor(attacker.attack * ability.damageMultiplier);
            let isCrit = false;

            // Class-specific effects
            if (attacker.guardianClass === 'Mage') {
                // Mage ignores defense
                // No defense reduction applied
            } else if (attacker.guardianClass === 'Rogue') {
                // Rogue has high crit chance on special
                if (Math.random() < 0.5) { // 50% crit chance on special
                    damage *= 2;
                    isCrit = true;
                }
                // Apply defense normally
                if (defender.defending) damage = Math.floor(damage * 0.5);
            } else {
                // Warrior and others apply defense normally
                if (defender.defending) damage = Math.floor(damage * 0.5);
            }

            // Warrior gains defense boost
            if (attacker.guardianClass === 'Warrior') {
                attacker.buffs.push({ type: 'defense_boost', duration: 2, amount: 5 });
            }

            attacker.energy -= energyCost;
            defender.hp = Math.max(0, defender.hp - damage);

            if (isCrit) {
                G.lastAction = { type: 'crit', damage, playerID };
            }
        },

        defend: ({ G, playerID }) => {
            const guardian = G.players[playerID]?.guardian;
            if (guardian) {
                guardian.defending = true;
            }
        },

        heal: ({ G, playerID }) => {
            const guardian = G.players[playerID]?.guardian;
            if (guardian && guardian.potions > 0) {
                guardian.hp = Math.min(guardian.maxHp, guardian.hp + 50);
                guardian.potions -= 1;
            }
        }
    },

    endIf: ({ G, ctx }) => {
        if (G.players['0'].guardian.hp <= 0) {
            return { winner: '1' };
        }
        if (G.players['1'].guardian.hp <= 0) {
            return { winner: '0' };
        }
    },

    ai: {
        enumerate: (G, ctx) => {
            const moves = [{ move: 'attackOpponent' }];
            const playerID = ctx.currentPlayer;
            const guardian = G.players[playerID]?.guardian;

            if (!guardian) return moves;

            const guardianClass = guardian.guardianClass;

            // AI behavior based on class
            const energyCost = guardianClass === 'Mage' ? 20 : 30;

            // Special attack priority for Mage
            if (guardianClass === 'Mage' && guardian.energy >= energyCost) {
                moves.push({ move: 'specialAttack' });
                moves.push({ move: 'specialAttack' }); // Higher weight
            } else if (guardian.energy >= energyCost && Math.random() > 0.3) {
                moves.push({ move: 'specialAttack' });
            }

            // Heal if HP is low and has potions
            if (guardian.potions > 0) {
                if (guardian.hp < guardian.maxHp * 0.3) {
                    moves.push({ move: 'heal' });
                    moves.push({ move: 'heal' }); // Higher priority when very low
                } else if (guardian.hp < guardian.maxHp * 0.5) {
                    moves.push({ move: 'heal' });
                }
            }

            // Defend if HP is low and no potions
            if (guardian.hp < guardian.maxHp * 0.25 && guardian.potions === 0) {
                moves.push({ move: 'defend' });
            }

            // Warrior is more aggressive
            if (guardianClass === 'Warrior') {
                moves.push({ move: 'attackOpponent' });
            }

            return moves;
        },
    },
};
