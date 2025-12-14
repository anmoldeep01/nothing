import React, { createContext, useState, useRef, useEffect } from 'react';

export const PlayerContext = createContext();

export const PlayerProvider = ({ children }) => {
    const [songs, setSongs] = useState([]);
    const [currentSong, setCurrentSong] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(1);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [playlists, setPlaylists] = useState([]);

    // Queue, Shuffle, Repeat
    const [queue, setQueue] = useState([]);
    const [shuffle, setShuffle] = useState(false);
    const [repeat, setRepeat] = useState('off'); // 'off', 'one', 'all'

    // Mobile UI State
    const [showNowPlaying, setShowNowPlaying] = useState(false);
    const [showQueueSheet, setShowQueueSheet] = useState(false);
    const [activeNavItem, setActiveNavItem] = useState('home');

    const [nextSong, setNextSong] = useState(null);
    const [secondNextSong, setSecondNextSong] = useState(null);

    const audioRef = useRef(new Audio());
    const preloadRef = useRef(new Audio());
    const cacheRef = useRef(new Audio());

    const preloadAudio = (song) => {
        if (!song) return;

        const preloadPlayer = preloadRef.current;
        // Avoid reloading if already loaded
        if (preloadPlayer.src === song.url) return;

        console.log('Preloading:', song.title);
        preloadPlayer.src = song.url;
        preloadPlayer.load();
    };

    // Helper for manual hover preload
    const preloadSong = (song) => {
        preloadAudio(song, preloadRef.current);
    };

    const BASE_URL = 'https://nothing-backend-1.onrender.com';

    useEffect(() => {
        fetchSongs();
        fetchPlaylists();
    }, []);

    // Manage Event Listeners for the *Active* Audio element
    useEffect(() => {
        const audio = audioRef.current;

        const updateProgress = () => {
            setProgress(audio.currentTime);
            setDuration(audio.duration || 0);
        };

        const onEnded = () => {
            handleSongEnd();
        };

        // Attach listeners to current active player
        audio.addEventListener('timeupdate', updateProgress);
        audio.addEventListener('ended', onEnded);

        return () => {
            // Clean up
            audio.removeEventListener('timeupdate', updateProgress);
            audio.removeEventListener('ended', onEnded);
        };
    }, [currentSong, audioRef.current]); // Re-run if audioRef.current changes (swapped)

    // Calculate Next & Second Next Song
    useEffect(() => {
        if (songs.length === 0) {
            setNextSong(null);
            setSecondNextSong(null);
            return;
        }

        // STARTUP: If no current song, prep first two
        if (!currentSong) {
            if (shuffle) {
                const i1 = Math.floor(Math.random() * songs.length);
                let i2 = Math.floor(Math.random() * songs.length);
                while (i2 === i1 && songs.length > 1) i2 = Math.floor(Math.random() * songs.length);

                setNextSong(songs[i1]);
                setSecondNextSong(songs[i2]);
            } else {
                setNextSong(songs[0]);
                setSecondNextSong(songs.length > 1 ? songs[1] : null);
            }
            return;
        }

        // NORMAL: Calculate based on current
        let nextIndex, secondNextIndex;

        if (queue.length > 0) {
            setNextSong(queue[0]);
            setSecondNextSong(queue.length > 1 ? queue[1] : null);
            return;
        }

        const currentIndex = songs.findIndex(s => s.id === currentSong.id);

        if (shuffle) {
            let attempts = 0;
            do {
                nextIndex = Math.floor(Math.random() * songs.length);
                attempts++;
            } while (nextIndex === currentIndex && songs.length > 1 && attempts < 5);

            // Second random
            attempts = 0;
            do {
                secondNextIndex = Math.floor(Math.random() * songs.length);
                attempts++;
            } while ((secondNextIndex === currentIndex || secondNextIndex === nextIndex) && songs.length > 2 && attempts < 5);

        } else if (repeat === 'one') {
            nextIndex = currentIndex;
            secondNextIndex = currentIndex;
        } else {
            nextIndex = (currentIndex + 1) % songs.length;
            secondNextIndex = (currentIndex + 2) % songs.length;
        }

        setNextSong(songs[nextIndex]);
        setSecondNextSong(songs[secondNextIndex]);

    }, [currentSong, queue, shuffle, repeat, songs]);

    // Preload Effect (Next + Second Next)
    useEffect(() => {
        // Priority 1: Next Song (Immediate)
        if (nextSong) {
            const t1 = setTimeout(() => preloadAudio(nextSong, preloadRef.current), 100);

            // Priority 2: Second Next (Delayed slightly)
            const t2 = setTimeout(() => {
                if (secondNextSong) {
                    preloadAudio(secondNextSong, cacheRef.current);
                }
            }, 1000);

            return () => {
                clearTimeout(t1);
                clearTimeout(t2);
            };
        }
    }, [nextSong, secondNextSong]);


    const playSong = async (song) => {
        if (currentSong?.id === song.id) {
            togglePlay();
            return;
        }

        const prevAudio = audioRef.current;
        prevAudio.pause();

        // Check if preloader has this song ready
        if (preloadRef.current.src === song.url) {
            console.log('Using preloaded audio for:', song.title);
            // SWAP: Preloader becomes Main
            const readyAudio = preloadRef.current;
            preloadRef.current = prevAudio; // Old main becomes preloader
            audioRef.current = readyAudio;

            // Old main (now preloader) cleanup
            preloadRef.current.src = '';
            preloadRef.current.load(); // stop downloading old stream
        } else {
            console.log('Standard load for:', song.title);
            // Standard load on main
            audioRef.current.src = song.url;
            audioRef.current.load();
        }

        setCurrentSong(song);

        try {
            audioRef.current.volume = volume;
            await audioRef.current.play();
            setIsPlaying(true);
        } catch (error) {
            console.error("Playback failed:", error);
            setIsPlaying(false);
        }
    };



    const fetchSongs = async () => {
        try {
            console.log('Fetching songs from API...');
            const res = await fetch(`${BASE_URL}/api/songs`);
            console.log('API Response status:', res.status);
            const data = await res.json();
            console.log('Songs received:', data.length);

            // Map the external API data to our internal structure
            const mappedSongs = data.map((song) => ({
                id: song.id,
                title: song.title,
                artist: song.artist || "Unknown Artist",
                album: "Unknown Album",
                albumArt: song.thumbnailUrl ? `${BASE_URL}${song.thumbnailUrl}` : "https://placehold.co/300x300/222/fff?text=Music",
                url: `${BASE_URL}${song.streamUrl}`,
                playlist: "All Songs"
            }));

            console.log('Sample mapped song:', mappedSongs[0]);
            setSongs(mappedSongs);
        } catch (err) {
            console.error("Failed to fetch songs", err);
        }
    };

    const fetchPlaylists = async () => {
        try {
            const res = await fetch(`${BASE_URL}/api/playlists`);
            const data = await res.json();
            // Assuming the playlist structure matches or we need to map it if the UI expects specific fields
            setPlaylists(data);
        } catch (err) {
            console.error("Failed to fetch playlists", err);
        }
    };



    const togglePlay = () => {
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleSongEnd = () => {
        if (repeat === 'one') {
            audioRef.current.currentTime = 0;
            audioRef.current.play();
        } else {
            const nextSong = getNextSong();
            if (nextSong) {
                // If taking from queue, remove it
                if (queue.length > 0) {
                    setQueue(queue.slice(1));
                }

                // If repeat is off and we finished the last song, stop (optional, but good UX)
                const currentIndex = songs.findIndex(s => s.id === currentSong.id);
                if (repeat === 'off' && queue.length === 0 && !shuffle && currentIndex === songs.length - 1) {
                    setIsPlaying(false);
                    return;
                }

                playSong(nextSong);
            }
        }
    };

    const playNext = () => {
        if (nextSong) {
            if (queue.length > 0) {
                setQueue(queue.slice(1));
            }
            playSong(nextSong);
        }
    };

    const playPrev = () => {
        if (!currentSong) return;
        const currentIndex = songs.findIndex(s => s.id === currentSong.id);
        const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
        playSong(songs[prevIndex]);
    };

    const handleVolumeChange = (val) => {
        setVolume(val);
        audioRef.current.volume = val;
    };

    const handleSeek = (val) => {
        audioRef.current.currentTime = val;
        setProgress(val);
    };

    const toggleShuffle = () => {
        setShuffle(!shuffle);
    };

    const toggleRepeat = () => {
        const modes = ['off', 'all', 'one'];
        const currentIndex = modes.indexOf(repeat);
        const nextIndex = (currentIndex + 1) % modes.length;
        setRepeat(modes[nextIndex]);
    };

    const addToQueue = (song) => {
        setQueue([...queue, song]);
    };

    const removeFromQueue = (index) => {
        setQueue(queue.filter((_, i) => i !== index));
    };

    const clearQueue = () => {
        setQueue([]);
    };

    // Mobile UI Methods
    const openNowPlaying = () => {
        setShowNowPlaying(true);
    };

    const closeNowPlaying = () => {
        setShowNowPlaying(false);
    };

    const toggleQueueSheet = () => {
        setShowQueueSheet(!showQueueSheet);
    };

    return (
        <PlayerContext.Provider value={{
            songs,
            currentSong,
            isPlaying,
            volume,
            progress,
            duration,
            playlists,
            queue,
            shuffle,
            repeat,
            playSong,
            togglePlay,
            playNext,
            playPrev,
            handleVolumeChange,
            handleSeek,
            toggleShuffle,
            toggleRepeat,
            addToQueue,
            removeFromQueue,
            clearQueue,
            fetchPlaylists,
            // Mobile UI State
            showNowPlaying,
            showQueueSheet,
            activeNavItem,
            openNowPlaying,
            closeNowPlaying,
            toggleQueueSheet,
            setActiveNavItem,
            preloadSong,
            getPlaylistDetails: async (id) => {
                try {
                    const res = await fetch(`${BASE_URL}/api/playlists/${id}`);
                    const data = await res.json();
                    if (data.songs) {
                        return data.songs.map(song => ({
                            id: song.id,
                            title: song.title,
                            artist: song.artist || "Unknown Artist",
                            album: "Unknown Album",
                            albumArt: song.thumbnailUrl ? `${BASE_URL}${song.thumbnailUrl}` : "https://placehold.co/300x300/222/fff?text=Music",
                            url: `${BASE_URL}${song.streamUrl}`,
                            playlist: data.name
                        }));
                    }
                    return [];
                } catch (err) {
                    console.error("Failed to fetch playlist details", err);
                    return [];
                }
            },
            createPlaylist: async (name) => {
                try {
                    const res = await fetch(`${BASE_URL}/api/playlists`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ name })
                    });
                    if (res.ok) {
                        // Refresh playlists
                        fetchPlaylists();
                        return true;
                    }
                    return false;
                } catch (err) {
                    console.error("Failed to create playlist", err);
                    return false;
                }
            },
            addSongToPlaylist: async (playlistId, songId) => {
                try {
                    const res = await fetch(`${BASE_URL}/api/playlists/${playlistId}/songs/${songId}`, {
                        method: 'POST'
                    });
                    if (res.ok) {
                        return true;
                    }
                    return false;
                } catch (err) {
                    console.error("Failed to add song to playlist", err);
                    return false;
                }
            }
        }}>
            {children}
        </PlayerContext.Provider>
    );
};
