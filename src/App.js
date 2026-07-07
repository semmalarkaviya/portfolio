import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [showPage2, setShowPage2] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const timelineRef = useRef(null);
  const observerRefs = useRef({});
  const progressStyleRef = useRef(null);

  // PRELOADER - Exactly like HTML
  useEffect(() => {
    // The preloader will automatically show with CSS animation
    // After all spans finish animation (2.5s total), slide down
    const timer = setTimeout(() => {
      setPreloaderDone(true);
      
      // Add slide-down class to preloader
      const page1 = document.getElementById('page1');
      if (page1) {
        page1.classList.add('slide-down');
      }
      
      // Show main content after slide down
      setTimeout(() => {
        setShowPage2(true);
        document.body.style.overflow = 'auto';
        document.body.style.height = 'auto';
      }, 500);
    }, 2500); // Wait for all 3 words to animate (0.1s + 0.3s + 0.5s + 0.8s animation)
    
    return () => clearTimeout(timer);
  }, []);

  // Timeline progress - ACHIEVEMENTS SECTION
  useEffect(() => {
    if (!showPage2) return;

    if (!progressStyleRef.current) {
      const style = document.createElement('style');
      style.id = 'timeline-progress-style';
      document.head.appendChild(style);
      progressStyleRef.current = style;
    }

    const updateTimeline = () => {
      const container = timelineRef.current;
      if (!container) return;
      
      const rect = container.getBoundingClientRect();
      const containerHeight = container.scrollHeight || rect.height;
      const viewportHeight = window.innerHeight;
      const startOffset = viewportHeight * 0.85;
      const endOffset = viewportHeight * 0.25;
      const totalScrollDistance = containerHeight + (startOffset - endOffset);
      const scrolledDistance = startOffset - rect.top;
      let progress = Math.max(0, Math.min(1, scrolledDistance / totalScrollDistance));
      const fillHeightPx = containerHeight * progress;
      
      if (progressStyleRef.current) {
        progressStyleRef.current.textContent = `.timeline-vertical::after { height: ${fillHeightPx}px !important; }`;
      }
      
      const nodes = container.querySelectorAll('.timeline-entry .node');
      const entries = container.querySelectorAll('.timeline-entry');
      
      entries.forEach((entry, index) => {
        const node = nodes[index];
        if (!node) return;
        const entryRect = entry.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        const nodeOffset = entryRect.top - containerRect.top;
        const nodePercent = containerHeight > 0 ? (nodeOffset / containerHeight) * 100 : 0;
        if (progress * 100 >= nodePercent) {
          node.classList.add('active');
        } else {
          node.classList.remove('active');
        }
      });
    };

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateTimeline();
          ticking = false;
        });
        ticking = true;
      }
    };

    setTimeout(updateTimeline, 300);
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (progressStyleRef.current) {
        document.head.removeChild(progressStyleRef.current);
        progressStyleRef.current = null;
      }
    };
  }, [showPage2]);

  // Scroll Reveal Observer
  useEffect(() => {
    if (!showPage2) return;

    const setupObservers = () => {
      // Section title words
      const titleWords = document.querySelectorAll('.section-title .word');
      const titleObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('reveal-word');
        });
      }, { threshold: 0.3, rootMargin: '0px 0px -50px 0px' });
      titleWords.forEach(word => titleObserver.observe(word));
      observerRefs.current.titleObserver = titleObserver;

      // About text paragraphs
      const aboutParagraphs = document.querySelectorAll('.about-text p');
      const textObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('reveal-text');
        });
      }, { threshold: 0.3, rootMargin: '0px 0px -30px 0px' });
      aboutParagraphs.forEach(p => textObserver.observe(p));
      observerRefs.current.textObserver = textObserver;

      // About marquee
      const marquee = document.getElementById('aboutMarquee');
      if (marquee) {
        const marqueeObserver = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) marquee.classList.add('reveal-marquee');
          });
        }, { threshold: 0.2 });
        marqueeObserver.observe(marquee);
        observerRefs.current.marqueeObserver = marqueeObserver;
      }

      // Skills title
      const skillsTitle = document.getElementById('skillsTitle');
      if (skillsTitle) {
        const skillsTitleObserver = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) skillsTitle.classList.add('reveal-title');
          });
        }, { threshold: 0.3 });
        skillsTitleObserver.observe(skillsTitle);
        observerRefs.current.skillsTitleObserver = skillsTitleObserver;
      }

      // Skills line
      const skillsLine = document.getElementById('skillsLine');
      if (skillsLine) {
        const lineObserver = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) skillsLine.classList.add('reveal-line');
          });
        }, { threshold: 0.3 });
        lineObserver.observe(skillsLine);
        observerRefs.current.lineObserver = lineObserver;
      }

      // Skill branches
      const branches = document.querySelectorAll('.tree-branch');
      const branchObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-branch');
            const items = entry.target.querySelectorAll('.skill-item');
            items.forEach((item, index) => {
              setTimeout(() => item.classList.add('reveal-skill'), index * 50);
            });
          }
        });
      }, { threshold: 0.2, rootMargin: '0px 0px -30px 0px' });
      branches.forEach(branch => branchObserver.observe(branch));
      observerRefs.current.branchObserver = branchObserver;

      // Timeline entries - ACHIEVEMENTS
      const timelineEntries = document.querySelectorAll('.timeline-entry');
      const entryObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('reveal-entry');
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });
      timelineEntries.forEach(entry => entryObserver.observe(entry));
      observerRefs.current.entryObserver = entryObserver;

      // Testimonial cards
      const testimonialCards = document.querySelectorAll('.testimonial-card');
      const testimonialObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('reveal-testimonial');
        });
      }, { threshold: 0.2, rootMargin: '0px 0px -30px 0px' });
      testimonialCards.forEach(card => testimonialObserver.observe(card));
      observerRefs.current.testimonialObserver = testimonialObserver;

      // Project cards
      const projectCards = document.querySelectorAll('.project-card');
      const projectObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('reveal-project');
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });
      projectCards.forEach(card => projectObserver.observe(card));
      observerRefs.current.projectObserver = projectObserver;
    };

    setTimeout(setupObservers, 300);

    return () => {
      Object.values(observerRefs.current).forEach(observer => {
        if (observer) observer.disconnect();
      });
    };
  }, [showPage2]);

  // Hero name character animation - same as HTML
  useEffect(() => {
    if (!showPage2) return;
    
    document.querySelectorAll('.hero-name[data-text]').forEach((el) => {
      const text = el.getAttribute('data-text');
      el.innerHTML = '';
      const allNames = el.closest('.hero-name-wrapper').querySelectorAll('.hero-name');
      const wordDelay = Array.from(allNames).indexOf(el) * 0.3;
      [...text].forEach((ch, i) => {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        span.style.animationDelay = (2.0 + wordDelay + i * 0.045) + 's';
        el.appendChild(span);
      });
    });
  }, [showPage2]);

  const handleNavClick = (e, targetId) => {
    e.preventDefault();
    const target = document.getElementById(targetId);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* PRELOADER - EXACTLY LIKE HTML */}
      <div className="page-1" id="page1">
        <div className="texts-container">
          <span>Designer,</span>
          <span>Developer,</span>
          <span>Dominator.</span>
        </div>
      </div>

      {/* PAGE 2: PORTFOLIO */}
      <div className={`page-2 ${showPage2 ? 'show' : ''}`}>
        <div className="portfolio-root">
          <header className="portfolio-header">
            <a href="tel:+910000000000" className="call-btn">CALL</a>
            <nav className="social-nav" aria-label="Social links">
              <a href="https://github.com/semmalarkaviya" target="_blank" rel="noreferrer" aria-label="GitHub">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
                </svg>
              </a>
              <a href="https://www.linkedin.com/in/kaviya-j-8a3b4a32b" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </a>
              <a href="https://www.instagram.com/_zira.lxve_?igsh=eDkyMXliYnJ6cm1p&utm_source=ig_contact_invite" target="_blank" rel="noreferrer" aria-label="Instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.5" y2="6.5"/>
                </svg>
              </a>
            </nav>
          </header>

          <main className="portfolio-main" id="home">
            <div className="hero-name-wrapper">
              <span className="hero-name" data-text="KAVIYA"></span>
              <span className="hero-name" data-text="BENZAMIN"></span>
            </div>
            <img src={`${process.env.PUBLIC_URL}/pic.jpeg`} alt="Kaviya Benzamin" className="hero-portrait" 
                 onError={(e) => {
                   e.target.onerror = null;
                   e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"%3E%3Crect width="200" height="200" fill="%232a2d38"/%3E%3Ctext x="50" y="110" font-family="Arial" font-size="20" fill="%23ece6d8"%3ENo Image%3C/text%3E%3C/svg%3E';
                 }}
            />
          </main>

          <footer className="portfolio-footer">
            <p className="footer-left">
              Full Stack Web Developer,<br />
              Software Engineering student at RMK Chennai.
            </p>
            <p className="footer-right">
              Focused on developing web applications,<br />
              improving user experience, and shipping<br />
              products to market.
            </p>
          </footer>
        </div>

        {/* ABOUT SECTION */}
        <section className="section" id="about">
          <div className="container">
            <div className="about-wrapper">
              <div className="section-title-wrapper">
                <h2 className="section-title" id="aboutTitle">
                  <span className="word">A</span><span className="word">b</span><span className="word">o</span><span className="word">u</span><span className="word">t</span>
                  <span className="word">M</span><span className="word">e</span>
                </h2>
              </div>
              <div className="about-text">
                <p>Hi, I'm Kaviya, a passionate Designer and Front-End Developer who enjoys creating clean, user-friendly, and visually engaging digital experiences. I love transforming ideas into meaningful designs and interactive websites that solve real-world problems.</p>
                <p>I have experience working with HTML, CSS, JavaScript, UI/UX design principles, and modern design tools. I focus on creating responsive interfaces, improving user experiences, and building products that are both functional and visually appealing.</p>
                <p>I enjoy exploring new technologies, analyzing user problems, and continuously improving my skills through hands-on projects.</p>
                <p>My goal is to design and develop digital experiences that make technology simple, accessible, and enjoyable for everyone.</p>
              </div>
              <div className="marquee-section" id="aboutMarquee">
                <div className="marquee-track">
                  {[1,2,3,4,5,6,1,2,3,4,5,6].map((num, idx) => (
                    <img key={idx} src={`${process.env.PUBLIC_URL}/photo${num}.jpg`} alt={`Photo ${num}`}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="221" height="165" viewBox="0 0 221 165"%3E%3Crect width="221" height="165" fill="%232a2d38"/%3E%3Ctext x="70" y="90" font-family="Arial" font-size="18" fill="%23ece6d8"%3EPhoto ${num}%3C/text%3E%3C/svg%3E`;
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SKILLS SECTION */}
        <section className="section" id="skills">
          <div className="container">
            <div className="skills-wrapper">
              <div className="tree-container">
                <div className="tree-title" id="skillsTitle">MY SKILLS</div>
                <div className="tree-line" id="skillsLine"></div>
                <div className="tree-branches">
                  {[
                    { title: 'FRONTEND', skills: ['H', 'C', 'JS', 'TS', 'R', 'N', 'TW', 'FM', 'G', 'T'], labels: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'ReactJS', 'Next.js', 'TailwindCSS', 'Framer', 'GSAP', 'Three.js'] },
                    { title: 'BACKEND', skills: ['N', 'E', 'F', 'FA', 'N2', 'FB'], labels: ['Node.js', 'Express', 'Flask', 'FastAPI', 'Next.js', 'Firebase'] },
                    { title: 'DATABASE', skills: ['SQL', 'FS', 'M', 'O', 'S'], labels: ['MySQL', 'Firestore', 'MongoDB', 'Oracle', 'Supabase'] },
                    { title: 'DEVOPS', skills: ['V', 'GH', 'J'], labels: ['Vercel', 'GitHub', 'Jenkins'] }
                  ].map((branch, branchIdx) => (
                    <div className="tree-branch" key={branchIdx}>
                      <div className="dot"></div>
                      <div className="skill-category">
                        <h3>{branch.title}</h3>
                        <div className="skill-grid">
                          {branch.skills.map((skill, idx) => (
                            <div className="skill-item" key={idx}>
                              <div className="circle"><span className="letter">{skill}</span></div>
                              <span className="name">{branch.labels[idx]}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED WORK */}
        <section className="section" id="work">
          <div className="container">
            <div className="section-title-wrapper">
              <h2 className="section-title" id="workTitle">
                {['F','e','a','t','u','r','e','d',' ','W','o','r','k'].map((letter, idx) => (
                  <span className="word" key={idx}>{letter}</span>
                ))}
              </h2>
            </div>
            <div className="projects-grid">
              {[
                { img: 'edu.jpeg', title: 'EDUSYNC', sub: 'AI-Powered Learning Platform', desc: 'EduSync AI is an intelligent learning platform that combines AI tutoring, adaptive learning, gamified attendance, and real-time feedback to create personalized, engaging, and inclusive education experiences', tags: ['TYPESCRIPT', 'REACT', 'TAILWIND', 'FIREBASE'], github: 'https://github.com/semmalarkaviya/edusync', demo: 'https://edusync-4001b.web.app' },
                { img: 'map.jpeg', title: 'ROADMAP', sub: 'Learning Progress Tracker', desc: 'Implemented progress tracking and topic completion features with curated resources from platforms like GeeksforGeeks and Udemy. Improved learning consistency and user satisfaction through a streamlined educational experience', tags: ['HTML', 'CSS', 'JAVASCRIPT'], github: 'https://github.com/semmalarkaviya/mindmap/tree/main/sign', demo: 'https://learnmapai.netlify.app' },
                { img: 'tracker.jpeg', title: 'HABIT TRACKER', sub: 'AI-Powered Habit Formation App', desc: 'AI-powered habit formation app with personalized recommendations and progress tracking.', tags: ['FIREBASE', 'JAVASCRIPT', 'HTML'], github: 'https://github.com/semmalarkaviya/habit', demo: 'https://habit-tracker-09.web.app' }
              ].map((project, idx) => (
                <div className="project-card" key={idx}>
                  <div className="project-image-space">
                    <img src={`${process.env.PUBLIC_URL}/${project.img}`} alt={project.title}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="200" viewBox="0 0 800 200"%3E%3Crect width="800" height="200" fill="%231a1d26"/%3E%3Ctext x="300" y="110" font-family="Arial" font-size="24" fill="%23ece6d8"%3E${project.title}%3C/text%3E%3C/svg%3E`;
                      }}
                    />
                    <div className="project-icons">
                      <a href={project.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
                        </svg>
                      </a>
                      <a href={project.demo} target="_blank" rel="noreferrer" aria-label="Live Demo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                          <polyline points="15 3 21 3 21 9"/>
                          <line x1="10" y1="14" x2="21" y2="3"/>
                        </svg>
                      </a>
                    </div>
                  </div>
                  <h3>{project.title}</h3>
                  <div className="project-sub">{project.sub}</div>
                  <p>{project.desc}</p>
                  <div className="project-tags">
                    {project.tags.map((tag, i) => (
                      <span className="project-tag" key={i}>{tag}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ACHIEVEMENTS SECTION */}
        <section className="section" id="achievements">
          <div className="container">
            <div className="section-title-wrapper">
              <h2 className="section-title" id="achievementsTitle">
                {['A','c','h','i','e','v','e','m','e','n','t','s'].map((letter, idx) => (
                  <span className="word" key={idx}>{letter}</span>
                ))}
              </h2>
            </div>
            <div className="achievements-wrapper">
              <div className="timeline-vertical" ref={timelineRef}>
                {[
                  { year: '2026', img: 'silent.jpeg', title: 'Publications', badge: 'Silent Voice: AI-enabled Real-Time Speech-to-Sign Language Conversion', desc: 'Published in the 6th International Conference on Artificial Intelligence, 6G Communications and Network Technologies..', tech: ['Paper ID:ICA6NT197'] },
                  { year: '2024', img: 'game.jpeg', title: 'State Level Ball Badminton Player', badge: 'State Level Competition', desc: 'Represented at the state level and demonstrated teamwork, discipline, and competitive excellence.', tech: ['Ball Badminton', 'Badminton'] },
                  { year: '2025', img: 'ux.jpeg', title: '🏅Designer of the Year', badge: 'Nutpam Symposium', desc: 'Secured 1st position in a UI/UX Design competition by creating an intuitive and user-focused design solution.', tech: ['UI', 'UX'] },
                  { year: '2026', img: 'elite.jpeg', title: 'NPTEL', badge: 'Digital Marketing Certification', desc: 'NPTEL Elite Certified – Earned Elite certification for successfully completing an NPTEL course.', tech: ['Digital', 'Marketing'] }
                ].map((entry, idx) => (
                  <div className="timeline-entry" data-year={entry.year} key={idx}>
                    <div className="node"></div>
                    <div className="year">{entry.year}</div>
                    <div className="card">
                      <div className="card-top">
                        <img src={`${process.env.PUBLIC_URL}/${entry.img}`} alt={entry.title}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 160 120"%3E%3Crect width="160" height="120" fill="%231a1d26"/%3E%3Ctext x="20" y="65" font-family="Arial" font-size="14" fill="%23ece6d8"%3E${entry.title}%3C/text%3E%3C/svg%3E`;
                          }}
                        />
                        <div className="card-body">
                          <h4>{entry.title}</h4>
                          <span className="badge">{entry.badge}</span>
                          <p>{entry.desc}</p>
                          <div className="tech-stack-badges">
                            {entry.tech.map((t, i) => (
                              <span className="tech-badge" key={i}>{t}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="section" id="testimonials">
          <div className="container">
            <div className="section-title-wrapper">
              <h2 className="section-title" id="testimonialsTitle">
                {['T','e','s','t','i','m','o','n','i','a','l','s'].map((letter, idx) => (
                  <span className="word" key={idx}>{letter}</span>
                ))}
              </h2>
            </div>
            <p style={{textAlign:'center',color:'#95979D',marginBottom:'2rem',fontWeight:600,letterSpacing:'0.02em'}}>Real Stories from Clients and Collaborators</p>
            <div className="testimonials-grid">
              <div className="testimonial-card">
                <div className="quote">"Kaviya has been an exceptional teammate from hackathons to freelance projects since our first year of college. Highly dedicated, adaptable across tech stacks, and outstanding at idea generation, she consistently delivers reliable, high-quality results."</div>
                <div className="author">
                  <div className="author-avatar">TS</div>
                  <div className="author-info">
                    <h5>Tharani S.</h5>
                    <p>Student @ LinkedIn</p>
                  </div>
                </div>
              </div>
              <div className="testimonial-card">
                <div className="quote">"Kaviya is passionate about her work, curious to learn, and brings innovative thinking to every challenge. She explains her ideas clearly and backs them up with thoughtful reasoning."</div>
                <div className="author">
                  <div className="author-avatar">SS</div>
                  <div className="author-info">
                    <h5>Sathiya S.</h5>
                    <p>UI/UX Designer</p>
                  </div>
                </div>
              </div>
            </div>
            <div style={{textAlign:'center',marginTop:'3rem'}}>
              <a href="https://drive.google.com/file/d/1g9fzpLIJyPdP8qZvzTzni_osvCAkysGX/view?usp=sharing" target="_blank" className="call-btn" style={{display:'inline-block',fontSize:'1rem',padding:'0.8rem 2.5rem',borderRadius:'30px'}}>📄 My Resume</a>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="footer">
          <p>© {new Date().getFullYear()} Kaviya Benzamin</p>
          <p>Design &amp; Development by <a href="https://github.com/semmalarkaviya" target="_blank">Kaviya Benzamin</a></p>
        </footer>

        {/* BOTTOM NAV */}
        <nav className="bottom-nav" aria-label="Primary">
          <span className="pdf-chip" aria-hidden="true">
            <a href="https://drive.google.com/file/d/1g9fzpLIJyPdP8qZvzTzni_osvCAkysGX/view?usp=sharing" target="_blank">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </a>
            <small>PDF</small>
          </span>
          <a href="#home" onClick={(e) => handleNavClick(e, 'home')}>Home</a>
          <a href="#work" onClick={(e) => handleNavClick(e, 'work')}>Work</a>
          <a href="#about" onClick={(e) => handleNavClick(e, 'about')}>About</a>
          <a href="#skills" onClick={(e) => handleNavClick(e, 'skills')}>Skills</a>
        </nav>
      </div>
    </>
  );
}

export default App;