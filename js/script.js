// --- Global State ---
let currentLang = 'en'; // Default language
let translations = {}; // Will be loaded from JSON
let db; // Firestore instance

// --- Firebase Initialization ---
function initializeFirebase() {
    // Your web app's Firebase configuration
    // TODO: Replace with your own Firebase project configuration
    const firebaseConfig = {
        apiKey: "YOUR_FIREBASE_API_KEY",
        authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
        messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
        appId: "YOUR_APP_ID",
        measurementId: "YOUR_MEASUREMENT_ID"
    };

    // Initialize Firebase
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
}

// --- Main Initialization ---
document.addEventListener('DOMContentLoaded', async () => {
    // Determine language and load translations first
    const userLang = navigator.language.slice(0, 2);
    const supportedLangs = ['en', 'it', 'fr', 'de', 'es', 'zh'];
    const langToLoad = supportedLangs.includes(userLang) ? userLang : 'en';

    // Parallelize initialization
    await Promise.all([
        TimeManager.init(),
        loadTranslations(langToLoad)
    ]);

    // After translations are loaded, initialize everything else
    initApp();
});

// Initialize Notifications on first user interaction to comply with browser policy
// The user requested "the browser asks", but browsers block this on load.
// We bind it to the first click anywhere.
function triggerNotificationPermission() {
    if (typeof NotificationsManager !== 'undefined') {
        NotificationsManager.requestPermission().then(granted => {
            if (granted) {
                 // Permission granted or already granted
                 console.log("Notification flow started");
            }
        });
    }
    document.removeEventListener('click', triggerNotificationPermission);
    document.removeEventListener('touchstart', triggerNotificationPermission);
}

// Check if we already have permission, if so init immediately
if (Notification.permission === 'granted' && typeof NotificationsManager !== 'undefined') {
    NotificationsManager.init();
} else {
    // Otherwise wait for interaction
    document.addEventListener('click', triggerNotificationPermission);
    document.addEventListener('touchstart', triggerNotificationPermission);
}

async function loadTranslations(lang) {
    let response;
    try {
        response = await fetch(`js/${lang}.json`);
        if (!response.ok) {
            // If the specific language file is not found, fall back to English
            console.warn(`Language file for "${lang}" not found, falling back to English.`);
            response = await fetch('js/en.json');
            if (!response.ok) {
                 throw new Error(`HTTP error! status: ${response.status} for fallback English`);
            }
            lang = 'en';
        }
        translations = await response.json();
        setLanguage(lang);
    } catch (error) {
        console.error("Could not load translations:", error);
        // If all fails, we might not have any translations.
        // The UI will show keys, which is better than a blank page.
        translations = {};
        setLanguage('en'); // Set to 'en' to avoid errors in other functions
    }
}

function initApp() {
    initializeFirebase();
    // This function will contain all the initializations that depend on translations
    initMusic();
    createSnow();
    updateCountdown();
    showReindeerFact();
    initCarousel();
    initDayNightCycle();
    initSidebar();
    initGameLocks();
    initPostOffice();
    initSnakeGame();
    initGiftGame();
    initMemoryGame();
    initWhacGame();
    initPrimoGame();
    initSimonGame();
    initSorterGame();
    initQuizGame();
    initG2048Game();
    initStackerGame();
    initSnowballGame();
    initElfChat();

    // Hide the loading screen immediately when ready
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500); // Transition duration
    }
}


// --- Language Switcher ---
function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;

    const elements = document.querySelectorAll('[data-key]');
    elements.forEach(el => {
        const key = el.getAttribute('data-key');
        const keys = key.split('.');
        let translation = translations;
        keys.forEach(k => {
            if (translation) translation = translation[k];
        });

        if (translation) {
            // Use innerHTML for elements that might contain HTML tags (like faqContent)
            if (key.includes('Content')) {
                 el.innerHTML = translation;
            } else {
                 el.textContent = translation.replace(/{(\w+)}/g, (match, p1) => el.dataset[p1.toLowerCase()] || match);
            }
        } else {
            // Fallback to the key itself if not found, so it's clear what's missing
            el.textContent = key;
        }
    });

    const placeholderElements = document.querySelectorAll('[data-key-placeholder]');
    placeholderElements.forEach(el => {
        const key = el.getAttribute('data-key-placeholder');
        if (translations[key]) {
            el.placeholder = translations[key];
        }
    });

    // Re-initialize or update components that depend on language
    updateCountdown();
    getLatestNews();
    showReindeerFact();
}


// --- Music ---
function initMusic() {
    const musicToggleBtn = document.getElementById('music-toggle-btn');
    const audio = document.getElementById('background-music');
    if (!audio || !musicToggleBtn) return;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.then(() => musicToggleBtn.textContent = '🔊')
                   .catch(() => musicToggleBtn.textContent = '🔇');
    }
    musicToggleBtn.addEventListener('click', () => audio.paused ? audio.play() : audio.pause());
    audio.onplay = () => musicToggleBtn.textContent = '🔊';
    audio.onpause = () => musicToggleBtn.textContent = '🔇';
}

// --- Day/Night Cycle ---
function initDayNightCycle() {
    const moon = document.getElementById('moon');
    const sun = document.getElementById('sun');
    const body = document.body;

    const setDay = () => {
        body.classList.add('day-bg');
        body.classList.remove('night', 'night-bg');
    };
    const setNight = () => {
        body.classList.add('night', 'night-bg');
        body.classList.remove('day-bg');
    };
    const toggle = () => body.classList.contains('night') ? setDay() : setNight();

    moon.addEventListener('click', toggle);
    sun.addEventListener('click', toggle);

    const currentHour = TimeManager.getNow().getHours();
    if (currentHour >= 19 || currentHour < 6) setNight(); else setDay();
}

// --- Snow ---
function createSnow() {
    const snowContainer = document.body;
    const snowCount = window.innerWidth > 768 ? 150 : 75;
    for (let i = 0; i < snowCount; i++) {
        const snow = document.createElement('div');
        snow.className = 'snow-particle';
        snow.style.left = Math.random() * 100 + 'vw';
        snow.style.animationDuration = (Math.random() * 7 + 6) + 's';
        snow.style.animationDelay = Math.random() * 7 + 's';
        const size = Math.random() * 3 + 2;
        snow.style.width = size + 'px';
        snow.style.height = size + 'px';
        snowContainer.appendChild(snow);
    }
}

