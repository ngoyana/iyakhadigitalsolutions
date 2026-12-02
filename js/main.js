'use strict';

/* =========================================================
   iYakha Digital Solutions
   Main JavaScript
   Version: 2.1
   Purpose: Website interactions, animations and enquiries
========================================================= */


/* =========================================================
   1. CONFIGURATION
========================================================= */

const CONFIG = {
  emailJS: {
    publicKey: 'jnovTN8nYC1zGiMOb',
    serviceID: 'service_kyrf8eg',
    templateID: 'template_94vnem9',
    recipient: 'anelengoyana@gmail.com'
  },

  defaultService: 'Mobile Dev',

  animation: {
    revealThreshold: 0.15,
    minimumIntroDuration: 3000,
    videoScale: 0.06
  },

  messages: {
    loading: [
      'Initialising',
      'Loading media',
      'Preparing experience',
      'Almost ready'
    ],

    invalidName: 'Please enter your first name.',

    invalidLastName: 'Please enter your last name.',

    invalidEmail: 'Please enter a valid email address.',

    emailError:
      'We couldn’t send your request right now. Please try again, or email anelengoyana@gmail.com directly.'
  }
};


/* =========================================================
   2. DOM UTILITIES
========================================================= */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

const reducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
);

const isReducedMotion = () => reducedMotion.matches;

const prefersFinePointer = window.matchMedia(
  '(hover: hover) and (pointer: fine)'
).matches;

const elements = {
  body: document.body,

  modal: $('#modal'),
  modalClose: $('#x'),
  modalDone: $('#mdone'),

  form: $('#qf'),
  formContent: $('#mform'),
  successContent: $('#mok'),
  formError: $('#merr'),
  submitButton: $('#msub'),

  firstName: $('#fn'),
  lastName: $('#ln'),
  email: $('#em'),
  phone: $('#ph'),
  company: $('#co'),
  budget: $('#bd'),
  message: $('#br'),

  serviceChips: $$('#svcchips .chip'),

  video: $('#vid'),

  intro: $('#intro'),
  percentage: $('#pct'),
  progressLine: $('#pline'),
  loadingStatus: $('#pstat'),

  progressBar: $('#bar'),
  scrollCue: $('#cue'),
  spotlight: $('#spot'),
  cursorRing: $('#ring'),
  navigationDots: $('#dots'),

  sections: $$('main section'),
  revealElements: $$('.rv'),
  buttons: $$('.btn')
};


/* =========================================================
   3. APPLICATION STATE
========================================================= */

const state = {
  selectedService: CONFIG.defaultService,

  modalOpen: false,
  submitting: false,

  introFinished: false,

  scrollScheduled: false,
  cursorScheduled: false,

  videoRetryHandler: null
};


/* =========================================================
   4. INITIALISE APPLICATION
========================================================= */

function initialiseWebsite() {
  initialiseEmailJS();

  initialiseServiceSelection();

  initialiseModal();

  initialiseQuoteForm();

  initialiseScrollReveal();

  initialiseBackgroundVideo();

  initialiseLoadingScreen();

  initialiseCursor();

  initialiseNavigationDots();

  initialiseButtonInteractions();

  initialiseScrollEffects();

  initialiseFooterYear();
}

if (document.readyState === 'loading') {
  document.addEventListener(
    'DOMContentLoaded',
    initialiseWebsite,
    { once: true }
  );
} else {
  initialiseWebsite();
}


/* =========================================================
   5. EMAILJS INITIALISATION
========================================================= */

function initialiseEmailJS() {
  if (!window.emailjs) {
    console.error('EmailJS SDK is not available.');
    return;
  }

  try {
    window.emailjs.init({
      publicKey: CONFIG.emailJS.publicKey
    });

    console.log('EmailJS initialised successfully.');

  } catch (error) {
    console.error('EmailJS initialisation failed:', error);
  }
}


/* =========================================================
   6. SERVICE SELECTION
========================================================= */

