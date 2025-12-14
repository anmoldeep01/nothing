import { useContext, useState } from 'react';
import { PlayerContext } from '../../context/PlayerContext';
import CreatePlaylistModal from '../UI/CreatePlaylistModal';
import './PlaylistList.css';

const PlaylistList = ({ onPlaylistSelect }) => {
    const { playlists, songs } = useContext(PlayerContext);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Count songs per playlist - API doesn't provide this in list view
    // so we just show "Playlist" or handle logic if needed
    const getPlaylistSongCount = (playlist) => {
        return playlist.songCount || 0;
    };

    const getPlaylistCover = (playlist) => {
        return null;
    };

    return (
        <div className="playlist-list">
            {/* Create New Playlist Card */}
            <div
                className="playlist-card create-card"
                onClick={() => setShowCreateModal(true)}
                style={{ border: '2px dashed rgba(255,255,255,0.2)' }}
            >
                <div className="playlist-cover" style={{ background: 'transparent' }}>
                    <div className="playlist-icon" style={{ fontSize: '32px', opacity: 0.8 }}>+</div>
                </div>
                <div className="playlist-info">
                    <div className="playlist-name">Create New</div>
                    <div className="playlist-count">Playlist</div>
                </div>
            </div>

            {/* All Songs Card */}
            <div
                className="playlist-card"
                onClick={() => onPlaylistSelect('All Songs')}
            >
                <div className="playlist-cover">
                    <div className="playlist-icon">🎵</div>
                </div>
                <div className="playlist-info">
                    <div className="playlist-name">All Songs</div>
                    <div className="playlist-count">{songs.length} songs</div>
                </div>
            </div>

            {/* Playlist Cards */}
            {playlists && playlists.map(playlist => (
                <div
                    key={playlist.id}
                    className="playlist-card"
                    onClick={() => onPlaylistSelect(playlist)}
                >
                    <div className="playlist-cover">
                        <div className="playlist-icon">📁</div>
                    </div>
                    <div className="playlist-info">
                        <div className="playlist-name">{playlist.name}</div>
                        <div className="playlist-count">Playlist</div>
                    </div>
                </div>
            ))}

            {/* Create Playlist Modal */}
            {showCreateModal && (
                <CreatePlaylistModal onClose={() => setShowCreateModal(false)} />
            )}
        </div>
    );
};

export default PlaylistList;
