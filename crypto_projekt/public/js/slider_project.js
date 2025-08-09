document.addEventListener("DOMContentLoaded", () => {
    const sliderTabs = document.querySelectorAll(".slider-tab");
    let swiper = new Swiper(".slider-container", {
        effect: "fade",
        autoplay: { delay: 4100, disableOnInteraction: false },
        navigation: {
            prevEl: "#slide-prev",
            nextEl: "#slide-next",
        },
        on: {
            slideChange: () => {
                updateIndicator(sliderTabs[swiper.activeIndex]);
            },
        },
    });

    const updateIndicator = (tab) => {
        if (!tab) return;

        document.querySelectorAll(".slider-tab.current").forEach((el) => {
            el.classList.remove("current");
        });

        setTimeout(() => {
            tab.classList.add("current");
        }, 100);
    };

    sliderTabs.forEach((tab, index) => {
        tab.addEventListener("click", () => {
            swiper.autoplay.stop();
            updateIndicator(tab);
            swiper.slideTo(index);
            setTimeout(() => swiper.autoplay.start(), 5000);
        });
    });

    if (sliderTabs.length > 0) {
        setTimeout(() => {
            updateIndicator(sliderTabs[0]);
        }, 500);
    }

    const sliderContainer = document.querySelector(".slider-container");

    sliderContainer.addEventListener("mouseenter", () => {
        swiper.autoplay.stop();
    });

    sliderContainer.addEventListener("mouseleave", () => {
        swiper.autoplay.start();
    });

});
