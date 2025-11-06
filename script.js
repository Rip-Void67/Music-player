document.addEventListener('DOMContentLoaded', () => {

    // --- Pemilihan Elemen Player ---
    const audioPlayer = document.getElementById('audio-player');
    const playBtn = document.getElementById('play-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    const progressBar = document.getElementById('progress-bar');
    const progress = document.getElementById('progress');
    
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    
    const volumeSlider = document.getElementById('volume-slider');

    // --- Info Lagu Saat Ini ---
    const currentCover = document.getElementById('current-cover');
    const currentTitle = document.getElementById('current-title');
    const currentArtist = document.getElementById('current-artist');

    // --- Pemilihan Elemen Upload ---
    const uploadButton = document.getElementById('upload-button');
    const fileInput = document.getElementById('file-input');
    const songListContainer = document.getElementById('song-list-container');
    const playlistInfo = document.getElementById('playlist-info');

    // --- State Aplikasi ---
    let playlist = []; // Ini akan diisi dengan file yang di-upload
    let currentSongIndex = 0;
    let isPlaying = false;

    // --- Fungsi Upload Lagu Lokal ---
    uploadButton.addEventListener('click', () => {
        fileInput.click(); // Memicu input file yang tersembunyi
    });

    fileInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        
        // Hanya proses file audio
        playlist = files.filter(file => file.type.startsWith('audio/'));
        
        if (playlist.length > 0) {
            playlistInfo.style.display = 'none'; // Sembunyikan pesan info
            displayPlaylist();
            loadSong(currentSongIndex);
        }
    });

    // Menampilkan playlist di UI
    function displayPlaylist() {
        songListContainer.innerHTML = ''; // Kosongkan daftar
        playlist.forEach((song, index) => {
            const songItem = document.createElement('div');
            songItem.classList.add('song-item');
            songItem.innerHTML = `
                <span class="index">${index + 1}</span>
                <div class="details">
                    <h4>${song.name.replace('.mp3', '')}</h4>
                    <p>File Lokal</p>
                </div>
            `;
            
            songItem.addEventListener('click', () => {
                currentSongIndex = index;
                loadSong(currentSongIndex);
                playSong();
            });

            songListContainer.appendChild(songItem);
        });
    }

    // --- Fungsi Player ---

    // Memuat lagu ke audio player
    function loadSong(index) {
        if (playlist.length === 0) return;

        const song = playlist[index];
        // Membuat URL sementara untuk file lokal
        const songUrl = URL.createObjectURL(song); 
        
        audioPlayer.src = songUrl;
        currentTitle.textContent = song.name.replace('.mp3', '');
        currentArtist.textContent = 'File Lokal';
        // (Di aplikasi nyata, Anda akan mengambil cover art dari metadata lagu)
        currentCover.src = 'placeholder.png'; 

        // Update UI daftar lagu
        updateActiveSongItem();
    }
    
    // Update item lagu mana yang 'playing'
    function updateActiveSongItem() {
        document.querySelectorAll('.song-item').forEach((item, index) => {
            if (index === currentSongIndex) {
                item.classList.add('playing');
            } else {
                item.classList.remove('playing');
            }
        });
    }

    // Memutar lagu
    function playSong() {
        isPlaying = true;
        audioPlayer.play();
        playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>'; // Ganti ikon
    }

    // Menjeda lagu
    function pauseSong() {
        isPlaying = false;
        audioPlayer.pause();
        playBtn.innerHTML = '<i class="fa-solid fa-play"></i>'; // Ganti ikon
    }

    // Lagu sebelumnya
    function prevSong() {
        currentSongIndex--;
        if (currentSongIndex < 0) {
            currentSongIndex = playlist.length - 1; // Kembali ke akhir
        }
        loadSong(currentSongIndex);
        playSong();
    }

    // Lagu berikutnya
    function nextSong() {
        currentSongIndex++;
        if (currentSongIndex > playlist.length - 1) {
            currentSongIndex = 0; // Kembali ke awal
        }
        loadSong(currentSongIndex);
        playSong();
    }

    // --- Event Listener Player ---

    // Tombol Play/Pause
    playBtn.addEventListener('click', () => {
        if (playlist.length === 0) return; // Jangan lakukan apa-apa jika tak ada lagu
        
        if (isPlaying) {
            pauseSong();
        } else {
            playSong();
        }
    });

    // Tombol Next & Prev
    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', nextSong);

    // Update bilah progres saat lagu dimainkan
    audioPlayer.addEventListener('timeupdate', (e) => {
        const { currentTime, duration } = e.target;
        
        if (duration) {
            // Update progress bar
            const progressPercent = (currentTime / duration) * 100;
            progress.style.width = `${progressPercent}%`;

            // Update waktu
            durationEl.textContent = formatTime(duration);
            currentTimeEl.textContent = formatTime(currentTime);
        }
    });

    // Mengklik bilah progres untuk melompat
    progressBar.addEventListener('click', (e) => {
        if (playlist.length === 0) return;
        
        const width = progressBar.clientWidth;
        const clickX = e.offsetX;
        const duration = audioPlayer.duration;
        
        audioPlayer.currentTime = (clickX / width) * duration;
    });

    // Otomatis putar lagu berikutnya saat selesai
    audioPlayer.addEventListener('ended', nextSong);

    // Kontrol Volume
    volumeSlider.addEventListener('input', (e) => {
        audioPlayer.volume = e.target.value;
    });

    // --- Helper (Format Waktu) ---
    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
    }

    // Muat lagu pertama jika ada (walaupun di sini kita mulai kosong)
    loadSong(currentSongIndex);
});