// --- Countdown ---
let countdownInterval;
function updateCountdown() {
    if (countdownInterval) clearInterval(countdownInterval);

    const tick = () => {
        const now = TimeManager.getNow();
        const year = now.getFullYear();

        const christmasEve = new Date(`${year}-12-24T08:00:00+01:00`);
        const christmasEnd = new Date(`${year}-12-26T00:00:00+01:00`);

        let targetDate;
        let isJourneyActive = false;

        if (now >= christmasEve && now < christmasEnd) {
            isJourneyActive = true;
        } else if (now >= christmasEnd) {
            targetDate = new Date(`${year + 1}-12-24T08:00:00+01:00`);
        } else {
            targetDate = christmasEve;
        }

        const timerDesktop = document.getElementById('timer-desktop');
        const timerMobile = document.getElementById('timer-mobile');
        const trackerBtnDesktop = document.getElementById('tracker-btn-desktop');
        const trackerBtnMobile = document.getElementById('tracker-btn-mobile');
        const countdownTitleDesktop = document.getElementById('countdown-title-desktop');
        const countdownTitleMobile = document.getElementById('countdown-title-mobile');

        if (isJourneyActive) {
            clearInterval(countdownInterval);
            if(countdownTitleDesktop) countdownTitleDesktop.innerHTML = translations.countdownEnded;
            if(countdownTitleMobile) countdownTitleMobile.innerHTML = translations.countdownEnded;
            if(timerDesktop) timerDesktop.classList.add('hidden');
            if(timerMobile) timerMobile.classList.add('hidden');
            if(trackerBtnDesktop) trackerBtnDesktop.classList.remove('hidden');
            if(trackerBtnMobile) trackerBtnMobile.classList.remove('hidden');
            return;
        }

        const distance = targetDate.getTime() - now.getTime();

        if (distance < 0) {
            // This state should be temporary, the next tick will switch to isJourneyActive
            if(timerDesktop) timerDesktop.innerHTML = `0d 0h 0m 0s`;
            if(timerMobile) timerMobile.innerHTML = `0g 0o 0m 0s`;
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        const content = `${days}d ${hours}h ${minutes}m ${seconds}s`;
        const contentIt = `${days}g ${hours}o ${minutes}m ${seconds}s`;

        if(timerDesktop) timerDesktop.innerHTML = currentLang === 'it' ? contentIt : content;
        if(timerMobile) timerMobile.innerHTML = currentLang === 'it' ? contentIt : content;

        if(countdownTitleDesktop) countdownTitleDesktop.innerHTML = translations.countdownTitle;
        if(countdownTitleMobile) countdownTitleMobile.innerHTML = translations.countdownTitle;
        if(timerDesktop) timerDesktop.classList.remove('hidden');
        if(timerMobile) timerMobile.classList.remove('hidden');
        if(trackerBtnDesktop) trackerBtnDesktop.classList.add('hidden');
        if(trackerBtnMobile) trackerBtnMobile.classList.add('hidden');
    };

    tick(); // Call once immediately to avoid delay
    countdownInterval = setInterval(tick, 1000);
}

// --- Modals & Sidebar ---
let snakeGameLoopId, giftGameLoopId, whacGameLoopId, whacGameTimerId, sorterGameTimerId;

function toggleSidebar() {
    document.getElementById('mobile-sidebar').classList.toggle('open');
    document.getElementById('sidebar-overlay').classList.toggle('open');
}

function initSidebar() {
    document.getElementById('sidebar-toggle').addEventListener('click', toggleSidebar);
    document.getElementById('sidebar-overlay').addEventListener('click', toggleSidebar);
}

// NEW Advent Calendar Logic
const adventGames = {
    'rocketModal': { day: 1, month: 11 }, // Dec 1
    'forza4Modal': { day: 4, month: 11 }, // Dec 4
    'stackerModal': { day: 8, month: 11 }, // Dec 8
    'snowballModal': { day: 12, month: 11 }  // Dec 12
};

function getGameLockStatus(modalId) {
    const gameId = modalId.replace('GameModal', '').replace('Modal','');
    const now = TimeManager.getNow();
    const currentMonth = now.getMonth(); // Jan is 0
    const currentDay = now.getDate();
    const currentYear = now.getFullYear();

    // Original game lock logic (November lock)
    const gamesToLock = ['simon', 'sorter', 'quiz', 'g2048'];
    const unlockMonth = 10; // November
    if (gamesToLock.includes(gameId) && currentMonth < unlockMonth) {
        return { locked: true, messageKey: 'gameLocked' };
    }

    // New Advent Calendar logic
    const adventGameData = adventGames[modalId];
    if (adventGameData) {
        const unlockDate = new Date(currentYear, adventGameData.month, adventGameData.day);
        if (now < unlockDate) {
            const formattedDate = new Intl.DateTimeFormat(currentLang, { day: 'numeric', month: 'long' }).format(unlockDate);
            const message = (translations.alerts?.adventGameLocked || "This game will unlock on {date}.").replace('{date}', formattedDate);
            return { locked: true, message: message, isCustomMessage: true };
        }
    }

    return { locked: false };
}


function initGameLocks() {
    const now = TimeManager.getNow();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Original lock
    const unlockMonth = 10; // November
    const gamesToLock = ['simon', 'sorter', 'quiz', 'g2048'];

    if (currentMonth < unlockMonth) {
        gamesToLock.forEach(gameId => {
            const desktopBuilding = document.getElementById(gameId + '-game');
            if (desktopBuilding) desktopBuilding.querySelector('.building-visual')?.classList.add('locked');
            const mobileButton = document.querySelector(`button[onclick*="'${gameId}GameModal'"]`);
            if (mobileButton) mobileButton.classList.add('locked');
        });
    }

    // New advent lock
    Object.keys(adventGames).forEach(modalId => {
        const gameData = adventGames[modalId];
        const unlockDate = new Date(currentYear, gameData.month, gameData.day);
        if (now < unlockDate) {
            const gameId = modalId.replace('Modal', ''); // Correctly derive gameId
            const desktopBuilding = document.getElementById(gameId + '-game');
            if (desktopBuilding) desktopBuilding.querySelector('.building-visual')?.classList.add('locked');
            const mobileButton = document.querySelector(`button[onclick*="'${modalId}'"]`);
            if (mobileButton) mobileButton.classList.add('locked');
        }
    });
}

function openTrackerModal() {
    const iframe = document.getElementById('tracker-iframe');
    const newSrc = 'tracker/index.html'; // Use relative path
    // Check against the full file path to avoid reloading issues
    if (!iframe.src.endsWith(newSrc)) {
        iframe.src = newSrc;
    }
    openModal('trackerModal');
}

function openModal(modalId) {
    const lockStatus = getGameLockStatus(modalId);
    if (lockStatus.locked) {
        if (lockStatus.isCustomMessage) {
            showCustomAlert(lockStatus.message, 'info');
        } else {
            showCustomAlert(lockStatus.messageKey, 'info');
        }
        return;
    }
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('hidden');
    setTimeout(() => modal.classList.add('active'), 10);

    // Lazy init or reset games on open
    if (modalId === 'snakeGameModal') { snakeGame.resize(); if (!snakeGame.isRunning) snakeGame.reset(); }
    if (modalId === 'giftGameModal') { giftGame.resize(); if (!giftGame.isRunning) giftGame.reset(); }
    if (modalId === 'memoryGameModal' && !memoryGame.gameStarted) { memoryGame.start(); }
    if (modalId === 'whacGameModal' && !whacGame.isRunning) { whacGame.showStartScreen(); }
    if (modalId === 'newsModal') { getLatestNews(); }
    if (modalId === 'preTrackingModal') { displayPreTrackingTimes(); }
    if (modalId === 'trackersComparisonModal') { renderTrackerComparison(); }
    if (modalId === 'postOfficeModal') {
        // Reset to write tab
        document.getElementById('writeView')?.classList.remove('hidden');
        document.getElementById('checkView')?.classList.add('hidden');
        const writeTab = document.getElementById('writeTab');
        const checkTab = document.getElementById('checkTab');
        if(writeTab && checkTab) {
            writeTab.classList.add('border-blue-700', 'text-blue-800');
            writeTab.classList.remove('border-transparent', 'text-gray-500');
            checkTab.classList.add('border-transparent', 'text-gray-500');
            checkTab.classList.remove('border-blue-700', 'text-blue-800');
        }
    }
    if (modalId === 'primoGameModal' && !primoGame.gameInProgress) { primoGame.start(); }
    if (modalId === 'simonGameModal' && !simonGame.gameOn) { simonGame.showStartScreen(); }
    if (modalId === 'sorterGameModal' && !sorterGame.isRunning) { sorterGame.showStartScreen(); }
    if (modalId === 'quizGameModal' && !quizGame.isRunning) { quizGame.showStartScreen(); }
    if (modalId === 'g2048GameModal' && !g2048Game.gameStarted) { g2048Game.start(); }
    if (modalId === 'stackerModal' && !stackerGame.isRunning) { stackerGame.showStartScreen(); }
    if (modalId === 'snowballModal' && !snowballGame.isRunning) { snowballGame.showStartScreen(); }

    if (modalId === 'chatModal') {
        const messagesContainer = document.getElementById('chat-messages');
        // Only add welcome message if the chat is empty
        if (messagesContainer && messagesContainer.children.length === 0) {
             addChatMessage('elf', translations.elfGreeting || "Ho ho ho! I'm the Head Elf. Ask me anything about Santa or the village!");
        }
    }

    // Handle iframe games
    const iframe = modal.querySelector('iframe');
    if (iframe && iframe.dataset.src && iframe.src !== iframe.dataset.src) {
        iframe.src = iframe.dataset.src;
    }

    if (modalId === 'trackerModal') {
        const audio = document.getElementById('background-music');
        if (audio && !audio.paused) {
            audio.pause();
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('active');
    setTimeout(() => modal.classList.add('hidden'), 300);

    // Stop game loops on close to save resources
    if (modalId === 'snakeGameModal') { snakeGame.isRunning = false; clearTimeout(snakeGameLoopId); }
    if (modalId === 'giftGameModal') { giftGame.isRunning = false; cancelAnimationFrame(giftGameLoopId); }
    if (modalId === 'whacGameModal') { whacGame.stop(); }
    if (modalId === 'simonGameModal') { simonGame.gameOn = false; }
    if (modalId === 'sorterGameModal') { sorterGame.stop(); }
    if (modalId === 'quizGameModal') { quizGame.isRunning = false; }

    if (modalId === 'trackerModal') {
        const iframe = document.getElementById('tracker-iframe');
        iframe.src = 'about:blank'; // Stop the tracker page to save resources
        const audio = document.getElementById('background-music');
        const musicToggleBtn = document.getElementById('music-toggle-btn');
        if (audio && audio.paused && musicToggleBtn.textContent === '🔊') {
             audio.play();
        }
    }
    // New iframe games
    const iframe = modal.querySelector('iframe');
    if (iframe) {
        iframe.src = 'about:blank';
    }
}

function handleBuildingClick(modalId, element) {
    const lockStatus = getGameLockStatus(modalId);
    if (lockStatus.locked) {
        if (lockStatus.isCustomMessage) {
            showCustomAlert(lockStatus.message, 'info');
        } else {
            showCustomAlert(lockStatus.messageKey, 'info');
        }
        return;
    }
    element.classList.add('is-clicked');
    setTimeout(() => openModal(modalId), 100);
    setTimeout(() => element.classList.remove('is-clicked'), 600);
}

// --- Carousel ---
function initCarousel() {
    const track = document.getElementById('carousel-track');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    if (!track) return;

    let currentPage = 0;
    const totalPages = 4;

    const updateButtons = () => {
        prevBtn.disabled = currentPage === 0;
        nextBtn.disabled = currentPage === totalPages - 1;
    };
    const moveCarousel = () => {
        track.style.transform = `translateX(-${currentPage * 100}%)`;
        updateButtons();
    };

    nextBtn.addEventListener('click', () => { if (currentPage < totalPages - 1) { currentPage++; moveCarousel(); } });
    prevBtn.addEventListener('click', () => { if (currentPage > 0) { currentPage--; moveCarousel(); } });
    updateButtons();
}

// --- Custom Alert ---
function showCustomAlert(messageKey, type = 'success') {
    const alertBox = document.getElementById('custom-alert');
    const alertMessage = document.getElementById('custom-alert-message');
    let message = translations.alerts?.[messageKey] || messageKey;

    if (messageKey.includes(':')) {
        const [key, value] = messageKey.split(':');
        message = (translations.alerts?.[key] || key).replace('{score}', value);
    }

    alertMessage.textContent = message;
    alertBox.className = 'fixed top-5 right-5 text-white p-4 rounded-lg shadow-2xl z-50 opacity-0 transform -translate-y-10';
    if (type === 'success') alertBox.classList.add('bg-green-600');
    else if (type === 'error') alertBox.classList.add('bg-red-600');
    else alertBox.classList.add('bg-blue-500');
    alertBox.classList.remove('hidden');

    requestAnimationFrame(() => {
        alertBox.classList.add('opacity-100', 'translate-y-0');
    });

    setTimeout(() => {
        alertBox.classList.remove('opacity-100', 'translate-y-0');
        setTimeout(() => alertBox.classList.add('hidden'), 300);
    }, 3000);
}

// --- Post Office ---
function initPostOffice() {
    const writeTab = document.getElementById('writeTab');
    const checkTab = document.getElementById('checkTab');
    const writeView = document.getElementById('writeView');
    const checkView = document.getElementById('checkView');

    if (!writeTab || !checkTab || !writeView || !checkView) return;

    writeTab.addEventListener('click', () => {
        writeView.classList.remove('hidden');
        checkView.classList.add('hidden');
        writeTab.classList.add('border-blue-700', 'text-blue-800');
        writeTab.classList.remove('border-transparent', 'text-gray-500');
        checkTab.classList.add('border-transparent', 'text-gray-500');
        checkTab.classList.remove('border-blue-700', 'text-blue-800');
    });

    checkTab.addEventListener('click', () => {
        checkView.classList.remove('hidden');
        writeView.classList.add('hidden');
        checkTab.classList.add('border-blue-700', 'text-blue-800');
        checkTab.classList.remove('border-transparent', 'text-gray-500');
        writeTab.classList.add('border-transparent', 'text-gray-500');
        writeTab.classList.remove('border-blue-700', 'text-blue-800');
    });
}


async function sendLetter() {
    const letterInput = document.getElementById('letter-text');
    if (!letterInput) return;

    const letterText = letterInput.value.trim();

    if (letterText === '') {
        showCustomAlert('emptyLetter', 'error');
        return;
    }

    const sendButton = document.querySelector('#writeView .skeu-button[data-key="sendLetter"]');
    sendButton.disabled = true;
    sendButton.textContent = translations.sending || 'Sending...';

    try {
        const docRef = await db.collection('letterine').add({
            text: letterText,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lang: currentLang
        });

        letterInput.value = '';
        closeModal('postOfficeModal');

        document.getElementById('letter-id-display').textContent = docRef.id;
        openModal('showIdModal');
    } catch (error) {
        console.error("Error adding document: ", error);
        showCustomAlert('letterError', 'error');
    } finally {
        sendButton.disabled = false;
        sendButton.textContent = translations.sendLetter || 'Send Letter';
    }
}

async function checkReply() {
    const modal = document.getElementById('postOfficeModal');
    const idInput = modal.querySelector('#letter-id-input');
    const letterId = idInput.value.trim();

    if (!letterId) {
        return;
    }

    const displayArea = modal.querySelector('#reply-display-area');
    const originalLetterText = modal.querySelector('#original-letter-text');
    const replyText = modal.querySelector('#reply-text');
    const statusEl = modal.querySelector('#reply-status');
    const checkButton = modal.querySelector('#checkView .skeu-button[data-key="checkReplyButton"]');

    checkButton.disabled = true;
    displayArea.classList.add('hidden');
    statusEl.textContent = translations.sending || 'Checking...';
    statusEl.className = 'font-semibold text-center text-gray-600';


    try {
        const docRef = db.collection('letterine').doc(letterId);
        const docSnap = await docRef.get();

        if (docSnap.exists) {
            const data = docSnap.data();
            originalLetterText.textContent = data.text;

            if (data.reply) {
                replyText.innerHTML = data.reply;
                statusEl.textContent = '';
                displayArea.classList.remove('hidden');
            } else {
                statusEl.textContent = translations.noReplyYet || "Santa hasn't replied yet. Check back soon!";
                statusEl.className = 'font-semibold text-center text-yellow-700';
            }
        } else {
            statusEl.textContent = translations.letterNotFound || 'Letter not found. Please check your ID.';
            statusEl.className = 'font-semibold text-center text-red-600';
        }
    } catch (error) {
        console.error("Error checking reply: ", error);
        statusEl.textContent = translations.letterNotFound || 'Letter not found. Please check your ID.';
        statusEl.className = 'font-semibold text-center text-red-600';
    } finally {
        checkButton.disabled = false;
    }
}

// --- News & Stables ---
function getLatestNews(showAlert = false) {
    if (!translations.dailyNews) return;

    const today = TimeManager.getNow();
    const month = today.getMonth() + 1; // Month is 0-indexed
    const day = today.getDate();
    const dateKey = `${month}-${day}`;

    const newsData = translations.dailyNews;
    const currentNews = newsData[dateKey] || newsData.default;

    const formattedDate = new Intl.DateTimeFormat(currentLang, { day: 'numeric', month: 'long', year: 'numeric' }).format(today);

    const newsDateEl = document.getElementById('news-date');
    if (newsDateEl) newsDateEl.textContent = formattedDate;

    const newsHeadlineEl = document.getElementById('news-headline');
    if (newsHeadlineEl) newsHeadlineEl.textContent = currentNews.headline;

    const newsBodyEl = document.getElementById('news-body');
    if (newsBodyEl) newsBodyEl.textContent = currentNews.body;

    if (showAlert) showCustomAlert("newsUpdated");

    return currentNews;
}

function showReindeerFact() {
    const factElement = document.getElementById('reindeerFact');
    if (!factElement || !translations.reindeerFacts) return;
    const facts = translations.reindeerFacts;
    factElement.innerHTML = `<p class="text-lg font-semibold">${facts[Math.floor(Math.random() * facts.length)]}</p>`;
}

// --- Elf Chat Logic ---
let chatHistory = [];
const MISTRAL_API_KEY = "YOUR_MISTRAL_API_KEY"; // TODO: Replace with your Mistral API Key

function initElfChat() {
    const input = document.getElementById('chat-input');
    const btn = document.getElementById('chat-send-btn');
    if (!input || !btn) return;

    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendChatMessage();
    });
}

function addChatMessage(sender, text) {
    const messagesContainer = document.getElementById('chat-messages');
    if (!messagesContainer) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `flex ${sender === 'user' ? 'justify-end' : 'justify-start'}`;

    const bubble = document.createElement('div');
    bubble.className = `max-w-[80%] p-3 rounded-2xl text-sm md:text-base ${
        sender === 'user'
        ? 'bg-blue-600 text-white rounded-tr-none'
        : 'bg-green-100 text-gray-800 rounded-tl-none border border-green-200'
    }`;
    bubble.textContent = text;

    msgDiv.appendChild(bubble);
    messagesContainer.appendChild(msgDiv);

    // Auto scroll
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const btn = document.getElementById('chat-send-btn');
    const text = input.value.trim();

    if (!text) return;

    // UI Update
    input.value = '';
    input.disabled = true;
    btn.disabled = true;
    addChatMessage('user', text);

    // Show loading
    const loadingId = 'chat-loading-' + Date.now();
    const messagesContainer = document.getElementById('chat-messages');
    const loadingDiv = document.createElement('div');
    loadingDiv.id = loadingId;
    loadingDiv.className = 'flex justify-start';
    loadingDiv.innerHTML = `<div class="bg-gray-200 text-gray-500 text-xs p-2 rounded-full italic animate-pulse">${translations.chatLoading || "Thinking..."}</div>`;
    messagesContainer.appendChild(loadingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    try {
        // 1. Fetch Context Data
        const [santaLocationRaw, santaStatusRaw] = await Promise.all([
            fetch('https://api.npoint.io/c71f47d6f9762105a5d0').then(r => r.json()).catch(() => ({ destinations: [] })),
            fetch('https://api.npoint.io/eb3721d8fea303e7f102').then(r => r.json()).catch(() => ({ states: [] }))
        ]);

        const currentNews = getLatestNews();
        const now = TimeManager.getNow();
        const nowTs = now.getTime();

        // --- Smart Data Processing ---
        const currentYear = now.getFullYear();
        const launchTime = new Date(Date.UTC(currentYear, 11, 24, 7, 0, 0));
        const isJourneyActive = now >= launchTime;

        // Find Current Location
        let currentLocationStr = "Polo Nord (In preparazione)";
        const destinations = santaLocationRaw.destinations || [];

        if (destinations.length > 0) {
            // Find if currently at a stop (Landed)
            const currentStop = destinations.find(d => nowTs >= d.arrival && nowTs < d.departure);

            if (currentStop) {
                currentLocationStr = `Atterrato a ${currentStop.city}, ${currentStop.region}`;
            } else {
                // Not at a stop, check flight status
                const lastDeparted = destinations.filter(d => d.departure <= nowTs).pop(); // Assumes sorted by time
                const nextStop = destinations.find(d => d.arrival > nowTs);

                if (lastDeparted && nextStop) {
                    currentLocationStr = `In volo da ${lastDeparted.city} verso ${nextStop.city}`;
                } else if (lastDeparted) {
                    currentLocationStr = "In volo (Ritorno al Polo Nord)";
                } else {
                    currentLocationStr = "Polo Nord (In attesa della partenza)";
                }
            }
        }

        // Find Current Status
        let currentStatusStr = "Gli elfi stanno lavorando duramente.";
        if (santaStatusRaw.states && santaStatusRaw.states.length > 0) {
             // Find last status with timestamp <= now
             // Sort just in case
             const sortedStates = santaStatusRaw.states.sort((a, b) => a.timestamp - b.timestamp);
             const currentStatusObj = sortedStates.filter(s => s.timestamp <= nowTs).pop();

             if (currentStatusObj) {
                 currentStatusStr = currentStatusObj.status;
             } else {
                 // If no status found (too early), take the first one available
                 currentStatusStr = sortedStates[0].status;
             }
        }

        const timeDiff = launchTime - now;
        const daysLeft = Math.floor(timeDiff / (1000 * 60 * 60 * 24));

        let dateLogicInstruction = "";
        if (isJourneyActive) {
            dateLogicInstruction = "OGGI È IL GIORNO! Babbo Natale è partito! Sei al settimo cielo dall'emozione. Commenta la sua posizione attuale usando i dati forniti.";
        } else if (daysLeft === 0) {
             dateLogicInstruction = "È il 24 Dicembre ma Babbo Natale NON è ancora partito. Mancano poche ore! Stiamo facendo gli ultimi preparativi. C'è molta tensione positiva.";
        } else {
             dateLogicInstruction = `NON è ancora il 24 Dicembre. Mancano ancora ${daysLeft} giorni alla partenza. Dì chiaramente che ci stiamo preparando ma il viaggio non è iniziato.`;
        }

        // 2. Build System Prompt
        const systemPrompt = `
        Sei l'Elfo Capo Assistente di Babbo Natale. Rispondi SEMPRE nella lingua "${currentLang}".

        PERSONA:
        - Tono: Allegro, magico, saggio, ma un po' frenetico (sei molto occupato!).
        - Conoscenza: Sei onnisciente riguardo al sito web Santa Tracker (giochi, monitoraggio, stalle, notizie).
        - IDENTITÀ SITO: Ti trovi sul sito **SantaClausTracker.net**. Dillo esplicitamente se te lo chiedono.

        REGOLE OBBLIGATORIE (LORE):
        1. Il Viaggio: La consegna dura 24 ORE intere (un giorno intero), non solo una notte. Babbo Natale usa i fusi orari per massimizzare il tempo.
        2. Il Volo: Le renne volano grazie a una POLVERE MAGICA, non aerodinamica.
        3. Babbo Natale: È uno spirito reale ed eterno. Porta regali solo ai bambini buoni.
        4. Pre-monitoraggio: Inizia il 24 Dicembre alle 08:00 CET.

        CONTESTO ATTUALE (REAL-TIME - RISPETTA QUESTI DATI):
        - Data Corrente (Tuo Riferimento Assoluto): ${now.toLocaleString('it-IT', { timeZone: 'UTC' })} UTC
        - Data Partenza Viaggio: 24 Dicembre ore 07:00 UTC
        - Posizione Attuale Babbo Natale: ${currentLocationStr}
        - Stato Attuale: ${currentStatusStr}
        - Notizia del Giorno sul sito: ${currentNews ? currentNews.headline + ": " + currentNews.body : "Nessuna notizia particolare."}

        LOGICA DATA (Segui RIGOROSAMENTE questa istruzione):
        ${dateLogicInstruction}

        Rispondi alla domanda dell'utente in modo conciso ma magico. Usa le informazioni su Posizione e Stato fornite qui sopra se richieste.

        LOGICA DATA (Segui RIGOROSAMENTE questa istruzione):
        ${dateLogicInstruction}

        Rispondi alla domanda dell'utente in modo conciso ma magico.
        `;

        // 3. Call Mistral API
        // Using a CORS proxy to bypass browser restrictions on direct API calls
        const response = await fetch('https://corsproxy.io/?' + encodeURIComponent('https://api.mistral.ai/v1/chat/completions'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${MISTRAL_API_KEY}`
            },
            body: JSON.stringify({
                model: "mistral-small-latest", // Updated to a slightly better model if available, or keep tiny
                messages: [
                    { role: "system", content: systemPrompt },
                    ...chatHistory.slice(-5), // Keep context minimal
                    { role: "user", content: text }
                ],
                temperature: 0.7,
                max_tokens: 250
            })
        });

        if (!response.ok) throw new Error('API Error');

        const data = await response.json();
        const reply = data.choices[0].message.content;

        // Update history
        chatHistory.push({ role: "user", content: text });
        chatHistory.push({ role: "assistant", content: reply });

        // Remove loading and add reply
        document.getElementById(loadingId).remove();
        addChatMessage('elf', reply);

    } catch (error) {
        console.error("Chat Error:", error);
        document.getElementById(loadingId).remove();
        addChatMessage('elf', translations.chatError || "Oh no! La magia della connessione ha avuto un intoppo. Riprova tra poco!");
    } finally {
        input.disabled = false;
        btn.disabled = false;
        input.focus();
    }
}

let preTrackingTimesDisplayed = false;
function displayPreTrackingTimes() {
    if (preTrackingTimesDisplayed) return;

    const listElement = document.getElementById('pre-tracking-times-list');
    if (!listElement) return;

    const timeZones = [
        { city: 'Los Angeles', timeZone: 'America/Los_Angeles' },
        { city: 'New York', timeZone: 'America/New_York' },
        { city: 'London', timeZone: 'Europe/London' },
        { city: 'Paris', timeZone: 'Europe/Paris' },
        { city: 'Moscow', timeZone: 'Europe/Moscow' },
        { city: 'Dubai', timeZone: 'Asia/Dubai' },
        { city: 'New Delhi', timeZone: 'Asia/Kolkata' },
        { city: 'Beijing', timeZone: 'Asia/Shanghai' },
        { city: 'Tokyo', timeZone: 'Asia/Tokyo' },
        { city: 'Sydney', timeZone: 'Australia/Sydney' },
        { city: 'Auckland', timeZone: 'Pacific/Auckland' },
        { city: 'Honolulu', timeZone: 'Pacific/Honolulu' }
    ];

    const currentYear = TimeManager.getNow().getFullYear();
    // Pre-tracking starts at 7:00 AM UTC on December 24th.
    const startTimeUTC = new Date(Date.UTC(currentYear, 11, 24, 7, 0, 0));

    listElement.innerHTML = ''; // Clear previous entries

    const formatter = new Intl.DateTimeFormat(currentLang, {
        hour: 'numeric',
        minute: 'numeric',
        timeZoneName: 'short'
    });

    timeZones.forEach(tz => {
        const localTime = new Intl.DateTimeFormat(currentLang, {
            timeZone: tz.timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(startTimeUTC);

        const item = document.createElement('div');
        item.classList.add('flex', 'justify-between', 'py-2', 'border-b', 'border-gray-300');
        item.innerHTML = `<span class="font-semibold">${tz.city}</span><span>${localTime}</span>`;
        listElement.appendChild(item);
    });

    preTrackingTimesDisplayed = true;
}

function renderTrackerComparison() {
    const grid = document.getElementById('trackers-grid');
    if (!grid || !translations.trackerComparison) return;

    const data = translations.trackerComparison;
    const trackers = data.trackers;
    const keys = ['google', 'norad', 'flightradar', 'santatrackernet', 'santaclaustracker', 'emailsanta', 'whereissanta', 'thesantatracker', 'santaupdate', 'holidaytracker', 'holidayflight', 'santasjourney'];

    grid.innerHTML = '';

    keys.forEach(key => {
        const tracker = trackers[key];
        if (!tracker) return;

        const card = document.createElement('div');
        card.className = "bg-white p-4 rounded-xl border-2 border-yellow-500 shadow-lg flex flex-col gap-3 relative overflow-hidden transition-transform hover:scale-[1.02]";

        card.innerHTML = `
            <div class="flex flex-col gap-2 h-full">
                <h3 class="text-xl font-bold text-blue-900 title-font tracking-wide border-b border-gray-200 pb-2">${tracker.name}</h3>

                <p class="text-sm text-gray-700 leading-relaxed flex-grow">"${tracker.desc}"</p>

                <div class="mt-auto pt-2 space-y-3">
                     <div class="bg-blue-50 p-2 rounded border border-blue-100">
                        <span class="font-bold text-gray-500 block uppercase tracking-wider text-[10px] mb-1">${data.time}</span>
                        <span class="text-blue-800 font-bold font-mono text-sm">${tracker.time}</span>
                    </div>

                    <a href="${tracker.url}" target="_blank" rel="noopener noreferrer" class="skeu-button btn-blue w-full text-center block no-underline text-white text-sm py-2">
                        ${translations.visitSite || 'Visit Site'} 🔗
                    </a>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// --- Game Logic ---
// All game logic objects (snakeGame, giftGame, etc.) are placed here, unchanged from the original file.
// For brevity, I will represent them with a comment.
// [ ... All game logic from snakeGame to g2048Game ... ]
// --- Logica Gioco Snake ---
const snakeGame = {
    canvas: null, ctx: null, isRunning: false,
    gridSize: 20, tileCount: 20,
    headX: 10, headY: 10,
    snakeParts: [], tailLength: 2,
    foodX: 15, foodY: 15,
    velocityX: 0, velocityY: 0,
    score: 0,
    touchStartX: 0, touchStartY: 0,

    init() {
        this.canvas = document.getElementById('snake-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        document.getElementById('start-snake-btn').addEventListener('click', () => this.start());
        document.getElementById('restart-snake-btn').addEventListener('click', () => this.start());
        document.addEventListener('keydown', e => this.handleKeyPress(e));
        this.canvas.addEventListener('touchstart', e => this.handleTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchend', e => this.handleTouchEnd(e), { passive: false });
        window.addEventListener('resize', () => this.resize());
    },

    resize() {
        const container = document.getElementById('snake-game-container');
        if (!container || !this.canvas) return;
        const size = container.clientWidth;
        this.canvas.width = size;
        this.canvas.height = size;
        this.gridSize = this.canvas.width / 20;
        this.tileCount = 20;
        if(this.isRunning) this.draw();
    },

    start() {
        this.reset();
        this.isRunning = true;
        document.getElementById('snake-start-screen').classList.add('hidden');
        document.getElementById('snake-over-screen').classList.add('hidden');
        snakeGameLoopId = setTimeout(() => this.gameLoop(), 1000 / 10);
    },

    reset() {
        this.score = 0;
        this.tailLength = 2;
        this.headX = this.headY = Math.floor(this.tileCount / 2);
        this.snakeParts = [];
        this.velocityX = 0; this.velocityY = 0;
        this.placeFood();
        document.getElementById('snake-start-screen').classList.remove('hidden');
        document.getElementById('snake-over-screen').classList.add('hidden');
        this.updateHUD();
        this.draw();
    },

    gameLoop() {
        if (!this.isRunning) return;
        this.updatePosition();
        if (this.checkGameOver()) {
            this.endGame();
            return;
        }
        this.draw();
        this.checkFoodCollision();
        snakeGameLoopId = setTimeout(() => this.gameLoop(), 1000 / 10);
    },

    updatePosition() {
        this.headX += this.velocityX;
        this.headY += this.velocityY;
        this.snakeParts.push({ x: this.headX, y: this.headY });
        while (this.snakeParts.length > this.tailLength) {
            this.snakeParts.shift();
        }
    },

    draw() {
        if (!this.ctx) return;
        this.ctx.fillStyle = '#8fbc8f';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = '#2e8b57';
        for (const part of this.snakeParts) {
            this.ctx.fillRect(part.x * this.gridSize, part.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
        }

        this.ctx.font = `${this.gridSize}px Arial`;
        this.ctx.fillText('🍎', this.foodX * this.gridSize, (this.foodY + 1) * this.gridSize - (this.gridSize/4));
    },

    checkFoodCollision() {
        if (this.headX === this.foodX && this.headY === this.foodY) {
            this.tailLength++;
            this.score++;
            this.updateHUD();
            this.placeFood();
        }
    },

    placeFood() {
        this.foodX = Math.floor(Math.random() * this.tileCount);
        this.foodY = Math.floor(Math.random() * this.tileCount);
        for (const part of this.snakeParts) {
            if (part.x === this.foodX && part.y === this.foodY) {
                this.placeFood();
                return;
            }
        }
    },

    checkGameOver() {
        if (this.velocityX === 0 && this.velocityY === 0) return false;
        if (this.headX < 0 || this.headX >= this.tileCount || this.headY < 0 || this.headY >= this.tileCount) return true;
        for (const part of this.snakeParts.slice(0, -1)) {
            if (part.x === this.headX && part.y === this.headY) return true;
        }
        return false;
    },

    endGame() {
        this.isRunning = false;
        clearTimeout(snakeGameLoopId);
        document.getElementById('snake-final-score').textContent = this.score;
        document.getElementById('snake-over-screen').classList.remove('hidden');
    },

    updateHUD() {
        document.getElementById('snake-score').textContent = (translations.score || "Score: ") + this.score;
    },

    handleKeyPress(event) {
        if (document.getElementById('snakeGameModal').classList.contains('hidden')) return;
        if (!this.isRunning && event.key.startsWith('Arrow')) this.start();
        switch (event.key) {
            case 'ArrowUp': if (this.velocityY === 0) { this.velocityX = 0; this.velocityY = -1; } break;
            case 'ArrowDown': if (this.velocityY === 0) { this.velocityX = 0; this.velocityY = 1; } break;
            case 'ArrowLeft': if (this.velocityX === 0) { this.velocityX = -1; this.velocityY = 0; } break;
            case 'ArrowRight': if (this.velocityX === 0) { this.velocityX = 1; this.velocityY = 0; } break;
        }
    },

    handleTouchStart(event) {
        event.preventDefault();
        this.touchStartX = event.touches[0].clientX;
        this.touchStartY = event.touches[0].clientY;
    },

    handleTouchEnd(event) {
        event.preventDefault();
        if (!this.isRunning) this.start();
        const touchEndX = event.changedTouches[0].clientX;
        const touchEndY = event.changedTouches[0].clientY;
        const dx = touchEndX - this.touchStartX;
        const dy = touchEndY - this.touchStartY;

        if (Math.abs(dx) > Math.abs(dy)) {
            if (dx > 0 && this.velocityX === 0) { this.velocityX = 1; this.velocityY = 0; }
            else if (dx < 0 && this.velocityX === 0) { this.velocityX = -1; this.velocityY = 0; }
        } else {
            if (dy > 0 && this.velocityY === 0) { this.velocityX = 0; this.velocityY = 1; }
            else if (dy < 0 && this.velocityY === 0) { this.velocityX = 0; this.velocityY = -1; }
        }
    }
};
function initSnakeGame() { snakeGame.init(); }

// --- Logica Gioco dei Regali ---
const giftGame = {
    VIRTUAL_WIDTH: 400, VIRTUAL_HEIGHT: 400,
    canvas: null, ctx: null, scale: 1, isRunning: false,
    basket: { x: 175, y: 350, width: 60, height: 30, emoji: '🧺' },
    items: [], score: 0, lives: 3,
    itemSpeed: 2, itemSpawnRate: 100, frameCount: 0,
    touchX: null,

    init() {
        this.canvas = document.getElementById('gift-game-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        document.getElementById('start-gift-game-btn').addEventListener('click', () => this.start());
        document.getElementById('restart-gift-game-btn').addEventListener('click', () => this.start());
        document.addEventListener('keydown', e => this.handleKeyPress(e));
        this.canvas.addEventListener('touchstart', e => this.handleTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchmove', e => this.handleTouchMove(e), { passive: false });
        this.canvas.addEventListener('touchend', () => this.handleTouchEnd(), { passive: false });
        window.addEventListener('resize', () => this.resize());
    },

    resize() {
        const container = document.getElementById('gift-game-container');
        if (!container || !this.canvas) return;
        const containerWidth = container.clientWidth;
        this.canvas.width = containerWidth;
        this.canvas.height = containerWidth;
        this.scale = this.canvas.width / this.VIRTUAL_WIDTH;
    },

    start() {
        this.reset();
        this.isRunning = true;
        document.getElementById('gift-game-start-screen').classList.add('hidden');
        document.getElementById('gift-game-over-screen').classList.add('hidden');
        this.loop();
    },

    reset() {
        this.score = 0; this.lives = 3; this.items = []; this.frameCount = 0; this.itemSpeed = 2;
        this.basket.x = this.VIRTUAL_WIDTH / 2 - this.basket.width / 2;
        document.getElementById('gift-game-start-screen').classList.remove('hidden');
        document.getElementById('gift-game-over-screen').classList.add('hidden');
        this.updateHUD();
    },

    loop() {
        if (!this.isRunning) return;
        this.frameCount++;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();
        this.ctx.scale(this.scale, this.scale);
        if (this.frameCount % this.itemSpawnRate === 0) this.spawnItem();

        this.items.forEach((item, index) => {
            item.y += this.itemSpeed;
            this.ctx.font = `${item.width}px Arial`;
            this.ctx.fillText(item.type, item.x, item.y);
            if (item.x < this.basket.x + this.basket.width && item.x + item.width > this.basket.x && item.y < this.basket.y + this.basket.height && item.y + item.height > this.basket.y) {
                if (item.type === '⚫') { this.lives--; } else { this.score++; }
                this.updateHUD();
                this.items.splice(index, 1);
            }
            if (item.y > this.VIRTUAL_HEIGHT) { this.items.splice(index, 1); }
        });

        if (this.frameCount % 500 === 0) { this.itemSpeed += 0.2; if(this.itemSpawnRate > 30) this.itemSpawnRate -= 5; }
        this.ctx.font = `${this.basket.width * 0.8}px Arial`;
        this.ctx.fillText(this.basket.emoji, this.basket.x, this.basket.y + this.basket.height - 5);
        this.ctx.restore();

        if (this.lives <= 0) {
            this.isRunning = false;
            document.getElementById('gift-final-score').textContent = this.score;
            document.getElementById('gift-game-over-screen').classList.remove('hidden');
            cancelAnimationFrame(giftGameLoopId);
            return;
        }
        giftGameLoopId = requestAnimationFrame(() => this.loop());
    },

    spawnItem() {
        const itemsToSpawn = ['🎁', '🧸', '⚽', '⚫'];
        const type = itemsToSpawn[Math.floor(Math.random() * itemsToSpawn.length)];
        const size = 30;
        const x = Math.random() * (this.VIRTUAL_WIDTH - size);
        this.items.push({ x, y: -size, width: size, height: size, type });
    },

    updateHUD() {
        document.getElementById('gift-game-score').textContent = (translations.score || "Score: ") + this.score;
        document.getElementById('gift-game-lives').textContent = '❤️'.repeat(this.lives);
    },

    clampBasketPosition() {
        if (this.basket.x < 0) this.basket.x = 0;
        if (this.basket.x + this.basket.width > this.VIRTUAL_WIDTH) this.basket.x = this.VIRTUAL_WIDTH - this.basket.width;
    },

    handleKeyPress(e) {
        if (document.getElementById('giftGameModal').classList.contains('hidden')) return;
        if (!this.isRunning) return;
        if (e.key === 'ArrowRight') this.basket.x += 20;
        if (e.key === 'ArrowLeft') this.basket.x -= 20;
        this.clampBasketPosition();
    },
    handleTouchStart(e) {
        if (!this.isRunning) return;
        this.touchX = e.touches[0].clientX;
        e.preventDefault();
    },
    handleTouchMove(e) {
        if (this.touchX === null || !this.isRunning) return;
        e.preventDefault();
        const newTouchX = e.touches[0].clientX;
        const canvasRect = this.canvas.getBoundingClientRect();
        const touchOnCanvas = newTouchX - canvasRect.left;
        this.basket.x = (touchOnCanvas / this.scale) - (this.basket.width / 2);
        this.clampBasketPosition();
    },
    handleTouchEnd() { this.touchX = null; }
};
function initGiftGame() { giftGame.init(); }

// --- Logica Gioco Memoria ---
const memoryGame = {
    board: document.getElementById('memory-game-board'),
    winMessage: document.getElementById('memory-win-message'),
    gameStarted: false,
    flippedCards: [],
    matchedPairs: 0,
    canFlip: true,
    icons: ['🎄', '🎅', '🔔', '🦌', '🌟', '❄️', '☃️', '🎁'],

    init() {
        document.getElementById('restart-memory-btn').addEventListener('click', () => this.start());
    },

    start() {
        this.gameStarted = true;
        this.board.innerHTML = '';
        this.winMessage.classList.add('hidden');
        this.matchedPairs = 0;
        this.flippedCards = [];
        this.canFlip = true;

        const gameIcons = [...this.icons, ...this.icons];
        this.shuffle(gameIcons);

        gameIcons.forEach(icon => {
            const card = this.createCard(icon);
            this.board.appendChild(card);
        });
    },

    shuffle(array) {
        array.sort(() => Math.random() - 0.5);
    },

    createCard(icon) {
        const card = document.createElement('div');
        card.classList.add('memory-card');
        card.dataset.icon = icon;
        card.innerHTML = `
            <div class="card-face card-front"></div>
            <div class="card-face card-back">${icon}</div>
        `;
        card.addEventListener('click', () => this.flipCard(card));
        return card;
    },

    flipCard(card) {
        if (!this.canFlip || card.classList.contains('is-flipped') || this.flippedCards.length >= 2) {
            return;
        }
        card.classList.add('is-flipped');
        this.flippedCards.push(card);

        if (this.flippedCards.length === 2) {
            this.checkForMatch();
        }
    },

    checkForMatch() {
        this.canFlip = false;
        const [card1, card2] = this.flippedCards;
        if (card1.dataset.icon === card2.dataset.icon) {
            setTimeout(() => this.handleMatch(card1, card2), 500);
        } else {
            setTimeout(() => this.handleMismatch(card1, card2), 1000);
        }
    },

    handleMatch(card1, card2) {
        card1.classList.add('is-matched');
        card2.classList.add('is-matched');
        this.matchedPairs++;
        this.flippedCards = [];
        this.canFlip = true;
        if (this.matchedPairs === this.icons.length) {
            this.winMessage.classList.remove('hidden');
        }
    },

    handleMismatch(card1, card2) {
        card1.classList.remove('is-flipped');
        card2.classList.remove('is-flipped');
        this.flippedCards = [];
        this.canFlip = true;
    }
};
function initMemoryGame() { memoryGame.init(); }

// --- Logica Gioco Colpisci il Grinch ---
const whacGame = {
    board: document.getElementById('whac-game-board'),
    scoreDisplay: document.getElementById('whac-score'),
    timeDisplay: document.getElementById('whac-time'),
    startScreen: document.getElementById('whac-start-screen'),
    score: 0,
    timeLeft: 30,
    isRunning: false,

    init() {
        for (let i = 0; i < 9; i++) {
            const hole = document.createElement('div');
            hole.classList.add('whac-hole');
            hole.addEventListener('click', () => this.whac(hole));
            const grinch = document.createElement('div');
            grinch.classList.add('whac-grinch');
            grinch.textContent = '👹';
            hole.appendChild(grinch);
            this.board.appendChild(hole);
        }
        document.getElementById('start-whac-btn').addEventListener('click', () => this.start());
    },

    showStartScreen() {
        this.startScreen.style.display = 'flex';
        this.score = 0;
        this.timeLeft = 30;
        this.scoreDisplay.textContent = this.score;
        this.timeDisplay.textContent = this.timeLeft;
    },

    start() {
        this.isRunning = true;
        this.score = 0;
        this.timeLeft = 30;
        this.scoreDisplay.textContent = this.score;
        this.timeDisplay.textContent = this.timeLeft;
        this.startScreen.style.display = 'none';

        whacGameLoopId = setInterval(() => this.popUp(), 800);
        whacGameTimerId = setInterval(() => this.countdown(), 1000);
    },

    stop() {
        this.isRunning = false;
        clearInterval(whacGameLoopId);
        clearInterval(whacGameTimerId);
    },

    countdown() {
        this.timeLeft--;
        this.timeDisplay.textContent = this.timeLeft;
        if (this.timeLeft <= 0) {
            this.stop();
            showCustomAlert('whacTimeUp', 'info', { score: this.score });
            this.showStartScreen();
        }
    },

    popUp() {
        const holes = this.board.children;
        const randomHole = holes[Math.floor(Math.random() * holes.length)];
        const grinch = randomHole.querySelector('.whac-grinch');
        grinch.classList.add('up');
        setTimeout(() => {
            grinch.classList.remove('up');
        }, 700);
    },

    whac(hole) {
        if (!this.isRunning) return;
        const grinch = hole.querySelector('.whac-grinch');
        if (grinch.classList.contains('up')) {
            this.score++;
            this.scoreDisplay.textContent = this.score;
            grinch.classList.remove('up');
        }
    }
};
function initWhacGame() { whacGame.init(); }

// --- Logica Gioco PRIMO ---
const primoGame = {
    gameInProgress: false, playerHand: [], cpuHand: [], deck: [], discardPile: [],
    currentPlayer: 'player', currentColor: '',
    drawStack: { amount: 0, type: null },
    isPrimoStateActive: false, playerCalledPrimo: false,

    dom: {
        playerHand: document.getElementById('pg-player-hand'),
        cpuHand: document.getElementById('pg-cpu-hand'),
        discardPile: document.getElementById('pg-discard-pile'),
        drawPile: document.getElementById('pg-draw-pile'),
        status: document.getElementById('pg-game-status'),
        colorPicker: document.getElementById('pg-color-picker'),
        primoBtn: document.getElementById('pg-primo-btn'),
        gameBoard: document.getElementById('pg-game-board'),
    },

    createDeck() {
        const colors = ['red', 'green', 'blue', 'yellow'];
        const values = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+2', 'skip'];
        this.deck = [];
        for (const color of colors) {
            for (const value of values) {
                this.deck.push({ color, value });
                if (value !== '0') this.deck.push({ color, value });
            }
        }
        for (let i = 0; i < 4; i++) {
            this.deck.push({ color: 'wild', value: 'wild' });
            this.deck.push({ color: 'wild', value: 'wild+4' });
        }
    },

    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    },

    async dealCards() {
        this.playerHand = []; this.cpuHand = [];
        for (let i = 0; i < 8; i++) {
            await this.animateDraw('player');
            await this.animateDraw('cpu');
        }
    },

    renderCard(card) {
        const cardEl = document.createElement('div');
        cardEl.classList.add('pg-card', card.color);
        let valueDisplay = card.value;
        if (card.value === 'skip') valueDisplay = '🚫';
        if (card.value === 'wild') valueDisplay = '🎨';
        if (card.value === 'wild+4') valueDisplay = '+4';
        cardEl.innerHTML = `<span class="card-value-sm">${card.value.replace('skip', '🚫').replace('wild+4', '+4').replace('wild','🎨')}</span><span>${valueDisplay}</span>`;
        if(card.color === 'yellow') cardEl.classList.add('text-black');
        return cardEl;
    },

    renderHands() {
        this.dom.playerHand.innerHTML = '';
        this.playerHand.forEach((card, index) => {
            const cardEl = this.renderCard(card);
            cardEl.onclick = (e) => this.playCard(index, e.currentTarget);
            this.dom.playerHand.appendChild(cardEl);
        });
        this.dom.cpuHand.innerHTML = '';
        this.cpuHand.forEach(() => {
            const cardEl = document.createElement('div');
            cardEl.classList.add('pg-card', 'pg-card-back');
            this.dom.cpuHand.appendChild(cardEl);
        });
    },

    renderDiscardPile() {
        this.dom.discardPile.innerHTML = '';
        if (this.discardPile.length > 0) {
            const topCard = this.discardPile[this.discardPile.length - 1];
            const cardEl = this.renderCard(topCard);
            cardEl.style.cursor = 'default';
            this.dom.discardPile.appendChild(cardEl);
        }
    },

    async start() {
        this.gameInProgress = true;
        this.isPrimoStateActive = false; this.playerCalledPrimo = false;
        this.dom.primoBtn.classList.add('hidden');
        this.drawStack = { amount: 0, type: null };
        this.createDeck(); this.shuffleDeck();

        let firstCard = this.deck.pop();
        while(firstCard.color === 'wild') {
            this.deck.push(firstCard); this.shuffleDeck(); firstCard = this.deck.pop();
        }
        this.discardPile = [firstCard];
        this.currentColor = firstCard.color;

        await this.dealCards();

        this.currentPlayer = 'player';
        this.updateStatus((translations.primo?.yourTurn || "It's your turn!"));
        this.updateActivePlayerHighlight();
        this.handleSpecialCard(firstCard, 'cpu', () => {}, true);
        this.renderAll();
    },

    renderAll() { this.renderHands(); this.renderDiscardPile(); },
    updateStatus(message) { this.dom.status.textContent = message; },

    isValidPlay(card) {
        const topCard = this.discardPile[this.discardPile.length - 1];
        if (this.drawStack.amount > 0) {
            return card.value === '+2' || card.value === 'wild+4';
        }
        if (card.value === 'wild+4') {
            return !this.playerHand.some(c => c.color === this.currentColor);
        }
        return card.color === 'wild' || card.color === this.currentColor || card.value === topCard.value;
    },

    async playCard(cardIndex, cardElement) {
        if (this.currentPlayer !== 'player' || !this.gameInProgress) return;
        const card = this.playerHand[cardIndex];

        if (this.isValidPlay(card)) {
            this.isPrimoStateActive = false; this.playerCalledPrimo = false; this.dom.primoBtn.classList.add('hidden');

            await this.animatePlay(cardElement, card);
            this.playerHand.splice(cardIndex, 1);
            this.discardPile.push(card);
            this.currentColor = card.color;
            this.renderAll();
            if (this.checkWin(this.playerHand)) return;

            if (this.playerHand.length === 1) {
                this.isPrimoStateActive = true;
                this.dom.primoBtn.classList.remove('hidden');
            }

            if (card.color === 'wild') {
                this.dom.colorPicker.classList.remove('hidden');
                this.dom.colorPicker.classList.add('flex');
                this.updateStatus((translations.primo?.pickColor || "Pick a color..."));
            } else {
                this.handleSpecialCard(card, 'player', () => this.endTurn());
            }
        } else {
            showCustomAlert("invalidMove", 'error');
        }
    },

    selectColor(color) {
        this.currentColor = color;
        this.dom.colorPicker.classList.add('hidden');
        this.dom.colorPicker.classList.remove('flex');
        showCustomAlert((translations.primo?.colorChanged || "Color changed to {color}!").replace('{color}', color), 'info');
        const lastCard = this.discardPile[this.discardPile.length - 1];
        this.handleSpecialCard(lastCard, 'player', () => this.endTurn());
    },

    async handleDrawPileClick() {
        if (this.currentPlayer !== 'player' || !this.gameInProgress) return;
        this.isPrimoStateActive = false; this.playerCalledPrimo = false; this.dom.primoBtn.classList.add('hidden');

        if (this.drawStack.amount > 0) {
            showCustomAlert((translations.primo?.mustDraw || "You must draw {amount} cards!").replace('{amount}', this.drawStack.amount), 'error');
            for(let i = 0; i < this.drawStack.amount; i++) { await this.animateDraw('player'); }
            this.drawStack = { amount: 0, type: null };
            this.endTurn();
        } else {
            showCustomAlert("drewCard", 'info');
            await this.animateDraw('player');
            this.endTurn();
        }
    },

    handleSpecialCard(card, player, callback, isFirstCard = false) {
        const opponent = player === 'player' ? 'cpu' : 'player';
        if (card.value === '+2' || card.value === 'wild+4') {
            this.drawStack.amount += (card.value === '+2' ? 2 : 4);
            this.drawStack.type = card.value;
            this.updateStatus((translations.primo?.drawPenalty || "Draw penalty of +{amount}!").replace('{amount}', this.drawStack.amount));
        } else if (card.value === 'skip') {
            this.updateStatus((translations.primo?.skipTurn || "{player} skips a turn!").replace('{player}', opponent.toUpperCase()));
            if (player === 'player') setTimeout(() => this.endTurn(true), 1000);
            else if (!isFirstCard) setTimeout(() => this.cpuTurn(), 1000);
            return;
        }
        setTimeout(callback, 500);
    },

    endTurn(skipCpu = false) {
        if (!this.gameInProgress) return;

        if (this.isPrimoStateActive && !this.playerCalledPrimo) {
            showCustomAlert("primoPenalty", 'error');
            for(let i=0; i<4; i++) { this.animateDraw('player', false); }
            this.isPrimoStateActive = false; this.dom.primoBtn.classList.add('hidden');
        }

        if (skipCpu) {
            this.currentPlayer = 'player';
            this.updateStatus((translations.primo?.yourTurnAgain || "It's your turn again!"));
        } else {
            this.currentPlayer = 'cpu';
            this.updateStatus((translations.primo?.cpuTurn || "Elf's turn..."));
            setTimeout(() => this.cpuTurn(), 1500);
        }
        this.updateActivePlayerHighlight();
    },

    async cpuTurn() {
        if (!this.gameInProgress) return;

        if (this.drawStack.amount > 0) {
            const playableDrawCards = this.cpuHand.filter(c => c.value === '+2' || c.value === 'wild+4');
            if (playableDrawCards.length > 0) {
                await this.playCpuCard(playableDrawCards[0]);
                return;
            } else {
                showCustomAlert((translations.primo?.cpuDraws || "The Elf draws {amount} cards.").replace('{amount}', this.drawStack.amount), 'info');
                for(let i = 0; i < this.drawStack.amount; i++) { await this.animateDraw('cpu'); }
                this.drawStack = { amount: 0, type: null };
                this.endCpuTurn();
                return;
            }
        }

        const validPlays = this.cpuHand.map((card, index) => ({ card, index }))
            .filter(item => this.isValidPlay(item.card));

        if (validPlays.length > 0) {
            const bestPlay = validPlays.find(p => p.card.color !== 'wild') || validPlays[0];
            await this.playCpuCard(bestPlay.card, bestPlay.index);
        } else {
            showCustomAlert("cpuDrew", 'info');
            await this.animateDraw('cpu');
            this.endCpuTurn();
        }
    },

    async playCpuCard(card) {
        await this.animatePlay(this.dom.cpuHand.children[0], card, true);
        this.cpuHand.splice(this.cpuHand.indexOf(card), 1);
        this.discardPile.push(card);
        this.currentColor = card.color;
        showCustomAlert((translations.primo?.cpuPlays || "The Elf plays a {card}.").replace('{card}', `${card.value} ${card.color}`), 'info');
        this.renderAll();
        if (this.checkWin(this.cpuHand)) return;

        if (this.cpuHand.length === 1) {
            showCustomAlert("cpuCalledPrimo", 'info');
        }

        if (card.color === 'wild') {
            const colors = ['red', 'green', 'blue', 'yellow'];
            this.currentColor = colors[Math.floor(Math.random() * colors.length)];
            showCustomAlert((translations.primo?.cpuChose || "The Elf chose {color}!").replace('{color}', this.currentColor), 'info');
        }

        this.handleSpecialCard(card, 'cpu', () => this.endCpuTurn());
    },

    endCpuTurn() {
        if (!this.gameInProgress) return;
        this.currentPlayer = 'player';
        this.updateStatus((translations.primo?.yourTurn || "It's your turn!"));
        this.updateActivePlayerHighlight();
    },

    checkWin(hand) {
        if (hand.length === 0) {
            this.gameInProgress = false;
            const winner = this.currentPlayer === 'player' ? (translations.primo?.playerWins || "You Win!") : (translations.primo?.cpuWins || "The Elf Wins!");
            this.updateStatus(`${(translations.primo?.gameOver || "Game Over!")} ${winner}`);
            showCustomAlert(winner, 'success');
            return true;
        }
        return false;
    },

    updateActivePlayerHighlight() {
        if (this.currentPlayer === 'player') {
            this.dom.playerHand.classList.add('active-player');
            this.dom.cpuHand.classList.remove('active-player');
        } else {
            this.dom.playerHand.classList.remove('active-player');
            this.dom.cpuHand.classList.add('active-player');
        }
    },

    animatePlay(startElement, card, isCpu = false) {
        return new Promise(resolve => {
            const flyingCard = this.renderCard(card);
            if(isCpu) flyingCard.innerHTML = this.dom.cpuHand.children[0].innerHTML;
            flyingCard.classList.add('pg-flying-card');

            const startRect = startElement.getBoundingClientRect();
            const endRect = this.dom.discardPile.getBoundingClientRect();
            const boardRect = this.dom.gameBoard.getBoundingClientRect();

            flyingCard.style.left = `${startRect.left - boardRect.left}px`;
            flyingCard.style.top = `${startRect.top - boardRect.top}px`;

            this.dom.gameBoard.appendChild(flyingCard);

            requestAnimationFrame(() => {
                flyingCard.style.transform = `translate(${endRect.left - startRect.left}px, ${endRect.top - startRect.top}px) rotate(360deg)`;
            });

            setTimeout(() => {
                this.dom.gameBoard.removeChild(flyingCard);
                resolve();
            }, 500);
        });
    },

    animateDraw(player, doRender = true) {
         return new Promise(resolve => {
            if (this.deck.length === 0) { /* reshuffle logic here if needed */ resolve(); return; }
            const card = this.deck.pop();
            const flyingCard = document.createElement('div');
            flyingCard.classList.add('pg-card', 'pg-card-back', 'pg-flying-card');

            const startRect = this.dom.drawPile.getBoundingClientRect();
            const endElement = player === 'player' ? this.dom.playerHand : this.dom.cpuHand;
            const endRect = endElement.getBoundingClientRect();
            const boardRect = this.dom.gameBoard.getBoundingClientRect();

            flyingCard.style.left = `${startRect.left - boardRect.left}px`;
            flyingCard.style.top = `${startRect.top - boardRect.top}px`;
            this.dom.gameBoard.appendChild(flyingCard);

            requestAnimationFrame(() => {
                const targetX = endRect.left - startRect.left + (endRect.width / 2);
                const targetY = endRect.top - startRect.top;
                flyingCard.style.transform = `translate(${targetX}px, ${targetY}px)`;
            });

            setTimeout(() => {
                if (player === 'player') this.playerHand.push(card); else this.cpuHand.push(card);
                if (doRender) this.renderAll();
                this.dom.gameBoard.removeChild(flyingCard);
                resolve();
            }, 500);
        });
    }
};

function initPrimoGame() {
    document.getElementById('pg-new-game-btn').addEventListener('click', () => primoGame.start());
    primoGame.dom.drawPile.addEventListener('click', () => primoGame.handleDrawPileClick());
    primoGame.dom.primoBtn.addEventListener('click', () => {
        if (primoGame.isPrimoStateActive) {
            showCustomAlert("calledPrimo", 'success');
            primoGame.playerCalledPrimo = true;
            primoGame.dom.primoBtn.classList.add('hidden');
        }
    });
}
// --- NUOVI GIOCHI ---

// --- Simon Game ---
const simonGame = {
    gameOn: false, sequence: [], playerSequence: [], score: 0, turn: 'computer',
    dom: {
        score: document.getElementById('simon-score'),
        status: document.getElementById('simon-status'),
        startScreen: document.getElementById('simon-start-screen'),
        lights: {
            green: document.getElementById('simon-light-green'),
            red: document.getElementById('simon-light-red'),
            yellow: document.getElementById('simon-light-yellow'),
            blue: document.getElementById('simon-light-blue'),
        }
    },
    colors: ['green', 'red', 'yellow', 'blue'],

    init() {
        document.getElementById('start-simon-btn').addEventListener('click', () => this.start());
        for (const color in this.dom.lights) {
            this.dom.lights[color].addEventListener('click', () => this.playerTurn(color));
        }
    },

    showStartScreen() {
        this.dom.startScreen.style.display = 'flex';
        this.dom.status.textContent = '';
        this.dom.score.textContent = '0';
    },

    start() {
        this.gameOn = true;
        this.score = 0;
        this.sequence = [];
        this.dom.score.textContent = this.score;
        this.dom.startScreen.style.display = 'none';
        this.newRound();
    },

    newRound() {
        this.playerSequence = [];
        this.sequence.push(this.colors[Math.floor(Math.random() * 4)]);
        this.playSequence();
    },

    playSequence() {
        this.turn = 'computer';
        this.dom.status.textContent = (translations.simon?.watch || "Watch the sequence...");
        let i = 0;
        const interval = setInterval(() => {
            this.lightUp(this.sequence[i]);
            i++;
            if (i >= this.sequence.length) {
                clearInterval(interval);
                this.turn = 'player';
                this.dom.status.textContent = (translations.simon?.repeat || "Repeat the sequence!");
            }
        }, 800);
    },

    lightUp(color) {
        this.dom.lights[color].classList.add('active');
        setTimeout(() => {
            this.dom.lights[color].classList.remove('active');
        }, 400);
    },

    playerTurn(color) {
        if (!this.gameOn || this.turn !== 'player') return;
        this.lightUp(color);
        this.playerSequence.push(color);

        const index = this.playerSequence.length - 1;
        if (this.playerSequence[index] !== this.sequence[index]) {
            this.gameOver();
            return;
        }

        if (this.playerSequence.length === this.sequence.length) {
            this.score++;
            this.dom.score.textContent = this.score;
            setTimeout(() => this.newRound(), 1000);
        }
    },

    gameOver() {
        this.gameOn = false;
        this.dom.status.textContent = (translations.gameOver || "Game Over!");
        setTimeout(() => this.showStartScreen(), 2000);
    }
};
function initSimonGame() { simonGame.init(); }

// --- Sorter Game ---
const sorterGame = {
    isRunning: false, score: 0, timeLeft: 60,
    dom: {
        score: document.getElementById('sorter-score'),
        time: document.getElementById('sorter-time'),
        source: document.getElementById('sorter-source'),
        targets: document.querySelectorAll('.sorter-box'),
        startScreen: document.getElementById('sorter-start-screen'),
    },
    ornaments: { '🔴': 'red', '🔵': 'blue', '🟢': 'green' },

    init() {
        document.getElementById('start-sorter-btn').addEventListener('click', () => this.start());
        this.dom.targets.forEach(box => {
            box.addEventListener('dragover', e => e.preventDefault());
            box.addEventListener('dragenter', () => box.classList.add('drag-over'));
            box.addEventListener('dragleave', () => box.classList.remove('drag-over'));
            box.addEventListener('drop', e => this.handleDrop(e));
        });
    },

    showStartScreen() {
        this.dom.startScreen.style.display = 'flex';
        this.dom.score.textContent = '0';
        this.dom.time.textContent = '60';
    },

    start() {
        this.isRunning = true;
        this.score = 0;
        this.timeLeft = 60;
        this.dom.score.textContent = this.score;
        this.dom.time.textContent = this.timeLeft;
        this.dom.startScreen.style.display = 'none';
        this.populateSource();
        sorterGameTimerId = setInterval(() => this.countdown(), 1000);
    },

    stop() {
        this.isRunning = false;
        clearInterval(sorterGameTimerId);
    },

    countdown() {
        this.timeLeft--;
        this.dom.time.textContent = this.timeLeft;
        if (this.timeLeft <= 0) {
            this.stop();
            showCustomAlert('sorterTimeUp', 'info', { score: this.score });
            this.showStartScreen();
        }
    },

    populateSource() {
        this.dom.source.innerHTML = '';
        for (let i = 0; i < 15; i++) {
            const ornamentKeys = Object.keys(this.ornaments);
            const randomOrnament = ornamentKeys[Math.floor(Math.random() * ornamentKeys.length)];
            const el = document.createElement('div');
            el.classList.add('sorter-ornament');
            el.textContent = randomOrnament;
            el.draggable = true;
            el.dataset.color = this.ornaments[randomOrnament];
            el.addEventListener('dragstart', e => this.handleDragStart(e));
            this.dom.source.appendChild(el);
        }
    },

    handleDragStart(e) {
        e.dataTransfer.setData('text/plain', e.target.dataset.color);
        e.dataTransfer.setData('text/html', e.target.outerHTML);
        setTimeout(() => e.target.style.display = 'none', 0);
    },

    handleDrop(e) {
        e.preventDefault();
        const droppedColor = e.dataTransfer.getData('text/plain');
        const targetBox = e.currentTarget;
        targetBox.classList.remove('drag-over');

        if (droppedColor === targetBox.dataset.color) {
            this.score++;
            this.dom.score.textContent = this.score;
            const elHTML = e.dataTransfer.getData('text/html');
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = elHTML;
            const droppedEl = tempDiv.firstChild;
            droppedEl.style.display = 'inline';
            droppedEl.style.cursor = 'default';
            // Do not append to box, just give point
        }

        if (this.dom.source.querySelectorAll('.sorter-ornament[style*="display: none"]').length >= 15) {
            this.populateSource();
        }
    }
};
function initSorterGame() { sorterGame.init(); }

// --- Quiz Game ---
const quizGame = {
    isRunning: false, score: 0, currentQuestionIndex: 0, questions: [],
    dom: {
        startScreen: document.getElementById('quiz-start-screen'),
        mainScreen: document.getElementById('quiz-main-screen'),
        overScreen: document.getElementById('quiz-over-screen'),
        question: document.getElementById('quiz-question'),
        answers: document.getElementById('quiz-answers'),
        feedback: document.getElementById('quiz-feedback'),
        score: document.getElementById('quiz-score'),
        finalScore: document.getElementById('quiz-final-score'),
        questionCounter: document.getElementById('quiz-question-counter'),
    },

    init() {
        document.getElementById('start-quiz-btn').addEventListener('click', () => this.start());
        document.getElementById('restart-quiz-btn').addEventListener('click', () => this.start());
    },

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    },

    showStartScreen() {
        this.dom.startScreen.classList.remove('hidden');
        this.dom.mainScreen.classList.add('hidden');
        this.dom.overScreen.classList.add('hidden');
    },

    start() {
        this.isRunning = true;
        this.score = 0;
        this.currentQuestionIndex = 0;
        this.questions = [...(translations.quiz?.questions || [])];
        this.shuffle(this.questions);

        this.dom.startScreen.classList.add('hidden');
        this.dom.overScreen.classList.add('hidden');
        this.dom.mainScreen.classList.remove('hidden');

        this.dom.score.textContent = this.score;
        this.showQuestion();
    },

    showQuestion() {
        this.dom.feedback.textContent = '';
        this.dom.feedback.className = 'min-h-[30px] font-size: 1.25rem; font-weight: bold; text-align: center; margin-top: 1rem;';

        const questionData = this.questions[this.currentQuestionIndex];
        this.dom.question.textContent = questionData.question;
        this.dom.answers.innerHTML = '';
        this.dom.questionCounter.textContent = `${this.currentQuestionIndex + 1} / ${this.questions.length}`;

        questionData.answers.forEach((answer, index) => {
            const button = document.createElement('button');
            button.textContent = answer;
            button.classList.add('skeu-button', 'btn-blue', 'quiz-answer-btn');
            button.onclick = () => this.selectAnswer(index, button);
            this.dom.answers.appendChild(button);
        });
    },

    selectAnswer(selectedIndex, button) {
        const correctAnswerIndex = this.questions[this.currentQuestionIndex].correctAnswer;
        const answerButtons = this.dom.answers.querySelectorAll('button');

        answerButtons.forEach(btn => btn.disabled = true);

        if (selectedIndex === correctAnswerIndex) {
            this.score++;
            this.dom.score.textContent = this.score;
            button.classList.add('correct');
            this.dom.feedback.textContent = (translations.quiz?.correct || "Correct!");
            this.dom.feedback.classList.add('correct');
        } else {
            button.classList.add('wrong');
            answerButtons[correctAnswerIndex].classList.add('correct');
            this.dom.feedback.textContent = (translations.quiz?.wrong || "Wrong!");
            this.dom.feedback.classList.add('wrong');
        }

        setTimeout(() => {
            this.currentQuestionIndex++;
            if (this.currentQuestionIndex < this.questions.length) {
                this.showQuestion();
            } else {
                this.endGame();
            }
        }, 2000);
    },

    endGame() {
        this.isRunning = false;
        this.dom.mainScreen.classList.add('hidden');
        this.dom.overScreen.classList.remove('hidden');
                this.dom.finalScore.textContent = (translations.finalScore || "Final Score: ") + this.score + " / " + this.questions.length;
    }
};
function initQuizGame() { quizGame.init(); }

// --- 2048 Game ---
const g2048Game = {
    board: [], size: 4, score: 0, gameStarted: false,
    dom: {
        board: document.getElementById('g2048-board'),
        score: document.getElementById('g2048-score'),
        overScreen: document.getElementById('g2048-over-screen'),
    },
    emojis: { 2: '🍬', 4: '🧦', 8: '🔔', 16: '🕯️', 32: '🦌', 64: '🌟', 128: '🎄', 256: '🎁', 512: '🛷', 1024: '🎅', 2048: '❄️' },
    touchStartX: 0, touchStartY: 0,

    init() {
        document.getElementById('restart-g2048-btn').addEventListener('click', () => this.start());
        document.addEventListener('keydown', e => this.handleKeyPress(e));
        this.dom.board.addEventListener('touchstart', e => this.handleTouchStart(e), { passive: false });
        this.dom.board.addEventListener('touchend', e => this.handleTouchEnd(e), { passive: false });
    },

    start() {
        this.gameStarted = true;
        this.board = Array.from({ length: this.size }, () => Array(this.size).fill(0));
        this.score = 0;
        this.dom.overScreen.classList.add('hidden');
        this.addRandomTile();
        this.addRandomTile();
        this.drawBoard();
    },

    drawBoard() {
        this.dom.board.innerHTML = '';
        this.dom.score.textContent = this.score;
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                const tile = document.createElement('div');
                tile.classList.add('g2048-tile');
                const value = this.board[r][c];
                if (value > 0) {
                    tile.textContent = this.emojis[value] || value;
                    tile.dataset.value = value;
                }
                this.dom.board.appendChild(tile);
            }
        }
    },

    addRandomTile() {
        let emptyTiles = [];
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] === 0) emptyTiles.push({ r, c });
            }
        }
        if (emptyTiles.length > 0) {
            const { r, c } = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
            this.board[r][c] = Math.random() < 0.9 ? 2 : 4;
        }
    },

    handleKeyPress(e) {
        if (document.getElementById('g2048GameModal').classList.contains('hidden')) return;
        let moved = false;
        switch (e.key) {
            case 'ArrowUp': moved = this.moveUp(); break;
            case 'ArrowDown': moved = this.moveDown(); break;
            case 'ArrowLeft': moved = this.moveLeft(); break;
            case 'ArrowRight': moved = this.moveRight(); break;
            default: return;
        }
        if (moved) {
            this.addRandomTile();
            this.drawBoard();
            if (this.isGameOver()) {
                this.dom.overScreen.classList.remove('hidden');
            }
        }
    },

    handleTouchStart(e) { e.preventDefault(); this.touchStartX = e.touches[0].clientX; this.touchStartY = e.touches[0].clientY; },
    handleTouchEnd(e) {
        e.preventDefault();
        const dx = e.changedTouches[0].clientX - this.touchStartX;
        const dy = e.changedTouches[0].clientY - this.touchStartY;
        let moved = false;
        if (Math.abs(dx) > Math.abs(dy)) {
            if (dx > 30) moved = this.moveRight();
            else if (dx < -30) moved = this.moveLeft();
        } else {
            if (dy > 30) moved = this.moveDown();
            else if (dy < -30) moved = this.moveUp();
        }
         if (moved) {
            this.addRandomTile();
            this.drawBoard();
            if (this.isGameOver()) {
                this.dom.overScreen.classList.remove('hidden');
            }
        }
    },

    slide(row) {
        let arr = row.filter(val => val);
        let missing = this.size - arr.length;
        let zeros = Array(missing).fill(0);
        return arr.concat(zeros);
    },
    combine(row) {
        for (let i = 0; i < this.size - 1; i++) {
            if (row[i] !== 0 && row[i] === row[i + 1]) {
                row[i] *= 2;
                this.score += row[i];
                row[i + 1] = 0;
            }
        }
        return row;
    },
    operate(row) {
        row = this.slide(row);
        row = this.combine(row);
        row = this.slide(row);
        return row;
    },

    rotateBoard(board) {
        let newBoard = Array.from({ length: this.size }, () => Array(this.size).fill(0));
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                newBoard[c][this.size - 1 - r] = board[r][c];
            }
        }
        return newBoard;
    },

    moveLeft() {
        let moved = false;
        for (let r = 0; r < this.size; r++) {
            let row = this.board[r];
            let newRow = this.operate(row);
            if (JSON.stringify(row) !== JSON.stringify(newRow)) moved = true;
            this.board[r] = newRow;
        }
        return moved;
    },
    moveRight() {
        let moved = false;
        for (let r = 0; r < this.size; r++) {
            let row = this.board[r].reverse();
            let newRow = this.operate(row).reverse();
            if (JSON.stringify(this.board[r]) !== JSON.stringify(newRow)) moved = true;
            this.board[r] = newRow;
        }
        return moved;
    },
    moveUp() {
        this.board = this.rotateBoard(this.board);
        this.board = this.rotateBoard(this.board);
        this.board = this.rotateBoard(this.board);
        let moved = this.moveLeft();
        this.board = this.rotateBoard(this.board);
        return moved;
    },
    moveDown() {
        this.board = this.rotateBoard(this.board);
        let moved = this.moveLeft();
        this.board = this.rotateBoard(this.board);
        this.board = this.rotateBoard(this.board);
        this.board = this.rotateBoard(this.board);
        return moved;
    },

    isGameOver() {
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] === 0) return false;
                if (r < this.size - 1 && this.board[r][c] === this.board[r + 1][c]) return false;
                if (c < this.size - 1 && this.board[r][c] === this.board[r][c + 1]) return false;
            }
        }
        return true;
    }
};
function initG2048Game() { g2048Game.init(); }

