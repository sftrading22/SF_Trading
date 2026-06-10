/*
   SF TRADING - SERVICE FAST
   Multi-Page Application JS
   Manages dark/light mode, navigation highlighting, and features safely across multiple pages.
*/

document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    initCanvasNetwork();
    initStatsCounter();
    initAccordion();
    initServiceModals();
    initClientFilter();
    initContactForm();
});

/* ==========================================
   1. THEME SWITCHER (Dark / Light Mode)
   ========================================== */
function initTheme() {
    const themeToggle = document.getElementById("theme-toggle");
    if (!themeToggle) return;

    // Check for saved theme preference or default to dark
    const savedTheme = localStorage.getItem("theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);

    themeToggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const newTheme = currentTheme === "light" ? "dark" : "light";
        
        document.documentElement.setAttribute("data-theme", newTheme);
        localStorage.setItem("theme", newTheme);
    });
}

/* ==========================================
   2. GLOBAL NAVIGATION & PAGE HIGHLIGHTING
   ========================================== */
function initNavigation() {
    const toggle = document.querySelector(".mobile-nav-toggle");
    const navLinks = document.querySelector(".nav-links");
    const links = document.querySelectorAll(".nav-link");

    if (toggle && navLinks) {
        toggle.addEventListener("click", () => {
            toggle.classList.toggle("active");
            navLinks.classList.toggle("active");
        });
    }

    // Header scroll background effect
    const header = document.querySelector(".header");
    if (header) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 50) {
                header.classList.add("header-scrolled");
            } else {
                header.classList.remove("header-scrolled");
            }
        });
    }

    // Multi-page Active link highlighting
    const currentPath = window.location.pathname.toLowerCase();
    
    links.forEach(link => {
        link.classList.remove("active");
        const href = link.getAttribute("href").toLowerCase();
        
        // Match path names
        if (currentPath.endsWith(href) || 
            (currentPath.endsWith("/") && href === "index.html") ||
            (currentPath === "" && href === "index.html")) {
            link.classList.add("active");
        }
    });
}

/* ==========================================
   3. HERO CANVAS NETWORK (Home Page Only)
   ========================================== */
