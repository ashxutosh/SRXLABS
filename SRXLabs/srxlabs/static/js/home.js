// Mobile menu toggle
document.getElementById('mobile-menu-button').onclick = function() {
    document.getElementById('mobile-menu').classList.toggle('hidden');
};

// Scroll Animation Logic
const revealElements = document.querySelectorAll('.reveal');
const revealOnScroll = () => {
    const windowHeight = window.innerHeight;
    for (let i = 0; i < revealElements.length; i++) {
        const elementTop = revealElements[i].getBoundingClientRect().top;
        const elementVisible = 150; 
        if (elementTop < windowHeight - elementVisible) {
            revealElements[i].classList.add('visible');
        }
    }
};
window.addEventListener('scroll', revealOnScroll);
// Initial check on page load
revealOnScroll();

// On-Click Glow Effect for Cards
const clickableCards = document.querySelectorAll('.card-hover-effect');
clickableCards.forEach(card => {
    card.addEventListener('mousedown', () => {
        // Reset animation by removing and re-adding the class
        card.classList.remove('glow-click-animation');
        // A small timeout is needed to allow the browser to process the class removal before re-adding it
        setTimeout(() => card.classList.add('glow-click-animation'), 10);
    });
    card.addEventListener('animationend', () => {
        card.classList.remove('glow-click-animation');
    });
});

// Testimonial Scroller Logic
const scroller = document.getElementById('testimonial-scroller');
const scrollLeftBtn = document.getElementById('scroll-left');
const scrollRightBtn = document.getElementById('scroll-right');

if (scroller && scrollLeftBtn && scrollRightBtn) {
    scrollRightBtn.addEventListener('click', () => {
        // Calculate the width of a single testimonial card plus its margin
        const scrollAmount = scroller.querySelector('.snap-center').offsetWidth + 32; // 32px is for the gap (space-x-8)
        scroller.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });

    scrollLeftBtn.addEventListener('click', () => {
        const scrollAmount = scroller.querySelector('.snap-center').offsetWidth + 32; // Card width + space
        scroller.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
}