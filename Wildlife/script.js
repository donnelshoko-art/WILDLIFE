/* ============================================
   WILD EARTH - Wildlife Conservation Website
   JavaScript Functionality
   ============================================ */

(function () {
  'use strict';

  /* ---------- DOM Elements ---------- */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileLinks = document.querySelectorAll('.mobile-link');
  const revealElements = document.querySelectorAll('.reveal');
  const statNumbers = document.querySelectorAll('.stat-number');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.querySelector('.lightbox-close');
  const lightboxPrev = document.querySelector('.lightbox-prev');
  const lightboxNext = document.querySelector('.lightbox-next');
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const testimonialTrack = document.querySelector('.testimonials-track');
  const testimonialPrev = document.querySelector('.testimonial-prev');
  const testimonialNext = document.querySelector('.testimonial-next');
  const testimonialDotsContainer = document.getElementById('testimonialDots');
  const newsletterForm = document.getElementById('newsletterForm');
  const allButtons = document.querySelectorAll('.btn');

  /* ============================================
     NAVBAR - Scroll Behaviour
     ============================================ */
  function handleNavbar() {
    if (window.scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavbar, { passive: true });

  /* ============================================
     MOBILE MENU
     ============================================ */
  function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    hamburger.setAttribute('aria-expanded', mobileMenu.classList.contains('active'));
  }

  hamburger.addEventListener('click', toggleMobileMenu);

  mobileLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (mobileMenu.classList.contains('active')) {
        toggleMobileMenu();
      }
    });
  });

  /* ============================================
     ACTIVE NAV LINK ON SCROLL
     ============================================ */
  function updateActiveNavLink() {
    var sections = document.querySelectorAll('section[id]');
    var scrollPos = window.scrollY + 200;

    sections.forEach(function (section) {
      var top = section.offsetTop;
      var height = section.offsetHeight;
      var id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNavLink, { passive: true });

  /* ============================================
     SCROLL REVEAL ANIMATION
     ============================================ */
  function revealOnScroll() {
    var windowHeight = window.innerHeight;

    revealElements.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var delay = parseInt(el.getAttribute('data-delay')) || 0;

      if (rect.top < windowHeight - 80) {
        setTimeout(function () {
          el.classList.add('revealed');
        }, delay);
      }
    });
  }

  window.addEventListener('scroll', revealOnScroll, { passive: true });
  /* Trigger once on load for elements already in view */
  revealOnScroll();

  /* ============================================
     ANIMATED COUNTERS
     ============================================ */
  var counterAnimated = false;

  
  function animateCounters() {
    if (counterAnimated) return;

    var statsSection = document.querySelector('.stats-grid');
    if (!statsSection) return;

    var rect = statsSection.getBoundingClientRect();
    if (rect.top > window.innerHeight) return;

    counterAnimated = true;

    statNumbers.forEach(function (el) {
      var target = parseInt(el.getAttribute('data-target'));
      var duration = 2000;
      var startTime = null;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);

        /* Ease out cubic */
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = Math.floor(eased * target);

        el.textContent = current.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target.toLocaleString();
        }
      }

      requestAnimationFrame(step);
    });
  }

  window.addEventListener('scroll', animateCounters, { passive: true });

  /* ============================================
     GALLERY LIGHTBOX
     ============================================ */
  var lightboxImages = [];
  var currentLightboxIndex = 0;

  galleryItems.forEach(function (item, index) {
    var img = item.querySelector('img');
    if (img) {
      /* Use higher resolution for lightbox */
      lightboxImages.push(img.src.replace(/w=\d+/, 'w=1200').replace(/h=\d+/, 'h=900'));
    }

    item.addEventListener('click', function () {
      currentLightboxIndex = index;
      openLightbox();
    });
  });

  function openLightbox() {
    lightboxImg.src = lightboxImages[currentLightboxIndex];
    lightboxImg.alt = galleryItems[currentLightboxIndex].querySelector('img').alt;
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function navigateLightbox(direction) {
    currentLightboxIndex += direction;
    if (currentLightboxIndex < 0) currentLightboxIndex = lightboxImages.length - 1;
    if (currentLightboxIndex >= lightboxImages.length) currentLightboxIndex = 0;
    lightboxImg.src = lightboxImages[currentLightboxIndex];
    lightboxImg.alt = galleryItems[currentLightboxIndex].querySelector('img').alt;
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', function () { navigateLightbox(-1); });
  lightboxNext.addEventListener('click', function () { navigateLightbox(1); });

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  /* Keyboard navigation for lightbox */
  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  /* ============================================
     TESTIMONIALS SLIDER
     ============================================ */
  var testimonials = document.querySelectorAll('.testimonial-card');
  var totalTestimonials = testimonials.length;
  var currentTestimonial = 0;
  var autoSlideInterval;

  /* Create dots */
  testimonials.forEach(function (_, i) {
    var dot = document.createElement('button');
    dot.classList.add('testimonial-dot');
    if (i === 0) dot.classList.add('active');
    dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
    dot.addEventListener('click', function () {
      goToTestimonial(i);
      resetAutoSlide();
    });
    testimonialDotsContainer.appendChild(dot);
  });

  function goToTestimonial(index) {
    currentTestimonial = index;
    testimonialTrack.style.transform = 'translateX(-' + (index * 100) + '%)';

    document.querySelectorAll('.testimonial-dot').forEach(function (dot, i) {
      dot.classList.toggle('active', i === index);
    });
  }

  function nextTestimonial() {
    var next = (currentTestimonial + 1) % totalTestimonials;
    goToTestimonial(next);
  }

  function prevTestimonial() {
    var prev = (currentTestimonial - 1 + totalTestimonials) % totalTestimonials;
    goToTestimonial(prev);
  }

  testimonialNext.addEventListener('click', function () {
    nextTestimonial();
    resetAutoSlide();
  });

  testimonialPrev.addEventListener('click', function () {
    prevTestimonial();
    resetAutoSlide();
  });

  /* Touch/swipe support for testimonials */
  var touchStartX = 0;
  var touchEndX = 0;

  testimonialTrack.addEventListener('touchstart', function (e) {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  testimonialTrack.addEventListener('touchend', function (e) {
    touchEndX = e.changedTouches[0].screenX;
    var diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextTestimonial();
      else prevTestimonial();
      resetAutoSlide();
    }
  }, { passive: true });

  function startAutoSlide() {
    autoSlideInterval = setInterval(nextTestimonial, 5000);
  }

  function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
  }

  startAutoSlide();

  /* ============================================
     CONTACT FORM
     ============================================ */
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    var name = document.getElementById('name').value.trim();
    var email = document.getElementById('email').value.trim();
    var subject = document.getElementById('subject').value;
    var message = document.getElementById('message').value.trim();

    /* Basic validation */
    if (!name || !email || !subject || !message) {
      formStatus.textContent = 'Please fill in all fields.';
      formStatus.className = 'form-status error';
      return;
    }

    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      formStatus.textContent = 'Please enter a valid email address.';
      formStatus.className = 'form-status error';
      return;
    }

    /* Simulate form submission */
    var submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Sending...</span>';

    setTimeout(function () {
      formStatus.textContent = 'Thank you! Your message has been sent. We\'ll get back to you within 24 hours.';
      formStatus.className = 'form-status success';
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>Send Message</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
      contactForm.reset();

      setTimeout(function () {
        formStatus.className = 'form-status';
        formStatus.textContent = '';
      }, 6000);
    }, 1500);
  });

  /* ============================================
     NEWSLETTER FORM
     ============================================ */
  newsletterForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = newsletterForm.querySelector('input');
    var email = input.value.trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      input.style.borderColor = '#c62828';
      setTimeout(function () { input.style.borderColor = ''; }, 2000);
      return;
    }

    input.value = '';
    input.placeholder = 'Thank you for subscribing!';
    input.style.borderColor = '#2e7d32';
    setTimeout(function () {
      input.placeholder = 'Your email address';
      input.style.borderColor = '';
    }, 3000);
  });

  /* ============================================
     BUTTON RIPPLE EFFECT
     ============================================ */
  allButtons.forEach(function (btn) {
    btn.addEventListener('mousedown', function (e) {
      var rect = btn.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      btn.style.setProperty('--ripple-x', x + '%');
      btn.style.setProperty('--ripple-y', y + '%');
    });
  });

  /* ============================================
     SMOOTH SCROLL FOR ANCHOR LINKS
     ============================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        var offset = navbar.offsetHeight + 20;
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ============================================
     PARALLAX EFFECT FOR CONSERVATION BG
     ============================================ */
  var conservationBg = document.querySelector('.conservation-bg img');

  function handleParallax() {
    if (!conservationBg) return;
    var rect = conservationBg.closest('.conservation-section').getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      var speed = 0.3;
      var yPos = (rect.top * speed);
      conservationBg.style.transform = 'translateY(' + yPos + 'px)';
    }
  }

  window.addEventListener('scroll', handleParallax, { passive: true });

  /* ============================================
     LEOPARD SECTION PARALLAX & FADE-IN
     ============================================ */
  var leopardSection = document.querySelector('.leopard-section');
  var leopardBg = document.querySelector('.leopard-bg');

  function handleLeopardParallax() {
    if (!leopardSection || !leopardBg) return;
    var rect = leopardSection.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      var speed = 0.2;
      var yPos = rect.top * speed;
      leopardBg.style.transform = 'translateY(' + yPos + 'px)';
      leopardBg.classList.add('parallax-active');
    }
  }

  window.addEventListener('scroll', handleLeopardParallax, { passive: true });

  /* ============================================
     ATMOSPHERE VISIBILITY ON SCROLL
     ============================================ */
  var atmosphereContainer = document.querySelector('.atmosphere-container');

  function handleAtmosphere() {
    if (!atmosphereContainer) return;
    var scrollY = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var scrollPercent = docHeight > 0 ? scrollY / docHeight : 0;

    /* Fade atmosphere: visible at top, fades out near bottom */
    if (scrollPercent > 0.88) {
      atmosphereContainer.style.opacity = String(Math.max(0, (1 - scrollPercent) / 0.12));
    } else {
      atmosphereContainer.style.opacity = '1';
    }
  }

  window.addEventListener('scroll', handleAtmosphere, { passive: true });
  setTimeout(function() { handleAtmosphere(); }, 1500);

  /* ============================================
     HORIZONTAL SCROLL SECTION (Explore Page)
     Vertical scroll drives horizontal movement
     ============================================ */
  var hScrollWrapper = document.getElementById('hScrollSection');
  var hScrollTrack = document.getElementById('hScrollTrack');
  var hScrollProgress = document.getElementById('hScrollProgress');

  if (hScrollWrapper && hScrollTrack) {
    function handleHorizontalScroll() {
      var rect = hScrollWrapper.getBoundingClientRect();
      var wrapperHeight = hScrollWrapper.offsetHeight;
      var windowHeight = window.innerHeight;

      /* How far through the wrapper we've scrolled (0 = top, 1 = bottom) */
      var scrollableDistance = wrapperHeight - windowHeight;
      var scrolled = -rect.top;
      var progress = Math.max(0, Math.min(1, scrolled / scrollableDistance));

      /* Total width of all panels minus one viewport width */
      var panels = hScrollTrack.querySelectorAll('.h-scroll-panel');
      var totalPanels = panels.length;
      var maxTranslate = (totalPanels - 1) * window.innerWidth;

      /* Apply horizontal translation */
      var translateX = -(progress * maxTranslate);
      hScrollTrack.style.transform = 'translateX(' + translateX + 'px)';

      /* Update progress bar */
      if (hScrollProgress) {
        hScrollProgress.style.width = (progress * 100) + '%';
      }
    }

    window.addEventListener('scroll', handleHorizontalScroll, { passive: true });
    handleHorizontalScroll();
  }

  /* ============================================
     PERFORMANCE: LAZY-LOAD OFFSCREEN IMAGES
     ============================================ */
  if ('IntersectionObserver' in window) {
    var imageObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          imageObserver.unobserve(img);
        }
      });
    }, { rootMargin: '200px' });

    document.querySelectorAll('img[data-src]').forEach(function (img) {
      imageObserver.observe(img);
    });
  }

})();
