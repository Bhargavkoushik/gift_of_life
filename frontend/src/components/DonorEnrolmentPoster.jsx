import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import teluguPoster from '../assets/donor-enrolment/donor_enrolment_telugu.jpeg';
import englishPoster from '../assets/donor-enrolment/donor-enrolment-english.jpg';

const STORAGE_KEY = 'giftOfLifeDonorPosterDismissed';

const posters = [
  {
    id: 'telugu',
    lang: 'తెలుగు (Telugu)',
    shortLang: 'తెలుగు',
    title: 'రక్తదాత నమోదు పోస్టర్ - ASN Raju Charitable Trust Blood Bank',
    src: teluguPoster,
    alt: 'ASN Raju Charitable Trust Blood Bank Voluntary Blood Donor Enrolment Poster in Telugu'
  },
  {
    id: 'english',
    lang: 'English',
    shortLang: 'English',
    title: 'Voluntary Blood Donor Enrolment Poster - ASN Raju Charitable Trust Blood Bank',
    src: englishPoster,
    alt: 'ASN Raju Charitable Trust Blood Bank Voluntary Blood Donor Enrolment Poster in English'
  }
];

export default function DonorEnrolmentPoster() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0); // 0 = Telugu, 1 = English
  const [zoom, setZoom] = useState(1); // 1x to 3x zoom level
  const thumbnailRef = useRef(null);
  const modalRef = useRef(null);

  // 1. First-visit check: open expanded poster automatically if not previously dismissed
  useEffect(() => {
    try {
      const dismissed = localStorage.getItem(STORAGE_KEY);
      if (!dismissed) {
        setIsOpen(true);
      }
    } catch (err) {
      console.warn('Storage unavailable for poster preference:', err);
    }
  }, []);

  // 2. Prevent background scrolling while modal is open
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  // 3. Reset zoom when switching images or opening/closing modal
  useEffect(() => {
    setZoom(1);
  }, [currentIndex, isOpen]);

  // 4. Carousel Navigation
  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % posters.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + posters.length) % posters.length);
  };

  // 5. Zoom actions
  const handleZoomIn = () => setZoom((prev) => Math.min(Number((prev + 0.5).toFixed(1)), 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(Number((prev - 0.5).toFixed(1)), 1));
  const handleResetZoom = () => setZoom(1);

  // 6. Closing logic: save persistent dismissal and restore focus
  const handleClose = () => {
    setIsOpen(false);
    setZoom(1);
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch (err) {
      console.warn('Failed to save dismissal to localStorage:', err);
    }
    // Restore focus to thumbnail button for accessibility
    setTimeout(() => {
      thumbnailRef.current?.focus();
    }, 50);
  };

  // 7. Keyboard Navigation (Esc to close, Left/Right arrows, Zoom +/-/0, Tab trap)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowRight' && zoom === 1) {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' && zoom === 1) {
        e.preventDefault();
        handlePrev();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomIn();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleZoomOut();
      } else if (e.key === '0') {
        e.preventDefault();
        handleResetZoom();
      } else if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, zoom]);

  // 8. Focus modal upon opening
  useEffect(() => {
    if (isOpen && modalRef.current) {
      const closeBtn = modalRef.current.querySelector('button[aria-label="Close poster viewer"]');
      if (closeBtn) {
        closeBtn.focus();
      }
    }
  }, [isOpen]);

  const currentPoster = posters[currentIndex];

  const modalOverlay = isOpen ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 bg-slate-950/80 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poster-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        ref={modalRef}
        className="relative flex flex-col items-center max-w-2xl w-full my-auto bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Control Bar */}
        <div className="w-full flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50/95 backdrop-blur-xs gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center rounded-md bg-brand-red-light px-2 py-0.5 text-xs font-bold text-brand-red uppercase tracking-wider shrink-0">
              {currentPoster.shortLang}
            </span>
            <h2 id="poster-modal-title" className="text-xs sm:text-sm font-bold text-slate-900 truncate">
              {currentPoster.title}
            </h2>
          </div>

          {/* Controls: Zoom Toolbar + Indicator + Close Button */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Zoom Controls */}
            <div className="flex items-center gap-0.5 bg-slate-200/70 border border-slate-300/70 rounded-lg p-0.5" role="toolbar" aria-label="Image Zoom">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 1}
                className="p-1 rounded text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition cursor-pointer"
                aria-label="Zoom out (-)"
                title="Zoom Out (-)"
              >
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleResetZoom}
                className="px-1.5 py-0.5 text-[11px] font-mono font-bold text-slate-700 hover:bg-white rounded transition cursor-pointer"
                aria-label="Reset zoom to 100%"
                title="Reset Zoom (0)"
              >
                {Math.round(zoom * 100)}%
              </button>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 3}
                className="p-1 rounded text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition cursor-pointer"
                aria-label="Zoom in (+)"
                title="Zoom In (+)"
              >
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            {/* Position Indicator */}
            <span
              className="text-xs font-bold text-slate-600 bg-slate-200/70 px-2 py-1 rounded-md font-mono select-none"
              aria-live="polite"
              aria-atomic="true"
            >
              {currentIndex + 1} / {posters.length}
            </span>

            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
              aria-label="Close poster viewer"
              title="Close (Esc)"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Poster Image Container with Zoom & Navigation Arrows */}
        <div
          className={`relative w-full flex items-center justify-center bg-slate-900/5 p-3 sm:p-5 max-h-[75vh] sm:max-h-[80vh] overflow-auto select-none ${
            zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
          }`}
          title={zoom > 1 ? 'Click image to reset zoom' : 'Click image to zoom in (2x)'}
        >
          {/* Previous Arrow Button (‹) */}
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 z-10 p-2 sm:p-3 rounded-full bg-white/95 hover:bg-white text-slate-800 shadow-xl border border-slate-200/90 hover:text-brand-red hover:scale-110 active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
            aria-label={`Previous poster: ${posters[(currentIndex - 1 + posters.length) % posters.length].lang}`}
            title="Previous poster (Left Arrow)"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Undistorted Poster Image with interactive zoom */}
          <div className="overflow-visible flex items-center justify-center min-w-full min-h-full">
            <img
              key={currentPoster.id}
              src={currentPoster.src}
              alt={currentPoster.alt}
              onClick={() => {
                if (zoom === 1) {
                  setZoom(2);
                } else {
                  setZoom(1);
                }
              }}
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'center center',
                transition: 'transform 0.25s cubic-bezier(0.2, 0, 0, 1)'
              }}
              className="max-h-[66vh] sm:max-h-[72vh] w-auto h-auto max-w-full object-contain rounded-lg shadow-md border border-slate-200/90 bg-white"
            />
          </div>

          {/* Next Arrow Button (›) */}
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-2 sm:right-4 z-10 p-2 sm:p-3 rounded-full bg-white/95 hover:bg-white text-slate-800 shadow-xl border border-slate-200/90 hover:text-brand-red hover:scale-110 active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
            aria-label={`Next poster: ${posters[(currentIndex + 1) % posters.length].lang}`}
            title="Next poster (Right Arrow)"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Bottom Language Switcher Bar & Instructions */}
        <div className="w-full flex items-center justify-between flex-wrap gap-2 px-4 py-2.5 border-t border-slate-200 bg-white">
          {/* Language Selection Tabs */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Poster Language Tabs">
            {posters.map((poster, index) => {
              const isActive = index === currentIndex;
              return (
                <button
                  key={poster.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setCurrentIndex(index)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red ${
                    isActive
                      ? 'bg-brand-red text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {poster.lang}
                </button>
              );
            })}
          </div>

          {/* Keyboard shortcuts helper note */}
          <div className="text-[11px] text-slate-400 hidden sm:flex items-center gap-2">
            <span>Use <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] text-slate-600 font-mono">‹</kbd> <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] text-slate-600 font-mono">›</kbd> keys</span>
            <span>•</span>
            <span>Zoom: <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] text-slate-600 font-mono">+</kbd> <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] text-slate-600 font-mono">-</kbd></span>
            <span>•</span>
            <span><kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] text-slate-600 font-mono">Esc</kbd> to close</span>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      {/* --- FLOATING CIRCULAR THUMBNAIL IN HERO AREA (Beside upper-right corner of hero content) --- */}
      <aside
        aria-label="Voluntary Blood Donor Enrolment"
        className="absolute top-2 right-2 sm:top-4 sm:right-4 md:right-8 lg:right-12 z-20 pointer-events-auto"
      >
        <button
          ref={thumbnailRef}
          type="button"
          onClick={() => {
            setCurrentIndex(0); // Reset to Telugu on manual click
            setIsOpen(true);
          }}
          className="group relative flex flex-col items-center justify-center rounded-full bg-white/95 backdrop-blur-xs p-1.5 shadow-lg ring-2 ring-brand-red/40 hover:shadow-2xl hover:scale-105 hover:ring-brand-red transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 cursor-pointer"
          aria-label="Open blood donor enrolment posters"
          title="Open blood donor enrolment posters (Bilingual Telugu & English)"
        >
          {/* Perfect Circle Thumbnail Container with increased radius */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full overflow-hidden bg-slate-100 border-2 border-slate-200/90 shadow-inner flex items-center justify-center">
            <img
              src={teluguPoster}
              alt="Blood donor enrolment poster preview"
              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-110"
            />
            {/* View badge overlay */}
            <div className="absolute inset-x-0 bottom-0 pb-1.5 pt-3 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent flex items-center justify-center">
              <span className="text-[10px] sm:text-[11px] font-bold text-white tracking-wider uppercase px-2 py-0.5 rounded-full bg-brand-red/90 shadow-sm">
                View
              </span>
            </div>
          </div>
        </button>
      </aside>

      {/* Render modal directly into document.body via Portal to escape all ancestor stacking contexts */}
      {typeof document !== 'undefined' ? createPortal(modalOverlay, document.body) : modalOverlay}
    </>
  );
}
