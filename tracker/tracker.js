import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- Language & Translation Setup ---
const userLang = navigator.language || navigator.userLanguage;
const lang = userLang.startsWith('it') ? 'it' : 'en';

const translations = {
    en: {
        title: "Santa Tracker",
        syncing: "Synchronizing with North Pole...",
        trackingBegins: "Santa Tracking Begins In:",
        days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds",
        presentsDelivered: "Presents Delivered",
        currentStatus: "Current Status",
        loading: "Loading...",
        travelingTo: "Traveling To",
        currentStop: "Current Stop",
        departsIn: "Departs in {time}",
        arrivesIn: "Arrives in {time}",
        missionAccomplished: "Mission Accomplished!",
        lastStop: "Last Stop",
        offline: "Offline",
        connectionError: "Connection Error",
        toggleFollowOn: "Disable Santa Follow",
        toggleFollowOff: "Enable Santa Follow",
        backToVillage: "Back to Village",
        zoomIn: "Zoom In",
        zoomOut: "Zoom Out",
        toggle3D: "3D View",
        toggle2D: "2D View",
        now: "Now!"
    },
    it: {
        title: "Centro di Monitoraggio di Babbo Natale",
        syncing: "Sincronizzazione con il Polo Nord...",
        trackingBegins: "Il monitoraggio di Babbo Natale inizia tra:",
        days: "Giorni", hours: "Ore", minutes: "Minuti", seconds: "Secondi",
        presentsDelivered: "Regali Consegnati",
        currentStatus: "Stato Attuale",
        loading: "Caricamento...",
        travelingTo: "In Viaggio Verso",
        currentStop: "Fermata Attuale",
        departsIn: "Partenza tra {time}",
        arrivesIn: "Arrivo tra {time}",
        missionAccomplished: "Missione Compiuta!",
        lastStop: "Ultima Fermata",
        offline: "Offline",
        connectionError: "Errore di connessione",
        toggleFollowOn: "Disattiva Segui Babbo Natale",
        toggleFollowOff: "Attiva Segui Babbo Natale",
        backToVillage: "Torna al Villaggio",
        zoomIn: "Ingrandisci",
        zoomOut: "Rimpicciolisci",
        toggle3D: "Vista 3D",
        toggle2D: "Vista 2D",
        now: "Ora!"
    }
};

function t(key) {
    return translations[lang][key] || translations['en'][key];
}

