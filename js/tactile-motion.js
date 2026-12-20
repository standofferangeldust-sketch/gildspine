/* ==========================================================================
   GILDSPINE — Чистый плавный скролл (Scroll Reveal) + скрытие ползунка
   ========================================================================== */
(function () {
  'use strict';

  if (window.__gildScrollInit) return;
  window.__gildScrollInit = true;

  // 1. Стили: плавный скролл, скрытие ползунка на всех страницах и плавное появление блоков
  var style = document.createElement('style');
  style.textContent = [
    'html { scroll-behavior: smooth; scrollbar-width: none; -ms-overflow-style: none; }',
    'html::-webkit-scrollbar, body::-webkit-scrollbar, *::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }',
    '.gild-reveal { opacity: 0; transform: translateY(22px); transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1); will-change: opacity, transform; }',
    '.gild-reveal.is-visible { opacity: 1; transform: translateY(0); }',
    '@media (prefers-reduced-motion: reduce) { .gild-reveal { opacity: 1 !important; transform: none !important; transition: none !important; } }'
  ].join('\n');
  document.head.appendChild(style);

  // 2. Плавное проявление секций и карточек при прокрутке
  function initScrollReveal() {
    if (!('IntersectionObserver' in window)) return;

    var selectors = 'section, article, .card, [class*="card"], .slot-card, .tariff-card';
    var elements = Array.prototype.slice.call(document.querySelectorAll(selectors));
    var viewHeight = window.innerHeight || document.documentElement.clientHeight;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    elements.forEach(function (el) {
      if (el.closest('header, nav, footer, [role="dialog"], .modal, [class*="modal"]')) return;
      var rect = el.getBoundingClientRect();
      // Не скрываем то, что уже видно на первом экране при открытии страницы
      if (rect.top < viewHeight * 0.92) return;

      el.classList.add('gild-reveal');
      observer.observe(el);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollReveal);
  } else {
    initScrollReveal();
  }
})();
