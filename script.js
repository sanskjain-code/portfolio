/* =========================================
   script.js: JavaScript for Sanskriti Jain's portfolio

   The code is split into small functions, one per feature.
   Each function is called ONCE at the bottom of this file,
   so no event listener is ever added twice.
   Each function first checks that its HTML element exists,
   so a missing element never breaks the other features.
   ========================================= */


/* =========================================
   1. MOBILE NAVIGATION (hamburger menu)
   ========================================= */
function setupMobileMenu() {
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.getElementById('nav-menu');

  // Stop here if the button or menu is missing from the HTML
  if (!menuButton || !menu) return;

  // Opens or closes the menu. "isOpen" is true (open) or false (closed).
  function setMenuOpen(isOpen) {
    menu.classList.toggle('open', isOpen);                  // CSS shows the menu when it has the class "open"
    menuButton.setAttribute('aria-expanded', isOpen);       // tells screen readers the menu state
    menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  // Clicking the hamburger button: do the opposite of the current state
  menuButton.addEventListener('click', function () {
    setMenuOpen(!menu.classList.contains('open'));
  });

  // Clicking any link inside the menu closes it.
  // One listener on the whole menu handles every link (this is called "event delegation").
  menu.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      setMenuOpen(false);
    }
  });
}


/* =========================================
   2 and 3. SCROLL FEATURES
   - Highlights the nav link of the section you are viewing
   - Shows or hides the scroll-to-top button
   Both are updated by ONE scroll listener.
   ========================================= */
function setupScrollFeatures() {
  const header = document.querySelector('header');
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('nav ul a');
  const scrollTopButton = document.getElementById('scroll-top');

  if (!header || sections.length === 0) return;

  // Works out which section is current and updates the nav links
  function updateActiveLink() {
    // A section counts as "current" once its top edge passes this line
    // (just below the sticky header).
    const line = header.offsetHeight + 40;

    // Start with the first section, then move forward through the sections.
    // The last section whose top is above the line wins.
    let currentId = sections[0].id;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= line) {
        currentId = section.id;
      }
    });

    // At the very bottom of the page, the short last section may never
    // reach the line, so we select it manually.
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) {
      currentId = sections[sections.length - 1].id;
    }

    // Add the class "active" to the matching link and remove it from the others
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  }

  // Shows the scroll-to-top button after scrolling down 400px
  function updateScrollTopButton() {
    if (!scrollTopButton) return;
    scrollTopButton.classList.toggle('visible', window.scrollY > 400);
  }

  function updateAll() {
    updateActiveLink();
    updateScrollTopButton();
  }

  // The scroll event fires very often. This "ticking" trick lets the browser
  // run our code at most once per screen refresh, which keeps scrolling smooth.
  let ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateAll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Run once on page load, in case the page opens already scrolled
  updateAll();

  // Scroll-to-top click.
  // With no "behavior" given, the browser uses the CSS rule
  // "scroll-behavior: smooth" from style.css. This also respects visitors
  // who have asked their device for reduced motion.
  if (scrollTopButton) {
    scrollTopButton.addEventListener('click', function () {
      window.scrollTo({ top: 0 });
    });
  }
}


/* =========================================
   4. PROJECT CARDS
   Clicking a card highlights it (see "article.selected" in style.css).
   Clicking it again, or clicking another card, removes the highlight.
   ========================================= */
function setupProjectCards() {
  const projectsSection = document.getElementById('projects');
  if (!projectsSection) return;

  // One listener on the whole section instead of one per card
  projectsSection.addEventListener('click', function (event) {
    // If a link inside the card was clicked, let the link work normally
    if (event.target.closest('a')) return;

    // Find the card that was clicked (null if the click was outside every card)
    const clickedCard = event.target.closest('article');
    if (!clickedCard) return;

    const wasSelected = clickedCard.classList.contains('selected');

    // Remove the highlight from every card...
    projectsSection.querySelectorAll('article').forEach(function (card) {
      card.classList.remove('selected');
    });

    // ...then highlight the clicked card, unless it was already highlighted
    if (!wasSelected) {
      clickedCard.classList.add('selected');
    }
  });
}


/* =========================================
   5. CONTACT FORM VALIDATION (optional)
   Your page does not have a contact form yet, so this function
   does nothing for now. It starts working automatically once you add
   a form with id="contact-form" (see the form code in my message).
   This only CHECKS the fields. It does not send anything anywhere.
   ========================================= */
function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const status = document.getElementById('form-status');

  // A simple email pattern: text, an @, text, a dot, text, with no spaces
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Shows an error under a field. An empty message clears the error.
  // Each input has an error box whose id is the input's id plus "-error".
  function showError(input, message) {
    const errorBox = document.getElementById(input.id + '-error');
    if (errorBox) errorBox.textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  // Checks one field. Shows or clears the error and returns true if the field is OK.
  function checkField(input, isValid, message) {
    showError(input, isValid ? '' : message);
    return isValid;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();   // stops the browser from reloading the page

    // .trim() removes spaces at the start and end, so "   " counts as empty
    const nameOk = checkField(nameInput, nameInput.value.trim().length >= 2,
      'Please enter your name (at least 2 characters).');
    const emailOk = checkField(emailInput, emailPattern.test(emailInput.value.trim()),
      'Please enter a valid email address.');
    const messageOk = checkField(messageInput, messageInput.value.trim().length >= 10,
      'Please write a message (at least 10 characters).');

    if (nameOk && emailOk && messageOk) {
      // Everything is valid. Nothing is sent: there is no server yet.
      status.textContent = 'Thank you! Your details look valid, but this form is not connected to a server yet, so nothing was sent.';
      form.reset();
    } else {
      status.textContent = '';
      // Put the cursor in the first field that has a problem
      form.querySelector('[aria-invalid="true"]').focus();
    }
  });

  // When the visitor starts correcting a field, clear its error message
  form.addEventListener('input', function (event) {
    showError(event.target, '');
    status.textContent = '';
  });
}


/* =========================================
   START: run each feature once
   ========================================= */
setupMobileMenu();
setupScrollFeatures();
setupProjectCards();
setupContactForm();