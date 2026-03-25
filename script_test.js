// ================================================
// PASSWÖRTER & LOGIN
// ================================================
var passwords = {
    "Test": "",
    "Team A": "1234",
    "Team B": "1234",
    "Team C": "1234",
    "Team D": "1234",
    "Team E": "1234"
};

function login() {
    let team = document.getElementById("team").value;
    let pass = document.getElementById("password").value;

    if (passwords[team] === pass) {
        document.getElementById("login").style.display = "none";
        showContent('jugendherberge');
        setTimeout(() => {
            initJugendMap();
        }, 100);
    } else {
        document.getElementById("loginError").innerText = "Falsches Passwort";
    }
}

function logout() {
    localStorage.clear();
    location.reload();
}

// ================================================
// UI FUNKTIONEN
// ================================================
function scrollToHeroTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMenu() {
    const menu = document.getElementById("menu");
    menu.classList.toggle("open");
}

// Menü schließen bei Klick
document.addEventListener('DOMContentLoaded', function() {
    const menuItems = document.querySelectorAll('.menu li');
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            const menu = document.getElementById("menu");
            menu.classList.remove("open");
        });
    });

    // Menü schließen beim Klick außerhalb
    document.addEventListener('click', function(event) {
        const menu = document.getElementById("menu");
        const burger = document.querySelector('.burger');
        const isClickOnMenu = menu.contains(event.target);
        const isClickOnBurger = burger.contains(event.target);
        
        if (!isClickOnMenu && !isClickOnBurger && menu.classList.contains("open")) {
            menu.classList.remove("open");
        }
    });
});

// ================================================
// INHALTE ANZEIGEN
// ================================================
function showContent(id) {
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
    
    // Menü schließen
    const menu = document.getElementById("menu");
    if (menu.classList.contains("open")) {
        menu.classList.remove("open");
    }

    // Karten initialisieren
    if (id === 'postenlauf') {
        setTimeout(() => {
            initPostenlaufMap();
        }, 100);
    }
    if (id === 'jugendherberge') {
        setTimeout(() => {
            initJugendMap();
        }, 100);
    }
}

// ================================================
// POSTENLAUF DATEN
// ================================================
var posten = [
    {
        name: "Start",
        lat: 47.354707,
        lng: 8.551342,
        question: `Startpunkt: Hier beginnt euer Postenlauf!`,
        hasAnswer: false
    },
    {
        name: "Posten A",
        lat: 47.366072,
        lng: 8.541036,
        question: `<p><strong>📸 Kreativ-Challenge</strong><br>
        Macht mit der Statue ein kreatives Gruppenfoto 🤩.</p>
        <p><strong>🔍 Zählen</strong><br>
        Wie viele Bänke gibt es hier?</p>
        <p><strong>🧮 Rechnen: Addiert 5, Subtrahiert 10, Multipliziert mit 66, Addiert 3, Addiert 9, Subtrahiert 10, Addiert 2, Subtrahiert 3, Addiert 19, Subtrahiert 8</strong><br>
        Nehmt die letzte Ziffer → A-Zahl</p>`,
        hasAnswer: true,
        answer: "2"
    },
    {
        name: "Posten B",
        lat: 47.369939,
        lng: 8.542510,
        question: `<p><strong>📸 Make it Meme</strong><br>Macht 3 Memes nach eurer Wahl (2 Fotos + 1 Video).</p>`,
        hasAnswer: false
    },
    {
        name: "Posten C",
        lat: 47.36930756614949,
        lng: 8.54138042585028,
        question: `Geht zum Stadthaus Zürich und macht ein Selfie dort.`,
        hasAnswer: false
    },
    {
        name: "Posten H",
        lat: 47.378198,
        lng: 8.540024,
        question: `<p>🗺️ Beim Blauen Engel starten, Foto machen.</p><p>🔍 Zählt Dächer bei Velo-Stand, zieht 4 ab → H-Zahl</p>`,
        hasAnswer: true,
        answer: "2"
    },
    {
        name: "Posten I",
        lat: 47.381691,
        lng: 8.535232,
        question: `Schnellste Route vom Schulhaus zu Gleis 32 - Video machen. 32 - 31 = I-Zahl`,
        hasAnswer: true,
        answer: "1"
    },
    {
        name: "Posten J",
        lat: 47.370555,
        lng: 8.548625,
        question: `<p>📸 Beweisfoto mit langer Stange.</p><p>🔍 Wie viele Fußgänger? + 11, erste Ziffer = Lösung</p>`,
        hasAnswer: true,
        answer: "2"
    }
];

// ================================================
// POSTENLAUF KARTE
// ================================================
var map;
var current;
var tries = 0;

