import { navigate } from 'astro:transitions/client';

let activeStage: HTMLElement | null = null;
let disposeStage: (() => void) | undefined;

function initialise() {
  const stage = document.querySelector<HTMLElement>('#chakra-stage');
  if (!stage) {
    disposeStage?.();
    activeStage = null;
    return;
  }
  if (activeStage === stage) {
    stage.dispatchEvent(new Event('route-reset'));
    return;
  }
  disposeStage?.();
  activeStage = stage;
  const controller = new AbortController();
  const { signal } = controller;
  const toggle = stage.querySelector<HTMLButtonElement>('.figure-toggle')!;
  const nav = stage.querySelector<HTMLElement>('nav')!;
  const info = stage.querySelector<HTMLButtonElement>('.context-trigger')!;
  const dialog = document.querySelector<HTMLDialogElement>('#chakra-context')!;
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a')];
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let open = false;
  let pinned = false;
  let timer: ReturnType<typeof setTimeout>;
  let disposeFigure: (() => void) | undefined;

  function setOpen(value: boolean) {
    clearTimeout(timer);
    open = value;
    stage!.classList.toggle('is-open', value);
    document.body.classList.toggle('navigation-open', value);
    toggle.setAttribute('aria-expanded', String(value));
    nav.setAttribute('aria-hidden', String(!value));
    info.tabIndex = value ? 0 : -1;
    links.forEach((link) => {
      link.tabIndex = value ? 0 : -1;
    });
  }
  function close(restoreFocus = false) {
    pinned = false;
    if (restoreFocus && stage!.contains(document.activeElement)) toggle.focus();
    setOpen(false);
  }
  function scheduleClose() {
    clearTimeout(timer);
    if (!pinned && !stage!.contains(document.activeElement))
      timer = setTimeout(() => close(), 100);
  }
  function resetRoute() {
    if (dialog.open) dialog.close();
    document.body.classList.remove('context-open');
    stage!.dispatchEvent(new Event('figure-neutral'));
    if (stage!.contains(document.activeElement)) {
      document
        .querySelector<HTMLElement>('#concept-content')
        ?.focus({ preventScroll: true });
    }
    close();
    links.forEach((link) => {
      if (link.dataset.section === document.body.dataset.section)
        link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  stage.dataset.enhanced = '';
  info.hidden = false;
  setOpen(false);
  toggle.addEventListener(
    'pointerenter',
    () => {
      if (hover.matches && !open) {
        clearTimeout(timer);
        timer = setTimeout(() => setOpen(true), 100);
      }
    },
    { signal },
  );
  stage.addEventListener(
    'pointerenter',
    () => {
      if (open) clearTimeout(timer);
    },
    { signal },
  );
  stage.addEventListener('pointerleave', scheduleClose, { signal });
  toggle.addEventListener(
    'click',
    () => {
      // The first click pins even if pointer hover has already revealed the links.
      if (pinned) close();
      else {
        pinned = true;
        setOpen(true);
      }
    },
    { signal },
  );
  toggle.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        pinned = true;
        setOpen(true);
        links[0].focus();
      }
    },
    { signal },
  );
  stage.addEventListener('focusin', () => clearTimeout(timer), { signal });
  stage.addEventListener('focusout', () => queueMicrotask(scheduleClose), {
    signal,
  });
  stage.addEventListener('route-reset', resetRoute, { signal });
  dialog.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      dialog.close();
    },
    { signal },
  );
  dialog.addEventListener(
    'close',
    () => {
      document.body.classList.remove('context-open');
      if (open && info.isConnected) info.focus({ preventScroll: true });
    },
    { signal },
  );
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target as Element;
      if (target.closest('[data-close-context]')) {
        dialog.close();
        return;
      }
      if (dialog.open) {
        const rect = dialog.getBoundingClientRect();
        if (
          target === dialog &&
          (event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom)
        )
          dialog.close();
        return;
      }
      if (target.closest('.context-trigger')) {
        pinned = true;
        setOpen(true);
        stage!.dispatchEvent(new Event('figure-neutral'));
        dialog.showModal();
        document.body.classList.add('context-open');
        return;
      }
      if (
        target.closest('a.ag-home, a.path-home') &&
        event.button === 0 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey &&
        !event.altKey
      ) {
        event.preventDefault();
        close();
        void navigate('/concept/');
        return;
      }
      if (target.closest('[data-explore]')) {
        pinned = true;
        setOpen(true);
        toggle.focus();
        if (matchMedia('(max-width: 760px)').matches)
          stage!.scrollIntoView({
            block: 'center',
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'instant'
              : 'smooth',
          });
      } else if (!stage!.contains(target)) close();
    },
    { signal, capture: true },
  );
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const target = event.target as Element;
      if (
        target.closest(
          'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
        ) ||
        document.querySelector(
          'dialog[open], [role="dialog"][aria-modal="true"]',
        )
      )
        return;
      event.preventDefault();
      if (document.body.dataset.section) {
        close();
        void navigate('/concept/');
      } else if (open) close(true);
    },
    { signal },
  );
  resetRoute();

  // Three.js is requested only on the concept routes. Navigation works without WebGL.
  import('./meditation-figure')
    .then(({ mountFigure }) => {
      if (!signal.aborted) disposeFigure = mountFigure(stage!);
    })
    .catch(() => {
      /* Keep the original SVG fallback and fully functional HTML links. */
    });

  disposeStage = () => {
    if (dialog.open) dialog.close();
    clearTimeout(timer);
    controller.abort();
    disposeFigure?.();
    document.body.classList.remove('navigation-open', 'context-open');
  };
}

// Reset at the DOM swap, before visitors can interact with the new page.
// A late page-load reset could undo a quick click during the fade transition.
document.addEventListener('astro:after-swap', initialise);
initialise();
