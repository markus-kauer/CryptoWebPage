document.addEventListener("DOMContentLoaded", () => {
    const serverDataElement = document.getElementById("server-data");
    if (!serverDataElement) return;

    const categories = JSON.parse(serverDataElement.getAttribute("data-categories") || "[]");
    const currentPage = serverDataElement.getAttribute("data-currentpage") || "";

    console.log("📌 Geladene Kategorien:", categories);
    console.log("📝 Aktuelle Seite:", currentPage);

    const searchInput = document.getElementById("search-input");
    const searchResults = document.getElementById("search-results");
    if (!searchInput || !searchResults) return;

    let searchItems = [];

    categories.forEach(category => {
        const items = category.learnings ?? category.projects ?? [];

        items.forEach(item => {
            if (!item || !item.id) return;

            const cardElement = document.querySelector(`[data-id="${item.id}"]`);

            const pdfPath = item.pdfPath ?? "";

            if (cardElement) {
                searchItems.push({
                    name: item.name,
                    category: category.name,
                    pdfPath: pdfPath,
                    cardElement: cardElement
                });
            }
        });
    });
    console.log("🔍 Gesammelte Suchdaten:", searchItems);

    searchInput.addEventListener("input", function () {
        const searchTerm = this.value.toLowerCase();
        searchResults.innerHTML = "";
        searchResults.style.display = searchTerm ? "block" : "none";

        searchItems.forEach(item => {
            if (item.cardElement) item.cardElement.style.display = "block";
        });

        if (!searchTerm) return;

        const groupedResults = {};
        let foundCards = new Set();

        searchItems.forEach(item => {
            if (item.name.toLowerCase().includes(searchTerm)) {
                foundCards.add(item.cardElement);
                if (!groupedResults[item.category]) {
                    groupedResults[item.category] = [];
                }
                groupedResults[item.category].push(item);
            } else {
                if (item.cardElement) item.cardElement.style.display = "none";
            }
        });

        Object.keys(groupedResults).forEach((category, index) => {
            const categoryHeader = document.createElement("div");
            categoryHeader.classList.add("search-category");
            categoryHeader.textContent = category;
            searchResults.appendChild(categoryHeader);

            groupedResults[category].forEach(item => {
                const li = document.createElement("li");
                li.textContent = item.name;
                li.dataset.pdfPath = item.pdfPath;

                li.addEventListener("click", () => {
                    if (item.pdfPath) {
                        window.open(item.pdfPath, "_blank");
                    } else {
                        alert("❌ Kein PDF gefunden.");
                    }
                });

                searchResults.appendChild(li);
            });

            if (index < Object.keys(groupedResults).length - 1) {
                const separator = document.createElement("hr");
                separator.classList.add("search-separator");
                searchResults.appendChild(separator);
            }
        });
    });

    document.addEventListener("click", (event) => {
        if (!searchInput.contains(event.target) && !searchResults.contains(event.target)) {
            searchResults.style.display = "none";
        }
    });
});