const santaStatusData_en = {"states":[{"status":"Offline","timestamp":1735689600000},{"status":"Checking toys","timestamp":1766217600000},{"status":"Checking list","timestamp":1766242800000},{"status":"Sleeping","timestamp":1766268000000},{"status":"Preparing gifts","timestamp":1766304000000},{"status":"Updating log","timestamp":1766329200000},{"status":"Sleeping","timestamp":1766354400000},{"status":"Inspecting sleigh","timestamp":1766390400000},{"status":"Organizing reindeer","timestamp":1766415600000},{"status":"Sleeping","timestamp":1766440800000},{"status":"Final preparations","timestamp":1766476800000},{"status":"Verifying routes","timestamp":1766502000000},{"status":"Sleeping","timestamp":1766523600000},{"status":"Waking up","timestamp":1766559600000},{"status":"Hot chocolate","timestamp":1766559900000},{"status":"Final list check","timestamp":1766560080000},{"status":"Flight plan","timestamp":1766560260000},{"status":"Supervising packages","timestamp":1766560560000},{"status":"Reindeer inspection","timestamp":1766560860000},{"status":"Visiting stables","timestamp":1766561160000},{"status":"Weather check","timestamp":1766561460000},{"status":"Safety briefing","timestamp":1766561760000},{"status":"Test run","timestamp":1766562060000},{"status":"Cargo check","timestamp":1766562360000},{"status":"Encouraging reindeer","timestamp":1766562660000},{"status":"Delivery schedule","timestamp":1766562960000},{"status":"Polishing sleigh","timestamp":1766563260000},{"status":"Brief rest","timestamp":1766563560000},{"status":"Festive meal","timestamp":1766563860000},{"status":"Reading letters","timestamp":1766564160000},{"status":"Preparing suit","timestamp":1766564460000},{"status":"Checking sack","timestamp":1766564760000},{"status":"Delivery strategies","timestamp":1766565060000},{"status":"Adjusting harnesses","timestamp":1766565360000},{"status":"Listening to carols","timestamp":1766565660000},{"status":"Planning alt. routes","timestamp":1766565960000},{"status":"GPS check","timestamp":1766566260000},{"status":"Final check","timestamp":1766566560000},{"status":"Triple checking list","timestamp":1766566860000},{"status":"Magic dust inspection","timestamp":1766567160000},{"status":"Status updates","timestamp":1766567460000},{"status":"Traffic update","timestamp":1766567760000},{"status":"Magic watch test","timestamp":1766568060000},{"status":"Practicing 'Ho Ho Ho!'","timestamp":1766568360000},{"status":"Letter from Mrs. Claus","timestamp":1766568960000},{"status":"Positioning sleigh","timestamp":1766571360000},{"status":"Boarding sleigh","timestamp":1766573400000},{"status":"On The Move","timestamp":1766574000000},{"status":"Offline","timestamp":1766658060000}]};
const santaStatusData_it = {"states":[{"status":"Offline","timestamp":1735689600000},{"status":"Controllo giocattoli","timestamp":1766217600000},{"status":"Controllo lista","timestamp":1766242800000},{"status":"Dormendo","timestamp":1766268000000},{"status":"Prepara i regali","timestamp":1766304000000},{"status":"Aggiorna registro","timestamp":1766329200000},{"status":"Dormendo","timestamp":1766354400000},{"status":"Ispeziona la slitta","timestamp":1766390400000},{"status":"Organizza le renne","timestamp":1766415600000},{"status":"Dormendo","timestamp":1766440800000},{"status":"Ultimi preparativi","timestamp":1766476800000},{"status":"Verifica percorsi","timestamp":1766502000000},{"status":"Dormendo","timestamp":1766523600000},{"status":"Sveglia","timestamp":1766559600000},{"status":"Cioccolata calda","timestamp":1766559900000},{"status":"Ultimo controllo lista","timestamp":1766560080000},{"status":"Piano di volo","timestamp":1766560260000},{"status":"Supervisione pacchi","timestamp":1766560560000},{"status":"Ispezione renne","timestamp":1766560860000},{"status":"Visita alle stalle","timestamp":1766561160000},{"status":"Controllo meteo","timestamp":1766561460000},{"status":"Briefing sicurezza","timestamp":1766561760000},{"status":"Corsa di prova","timestamp":1766562060000},{"status":"Controllo carico","timestamp":1766562360000},{"status":"Incoraggiamento renne","timestamp":1766562660000},{"status":"Programma consegna","timestamp":1766562960000},{"status":"Lucida la slitta","timestamp":1766563260000},{"status":"Breve riposo","timestamp":1766563560000},{"status":"Pasto festivo","timestamp":1766563860000},{"status":"Legge le lettere","timestamp":1766564160000},{"status":"Prepara l'abito","timestamp":1766564460000},{"status":"Controllo sacco","timestamp":1766564760000},{"status":"Strategie consegna","timestamp":1766565060000},{"status":"Regolazione imbracature","timestamp":1766565360000},{"status":"Ascolta canti","timestamp":1766565660000},{"status":"Pianifica rotte alt.","timestamp":1766565960000},{"status":"Controllo GPS","timestamp":1766566260000},{"status":"Controllo finale","timestamp":1766566560000},{"status":"Controllo triplo lista","timestamp":1766566860000},{"status":"Ispezione polvere magica","timestamp":1766567160000},{"status":"Aggiornamenti stato","timestamp":1766567460000},{"status":"Aggiornamento traffico","timestamp":1766567760000},{"status":"Test orologio magico","timestamp":1766568060000},{"status":"Pratica 'Oh Oh Oh!'","timestamp":1766568360000},{"status":"Lettera di Mamma Natale","timestamp":1766568960000},{"status":"Posiziona la slitta","timestamp":1766571360000},{"status":"Sale sulla slitta","timestamp":1766573400000},{"status":"In Viaggio","timestamp":1766574000000},{"status":"Offline","timestamp":1766658060000}]};
const santaStatusData = lang === 'it' ? santaStatusData_it : santaStatusData_en;

// --- Global State ---
let followSanta = true;
let isMoving = false;
let currentIndex = 0;
let loadingScreenHidden = false;
let lastStopName = '', lastStopChangeTime = 0;
let santaData = null;
let viewMode = '2D'; // '2D' or '3D'

