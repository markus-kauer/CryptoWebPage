document.addEventListener("DOMContentLoaded", function () {
    document.addEventListener("contextmenu", function (event) {
        let buttonElement = event.target.closest(".open-modal-btn");

        if (buttonElement) {
            event.preventDefault();

            let pdfPath = buttonElement.getAttribute("data-pdf");
            if (!pdfPath) return;

            let existingMenu = document.querySelector(".custom-context-menu");
            if (existingMenu) {
                existingMenu.remove();
            }

            let contextMenu = document.createElement("div");
            contextMenu.classList.add("custom-context-menu");
            contextMenu.style.top = `${event.pageY}px`;
            contextMenu.style.left = `${event.pageX}px`;
            contextMenu.innerText = "open new tab";

            contextMenu.addEventListener("click", function () {
                window.open(pdfPath, "_blank");
                contextMenu.remove();
            });

            document.body.appendChild(contextMenu);

            document.addEventListener("click", function closeMenu(event) {
                if (!contextMenu.contains(event.target)) {
                    contextMenu.remove();
                    document.removeEventListener("click", closeMenu);
                }
            });
        }
    });
});
