/* 盛旺环保 · 方案 A 共享交互 v2（无外部依赖） */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 首屏入场编排 ---------- */
  var ready = function (fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  };
  ready(function () {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        document.body.classList.add('is-loaded');
      });
    });
  });

  /* ---------- 滚动进度条 ---------- */
  var progress = document.getElementById('scrollProgress');
  if (progress) {
    var onProgress = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(window.scrollY / h, 1) : 0;
      progress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };
    window.addEventListener('scroll', onProgress, { passive: true });
    window.addEventListener('resize', onProgress);
    onProgress();
  }

  /* ---------- 顶栏滚动状态 ---------- */
  var header = document.getElementById('siteHeader');
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();
  }

  /* ---------- Hero 视差（桌面 + 未开启减弱动态时） ---------- */
  var heroBgImg = document.querySelector('.hero-bg img');
  if (heroBgImg && !reduced) {
    var ticking = false;
    var onParallax = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y >= 0 && y < 1000 && window.innerWidth > 768) {
          heroBgImg.style.transform = 'translate3d(0,' + (y * 0.16).toFixed(1) + 'px,0)';
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onParallax, { passive: true });
  }

  /* ---------- 移动端抽屉菜单 ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.getElementById('mobileDrawer');
  var mask = document.getElementById('drawerMask');
  function setDrawer(open) {
    if (!drawer || !mask || !toggle) return;
    drawer.classList.toggle('is-open', open);
    mask.classList.toggle('is-open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (toggle && drawer && mask) {
    toggle.addEventListener('click', function () {
      setDrawer(!drawer.classList.contains('is-open'));
    });
    mask.addEventListener('click', function (e) {
      if (e.target === mask) setDrawer(false);
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setDrawer(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setDrawer(false);
    });
  }

  /* ---------- 滚动显现 ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if (reduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- 数字滚动（尊重 reduced-motion） ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    var runCount = function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (reduced) { el.textContent = target; return; }
      var dur = 1100;
      var t0 = null;
      var step = function (t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in window) || reduced) {
      counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ---------- 悬浮咨询条 ---------- */
  var rail = document.getElementById('floatRail');
  if (rail) {
    var onRail = function () {
      rail.classList.toggle('is-visible', window.scrollY > 420);
    };
    window.addEventListener('scroll', onRail, { passive: true });
    onRail();
    var backTop = document.getElementById('railTop');
    if (backTop) {
      backTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    }
  }

  /* ---------- 轻提示（占位信息用） ---------- */
  var tipEl = null;
  var tipTimer = null;
  window.swTip = function (msg) {
    if (!tipEl) {
      tipEl = document.createElement('div');
      tipEl.className = 'float-tip';
      tipEl.setAttribute('role', 'status');
      tipEl.style.cssText = 'position:fixed;right:24px;top:50%;transform:translateY(calc(-50% - 90px));z-index:130;background:#121417;color:#fff;font-size:13px;padding:10px 16px;border-radius:2px;box-shadow:0 12px 32px rgba(18,20,23,.3);opacity:0;transition:opacity .2s;max-width:260px;line-height:1.7;';
      document.body.appendChild(tipEl);
    }
    tipEl.textContent = msg;
    tipEl.style.opacity = '1';
    clearTimeout(tipTimer);
    tipTimer = setTimeout(function () { tipEl.style.opacity = '0'; }, 2600);
  };
  document.querySelectorAll('[data-tip]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('href') !== '#') return;
      e.preventDefault();
      window.swTip(el.getAttribute('data-tip'));
    });
  });

  /* ---------- 表单校验（联系页通用） ---------- */
  var form = document.getElementById('consultForm');
  if (form) {
    var successBox = form.querySelector('.form-success');
    var required = form.querySelectorAll('[required]');
    var validate = function (field) {
      var wrap = field.closest('.form-field');
      var ok = String(field.value || '').trim().length > 0;
      if (field.type === 'tel' && ok) ok = /^[\d\-+\s]{5,}$/.test(field.value.trim());
      if (wrap) wrap.classList.toggle('is-error', !ok);
      return ok;
    };
    required.forEach(function (f) {
      f.addEventListener('blur', function () { validate(f); });
      f.addEventListener('input', function () {
        var wrap = f.closest('.form-field');
        if (wrap && wrap.classList.contains('is-error')) validate(f);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var allOk = true;
      required.forEach(function (f) { if (!validate(f)) allOk = false; });
      if (!allOk) {
        var firstErr = form.querySelector('.form-field.is-error input, .form-field.is-error textarea, .form-field.is-error select');
        if (firstErr) firstErr.focus();
        return;
      }
      successBox.classList.add('is-visible');
      successBox.setAttribute('tabindex', '-1');
      successBox.focus();
      successBox.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      form.querySelector('button[type="submit"]').disabled = true;
    });
  }
})();