// --- Stacker Game ---
const stackerGame = {
    isRunning: false, score: 0,
    dom: {
        canvas: document.getElementById('stacker-canvas'),
        score: document.getElementById('stacker-score'),
        startScreen: document.getElementById('stacker-start-screen'),
        overScreen: document.getElementById('stacker-over-screen'),
        finalScore: document.getElementById('stacker-final-score'),
    },
    ctx: null,
    stack: [],
    boxHeight: 20,
    currentBox: { x: 0, y: 0, width: 100, speed: 2, direction: 1 },
    animationFrameId: null,

    init() {
        if (!this.dom.canvas) return;
        this.ctx = this.dom.canvas.getContext('2d');
        this.dom.canvas.width = 300;
        this.dom.canvas.height = 300;
        document.getElementById('start-stacker-btn').addEventListener('click', () => this.start());
        document.getElementById('restart-stacker-btn').addEventListener('click', () => this.start());
        this.dom.canvas.addEventListener('click', () => this.placeBox());
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.isRunning) this.placeBox();
        });
    },

    showStartScreen() {
        this.isRunning = false;
        this.dom.startScreen.classList.remove('hidden');
        this.dom.overScreen.classList.add('hidden');
        this.ctx.clearRect(0, 0, this.dom.canvas.width, this.dom.canvas.height);
        this.dom.score.textContent = '0';
    },

    start() {
        this.isRunning = true;
        this.score = 0;
        this.stack = [{ x: 0, y: this.dom.canvas.height - this.boxHeight, width: this.dom.canvas.width }]; // Base
        this.currentBox.width = 120;
        this.currentBox.speed = 2;
        this.dom.score.textContent = this.score;
        this.dom.startScreen.classList.add('hidden');
        this.dom.overScreen.classList.add('hidden');
        this.newBox();
        this.gameLoop();
    },

    newBox() {
        this.currentBox.y = this.dom.canvas.height - (this.stack.length + 1) * this.boxHeight;
        this.currentBox.x = 0;
        this.currentBox.direction = 1;
        if (this.stack.length > 5) this.currentBox.speed = 3;
        if (this.stack.length > 10) this.currentBox.speed = 4;
    },

    placeBox() {
        if (!this.isRunning) return;
        const prevBox = this.stack[this.stack.length - 1];
        const overlapStart = Math.max(this.currentBox.x, prevBox.x);
        const overlapEnd = Math.min(this.currentBox.x + this.currentBox.width, prevBox.x + prevBox.width);
        const overlapWidth = overlapEnd - overlapStart;

        if (overlapWidth > 0) {
            this.score++;
            this.dom.score.textContent = this.score;
            this.currentBox.x = overlapStart;
            this.currentBox.width = overlapWidth;
            this.stack.push({ ...this.currentBox });

            if (this.currentBox.y > this.boxHeight) {
                this.newBox();
            } else {
                this.gameOver();
            }
        } else {
            this.gameOver();
        }
    },

    gameOver() {
        this.isRunning = false;
        cancelAnimationFrame(this.animationFrameId);
        this.dom.finalScore.textContent = this.score;
        this.dom.overScreen.classList.remove('hidden');
    },

    gameLoop() {
        if (!this.isRunning) return;
        this.currentBox.x += this.currentBox.speed * this.currentBox.direction;
        if (this.currentBox.x + this.currentBox.width > this.dom.canvas.width || this.currentBox.x < 0) {
            this.currentBox.direction *= -1;
        }

        this.draw();
        this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
    },

    draw() {
        this.ctx.clearRect(0, 0, this.dom.canvas.width, this.dom.canvas.height);

        // Draw stack
        this.stack.forEach((box, index) => {
            this.ctx.fillStyle = `hsl(${200 + index * 10}, 70%, 50%)`;
            this.ctx.fillRect(box.x, box.y, box.width, this.boxHeight);
        });

        // Draw current box
        this.ctx.fillStyle = `hsl(${200 + this.stack.length * 10}, 90%, 60%)`;
        this.ctx.fillRect(this.currentBox.x, this.currentBox.y, this.currentBox.width, this.boxHeight);
    }
};
function initStackerGame() { stackerGame.init(); }