function initialiseServiceSelection() {
  if (!elements.serviceChips.length) return;

  elements.serviceChips.forEach(chip => {
    chip.addEventListener('click', () => {

      elements.serviceChips.forEach(item => {
        item.classList.remove('on');
        item.setAttribute('aria-pressed', 'false');
      });

      chip.classList.add('on');
      chip.setAttribute('aria-pressed', 'true');

      state.selectedService = chip.dataset.service;

      console.log(
        'Selected service:',
        state.selectedService
      );
    });
  });
}


/* =========================================================
   7. MODAL MANAGEMENT
========================================================= */

function openModal(trigger = document.activeElement) {
  if (!elements.modal || state.modalOpen) return;

  state.modalOpen = true;
  state.previousFocus = trigger;

  elements.modal.classList.add('open');
  elements.modal.setAttribute('aria-hidden', 'false');

  document.body.style.overflow = 'hidden';

  const firstField = elements.firstName;

  if (firstField) {
    window.setTimeout(() => firstField.focus(), 100);
  }
}


function closeModal() {
  if (!elements.modal || !state.modalOpen) return;

  state.modalOpen = false;

  elements.modal.classList.remove('open');
  elements.modal.setAttribute('aria-hidden', 'true');

  document.body.style.overflow = '';

  if (
    state.previousFocus &&
    typeof state.previousFocus.focus === 'function'
  ) {
    state.previousFocus.focus();
  }

  window.setTimeout(resetFormState, 250);
}


function resetFormState() {

  if (elements.formContent) {
    elements.formContent.hidden = false;
  }

  if (elements.successContent) {
    elements.successContent.hidden = true;
  }

  if (elements.formError) {
    elements.formError.textContent = '';
  }

  if (elements.submitButton) {
    elements.submitButton.disabled = false;
    elements.submitButton.classList.remove('busy');
  }

  elements.form?.reset();

  state.submitting = false;

  state.selectedService = CONFIG.defaultService;

  elements.serviceChips.forEach(chip => {

    const selected =
      chip.dataset.service === CONFIG.defaultService;

    chip.classList.toggle('on', selected);

    chip.setAttribute(
      'aria-pressed',
      String(selected)
    );
  });
}


function getFocusableModalElements() {
  if (!elements.modal) return [];

  return $$(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    elements.modal
  ).filter(element => {

    return (
      !element.hidden &&
      element.getAttribute('aria-hidden') !== 'true' &&
      element.getClientRects().length > 0
    );

  });
}


function handleModalKeyboard(event) {

  if (!state.modalOpen) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeModal();
    return;
  }

  if (event.key !== 'Tab') return;

  const focusable = getFocusableModalElements();

  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {

    event.preventDefault();
    last.focus();

  } else if (
    !event.shiftKey &&
    document.activeElement === last
  ) {

    event.preventDefault();
    first.focus();

  }
}


function initialiseModal() {

  if (!elements.modal) return;

  elements.modal.setAttribute('aria-hidden', 'true');

  $$('[data-q]').forEach(trigger => {

    trigger.addEventListener('click', event => {

      event.preventDefault();

      openModal(trigger);

    });

  });

  elements.modalClose?.addEventListener(
    'click',
    closeModal
  );

  elements.modalDone?.addEventListener(
    'click',
    closeModal
  );

  elements.modal.addEventListener('click', event => {

    if (event.target === elements.modal) {
      closeModal();
    }

  });

  document.addEventListener(
    'keydown',
    handleModalKeyboard
  );
}


/* =========================================================
   8. QUOTE FORM HELPERS
========================================================= */

function getFormValue(element) {
  return element?.value?.trim() || '';
}


function displayFormError(message) {

  if (elements.formError) {
    elements.formError.textContent = message;
  }

}


