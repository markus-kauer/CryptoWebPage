document.addEventListener("DOMContentLoaded", function () {
    const settingsBtn = document.getElementById("settings-btn");
    const settingsMenu = document.getElementById("settings-menu");
    const toggle = document.getElementById("theme-switch");
    const root = document.documentElement;

    // Light Mode Farben
    const lightTheme = {
        "--primary-bg": "#F5F5DC", // Beige für einen warmen Look
        "--secondary-bg": "#FAFAF0", // Helles Cremeweiß als Kontrast
        "--text-color": "#2E2E2E", // Dunkles Grau für Lesbarkeit
        "--accent-color": "#D4AF37", // Edles Gold für Highlights
        "--accent-hover": "#B8860B", // Dunkleres Goldbraun für Hover
        "--nav-link-hover-color": "#B8860B", // Goldbraun für Hover-Effekt
        "--nav-link-underline-color": "#D4AF37", // Edles Gold für Unterstreichung
        "--elegantus": "#B8860B", // Elegantes Goldbraun für `.text-elegant`
        "--nav-bg": "#F5F5DC", // **Solide beige Navbar ohne Transparenz**
        "--navbar-bg": "#F5F5DC" // Auch für andere Navbar-Einstellungen falls nötig
    };

    // Dark Mode Farben (Klassisches Cyberpunk-Design)
    const darkTheme = {
        "--primary-bg": "#090909", // Tiefschwarz für dunkles Design
        "--secondary-bg": "#181818", // Sehr dunkles Grau als Kontrast
        "--text-color": "#F7FAFC", // Fast weiß für bessere Lesbarkeit
        "--accent-color": "#4FD1C5", // Neon-Türkis für Highlights
        "--accent-hover": "#3cb9aa", // Weicheres Türkis beim Hover
        "--nav-link-hover-color": "#4FD1C5", // Neon-Farbe für Hover
        "--nav-link-underline-color": "#4FD1C5", // Gleiche Neon-Farbe für Unterstreichung
        "--elegantus": "ghostwhite", // Weiß für `.text-elegant` in Dark Mode
        "--nav-bg": "rgba(0, 0, 0, 0.8)", // **Navbar wieder mit leichtem Transparenz-Effekt**
        "--navbar-bg": "rgba(18, 18, 18, 0.8)" // Standardmäßig dunkle Navbar
    };

    // Theme setzen
    function setTheme(theme) {
        for (let key in theme) {
            root.style.setProperty(key, theme[key]);
        }
    }

    // Gespeichertes Theme abrufen
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "light") {
        setTheme(lightTheme);
        toggle.checked = true;
    } else {
        setTheme(darkTheme);
        toggle.checked = false;
    }

    // Toggle für das Dropdown-Menü
    settingsBtn.addEventListener("click", function () {
        settingsMenu.classList.toggle("show");
    });

    // Toggle für den Theme-Switcher
    toggle.addEventListener("change", function () {
        if (toggle.checked) {
            setTheme(lightTheme);
            localStorage.setItem("theme", "light");
        } else {
            setTheme(darkTheme);
            localStorage.setItem("theme", "dark");
        }
    });

    // Klick außerhalb des Menüs -> Schließen
    document.addEventListener("click", function (event) {
        if (!settingsBtn.contains(event.target) && !settingsMenu.contains(event.target)) {
            settingsMenu.classList.remove("show");
        }
    });
});
