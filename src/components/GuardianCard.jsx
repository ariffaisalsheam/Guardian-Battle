import React from 'react';

export default function GuardianCard({ guardian, isCurrentPlayer }) {
    const healthPercent = (guardian.health / guardian.maxHealth) * 100;

    return (
        <div style={{
            padding: '10px',
            background: isCurrentPlayer ? '#2a2a2a' : '#1a1a1a',
            border: isCurrentPlayer ? '2px solid #646cff' : '1px solid #444',
            borderRadius: '8px',
            marginBottom: '10px',
            color: '#fff',
            width: '100%',
            boxSizing: 'border-box'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                <img src={guardian.image} alt={guardian.name} style={{ width: '40px', height: '40px', borderRadius: '50%', marginRight: '10px' }} />
                <div style={{ fontWeight: 'bold' }}>{guardian.name}</div>
            </div>

            <div style={{ marginBottom: '5px' }}>
                <div style={{ fontSize: '12px', marginBottom: '2px' }}>Health: {guardian.health}/{guardian.maxHealth}</div>
                <div style={{ width: '100%', height: '6px', background: '#444', borderRadius: '3px' }}>
                    <div style={{ width: `${healthPercent}%`, height: '100%', background: '#d32f2f', borderRadius: '3px', transition: 'width 0.3s' }}></div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <div>ATK: {guardian.attack}</div>
                <div>DEF: {guardian.defense}</div>
                <div>EN: {guardian.energy}</div>
            </div>
        </div>
    );
}