function initCanvasNetwork() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) return; // Exit if not on home page

    const ctx = canvas.getContext("2d");
    let animationFrameId;

    // Resize canvas
    function resizeCanvas() {
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Particle class
    class Particle {
        constructor(x, y) {
            this.x = x || Math.random() * canvas.width;
            this.y = y || Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 1.0;
            this.vy = (Math.random() - 0.5) * 1.0;
            this.radius = Math.random() * 2.5 + 1.5;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off edges
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
        }

        draw() {
            const isDark = document.documentElement.getAttribute("data-theme") !== "light";
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? "rgba(6, 182, 212, 0.7)" : "rgba(8, 145, 178, 0.7)";
            ctx.fill();
        }
    }

    // Initialize particles
    const particles = [];
    const particleCount = 45;
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    // Mouse interactions
    let mouse = { x: null, y: null, active: false };
    canvas.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = true;
    });

    canvas.addEventListener("mouseleave", () => {
        mouse.active = false;
    });

    canvas.addEventListener("mousedown", (e) => {
        const rect = canvas.getBoundingClientRect();
        const mX = e.clientX - rect.left;
        const mY = e.clientY - rect.top;
        // Spawn particles on click
        for (let i = 0; i < 5; i++) {
            particles.push(new Particle(mX, mY));
            if (particles.length > 80) particles.shift();
        }
    });

    // Connect particles
    function connectParticles() {
        const maxDistance = 110;
        const isDark = document.documentElement.getAttribute("data-theme") !== "light";
        
        for (let i = 0; i < particles.length; i++) {
            if (mouse.active && mouse.x !== null) {
                const dx = particles[i].x - mouse.x;
                const dy = particles[i].y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    const alpha = (1 - dist / 150) * 0.25;
                    ctx.strokeStyle = isDark ? `rgba(99, 102, 241, ${alpha})` : `rgba(79, 70, 229, ${alpha})`;
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }
            }

            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDistance) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    const alpha = (1 - dist / maxDistance) * 0.15;
                    ctx.strokeStyle = isDark ? `rgba(6, 182, 212, ${alpha})` : `rgba(8, 145, 178, ${alpha})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
        }
    }

    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        connectParticles();
        animationFrameId = requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================
   4. STATS COUNTER ACTION (Home Page Only)
   ========================================== */
function initStatsCounter() {
    const statsContainer = document.querySelector(".hero-stats");
    const numbers = document.querySelectorAll(".stat-number");
    if (!statsContainer || numbers.length === 0) return;

    let animated = false;

    const countUp = () => {
        numbers.forEach(num => {
            const target = parseInt(num.getAttribute("data-target"), 10);
            const duration = 1500;
            const step = target / (duration / 16);
            let current = 0;

            const updateCount = () => {
                current += step;
                if (current < target) {
                    num.textContent = Math.ceil(current) + (num.dataset.suffix || "");
                    requestAnimationFrame(updateCount);
                } else {
                    num.textContent = target + (num.dataset.suffix || "");
                }
            };
            updateCount();
        });
    };

    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !animated) {
            countUp();
            animated = true;
        }
    }, { threshold: 0.2 });

    observer.observe(statsContainer);
}

/* ==========================================
   5. ACCORDION (About Page Only)
   ========================================== */
function initAccordion() {
    const headers = document.querySelectorAll(".accordion-header");
    if (headers.length === 0) return;
    
    headers.forEach(header => {
        header.addEventListener("click", () => {
            const item = header.parentElement;
            const content = header.nextElementSibling;
            const isActive = item.classList.contains("active");

            // Close all items
            document.querySelectorAll(".accordion-item").forEach(otherItem => {
                otherItem.classList.remove("active");
                otherItem.querySelector(".accordion-content").style.maxHeight = null;
            });

            // Toggle current item
            if (!isActive) {
                item.classList.add("active");
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });

    // Auto-open first accordion item
    const firstItem = document.querySelector(".accordion-item");
    if (firstItem) {
        firstItem.classList.add("active");
        const content = firstItem.querySelector(".accordion-content");
        content.style.maxHeight = content.scrollHeight + "px";
    }
}

/* ==========================================
   6. SERVICES DETAILS MODALS (Services Page Only)
   ========================================== */
const SERVICES_DATASET = {
    "isp": {
        title: "Internet Service Provider (ISP)",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>`,
        desc: "SF Trading is licensed by BTRC and fully equipped with redundant high-speed multi-carrier fiber backbones. We deliver highly scalable, secure, and reliable internet service across Dhaka city.",
        features: [
            "Bandwidth scaling from 1 Mbps up to 20 Gbps",
            "BTRC Approved Tariff & licensing compliance",
            "Redundant connection to SEA-ME-WE-4 & ITC",
            "Fast fiber optic & wireless last-mile delivery",
            "High-uptime dedicated SME and Home accounts",
            "Secure Virtual Private Network (VPN) channels",
            "Point-to-Point (P2P) local office data connectivity",
            "24/7 technical support with active monitoring"
        ],
        tech: "Enterprise Backbone: Multiple upstream gateways, fiber ring layout, local cache servers (Google GGC, Facebook, BDIX, etc.) for high-speed local data transfer."
    },
    "hosting": {
        title: "Domain, Hosting & Server Solutions",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>`,
        desc: "High-performance NVMe SSD hosting and server architectures configured locally or on-premise, guaranteeing high speeds, stability, and data security.",
        features: [
            "Cheap Domain registration & DNS configuration",
            "Ultra-fast NVMe SSD storage servers",
            "Zimbra Mail Server setup (Hosted/On-Premise)",
            "Local File Server & NAS backup configuration",
            "DNS Bind server deployment & management",
            "Custom Log & Radius servers setup",
            "USA, Canada & German tier-3 data centers",
            "100% server uptime guarantees with backup routines"
        ],
        tech: "Infrastructure: Cloud virtualization, RAID arrays, automated snapshot backup routines, and enterprise spam protection filters."
    },
    "pbx": {
        title: "Call-Center & IP-PBX Solution",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>`,
        desc: "State-of-the-art IP Telephony (IP-PBX) systems featuring the custom Alpha Call Manager, bringing low-cost, feature-rich phone networks to businesses.",
        features: [
            "ViciDial, Elastix, and Issabel call centers",
            "IVR (Interactive Voice Response) configuration",
            "Alpha Call Manager hybrid-hosted platform",
            "Support for soft phones (3CX, X-Lite) & IP handsets",
            "Virtual conference rooms for up to 15 users",
            "BDIX connectivity & multi-office integration",
            "Detailed CDR (Call Details Record) reporting",
            "Web-based Voice Service (VS) portal"
        ],
        tech: "Supported Hardware: Grandstream, Panasonic, and other reliable brands. Codec support for clear voice transmission with minimal bandwidth usage."
    },
    "software": {
        title: "Customized Software Solution (ERP-CMS)",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>`,
        desc: "Partnered with G4Tech (Oracle Gold Partner), we develop high-technology, custom ERP and CMS packages tailored to specialized industries.",
        features: [
            "Oracle Gold Partner business & cloud systems",
            "Microsoft Dynamics, Adobe, & VMware integrations",
            "Custom ERPs for garment trades & medical diagnostic centers",
            "Garment management & hotel booking systems",
            "Advanced Content Management Systems (CMS)",
            "Building Management Systems (BMS)",
            "Human Resource Management Solutions (HRMS)",
            "Specialized databases & reporting modules"
        ],
        tech: "Stack & Partnerships: Gold Partner implementations utilizing Oracle Cloud, Microsoft SQL Server, Custom Web APIs, and Secure Network Management."
    },
    "lan": {
        title: "Office LAN Interior & IT Infrastructure",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/></svg>`,
        desc: "Over 15 years of industry experience planning, installing, and managing structured copper/fiber cabling and wireless hotspot solutions.",
        features: [
            "Copper & Fiber optic wired network designs",
            "Indoor/Outdoor wireless hotspots & Wi-Fi zones",
            "Server rack setups & structured cables layout",
            "Annual Maintenance Contracts (AMC) for offices",
            "Campus, hospital, hotel, and resort layouts",
            "Fault analysis and routine checkups",
            "Network security, firewall configuration, & end-user safety",
            "Scalable architectures with capacity planning"
        ],
        tech: "Wired Specs: Cat5/Cat6 structures, fiber splicing, OLT fiber distribution loops, Cisco & Mikrotik routing integrations, and SCADA connectivity."
    },
    "cctv": {
        title: "CCTV Surveillance & Conference Systems",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>`,
        desc: "High-definition IP camera surveillance designs and corporate audio-video conference setups to connect teams and secure campuses.",
        features: [
            "IP cameras: Dome, Bullet, and PTZ models",
            "Wireless & night-vision specialized systems",
            "Digital Video Recorders (DVR) and NVR servers",
            "Interactive audio conferencing & projection setups",
            "Digital Media signage & Sound reinforcements",
            "LCD & Plasma display arrays integrations",
            "Webcams, headsets, smart boards & classrooms",
            "Surveillance systems for governments & businesses"
        ],
        tech: "Standard integrations: Real-time network audio-video streams, H.265 compression encoders, remote mobile stream client setups, and security overlays."
    },
    "security": {
        title: "Security & Safety Solutions",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>`,
        desc: "Comprehensive biometric security management and fire safety control frameworks that keep facilities secured and compliant with regulations.",
        features: [
            "RFID door entry cards & reader locks",
            "Biometrics: Fingerprint, Iris & Face scanners",
            "Palm Vein recognition access controls",
            "Reduced security staffing & zero card-replacement costs",
            "Server room and workstation lockouts",
            "Certified Fire Alarm system layouts",
            "Tailored fire detection for large buildings",
            "Routine maintenance & safety calibrations"
        ],
        tech: "Hardware specs: Wiegand standard connections, centralized access control software management, network lock nodes, and integrated battery backups."
    },
    "hardware": {
        title: "Hardware Products & Supply",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 5h10a2 2 0 012 2v10a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2z"/></svg>`,
        desc: "Procurement and supply of premium-branded networking accessories, active/passive components, servers, and enterprise firewall systems.",
        features: [
            "Copper: UTP Cat5/Cat6, RJ45 connectors, boots",
            "Patch cords, patch panels, cable managers",
            "Active: PoE/Non-PoE switches, routers, access points",
            "Fiber: Cables, ONUs, OLT-EPON/G-PON devices",
            "SFPs, joint closures, fiber patch cords, splitters",
            "Tools: Splicers, OTDR, termination kits, wire trackers",
            "Enterprise: Firewalls (Fortinet, Sophos, Cisco ASA)",
            "Servers (Dell, HP, IBM), workstations, online UPSs"
        ],
        tech: "Partner Networks: Direct supply lines with top-tier international IT hardware producers, ensuring genuine products with warranty support."
    },
    "towers": {
        title: "Radio, Network & Thunder Protection Towers",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>`,
        desc: "Design, manufacturing, supply, and installation of various telecommunications structures, thundering protection, earthing, and grounding systems.",
        features: [
            "Pool Towers for security cameras & solar lamps",
            "Single Leg 3/4-Guy Mast steel pipe towers",
            "Self-supported 3/4-Leg angular structures",
            "Auto Sensor Solar Aviation safety beacons",
            "Standard Grounding with deep-boring solutions",
            "Building protection from lightning strikes",
            "Single-rod air terminals (lightning arrestors)",
            "Custom structural dimensions up to 170 feet"
        ],
        tech: "Engineering Specs: MS deformed rods, copper rods for earthing, GI pipe profiles, structural civil bases, and safety aviation controller relays."
    }
};

function initServiceModals() {
    const cards = document.querySelectorAll(".service-card");
    const overlay = document.getElementById("service-modal");
    const closeBtn = document.querySelector(".modal-close");
    const modalContent = document.querySelector(".modal-content");
    const modalTitle = document.querySelector(".modal-title");
    const modalIcon = document.querySelector(".modal-icon");
    const quoteBtn = document.getElementById("modal-quote-btn");

    if (!overlay || cards.length === 0) return;

    let activeServiceKey = "";

    cards.forEach(card => {
        card.addEventListener("click", () => {
            const key = card.getAttribute("data-service");
            const data = SERVICES_DATASET[key];
            if (!data) return;

            activeServiceKey = key;

            // Populate Modal Content
            modalTitle.textContent = data.title;
            modalIcon.innerHTML = data.icon;

            let featuresHtml = "";
            data.features.forEach(feat => {
                featuresHtml += `
                    <div class="modal-feature-item">
                        <svg class="modal-feature-check" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
                        </svg>
                        <span>${feat}</span>
                    </div>
                `;
            });

            modalContent.innerHTML = `
                <p class="modal-body-desc">${data.desc}</p>
                <div class="modal-section-title">
                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    Key Features & Offerings
                </div>
                <div class="modal-feature-list">${featuresHtml}</div>
                <div class="modal-tech-details">
                    <div class="modal-tech-title">Technical Specifications</div>
                    <div>${data.tech}</div>
                </div>
            `;

            overlay.classList.add("active");
            document.body.style.overflow = "hidden"; // Disable page scroll
        });
    });

    const closeModal = () => {
        overlay.classList.remove("active");
        document.body.style.overflow = ""; // Enable page scroll
    };

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeModal();
    });

    // Close on escape key
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && overlay.classList.contains("active")) {
            closeModal();
        }
    });

    // Request Quote redirecting to contact.html
    if (quoteBtn) {
        quoteBtn.addEventListener("click", () => {
            closeModal();
            // Redirect to contact page, specifying the chosen service in parameters
            window.location.href = `contact.html?service=${activeServiceKey}`;
        });
    }
}

/* ==========================================
   7. CLIENT REFERENCE FILTERS (Clients Page Only)
   ========================================== */
const CLIENTS_DATA = [
    { name: "ADN Telecom", sector: "isp" },
    { name: "Bangladesh Online (BOL)", sector: "isp" },
    { name: "BracNet", sector: "isp" },
    { name: "Amber IT", sector: "isp" },
    { name: "Intercloud", sector: "isp" },
    { name: "Aamra Technologies", sector: "isp" },
    { name: "Digicon Technologies", sector: "isp" },
    { name: "BDCOM Online", sector: "isp" },
    { name: "Race Online", sector: "isp" },
    { name: "Ranks ITT", sector: "isp" },
    { name: "Getco Online", sector: "isp" },
    { name: "AccessTEL", sector: "isp" },
    { name: "Optimax Communication", sector: "isp" },
    { name: "Pran-RFL Group", sector: "food" },
    { name: "Nourish Poultry & Hatchery", sector: "food" },
    { name: "C.P. Bangladesh Co.", sector: "food" },
    { name: "Arla Foods", sector: "food" },
    { name: "Dekko Foods Ltd", sector: "food" },
    { name: "North End Coffee Roasters", sector: "food" },
    { name: "Krishibid Institution", sector: "public" },
    { name: "Khilgaon Police Station", sector: "public" },
    { name: "Sabujbagh PS", sector: "public" },
    { name: "Mugda Police Station", sector: "public" },
    { name: "Rooppur Nuclear Power Plant", sector: "public" },
    { name: "SAAM Health Check-up Ltd", sector: "medical" },
    { name: "Albaraka Medical Center", sector: "medical" },
    { name: "Zam Zam Medical Center", sector: "medical" },
    { name: "Overseas Health Care", sector: "medical" },
    { name: "Royena Resorts Ltd", sector: "resort" },
    { name: "Six Seasons Hotel", sector: "resort" },
    { name: "Hotel Ashrafee", sector: "resort" },
    { name: "Nordic Club Dhaka", sector: "resort" },
    { name: "Seven Rings Cement", sector: "corporate" },
    { name: "Blue Pill Limited", sector: "corporate" },
    { name: "Confidence Power", sector: "corporate" },
    { name: "Shohoz", sector: "corporate" },
    { name: "Australian High Commission", sector: "corporate" },
    { name: "Innovern Engineering", sector: "corporate" },
    { name: "Maksons Spinning Mills", sector: "corporate" },
    { name: "Medhakunja Model School", sector: "corporate" }
];

function initClientFilter() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const grid = document.querySelector(".clients-grid");

    if (filterButtons.length === 0 || !grid) return;

    const renderClients = (filter = "all") => {
        grid.innerHTML = "";
        
        const filtered = filter === "all" 
            ? CLIENTS_DATA 
            : CLIENTS_DATA.filter(c => c.sector === filter);

        filtered.forEach(client => {
            const card = document.createElement("div");
            card.className = "client-card";
            card.style.animation = "fadeInUp 0.4s ease forwards";
            
            let sectorLabel = "";
            switch(client.sector) {
                case "isp": sectorLabel = "ISP / Telecom"; break;
                case "food": sectorLabel = "Food & Poultry"; break;
                case "public": sectorLabel = "Public Sector"; break;
                case "medical": sectorLabel = "Medical Center"; break;
                case "resort": sectorLabel = "Hotel & Resort"; break;
                case "corporate": sectorLabel = "Corporate Body"; break;
            }

            card.innerHTML = `
                <div class="client-name">${client.name}</div>
                <div class="client-sector">${sectorLabel}</div>
            `;
            grid.appendChild(card);
        });
    };

    renderClients();

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const sector = btn.getAttribute("data-filter");
            renderClients(sector);
        });
    });
}

/* ==========================================
   8. CONTACT FORM HANDLER (Contact Page Only)
   ========================================== */
function initContactForm() {
    const form = document.getElementById("quote-form");
    const overlay = document.querySelector(".form-success-overlay");
    const resetBtn = document.getElementById("form-success-reset");

    if (!form) return;

    // Check url parameters for default selected service (directed from services modal)
    const urlParams = new URLSearchParams(window.location.search);
    const preSelectedService = urlParams.get('service');
    if (preSelectedService) {
        const serviceSelect = document.getElementById("form-interest");
        if (serviceSelect) {
            for (let option of serviceSelect.options) {
                if (option.value === preSelectedService) {
                    serviceSelect.value = preSelectedService;
                    break;
                }
            }
        }
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // Get values
        const name = document.getElementById("form-name").value;
        const email = document.getElementById("form-email").value;
        const phone = document.getElementById("form-phone").value;
        const interest = document.getElementById("form-interest").value;
        const message = document.getElementById("form-message").value;

        const requestData = {
            id: Date.now(),
            name,
            email,
            phone,
            interest,
            message,
            timestamp: new Date().toISOString()
        };

        // Save mock database submission
        const currentQueries = JSON.parse(localStorage.getItem("quote_requests") || "[]");
        currentQueries.push(requestData);
        localStorage.setItem("quote_requests", JSON.stringify(currentQueries));

        if (overlay) overlay.classList.add("active");
    });

    if (resetBtn && overlay) {
        resetBtn.addEventListener("click", () => {
            form.reset();
            overlay.classList.remove("active");
        });
    }
}
