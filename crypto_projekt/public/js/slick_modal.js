document.addEventListener("DOMContentLoaded", function () {

    document.querySelectorAll(".carousel").forEach(carousel => {
        let slideCount = carousel.querySelectorAll(".slick-slide").length;

        $(carousel).slick({
            infinite: true,
            rows: (slideCount === 1) ? 1 : 2,
            slidesPerRow: (slideCount === 1) ? 1 : 5,
            slidesToShow: 1,
            slidesToScroll: 1,
            centerMode: slideCount === 1,
            dots: true,
            arrows: true,
            autoplay: true,
            autoplaySpeed: 3000,
            responsive: [
                { breakpoint: 1800, settings: { slidesPerRow: 4 } },
                { breakpoint: 1400, settings: { slidesPerRow: 3 } },
                { breakpoint: 1100, settings: { slidesPerRow: 2 } },
                { breakpoint: 750, settings: { slidesPerRow: 1 } },
                { breakpoint: 600, settings: { rows: 1, slidesPerRow: 1, dots: true, arrows: true } }
            ]
        });
    });

    document.querySelectorAll(".open-modal-btn").forEach(button => {
        button.addEventListener("click", function (e) {
            e.preventDefault();
            const pdfPath = this.getAttribute("data-pdf");
            document.getElementById("modalPdfEmbed").src = pdfPath;
            document.getElementById("npc-modal").classList.add("show");
        });

        button.addEventListener("contextmenu", function (e) {
            const link = this.getAttribute("data-link");

            if (link && link !== "#") {
                const hiddenLink = this.nextElementSibling;
                hiddenLink.href = link;
            }
        });
    });

    document.getElementById("npc-modal").addEventListener("click", function (e) {
        if (e.target === this) {
            this.classList.remove("show");
        }
    });
});
