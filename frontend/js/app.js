// Frontend JavaScript for the Multi-Language Full Stack App

// DOM Elements
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('nav a');

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    console.log('Multi-Language Full Stack App loaded!');
    
    // Add smooth scrolling to navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', smoothScrollToSection);
    });
    
    // Add animation to language cards
    animateLanguageCards();
    
    // Set up intersection observer for scroll animations
    setupIntersectionObserver();
});

// Smooth scroll to section
function smoothScrollToSection(event) {
    event.preventDefault();
    const targetId = this.getAttribute('href');
    const targetSection = document.querySelector(targetId);
    
    window.scrollTo({
        top: targetSection.offsetTop - 80,
        behavior: 'smooth'
    });
}

// Animate language cards on page load
function animateLanguageCards() {
    const cards = document.querySelectorAll('.language-card, .db-card, .mobile-card');
    
    cards.forEach((card, index) => {
        // Delay each card animation
        setTimeout(() => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            // Trigger reflow
            void card.offsetWidth;
            
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 150 * index);
    });
}

// Setup intersection observer for scroll animations
function setupIntersectionObserver() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe all sections
    sections.forEach(section => {
        observer.observe(section);
    });
}

// Utility function to fetch data from backend services
async function fetchDataFromBackend(serviceUrl) {
    try {
        const response = await fetch(serviceUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching data:', error);
        return null;
    }
}

// Example API endpoints for different backend services
const backendServices = {
    python: '/api/python/status',
    java: '/api/java/status',
    nodejs: '/api/nodejs/status',
    go: '/api/go/status',
    rust: '/api/rust/status',
    ruby: '/api/ruby/status',
    php: '/api/php/status',
    csharp: '/api/csharp/status',
    kotlin: '/api/kotlin/status'
};

// Check status of backend services
async function checkBackendServices() {
    const statuses = {};
    
    for (const [service, url] of Object.entries(backendServices)) {
        statuses[service] = await fetchDataFromBackend(url);
    }
    
    console.log('Backend services status:', statuses);
    return statuses;
}

// Function to update UI with backend service status
function updateServiceStatus(statuses) {
    for (const [service, status] of Object.entries(statuses)) {
        const card = document.querySelector(`.language-card:has(h3:nth-of-type(1):contains('${service.charAt(0).toUpperCase() + service.slice(1)}'))`);
        if (card && status) {
            card.classList.add('active-service');
        }
    }
}

// Add active class to body for CSS styling
document.body.classList.add('js-enabled');

// Export functions for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        smoothScrollToSection,
        animateLanguageCards,
        checkBackendServices,
        updateServiceStatus
    };
}