// --- Constants ---
const cetDeadline = new Date('2025-12-24T08:00:00+01:00').getTime();
const EARTH_RADIUS = 100;

// --- DOM Elements ---
const DOMElements = {
    loadingScreen: document.getElementById('loading-screen'),
    preflightCountdownScreen: document.getElementById('preflight-countdown-screen'),
    globeContainer: document.getElementById('globe-container'),
    map2DContainer: document.getElementById('map-2d-container'),
    soundToggle: document.getElementById('sound-toggle'),
    backgroundMusic: document.getElementById('background-music'),
    presentsDelivered: document.getElementById('presents-delivered'),
    currentDestination: document.getElementById('current-destination'),
    countdown: document.getElementById('countdown'),
    destinationTitle: document.getElementById('destination-title'),
    santaStatusDisplay: document.getElementById('santa-status-display'),
    toggleFollowButton: document.getElementById('toggle-follow-button'),
    toggleViewButton: document.getElementById('toggle-view-button'),
    zoomInButton: document.getElementById('zoom-in-button'),
    zoomOutButton: document.getElementById('zoom-out-button'),
};

// --- 3D Scene Variables ---
let scene, camera, renderer, controls, earth, clouds, sleigh;

// --- 2D Map Variables ---
let map, santaMarker, visitedPolyline;

function init() {
    createSnowflakes();
    initUI();
    init3D();
    init2D();

    updateUIText();
    fetchSantaData();

    // Start in 2D mode by default
    toggleView(true);
}

function initUI() {
    DOMElements.soundToggle.addEventListener('click', () => {
        if (DOMElements.backgroundMusic.paused) {
            DOMElements.backgroundMusic.play();
            DOMElements.soundToggle.textContent = '🔊';
        } else {
            DOMElements.backgroundMusic.pause();
            DOMElements.soundToggle.textContent = '🔇';
        }
    });

    DOMElements.toggleFollowButton.addEventListener('click', () => toggleFollow(false));
    DOMElements.toggleViewButton.addEventListener('click', () => toggleView(false));
    DOMElements.zoomInButton.addEventListener('click', zoomIn);
    DOMElements.zoomOutButton.addEventListener('click', zoomOut);

    // Auto-play music
    const playPromise = DOMElements.backgroundMusic.play();
    if (playPromise !== undefined) {
        playPromise.catch(() => DOMElements.soundToggle.textContent = '🔇');
    }

    // Set initial active state for follow button
    if (followSanta) {
        DOMElements.toggleFollowButton.classList.add('active');
    }
}

function init3D() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 3000);
    camera.position.z = 240;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    DOMElements.globeContainer.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xcccccc, 0.8));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(5, 3, 5);
    scene.add(dirLight);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 120;
    controls.maxDistance = 600;
    controls.addEventListener('start', () => { if (followSanta) toggleFollow(true); });

    const textureLoader = new THREE.TextureLoader();
    earth = new THREE.Mesh(new THREE.SphereGeometry(EARTH_RADIUS, 64, 64), new THREE.MeshPhongMaterial({
        map: textureLoader.load('https://raw.githubusercontent.com/turban/webgl-earth/master/images/2_no_clouds_4k.jpg'),
        bumpMap: textureLoader.load('https://raw.githubusercontent.com/turban/webgl-earth/master/images/elev_bump_4k.jpg'),
        bumpScale: 0.5,
        specularMap: textureLoader.load('https://raw.githubusercontent.com/turban/webgl-earth/master/images/water_4k.png'),
        specular: new THREE.Color('grey')
    }));
    scene.add(earth);

    clouds = new THREE.Mesh(
        new THREE.SphereGeometry(EARTH_RADIUS + 1.5, 64, 64),
        new THREE.MeshPhongMaterial({
            map: textureLoader.load('https://raw.githubusercontent.com/turban/webgl-earth/master/images/fair_clouds_4k.png'),
            transparent: true, opacity: 0.6
        })
    );
    scene.add(clouds);

    createSleigh();
    window.addEventListener('resize', onWindowResize, false);
    animate();
}

function init2D() {
    map = L.map(DOMElements.map2DContainer, {
        center: [20, 0],
        zoom: 2,
        zoomControl: false,
        attributionControl: false
    });

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
    }).addTo(map);

    const sleighIcon = L.divIcon({
        html: '🛷',
        className: 'leaflet-sleigh-icon',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });
    santaMarker = L.marker([0, 0], { icon: sleighIcon }).addTo(map);

    visitedPolyline = L.antimeridian.polyline([], { color: '#ffeb3b', weight: 3, opacity: 0.8 }).addTo(map);

    map.on('dragstart', () => { if (followSanta) toggleFollow(true); });
}