// --- Snowball Fight Game ---
const snowballGame = {
    isRunning: false, score: 0, timeLeft: 45,
    dom: {
        container: document.getElementById('snowball-game-container'),
        score: document.getElementById('snowball-score'),
        time: document.getElementById('snowball-time'),
        startScreen: document.getElementById('snowball-start-screen'),
    },
    timerId: null, elfIntervalId: null,

    init() {
        document.getElementById('start-snowball-btn').addEventListener('click', () => this.start());
        this.dom.container.addEventListener('click', e => this.throwSnowball(e));
    },

    showStartScreen() {
        this.isRunning = false;
        this.dom.startScreen.classList.remove('hidden');
        this.dom.container.innerHTML = ''; // Clear elves
        this.dom.container.appendChild(this.dom.startScreen);
        this.dom.score.textContent = '0';
        this.dom.time.textContent = '45';
    },

    start() {
        this.isRunning = true;
        this.score = 0;
        this.timeLeft = 45;
        this.dom.score.textContent = this.score;
        this.dom.time.textContent = this.timeLeft;
        this.dom.startScreen.classList.add('hidden');

        this.timerId = setInterval(() => this.countdown(), 1000);
        this.elfIntervalId = setInterval(() => this.spawnElf(), 1200);
    },

    stop() {
        this.isRunning = false;
        clearInterval(this.timerId);
        clearInterval(this.elfIntervalId);
        showCustomAlert('snowballTimeUp', 'info', { score: this.score });
        setTimeout(() => this.showStartScreen(), 1500);
    },

    countdown() {
        this.timeLeft--;
        this.dom.time.textContent = this.timeLeft;
        if (this.timeLeft <= 0) {
            this.stop();
        }
    },

    spawnElf() {
        if (!this.isRunning) return;
        const elf = document.createElement('div');
        elf.style.position = 'absolute';
        elf.style.fontSize = '3rem';
        elf.textContent = '🧝';
        elf.style.transition = 'transform 0.2s';

        const positions = [
            { bottom: '5%', left: '10%' }, { bottom: '30%', left: '80%' },
            { bottom: '10%', left: '50%' }, { bottom: '40%', left: '20%' },
            { bottom: '20%', left: '90%' }, { bottom: '50%', left: '60%' }
        ];
        const pos = positions[Math.floor(Math.random() * positions.length)];
        elf.style.left = pos.left;
        elf.style.bottom = pos.bottom;

        elf.onclick = (e) => {
            e.stopPropagation();
            this.score++;
            this.dom.score.textContent = this.score;
            elf.textContent = '💥';
            setTimeout(() => elf.remove(), 200);
        };

        this.dom.container.appendChild(elf);
        setTimeout(() => {
            if (elf.parentElement) elf.remove();
        }, 2000 + Math.random() * 1000);
    },

    throwSnowball(e) {
        if (!this.isRunning || e.target !== this.dom.container) return;
        const snowball = document.createElement('div');
        snowball.style.position = 'absolute';
        snowball.textContent = '🥎';
        snowball.style.fontSize = '2rem';
        snowball.style.pointerEvents = 'none';

        const rect = this.dom.container.getBoundingClientRect();
        snowball.style.left = `${e.clientX - rect.left - 16}px`;
        snowball.style.top = `${e.clientY - rect.top - 16}px`;

        this.dom.container.appendChild(snowball);
        setTimeout(() => snowball.remove(), 200);
    }
};
function initSnowballGame() { snowballGame.init(); }
