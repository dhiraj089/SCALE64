import { Component, useCallback, useEffect, useRef, useState } from 'react';
import './Scale64Intro.css';

const INTRO_STORAGE_KEY = 's64_intro_seen';
const PORTFOLIO_URL = 'https://dhirajjadhavportfolio.vercel.app/';

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export class Scale64IntroBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    markIntroSeen();
    if (typeof document !== 'undefined') {
      document.documentElement.style.overflow = '';
    }
    if (typeof this.props.onComplete === 'function') {
      this.props.onComplete();
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export default function Scale64Intro({ onComplete }) {
  const [isSkipping, setIsSkipping] = useState(false);
  const containerRef = useRef(null);
  const doneRef = useRef(false);
  const skippingRef = useRef(false);
  const mainTimerRef = useRef(null);
  const skipTimerRef = useRef(null);

  const finishIntro = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    markIntroSeen();
    if (typeof document !== 'undefined') {
      document.documentElement.style.overflow = '';
    }
    if (typeof onComplete === 'function') {
      onComplete();
    }
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    if (doneRef.current || skippingRef.current) return;
    skippingRef.current = true;
    setIsSkipping(true);
    if (mainTimerRef.current) {
      window.clearTimeout(mainTimerRef.current);
      mainTimerRef.current = null;
    }
    skipTimerRef.current = window.setTimeout(finishIntro, 350);
  }, [finishIntro]);

  useEffect(() => {
    if (doneRef.current) return undefined;

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    if (containerRef.current) {
      containerRef.current.focus({ preventScroll: true });
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const durationMs = prefersReducedMotion ? 2250 : 7100;

    mainTimerRef.current = window.setTimeout(finishIntro, durationMs);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleSkip();
        return;
      }

      if (event.key === 'Tab' && containerRef.current) {
        const focusable = containerRef.current.querySelectorAll(
          'a[href], button:not([disabled])'
        );
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !containerRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !containerRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (mainTimerRef.current) {
        window.clearTimeout(mainTimerRef.current);
        mainTimerRef.current = null;
      }
      if (skipTimerRef.current) {
        window.clearTimeout(skipTimerRef.current);
        skipTimerRef.current = null;
      }
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [finishIntro, handleSkip]);

  return (
    <div
      id="s64-intro"
      ref={containerRef}
      className={isSkipping ? 's64-skipping' : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Scale64 intro"
      tabIndex={-1}
    >
      <div className="streaks" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="streaks out" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className="stage">
        <div className="logo" aria-label="Scale64">
          <span className="a">SCALE</span>
          <span className="b">64</span>
        </div>
        <div className="ruler" aria-hidden="true" />
        <p className="tag">
          Premium 1:64 diecast models, from vintage icons to motorsport legends.
        </p>
        <p className="dev">
          Designed &amp; built with{' '}
          <span className="heart" aria-hidden="true">
            &#10084;
          </span>{' '}
          by{' '}
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <b>Dhiraj Jadhav</b>
          </a>
        </p>
      </div>

      <div className="road" aria-hidden="true">
        <div className="line" />
        <div className="dash" />
        <div className="car" aria-hidden="true">
          <svg viewBox="0 0 300 100" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M8 72 L10 58 Q18 52 52 48 L88 28 Q104 20 134 20 L176 20 Q198 22 214 38 L252 46 Q288 50 293 62 L293 72 Z"
              fill="#c8141c"
            />
            <path
              d="M96 33 Q108 26 134 26 L172 26 Q188 28 200 40 L100 42 Z"
              fill="#fdf8f3"
            />
            <path d="M148 26 L150 42" stroke="#c8141c" strokeWidth="3" />
            <path
              d="M14 62 L290 62"
              stroke="#0b1b33"
              strokeWidth="3"
              opacity=".85"
            />
            <rect x="270" y="54" width="18" height="5" rx="2" fill="#fdf8f3" />
            <rect x="9" y="56" width="10" height="5" rx="2" fill="#0b1b33" />
            <g className="wheel" style={{ transformOrigin: '72px 74px' }}>
              <circle cx="72" cy="74" r="17" fill="#0b1b33" />
              <circle cx="72" cy="74" r="9" fill="#fdf8f3" />
              <path
                d="M72 65V83M63 74H81M66 68L78 80M78 68L66 80"
                stroke="#0b1b33"
                strokeWidth="2.2"
              />
            </g>
            <g className="wheel" style={{ transformOrigin: '232px 74px' }}>
              <circle cx="232" cy="74" r="17" fill="#0b1b33" />
              <circle cx="232" cy="74" r="9" fill="#fdf8f3" />
              <path
                d="M232 65V83M223 74H241M226 68L238 80M238 68L226 80"
                stroke="#0b1b33"
                strokeWidth="2.2"
              />
            </g>
          </svg>
        </div>
      </div>

      <button
        className="skip"
        type="button"
        aria-label="Skip intro"
        onClick={handleSkip}
      >
        Skip
      </button>
      <div className="bar" aria-hidden="true" />
    </div>
  );
}
