// Local Track Playlist Array Database
const trackList = [{
        title: "Neon Horizon",
        artist: "Aether Vapor",
        art: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=500&auto=format&fit=crop",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
        title: "Cyberpunk Drift",
        artist: "Tokyo Overdrive",
        art: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=500&auto=format&fit=crop",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        title: "Midnight Echo",
        artist: "Retro Dynamic",
        art: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=500&auto=format&fit=crop",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
    }
];

// Document Object Model DOM Bindings
const audio = document.getElementById('main-audio');
const playPauseBtn = document.getElementById('play-pause');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const shuffleBtn = document.getElementById('shuffle');
const repeatBtn = document.getElementById('repeat');

const trackArt = document.getElementById('track-art');
const vinylDisc = document.getElementById('vinyl-disc');
const trackTitle = document.getElementById('track-title');
const trackArtist = document.getElementById('track-artist');

const progressContainer = document.getElementById('progress-container');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');

const volumeSlider = document.getElementById('volume-slider');
const volumeIcon = document.getElementById('volume-icon');

// Playlist UI Specific Bindings
const menuBtn = document.getElementById('menu-icon-btn');
const closePlaylistBtn = document.getElementById('close-playlist');
const playlistPanel = document.getElementById('playlist-panel');
const playlistSongsContainer = document.getElementById('playlist-songs');

// Application Control States
let trackIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;

// Initialize Core Track Content
function loadTrack(track) {
    trackTitle.innerText = track.title;
    trackArtist.innerText = track.artist;
    trackArt.src = track.art;
    audio.src = track.src;
}

// Play / Pause Logic Wrapper
function togglePlayState() {
    if (isPlaying) {
        pauseTrack();
    } else {
        playTrack();
    }
}

function playTrack() {
    isPlaying = true;
    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    vinylDisc.style.animationPlayState = 'running';
    audio.play().catch(err => console.log("Audio load state pending... Click play again or use local mp3."));
}

function pauseTrack() {
    isPlaying = false;
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    vinylDisc.style.animationPlayState = 'paused';
    audio.pause();
}

// Media Control Operations
function previousTrack() {
    trackIndex--;
    if (trackIndex < 0) trackIndex = trackList.length - 1;
    loadTrack(trackList[trackIndex]);
    if (isPlaying) playTrack();
    buildPlaylistUI();
}

function nextTrack() {
    if (isShuffle) {
        let randomTrack;
        do {
            randomTrack = Math.floor(Math.random() * trackList.length);
        } while (randomTrack === trackIndex);
        trackIndex = randomTrack;
    } else {
        trackIndex++;
        if (trackIndex > trackList.length - 1) trackIndex = 0;
    }
    loadTrack(trackList[trackIndex]);
    if (isPlaying) playTrack();
    buildPlaylistUI();
}

// Dynamic Timeline Analytics Tracking
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (duration) {
        const progressPercent = (currentTime / duration) * 100;
        progressBar.style.width = `${progressPercent}%`;

        currentTimeEl.innerText = formatTimeStamp(currentTime);
        durationEl.innerText = formatTimeStamp(duration);
    }
}

// Jump / Skip Timeline
function setProgressPosition(e) {
    const totalWidth = this.clientWidth;
    const clickedPosition = e.offsetX;
    const duration = audio.duration;
    if (duration) {
        audio.currentTime = (clickedPosition / totalWidth) * duration;
    }
}

function formatTimeStamp(time) {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

// Volume Actions
function handleVolumeAdjust() {
    const volumeValue = volumeSlider.value;
    audio.volume = volumeValue / 100;

    if (volumeValue == 0) {
        volumeIcon.className = "fas fa-volume-xmark";
    } else if (volumeValue < 40) {
        volumeIcon.className = "fas fa-volume-low";
    } else {
        volumeIcon.className = "fas fa-volume-high";
    }
}

// Function to generate the song list items dynamically
function buildPlaylistUI() {
    playlistSongsContainer.innerHTML = "";
    trackList.forEach((track, index) => {
        const li = document.createElement('li');
        li.classList.add('song-item');
        if (index === trackIndex) {
            li.classList.add('active-song');
        }

        li.innerHTML = `
            <img src="${track.art}" alt="Cover">
            <div class="song-item-info">
                <h4>${track.title}</h4>
                <p>${track.artist}</p>
            </div>
        `;

        li.addEventListener('click', () => {
            trackIndex = index;
            loadTrack(trackList[trackIndex]);
            playTrack();
            buildPlaylistUI();
            playlistPanel.classList.remove('open');
        });

        playlistSongsContainer.appendChild(li);
    });
}

// System Startup Executions
loadTrack(trackList[trackIndex]);
audio.volume = volumeSlider.value / 100;

// Interactive Component Event Bindings
playPauseBtn.addEventListener('click', togglePlayState);
prevBtn.addEventListener('click', previousTrack);
nextBtn.addEventListener('click', nextTrack);

shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active-mode', isShuffle);
});

repeatBtn.addEventListener('click', () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle('active-mode', isRepeat);
});

audio.addEventListener('timeupdate', updateProgress);
progressContainer.addEventListener('click', setProgressPosition);
audio.addEventListener('ended', () => {
    if (isRepeat) {
        audio.currentTime = 0;
        playTrack();
    } else {
        nextTrack();
    }
});
volumeSlider.addEventListener('input', handleVolumeAdjust);

// Open / Close Menu Events
menuBtn.addEventListener('click', () => {
    buildPlaylistUI();
    playlistPanel.classList.add('open');
});

closePlaylistBtn.addEventListener('click', () => {
    playlistPanel.classList.remove('open');
});