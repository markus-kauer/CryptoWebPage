document.addEventListener('DOMContentLoaded', () => {

    document.querySelectorAll('.dropdown-button').forEach(button => {
        button.addEventListener('click', function () {
            const container = this.closest('.dropdown-container');
            container.classList.toggle('open');
        });
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.dropdown-container')) {
            document.querySelectorAll('.dropdown-container').forEach(container => {
                container.classList.remove('open');
            });
        }
    });

    document.querySelectorAll('.dropdown-button').forEach(button => {
        button.addEventListener('click', function () {
            const container = this.closest('.dropdown-container');
            container.classList.toggle('open');
        });
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.dropdown-container')) {
            document.querySelectorAll('.dropdown-container').forEach(container => {
                container.classList.remove('open');
            });
        }
    });

    document.querySelectorAll(".thumb").forEach(thumb => {
        thumb.addEventListener("click", async function () {
            const entityId = this.dataset.entityId;
            const entityType = this.dataset.type;
            const visitor_id = getVisitorId();
            const rating = this.classList.contains("thumb-up") ? "up" : "down";

            const thumbsUpElem = this.closest('.rating-container').querySelector('.thumb-up .thumb-count');
            const thumbsDownElem = this.closest('.rating-container').querySelector('.thumb-down .thumb-count');
            const thumbUpButton = this.closest('.rating-container').querySelector('.thumb-up');
            const thumbDownButton = this.closest('.rating-container').querySelector('.thumb-down');

            const alreadyUpvoted = thumbUpButton.classList.contains("active");
            const alreadyDownvoted = thumbDownButton.classList.contains("active");

            if (rating === "up") {
                if (alreadyUpvoted) {
                    thumbsUpElem.textContent = Math.max(0, parseInt(thumbsUpElem.textContent) - 1);
                    thumbUpButton.classList.remove("active");
                } else {
                    if (alreadyDownvoted) {
                        thumbsDownElem.textContent = Math.max(0, parseInt(thumbsDownElem.textContent) - 1);
                        thumbDownButton.classList.remove("active");
                    }
                    thumbsUpElem.textContent = parseInt(thumbsUpElem.textContent) + 1;
                    thumbUpButton.classList.add("active");
                }
            } else {
                if (alreadyDownvoted) {
                    thumbsDownElem.textContent = Math.max(0, parseInt(thumbsDownElem.textContent) - 1);
                    thumbDownButton.classList.remove("active");
                } else {
                    if (alreadyUpvoted) {
                        thumbsUpElem.textContent = Math.max(0, parseInt(thumbsUpElem.textContent) - 1);
                        thumbUpButton.classList.remove("active");
                    }
                    thumbsDownElem.textContent = parseInt(thumbsDownElem.textContent) + 1;
                    thumbDownButton.classList.add("active");
                }
            }

            try {
                const response = await fetch('/features/rate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ visitor_id, entityId, type: entityType, rating })
                });

                const data = await response.json();
                if (!data.success) {
                    console.warn(`Fehler beim Voting: ${data.error}`);
                }
            } catch (error) {
                console.error("Fehler beim Rating:", error);
            }
        });
    });

    function getVisitorId() {
        if (!document.cookie.includes("cookie_consent=accepted")) {
            return null;
        }
        const match = document.cookie.match(/visitor_id=([^;]+)/);
        return match ? match[1] : generateVisitorId();
    }

});