function validateQuoteForm() {

  const firstName = getFormValue(elements.firstName);
  const lastName = getFormValue(elements.lastName);
  const email = getFormValue(elements.email);

  if (!firstName) {

    displayFormError(CONFIG.messages.invalidName);

    elements.firstName?.focus();

    return false;
  }

  if (!lastName) {

    displayFormError(CONFIG.messages.invalidLastName);

    elements.lastName?.focus();

    return false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {

    displayFormError(CONFIG.messages.invalidEmail);

    elements.email?.focus();

    return false;
  }

  displayFormError('');

  return true;
}


function setSubmittingStatus(isSubmitting) {

  state.submitting = isSubmitting;

  if (!elements.submitButton) return;

  elements.submitButton.disabled = isSubmitting;

  elements.submitButton.classList.toggle(
    'busy',
    isSubmitting
  );

  const buttonText = $('span', elements.submitButton);

  if (buttonText) {

    buttonText.textContent = isSubmitting
      ? 'Sending request...'
      : 'Submit request';

  }
}


/* =========================================================
   9. BUILD EMAIL PARAMETERS
   UPDATED: FIRST NAME, LAST NAME AND SERVICES
========================================================= */

function buildEmailParameters() {

  const firstName = getFormValue(elements.firstName);

  const lastName = getFormValue(elements.lastName);

  const selectedService = state.selectedService;

  return {

    // CUSTOMER NAME
    first_name: firstName,

    last_name: lastName,

    from_name: `${firstName} ${lastName}`.trim(),

    // CUSTOMER CONTACT DETAILS
    from_email: getFormValue(elements.email),

    phone:
      getFormValue(elements.phone) ||
      'Not provided',

    company:
      getFormValue(elements.company) ||
      'Not provided',

    // REQUESTED SERVICE
    service: selectedService,

    services: selectedService,

    // PROJECT DETAILS
    budget:
      getFormValue(elements.budget) ||
      'Not specified',

    message:
      getFormValue(elements.message) ||
      'No additional details',

    // EMAIL RECIPIENT
    to_email: CONFIG.emailJS.recipient

  };
}


/* =========================================================
   10. SUBMIT PROJECT ENQUIRY
   UPDATED: EMAILJS ERROR HANDLING AND DEBUGGING
========================================================= */

async function submitProjectRequest(event) {

  event.preventDefault();

  if (state.submitting) return;

  if (!validateQuoteForm()) return;

  if (!window.emailjs) {

    console.error('EmailJS SDK is not loaded.');

    displayFormError(CONFIG.messages.emailError);

    return;
  }

  setSubmittingStatus(true);

  const parameters = buildEmailParameters();

  // DEBUGGING
  console.log(
    'iYakha enquiry parameters:',
    parameters
  );

  try {

    const response = await window.emailjs.send(

      CONFIG.emailJS.serviceID,

      CONFIG.emailJS.templateID,

      parameters

    );

    console.log(
      'EmailJS successfully sent:',
      response
    );

    if (elements.formContent) {
      elements.formContent.hidden = true;
    }

    if (elements.successContent) {

      elements.successContent.hidden = false;

      const heading = $('h2', elements.successContent);

      if (heading) {

        heading.setAttribute('tabindex', '-1');

        heading.focus();

      }
    }

    elements.form?.reset();

  } catch (error) {

    console.error(
      'EmailJS submission failed:',
      error
    );

    displayFormError(CONFIG.messages.emailError);

  } finally {

    setSubmittingStatus(false);

  }
}


function initialiseQuoteForm() {

  elements.form?.addEventListener(
    'submit',
    submitProjectRequest
  );

}


/* =========================================================
   11. SCROLL REVEAL ANIMATIONS
========================================================= */

function initialiseScrollReveal() {

  if (!elements.revealElements.length) return;

  if (!('IntersectionObserver' in window)) {

    elements.revealElements.forEach(element => {
      element.classList.add('in');
    });

    return;
  }

  const observer = new IntersectionObserver(

    entries => {

      entries.forEach(entry => {

        if (!entry.isIntersecting) return;

        entry.target.classList.add('in');

        observer.unobserve(entry.target);

      });

    },

    {
      threshold: CONFIG.animation.revealThreshold
    }

  );

  elements.revealElements.forEach(element => {
    observer.observe(element);
  });

}


/* =========================================================
   12. BACKGROUND VIDEO MANAGEMENT
========================================================= */

function initialiseBackgroundVideo() {

  const video = elements.video;

  if (!video) return;

  video.muted = true;

  video.loop = true;

  video.controls = false;

  video.playsInline = true;

  video.addEventListener('ended', () => {

    video.currentTime = 0;

    playBackgroundVideo();

  });

  video.addEventListener('canplay', () => {

    if (!document.hidden) {
      playBackgroundVideo();
    }

  });

  document.addEventListener('visibilitychange', () => {

    if (document.hidden) {

      video.pause();

    } else {

      playBackgroundVideo();

    }

  });

  state.videoRetryHandler = () => {
    playBackgroundVideo();
  };

  [
    'pointerdown',
    'keydown',
    'touchstart'

  ].forEach(eventName => {

    document.addEventListener(
      eventName,
      state.videoRetryHandler,
      {
        once: true,
        passive: true
      }
    );

  });

  playBackgroundVideo();

}


function playBackgroundVideo() {

  const video = elements.video;

  if (!video || document.hidden) return;

  const playback = video.play();

  if (playback && typeof playback.then === 'function') {

    playback

      .then(() => {

        if (state.videoRetryHandler) {

          [
            'pointerdown',
            'keydown',
            'touchstart'

          ].forEach(eventName => {

            document.removeEventListener(
              eventName,
              state.videoRetryHandler
            );

          });

          state.videoRetryHandler = null;

        }

      })

      .catch(() => {

        // Browser autoplay restrictions are handled here.

      });

  }

}


/* =========================================================
   13. CINEMATIC LOADING SCREEN
========================================================= */

function initialiseLoadingScreen() {

  const intro = elements.intro;

  if (!intro) {

    document.body.classList.add('ready');

    return;
  }

  const percentage = elements.percentage;

  const progressLine = elements.progressLine;

  const loadingStatus = elements.loadingStatus;

  const messages = CONFIG.messages.loading;

  const minimumDuration = isReducedMotion()
    ? 0
    : CONFIG.animation.minimumIntroDuration;

  const startTime = performance.now();

  let ready = false;

  let finished = false;

  let progress = 0;

  const fontReady = document.fonts
    ? document.fonts.ready
    : Promise.resolve();

  const videoReady = new Promise(resolve => {

    const video = elements.video;

    if (!video || video.readyState >= 3) {

      resolve();

      return;
    }

    const timeout = window.setTimeout(resolve, 7000);

    video.addEventListener(
      'canplay',
      () => {

        window.clearTimeout(timeout);

        resolve();

      },
      { once: true }
    );

    video.addEventListener(
      'error',
      () => {

        window.clearTimeout(timeout);

        resolve();

      },
      { once: true }
    );

  });

  Promise.all([fontReady, videoReady]).then(() => {

    ready = true;

  });

  function finishIntro() {

    if (finished) return;

    finished = true;

    if (percentage) {
      percentage.textContent = '100';
    }

    if (progressLine) {
      progressLine.style.transform = 'scaleX(1)';
    }

    if (loadingStatus) {
      loadingStatus.textContent = 'Welcome';
    }

    intro.classList.add('done');

    state.introFinished = true;

    window.setTimeout(() => {

      document.body.classList.add('ready');

    }, isReducedMotion() ? 0 : 450);

    window.setTimeout(() => {

      intro.remove();

    }, isReducedMotion() ? 0 : 1400);

  }

  function animateLoading() {

    if (finished) return;

    const elapsed = performance.now() - startTime;

    const target = Math.min(

      (elapsed / Math.max(minimumDuration, 1)) * 100,

      100

    );

    const cappedTarget = ready
      ? target
      : Math.min(target, 92);

    progress += (cappedTarget - progress) * 0.1;

    if (percentage) {

      percentage.textContent = String(

        Math.min(99, Math.round(progress))

      ).padStart(3, '0');

    }

    if (progressLine) {

      progressLine.style.transform =
        `scaleX(${progress / 100})`;

    }

    if (loadingStatus) {

      const messageIndex = Math.min(

        3,

        Math.floor(progress / 26)

      );

      loadingStatus.textContent = messages[messageIndex];

    }

    if (

      ready &&
      elapsed >= minimumDuration &&
      progress > 98.5

    ) {

      finishIntro();

      return;
    }

    requestAnimationFrame(animateLoading);

  }

  requestAnimationFrame(animateLoading);

}


/* =========================================================
   14. CUSTOM CURSOR AND SPOTLIGHT
========================================================= */

function initialiseCursor() {

  if (!prefersFinePointer || isReducedMotion()) {
    return;
  }

  if (!elements.cursorRing && !elements.spotlight) {
    return;
  }

  let mouseX = 0;

  let mouseY = 0;

  function updateCursor() {

    state.cursorScheduled = false;

    if (elements.spotlight) {

      elements.spotlight.style.setProperty(
        '--x',
        `${mouseX}px`
      );

      elements.spotlight.style.setProperty(
        '--y',
        `${mouseY}px`
      );

    }

    if (elements.cursorRing) {

      elements.cursorRing.style.left = `${mouseX}px`;

      elements.cursorRing.style.top = `${mouseY}px`;

    }

  }

  document.addEventListener('mousemove', event => {

    mouseX = event.clientX;

    mouseY = event.clientY;

    if (!state.cursorScheduled) {

      state.cursorScheduled = true;

      requestAnimationFrame(updateCursor);

    }

  });

  $$('a, button, .row').forEach(element => {

    element.addEventListener('mouseenter', () => {

      elements.cursorRing?.classList.add('hot');

    });

    element.addEventListener('mouseleave', () => {

      elements.cursorRing?.classList.remove('hot');

    });

  });

}


/* =========================================================
   15. SECTION NAVIGATION DOTS
========================================================= */

function initialiseNavigationDots() {

  const container = elements.navigationDots;

  if (!container || !elements.sections.length) return;

  container.replaceChildren();

  elements.sections.forEach(section => {

    const dot = document.createElement('a');

    dot.href = `#${section.id}`;

    dot.setAttribute(
      'aria-label',
      `Navigate to ${section.id} section`
    );

    container.appendChild(dot);

  });

}


/* =========================================================
   16. BUTTON INTERACTIONS
========================================================= */

function initialiseButtonInteractions() {

  if (!prefersFinePointer || isReducedMotion()) return;

  elements.buttons.forEach(button => {

    button.addEventListener('mousemove', event => {

      const rect = button.getBoundingClientRect();

      const x =
        (event.clientX - rect.left - rect.width / 2) * 0.2;

      const y =
        (event.clientY - rect.top - rect.height / 2) * 0.3;

      button.style.transform = `translate(${x}px, ${y}px)`;

    });

    button.addEventListener('mouseleave', () => {

      button.style.transform = '';

    });

  });

}


/* =========================================================
   17. SCROLL PROGRESS AND SECTION TRACKING
========================================================= */

function updateScrollEffects() {

  state.scrollScheduled = false;

  const scrollMaximum =
    document.documentElement.scrollHeight - window.innerHeight;

  const progress = scrollMaximum > 0

    ? Math.min(
        Math.max(window.scrollY / scrollMaximum, 0),
        1
      )

    : 0;

  if (elements.progressBar) {

    elements.progressBar.style.width =
      `${progress * 100}%`;

  }

  if (elements.scrollCue) {

    elements.scrollCue.style.opacity =
      String(Math.max(0, 1 - progress * 16));

  }

  let activeIndex = 0;

  elements.sections.forEach((section, index) => {

    if (

      window.scrollY + window.innerHeight * 0.5 >=
      section.offsetTop

    ) {

      activeIndex = index;

    }

  });

  const dots = $$('#dots a');

  dots.forEach((dot, index) => {

    const active = index === activeIndex;

    dot.classList.toggle('on', active);

    if (active) {

      dot.setAttribute('aria-current', 'location');

    } else {

      dot.removeAttribute('aria-current');

    }

  });

  if (
    elements.video &&
    !isReducedMotion()
  ) {

    elements.video.style.transform =
      `scale(${1 + progress * CONFIG.animation.videoScale})`;

  }

}


function initialiseScrollEffects() {

  window.addEventListener(
    'scroll',
    () => {

      if (state.scrollScheduled) return;

      state.scrollScheduled = true;

      requestAnimationFrame(updateScrollEffects);

    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    updateScrollEffects,
    { passive: true }
  );

  updateScrollEffects();

}


/* =========================================================
   18. FOOTER YEAR
========================================================= */

function initialiseFooterYear() {

  const year = $('#current-year');

  if (year) {

    year.textContent = new Date().getFullYear();

  }

}


/* =========================================================
   END OF iYAKHA MAIN JAVASCRIPT
========================================================= */

