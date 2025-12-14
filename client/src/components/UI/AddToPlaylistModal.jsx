import { useContext } from 'react';
import { PlayerContext } from '../../context/PlayerContext';
import { CloseIcon } from '../Icons';

const AddToPlaylistModal = ({ song, onClose }) => {
    const { playlists, addSongToPlaylist } = useContext(PlayerContext);

    const handleSelect = async (playlistId) => {
        const success = await addSongToPlaylist(playlistId, song.id);
        if (success) {
            alert(`Added ${song.title} to playlist successfully!`);
            onClose();
        } else {
            alert('Failed to add song to playlist');
        }
    };

    if (!song) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000
        }} onClick={onClose}>
            <div style={{
                background: '#1A1A1A',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                width: '90%',
                maxWidth: '400px',
                padding: '24px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
            }} onClick={e => e.stopPropagation()}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-header)', fontSize: '18px', color: 'white' }}>
                        ADD TO PLAYLIST
                    </div>
                    <button
                        onClick={onClose}
                        style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}
                    >
                        <CloseIcon size={20} />
                    </button>
                </div>

                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>
                    Adding <span style={{ color: '#FF0000', fontWeight: 'bold' }}>{song.title}</span> to...
                </div>

                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    maxHeight: '300px',
                    overflowY: 'auto',
                    paddingRight: '4px'
                }}>
                    {playlists && playlists.length > 0 ? (
                        playlists.map(playlist => (
                            <button
                                key={playlist.id}
                                onClick={() => handleSelect(playlist.id)}
                                style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    color: 'white',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.background = 'rgba(255,0,0,0.1)';
                                    e.currentTarget.style.borderColor = 'rgba(255,0,0,0.3)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                                }}
                            >
                                <span style={{ fontSize: '20px' }}>📁</span>
                                <span style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}>{playlist.name}</span>
                            </button>
                        ))
                    ) : (
                        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: '20px' }}>
                            No playlists found
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AddToPlaylistModal;
