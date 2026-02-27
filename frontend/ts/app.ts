// TypeScript for the Multi-Language Full Stack App

// Define interfaces for our data structures
interface ServiceStatus {
  status: string;
  version?: string;
  uptime?: number;
  timestamp: Date;
}

interface BackendService {
  name: string;
  endpoint: string;
  status: ServiceStatus | null;
}

// DOM Elements type definitions
type SectionElement = HTMLElement;
type LinkElement = HTMLAnchorElement;

class MultiLanguageApp {
  private sections: NodeListOf<SectionElement>;
  private navLinks: NodeListOf<LinkElement>;
  private backendServices: Record<string, string>;

  constructor() {
    this.sections = document.querySelectorAll('section');
    this.navLinks = document.querySelectorAll('nav a') as NodeListOf<LinkElement>;
    this.backendServices = {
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

    this.init();
  }

  // Initialize the application
  private init(): void {
    console.log('Multi-Language Full Stack App with TypeScript loaded!');

    // Add smooth scrolling to navigation links
    this.navLinks.forEach(link => {
      link.addEventListener('click', (event) => this.smoothScrollToSection(event));
    });

    // Add animation to language cards
    this.animateLanguageCards();

    // Set up intersection observer for scroll animations
    this.setupIntersectionObserver();
  }

  // Smooth scroll to section
  private smoothScrollToSection(event: Event): void {
    event.preventDefault();
    
    const targetId = (event.target as HTMLAnchorElement).getAttribute('href');
    if (!targetId) return;

    const targetSection = document.querySelector(targetId) as SectionElement;
    if (!targetSection) return;

    window.scrollTo({
      top: targetSection.offsetTop - 80,
      behavior: 'smooth'
    });
  }

  // Animate language cards on page load
  private animateLanguageCards(): void {
    const cards = document.querySelectorAll('.language-card, .db-card, .mobile-card');

    cards.forEach((card, index) => {
      // Delay each card animation
      setTimeout(() => {
        (card as HTMLElement).style.opacity = '0';
        (card as HTMLElement).style.transform = 'translateY(20px)';

        // Trigger reflow
        void (card as HTMLElement).offsetWidth;

        (card as HTMLElement).style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        (card as HTMLElement).style.opacity = '1';
        (card as HTMLElement).style.transform = 'translateY(0)';
      }, 150 * index);
    });
  }

  // Setup intersection observer for scroll animations
  private setupIntersectionObserver(): void {
    const observerOptions: IntersectionObserverInit = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).classList.add('animated');
          obs.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Observe all sections
    this.sections.forEach(section => {
      observer.observe(section);
    });
  }

  // Utility function to fetch data from backend services
  public async fetchDataFromBackend(serviceUrl: string): Promise<ServiceStatus | null> {
    try {
      const response = await fetch(serviceUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: ServiceStatus = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching data:', error);
      return null;
    }
  }

  // Check status of backend services
  public async checkBackendServices(): Promise<Record<string, ServiceStatus | null>> {
    const statuses: Record<string, ServiceStatus | null> = {};

    for (const [service, url] of Object.entries(this.backendServices)) {
      statuses[service] = await this.fetchDataFromBackend(url);
    }

    console.log('Backend services status:', statuses);
    return statuses;
  }

  // Function to update UI with backend service status
  public updateServiceStatus(statuses: Record<string, ServiceStatus | null>): void {
    for (const [service, status] of Object.entries(statuses)) {
      const card = document.querySelector(`.language-card:has(h3:nth-of-type(1):contains('${service.charAt(0).toUpperCase() + service.slice(1)}'))`) as HTMLElement;
      if (card && status) {
        card.classList.add('active-service');
      }
    }
  }

  // Method to get all backend services
  public getServices(): Record<string, string> {
    return this.backendServices;
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const app = new MultiLanguageApp();
  
  // Example of checking backend services
  // app.checkBackendServices().then(statuses => {
  //   app.updateServiceStatus(statuses);
  // });
});

// Add active class to body for CSS styling
document.body.classList.add('ts-enabled');