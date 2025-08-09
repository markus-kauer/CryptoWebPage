document.addEventListener('DOMContentLoaded', () => {
    const jumpToNavigator = document.getElementById('jumpToNavigator');
    const firstSlider = document.getElementsByClassName('slider-container')[0];

    if (!jumpToNavigator) {
        console.warn('Required elements for navigation not found.');
        return;
    }

    let isManuallyClosed = false;
    let wasScrolled = false;

    const toggleButton = document.createElement("button");
    toggleButton.classList.add("toggle-btn");
    toggleButton.innerHTML = "&#x25B6;";
    toggleButton.style.display = "none";
    document.body.appendChild(toggleButton);

    window.addEventListener('scroll', () => {
        const scrollPosition = window.scrollY;
        let sliderBottom = firstSlider ? firstSlider.offsetTop + firstSlider.offsetHeight : 0;

        if (scrollPosition > sliderBottom) {
            toggleButton.style.display = "flex";
            if (!wasScrolled) {
                toggleButton.classList.add('glow');
                wasScrolled = true;
            }
        } else {
            toggleButton.style.display = "none";
            jumpToNavigator.style.display = 'none';
            toggleButton.innerHTML = '&#x25B6;';
            toggleButton.classList.remove('glow');
        }
    });

    toggleButton.addEventListener('click', () => {
        const isVisible = jumpToNavigator.style.display === 'block';

        if (isVisible) {
            jumpToNavigator.style.display = 'none';
            toggleButton.innerHTML = '&#x25B6;';
            isManuallyClosed = true;
        } else {
            jumpToNavigator.style.display = 'block';
            toggleButton.innerHTML = '&#x25C0;';
            isManuallyClosed = false;
        }
    });
});