function createSnowflakes() {
    const container = document.getElementById('snow-container');
    if (!container) return;
    for (let i = 0; i < 50; i++) {
        const flake = document.createElement('div');
        flake.className = 'snowflake';
        flake.textContent = '❄️';
        flake.style.left = `${Math.random()*100}vw`;
        flake.style.animationDuration = `${5+Math.random()*10}s`;
        flake.style.animationDelay = `${Math.random()*10}s`;
        flake.style.fontSize = `${0.5+Math.random()}em`;
        container.appendChild(flake);
    }
}

function createSleigh() {
    sleigh = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(4, 2, 8), new THREE.MeshStandardMaterial({ color: 0x981b1b, roughness: 0.5, metalness: 0.3 }));
    sleigh.add(body);
    const runnerGeo = new THREE.BoxGeometry(0.5, 0.5, 12);
    const runnerMat = new THREE.MeshStandardMaterial({ color: 0xb8860b, roughness: 0.3, metalness: 0.9 });
    const r1 = new THREE.Mesh(runnerGeo, runnerMat); r1.position.set(-2.5, -1, 0); sleigh.add(r1);
    const r2 = new THREE.Mesh(runnerGeo, runnerMat); r2.position.set(2.5, -1, 0); sleigh.add(r2);
    const light = new THREE.PointLight(0xff0000, 1.0, 15); light.position.set(0, 0.5, 4.5); sleigh.add(light);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), new THREE.MeshBasicMaterial({ color: 0xff0000, toneMapped: false }));
    bulb.position.copy(light.position); sleigh.add(bulb);
    sleigh.scale.set(0.22, 0.22, 0.22);
    scene.add(sleigh);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if(map) map.invalidateSize();
}

function animate() {
    requestAnimationFrame(animate);
    if (viewMode === '3D') {
        clouds.rotation.y += 0.00015;
        controls.update();
        renderer.render(scene, camera);
    }
}

// --- UI & View Toggling ---

function toggleView(isInitial = false) {
    if (!isInitial) viewMode = viewMode === '2D' ? '3D' : '2D';

    if (viewMode === '2D') {
        DOMElements.globeContainer.classList.add('hidden');
        DOMElements.map2DContainer.classList.remove('hidden');
        DOMElements.toggleViewButton.textContent = '3D';
        DOMElements.toggleViewButton.title = t('toggle3D');
        if(map) map.invalidateSize();
    } else {
        DOMElements.globeContainer.classList.remove('hidden');
        DOMElements.map2DContainer.classList.add('hidden');
        DOMElements.toggleViewButton.textContent = '2D';
        DOMElements.toggleViewButton.title = t('toggle2D');
    }
}

function toggleFollow(manual = false) {
    if (manual) {
        if (!followSanta) return; // Already not following, do nothing
        followSanta = false;
    } else {
        followSanta = !followSanta;
    }

    if (followSanta) {
        DOMElements.toggleFollowButton.classList.add('active');
    } else {
        DOMElements.toggleFollowButton.classList.remove('active');
    }

    DOMElements.toggleFollowButton.textContent = followSanta ? '🛰️' : '🕹️';
    DOMElements.toggleFollowButton.title = followSanta ? t('toggleFollowOn') : t('toggleFollowOff');

    if (viewMode === '3D') {
        controls.enabled = !followSanta;
    }
}

function zoomIn() {
    if (viewMode === '2D') {
        map.zoomIn();
    } else {
        controls.dollyIn(1.2);
        controls.update();
    }
}

function zoomOut() {
    if (viewMode === '2D') {
        map.zoomOut();
    } else {
        controls.dollyOut(1.2);
        controls.update();
    }
}

