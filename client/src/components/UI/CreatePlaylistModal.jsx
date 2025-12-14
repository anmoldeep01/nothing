import { useState, useContext } from 'react';
import { PlayerContext } from '../../context/PlayerContext';
import { CloseIcon } from '../Icons';

const CreatePlaylistModal = ({ onClose }) => {
    const { createPlaylist } = useContext(PlayerContext);
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        setIsLoading(true);
        const success = await createPlaylist(name);
        setIsLoading(false);

        if (success) {
            onClose();
        } else {
            alert('Failed to create playlist');
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000
        }} onClick={onClose}>
            <div style={{
                background: '#0a0a0a',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '24px',
                width: '90%',
                maxWidth: '400px',
                padding: '32px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
            }} onClick={e => e.stopPropagation()}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{
                        fontFamily: 'var(--font-header)',
                        fontSize: '24px',
                        color: 'white',
                        letterSpacing: '-1px'
                    }}>
                        NEW PLAYLIST
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'rgba(255,255,255,0.5)',
                            cursor: 'pointer',
                            display: 'flex',
                            padding: '4px',
                            transition: 'color 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.color = 'white'}
                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                    >
                        <CloseIcon size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ position: 'relative' }}>
                        <input
                            autoFocus
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Playlist Name"
                            style={{
                                width: '100%',
                                background: 'transparent',
                                border: 'none',
                                borderBottom: '2px solid rgba(255,255,255,0.2)',
                                padding: '12px 0',
                                color: 'white',
                                fontSize: '18px',
                                fontFamily: 'var(--font-body)',
                                outline: 'none',
                                transition: 'border-color 0.2s'
                            }}
                            onFocus={e => e.currentTarget.style.borderBottomColor = '#FF0000'}
                            onBlur={e => e.currentTarget.style.borderBottomColor = 'rgba(255,255,255,0.2)'}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'rgba(255,255,255,0.6)',
                                padding: '12px 24px',
                                fontSize: '14px',
                                fontFamily: 'var(--font-header)',
                                cursor: 'pointer',
                                letterSpacing: '1px',
                                transition: 'color 0.2s'
                            }}
                            onMouseEnter={e => e.currentTarget.style.color = 'white'}
                            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                        >
                            CANCEL
                        </button>
                        <button
                            type="submit"
                            disabled={!name.trim() || isLoading}
                            style={{
                                background: '#FF0000',
                                border: 'none',
                                borderRadius: '99px',
                                padding: '12px 32px',
                                color: 'white',
                                fontSize: '14px',
                                fontFamily: 'var(--font-header)',
                                fontWeight: 'bold',
                                cursor: name.trim() ? 'pointer' : 'not-allowed',
                                opacity: name.trim() ? 1 : 0.5,
                                letterSpacing: '1px',
                                transition: 'transform 0.2s, opacity 0.2s'
                            }}
                            onMouseEnter={e => {
                                if (name.trim()) e.currentTarget.style.transform = 'scale(1.05)';
                            }}
                            onMouseLeave={e => {
                                if (name.trim()) e.currentTarget.style.transform = 'scale(1)';
                            }}
                        >
                            {isLoading ? 'CREATING...' : 'CREATE'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreatePlaylistModal;