function initPostenlaufMap() {
    if (map) {
        map.remove();
    }

    map = L.map("map", {
        zoomControl: false
    }).setView([47.3, 8.3], 8);

    const bounds = L.latLngBounds(
        [47.30, 8.48],
        [47.42, 8.60]
    );

    const paddedBounds = bounds.pad(0.3);

    map.setMinZoom(11);
    map.setMaxZoom(18);

    map.on("moveend", function () {
        if (!paddedBounds.contains(map.getCenter())) {
            map.panInsideBounds(paddedBounds, { animate: true });
        }
    });

    map.fitBounds(bounds);

    // Zoom Controls
    L.control.zoom({
        position: "topleft"
    }).addTo(map);

    // Basemap
    var basemap = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        { attribution: "© OpenStreetMap" }
    );

    // Satellite Layer
    var satellite = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { attribution: "Tiles © Esri" }
    );

    basemap.addTo(map);

    // Layer Control
    var baseMaps = {
        "🗺️ Karte": basemap,
        "🛰️ Satellit": satellite
    };
    L.control.layers(baseMaps, null, { position: 'topleft' }).addTo(map);

    // Marker hinzufügen
    posten.forEach((p, index) => {
        let letter = p.name.match(/[A-Z]$/)?.[0] || "";
        let isStart = p.name === 'Start';

        var markerHTML = `<div class="custom-marker">
            <div class="marker-circle${isStart ? ' start-marker' : ''}">
                ${isStart ? '🚀' : letter}
            </div>
        </div>`;

        var customIcon = L.divIcon({
            html: markerHTML,
            className: 'custom-icon',
            iconSize: [40, 40],
            iconAnchor: [20, 20],
            popupAnchor: [0, -20]
        });

        var marker = L.marker([p.lat, p.lng], { icon: customIcon }).addTo(map);

        marker.on('click', function() {
            current = index;
            updateTaskBox();
        });
    });

    current = 0;
    updateTaskBox();

    setTimeout(() => {
        map.invalidateSize();
    }, 300);
}

// Aufgabe anzeigen
function updateTaskBox() {
    if (current !== undefined && posten[current]) {
        var posten_data = posten[current];
        document.getElementById('taskTitle').textContent = posten_data.name;
        document.getElementById('taskText').innerHTML = posten_data.question;
        document.getElementById('answer').value = '';
        document.getElementById('result').textContent = '';
        document.getElementById('result').className = '';
        tries = 0;

        var input = document.getElementById('answer');
        var button = document.querySelector('#taskBox button');

        if (posten_data.hasAnswer) {
            input.style.display = 'block';
            button.style.display = 'block';
        } else {
            input.style.display = 'none';
            button.style.display = 'none';
        }
    }
}

// Antwort prüfen
function checkAnswer() {
    if (current === undefined || !posten[current]) return;

    var posten_data = posten[current];
    var userAnswer = document.getElementById('answer').value.trim().toLowerCase();
    var correctAnswer = posten_data.answer ? posten_data.answer.trim().toLowerCase() : '';

    var resultEl = document.getElementById('result');

    if (!posten_data.hasAnswer) {
        resultEl.textContent = '✅ Aufgabe erledigt! Weiter zum nächsten Posten!';
        resultEl.className = 'correct';
        return;
    }

    tries++;

    if (userAnswer === correctAnswer) {
        resultEl.textContent = '✅ Richtig! Glückwunsch!';
        resultEl.className = 'correct';
    } else {
        if (tries < 2) {
            resultEl.textContent = '❌ Leider falsch. Versuche es nochmal!';
            resultEl.className = 'false';
        } else {
            resultEl.textContent = `❌ Falsch. Die korrekte Antwort ist: ${correctAnswer}`;
            resultEl.className = 'false';
        }
    }
}

// ================================================
// JUGENDHERBERGE KARTE
// ================================================
var mapJugend;

function initJugendMap() {
    if (mapJugend) {
        mapJugend.remove();
    }

    mapJugend = L.map("mapJugendherberge").setView([47.358, 8.524], 13);

    // Basemap
    var basemap = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        { attribution: "© OpenStreetMap" }
    );

    // Satellite
    var satellite = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { attribution: "Tiles © Esri" }
    );

    basemap.addTo(mapJugend);

    // Layer Control
    var baseMaps = {
        "🗺️ Karte": basemap,
        "🛰️ Satellit": satellite
    };
    L.control.layers(baseMaps, null, { position: 'topleft' }).addTo(mapJugend);

    // Marker für Jugendherberge
    L.marker([47.358, 8.524], {
        title: "Jugendherberge Zürich"
    }).addTo(mapJugend).bindPopup("<b>Jugendherberge Zürich</b><br>Mutschellenstrasse 114<br>8038 Zürich").openPopup();

    setTimeout(() => {
        mapJugend.invalidateSize();
    }, 300);
}