// --- Utility Functions ---
function latLonToVector3(lat, lon, r) {
    const phi = (90 - lat) * (Math.PI / 180), theta = (lon + 180) * (Math.PI / 180);
    return new THREE.Vector3(-(r*Math.sin(phi)*Math.cos(theta)), (r*Math.cos(phi)), (r*Math.sin(phi)*Math.sin(theta)));
}
function getTimestamp(t) { return new Date(t).getTime(); }
function getTimeRemaining(t) {
    const d = t - Date.now(); if (d <= 0) return t('now');
    const s=Math.floor((d/1000)%60), m=Math.floor((d/1000/60)%60), h=Math.floor((d/(1000*60*60))%24);
    return `${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s`;
}
function updateCountdownDisplay(t) {
    const d = t - Date.now(); if (d <= 0) return;
    document.getElementById('countdown-days').textContent = Math.floor(d/(1000*60*60*24));
    document.getElementById('countdown-hours').textContent = String(Math.floor((d/(1000*60*60))%24)).padStart(2,'0');
    document.getElementById('countdown-minutes').textContent = String(Math.floor((d/1000/60)%60)).padStart(2,'0');
    document.getElementById('countdown-seconds').textContent = String(Math.floor((d/1000)%60)).padStart(2,'0');
}
function interpolateLongitude(l1, l2, p) {
    let d = l2 - l1;
    if (d > 180) d -= 360; else if (d < -180) d += 360;
    return l1 + d * p;
}

function addVisitedMarker(lat, lon) {
    // 3D Marker
    const markerGeo = new THREE.SphereGeometry(0.6, 16, 16);
    const markerMat = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffd700, emissiveIntensity: 0.5 });
    const marker3D = new THREE.Mesh(markerGeo, markerMat);
    marker3D.position.copy(latLonToVector3(lat, lon, EARTH_RADIUS + 0.2));
    earth.add(marker3D);

    // 2D Marker & Polyline
    visitedPolyline.addLatLng([lat, lon]);
    const city = santaData.destinations[currentIndex]?.city || '';
    L.circleMarker([lat, lon], { radius: 4, color: '#ffeb3b', fillColor: '#ffeb3b', fillOpacity: 1.0 }).addTo(map)
      .bindPopup(`<h4>${city}</h4>Visited!`);
}

function updateUIText() {
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.getAttribute('data-key');
        if (translations[lang][key]) {
            el.textContent = translations[lang][key];
        }
    });

    document.getElementById('back-button').title = t('backToVillage');
    DOMElements.toggleFollowButton.title = followSanta ? t('toggleFollowOn') : t('toggleFollowOff');
    DOMElements.toggleViewButton.title = viewMode === '2D' ? t('toggle3D') : t('toggle2D');
    DOMElements.zoomInButton.title = t('zoomIn');
    DOMElements.zoomOutButton.title = t('zoomOut');
}

// --- Main Logic ---
function updateSantaStatus(now) {
    if (!santaStatusData?.states) return t('offline');
    let currentStatus = t('offline');
    for (const state of santaStatusData.states) {
        if (state.timestamp <= now) { currentStatus = state.status; } else { break; }
    }
    return currentStatus;
}

