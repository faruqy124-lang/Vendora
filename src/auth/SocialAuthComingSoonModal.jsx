import { useCallback, useEffect, useRef, useState } from "react";
import { FaApple, FaGoogle, FaTimes } from "react-icons/fa";

const CLOSE_ANIMATION_MS = 220;

const SocialAuthComingSoonModal = ({ provider, onClose }) => {
  const [isClosing, setIsClosing] = useState(false);
  const closeTimer = useRef(null);
  const closing = useRef(false);
  const closeButton = useRef(null);
  const Icon = provider === "apple" ? FaApple : FaGoogle;
  const providerName = provider === "apple" ? "Apple" : "Google";

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setIsClosing(true);
    closeTimer.current = window.setTimeout(onClose, CLOSE_ANIMATION_MS);
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }

      if (event.key === "Tab") {
        event.preventDefault();
        const focusable = event.currentTarget.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length < 2) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) last.focus();
        else if (!event.shiftKey && document.activeElement === last) first.focus();
        else {
          const currentIndex = Array.from(focusable).indexOf(document.activeElement);
          focusable[(currentIndex + (event.shiftKey ? -1 : 1) + focusable.length) % focusable.length].focus();
        }
      }
    };

    const dialog = document.querySelector(".social-coming-soon__dialog");
    dialog?.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(closeTimer.current);
      document.body.style.overflow = previousOverflow;
      dialog?.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [close]);

  return (
    <div
      className={`social-coming-soon__backdrop${isClosing ? " is-closing" : ""}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        className={`social-coming-soon__dialog${isClosing ? " is-closing" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="social-coming-soon-title"
        aria-describedby="social-coming-soon-message"
      >
        <button
          ref={closeButton}
          type="button"
          className="social-coming-soon__close"
          onClick={close}
          aria-label="Close dialog"
        >
          <FaTimes aria-hidden="true" />
        </button>

        <div className={`social-coming-soon__icon social-coming-soon__icon--${provider}`}>
          <Icon aria-label={`${providerName} icon`} role="img" />
        </div>
        <p className="social-coming-soon__eyebrow">VENDORA account access</p>
        <h2 id="social-coming-soon-title">Feature Coming Soon</h2>
        <p id="social-coming-soon-message" className="social-coming-soon__message">
          Google and Apple sign-in are not available yet. We&apos;re working on
          bringing you a faster and more convenient way to access your VENDORA
          account.
        </p>
        <button type="button" className="social-coming-soon__confirm" onClick={close}>
          Got it
        </button>
      </section>
    </div>
  );
};

export default SocialAuthComingSoonModal;
