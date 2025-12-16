# Guardian Battle — Mechanics & Systems

This document describes the mechanics as implemented in the current codebase.

## Game Modes

Guardian Battle has two battle implementations:

1. **Practice Mode (Local)**
     - Route: `/practice` to choose difficulty, then `/game?difficulty=<easy|medium|hard>`.
     - Engine: `boardgame.io` local match with an AI bot.
     - Uses your profile stats, class modifiers, and (some) inventory effects.

2. **Multiplayer (Realtime)**
     - Route: `/lobby` → challenge/accept → `/battle/:battleId`.
     - Engine: custom turn-based logic stored in Firebase Realtime Database.
     - Tracks presence (`connected`) and turn order server-side via RTDB.

## Guardians, Stats, and Loadout

### Base Stats (Profile)
Stored on the player profile as `baseStats`:

- **HP**: base health (also used as Max HP)
- **Attack**
- **Defense**
- **Speed**: currently displayed/upgradeable, but does not affect turn order

### Guardian Classes
Classes add modifiers on top of base stats and define a special ability.

| Class | HP | ATK | DEF | Max Energy | SPD | Special | Cost |
|---|---:|---:|---:|---:|---:|---|---:|
| Warrior | +10 | +5 | -2 | +0 | +0 | Iron Cleave (1.3× ATK) | 30 |
| Mage | -5 | +0 | +0 | +20 | -2 | Arcane Blast (1.5× ATK) | 20 |
| Rogue | +0 | +3 | +2 | +0 | +5 | Shadow Strike (1.2× ATK) | 30 |

### Inventory Effects (Practice Mode)
In Practice Mode setup, these inventory items affect your guardian:

- **Iron Sword**: `+5 Attack`
- **Wooden Shield**: `+3 Defense`
- **Health Potion**: adds `+1` potion per item owned
- **Energy Core**: `+20 Max Energy`

Note: Multiplayer battles currently use player `baseStats` but do not apply these inventory bonuses (potions are set to a fixed value; see Multiplayer notes below).

## Combat Rules

### Turn Structure
- Battles are turn-based.
- Each turn allows **exactly one move**.
- At the start of the active player’s turn:
    - **Energy regenerates** by `+10` (capped at Max Energy).
    - **Defending resets** for the active player.

### Core Combat Stats
- **HP**: reduced by attacks; at `0` you lose.
- **Energy**: required for special attacks.
- **Attack / Defense**: used in the basic damage formula.

### Actions

#### 1) Attack (Basic)
- Damage uses variance `Random(0..4)`:

    $$\text{damage} = \max(1, (ATK + \mathrm{rand}(0..4)) - DEF)$$

- **Defend mitigation**: if the defender is defending, damage is multiplied by `0.5` (rounded down).
- **Rogue crit (basic attack)**: Rogue has `20%` chance to deal `2×` damage.

#### 2) Special Attack (Class Ability)
- Requires enough Energy.
- Base special damage:

    $$\text{damage} = \lfloor ATK \times \text{multiplier} \rfloor$$

- **Mage (Arcane Blast)**:
    - Ignores defense.
    - Currently also **ignores Defend mitigation** (Defend does not reduce Mage special damage).
- **Rogue (Shadow Strike)**:
    - `50%` chance to crit for `2×` damage.
    - Defend mitigation applies (halves damage when the defender is defending).
- **Warrior (Iron Cleave)**:
    - Defend mitigation applies.
    - In Practice Mode only, the move adds a `defense_boost` entry to the attacker’s `buffs` list. This buff is not currently consumed by any stat/damage calculation.

#### 3) Defend
- Sets `defending = true`.
- For most incoming attacks, defending reduces damage by `50%` once.
- Defending is cleared on your next turn start (and is also cleared when you are hit).

#### 4) Heal
- Consumes `1` potion.
- Restores `+50 HP`, capped at Max HP.

## AI Opponents (Practice Mode)

Practice Mode uses three difficulties, which change the AI guardian’s stats and class:

- **Easy**: Training Bot Alpha (Warrior)
- **Medium**: Combat Drone MK-II (Rogue)
- **Hard**: Elite Guardian Omega (Mage)

The AI’s move selection weights:
- Prioritizes special attacks when it has enough energy (especially for Mage).
- Uses healing more often at low HP (higher priority below 30%).
- May defend if very low HP and out of potions.

## Progression (XP, Levels, Ranks)

### XP
- **Win**: `+50 XP`
- **Loss**: `+10 XP`
- **Perfect Game bonus**: `+25 XP` (win with HP still at Max HP)

### Leveling Curve
- Levels 1–10 are defined by a fixed XP table.
- Level 11+ uses:

    $$\text{XPRequired}(L) = \lfloor 100 \times L^{1.8} \rfloor$$

### Ranks
Rank is derived from your level (used for UI and rank display).

## Economy, Upgrades, and Marketplace

### Coins (Battle Result)
- **Win**: `+100 coins`
- **Loss**: `-50 coins`

### Stat Upgrades (Home)
- Upgrade cost is computed as:
    - `floor(100 + currentValue * multiplier)`
    - `multiplier = 0.5` for HP, `2` for Attack/Defense/Speed
- Upgrade amount:
    - HP upgrade: `+10`
    - Attack/Defense/Speed upgrade: `+1`

### Marketplace Items
| Item | Type | Effect | Price |
|---|---|---|---:|
| Health Potion | Consumable | Adds a potion (Practice Mode uses count) | 50 |
| Iron Sword | Weapon | +5 Attack (Practice Mode) | 150 |
| Wooden Shield | Armor | +3 Defense (Practice Mode) | 100 |

Premium avatars can also be purchased and selected.

## Rating (ELO) — Multiplayer Only

- **Starting Rating**: `1000`
- Rating changes only on multiplayer matches.
- Uses an ELO-style expected-score calculation with `K = 32`.
- Rating cannot drop below `0`.

## Multiplayer Flow (Realtime Database)

### Presence and Lobby
- Online presence is written to `online/{userId}` and removed on disconnect.

### Challenges
- Challenges are stored at `challenges/{toUserId}/{fromUserId}`.
- Accepting a challenge creates a battle and deletes the challenge entry.

### Battles
- Battles are stored at `battles/{battleId}` and referenced via `user_battles/{userId}/{battleId}`.
- `player1` always starts (`currentTurn = player1`).
- Each move updates battle state; if a player’s HP reaches `0`, status becomes `ended` and a winner is recorded.
- When a battle ends, it is removed from `user_battles` immediately and the battle node is cleaned up shortly after.

### Multiplayer Loadout Notes
- Multiplayer initializes both players with `potions = 3` and `energy = 100` / `maxEnergy = 100`.
- Class modifiers and inventory bonuses are not currently applied in the RTDB battle state initialization.

## Implementation Notes / Known Gaps

- UI includes “bonus multipliers” for XP/coins by rank/tier, but battle recording currently awards the base coin values above and base XP values above.
- “Defense boost” from Warrior special is tracked as a buff in Practice Mode state but is not currently applied to damage calculations.