function updateSantaPosition() {
    const now = Date.now();
    const currentStatus = updateSantaStatus(now);

    if (now < cetDeadline) {
        if (DOMElements.preflightCountdownScreen.classList.contains('hidden')) DOMElements.preflightCountdownScreen.classList.remove('hidden');
        updateCountdownDisplay(cetDeadline);
    } else {
        if (!DOMElements.preflightCountdownScreen.classList.contains('hidden')) {
            DOMElements.preflightCountdownScreen.classList.add('hidden');
        }
    }

    if (!santaData?.destinations) { requestAnimationFrame(updateSantaPosition); return; };

    const dest = santaData.destinations;
    let currentLat, currentLng, presentsToShow = 0, countdownText = '', destTitleText = '--', destNameText = t('loading');
    let localIsMoving = false;

    if (currentIndex >= dest.length) {
        destNameText = t('missionAccomplished');
        presentsToShow = dest.length > 0 ? dest[dest.length - 1].presentsDelivered || 0 : 0;
    } else {
        const current = dest[currentIndex];
        const next = dest[currentIndex + 1];
        const arrivalTimeCurrent = getTimestamp(current.arrival);

        if (now >= arrivalTimeCurrent && !current.visited) {
            addVisitedMarker(current.location.lat, current.location.lng);
            current.visited = true;
        }

        const departureTimeCurrent = getTimestamp(current.departure);
        const arrivalTimeNext = next ? getTimestamp(next.arrival) : null;
        const prevPresents = currentIndex > 0 ? (dest[currentIndex - 1].presentsDelivered || 0) : 0;
        presentsToShow = prevPresents;
        destNameText = `${current.city}, ${current.region}`;

        if (now < arrivalTimeCurrent) {
            destTitleText = t('travelingTo');
            currentLat = current.location.lat; currentLng = current.location.lng;
        }
        else if (now >= arrivalTimeCurrent && arrivalTimeNext && now < arrivalTimeNext) {
            const segDuration = arrivalTimeNext - arrivalTimeCurrent;
            const segProgress = Math.min((now - arrivalTimeCurrent) / segDuration, 1);
            presentsToShow = prevPresents + ((current.presentsDelivered || 0) - prevPresents) * segProgress;

            if (now < departureTimeCurrent) {
                destTitleText = t('currentStop');
                currentLat = current.location.lat; currentLng = current.location.lng;
                if (now >= cetDeadline) countdownText = t('departsIn').replace('{time}', getTimeRemaining(departureTimeCurrent));
            } else {
                localIsMoving = true;
                destTitleText = t('travelingTo');
                destNameText = `${next.city}, ${next.region}`;
                const flightProgress = (now - departureTimeCurrent) / (arrivalTimeNext - departureTimeCurrent);
                currentLat = current.location.lat + flightProgress * (next.location.lat - current.location.lat);
                currentLng = interpolateLongitude(current.location.lng, next.location.lng, flightProgress);
                countdownText = t('arrivesIn').replace('{time}', getTimeRemaining(arrivalTimeNext));
            }
        }
        else if (arrivalTimeNext && now >= arrivalTimeNext) {
            presentsToShow = current.presentsDelivered || 0;
            currentIndex++;
            requestAnimationFrame(updateSantaPosition); return;
        }
        else if (!arrivalTimeNext && now >= arrivalTimeCurrent) {
            destTitleText = t('lastStop');
            currentLat = current.location.lat; currentLng = current.location.lng;
            countdownText = t('missionAccomplished');
            presentsToShow = current.presentsDelivered || 0;
        }
    }

    isMoving = localIsMoving;

    if (!loadingScreenHidden && destNameText !== t('loading')) {
        if (destNameText !== lastStopName) {
            lastStopName = destNameText;
            lastStopChangeTime = Date.now();
        } else if (lastStopName !== '' && Date.now() - lastStopChangeTime > 1000) {
            DOMElements.loadingScreen.classList.add('hidden');
            loadingScreenHidden = true;
        }
    }

    if (loadingScreenHidden) {
        DOMElements.destinationTitle.textContent = destTitleText;
        DOMElements.currentDestination.textContent = destNameText;
        DOMElements.countdown.textContent = countdownText;
        DOMElements.presentsDelivered.textContent = Math.floor(presentsToShow).toLocaleString(lang);
        DOMElements.santaStatusDisplay.textContent = currentStatus;
    }

    if (currentLat !== undefined && currentLng !== undefined) {
        // 3D
        const altitude = isMoving ? EARTH_RADIUS + 4 : EARTH_RADIUS + 0.8;
        const santaPosition = latLonToVector3(currentLat, currentLng, altitude);
        sleigh.position.copy(santaPosition);
        const nextDest = dest[isMoving ? currentIndex + 1 : currentIndex];
        if (nextDest) {
            const lookAtPos = latLonToVector3(nextDest.location.lat, nextDest.location.lng, altitude);
            sleigh.lookAt(lookAtPos);
        }
        sleigh.up = santaPosition.clone().normalize();

        if (followSanta && viewMode === '3D') {
            const cameraOffset = santaPosition.clone().normalize().multiplyScalar(camera.position.length());
            camera.position.lerp(cameraOffset, 0.05);
            camera.lookAt(earth.position);
        }

        // 2D
        const latLng = [currentLat, currentLng];
        santaMarker.setLatLng(latLng);
        if (followSanta && viewMode === '2D') {
            map.panTo(latLng, { animate: true, duration: 1.0 });
        }
    }
    requestAnimationFrame(updateSantaPosition);
}

// --- Startup ---
function fetchSantaData() {
    fetch('https://api.npoint.io/c71f47d6f9762105a5d0')
        .then(res => res.json())
        .then(data => {
            data.destinations.forEach(d => d.visited = false);
            santaData = data;
            if (!santaData.destinations?.length) throw new Error('No destinations found.');
            updateSantaPosition();
        }).catch(error => {
            console.error('Data loading error:', error);
            DOMElements.loadingScreen.classList.add('hidden');
            DOMElements.currentDestination.textContent = t('connectionError');
        });
}

init();
