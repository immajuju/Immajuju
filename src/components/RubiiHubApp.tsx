import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  ACCENT_THEMES,
  ASSETS,
  CODE_TYPES,
  CodeCategoryType,
  CodeEntry,
  CodeVariable,
  CommentItem,
  CONTACT_INFO,
  CreatorUser,
  DEFAULT_MASTER_PROFILE_RAW,
  HELP_BADGES,
  INITIAL_CODES,
  INITIAL_COMMENTS,
  INITIAL_NOTIFS,
  INITIAL_REQUESTS,
  INITIAL_USERS,
  MESSAGE_TARGET_LABELS,
  NotificationItem,
  REGEX_SEARCH_SCOPE_LABELS,
  RegexRuleItem,
  RequestBoardItem,
  RequestStatusType,
  RubiiMessageTarget,
  RubiiRegexSearchScope,
  STICKER_ASSETS,
  TagItem,
} from '../data/seedData';
import {
  buildCombinedCodeBundle,
  buildDirectCodeShareLink,
  CharacterImageItem,
  ContactLinkItem,
  diagnoseAndFixRubiiCode,
  formatPartCommentedGlobalCss,
  formatSingleBoxRegex,
  generateTagRegexBackendPrompt,
  generateTwoChannelCardCode,
  MAGIC_PALETTE_PRESETS,
  MagicPalettePreset,
  ParsedMasterProfile,
  parseMasterProfileText,
  parseSingleBoxRegex,
  toFastWebp,
  validateDecorativeTagHtml,
} from '../utils/rubiiHelpers';
import {
  HtmlImportResult,
  ImportedCodeDraft,
  parseRubiiHelperHtml,
} from '../utils/htmlCodeImporter';
import {
  applyBlueprintOverrides,
  applySmartOverrides,
  BLUEPRINT_GROUPS,
  buildHueShiftColorPatch,
  shiftHexHsl,
  clearSmartOverridesLocal,
  extractBlueprintFromRawCode,
  hasCustomBlueprint,
  countActiveOverrides,
  EMPTY_SMART_OVERRIDES,
  loadSavedSmartOverrides,
  saveSmartOverridesLocal,
  scanCodeForSmartCustomize,
  SmartOverrides,
} from '../utils/smartCustomizer';
import { buildCardPrepSummary } from '../utils/rawInfoParser';
import {
  FONT_PAIR_PRESETS,
  applyFontPairingToCode,
  buildFontRulesOnlyCss,
  getFontPairPreset,
} from '../utils/fontPairings';
import { CardWizardModal } from './CardWizardModal';
import { StickerBoxBuilder } from './StickerBoxBuilder';
import {
  buildRubiiStylePackFromCodeEntry,
  downloadRubiiStylePackJson,
} from '../utils/rubiiStylePack';
import {
  createCommentDb,
  createRequestDb,
  deleteCodeDb,
  fetchHubSnapshot,
  sanitizeDbSlug,
  markAllNotifsReadDb,
  markNotifReadDb,
  publishCodeDb,
  signInWithGoogle,
  signOutAccount,
  togglePinDb,
  toggleReactionDb,
  toggleRequestVoteDb,
  updateProfileDb,
  updateRequestStatusDb,
} from '../lib/hub-db';

export interface RubiiHubProps {
  initialUser?: { id: string; email?: string | null } | null;
  initialProfile?: {
    id: string;
    display_name?: string | null;
    avatar_url?: string | null;
    badge?: string | null;
    role?: 'creator' | 'admin';
    handle?: string | null;
    bio?: string | null;
    accent?: string | null;
    emoji?: string | null;
    rules?: string[] | null;
    contacts?: Array<{ id: string; label: string; url: string }> | null;
  } | null;
  initialHash?: string;
}

interface ToastMsg {
  id: number;
  text: string;
  kind: 'ok' | 'err' | 'info';
}

const REQUEST_STATUS_MAP: Record<RequestStatusType, { t: string; i: string }> = {
  pending: { t: 'รอพิจารณา', i: '⏳' },
  doing: { t: 'กำลังทำ', i: '🪄' },
  done: { t: 'เสร็จแล้ว', i: '✓' },
};

function fillVars(str: string | undefined, vals: Record<string, string>): string {
  return String(str || '').replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vals ? vals[k] : m));
}

export function buildInlineEditHeadSnippet(enabled: boolean, includeLiveBridge = true): string {
  if (!enabled && !includeLiveBridge) return '';
  return `<style id="ju-inline-edit-css">
    /* 1. Freeze all CSS @keyframes, transitions, and smooth scrolling when paused (or when started in frozen edit mode) */
    ${enabled ? '*, *::before, *::after,' : ''}
    html.ju-paused *, html.ju-paused *::before, html.ju-paused *::after {
      animation-play-state: paused !important;
      transition: none !important;
      transition-delay: 0s !important;
      transition-duration: 0s !important;
      scroll-behavior: auto !important;
    }
    html.ju-paused, html.ju-paused body,
    html.ju-edit-active, html.ju-edit-active body {
      overflow-y: auto !important;
      overflow-x: hidden !important;
      pointer-events: auto !important;
      height: auto !important;
      min-height: 100% !important;
    }
    /* 2. Completely neutralize all card intro loaders, splash curtains, and gate overlays when paused or editing */
    ${enabled ? '.ld, #ld, .oc-loader, .pp-loader, .loader, .preloader, .intro-loader, .splash, .curtain,' : ''}
    [data-ju-loader-hide="1"],
    html.ju-paused .ld, html.ju-paused #ld, html.ju-edit-active .ld, html.ju-edit-active #ld,
    html.ju-paused .oc-loader, html.ju-paused .pp-loader, html.ju-paused .loader, html.ju-paused .preloader,
    html.ju-paused .intro-loader, html.ju-paused .splash, html.ju-paused .curtain,
    html.ju-paused [class*="loader"], html.ju-paused [id*="loader"],
    html.ju-paused [class*="preloader"], html.ju-paused [id*="preloader"],
    html.ju-paused [class*="splash"], html.ju-paused [id*="splash"],
    html.ju-paused [class*="curtain"], html.ju-paused [id*="curtain"],
    html.ju-paused [class*="intro-overlay"], html.ju-paused [class*="boot-screen"] {
      display: none !important;
      opacity: 0 !important;
      pointer-events: none !important;
      visibility: hidden !important;
      z-index: -99999 !important;
      width: 0 !important;
      height: 0 !important;
      max-height: 0 !important;
      overflow: hidden !important;
    }
    /* 3. Force reveal / scroll-triggered / fade-in elements into their final visible state when paused */
    [data-ju-force-show="1"],
    html.ju-paused .rv, html.ju-edit-active .rv,
    html.ju-paused .reveal, html.ju-edit-active .reveal,
    html.ju-paused [class*="reveal"], html.ju-paused [class*="fade"],
    html.ju-paused [data-aos], html.ju-paused [class*=" hidden-"], html.ju-paused .is-hidden {
      opacity: 1 !important;
      transform: none !important;
      filter: none !important;
      visibility: visible !important;
    }
    /* 4. Let touches/taps pierce purely decorative glass/frame/vignette overlays on iPad Safari */
    [class*="vignette"], [class*="scanline"], [class*="noise"], [class*="grain"],
    [class*="glare"], [class*="shine"], .glass-overlay, .frame-overlay, .img-overlay, .pic-overlay {
      pointer-events: none !important;
    }
    html.ju-edit-active [data-ju-ed="1"] {
      outline: 1.5px dashed rgba(217, 70, 239, 0.72) !important;
      outline-offset: 2px;
      border-radius: 6px;
      cursor: text !important;
      pointer-events: auto !important;
      -webkit-user-select: text !important;
      user-select: text !important;
    }
    [data-ju-ed="1"] {
      cursor: pointer;
      touch-action: manipulation !important;
      -webkit-tap-highlight-color: rgba(217, 70, 239, 0.22);
    }
    [data-ju-ed="1"]:hover, [data-ju-ed="1"]:focus {
      outline: 2px solid #c026d3 !important;
      background: rgba(242, 181, 206, 0.28) !important;
      border-radius: 6px;
    }
    html.ju-edit-active [data-ju-img-idx] {
      cursor: pointer !important;
      pointer-events: auto !important;
      touch-action: manipulation !important;
      -webkit-tap-highlight-color: rgba(139, 92, 246, 0.28) !important;
      outline: 2px dashed rgba(59, 130, 246, 0.75) !important;
      outline-offset: -3px !important;
    }
    .ju-ed-banner {
      position: fixed;
      top: 8px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2147483640;
      padding: 5px 13px;
      border-radius: 999px;
      font: 700 11.5px/1.3 'IBM Plex Sans Thai', sans-serif;
      color: #2c172e;
      background: linear-gradient(135deg, #f7d1e4, #dcd0f5);
      box-shadow: 0 6px 18px rgba(40, 15, 65, 0.25);
      pointer-events: none;
      white-space: nowrap;
      display: none;
    }
    html.ju-edit-active .ju-ed-banner,
    html.ju-paused .ju-ed-banner {
      display: block;
    }
    .ju-img-float-btn {
      position: fixed;
      z-index: 2147483646;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1.5px solid #ffffff;
      background: linear-gradient(135deg, #2563eb, #9333ea);
      color: #ffffff;
      font: 700 11.5px/1.2 'IBM Plex Sans Thai', sans-serif;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.42);
      cursor: pointer !important;
      pointer-events: auto !important;
      touch-action: manipulation !important;
      -webkit-user-select: none !important;
      user-select: none !important;
      -webkit-tap-highlight-color: transparent !important;
      display: none;
    }
    html.ju-edit-active .ju-img-float-btn,
    html.ju-paused .ju-img-float-btn {
      display: inline-block;
    }
    .ju-img-float-btn:active {
      transform: scale(0.94);
    }
    #ju-point-spotlight {
      position: fixed;
      z-index: 2147483644;
      pointer-events: none;
      border: 2.5px solid #ec4899;
      border-radius: 10px;
      background: rgba(236, 72, 153, 0.14);
      box-shadow: 0 0 0 4px rgba(168, 85, 247, 0.28), 0 8px 24px rgba(40, 10, 60, 0.35);
      display: none;
    }
    #ju-point-spotlight-badge {
      position: fixed;
      z-index: 2147483647;
      pointer-events: none;
      padding: 4px 10px;
      border-radius: 999px;
      background: linear-gradient(135deg, #db2777, #7c3aed);
      color: #fff;
      font: 700 11px/1.25 'IBM Plex Sans Thai', sans-serif;
      border: 1.5px solid #fff;
      box-shadow: 0 4px 14px rgba(20, 10, 40, 0.45);
      white-space: nowrap;
      max-width: 92vw;
      overflow: hidden;
      text-overflow: ellipsis;
      display: none;
    }
  </style>
  <script id="ju-inline-freeze-pre">
    (function () {
      /* Intercept card timers BEFORE any card <script> executes so Pause / Play works seamlessly */
      var origSetTimeout = window.setTimeout.bind(window);
      var origSetInterval = window.setInterval.bind(window);
      var origRAF = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : null;
      window.__juOrigSetTimeout = origSetTimeout;
      window.__juOrigSetInterval = origSetInterval;
      window.__juOrigRAF = origRAF;
      window.__juPaused = ${enabled ? 'true' : 'false'};
      window.__juEditMode = ${enabled ? 'true' : 'false'};

      if (window.__juPaused && document.documentElement) {
        document.documentElement.classList.add('ju-paused', 'ju-edit-active');
      }

      var pendingRafs = [];
      var deferredTimeouts = [];

      /* Pausable setInterval wrapper: skips ticks while paused, resumes automatically on Play */
      window.setInterval = function (fn, delay) {
        if (typeof fn !== 'function') return 0;
        var args = Array.prototype.slice.call(arguments, 2);
        return origSetInterval(function () {
          if (window.__juPaused) return;
          try { fn.apply(window, args); } catch (e) {}
        }, delay);
      };

      /* Pausable setTimeout wrapper: fast-forwards loader unlockers when paused, defers loop timers until Play */
      window.setTimeout = function (fn, delay) {
        if (typeof fn !== 'function') return 0;
        var d = Number(delay || 0);
        var src = String(fn);
        if (window.__juPaused) {
          if (d <= 60 || /loader|lock|ready|loaded|init|render|reveal|show/i.test(src)) {
            return origSetTimeout(function () {
              try { fn(); } catch (e) {}
            }, 0);
          }
          deferredTimeouts.push({ fn: fn, delay: Math.min(d, 600) });
          return 0;
        }
        return origSetTimeout(fn, delay);
      };

      /* Pausable requestAnimationFrame wrapper */
      window.requestAnimationFrame = function (cb) {
        if (typeof cb !== 'function') return 0;
        if (window.__juPaused) {
          if (pendingRafs.length < 40) pendingRafs.push(cb);
          return 0;
        }
        return origRAF ? origRAF(cb) : origSetTimeout(cb, 16);
      };

      window.__juFlushQueues = function () {
        var rafs = pendingRafs.slice();
        pendingRafs = [];
        for (var i = 0; i < rafs.length; i++) {
          (function (cb) {
            if (origRAF) origRAF(cb);
            else origSetTimeout(function () { try { cb(performance.now()); } catch (e) {} }, 16);
          })(rafs[i]);
        }
        var tms = deferredTimeouts.slice();
        deferredTimeouts = [];
        for (var j = 0; j < tms.length; j++) {
          (function (item) {
            origSetTimeout(function () { try { item.fn(); } catch (e) {} }, item.delay);
          })(tms[j]);
        }
      };

      /* Auto-trigger IntersectionObserver reveals immediately when paused */
      if (typeof window.IntersectionObserver !== 'undefined') {
        var OrigIO = window.IntersectionObserver;
        window.IntersectionObserver = function (cb, opts) {
          this._cb = cb;
          this._real = null;
          try { this._real = new OrigIO(cb, opts); } catch (e) {}
        };
        window.IntersectionObserver.prototype.observe = function (el) {
          try {
            if (window.__juPaused && typeof this._cb === 'function') {
              this._cb([{ isIntersecting: true, intersectionRatio: 1, target: el }], this);
            } else if (this._real) {
              this._real.observe(el);
            }
          } catch (e) {}
        };
        window.IntersectionObserver.prototype.unobserve = function (el) {
          try { if (this._real) this._real.unobserve(el); } catch (e) {}
        };
        window.IntersectionObserver.prototype.disconnect = function () {
          try { if (this._real) this._real.disconnect(); } catch (e) {}
        };
      }
    })();
  </script>`;
}

export function buildInlineEditSnippet(enabled: boolean, includeLiveBridge = true): string {
  if (!enabled && !includeLiveBridge) return '';
  return `<div class="ju-ed-banner" id="ju-ed-banner-el">✨ แตะ 1 ที = เล่นลูกเล่นการ์ด · แตะ 2 ที = แก้ข้อความ/รูป (หรือกดปุ่ม 🖼 เปลี่ยนรูป)</div>
  <div id="ju-point-spotlight"></div>
  <div id="ju-point-spotlight-badge"></div>
  <div id="ju-img-overlay-layer" style="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483645;"></div>
  <script id="ju-inline-edit-js">
    (function () {
      var safeTimeout = window.__juOrigSetTimeout || window.setTimeout.bind(window);
      var imgTargets = [];
      var trackedTextNodes = [];
      var currentSpotlightEl = null;
      var currentSpotlightLabel = '';

      function extractBgUrl(el) {
        if (!el || el.nodeType !== 1) return '';
        var inlineBg = (el.style && el.style.backgroundImage) || '';
        var computedBg = '';
        try {
          computedBg = window.getComputedStyle(el).backgroundImage || '';
        } catch (e) {}
        var combined = inlineBg + ' ' + computedBg;
        var m = combined.match(/url\\(\\s*["']?(https?:\\/\\/[^"')\\s]+)["']?\\s*\\)/i);
        return m ? m[1] : '';
      }

      function extractImgUrl(el) {
        if (!el || el.nodeType !== 1) return '';
        if (el.tagName === 'IMG') {
          return el.getAttribute('src') || el.getAttribute('data-src') || el.currentSrc || '';
        }
        if (el.tagName === 'IMAGE') {
          return el.getAttribute('href') || el.getAttribute('xlink:href') || '';
        }
        return '';
      }

      function isLoaderLikeEl(el) {
        var id = (el.id || '').toLowerCase();
        var cls = (typeof el.className === 'string' ? el.className : '').toLowerCase();
        return id === 'ld' || id.indexOf('loader') !== -1 || cls.indexOf('loader') !== -1 || cls.indexOf('splash') !== -1 || cls.indexOf('curtain') !== -1 || (' ' + cls + ' ').indexOf(' ld ') !== -1;
      }

      function unlockAndCleanLoaders() {
        document.documentElement.classList.remove('oc-lock', 'pp-lock', 'lock', 'loading', 'no-scroll');
        if (document.body) {
          document.body.classList.remove('oc-lock', 'pp-lock', 'lock', 'loading', 'no-scroll');
          document.body.style.setProperty('overflow-y', 'auto', 'important');
        }
        var loaders = document.querySelectorAll('.ld, #ld, .oc-loader, .pp-loader, [class*="loader"], [id*="loader"], [class*="splash"], [class*="curtain"]');
        for (var i = 0; i < loaders.length; i++) {
          loaders[i].setAttribute('data-ju-loader-hide', '1');
          loaders[i].style.setProperty('display', 'none', 'important');
          loaders[i].style.setProperty('pointer-events', 'none', 'important');
        }
        var vw = window.innerWidth || 390;
        var vh = window.innerHeight || 600;
        var allEls = document.querySelectorAll('body *');
        for (var j = 0; j < allEls.length; j++) {
          var el = allEls[j];
          if (
            el.id === 'ju-img-overlay-layer' ||
            el.id === 'ju-point-spotlight' ||
            el.id === 'ju-point-spotlight-badge' ||
            el.classList.contains('ju-ed-banner') ||
            el.classList.contains('ju-img-float-btn')
          ) continue;
          var tag = el.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEMPLATE') continue;
          try {
            var st = window.getComputedStyle(el);
            if (st.position === 'fixed' && st.display !== 'none' && st.visibility !== 'hidden') {
              var r = el.getBoundingClientRect();
              if (r.width >= vw * 0.72 && r.height >= vh * 0.65) {
                el.setAttribute('data-ju-loader-hide', '1');
                continue;
              }
            }
            if (st.display !== 'none' && !isLoaderLikeEl(el) && el.getAttribute('data-ju-loader-hide') !== '1') {
              if (parseFloat(st.opacity) < 0.05 || st.visibility === 'hidden') {
                el.setAttribute('data-ju-force-show', '1');
              }
            }
          } catch (e) {}
        }
      }

      function setPausedState(paused, enableEditOverlay) {
        window.__juPaused = !!paused;
        if (typeof enableEditOverlay === 'boolean') {
          window.__juEditMode = enableEditOverlay;
        } else if (paused) {
          window.__juEditMode = true;
        }
        var root = document.documentElement;
        if (root) {
          root.classList.toggle('ju-paused', !!paused);
          root.classList.toggle('ju-edit-active', !!window.__juEditMode);
        }
        if (paused) {
          unlockAndCleanLoaders();
        }
        try {
          if (typeof document.getAnimations === 'function') {
            var anims = document.getAnimations();
            for (var i = 0; i < anims.length; i++) {
              try {
                if (paused) anims[i].pause();
                else anims[i].play();
              } catch (e) {}
            }
          }
        } catch (e) {}
        if (!paused && typeof window.__juFlushQueues === 'function') {
          window.__juFlushQueues();
        }
        placeImageButtons();
        updateSpotlightPosition();
        window.parent.postMessage({
          type: 'immajuju-playback-state',
          paused: !!window.__juPaused,
          editMode: !!window.__juEditMode
        }, '*');
      }

      function clearTempOpenedAncestors(keepAncestorSet) {
        var opened = document.querySelectorAll('[data-ju-temp-open="1"]');
        for (var i = 0; i < opened.length; i++) {
          var node = opened[i];
          if (keepAncestorSet && keepAncestorSet.indexOf(node) !== -1) continue;
          node.removeAttribute('data-ju-temp-open');
          node.style.removeProperty('display');
          node.style.removeProperty('visibility');
          node.style.removeProperty('opacity');
          node.style.removeProperty('max-height');
          node.style.removeProperty('pointer-events');
        }
      }

      function revealElementAncestors(targetEl) {
        if (!targetEl || targetEl.nodeType !== 1) return;
        unlockAndCleanLoaders();
        var chain = [];
        var curr = targetEl;
        while (curr && curr.nodeType === 1 && curr !== document.body && curr !== document.documentElement) {
          chain.push(curr);
          curr = curr.parentElement;
        }
        clearTempOpenedAncestors(chain);

        for (var i = chain.length - 1; i >= 0; i--) {
          var node = chain[i];
          var cls = typeof node.className === 'string' ? node.className : '';
          var parent = node.parentElement;
          /* 1. If node is an inactive carousel/gallery slide or tab panel, activate it and deactivate sibling slides */
          if (parent && (/slide|carousel-item|tab-pane|page-pane/i.test(cls) || parent.querySelector(':scope > .is-active, :scope > .active'))) {
            var sibs = parent.children;
            var hasActiveSib = false;
            for (var s = 0; s < sibs.length; s++) {
              if (sibs[s] !== node && (sibs[s].classList.contains('is-active') || sibs[s].classList.contains('active'))) {
                hasActiveSib = true;
                break;
              }
            }
            if (hasActiveSib || /slide/i.test(cls)) {
              for (var k = 0; k < sibs.length; k++) {
                if (sibs[k] === node) {
                  sibs[k].classList.add('is-active', 'active');
                } else if (/slide|pane|page/i.test(String(sibs[k].className || '')) || sibs[k].classList.contains('is-active')) {
                  sibs[k].classList.remove('is-active', 'active');
                }
              }
            }
          }
          /* 2. If node is still hidden (e.g. secret drawer, spoiler box, collapsed accordion), temporarily force it visible */
          try {
            var cs = window.getComputedStyle(node);
            if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.08 || cs.maxHeight === '0px') {
              node.setAttribute('data-ju-temp-open', '1');
              node.style.setProperty('display', 'block', 'important');
              node.style.setProperty('visibility', 'visible', 'important');
              node.style.setProperty('opacity', '1', 'important');
              node.style.setProperty('max-height', '2000px', 'important');
              node.style.setProperty('pointer-events', 'auto', 'important');
            }
          } catch (e) {}
        }
      }

      function clearSpotlight() {
        currentSpotlightEl = null;
        currentSpotlightLabel = '';
        var box = document.getElementById('ju-point-spotlight');
        var badge = document.getElementById('ju-point-spotlight-badge');
        if (box) box.style.display = 'none';
        if (badge) badge.style.display = 'none';
      }

      function updateSpotlightPosition() {
        var box = document.getElementById('ju-point-spotlight');
        var badge = document.getElementById('ju-point-spotlight-badge');
        if (!box || !badge) return;
        if (!currentSpotlightEl || !document.body.contains(currentSpotlightEl)) {
          box.style.display = 'none';
          badge.style.display = 'none';
          return;
        }
        var r = currentSpotlightEl.getBoundingClientRect();
        if (r.width < 4 || r.height < 4) {
          box.style.display = 'none';
          badge.style.display = 'none';
          return;
        }
        var pad = 5;
        var left = Math.max(2, Math.round(r.left - pad));
        var top = Math.max(2, Math.round(r.top - pad));
        var width = Math.min(window.innerWidth - left - 2, Math.round(r.width + pad * 2));
        var height = Math.round(r.height + pad * 2);
        box.style.display = 'block';
        box.style.left = left + 'px';
        box.style.top = top + 'px';
        box.style.width = Math.max(24, width) + 'px';
        box.style.height = Math.max(20, height) + 'px';

        if (currentSpotlightLabel) {
          badge.textContent = currentSpotlightLabel;
          badge.style.display = 'block';
          var badgeTop = top - 28;
          if (badgeTop < 38) badgeTop = Math.min(window.innerHeight - 28, top + height + 4);
          badge.style.left = Math.max(6, Math.min(window.innerWidth - 220, left)) + 'px';
          badge.style.top = badgeTop + 'px';
        } else {
          badge.style.display = 'none';
        }
      }

      function showSpotlight(targetEl, labelText) {
        if (!targetEl) return;
        revealElementAncestors(targetEl);
        currentSpotlightEl = targetEl;
        currentSpotlightLabel = labelText || '';
        try {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        } catch (e) {
          try { targetEl.scrollIntoView(); } catch (e2) {}
        }
        updateSpotlightPosition();
        placeImageButtons();
        safeTimeout(function () {
          updateSpotlightPosition();
          placeImageButtons();
        }, 90);
        safeTimeout(function () {
          updateSpotlightPosition();
          placeImageButtons();
        }, 280);
      }

      function notifyPickImage(targetIdx) {
        var item = imgTargets[targetIdx];
        if (!item || !item.url) return;
        setPausedState(true, true);
        showSpotlight(item.el, '🖼 รูปที่ #' + (targetIdx + 1));
        window.parent.postMessage({
          type: 'immajuju-inline-pick-image',
          seedUrl: item.seedUrl || item.url,
          oldUrl: item.url,
          index: targetIdx
        }, '*');
      }

      function scanImageTargets() {
        var prevSeedsByEl = [];
        for (var p = 0; p < imgTargets.length; p++) {
          prevSeedsByEl.push({ el: imgTargets[p].el, seedUrl: imgTargets[p].seedUrl });
        }
        imgTargets = [];
        var seenEls = [];
        var all = document.querySelectorAll('body *');
        for (var i = 0; i < all.length; i++) {
          var el = all[i];
          if (
            el.id === 'ju-img-overlay-layer' ||
            el.id === 'ju-point-spotlight' ||
            el.id === 'ju-point-spotlight-badge' ||
            el.classList.contains('ju-ed-banner') ||
            el.classList.contains('ju-img-float-btn')
          ) continue;

          var url = '';
          var kind = '';
          var directImg = extractImgUrl(el);
          if (directImg && /^https?:\\/\\//i.test(directImg)) {
            url = directImg;
            kind = 'img';
          } else {
            var bgUrl = extractBgUrl(el);
            if (bgUrl && /^https?:\\/\\//i.test(bgUrl)) {
              url = bgUrl;
              kind = 'bg';
            }
          }
          if (!url) continue;
          if (seenEls.indexOf(el) !== -1) continue;
          seenEls.push(el);
          var idx = imgTargets.length;
          el.setAttribute('data-ju-img-idx', String(idx));
          var existingSeed = el.getAttribute('data-ju-seed-url') || '';
          if (!existingSeed) {
            for (var m = 0; m < prevSeedsByEl.length; m++) {
              if (prevSeedsByEl[m].el === el && prevSeedsByEl[m].seedUrl) {
                existingSeed = prevSeedsByEl[m].seedUrl;
                break;
              }
            }
          }
          if (!existingSeed) {
            existingSeed = url;
            el.setAttribute('data-ju-seed-url', url);
          }
          imgTargets.push({ el: el, kind: kind, url: url, seedUrl: existingSeed });

          /* Neutralize non-text overlay children/siblings that cover this image on iPad Safari */
          var parent = el.parentElement;
          if (parent && parent !== document.body) {
            var parentStyle = window.getComputedStyle(parent);
            if (parentStyle.position === 'static') {
              parent.style.position = 'relative';
            }
            var siblings = parent.children;
            for (var s = 0; s < siblings.length; s++) {
              var sib = siblings[s];
              if (sib === el || sib.tagName === 'BUTTON' || sib.tagName === 'A' || sib.tagName === 'INPUT') continue;
              var sibTxt = (sib.textContent || '').trim();
              var sibHasImg = sib.tagName === 'IMG' || sib.querySelector('img, button, a, input, [data-ju-ed="1"]');
              if (!sibTxt && !sibHasImg) {
                sib.style.setProperty('pointer-events', 'none', 'important');
              }
            }
          }
        }
      }

      function placeImageButtons() {
        var layer = document.getElementById('ju-img-overlay-layer');
        if (!layer) return;
        scanImageTargets();
        layer.innerHTML = '';
        var placedCoords = [];
        for (var i = 0; i < imgTargets.length; i++) {
          var item = imgTargets[i];
          var rect = item.el.getBoundingClientRect();
          if (rect.width < 22 || rect.height < 22) continue;
          if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) continue;

          var leftPx = Math.max(6, Math.min(window.innerWidth - 135, Math.round(rect.left + 6)));
          var topPx = Math.max(40, Math.min(window.innerHeight - 36, Math.round(rect.top + 6)));
          for (var p = 0; p < placedCoords.length; p++) {
            if (Math.abs(placedCoords[p].x - leftPx) < 70 && Math.abs(placedCoords[p].y - topPx) < 28) {
              topPx = Math.min(window.innerHeight - 36, topPx + 30);
            }
          }
          placedCoords.push({ x: leftPx, y: topPx });

          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ju-img-float-btn';
          btn.setAttribute('data-ju-btn-idx', String(i));
          btn.textContent = '🖼 เปลี่ยนรูป #' + (i + 1);
          btn.style.left = leftPx + 'px';
          btn.style.top = topPx + 'px';

          (function (targetIdx) {
            var handleTrigger = function (ev) {
              ev.preventDefault();
              ev.stopPropagation();
              notifyPickImage(targetIdx);
            };
            btn.addEventListener('touchend', handleTrigger, { passive: false, capture: true });
            btn.addEventListener('click', handleTrigger, true);
          })(i);

          layer.appendChild(btn);
        }
      }

      /* iPad Safari Overlay-Piercing Image Tap Detector (elementsFromPoint + bounding rect hit-test) */
      var touchStartPt = null;
      document.addEventListener('touchstart', function (ev) {
        if (ev.touches && ev.touches.length === 1) {
          touchStartPt = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, t: Date.now() };
        } else {
          touchStartPt = null;
        }
      }, { passive: true, capture: true });

      function tryPierceImageTap(clientX, clientY, rawTarget, ev) {
        if (!rawTarget || rawTarget.nodeType !== 1) return false;
        /* 1. If tapped directly on floating button, let button handler fire */
        var btnEl = rawTarget.closest ? rawTarget.closest('.ju-img-float-btn') : null;
        if (btnEl) {
          var bIdx = Number(btnEl.getAttribute('data-ju-btn-idx'));
          if (!isNaN(bIdx)) {
            if (ev) { ev.preventDefault(); ev.stopPropagation(); }
            notifyPickImage(bIdx);
            return true;
          }
        }
        /* Only intercept direct image body taps when paused or in edit mode so normal card buttons/tabs work */
        if (!window.__juEditMode && !window.__juPaused) return false;
        /* 2. If tapped on editable text or interactive tab/button control, let text/tab click work */
        if (rawTarget.closest && rawTarget.closest('[data-ju-ed="1"], [contenteditable="true"], button:not(.ju-img-float-btn), input, textarea, select')) {
          return false;
        }
        /* 3. Pierce through overlays using document.elementsFromPoint */
        if (typeof document.elementsFromPoint === 'function') {
          var stack = document.elementsFromPoint(clientX, clientY) || [];
          for (var s = 0; s < stack.length; s++) {
            var node = stack[s];
            if (node && node.getAttribute && node.getAttribute('data-ju-img-idx') !== null) {
              var hitIdx = Number(node.getAttribute('data-ju-img-idx'));
              if (!isNaN(hitIdx) && imgTargets[hitIdx]) {
                var nowImg = Date.now();
                if (window.__juLastImgIdx === hitIdx && (nowImg - (window.__juLastImgTap || 0)) <= 420) {
                  window.__juLastImgTap = 0;
                  window.__juLastImgIdx = -1;
                  if (ev) { ev.preventDefault(); ev.stopPropagation(); }
                  notifyPickImage(hitIdx);
                  return true;
                }
                window.__juLastImgTap = nowImg;
                window.__juLastImgIdx = hitIdx;
                return false;
              }
            }
          }
        }
        /* 4. Fallback geometry hit-test against registered image bounding boxes on iPad Safari (double-tap to edit, 1-tap keeps card gimmick) */
        var bestIdx = -1;
        var smallestArea = Infinity;
        for (var i = 0; i < imgTargets.length; i++) {
          var r = imgTargets[i].el.getBoundingClientRect();
          if (r.width < 22 || r.height < 22) continue;
          if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
            var area = r.width * r.height;
            if (area < smallestArea) {
              smallestArea = area;
              bestIdx = i;
            }
          }
        }
        if (bestIdx !== -1) {
          var nowGeo = Date.now();
          if (window.__juLastImgIdx === bestIdx && (nowGeo - (window.__juLastImgTap || 0)) <= 420) {
            window.__juLastImgTap = 0;
            window.__juLastImgIdx = -1;
            if (ev) { ev.preventDefault(); ev.stopPropagation(); }
            notifyPickImage(bestIdx);
            return true;
          }
          window.__juLastImgTap = nowGeo;
          window.__juLastImgIdx = bestIdx;
          return false;
        }
        return false;
      }

      document.addEventListener('touchend', function (ev) {
        if (!touchStartPt || !ev.changedTouches || ev.changedTouches.length === 0) return;
        var touch = ev.changedTouches[0];
        var dx = touch.clientX - touchStartPt.x;
        var dy = touch.clientY - touchStartPt.y;
        var dt = Date.now() - touchStartPt.t;
        touchStartPt = null;
        if (Math.hypot(dx, dy) < 14 && dt < 650) {
          tryPierceImageTap(touch.clientX, touch.clientY, ev.target, ev);
        }
      }, { passive: false, capture: true });

      document.addEventListener('click', function (ev) {
        if (tryPierceImageTap(ev.clientX, ev.clientY, ev.target, ev)) {
          return;
        }
        safeTimeout(function () {
          placeImageButtons();
          updateSpotlightPosition();
        }, 60);
      }, true);

      function applyTextToDom(seedText, oldText, newText) {
        if (typeof newText !== 'string') return;
        var sTxt = typeof seedText === 'string' ? seedText.trim() : '';
        var oTxt = typeof oldText === 'string' ? oldText.trim() : '';
        var allEd = document.querySelectorAll('[data-ju-ed="1"]');
        for (var k = 0; k < allEd.length; k++) {
          var el = allEd[k];
          var elSeed = (el.getAttribute('data-ju-seed') || '').trim();
          var elOrig = (el.getAttribute('data-ju-orig') || '').trim();
          var elCur = (el.textContent || '').trim();
          if (
            (sTxt && elSeed === sTxt) ||
            (oTxt && (elOrig === oTxt || elCur === oTxt))
          ) {
            el.textContent = newText;
            el.setAttribute('data-ju-orig', newText);
          } else if (sTxt && sTxt.length >= 2 && elSeed.indexOf(sTxt) !== -1) {
            var baseStr = elCur;
            if (oTxt && baseStr.indexOf(oTxt) !== -1) {
              el.textContent = baseStr.split(oTxt).join(newText);
              el.setAttribute('data-ju-orig', el.textContent);
            } else if (baseStr.indexOf(sTxt) !== -1) {
              el.textContent = baseStr.split(sTxt).join(newText);
              el.setAttribute('data-ju-orig', el.textContent);
            }
          }
        }
        for (var t = 0; t < trackedTextNodes.length; t++) {
          var item = trackedTextNodes[t];
          if (!item || !item.node || !item.seed) continue;
          if (item.node.parentElement && item.node.parentElement.getAttribute('data-ju-ed') === '1') continue;
          if (sTxt && sTxt.length >= 2 && item.seed.indexOf(sTxt) !== -1) {
            var curVal = item.node.nodeValue || '';
            if (oTxt && curVal.indexOf(oTxt) !== -1) {
              item.node.nodeValue = curVal.split(oTxt).join(newText);
            } else if (curVal.indexOf(sTxt) !== -1) {
              item.node.nodeValue = curVal.split(sTxt).join(newText);
            }
          }
        }
        updateSpotlightPosition();
      }

      function applyImageToDom(seedUrl, oldUrl, newUrl) {
        if (!newUrl) return;
        scanImageTargets();
        for (var i = 0; i < imgTargets.length; i++) {
          var it = imgTargets[i];
          if ((seedUrl && it.seedUrl === seedUrl) || (oldUrl && it.url === oldUrl) || (seedUrl && it.url === seedUrl)) {
            if (it.kind === 'img') {
              it.el.setAttribute('src', newUrl);
              if (it.el.hasAttribute('data-src')) {
                it.el.setAttribute('data-src', newUrl);
              }
            } else {
              it.el.style.setProperty('background-image', 'url("' + newUrl + '")', 'important');
            }
            it.url = newUrl;
          }
        }
        var allImgs = document.querySelectorAll('img');
        for (var j = 0; j < allImgs.length; j++) {
          var curSrc = allImgs[j].getAttribute('src') || '';
          var seedAttr = allImgs[j].getAttribute('data-ju-seed-url') || '';
          if ((oldUrl && curSrc === oldUrl) || (seedUrl && (curSrc === seedUrl || seedAttr === seedUrl))) {
            allImgs[j].setAttribute('src', newUrl);
          }
        }
        placeImageButtons();
        updateSpotlightPosition();
      }

      function findElementForPoint(kind, seedVal, currentVal, fallbackIdx) {
        if (kind === 'image') {
          scanImageTargets();
          for (var i = 0; i < imgTargets.length; i++) {
            if ((seedVal && imgTargets[i].seedUrl === seedVal) || (currentVal && imgTargets[i].url === currentVal) || (seedVal && imgTargets[i].url === seedVal)) {
              return imgTargets[i].el;
            }
          }
          if (typeof fallbackIdx === 'number' && imgTargets[fallbackIdx]) {
            return imgTargets[fallbackIdx].el;
          }
          return null;
        }
        var sTxt = (seedVal || '').trim();
        var cTxt = (currentVal || '').trim();
        var allEd = document.querySelectorAll('[data-ju-ed="1"]');
        for (var k = 0; k < allEd.length; k++) {
          var el = allEd[k];
          var elSeed = (el.getAttribute('data-ju-seed') || '').trim();
          var elOrig = (el.getAttribute('data-ju-orig') || '').trim();
          var elCur = (el.textContent || '').trim();
          if ((sTxt && elSeed === sTxt) || (cTxt && (elOrig === cTxt || elCur === cTxt))) {
            return el;
          }
        }
        for (var m = 0; m < allEd.length; m++) {
          var el2 = allEd[m];
          var elSeed2 = (el2.getAttribute('data-ju-seed') || '').trim();
          var elCur2 = (el2.textContent || '').trim();
          if ((sTxt && sTxt.length >= 2 && elSeed2.indexOf(sTxt) !== -1) || (cTxt && cTxt.length >= 2 && elCur2.indexOf(cTxt) !== -1)) {
            return el2;
          }
        }
        return null;
      }

      function initJuInline() {
        if (window.__juPaused) {
          unlockAndCleanLoaders();
        }
        var skipTags = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, SVG: 1, PATH: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, IMG: 1 };
        var els = document.querySelectorAll('body *');
        for (var i = 0; i < els.length; i++) {
          var el = els[i];
          if (
            skipTags[el.tagName] ||
            el.classList.contains('ju-ed-banner') ||
            el.id === 'ju-img-overlay-layer' ||
            el.id === 'ju-point-spotlight' ||
            el.id === 'ju-point-spotlight-badge' ||
            el.classList.contains('ju-img-float-btn')
          ) continue;
          var hasElChild = false;
          for (var c = 0; c < el.childNodes.length; c++) {
            if (el.childNodes[c].nodeType === 1 && el.childNodes[c].tagName !== 'BR') { hasElChild = true; break; }
          }
          var txt = (el.textContent || '').trim();
          if (!hasElChild && txt.length >= 1 && txt.length <= 260) {
            el.setAttribute('data-ju-ed', '1');
            if (!el.getAttribute('data-ju-seed')) {
              el.setAttribute('data-ju-seed', txt);
            }
            if (!el.getAttribute('data-ju-orig')) {
              el.setAttribute('data-ju-orig', txt);
            }
            el.addEventListener('click', function (ev) {
              if (this.getAttribute('contenteditable') === 'true') {
                return;
              }
              var nowTap = Date.now();
              var isDoubleTap = (window.__juLastTextEl === this && (nowTap - (window.__juLastTextTap || 0)) <= 420);
              if (!isDoubleTap) {
                /* 1st tap: let the card's own interactive gimmick (flip, tab, drawer, toggle) run normally! */
                window.__juLastTextEl = this;
                window.__juLastTextTap = nowTap;
                return;
              }
              /* 2nd tap within 420ms: open inline text editor */
              window.__juLastTextEl = null;
              window.__juLastTextTap = 0;
              ev.preventDefault();
              ev.stopPropagation();
              setPausedState(true, true);
              showSpotlight(this, '💬 กำลังแก้ข้อความจุดนี้');
              window.parent.postMessage({
                type: 'immajuju-focus-point',
                kind: 'text',
                seedVal: this.getAttribute('data-ju-seed') || '',
                currentVal: (this.textContent || '').trim()
              }, '*');
              this.setAttribute('contenteditable', 'true');
              this.focus();
            }, true);
            el.addEventListener('keydown', function (ev) {
              if (ev.key === 'Enter' && !ev.shiftKey) {
                ev.preventDefault();
                this.blur();
              }
            });
            el.addEventListener('blur', function () {
              this.removeAttribute('contenteditable');
              var seed = this.getAttribute('data-ju-seed') || '';
              var prev = this.getAttribute('data-ju-orig') || '';
              var next = (this.textContent || '').trim();
              if (next && next !== prev) {
                this.setAttribute('data-ju-orig', next);
                var allEd = document.querySelectorAll('[data-ju-ed="1"]');
                for (var k = 0; k < allEd.length; k++) {
                  if (
                    allEd[k] !== this &&
                    (allEd[k].getAttribute('data-ju-orig') === prev ||
                      (seed && allEd[k].getAttribute('data-ju-seed') === seed) ||
                      (allEd[k].textContent || '').trim() === prev)
                  ) {
                    allEd[k].textContent = next;
                    allEd[k].setAttribute('data-ju-orig', next);
                  }
                }
                window.parent.postMessage({
                  type: 'immajuju-inline-edit',
                  kind: 'text',
                  seedText: seed,
                  oldText: prev,
                  newText: next
                }, '*');
              }
            });
          }
        }

        /* Also index composite text nodes (e.g. buttons/paragraphs with mixed text) */
        trackedTextNodes = [];
        if (typeof document.createTreeWalker === 'function' && document.body) {
          var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
          var tn = walker.nextNode();
          while (tn) {
            var pEl = tn.parentElement;
            if (
              pEl &&
              !skipTags[pEl.tagName] &&
              !pEl.classList.contains('ju-ed-banner') &&
              pEl.id !== 'ju-point-spotlight-badge' &&
              (tn.nodeValue || '').trim().length >= 2
            ) {
              trackedTextNodes.push({ node: tn, seed: tn.nodeValue || '' });
            }
            tn = walker.nextNode();
          }
        }

        placeImageButtons();
        safeTimeout(placeImageButtons, 250);
        window.addEventListener('resize', function () {
          placeImageButtons();
          updateSpotlightPosition();
        });
        window.addEventListener('scroll', function () {
          placeImageButtons();
          updateSpotlightPosition();
        }, true);
      }

      /* Receive live playback controls, point spotlighting, image, text & color-wheel updates WITHOUT reloading the iframe! */
      window.addEventListener('message', function (ev) {
        var d = ev.data;
        if (!d || typeof d !== 'object') return;
        if (d.type === 'immajuju-playback') {
          if (d.action === 'pause') {
            setPausedState(true, true);
          } else if (d.action === 'play') {
            clearSpotlight();
            clearTempOpenedAncestors([]);
            setPausedState(false, false);
          } else if (d.action === 'toggle') {
            if (window.__juPaused) {
              clearSpotlight();
              clearTempOpenedAncestors([]);
              setPausedState(false, false);
            } else {
              setPausedState(true, true);
            }
          } else if (d.action === 'rewind') {
            setPausedState(true, true);
            try {
              if (typeof document.getAnimations === 'function') {
                var anims = document.getAnimations();
                for (var a = 0; a < anims.length; a++) {
                  try {
                    var curT = Number(anims[a].currentTime) || 0;
                    anims[a].currentTime = Math.max(0, curT - 1200);
                    anims[a].pause();
                  } catch (e) {}
                }
              }
            } catch (e) {}
          }
        } else if (d.type === 'immajuju-set-edit-mode') {
          setPausedState(!!d.paused, !!d.enabled);
          if (!d.enabled) {
            clearSpotlight();
            clearTempOpenedAncestors([]);
          }
        } else if (d.type === 'immajuju-spotlight-point') {
          if (d.pauseOnInspect !== false) {
            setPausedState(true, true);
          }
          var targetEl = findElementForPoint(d.kind, d.seedVal, d.currentVal, d.imgIndex);
          if (targetEl) {
            showSpotlight(targetEl, d.label || '📍 จุดที่กำลังแก้ไข');
          }
        } else if (d.type === 'immajuju-clear-spotlight') {
          clearSpotlight();
          clearTempOpenedAncestors([]);
        } else if (d.type === 'immajuju-apply-image' && (d.oldUrl || d.seedUrl) && d.newUrl) {
          applyImageToDom(d.seedUrl, d.oldUrl, d.newUrl);
        } else if (d.type === 'immajuju-apply-text' && (d.oldText || d.seedText) && typeof d.newText === 'string') {
          applyTextToDom(d.seedText, d.oldText, d.newText);
        } else if (d.type === 'immajuju-apply-batch') {
          if (Array.isArray(d.texts)) {
            for (var t = 0; t < d.texts.length; t++) {
              var tx = d.texts[t];
              if (tx) applyTextToDom(tx.seedText, tx.oldText, tx.newText);
            }
          }
          if (Array.isArray(d.images)) {
            for (var m = 0; m < d.images.length; m++) {
              var im = d.images[m];
              if (im) applyImageToDom(im.seedUrl, im.oldUrl, im.newUrl);
            }
          }
        } else if (d.type === 'immajuju-apply-filter') {
          var hue = Number(d.hue || 0);
          var sat = 100 + Number(d.sat || 0);
          document.documentElement.style.filter = (hue === 0 && sat === 100)
            ? ''
            : 'hue-rotate(' + hue + 'deg) saturate(' + sat + '%)';
        } else if (d.type === 'immajuju-apply-font') {
          var prevLink = document.getElementById('ju-live-font-link');
          var prevStyle = document.getElementById('ju-live-font-style');
          var bakedStyle = document.getElementById('ju-font-pair');
          if (!d.googleFontsUrl || !d.cssRules) {
            if (prevLink) prevLink.remove();
            if (prevStyle) prevStyle.remove();
            if (bakedStyle) bakedStyle.remove();
          } else {
            if (bakedStyle) bakedStyle.remove();
            if (!prevLink) {
              prevLink = document.createElement('link');
              prevLink.id = 'ju-live-font-link';
              prevLink.rel = 'stylesheet';
              (document.head || document.documentElement).appendChild(prevLink);
            }
            if (prevLink.getAttribute('href') !== d.googleFontsUrl) {
              prevLink.setAttribute('href', d.googleFontsUrl);
            }
            if (!prevStyle) {
              prevStyle = document.createElement('style');
              prevStyle.id = 'ju-live-font-style';
              (document.head || document.documentElement).appendChild(prevStyle);
            }
            prevStyle.textContent = d.cssRules;
          }
          safeTimeout(function () {
            placeImageButtons();
            updateSpotlightPosition();
          }, 180);
        }
      });

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initJuInline);
      } else {
        safeTimeout(initJuInline, 20);
      }
    })();
  </script>`;
}

export function buildPreviewSrcDoc(
  code: CodeEntry,
  vals: Record<string, string>,
  bg: 'dark' | 'light' = 'dark',
  simUser = 'คุณ',
  simChar = 'Kael',
  inlineEdit = false,
  includeLiveBridge = true
): string {
  const isDark = bg === 'dark';
  let bodyContent = '';

  if (code.type === 'card') {
    const cleanCss = fillVars(code.css || '', vals).replace(/<\/?style[^>]*>/gi, '');
    const htmlPart = fillVars(code.html || '', vals)
      .replace(/\{\{user\}\}/g, simUser)
      .replace(/\{\{char\}\}/g, simChar);
    bodyContent = `<style>${cleanCss}</style>${htmlPart}`;
  } else if (code.type === 'status_single') {
    let h = fillVars(code.html || '', vals);
    for (const [k, v] of Object.entries(code.fillers || {})) {
      h = h.split(k).join(v);
    }
    bodyContent = h.replace(/\{\{user\}\}/g, simUser).replace(/\{\{char\}\}/g, simChar);
  } else {
    let t = fillVars(code.sample || '', vals)
      .replace(/\{\{char\}\}/g, simChar)
      .replace(/\{\{user\}\}/g, simUser);

    // 1) Apply Regex rules first
    for (const r of code.rules || []) {
      const exprStr = r.expression || formatSingleBoxRegex(r.find, r.flags || 'g');
      const parsed = parseSingleBoxRegex(exprStr);
      if (!parsed.valid || !parsed.find) continue;
      try {
        const re = new RegExp(parsed.find, parsed.flags || 'g');
        t = t.replace(re, fillVars(r.replace ?? '', vals));
      } catch {
        // ignore invalid regex during typing
      }
    }

    // 2) Apply any Decorative Tags (<tagName>...</tagName>) that still remain in the sample text
    for (const tg of code.tags || []) {
      const cleanName = (tg.name || '').trim().replace(/^<|>$/g, '');
      if (!cleanName || !tg.html || !tg.html.includes('$1')) continue;
      try {
        const escaped = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const tagRe = new RegExp(`<${escaped}>([\\s\\S]*?)<\\/${escaped}>`, 'gi');
        t = t.replace(tagRe, fillVars(tg.html, vals));
      } catch {
        // ignore invalid tag name during typing
      }
    }

    const cleanCss = fillVars(code.css || '', vals).replace(/<\/?style[^>]*>/gi, '');
    bodyContent = `<style>${cleanCss}</style><div class="chat">${t.replace(/\n/g, '<br>')}</div>`;
  }

  const headFreeze = buildInlineEditHeadSnippet(inlineEdit, includeLiveBridge);
  const bodyInline = buildInlineEditSnippet(inlineEdit, includeLiveBridge);

  if (code.type === 'card') {
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">${headFreeze}<style>*,*::before,*::after{box-sizing:border-box}html,body{margin:0;padding:0;width:100%;max-width:100%;min-height:100%;overflow-x:hidden;background:${
      isDark ? '#160c1f' : '#fff8fc'
    };color:${
      isDark ? '#f6eaf5' : '#3a1d4a'
    };font-family:'IBM Plex Sans Thai',sans-serif}</style></head><body>${bodyContent}${bodyInline}</body></html>`;
  }

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">${headFreeze}<style>*,*::before,*::after{box-sizing:border-box}html,body{margin:0;padding:0;width:100%;max-width:100%;min-height:100%;overflow-x:hidden}body{display:flex;align-items:flex-start;justify-content:center;padding:12px;background:${
    isDark
      ? 'radial-gradient(circle at 30% 10%,#3b1f4f,#160c1f 75%)'
      : 'radial-gradient(circle at 30% 10%,#fff,#f3e2ea 82%)'
  };color:${
    isDark ? '#f6eaf5' : '#3a1d4a'
  };font-family:'IBM Plex Sans Thai',sans-serif}.chat{width:100%;max-width:440px;padding:14px 16px;border-radius:18px;background:${
    isDark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.88)'
  };line-height:1.75;font-size:14px;border:1px solid ${
    isDark ? 'rgba(255,255,255,.14)' : '#ead6e3'
  }}</style></head><body>${bodyContent}${bodyInline}</body></html>`;
}

function fmtDate(ts: number): string {
  return new Date(ts).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function timeAgo(ts: number): string {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'เมื่อกี้';
  if (m < 60) return `${m} นาทีที่แล้ว`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ชม.ที่แล้ว`;
  return `${Math.round(h / 24)} วันที่แล้ว`;
}


interface LazyLiveCoverProps {
  code: CodeEntry;
  vars: Record<string, string>;
  themeMode: 'light' | 'dark';
  simUser: string;
  simChar: string;
  title: string;
  typeIcon: string;
}

const LazyLiveCover = React.memo(function LazyLiveCover({
  code,
  vars,
  themeMode,
  simUser,
  simChar,
  title,
  typeIcon,
}: LazyLiveCoverProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(entry.isIntersecting);
      },
      { rootMargin: '240px 0px', threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const srcDoc = useMemo(() => {
    if (!inView) return '';
    return buildPreviewSrcDoc(code, vars, themeMode, simUser, simChar);
  }, [inView, code, vars, themeMode, simUser, simChar]);

  return (
    <div ref={hostRef} className="cover-live-wrap" aria-hidden="true">
      {inView ? (
        <iframe
          className="cover-live-iframe"
          srcDoc={srcDoc}
          sandbox="allow-scripts"
          loading="lazy"
          tabIndex={-1}
          title={title}
        />
      ) : (
        <div className="cover-lazy-placeholder">
          <span className="cover-lazy-icon">{typeIcon}</span>
        </div>
      )}
    </div>
  );
});

export default function RubiiHubApp({
  initialUser = null,
  initialProfile = null,
  initialHash = '#/',
}: RubiiHubProps) {
  const [theme, setTheme] = useState<'night' | 'day'>('night');
  const [calm, setCalm] = useState<boolean>(false);
  const [authUserId] = useState<string | null>(initialUser?.id ?? null);
  const [codeIdBySlug, setCodeIdBySlug] = useState<Record<string, string>>({});
  const [role, setRole] = useState<'admin' | 'user' | 'guest'>(() => {
    if (!initialUser) return 'guest';
    return initialProfile?.role === 'admin' ? 'admin' : 'user';
  });
  const [users, setUsers] = useState<Record<string, CreatorUser>>(() => {
    const baseUsers = { ...INITIAL_USERS };
    if (initialUser) {
      const isAdm = initialProfile?.role === 'admin';
      const juDef = INITIAL_USERS.ju;
      baseUsers[initialUser.id] = {
        id: initialUser.id,
        name:
          initialProfile?.display_name ||
          (isAdm ? juDef.name : initialUser.email?.split('@')[0] || 'ครีเอเตอร์'),
        handle:
          initialProfile?.handle ||
          (isAdm
            ? juDef.handle
            : `@${(initialProfile?.display_name || 'creator').toLowerCase().replace(/[^a-z0-9ก-๙_]+/g, '')}`),
        role: isAdm ? 'admin' : 'user',
        badge: initialProfile?.badge || (isAdm ? juDef.badge : '🦋 ครีเอเตอร์'),
        avatar: initialProfile?.avatar_url || (isAdm ? juDef.avatar || '' : ''),
        emoji: initialProfile?.emoji || '🦋',
        bio: initialProfile?.bio || (isAdm ? juDef.bio : ''),
        accent: initialProfile?.accent || 'pearl',
        rules:
          Array.isArray(initialProfile?.rules) && initialProfile!.rules!.length > 0
            ? initialProfile!.rules!
            : isAdm
            ? juDef.rules
            : [],
        contacts:
          Array.isArray(initialProfile?.contacts) && initialProfile!.contacts!.length > 0
            ? initialProfile!.contacts!
            : isAdm
            ? juDef.contacts
            : [],
      };
      if (isAdm) {
        baseUsers.ju = { ...baseUsers[initialUser.id], id: 'ju' };
      }
    }
    return baseUsers;
  });
  const [codes, setCodes] = useState<CodeEntry[]>([]);
  const [comments, setComments] = useState<Record<string, CommentItem[]>>({});
  const [requests, setRequests] = useState<RequestBoardItem[]>([]);
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const [isHydrating, setIsHydrating] = useState<boolean>(true);
  const [notifOpen, setNotifOpen] = useState<boolean>(false);
  const [acctOpen, setAcctOpen] = useState<boolean>(false);

  // Hash routing state (supports SSR direct path routes like /code/slug)
  const [hash, setHash] = useState<string>(() => {
    if (typeof window === 'undefined') return initialHash || '#/';
    if (window.location.hash && window.location.hash !== '#/') return window.location.hash;
    return initialHash || '#/';
  });
  const [jumpHighlightSlug, setJumpHighlightSlug] = useState<string | null>(null);

  // Filters & reactions
  const [filterType, setFilterType] = useState<'all' | CodeCategoryType>('all');
  const [filterBeginner, setFilterBeginner] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<'new' | 'pop'>('new');
  const [likedSlugs, setLikedSlugs] = useState<Set<string>>(() => new Set());
  const [savedSlugs, setSavedSlugs] = useState<Set<string>>(() => new Set());
  const [firedSlugs, setFiredSlugs] = useState<Set<string>>(() => new Set());
  const [votedReqs, setVotedReqs] = useState<Set<string>>(() => new Set());
  const [reqFilter, setReqFilter] = useState<'all' | RequestStatusType>('all');

  // Customizer & Device Simulator state
  const [customVars, setCustomVars] = useState<Record<string, Record<string, string>>>({});
  const [smartOverrides, setSmartOverrides] = useState<Record<string, SmartOverrides>>({});
  const [wizardOpen, setWizardOpen] = useState<boolean>(false);
  const [inlineEditMode, setInlineEditMode] = useState<boolean>(false);
  const [frozenInlineDoc, setFrozenInlineDoc] = useState<string | null>(null);
  const [inlineImageEdit, setInlineImageEdit] = useState<{ oldUrl: string; draftUrl: string } | null>(null);
  const detailIframeRef = useRef<HTMLIFrameElement | null>(null);
  const coverIframeRef = useRef<HTMLIFrameElement | null>(null);
  const stablePreviewDocsRef = useRef<Record<string, string>>({});
  const stablePreviewSeedsRef = useRef<
    Record<string, { texts: Record<string, string>; images: Record<string, string> }>
  >({});
  const [previewRestartNonce, setPreviewRestartNonce] = useState<number>(0);
  const [isPreviewPaused, setIsPreviewPaused] = useState<boolean>(false);
  const [activePointIdx, setActivePointIdx] = useState<number>(0);
  const broadcastToPreviewIframes = (payload: Record<string, unknown>) => {
    try {
      detailIframeRef.current?.contentWindow?.postMessage(payload, '*');
    } catch {
      // ignore cross-frame post error
    }
    try {
      coverIframeRef.current?.contentWindow?.postMessage(payload, '*');
    } catch {
      // ignore cross-frame post error
    }
  };
  const [hueShift, setHueShift] = useState<number>(0);
  const [fontPairId, setFontPairId] = useState<string>('original');
  const inlineHandlerRef = React.useRef<(ev: MessageEvent) => void>(() => {});
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => inlineHandlerRef.current(ev);
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);
  const [satShift, setSatShift] = useState<number>(0);
  const [blueprintFilterGroup, setBlueprintFilterGroup] = useState<string>('all');
  const [detailBlueprintGroup, setDetailBlueprintGroup] = useState<string>('all');
  const [pvBg, setPvBg] = useState<'dark' | 'light'>('dark');
  const [deviceFrame, setDeviceFrame] = useState<'mobile' | 'ipad' | 'full'>('full');
  const [simUser, setSimUser] = useState<string>('คุณ');
  const [simChar, setSimChar] = useState<string>('Kael Noctis');

  // Magic Combo Basket (Multi-Code CSS & Prompt Bundler)
  const [basketSlugs, setBasketSlugs] = useState<Set<string>>(() => new Set());
  const [basketOpen, setBasketOpen] = useState<boolean>(false);

  // Interactive Rubii Code Doctor standalone state (#/doctor)
  const [docHtmlInput, setDocHtmlInput] = useState<string>(
    '```html\n<style>\n.my-card { color: #f4b8d4; border-radius: 18px; }\n</style>\n<div class="my-card">การ์ดแนะนำตัวละครของฉัน <img src="https://ik.imagekit.io/q3xhbnnn4/2AF7979E-8843-41F1-B088-F47CE7ECA323.png" /></div>\n```'
  );
  const [docCssInput, setDocCssInput] = useState<string>(
    '<style>\n.my-bubble { background: rgba(40, 20, 56, 0.85); padding: 12px; }\n</style>'
  );

  // Quick Preview Modal & Share Link Modal
  const [quickPreviewSlug, setQuickPreviewSlug] = useState<string | null>(null);
  const [shareModalSlug, setShareModalSlug] = useState<string | null>(null);

  // Toasts & Celebrations (ASSET 05 Kiss FX & ASSET 04 Upload Star FX)
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [showKissFx, setShowKissFx] = useState<boolean>(false);
  const [showUploadFx, setShowUploadFx] = useState<boolean>(false);
  const [copiedBoxKey, setCopiedBoxKey] = useState<string | null>(null);
  const [expandedCodeBoxes, setExpandedCodeBoxes] = useState<Record<string, boolean>>({});
  const [editingCodeSlug, setEditingCodeSlug] = useState<string | null>(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [bulkManageOpen, setBulkManageOpen] = useState(false);
  const [bulkSelectedSlugs, setBulkSelectedSlugs] = useState<string[]>([]);
  const [bulkFilterType, setBulkFilterType] = useState<'all' | CodeCategoryType>('all');
  const [bulkSearch, setBulkSearch] = useState('');
  const [bulkConfirming, setBulkConfirming] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [meTab, setMeTab] = useState<'created' | 'saved' | 'liked'>('saved');

  // Comment input
  const [commentInput, setCommentInput] = useState<string>('');

  // Request form state
  const [newReqTitle, setNewReqTitle] = useState<string>('');
  const [newReqDetail, setNewReqDetail] = useState<string>('');
  const [newReqType, setNewReqType] = useState<CodeCategoryType>('card');

  // Profile editor state
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profName, setProfName] = useState<string>('');
  const [profBio, setProfBio] = useState<string>('');
  const [profAccent, setProfAccent] = useState<string>('pearl');
  const [profEmoji, setProfEmoji] = useState<string>('🦋');
  const [profRules, setProfRules] = useState<string[]>([]);
  const [profContacts, setProfContacts] = useState<ContactLinkItem[]>([]);

  // Submit / Create Code state
  const initialCardGenerated = useMemo(() => {
    const p = parseMasterProfileText(DEFAULT_MASTER_PROFILE_RAW);
    return generateTwoChannelCardCode({
      prefix: 'ju-card',
      accentColor: '#f4b8d4',
      accentGlow: '#b9a5dc',
      cardTheme: 'dark-coquette',
      images: [
        { id: 'i1', url: ASSETS.juStar, caption: 'ร่างห้องสมุดรัตติกาล' },
        { id: 'i2', url: ASSETS.juBook, caption: 'คืนจันทร์เต็มดวง' },
      ],
      profile: p,
      creatorNote:
        'ขอบคุณที่แวะมาเล่นกับน้องคาเอลนะคะ ถ้าชอบบอทแนวนี้ แวะไปคุยหรือส่องบอทตัวอื่นของจูได้ตามลิงก์ด้านล่างเลยน้า ♡',
      contacts: [
        { id: 'c1', label: 'FB : Immajuju JU', url: CONTACT_INFO.fbUrl },
        { id: 'c2', label: 'แท็กบ้าน #immajuju', url: CONTACT_INFO.rubiiHome },
      ],
    });
  }, []);

  const [submitFormResetKey, setSubmitFormResetKey] = useState<number>(0);
  const [importedResult, setImportedResult] = useState<HtmlImportResult | null>(null);
  const [pasteAutoFillText, setPasteAutoFillText] = useState('');
  const [selectedImportIds, setSelectedImportIds] = useState<Set<string>>(() => new Set());
  const [isBulkPublishing, setIsBulkPublishing] = useState<boolean>(false);
  const [bulkProgress, setBulkProgress] = useState<string>('');
  const [submitType, setSubmitType] = useState<CodeCategoryType>('card');
  const [submitTitle, setSubmitTitle] = useState<string>('');
  const [submitSlug, setSubmitSlug] = useState<string>('');
  const [submitDesc, setSubmitDesc] = useState<string>('');
  const [submitHelps, setSubmitHelps] = useState<string[]>(['beginner', 'custom', 'mobile']);
  const [submitPinned, setSubmitPinned] = useState<boolean>(false);
  const [submitHtmlJs, setSubmitHtmlJs] = useState<string>('');
  const [submitGlobalCss, setSubmitGlobalCss] = useState<string>('');
  const [submitPrompt, setSubmitPrompt] = useState<string>('');
  const [submitStatusHtml, setSubmitStatusHtml] = useState<string>('');
  const [submitTags, setSubmitTags] = useState<TagItem[]>([
    { name: '', target: 'char', html: '' },
  ]);
  const [submitRules, setSubmitRules] = useState<RegexRuleItem[]>([
    { name: '', target: 'char', searchIn: 'raw_html', expression: '', find: '', replace: '', flags: 'g' },
  ]);
  const [submitTagRegexCss, setSubmitTagRegexCss] = useState<string>('');
  const [submitTagRegexPrompt, setSubmitTagRegexPrompt] = useState<string>('');
  const [submitSample, setSubmitSample] = useState<string>('');

  const resetSubmitForm = () => {
    setEditingCodeSlug(null);
    setSubmitTitle('');
    setSubmitSlug('');
    setSubmitDesc('');
    setSubmitPinned(false);
    setSubmitHtmlJs('');
    setSubmitGlobalCss('');
    setSubmitPrompt('');
    setSubmitStatusHtml('');
    setSubmitTags([{ name: '', target: 'char', html: '' }]);
    setSubmitRules([
      { name: '', target: 'char', searchIn: 'raw_html', expression: '', find: '', replace: '', flags: 'g' },
    ]);
    setSubmitTagRegexCss('');
    setSubmitTagRegexPrompt('');
    setSubmitSample('');
    setSubmitVars([]);
    setBlueprintFilterGroup('all');
    setSubmitFormResetKey((k) => k + 1);
  };

  const applyImportedDraft = (item: ImportedCodeDraft) => {
    setEditingCodeSlug(null);
    setSubmitType(item.type);
    setSubmitTitle(item.title);
    setSubmitSlug(item.slug);
    setSubmitDesc(item.desc);
    setSubmitHelps(item.helps.length ? item.helps : ['custom', 'mobile']);
    if (item.type === 'card') {
      const cleanCss = (item.css || '').replace(/<\/?style[^>]*>/gi, '').trim();
      setSubmitHtmlJs(item.html);
      setSubmitGlobalCss(cleanCss);
      const autoFields = extractBlueprintFromRawCode({ html: item.html, css: cleanCss });
      setSubmitVars(autoFields);
      setBlueprintFilterGroup('all');
      setSubmitFormResetKey((k) => k + 1);
    } else if (item.type === 'status_single') {
      setSubmitStatusHtml(item.html);
      setSubmitPrompt(item.prompt);
    } else {
      setSubmitTags(item.tags.length ? item.tags : [{ name: '', target: 'char', html: '' }]);
      setSubmitRules(
        item.rules.length
          ? item.rules
          : [{ name: '', target: 'char', searchIn: 'raw_html', expression: '', find: '', replace: '', flags: 'g' }]
      );
      setSubmitTagRegexCss(item.css);
      setSubmitTagRegexPrompt(item.prompt);
      setSubmitSample(item.sample);
    }
    addToast(`✨ เติมข้อมูล "${item.title}" ลงทุกช่องเรียบร้อย! ตรวจพรีวิวแล้วกดเผยแพร่ได้เลย`, 'ok');
  };

  const handleParsePastedText = () => {
    const raw = pasteAutoFillText.trim();
    if (!raw) {
      addToast('วางข้อความชุดโค้ดลงในช่องก่อนนะ', 'err');
      return;
    }
    const parsed = parseRubiiHelperHtml(raw, 'pasted-code');
    if (parsed.items.length === 1) {
      setImportedResult(parsed);
      applyImportedDraft(parsed.items[0]);
      setPasteAutoFillText('');
    } else if (parsed.items.length > 1) {
      setImportedResult(parsed);
      setSelectedImportIds(new Set(parsed.items.map((x) => x.id)));
      addToast(`✨ ดึงข้อมูลได้ ${parsed.items.length} โค้ด! เลือกลงทีเดียวได้เลย`, 'ok');
    } else {
      addToast('ไม่พบข้อมูลโค้ดที่แยกได้ ลองเช็กหัวข้อ 1. แท็กตกแต่ง / 2. CSS ส่วนกลาง / 3. Regex', 'err');
    }
  };

  const handleImportHtmlFile = async (file: File | null | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseRubiiHelperHtml(text, file.name);
      if (!parsed.items.length) {
        addToast('ไม่พบข้อมูลโค้ดในไฟล์นี้', 'err');
        return;
      }
      setImportedResult(parsed);
      setSelectedImportIds(new Set(parsed.items.map((x) => x.id)));
      if (parsed.items.length === 1) {
        applyImportedDraft(parsed.items[0]);
      } else {
        addToast(`⚡ พบ ${parsed.items.length} โค้ดในไฟล์! เลือกเติมทีละอัน หรือกดลงทั้งหมดทีเดียวได้เลย`, 'ok');
      }
    } catch {
      addToast('อ่านไฟล์ไม่สำเร็จ ลองเลือกไฟล์ .html อีกครั้งนะ', 'err');
    }
  };

  const handleBulkPublishImported = async () => {
    if (!currentUser || !authUserId) {
      addToast('เข้าสู่ระบบด้วย Google ก่อนลงโค้ดนะ', 'err');
      return;
    }
    if (!importedResult) return;
    const targets = importedResult.items.filter((x) => selectedImportIds.has(x.id));
    if (targets.length === 0) {
      addToast('เลือกอย่างน้อย 1 โค้ดก่อนกดเผยแพร่นะ', 'err');
      return;
    }

    setIsBulkPublishing(true);
    let okCount = 0;
    let errCount = 0;
    const createdEntries: CodeEntry[] = [];
    const newIdMap: Record<string, string> = {};

    for (let i = 0; i < targets.length; i += 1) {
      const item = targets[i];
      setBulkProgress(`กำลังลงโค้ด ${i + 1}/${targets.length} · ${item.title}`);
      const uniqueSlug = sanitizeDbSlug(
        `${item.slug}-${Math.random().toString(36).slice(2, 6)}`
      );
      const entry: CodeEntry = {
        slug: uniqueSlug,
        title: item.title,
        type: item.type,
        author: currentUser.id,
        pinned: false,
        desc: item.desc,
        helps: item.helps.length ? item.helps : ['custom', 'mobile'],
        likes: 0,
        saves: 0,
        fires: 0,
        views: 1,
        created: Date.now() + i,
        updated: Date.now() + i,
        cover: {
          img: ASSETS.juStar,
          bg: 'linear-gradient(150deg,#3a1d4a,#7a4a92 60%,#f0b8d2)',
        },
        vars: [],
        html: item.html,
        css: item.css,
        prompt: item.prompt,
        tags: item.tags,
        rules: item.rules,
        sample: item.sample,
        fillers: {},
      };
      const res = await publishCodeDb(entry, authUserId);
      if (res.error) {
        errCount += 1;
      } else {
        okCount += 1;
        createdEntries.push(entry);
        if (res.id) newIdMap[uniqueSlug] = res.id;
      }
    }

    if (createdEntries.length > 0) {
      setCodes((prev) => [...createdEntries.reverse(), ...prev]);
      setCodeIdBySlug((prev) => ({ ...prev, ...newIdMap }));
    }
    setIsBulkPublishing(false);
    setBulkProgress('');
    if (errCount > 0) {
      addToast(`ลงสำเร็จ ${okCount} โค้ด (ไม่สำเร็จ ${errCount} โค้ด)`, 'err');
    } else {
      addToast(`🚀 เผยแพร่ครบทั้ง ${okCount} โค้ดลงห้องสมุดเรียบร้อยแล้ว ♡`, 'ok');
      setImportedResult(null);
      window.location.hash = '#/';
    }
  };
  const [submitVars, setSubmitVars] = useState<CodeVariable[]>([]);

  const currentUser = useMemo<CreatorUser | null>(() => {
    if (authUserId && users[authUserId]) return users[authUserId];
    if (role === 'admin') return users.ju;
    if (role === 'user') return users.mochi;
    return null;
  }, [authUserId, role, users]);

  // Hydrate live Supabase data on client mount, or fall back to INITIAL_CODES when Supabase is not configured locally
  useEffect(() => {
    let active = true;
    fetchHubSnapshot(authUserId)
      .then((snap) => {
        if (!active) return;
        if (!snap) {
          setCodes(INITIAL_CODES);
          setComments(INITIAL_COMMENTS);
          setRequests(INITIAL_REQUESTS);
          setNotifs(INITIAL_NOTIFS);
          return;
        }
        setUsers((prev) => ({ ...prev, ...snap.users }));
        setCodeIdBySlug(snap.codeIdBySlug);
        setCodes(snap.codes.length > 0 ? snap.codes : INITIAL_CODES);
        setComments(snap.comments);
        setRequests(snap.requests);
        if (authUserId) {
          setNotifs(snap.notifs);
          setLikedSlugs(new Set(snap.likedSlugs));
          setSavedSlugs(new Set(snap.savedSlugs));
          setFiredSlugs(new Set(snap.firedSlugs));
          setVotedReqs(new Set(snap.votedReqIds));
        }
      })
      .finally(() => {
        if (active) setIsHydrating(false);
      });
    return () => {
      active = false;
    };
  }, [authUserId]);

  const isAdmin = role === 'admin';

  const addToast = (text: string, kind: 'ok' | 'err' | 'info' = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  // Sync theme and calm mode to document.body
  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.body.classList.toggle('calm', calm);
  }, [calm]);

  // Preserve scroll positions per route so returning from /code/:slug lands right back where the user scrolled
  const scrollPosByHashRef = useRef<Record<string, number>>({});
  const currentHashRef = useRef<string>(hash);
  useEffect(() => {
    currentHashRef.current = hash;
  }, [hash]);

  const applyRouteScroll = useCallback((leavingHash: string, nextHash: string) => {
    if (typeof window === 'undefined') return;
    if (!leavingHash.startsWith('#/code/')) {
      scrollPosByHashRef.current[leavingHash] = window.scrollY || window.pageYOffset || 0;
    }
    const savedY = scrollPosByHashRef.current[nextHash];
    if (!nextHash.startsWith('#/code/') && leavingHash.startsWith('#/code/') && typeof savedY === 'number' && savedY > 0) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, behavior: 'auto' });
        });
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  // Reliable instant navigation helper (prevents iOS/iPadOS Safari double-tap & hash-stall bugs)
  const navigateTo = useCallback(
    (targetHash: string, e?: { preventDefault: () => void; stopPropagation?: () => void; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean; button?: number }) => {
      if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === 'number' && e.button !== 0))) {
        return;
      }
      if (e) e.preventDefault();
      const normalized = targetHash.startsWith('#') ? targetHash : `#${targetHash.startsWith('/') ? '' : '/'}${targetHash}`;
      const leavingHash = currentHashRef.current || '#/';
      if (typeof window !== 'undefined' && !leavingHash.startsWith('#/code/')) {
        scrollPosByHashRef.current[leavingHash] = window.scrollY || window.pageYOffset || 0;
      }
      currentHashRef.current = normalized;
      setHash(normalized);
      setNotifOpen(false);
      setAcctOpen(false);
      setQuickPreviewSlug(null);
      setBasketOpen(false);
      setShareModalSlug(null);
      if (typeof window !== 'undefined') {
        try {
          if (window.location.hash !== normalized) {
            window.history.pushState(null, '', normalized);
          }
        } catch {
          window.location.hash = normalized;
        }
        applyRouteScroll(leavingHash, normalized);
      }
    },
    [applyRouteScroll]
  );

  // Listen to hashchange, popstate, ?jump=slug, and delegated internal #/ anchor clicks
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const jumpSlug = params.get('jump');
    if (jumpSlug && (!window.location.hash || window.location.hash === '#/')) {
      window.location.hash = `#/code/${jumpSlug}`;
      setJumpHighlightSlug(jumpSlug);
    } else if (jumpSlug) {
      setJumpHighlightSlug(jumpSlug);
    }

    const syncFromLocation = () => {
      const leavingHash = currentHashRef.current || '#/';
      const nextHash = window.location.hash || '#/';
      currentHashRef.current = nextHash;
      setHash(nextHash);
      setNotifOpen(false);
      setAcctOpen(false);
      setQuickPreviewSlug(null);
      applyRouteScroll(leavingHash, nextHash);
    };

    const onInternalLinkClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#/"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href) return;
      navigateTo(href, e);
    };

    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    document.addEventListener('click', onInternalLinkClick);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
      document.removeEventListener('click', onInternalLinkClick);
    };
  }, [navigateTo]);

  // Tactile ripple on click (NOT pointerdown, so iOS/iPadOS Safari never cancels taps on links/buttons)
  useEffect(() => {
    if (calm) return;
    const onClickRipple = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        '.jelly,.btn-glass,.chip,.icon-btn,.react,.seg button,.type-card,.vote,.qv,.n-item'
      ) as HTMLElement | null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.6;
      const span = document.createElement('span');
      span.className = 'ripple';
      span.style.width = `${size}px`;
      span.style.height = `${size}px`;
      span.style.left = `${e.clientX - rect.left - size / 2}px`;
      span.style.top = `${e.clientY - rect.top - size / 2}px`;
      target.appendChild(span);
      setTimeout(() => span.remove(), 620);
    };
    document.addEventListener('click', onClickRipple);
    return () => document.removeEventListener('click', onClickRipple);
  }, [calm]);

  // Warm-cache all 11 WebP decorative stickers immediately in browser memory so they render with zero loading delay
  useEffect(() => {
    for (const st of STICKER_ASSETS) {
      const img = new Image();
      img.decoding = 'sync';
      img.src = st.url;
    }
  }, []);

  // Parse active route
  const routeParts = useMemo(() => {
    const clean = (hash || '#/').replace(/^#\/?/, '');
    return clean.split('/').filter(Boolean);
  }, [hash]);

  const activeNavKey = useMemo(() => {
    const p0 = routeParts[0];
    if (!p0 || p0 === 'code') return 'lib';
    if (p0 === 'guide') return 'guide';
    if (p0 === 'requests') return 'req';
    if (p0 === 'ju') return 'ju';
    if (p0 === 'contact') return 'contact';
    if (p0 === 'u' || p0 === 'me' || p0 === 'login') return 'me';
    return '';
  }, [routeParts]);

  // Starfield sky items
  const stars = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        size: `${7 + (i % 10)}px`,
        d: `${3 + (i % 4)}s`,
        dl: `${(i % 5) * 0.7}s`,
        char: i % 3 === 0 ? '✦' : '·',
      })),
    []
  );

  const getCodeVars = (code: CodeEntry): Record<string, string> => {
    const out: Record<string, string> = {};
    const custom = customVars[code.slug] || {};
    for (const v of code.vars || []) {
      out[v.key] = custom[v.key] ?? v.value;
    }
    return out;
  };

  const handleCopyText = async (
    text: string,
    label = 'เย้! คัดลอกโค้ดเรียบร้อยแล้ว ♡',
    boxKey?: string
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      addToast(label, 'ok');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      addToast(label, 'ok');
    }
    if (boxKey) {
      setCopiedBoxKey(boxKey);
      setTimeout(() => {
        setCopiedBoxKey((prev) => (prev === boxKey ? null : prev));
      }, 1900);
    }
  };

  const startEditingCode = (code: CodeEntry) => {
    setEditingCodeSlug(code.slug);
    setSubmitType(code.type);
    setSubmitTitle(code.title);
    setSubmitSlug(code.slug);
    setSubmitDesc(code.desc);
    setSubmitHelps(code.helps);
    setSubmitPinned(code.pinned);
    if (code.type === 'card') {
      setSubmitHtmlJs(code.html || '');
      setSubmitGlobalCss(code.css || '');
    } else if (code.type === 'status_single') {
      setSubmitStatusHtml(code.html || '');
      setSubmitPrompt(code.prompt || '');
    } else {
      setSubmitTags(code.tags || []);
      setSubmitRules(code.rules || []);
      setSubmitTagRegexCss(code.css || '');
      setSubmitTagRegexPrompt(code.prompt || '');
      setSubmitSample(code.sample || '');
    }
    setSubmitVars(Array.isArray(code.vars) ? code.vars : []);
    setBlueprintFilterGroup('all');
    addToast(`✎ เปิดโหมดแก้ไขโค้ด "${code.title}" แล้ว`, 'info');
    navigateTo('#/submit');
  };

  const handleDeleteCode = (slug: string) => {
    const targetCode = codes.find((c) => c.slug === slug);
    if (!currentUser || !targetCode || currentUser.id !== targetCode.author) {
      addToast('ลบได้เฉพาะโค้ดที่บัญชีของคุณเป็นผู้โพสต์เท่านั้น', 'err');
      return;
    }
    if (authUserId && codeIdBySlug[slug]) {
      void deleteCodeDb(codeIdBySlug[slug]).then((res) => {
        if (res.error) addToast('⚠️ ลบจากฐานข้อมูลไม่สำเร็จ: ' + res.error, 'err');
      });
    }
    setCodes((prev) => prev.filter((c) => c.slug !== slug));
    setConfirmDeleteSlug(null);
    addToast('🗑 ลบโค้ดออกจากห้องสมุดเรียบร้อยแล้ว', 'info');
    navigateTo('#/');
  };

  const toggleBulkSelectSlug = (slug: string) => {
    setBulkConfirming(false);
    setBulkSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleBulkDeleteCodes = async (targetSlugs: string[]) => {
    if (!currentUser || targetSlugs.length === 0 || bulkDeleting) return;
    const allowedSlugs = targetSlugs.filter((slug) => {
      const c = codes.find((item) => item.slug === slug);
      return c && c.author === currentUser.id;
    });
    if (allowedSlugs.length === 0) {
      addToast('ลบได้เฉพาะโค้ดที่บัญชีของคุณเป็นผู้โพสต์เท่านั้น', 'err');
      return;
    }

    setBulkDeleting(true);
    let failedCount = 0;
    const deletedSet = new Set<string>();

    try {
      await Promise.all(
        allowedSlugs.map(async (slug) => {
          const dbId = codeIdBySlug[slug];
          if (authUserId && dbId) {
            const res = await deleteCodeDb(dbId);
            if (res.error) {
              failedCount += 1;
              return;
            }
          }
          deletedSet.add(slug);
        })
      );

      if (deletedSet.size > 0) {
        setCodes((prev) => prev.filter((c) => !deletedSet.has(c.slug)));
        setBulkSelectedSlugs((prev) => prev.filter((s) => !deletedSet.has(s)));
      }
      setBulkConfirming(false);

      if (failedCount > 0) {
        addToast(
          `⚠️ ลบสำเร็จ ${deletedSet.size} ชิ้น แต่มี ${failedCount} ชิ้นลบจากฐานข้อมูลไม่สำเร็จ`,
          'err'
        );
      } else {
        addToast(`🧹 ลบโค้ดที่เลือกเรียบร้อยแล้ว ${deletedSet.size} ชิ้น!`, 'ok');
      }
    } finally {
      setBulkDeleting(false);
    }
  };

  const renderBulkCleanerPanel = (ownCodes: CodeEntry[]) => {
    if (!currentUser || !bulkManageOpen || ownCodes.length === 0) return null;
    const q = bulkSearch.trim().toLowerCase();
    const filteredOwn = ownCodes.filter((c) => {
      if (bulkFilterType !== 'all' && c.type !== bulkFilterType) return false;
      if (q && !c.title.toLowerCase().includes(q) && !c.slug.toLowerCase().includes(q)) return false;
      return true;
    });
    const filteredSlugs = filteredOwn.map((c) => c.slug);
    const allFilteredSelected =
      filteredSlugs.length > 0 && filteredSlugs.every((s) => bulkSelectedSlugs.includes(s));

    return (
      <section className="paper lace" style={{ marginTop: '14px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
          <div>
            <h3 className="cute" style={{ margin: 0, fontSize: '18px' }}>
              🧹 ตัวจัดการ & ลบโค้ดหลายชิ้น (เฉพาะโค้ดของบัญชีคุณ)
            </h3>
            <p className="muted small" style={{ margin: '2px 0 0' }}>
              แตะที่รายการเพื่อติ๊กเลือกหลายชิ้นพร้อมกัน แล้วกดลบทีเดียวจากฐานข้อมูลจริงได้เลย
            </p>
          </div>
          <span className="chip" style={{ cursor: 'default', fontSize: '12px' }}>
            เลือกแล้ว {bulkSelectedSlugs.length} / {ownCodes.length} ชิ้น
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
          <input
            className="field sm"
            style={{ flex: '1 1 200px', minHeight: '38px' }}
            value={bulkSearch}
            onChange={(e) => setBulkSearch(e.target.value)}
            placeholder="🔍 ค้นหาชื่อโค้ดที่ต้องการลบ..."
          />
          {([
            ['all', `ทั้งหมด (${ownCodes.length})`],
            ['card', 'การ์ดตัวละคร'],
            ['tag_regex', 'แท็ก+Regex'],
            ['status_single', 'กล่องสถานะ'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`chip ${bulkFilterType === val ? 'active' : ''}`}
              aria-pressed={bulkFilterType === val}
              onClick={() => setBulkFilterType(val)}
              style={{ minHeight: '36px' }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
          <button
            type="button"
            className="btn-glass sm"
            onClick={() => {
              setBulkConfirming(false);
              if (allFilteredSelected) {
                setBulkSelectedSlugs((prev) => prev.filter((s) => !filteredSlugs.includes(s)));
              } else {
                setBulkSelectedSlugs((prev) => Array.from(new Set([...prev, ...filteredSlugs])));
              }
            }}
          >
            {allFilteredSelected
              ? `☐ ยกเลิกเลือกชุดนี้ (${filteredSlugs.length})`
              : `☑ เลือกทั้งหมดในรายการนี้ (${filteredSlugs.length})`}
          </button>
          {bulkSelectedSlugs.length > 0 && (
            <button
              type="button"
              className="btn-glass sm"
              onClick={() => {
                setBulkSelectedSlugs([]);
                setBulkConfirming(false);
              }}
            >
              ล้างที่เลือกทั้งหมด
            </button>
          )}
        </div>

        <div className="bulk-clean-list">
          {filteredOwn.length === 0 ? (
            <p className="muted small" style={{ textAlign: 'center', padding: '14px 0' }}>
              ไม่พบโค้ดที่ตรงกับตัวกรอง
            </p>
          ) : (
            filteredOwn.map((c) => {
              const checked = bulkSelectedSlugs.includes(c.slug);
              const t = CODE_TYPES[c.type];
              return (
                <div
                  key={c.slug}
                  role="checkbox"
                  aria-checked={checked}
                  tabIndex={0}
                  className={`bulk-clean-row ${checked ? 'is-selected' : ''}`}
                  onClick={() => toggleBulkSelectSlug(c.slug)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      toggleBulkSelectSlug(c.slug);
                    }
                  }}
                >
                  <span className="bulk-clean-check" aria-hidden="true">
                    {checked ? '✓' : ''}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '14px', wordBreak: 'break-word' }}>
                      {t.icon} {c.title}
                    </div>
                    <div className="muted small" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                      <span>{t.label}</span>
                      {c.pinned && <span>📌 ปักหมุด</span>}
                      <span>อัปเดต {fmtDate(c.updated)}</span>
                    </div>
                  </div>
                  <a
                    className="btn-glass sm"
                    href={`#/code/${c.slug}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateTo(`#/code/${c.slug}`, e);
                    }}
                  >
                    เปิดดู
                  </a>
                </div>
              );
            })
          )}
        </div>

        <div className="bulk-clean-bar">
          {!bulkConfirming ? (
            <button
              type="button"
              className="jelly sm"
              disabled={bulkSelectedSlugs.length === 0 || bulkDeleting}
              style={{
                background:
                  bulkSelectedSlugs.length > 0
                    ? 'linear-gradient(180deg,#ff8fa3,#d9385a)'
                    : undefined,
                color: bulkSelectedSlugs.length > 0 ? '#fff' : undefined,
                opacity: bulkSelectedSlugs.length === 0 ? 0.5 : 1,
              }}
              onClick={() => setBulkConfirming(true)}
            >
              🗑 ลบโค้ดที่เลือก ({bulkSelectedSlugs.length} ชิ้น)
            </button>
          ) : (
            <>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#b4233d' }}>
                ⚠️ ยืนยันลบถาวร {bulkSelectedSlugs.length} ชิ้นออกจากฐานข้อมูล?
              </span>
              <button
                type="button"
                className="jelly sm"
                disabled={bulkDeleting}
                style={{
                  background: 'linear-gradient(180deg,#ff5c7a,#b81d3d)',
                  color: '#fff',
                }}
                onClick={() => void handleBulkDeleteCodes(bulkSelectedSlugs)}
              >
                {bulkDeleting ? 'กำลังลบ...' : `✓ ยืนยันลบจริง (${bulkSelectedSlugs.length} ชิ้น)`}
              </button>
              <button
                type="button"
                className="btn-glass sm"
                disabled={bulkDeleting}
                onClick={() => setBulkConfirming(false)}
              >
                ยกเลิก
              </button>
            </>
          )}
        </div>
      </section>
    );
  };

  const handleShareDirectLink = (code: CodeEntry) => {
    setShareModalSlug(code.slug);
    const directUrl = buildDirectCodeShareLink(window.location.origin, code.slug);
    handleCopyText(
      directUrl,
      `🔗 คัดลอกลิงก์เฉพาะของโค้ด "${code.title}" แล้ว! โพสต์ลิงก์นี้แล้วคนกดจะเด้งมาหน้าโค้ดนี้ทันที`
    );
  };

  const togglePinCode = (slug: string) => {
    if (!isAdmin) {
      addToast('เฉพาะแอดมินเท่านั้นที่สามารถปักหมุดโค้ดได้', 'err');
      return;
    }
    setCodes((prev) =>
      prev.map((c) => {
        if (c.slug !== slug) return c;
        const nextPin = !c.pinned;
        void togglePinDb(codeIdBySlug[slug], nextPin);
        addToast(nextPin ? '📌 ปักหมุดโค้ดไว้บนสุดแล้ว' : 'เลิกปักหมุดแล้ว', 'ok');
        return { ...c, pinned: nextPin };
      })
    );
  };

  const toggleReaction = (slug: string, kind: 'like' | 'save' | 'fire') => {
    if (!currentUser) {
      addToast('เข้าสู่ระบบก่อนกดถูกใจหรือเซฟโค้ดนะ', 'err');
      return;
    }
    if (kind === 'like') {
      const has = likedSlugs.has(slug);
      const next = new Set(likedSlugs);
      has ? next.delete(slug) : next.add(slug);
      setLikedSlugs(next);
      if (authUserId) void toggleReactionDb(codeIdBySlug[slug], authUserId, 'like', has);
      setCodes((prev) =>
        prev.map((c) => (c.slug === slug ? { ...c, likes: c.likes + (has ? -1 : 1) } : c))
      );
      if (!has) {
        if (!calm) {
          setShowKissFx(true);
          setTimeout(() => setShowKissFx(false), 1650);
        }
        addToast('♡ ถูกใจแล้ว — น้องแพะส่งจุ๊บให้!', 'ok');
      }
    } else if (kind === 'save') {
      const has = savedSlugs.has(slug);
      const next = new Set(savedSlugs);
      has ? next.delete(slug) : next.add(slug);
      setSavedSlugs(next);
      if (authUserId) void toggleReactionDb(codeIdBySlug[slug], authUserId, 'save', has);
      setCodes((prev) =>
        prev.map((c) => (c.slug === slug ? { ...c, saves: c.saves + (has ? -1 : 1) } : c))
      );
      addToast(
        !has ? 'น้องแพะเก็บโค้ดนี้เข้าชั้นหนังสือให้แล้ว' : 'นำออกจากชั้นหนังสือที่เซฟไว้แล้ว',
        'ok'
      );
    } else {
      const has = firedSlugs.has(slug);
      const next = new Set(firedSlugs);
      has ? next.delete(slug) : next.add(slug);
      setFiredSlugs(next);
      if (authUserId) void toggleReactionDb(codeIdBySlug[slug], authUserId, 'fire', has);
      setCodes((prev) =>
        prev.map((c) => (c.slug === slug ? { ...c, fires: c.fires + (has ? -1 : 1) } : c))
      );
      if (!has) addToast('🔥 ปังมาก! ส่งไฟให้ครีเอเตอร์แล้ว', 'ok');
    }
  };

  const renderAvatar = (u: CreatorUser | undefined, size = 32, extraCls = '') => {
    if (!u) return null;
    const [a1, a2] = ACCENT_THEMES[u.accent] || ACCENT_THEMES.pearl;
    const style = {
      '--s': `${size}px`,
      '--a': a1,
      background: `linear-gradient(135deg, ${a1}, ${a2})`,
    } as React.CSSProperties;

    if (u.avatar) {
      return (
        <img
          className={`av ${extraCls}`}
          src={u.avatar}
          alt={u.name}
          loading="eager"
          style={style}
        />
      );
    }
    return (
      <span className={`av av-e ${extraCls}`} aria-hidden="true" style={style}>
        {u.emoji || '✦'}
      </span>
    );
  };

  const toggleBasketCode = (slug: string) => {
    setBasketSlugs((prev) => {
      const next = new Set(prev);
      const has = next.has(slug);
      if (has) {
        next.delete(slug);
        addToast('นำโค้ดออกจากตะกร้าเวทมนตร์แล้ว', 'info');
      } else {
        next.add(slug);
        addToast('🧺 ใส่ตะกร้าเวทมนตร์แล้ว! กดปุ่มตะกร้าขวาล่างเพื่อรวม CSS/โค้ดทั้งหมดในคลิกเดียว', 'ok');
      }
      return next;
    });
  };

  const downloadTextFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    addToast(`⤓ ดาวน์โหลดไฟล์ ${filename} เรียบร้อยแล้ว!`, 'ok');
  };

  const newCodeSlugs = useMemo(() => {
    const sorted = [...codes].sort((a, b) => (b.updated || 0) - (a.updated || 0));
    const topRecent = new Set(sorted.slice(0, 6).map((x) => x.slug));
    const fourteenDaysMs = 14 * 86400000;
    const now = Date.now();
    for (const item of codes) {
      const latestTs = Math.max(item.updated || 0, item.created || 0);
      if (latestTs > 0 && now - latestTs <= fourteenDaysMs) {
        topRecent.add(item.slug);
      }
    }
    return topRecent;
  }, [codes]);

  const calcCodeCharStats = (c: CodeEntry) => {
    const tagsLen = (c.tags || []).reduce((acc, tg) => acc + (tg.name?.length || 0) + (tg.html?.length || 0), 0);
    const rulesLen = (c.rules || []).reduce(
      (acc, r) => acc + (r.expression?.length || r.find?.length || 0) + (r.replace?.length || 0),
      0
    );
    const totalChars =
      (c.html?.length || 0) + (c.css?.length || 0) + (c.prompt?.length || 0) + tagsLen + rulesLen;
    const estTokens = Math.max(1, Math.round(totalChars / 3.2));
    const charLabel =
      totalChars >= 1000 ? `${(totalChars / 1000).toFixed(1)}k ตัวอักษร` : `${totalChars} ตัวอักษร`;
    return { totalChars, estTokens, charLabel };
  };

  const renderCodeCard = (c: CodeEntry, big = false) => {
    const u = users[c.author] || users.ju;
    const t = CODE_TYPES[c.type];
    const inBasket = basketSlugs.has(c.slug);
    const cardVars = getCodeVars(c);
    const detailHref = `#/code/${c.slug}`;
    const isNew = newCodeSlugs.has(c.slug);
    const charStats = calcCodeCharStats(c);
    return (
      <article key={c.slug} className={`ccard glass ${big ? 'big pearl' : ''}`}>
        <div
          className="cover"
          style={{ background: c.cover.bg }}
          onClick={() => {
            navigateTo(detailHref);
          }}
        >
          <LazyLiveCover
            code={c}
            vars={cardVars}
            themeMode={theme === 'day' ? 'light' : 'dark'}
            simUser={simUser}
            simChar={simChar}
            title={`พรีวิวจริงของโค้ด ${c.title}`}
            typeIcon={t.icon}
          />
          <a
            className="cover-hit-overlay"
            href={detailHref}
            onClick={(e) => {
              e.stopPropagation();
              navigateTo(detailHref, e);
            }}
            aria-label={`เปิดดูโค้ด ${c.title}`}
          />
          <span className="type-pill">
            {t.icon} {t.label}
          </span>
          {isNew && <span className="new-pill">✦ NEW</span>}
          {c.pinned && <span className="pin-pill">📌 ปักหมุด</span>}
          <button
            type="button"
            className="qv"
            onClick={(e) => {
              e.stopPropagation();
              setQuickPreviewSlug(c.slug);
            }}
            aria-label={`ดูพรีวิวเร็ว ${c.title}`}
            title="กดขยายดู Quick Preview"
          >
            🔍
          </button>
        </div>

        <div
          className="cbody"
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            const target = e.target as HTMLElement | null;
            if (target?.closest('.cfoot, a, button')) return;
            navigateTo(detailHref);
          }}
        >
          <a
            className="ctitle"
            href={detailHref}
            onClick={(e) => navigateTo(detailHref, e)}
          >
            {c.title}
          </a>
          <p className="cdesc">
            {c.desc}
          </p>
          <div className="code-spec-row">
            <span className="code-spec-pill">🗓 {fmtDate(c.updated)}</span>
          </div>
          <div className="helps">
            {c.helps.map((h) =>
              HELP_BADGES[h] ? (
                <span key={h} className={`help ${h}`}>
                  {HELP_BADGES[h].i} {HELP_BADGES[h].t}
                </span>
              ) : null
            )}
          </div>
          <a
            className="card-open-btn tap"
            href={detailHref}
            onClick={(e) => {
              e.stopPropagation();
              navigateTo(detailHref, e);
            }}
          >
            <span>📖 กดดูโค้ด & ก๊อปวาง</span>
            <span aria-hidden="true">→</span>
          </a>
          <div className="cfoot" onClick={(e) => e.stopPropagation()}>
            <a className="author" href={`#/u/${u.id}`} onClick={(e) => navigateTo(`#/u/${u.id}`, e)}>
              {renderAvatar(u, 26)}
              <span>{u.name}</span>
            </a>
            <span className="cstat">♡ {c.likes}</span>
            <button
              type="button"
              className="icon-btn sm"
              aria-pressed={inBasket}
              onClick={() => toggleBasketCode(c.slug)}
              aria-label={`ใส่ตะกร้ารวมโค้ด ${c.title}`}
              title={inBasket ? 'อยู่ในตะกร้ารวมโค้ดแล้ว (กดเพื่อนำออก)' : 'ใส่ตะกร้าเวทมนตร์เพื่อรวมโค้ดหลายชิ้น'}
            >
              🧺
            </button>
            <button
              type="button"
              className="icon-btn sm"
              onClick={() => handleShareDirectLink(c)}
              aria-label={`สร้างลิงก์แชร์เฉพาะโค้ด ${c.title}`}
              title="คัดลอกลิงก์แชร์เฉพาะโค้ดนี้ (กดแล้วเด้งมาทันที)"
            >
              🔗
            </button>
            {isAdmin && (
              <button
                type="button"
                className="icon-btn sm"
                aria-pressed={c.pinned}
                onClick={() => togglePinCode(c.slug)}
                aria-label={c.pinned ? 'เลิกปักหมุด' : 'ปักหมุด'}
                title={c.pinned ? 'เลิกปักหมุด' : 'ปักหมุด'}
              >
                📌
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  // Filtered catalog list
  const filteredCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = codes.filter((c) => {
      if (filterType !== 'all' && c.type !== filterType) return false;
      if (filterBeginner && !c.helps.includes('beginner')) return false;
      if (q) {
        const hay = `${c.title} ${c.desc} ${users[c.author]?.name || ''} ${
          CODE_TYPES[c.type].label
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return list.sort((a, b) =>
      sortMode === 'pop' ? b.likes + b.fires - (a.likes + a.fires) : b.updated - a.updated
    );
  }, [codes, filterType, filterBeginner, searchQuery, sortMode, users]);

  const unreadNotifCount = useMemo(() => {
    if (!currentUser) return 0;
    return notifs.filter((n) => n.to === currentUser.id && !n.read).length;
  }, [notifs, currentUser]);

  // Step generator for Code Detail view (with part color themes, non-copyable dropdown settings, & Test Message box)
  type InstallStepKind = 'tag' | 'css' | 'regex' | 'prompt' | 'test' | 'html';
  type InstallStepBox = { label: string; content: string; copyable?: boolean };
  type InstallStepItem = {
    stepNo: string;
    kind: InstallStepKind;
    partBadge: string;
    shortNav: string;
    pathCrumbs: string[];
    title: string;
    where: string;
    boxes: InstallStepBox[];
  };

  const getInstallSteps = (code: CodeEntry, vals: Record<string, string>): InstallStepItem[] => {
    const rawSteps: Omit<InstallStepItem, 'stepNo'>[] = [];

    if (code.type === 'card') {
      const cleanCss = fillVars(code.css || '', vals).replace(/<\/?style[^>]*>/gi, '');
      rawSteps.push(
        {
          kind: 'html',
          partBadge: '🎀 HTML + JS',
          shortNav: 'วางช่องคำโปรย (HTML+JS)',
          pathCrumbs: ['หน้าแก้ไขตัวละคร', 'ช่องคำโปรย (Character Bio)', 'วางโค้ดช่องที่ 1'],
          title: 'ช่องที่ 1: HTML + JS (สำหรับวางในช่องคำโปรย)',
          where: 'คัดลอกไปวางใน “ช่องคำโปรย” (Character Bio / Blurb) ของตัวละครได้เลย',
          boxes: [{ label: '1. HTML + JS (วางในช่องคำโปรย)', content: fillVars(code.html || '', vals) }],
        },
        {
          kind: 'css',
          partBadge: '🎨 CSS ส่วนกลาง',
          shortNav: 'วาง CSS ส่วนกลาง',
          pathCrumbs: ['สไตล์และ Regex', 'CSS ส่วนกลาง', 'วางต่อท้ายได้เลย (ไม่มี &lt;style&gt;)'],
          title: 'ช่องที่ 2: CSS ส่วนกลาง (ไม่มี &lt;style&gt;&lt;/style&gt;)',
          where: 'คัดลอกไปวางในเมนู “สไตล์และ Regex → CSS ส่วนกลาง” (ไม่มีแท็ก <style> ครอบ วางต่อท้ายได้เลย)',
          boxes: [{ label: '2. CSS ส่วนกลาง (ไม่มี &lt;style&gt;)', content: cleanCss }],
        }
      );
    } else if (code.type === 'status_single') {
      rawSteps.push(
        {
          kind: 'prompt',
          partBadge: '📜 คำสั่งหลังบ้าน',
          shortNav: 'วางคำสั่งหลังบ้าน (Prompt)',
          pathCrumbs: ['แก้ไขโมเมนต์ / ตัวละคร', 'การตั้งค่าโมเมนต์ (Prompt)', 'วางคำสั่งหลังบ้าน'],
          title: 'ขั้นที่ 1: คำสั่งหลังบ้าน (Prompt)',
          where: 'วางในช่องการตั้งค่าโมเมนต์ / Prompt ของบอท',
          boxes: [{ label: 'Prompt', content: fillVars(code.prompt || '', vals) }],
        },
        {
          kind: 'html',
          partBadge: '🎀 โค้ดสถานะก้อนเดียว',
          shortNav: 'วางโค้ดสถานะก้อนเดียว',
          pathCrumbs: ['แก้ไขโมเมนต์ / ตัวละคร', 'การตั้งค่าโมเมนต์ (Prompt)', 'วางต่อท้ายใต้ [รูปแบบสถานะ]'],
          title: 'ขั้นที่ 2: โค้ดสถานะก้อนเดียวสำหรับมือใหม่',
          where: 'วางต่อท้าย Prompt ใต้ [รูปแบบสถานะ] · ไม่ต้องตั้ง Tag หรือ Regex',
          boxes: [{ label: 'HTML สถานะก้อนเดียว', content: fillVars(code.html || '', vals) }],
        }
      );
    } else {
      // tag_regex (ครบทั้ง 4 ส่วน + ข้อความทดสอบ พร้อมแยกโทนสีแต่ละพาร์ท)
      for (const [idx, tg] of (code.tags || []).entries()) {
        const targetLabel = MESSAGE_TARGET_LABELS[tg.target || 'char'];
        rawSteps.push({
          kind: 'tag',
          partBadge: '🏷️ แท็กตกแต่ง',
          shortNav: `แท็กตกแต่ง <${tg.name}>`,
          pathCrumbs: ['สไตล์และ Regex', 'แท็กตกแต่ง', '+ เพิ่มแท็กตกแต่งใหม่'],
          title: `ส่วนที่ 1.${idx + 1} · แท็กตกแต่ง: <${tg.name}>`,
          where: `เมนู แท็กตกแต่ง · ใช้กับ: ${targetLabel} · ($1 อยู่ในเนื้อหาปกติ ไม่อยู่ในแอตทริบิวต์/<pre>/<code>/<style>/<script>/ตาราง)`,
          boxes: [
            { label: 'ชื่อแท็ก (Tag Name)', content: tg.name },
            { label: 'ใช้กับ (Apply to)', content: targetLabel, copyable: false },
            { label: `Template HTML ของแท็ก <${tg.name}> (มี $1)`, content: fillVars(tg.html, vals) },
          ],
        });
      }

      if (code.css) {
        rawSteps.push({
          kind: 'css',
          partBadge: '🎨 CSS ส่วนกลาง',
          shortNav: 'วาง CSS ส่วนกลาง',
          pathCrumbs: ['สไตล์และ Regex', 'CSS ส่วนกลาง', 'วางโค้ด CSS ล้วน (ไม่มี &lt;style&gt;)'],
          title: 'ส่วนที่ 2 · CSS ส่วนกลาง (รวมทุกโค้ด มีคอมเมนต์แยกพาร์ทชัดเจน)',
          where: 'วางในช่อง สไตล์และ Regex → CSS ส่วนกลาง (ไม่มี &lt;style&gt;&lt;/style&gt;)',
          boxes: [
            {
              label: 'CSS ส่วนกลาง (แยกพาร์ทชัดเจน)',
              content: fillVars(code.css, vals).replace(/<\/?style[^>]*>/gi, ''),
            },
          ],
        });
      }

      for (const [idx, r] of (code.rules || []).entries()) {
        const targetLabel = MESSAGE_TARGET_LABELS[r.target || 'char'];
        const scopeLabel = REGEX_SEARCH_SCOPE_LABELS[r.searchIn || 'raw_html'];
        const singleExpr = r.expression || formatSingleBoxRegex(r.find, r.flags || 'g');
        rawSteps.push({
          kind: 'regex',
          partBadge: '⚙️ Regex',
          shortNav: `เพิ่มกฎ Regex (${r.name})`,
          pathCrumbs: ['สไตล์และ Regex', 'Regex', '+ เพิ่มกฎ Regex'],
          title: `ส่วนที่ 3.${idx + 1} · Regex: ${r.name}`,
          where: `เมนู Regex · ใช้กับ: ${targetLabel} · ค้นหาใน: ${scopeLabel}`,
          boxes: [
            { label: 'ชื่อ Regex (Name)', content: r.name },
            { label: 'ตั้งค่า ใช้กับ & ค้นหาใน', content: `ใช้กับ: ${targetLabel} · ค้นหาใน: ${scopeLabel}`, copyable: false },
            { label: 'นิพจน์ /pattern/flags (Expression ช่องเดียว)', content: singleExpr },
            { label: 'ข้อความแทนที่ (Replacement)', content: fillVars(r.replace, vals) || '(เว้นว่าง)' },
          ],
        });
      }

      if (code.prompt) {
        rawSteps.push({
          kind: 'prompt',
          partBadge: '📜 คำสั่งหลังบ้าน',
          shortNav: 'วางคำสั่งหลังบ้าน (Prompt)',
          pathCrumbs: ['แก้ไขโมเมนต์', 'การตั้งค่าโมเมนต์ (Prompt)', 'วางต่อท้ายข้อความเดิม'],
          title: 'ส่วนที่ 4 · คำสั่งหลังบ้าน (ใช้คู่กับระบบแท็กตกแต่งและ Regex)',
          where: 'วางในช่องการตั้งค่าโมเมนต์ / Prompt หลังบ้านของบอท',
          boxes: [{ label: 'คำสั่งหลังบ้าน (Prompt)', content: fillVars(code.prompt, vals) }],
        });
      }
    }

    if (code.sample && code.sample.trim()) {
      rawSteps.push({
        kind: 'test',
        partBadge: '🧪 ข้อความทดสอบ',
        shortNav: 'ข้อความทดสอบ (เช็กพรีวิว)',
        pathCrumbs: ['หน้าทดสอบใน Rubii AI', 'ช่องข้อความตัวอย่าง (Sample Message)', 'วางทดสอบเพื่อเช็กหน้าตา'],
        title:
          code.type === 'tag_regex'
            ? 'ส่วนที่ 5 · ข้อความพรีวิวสำหรับเทสต์เช็กความถูกต้อง'
            : 'ขั้นสุดท้าย · ข้อความพรีวิวสำหรับเทสต์เช็กความถูกต้อง',
        where:
          '💡 โน้ต: นำข้อความนี้ไปลองวางเทสต์ที่ช่อง “ข้อความตัวอย่าง” ใน Rubii AI เพื่อเช็กว่าผลลัพธ์หน้าตาโค้ดออกมาตรงตามพรีวิวหรือไม่',
        boxes: [
          {
            label: 'ข้อความตัวอย่างสำหรับเทสต์ (วางในช่องข้อความตัวอย่างเพื่อเช็กผลลัพธ์)',
            content: fillVars(code.sample, vals),
          },
        ],
      });
    }

    return rawSteps.map((s, idx) => ({
      ...s,
      stepNo: String(idx + 1).padStart(2, '0'),
    }));
  };

  // Publish new code from /submit
  const handlePublishNewCode = () => {
    if (!currentUser) {
      addToast('เข้าสู่ระบบก่อนลงโค้ดนะ', 'err');
      return;
    }

    if (submitType === 'tag_regex') {
      for (const tg of submitTags) {
        const check = validateDecorativeTagHtml(tg.html);
        if (!check.valid) {
          addToast(`แท็ก <${tg.name || '?'}>: ${check.errors[0]}`, 'err');
          return;
        }
      }
      for (const r of submitRules) {
        if (!r.name.trim() && !(r.expression || '').trim() && !r.find.trim() && !r.replace.trim()) continue;
        const expr = r.expression || formatSingleBoxRegex(r.find, r.flags || 'g');
        const parsed = parseSingleBoxRegex(expr);
        if (!parsed.valid) {
          addToast(`Regex "${r.name || '?'}": ${parsed.error}`, 'err');
          return;
        }
      }
    }

    const cleanTitle =
      submitTitle.trim() ||
      (submitType === 'tag_regex'
        ? 'ชุดแท็กตกแต่ง & Regex เวทมนตร์ของจู'
        : 'การ์ดแนะนำตัวละครเวทมนตร์ของจู');
    const isEditingExisting = Boolean(
      editingCodeSlug && codes.some((c) => c.slug === editingCodeSlug)
    );
    const cleanSlug = isEditingExisting
      ? editingCodeSlug!
      : sanitizeDbSlug(
          (submitSlug.trim() || 'code') + '-' + Math.random().toString(36).slice(2, 6)
        );

    const nonEmptyTags = submitTags.filter((tg) => tg.name.trim() || tg.html.trim());
    const nonEmptyRules = submitRules.filter(
      (r) => r.name.trim() || (r.expression || '').trim() || r.find.trim() || r.replace.trim()
    );
    const normalizedRules: RegexRuleItem[] = nonEmptyRules.map((r) => {
      const expr = r.expression || formatSingleBoxRegex(r.find, r.flags || 'g');
      const parsed = parseSingleBoxRegex(expr);
      return {
        ...r,
        target: r.target || 'char',
        searchIn: r.searchIn || 'raw_html',
        expression: parsed.expression,
        find: parsed.find,
        flags: parsed.flags,
      };
    });

    const existingItem = isEditingExisting
      ? codes.find((c) => c.slug === editingCodeSlug)
      : undefined;

    const newEntry: CodeEntry = {
      slug: cleanSlug,
      title: cleanTitle,
      type: submitType,
      author: existingItem?.author || currentUser.id,
      pinned: isAdmin && submitPinned,
      desc:
        submitDesc.trim() ||
        (submitType === 'card'
          ? 'การ์ดแนะนำตัวละคร 2 ช่อง (1. HTML+JS คำโปรย / 2. CSS ส่วนกลาง) พร้อมแกลเลอรี WebP และช่องทางติดต่อครีเอเตอร์'
          : submitType === 'tag_regex'
          ? 'ชุดแท็กตกแต่ง + CSS ส่วนกลางแยกพาร์ท + Regex ช่องเดียว + คำสั่งหลังบ้านครบชุด'
          : 'โค้ดตกแต่ง Rubii AI จากห้องสมุดเวทมนตร์ของจู'),
      helps: submitHelps,
      likes: existingItem?.likes ?? 1,
      saves: existingItem?.saves ?? 0,
      fires: existingItem?.fires ?? 1,
      views: existingItem?.views ?? 1,
      created: existingItem?.created ?? Date.now(),
      updated: Date.now(),
      cover: existingItem?.cover || {
        img: ASSETS.juStar,
        bg: 'linear-gradient(150deg,#40343F,#786779 60%,#E9B8C3)',
      },
      vars: submitVars,
      html: submitType === 'card' ? submitHtmlJs : submitStatusHtml,
      css:
        submitType === 'card'
          ? submitGlobalCss.replace(/<\/?style[^>]*>/gi, '')
          : submitType === 'tag_regex'
          ? submitTagRegexCss.replace(/<\/?style[^>]*>/gi, '')
          : submitGlobalCss,
      prompt: submitType === 'tag_regex' ? submitTagRegexPrompt : submitPrompt,
      tags: nonEmptyTags,
      rules: normalizedRules,
      sample: submitSample,
      fillers: existingItem?.fillers || {
        '[สถานที่]': 'หอคอยดารา',
        '[ความคิด]': 'อยากคุยกับคุณให้นานกว่านี้อีกนิด',
      },
    };

    if (isEditingExisting) {
      setCodes((prev) => prev.map((c) => (c.slug === cleanSlug ? newEntry : c)));
    } else {
      setCodes((prev) => [newEntry, ...prev]);
    }
    if (authUserId) {
      const existingId = isEditingExisting ? codeIdBySlug[cleanSlug] : undefined;
      void publishCodeDb(newEntry, authUserId, existingId).then((res) => {
        if (res.error) {
          addToast('⚠️ บันทึกลงฐานข้อมูลไม่สำเร็จ: ' + res.error, 'err');
        } else if (res.id) {
          setCodeIdBySlug((prev) => ({ ...prev, [cleanSlug]: res.id! }));
        }
      });
    }
    resetSubmitForm();
    setJumpHighlightSlug(cleanSlug);
    if (!calm) {
      setShowUploadFx(true);
      setTimeout(() => setShowUploadFx(false), 2800);
    }
    addToast('เย้! โค้ดใหม่ถูกเก็บเข้าห้องสมุดแล้ว ♡', 'ok');
    navigateTo(`#/code/${cleanSlug}`);
  };

  // Start editing creator profile
  const openProfileEditor = (u: CreatorUser) => {
    setEditingProfileId(u.id);
    setProfName(u.name);
    setProfBio(u.bio);
    setProfAccent(u.accent);
    setProfEmoji(u.emoji || '🦋');
    setProfRules([...u.rules]);
    setProfContacts([...(u.contacts || [])]);
  };

  const saveProfileEdits = () => {
    if (!editingProfileId) return;
    if (!profName.trim()) {
      addToast('กรุณาใส่ชื่อเล่นครีเอเตอร์', 'err');
      return;
    }
    setUsers((prev) => ({
      ...prev,
      [editingProfileId]: {
        ...prev[editingProfileId],
        name: profName.trim(),
        bio: profBio.trim(),
        accent: profAccent,
        emoji: profEmoji,
        rules: profRules.map((r) => r.trim()).filter(Boolean),
        contacts: profContacts.filter((c) => c.label.trim() || c.url.trim()),
      },
    }));
    if (authUserId && editingProfileId === authUserId) {
      void updateProfileDb(authUserId, {
        display_name: profName.trim(),
        bio: profBio.trim(),
        accent: profAccent,
        emoji: profEmoji,
        rules: profRules.map((r) => r.trim()).filter(Boolean),
        contacts: profContacts.filter((c) => c.label.trim() || c.url.trim()),
      });
    }
    setEditingProfileId(null);
    addToast('✨ บันทึกชื่อเล่น การตกแต่งโปรไฟล์ และกติกาการใช้งานของคุณเรียบร้อย!', 'ok');
  };

  /* ========= VIEW RENDERERS ========= */

  // 1. Catalog Page (/) — The Moonlit Library
  const renderCatalogView = () => {
    const noFilter = filterType === 'all' && !filterBeginner && !searchQuery.trim();
    const pinnedList = codes.filter((c) => c.pinned);
    const mainList = noFilter ? filteredCodes.filter((c) => !c.pinned) : filteredCodes;
    const countStatus = codes.filter((c) => c.type === 'status_single').length;
    const countCard = codes.filter((c) => c.type === 'card').length;
    const countTagRegex = codes.filter((c) => c.type === 'tag_regex').length;

    const scrollToCatalog = () => {
      const el = document.getElementById('catalog-toolbar');
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 82;
        window.scrollTo(0, Math.max(0, y));
      }
    };

    return (
      <>
        {/* SECTION A — HERO BANNER (ASSET 01 Looping Video, full aspect ratio, no covering text/buttons) */}
        <section className="hero" aria-label="แบนเนอร์ห้องสมุดตุ๊กตาใต้แสงจันทร์">
          <div className="hero-frame pearl">
            <div className="hero-lace-trim top" aria-hidden="true" />
            <div className="hero-sheen" aria-hidden="true" />
            <video
              className="hero-video"
              src={ASSETS.bannerVideo}
              poster={ASSETS.bannerPoster}
              autoPlay
              loop
              muted
              playsInline
              style={{ pointerEvents: 'none' }}
            />
            <div className="hero-lace-trim bottom" aria-hidden="true" />
          </div>
          {/* Decorative WebP Stickers around the Hero Frame (outside video canvas) */}
          <img
            className="sticker-deco float"
            src={ASSETS.crescentMoon}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            style={{ left: '-10px', top: '-18px', width: 'clamp(54px, 8vw, 84px)' }}
          />
          <img
            className="sticker-deco floatB"
            src={ASSETS.lantern}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            style={{ right: '-6px', top: '-16px', width: 'clamp(48px, 7.5vw, 76px)' }}
          />
          <img
            className="sticker-deco floatB"
            src={ASSETS.butterfly}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            style={{ left: '4%', bottom: '-22px', width: 'clamp(46px, 7vw, 70px)' }}
          />
          <img
            className="sticker-deco float"
            src={ASSETS.hydrangea}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            style={{ right: '3%', bottom: '-24px', width: 'clamp(56px, 8.5vw, 86px)' }}
          />
        </section>

        {/* Sticker #11 — Blank Center Ribbon Header */}
        <div className="hero-ribbon">
          <div className="ribbon">
            <span>Moonlit Doll Atelier</span>
          </div>
        </div>
        <p className="tagline">Soft wings. Sharp teeth. ♱</p>
        <p className="lead">
          คลังโค้ดแต่งแชทบอทโรลเพลย์ Rubii AI โดยจูเล (immajuju) · เลือกโค้ด ปรับสี/รูป แล้วก๊อปวางได้ทันที
        </p>

        {/* Trust Pills — Clear Reassurance at a Glance */}
        <div className="ju-trust-pills" aria-label="จุดเด่นของโค้ดบ้านจู">
          <span className="ju-trust-pill">✅ จูเทสในรูบี้ (Rubii) มาให้ครบแล้ว</span>
          <span className="ju-trust-pill">📋 ก๊อปวางตามเลขช่องได้เลย ไม่ต้องแก้โค้ดเอง</span>
          <span className="ju-trust-pill">💬 งงตรงไหนทักถามจูได้ตลอดคับ 🫶🏻🧚🏻‍♀️</span>
        </div>

        {/* SECTION B — WELCOME NOTE (Jule's 16yo Roleplay Creator Persona + Rubii Tested Promo + Direct Contact Links) */}
        <section className="welcome-letter lace" aria-label="จดหมายต้อนรับจากจูเล เจ้าของห้องสมุด">
          <img
            className="sticker-deco"
            src={ASSETS.satinBow}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            style={{ left: '22px', top: '-22px', width: '58px' }}
          />
          <img
            className="sticker-deco float"
            src={ASSETS.lily}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            style={{ right: '16px', top: '-18px', width: '56px' }}
          />
          <div>
            <p className="cinzel-kicker" style={{ margin: '0 0 4px' }}>
              A NOTE FROM JULE (จูเล · 16 Y/O ROLEPLAY BOT CREATOR) · #IMMAJUJU
            </p>
            <h2 className="cute" style={{ margin: '0 0 8px', fontSize: 'clamp(21px, 3.5vw, 28px)', color: '#40343F' }}>
              หวัดดีคับเหล่าครี หรือผู้เล่นที่อยากผันตัวเป็นครี! 🫶🏻🧚🏻‍♀️
            </h2>
            <p style={{ margin: '0 0 8px', lineHeight: 1.8, color: '#594B5B', fontSize: '15px' }}>
              จูทำเว็บนี้มาให้เป็นตัวช่วยในการออกแบบและศึกษาระบบ <b>Tag & Regex</b> รวมถึงการ์ดแนะนำตัวละครและกล่องสถานะใน Rubii AI คับ ใครไม่มีพื้นฐานหรืองง ติดขัดตรงไหนถามได้คับ มาเมคเฟรนกับจูได้น้า ฝากเด็กๆ บ้านจู (<code>#immajuju</code>) ด้วยคับ 🫶🏻🧚🏻‍♀️
            </p>

            {/* Promotional Guarantee Callout */}
            <div className="ju-promo-callout">
              <b>✨ การันตีโดยจู: โค้ดทุกชิ้นในคลัง จูเทสในรูบี้ (Rubii) มาให้เรียบร้อยแล้วคับ!</b>
              ก๊อปวางตามช่องที่จูแยกไว้ให้ได้เลย ไม่ต้องกลัวโค้ดพัง (ช่อง CSS ส่วนกลางจูก็ตัดแท็ก <code>&lt;style&gt;</code> ออกให้แล้ว) ถ้าเอาไปใส่แล้วมีปัญหาหรืองงตรงไหน ติดต่อตามช่องทางที่จูให้ไว้ด้านล่างได้เลยคับ!
            </div>

            {/* Direct Contact Strip right inside the Welcome Card */}
            <div className="ju-contact-strip" aria-label="ช่องทางติดต่อจูโดยตรง">
              <a
                className="ju-contact-btn"
                href={CONTACT_INFO.fbUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                📘 FB: {CONTACT_INFO.fbLabel} ↗
              </a>
              <button
                type="button"
                className="ju-contact-btn"
                onClick={() =>
                  handleCopyText(
                    CONTACT_INFO.discordId,
                    `คัดลอกไอดี Discord "${CONTACT_INFO.discordId}" ของจูแล้ว ทักมาเมคเฟรนได้เลยคับ! 🫶🏻`
                  )
                }
              >
                💬 Discord: {CONTACT_INFO.discordId} (กดก๊อป)
              </button>
              <a
                className="ju-contact-btn"
                href={CONTACT_INFO.discordServer}
                target="_blank"
                rel="noopener noreferrer"
              >
                🏰 Discord Server บ้านจู ↗
              </a>
              <a
                className="ju-contact-btn"
                href={CONTACT_INFO.rubiiHome}
                target="_blank"
                rel="noopener noreferrer"
              >
                ♱ แท็กบ้าน #immajuju ↗
              </a>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                marginTop: '14px',
              }}
            >
              <span className="signature-script">With love, immajuju ♡</span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <a
                  className="jelly sm"
                  href="#/guide"
                  onClick={(e) => navigateTo('#/guide', e)}
                >
                  📖 มือใหม่ดูวิธีวางโค้ด 3 นาที
                </a>
                <a
                  className="btn-glass sm"
                  href="#/contact"
                  onClick={(e) => navigateTo('#/contact', e)}
                >
                  📜 กติกา & ช่องทางติดต่อจู
                </a>
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="heart-frame-wrap">
              <img
                className="heart-frame-bg"
                src={ASSETS.heartFrame}
                alt=""
                aria-hidden="true"
                loading="eager"
                fetchPriority="high"
                decoding="sync"
              />
              <img
                className="welcome-ju-img float"
                src={ASSETS.juBook}
                alt="จิบิจูกอดหนังสือเวทมนตร์ต้อนรับเข้าห้องสมุด"
                loading="eager"
                fetchPriority="high"
                decoding="sync"
              />
            </div>
          </div>
        </section>

        {/* 3-Step Visual Roadmap so Beginners Never Feel Lost */}
        <section className="how-steps-bar" aria-label="3 ขั้นตอนใช้งานง่ายๆ">
          <div className="how-step-item">
            <span className="how-step-num">1</span>
            <div>
              <b>เลือกหมวดโค้ดที่อยากใช้</b>
              <span>แยก 3 หมวดชัดเจน: กล่องสถานะมือใหม่, การ์ดตัวละคร 2 ช่อง, หรือชุด Tag & Regex</span>
            </div>
          </div>
          <div className="how-step-item">
            <span className="how-step-num">2</span>
            <div>
              <b>กดดูหน้าโค้ด & ปรับสี/รูปได้เอง</b>
              <span>กดปุ่ม “📖 กดดูโค้ด & ก๊อปวาง” เพื่อลองเล่นพรีวิวและเปลี่ยนสีหรือรูปตามใจชอบ</span>
            </div>
          </div>
          <div className="how-step-item">
            <span className="how-step-num">3</span>
            <div>
              <b>ก๊อปวางใน Rubii ได้เลย!</b>
              <span>จูเทสในรูบี้มาให้แล้ว กดปุ่มคัดลอกทีละช่องไปวางตามเลขช่องในรูบี้ได้ทันทีคับ</span>
            </div>
          </div>
        </section>

        {/* SECTION C — CLEAR CATEGORY SHORTCUTS (4 ปุ่มเลือกหมวดโค้ด ไม่งง ไม่ปนกับปุ่มเครื่องมือ) */}
        <div className="sec-head" style={{ marginTop: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src={ASSETS.vineLeaves}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="sync"
              style={{ width: '38px', height: '38px', objectFit: 'contain' }}
            />
            <div>
              <span className="cinzel-kicker" style={{ display: 'block', fontSize: '11px' }}>
                STEP 1 · CHOOSE CODE CATEGORY
              </span>
              <h2 className="sec-title">เลือกหมวดโค้ดที่ต้องการ · {codes.length} โค้ดพร้อมใช้</h2>
            </div>
          </div>
          <span className="muted small">แตะหมวดด้านล่างเพื่อกรองดูโค้ดแต่ละแบบได้ทันที</span>
        </div>

        <section className="magic-quick-bar" aria-label="เลือกหมวดโค้ด">
          <button
            type="button"
            className={`magic-tool-card tap ${filterType === 'all' && !filterBeginner ? 'is-active' : ''}`}
            onClick={() => {
              setFilterType('all');
              setFilterBeginner(false);
              scrollToCatalog();
            }}
          >
            <span className="magic-tool-ic">
              <img
                src={ASSETS.ancientBook}
                alt=""
                loading="eager"
                decoding="sync"
                style={{ width: '30px', height: '30px', objectFit: 'contain' }}
              />
            </span>
            <div>
              <b className="cute" style={{ fontSize: '15.5px', display: 'block' }}>
                ดูโค้ดทั้งหมด ({codes.length})
              </b>
              <span className="muted small">
                รวมโค้ดทุกหมวดในคลังที่จูเทสในรูบี้มาให้แล้ว พร้อมก๊อปวางทันที
              </span>
            </div>
          </button>

          <button
            type="button"
            className={`magic-tool-card tap ${filterType === 'status_single' ? 'is-active' : ''}`}
            onClick={() => {
              setFilterType('status_single');
              setFilterBeginner(false);
              scrollToCatalog();
            }}
          >
            <span className="magic-tool-ic">
              <img
                src={ASSETS.lantern}
                alt=""
                loading="eager"
                decoding="sync"
                style={{ width: '30px', height: '30px', objectFit: 'contain' }}
              />
            </span>
            <div>
              <b className="cute" style={{ fontSize: '15.5px', display: 'block' }}>
                1. โค้ดสถานะมือใหม่ ({countStatus})
              </b>
              <span className="muted small">
                วางใน Prompt ช่องเดียวจบ ไม่ต้องตั้ง Regex เหมาะกับมือใหม่สุดๆ
              </span>
            </div>
          </button>

          <button
            type="button"
            className={`magic-tool-card tap ${filterType === 'card' ? 'is-active' : ''}`}
            onClick={() => {
              setFilterType('card');
              setFilterBeginner(false);
              scrollToCatalog();
            }}
          >
            <span className="magic-tool-ic">
              <img
                src={ASSETS.heartFrame}
                alt=""
                loading="eager"
                decoding="sync"
                style={{ width: '30px', height: '30px', objectFit: 'contain' }}
              />
            </span>
            <div>
              <b className="cute" style={{ fontSize: '15.5px', display: 'block' }}>
                2. การ์ดแนะนำตัวละคร ({countCard})
              </b>
              <span className="muted small">
                แยก 2 ช่องพร้อมวาง: ช่อง 1 HTML+JS คำโปรย และช่อง 2 CSS ส่วนกลาง
              </span>
            </div>
          </button>

          <button
            type="button"
            className={`magic-tool-card tap ${filterType === 'tag_regex' ? 'is-active' : ''}`}
            onClick={() => {
              setFilterType('tag_regex');
              setFilterBeginner(false);
              scrollToCatalog();
            }}
          >
            <span className="magic-tool-ic">
              <img
                src={ASSETS.satinBow}
                alt=""
                loading="eager"
                decoding="sync"
                style={{ width: '30px', height: '30px', objectFit: 'contain' }}
              />
            </span>
            <div>
              <b className="cute" style={{ fontSize: '15.5px', display: 'block' }}>
                3. ชุด Tag & Regex ({countTagRegex})
              </b>
              <span className="muted small">
                ครบ 4 ส่วน: แท็กตกแต่ง ($1) + CSS แยกพาร์ท + Regex ช่องเดียว + Prompt
              </span>
            </div>
          </button>
        </section>

        {/* Secondary Creator Tools Strip — Separated from Category Filters so UI is Clean */}
        <section className="creator-tools-bar glass" aria-label="เครื่องมือช่วยครีเอเตอร์">
          <div>
            <b className="cute" style={{ fontSize: '15px', color: 'var(--ink)' }}>
              🛠️ เครื่องมือช่วยครีเอเตอร์ & คู่มือมือใหม่:
            </b>
            <span className="muted small" style={{ marginLeft: '8px' }}>
              รวมโค้ดหลายชิ้น ตรวจเช็กโค้ดพัง หรือลงผลงานโค้ดของคุณเอง
            </span>
          </div>
          <div className="creator-tools-links">
            <a
              className="btn-glass sm"
              href="#/guide"
              onClick={(e) => navigateTo('#/guide', e)}
            >
              📖 คู่มือวิธีวางโค้ด
            </a>
            <button
              type="button"
              className="btn-glass sm"
              onClick={() => setBasketOpen(true)}
            >
              🧺 ตะกร้ารวมโค้ด ({basketSlugs.size})
            </button>
            <a
              className="jelly sm"
              href="#/sticker-box"
              onClick={(e) => navigateTo('#/sticker-box', e)}
            >
              🎀 ตู้สติ๊กเกอร์ DIY
            </a>
            <a
              className="btn-glass sm"
              href="#/doctor"
              onClick={(e) => navigateTo('#/doctor', e)}
            >
              🩺 หมอตรวจซ่อมโค้ด
            </a>
            <a
              className="btn-glass sm"
              href="#/requests"
              onClick={(e) => navigateTo('#/requests', e)}
            >
              🗳️ รีเควสโค้ดกับจู
            </a>
            <a
              className="jelly sm"
              href="#/submit"
              onClick={(e) => navigateTo('#/submit', e)}
            >
              ✦ สร้าง / ลงโค้ดใหม่
            </a>
          </div>
        </section>

        {/* SECTION D — CODE CATALOG */}
        <section id="catalog-toolbar" className="toolbar glass" aria-label="ค้นหาและกรองโค้ด">
          <label className="search">
            <span className="ic" aria-hidden="true">
              🔍
            </span>
            <span className="sr">ค้นหาโค้ด</span>
            <input
              className="field"
              type="search"
              placeholder="ค้นหาชื่อโค้ด, คำอธิบาย, การ์ดตัวละคร, HUD, บับเบิล..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>
          <div className="tool-row">
            <div className="chips" role="group" aria-label="กรอง 3 ประเภทโค้ด">
              <button
                type="button"
                className="chip"
                aria-pressed={filterType === 'all'}
                onClick={() => setFilterType('all')}
              >
                ทั้งหมด ({codes.length})
              </button>
              {(Object.keys(CODE_TYPES) as CodeCategoryType[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className="chip"
                  aria-pressed={filterType === k}
                  onClick={() => setFilterType(k)}
                >
                  {CODE_TYPES[k].icon} {CODE_TYPES[k].label}
                </button>
              ))}
              <button
                type="button"
                className="chip"
                aria-pressed={filterBeginner}
                onClick={() => setFilterBeginner(!filterBeginner)}
              >
                🌱 สำหรับมือใหม่
              </button>
            </div>
            <div className="seg" role="group" aria-label="เรียงลำดับ">
              <button
                type="button"
                aria-pressed={sortMode === 'new'}
                onClick={() => setSortMode('new')}
              >
                ล่าสุด
              </button>
              <button
                type="button"
                aria-pressed={sortMode === 'pop'}
                onClick={() => setSortMode('pop')}
              >
                ยอดนิยม
              </button>
            </div>
          </div>
        </section>

        {noFilter && pinnedList.length > 0 && (
          <>
            <div className="sec-head">
              <h2 className="sec-title">📌 โค้ดปักหมุดแนะนำโดยจู ({pinnedList.length})</h2>
              <span className="muted small">จูเทสในรูบี้มาให้ครบแล้ว แตะปุ่ม “📖 กดดูโค้ด & ก๊อปวาง” บนการ์ดได้เลยคับ</span>
            </div>
            <div className="rail">{pinnedList.map((c) => renderCodeCard(c, true))}</div>
          </>
        )}

        <div className="sec-head">
          <h2 className="sec-title">{noFilter ? '📚 โค้ดทั้งหมดในห้องสมุด' : '🔎 ผลการกรองโค้ด'}</h2>
          <span className="muted small">พบ {filteredCodes.length} รายการ · กดที่การ์ดเพื่อดูโค้ดและก๊อปวางได้เลย</span>
        </div>

        {isHydrating && codes.length === 0 ? (
          <div className="glass" style={{ padding: '28px', textAlign: 'center', marginTop: '14px' }}>
            <p className="cute" style={{ margin: 0, fontSize: '18px' }}>
              ✦ กำลังเปิดชั้นหนังสือเวทมนตร์...
            </p>
          </div>
        ) : mainList.length > 0 ? (
          <div className="grid-cards">{mainList.map((c) => renderCodeCard(c, false))}</div>
        ) : (
          <div className="glass pearl" style={{ padding: '36px 20px', textAlign: 'center' }}>
            <img
              className="float"
              src={ASSETS.goat}
              alt="น้องแพะผู้ช่วยประจำห้องสมุด"
              style={{ width: '126px', margin: '0 auto 12px', objectFit: 'contain' }}
            />
            <p className="cute" style={{ fontSize: '20px', margin: '0 0 6px' }}>
              “น้องแพะหาในห้องสมุดจนทั่วแล้ว แต่ยังไม่เจอโค้ดนี้เลยคับ”
            </p>
            <p className="muted small" style={{ margin: '0 0 16px' }}>
              ลองล้างตัวกรองทั้งหมด หรือแวะไปฝากรีเควสให้จูช่วยเสกโค้ดใหม่ได้เลยน้า 🫶🏻🧚🏻‍♀️
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="jelly sm"
                onClick={() => {
                  setFilterType('all');
                  setFilterBeginner(false);
                  setSearchQuery('');
                  addToast('↺ ล้างตัวกรองการค้นหาทั้งหมดแล้ว', 'info');
                }}
              >
                ↺ ล้างตัวกรองทั้งหมด
              </button>
              <a
                className="btn-glass sm"
                href="#/requests"
                onClick={(e) => navigateTo('#/requests', e)}
              >
                🗳️ ไปกระดานรีเควสให้จูทำเพิ่ม
              </a>
            </div>
          </div>
        )}
      </>
    );
  };

  // 2. Code View (/code/[slug])
  const renderCodeDetailView = (slug: string) => {
    const code = codes.find((c) => c.slug === slug);
    if (!code) {
      return (
        <section className="glass" style={{ padding: '32px', textAlign: 'center', marginTop: '24px' }}>
          <img
            className="float"
            src={ASSETS.goat}
            alt=""
            style={{ width: '110px', margin: '0 auto 10px' }}
          />
          <h1 className="cute">ไม่พบโค้ดนี้ในคลัง</h1>
          <a className="jelly" href="#/" onClick={(e) => navigateTo('#/', e)}>
            ← กลับคลังโค้ด
          </a>
        </section>
      );
    }

    const author = users[code.author] || users.ju;
    const typeInfo = CODE_TYPES[code.type];
    const vals = getCodeVars(code);
    const isBlueprint = hasCustomBlueprint(code);
    const currentOverrides =
      smartOverrides[code.slug] ?? loadSavedSmartOverrides(code.slug);
    const smartScan = scanCodeForSmartCustomize(code, vals);
    const blueprintCode = isBlueprint ? applyBlueprintOverrides(code, vals) : code;
    const effectiveCode = applyFontPairingToCode(applySmartOverrides(blueprintCode, currentOverrides), fontPairId);
    const blueprintEditCount = isBlueprint
      ? (code.vars || []).filter((v) => {
          const cur = (customVars[code.slug] || {})[v.key];
          return typeof cur === 'string' && cur.trim() !== '' && cur !== v.value;
        }).length
      : 0;
    const activeEditCount = blueprintEditCount + countActiveOverrides(currentOverrides) + (fontPairId !== 'original' ? 1 : 0);
    const steps = getInstallSteps(effectiveCode, vals);
    const totalCodeChars = steps.reduce(
      (sum, s) => sum + s.boxes.reduce((bSum, b) => bSum + b.content.length, 0),
      0
    );
    const estTokens = Math.max(1, Math.round(totalCodeChars / 3.2));

    const updateSmartOverride = (
      section: 'colors' | 'images' | 'texts',
      key: string,
      value: string
    ) => {
      const activeSessionKey = `${code.slug}::${pvBg}::${previewRestartNonce}`;
      const seeds = stablePreviewSeedsRef.current[activeSessionKey];
      if (section === 'texts') {
        const seedText = seeds?.texts[key] ?? key;
        const oldText = currentOverrides.texts[key] ?? key;
        broadcastToPreviewIframes({
          type: 'immajuju-apply-text',
          seedText,
          oldText,
          newText: value,
        });
      } else if (section === 'images') {
        const seedUrl = seeds?.images[key] ?? key;
        const oldUrl = currentOverrides.images[key] ?? key;
        broadcastToPreviewIframes({
          type: 'immajuju-apply-image',
          seedUrl,
          oldUrl,
          newUrl: value,
        });
      }
      setSmartOverrides((prev) => {
        const baseOv = prev[code.slug] ?? loadSavedSmartOverrides(code.slug);
        const nextOv: SmartOverrides = {
          ...baseOv,
          [section]: {
            ...baseOv[section],
            [key]: value,
          },
        };
        saveSmartOverridesLocal(code.slug, nextOv);
        return { ...prev, [code.slug]: nextOv };
      });
    };

    const applySmartColorBatch = (patch: Record<string, string>) => {
      setSmartOverrides((prev) => {
        const baseOv = prev[code.slug] ?? loadSavedSmartOverrides(code.slug);
        const nextOv: SmartOverrides = {
          ...baseOv,
          colors: {
            ...baseOv.colors,
            ...patch,
          },
        };
        saveSmartOverridesLocal(code.slug, nextOv);
        return { ...prev, [code.slug]: nextOv };
      });
    };

    const previewSessionKey = `${code.slug}::${pvBg}::${previewRestartNonce}`;
    if (!stablePreviewDocsRef.current[previewSessionKey]) {
      const seedTexts: Record<string, string> = {};
      const seedImages: Record<string, string> = {};
      if (isBlueprint) {
        (code.vars || []).forEach((v) => {
          const curVal = customVars[code.slug]?.[v.key] ?? v.value;
          if (v.type === 'image' || v.type === 'gif') {
            seedImages[v.key] = curVal;
          } else if (v.type !== 'color') {
            seedTexts[v.key] = curVal;
          }
        });
      } else {
        smartScan.images.forEach((im) => {
          seedImages[im.url] = currentOverrides.images[im.url] ?? im.url;
        });
        smartScan.texts.forEach((t) => {
          seedTexts[t.original] = currentOverrides.texts[t.original] ?? t.original;
        });
      }
      stablePreviewSeedsRef.current[previewSessionKey] = {
        texts: seedTexts,
        images: seedImages,
      };
      stablePreviewDocsRef.current[previewSessionKey] = buildPreviewSrcDoc(
        effectiveCode,
        vals,
        pvBg,
        simUser,
        simChar,
        isPreviewPaused,
        true
      );
    }
    const stableSrcDoc = stablePreviewDocsRef.current[previewSessionKey];
    const currentSessionSeeds = stablePreviewSeedsRef.current[previewSessionKey] || {
      texts: {},
      images: {},
    };

    const allEditablePoints: Array<{
      index: number;
      kind: 'image' | 'text';
      imgIndex?: number;
      key: string;
      label: string;
      originalVal: string;
      currentVal: string;
      seedVal: string;
    }> = [];

    if (isBlueprint) {
      let imgCounter = 0;
      (code.vars || []).forEach((v) => {
        if (v.type === 'color') return;
        const curVal = customVars[code.slug]?.[v.key] ?? v.value;
        if (v.type === 'image' || v.type === 'gif') {
          const myImgIdx = imgCounter++;
          allEditablePoints.push({
            index: allEditablePoints.length,
            kind: 'image',
            imgIndex: myImgIdx,
            key: v.key,
            label: v.label || `🖼 รูปภาพที่ ${myImgIdx + 1}`,
            originalVal: v.value,
            currentVal: curVal,
            seedVal: currentSessionSeeds.images[v.key] ?? v.value,
          });
        } else {
          allEditablePoints.push({
            index: allEditablePoints.length,
            kind: 'text',
            key: v.key,
            label: v.label || `💬 ข้อความ (${v.key})`,
            originalVal: v.value,
            currentVal: curVal,
            seedVal: currentSessionSeeds.texts[v.key] ?? v.value,
          });
        }
      });
    } else {
      smartScan.images.forEach((im, i) => {
        const curVal = currentOverrides.images[im.url] ?? im.url;
        allEditablePoints.push({
          index: allEditablePoints.length,
          kind: 'image',
          imgIndex: i,
          key: im.url,
          label: `${im.label} (#${i + 1})`,
          originalVal: im.url,
          currentVal: curVal,
          seedVal: currentSessionSeeds.images[im.url] ?? im.url,
        });
      });
      smartScan.texts.forEach((t) => {
        const curVal = currentOverrides.texts[t.original] ?? t.original;
        const previewSnippet =
          curVal.length > 28 ? `${curVal.slice(0, 28)}…` : curVal;
        allEditablePoints.push({
          index: allEditablePoints.length,
          kind: 'text',
          key: t.original,
          label: `${t.label} · “${previewSnippet}”`,
          originalVal: t.original,
          currentVal: curVal,
          seedVal: currentSessionSeeds.texts[t.original] ?? t.original,
        });
      });
    }

    const safePointIdx =
      allEditablePoints.length > 0
        ? ((activePointIdx % allEditablePoints.length) + allEditablePoints.length) %
          allEditablePoints.length
        : 0;
    const activePoint = allEditablePoints[safePointIdx] || null;

    const spotlightPointAtIndex = (targetIdx: number, shouldPause = true) => {
      if (allEditablePoints.length === 0) return;
      const normIdx =
        ((targetIdx % allEditablePoints.length) + allEditablePoints.length) %
        allEditablePoints.length;
      setActivePointIdx(normIdx);
      if (shouldPause) {
        setIsPreviewPaused(true);
        setInlineEditMode(true);
      }
      const pt = allEditablePoints[normIdx];
      if (!pt) return;
      broadcastToPreviewIframes({
        type: 'immajuju-spotlight-point',
        kind: pt.kind,
        seedVal: pt.seedVal,
        currentVal: pt.currentVal,
        imgIndex: pt.imgIndex,
        label: `📍 จุดที่ ${normIdx + 1}/${allEditablePoints.length} · ${pt.label}`,
        pauseOnInspect: shouldPause,
      });
    };

    const handleUpdatePointValue = (
      pt: (typeof allEditablePoints)[number],
      nextVal: string
    ) => {
      if (pt.kind === 'image') {
        broadcastToPreviewIframes({
          type: 'immajuju-apply-image',
          seedUrl: pt.seedVal,
          oldUrl: pt.currentVal,
          newUrl: nextVal,
        });
        if (isBlueprint) {
          setCustomVars((prev) => ({
            ...prev,
            [code.slug]: { ...(prev[code.slug] || {}), [pt.key]: nextVal },
          }));
        } else {
          updateSmartOverride('images', pt.key, nextVal);
        }
      } else {
        broadcastToPreviewIframes({
          type: 'immajuju-apply-text',
          seedText: pt.seedVal,
          oldText: pt.currentVal,
          newText: nextVal,
        });
        if (isBlueprint) {
          setCustomVars((prev) => ({
            ...prev,
            [code.slug]: { ...(prev[code.slug] || {}), [pt.key]: nextVal },
          }));
        } else {
          updateSmartOverride('texts', pt.key, nextVal);
        }
      }
    };

    const handleRestartPreviewAnimation = () => {
      delete stablePreviewDocsRef.current[previewSessionKey];
      delete stablePreviewSeedsRef.current[previewSessionKey];
      setIsPreviewPaused(false);
      setInlineEditMode(false);
      setPreviewRestartNonce((n) => n + 1);
      addToast('🔄 เริ่มเล่นแอนิเมชันใหม่ตั้งแต่ต้น (ข้อมูลที่แก้ไว้ยังอยู่ครบ 100%)', 'info');
    };

    const codeComments = comments[code.slug] || [];
    const directShareUrl = buildDirectCodeShareLink(window.location.origin, code.slug);
    const isHighlighted = jumpHighlightSlug === code.slug;
    const inBasket = basketSlugs.has(code.slug);

    return (
      <>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            marginTop: '14px',
          }}
        >
          <a className="btn-glass sm" href="#/" onClick={(e) => navigateTo('#/', e)}>
            ← กลับคลังโค้ด
          </a>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-glass sm"
              aria-pressed={inBasket}
              onClick={() => toggleBasketCode(code.slug)}
            >
              {inBasket ? '🧺 อยู่ในตะกร้ารวมโค้ดแล้ว ✓' : '＋ ใส่ตะกร้าเวทมนตร์รวมโค้ด'}
            </button>
            <button
              type="button"
              className="jelly lav sm"
              onClick={() => handleShareDirectLink(code)}
            >
              🔗 สร้างลิงก์แชร์เฉพาะโค้ดนี้ (กดแล้วเด้งมาทันที)
            </button>
          </div>
        </div>

        {/* Direct Share Link Banner */}
        <div
          className={`paper ${isHighlighted ? 'jump-highlight' : ''}`}
          style={{
            marginTop: '12px',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <b style={{ fontSize: '13.5px', color: '#4a2160' }}>
              ✦ ลิงก์ตรงเฉพาะโค้ดนี้ (เวลาอัปเดตโค้ดใหม่ โพสต์ลิงก์นี้แล้วคนกดจะเด้งมาหน้านี้ทันที ไม่ต้องเลื่อนหา)
            </b>
            <div
              style={{
                fontFamily: 'var(--mono)',
                fontSize: '12px',
                color: '#6e5179',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
                marginTop: '2px',
              }}
            >
              {directShareUrl}
            </div>
          </div>
          <button
            type="button"
            className="jelly sm"
            onClick={() =>
              handleCopyText(
                directShareUrl,
                '🔗 คัดลอกลิงก์ตรงของโค้ดนี้แล้ว นำไปโพสต์แชร์ให้เด้งมาหน้านี้ได้ทันที!'
              )
            }
          >
            ⧉ คัดลอกลิงก์แชร์
          </button>
        </div>

        <section className={`cv-head glass pearl ${isHighlighted ? 'jump-highlight' : ''}`}>
          <div
            className="cv-cover"
            style={{ background: code.cover.bg, position: 'relative', cursor: 'pointer' }}
            onClick={() => setQuickPreviewSlug(code.slug)}
            title="กดขยายดูพรีวิวเต็มจอ"
          >
            {code.type === 'card' && ((code.html?.length || 0) + (code.css?.length || 0)) > 15000 ? (
              <div className="cv-cover-lite">
                <span className="cv-cover-lite-icon">{typeInfo.icon}</span>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#fff5ee', lineHeight: 1.35 }}>
                  {code.title}
                </div>
                <span className="cv-cover-lite-cta">🔍 กดขยายดูพรีวิวเต็มจอ</span>
                <span style={{ fontSize: '11px', opacity: 0.78 }}>
                  (หรือเลื่อนลงเล่นพรีวิวจริงในห้องลองชุดด้านล่าง)
                </span>
              </div>
            ) : (
              <div className="cover-live-wrap" aria-hidden="true">
                <iframe
                  ref={coverIframeRef}
                  className="cover-live-iframe"
                  srcDoc={stableSrcDoc}
                  sandbox="allow-scripts"
                  tabIndex={-1}
                  title={`พรีวิวจริง ${code.title}`}
                />
                <div className="cover-hit-overlay" aria-hidden="true" />
              </div>
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="helps">
              <span className="type-pill static">
                {typeInfo.icon} {typeInfo.label} · {typeInfo.sub}
              </span>
              {newCodeSlugs.has(code.slug) && (
                <span className="new-pill static">✦ NEW</span>
              )}
              {code.pinned && (
                <span
                  className="type-pill static"
                  style={{
                    background: 'linear-gradient(180deg,#fff2c9,#f6d58a)',
                    color: '#5a3b05',
                  }}
                >
                  📌 ปักหมุด
                </span>
              )}

            </div>
            <h1 className="cute" style={{ fontSize: 'clamp(22px, 4vw, 30px)', margin: '8px 0 4px' }}>
              {code.title}
            </h1>
            <p style={{ margin: 0, color: 'var(--ink2)' }}>{code.desc}</p>
            <div className="helps" style={{ marginTop: '10px' }}>
              {code.helps.map((h) =>
                HELP_BADGES[h] ? (
                  <span key={h} className={`help ${h}`}>
                    {HELP_BADGES[h].i} {HELP_BADGES[h].t}
                  </span>
                ) : null
              )}
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px 14px',
                alignItems: 'center',
                fontSize: '13px',
                color: 'var(--ink3)',
                marginTop: '10px',
              }}
            >
              <a className="author" href={`#/u/${author.id}`}>
                {renderAvatar(author, 30)}
                <span>{author.name}</span>
              </a>
              <span className={`badge ${author.role === 'admin' ? 'admin' : ''}`}>
                {author.badge}
              </span>
              <span>🕰 อัปเดต {fmtDate(code.updated)}</span>
              <span>👁 {code.views.toLocaleString()}</span>
            </div>

            <div className="react-row" role="group" aria-label="แสดงความรู้สึกต่อโค้ด">
              <button
                type="button"
                className={`react ${likedSlugs.has(code.slug) ? 'liked' : ''}`}
                aria-pressed={likedSlugs.has(code.slug)}
                onClick={() => toggleReaction(code.slug, 'like')}
              >
                ♡ ถูกใจ <span>{code.likes}</span>
              </button>
              <button
                type="button"
                className="react"
                aria-pressed={savedSlugs.has(code.slug)}
                onClick={() => toggleReaction(code.slug, 'save')}
              >
                🔖 เซฟ <span>{code.saves}</span>
              </button>
              <button
                type="button"
                className="react"
                aria-pressed={firedSlugs.has(code.slug)}
                onClick={() => toggleReaction(code.slug, 'fire')}
              >
                🔥 ปัง! <span>{code.fires}</span>
              </button>
              <button
                type="button"
                className="react"
                aria-pressed={inBasket}
                onClick={() => toggleBasketCode(code.slug)}
              >
                🧺 {inBasket ? 'อยู่ในตะกร้าแล้ว' : 'ใส่ตะกร้ารวมโค้ด'}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="btn-glass sm"
                  aria-pressed={code.pinned}
                  onClick={() => togglePinCode(code.slug)}
                >
                  📌 {code.pinned ? 'เลิกปักหมุด' : 'ปักหมุดโค้ด'}
                </button>
              )}
              {currentUser?.id === code.author && (
                <>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() => startEditingCode(code)}
                  >
                    ✎ แก้ไขโค้ด
                  </button>
                  {confirmDeleteSlug === code.slug ? (
                    <span style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="jelly sm"
                        style={{ background: 'linear-gradient(180deg, #e07b96, #a63a59)', color: '#fff' }}
                        onClick={() => handleDeleteCode(code.slug)}
                      >
                        ✓ ยืนยันลบโค้ด
                      </button>
                      <button
                        type="button"
                        className="btn-glass sm"
                        onClick={() => setConfirmDeleteSlug(null)}
                      >
                        ยกเลิก
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => setConfirmDeleteSlug(code.slug)}
                    >
                      🗑 ลบโค้ด
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        <div className="cv-grid">
          <section className="glass" style={{ padding: '16px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                marginBottom: '10px',
                flexWrap: 'wrap',
              }}
            >
              <h2 className="cute" style={{ margin: 0, fontSize: '18px' }}>
                👁 ห้องลองชุดแชทจำลอง (กดเล่นได้จริง)
              </h2>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <div className="seg" role="group" aria-label="สลับขนาดหน้าจอพรีวิว">
                  <button
                    type="button"
                    aria-pressed={deviceFrame === 'mobile'}
                    onClick={() => setDeviceFrame('mobile')}
                  >
                    📱 มือถือ
                  </button>
                  <button
                    type="button"
                    aria-pressed={deviceFrame === 'ipad'}
                    onClick={() => setDeviceFrame('ipad')}
                  >
                    📟 ไอแพด
                  </button>
                  <button
                    type="button"
                    aria-pressed={deviceFrame === 'full'}
                    onClick={() => setDeviceFrame('full')}
                  >
                    🖥 เต็มจอ
                  </button>
                </div>
                <div className="seg" role="group" aria-label="พื้นหลังพรีวิว">
                  <button
                    type="button"
                    aria-pressed={pvBg === 'dark'}
                    onClick={() => setPvBg('dark')}
                  >
                    ☾ มืด
                  </button>
                  <button
                    type="button"
                    aria-pressed={pvBg === 'light'}
                    onClick={() => setPvBg('light')}
                  >
                    ☀ สว่าง
                  </button>
                </div>
              </div>
            </div>

            {/* Simulator {{user}} and {{char}} test bar */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                gap: '8px',
                marginBottom: '10px',
              }}
            >
              <label style={{ fontSize: '12px', color: 'var(--ink2)' }}>
                ชื่อผู้เล่นจำลอง <code>{'{{user}}'}</code>
                <input
                  className="field sm"
                  style={{ marginTop: '3px', minHeight: '34px', padding: '4px 10px' }}
                  value={simUser}
                  onChange={(e) => {
                    const nextU = e.target.value;
                    broadcastToPreviewIframes({
                      type: 'immajuju-apply-text',
                      seedText: simUser,
                      oldText: simUser,
                      newText: nextU,
                    });
                    setSimUser(nextU);
                  }}
                  placeholder="คุณ"
                />
              </label>
              <label style={{ fontSize: '12px', color: 'var(--ink2)' }}>
                ชื่อบอทจำลอง <code>{'{{char}}'}</code>
                <input
                  className="field sm"
                  style={{ marginTop: '3px', minHeight: '34px', padding: '4px 10px' }}
                  value={simChar}
                  onChange={(e) => {
                    const nextC = e.target.value;
                    broadcastToPreviewIframes({
                      type: 'immajuju-apply-text',
                      seedText: simChar,
                      oldText: simChar,
                      newText: nextC,
                    });
                    setSimChar(nextC);
                  }}
                  placeholder="Kael Noctis"
                />
              </label>
            </div>

            {/* Live Preview Playback & Point-by-Point Inspector Bar (ย้อนหลัง · หยุด · เล่นต่อ · เริ่มใหม่ + แก้ทีละจุดโดยแอนิเมชันไม่เริ่มใหม่) */}
            <div className="ju-live-transport-box">
              <div className="ju-live-transport-top">
                <div className="ju-live-transport-btns" role="group" aria-label="ควบคุมแอนิเมชันและดูทีละจุด">
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() => {
                      if (allEditablePoints.length > 0) {
                        spotlightPointAtIndex(safePointIdx - 1, true);
                      } else {
                        setIsPreviewPaused(true);
                        broadcastToPreviewIframes({ type: 'immajuju-playback', action: 'rewind' });
                      }
                    }}
                    title="ย้อนกลับไปดูและแก้จุดก่อนหน้า"
                  >
                    ⏮ ย้อนหลัง
                  </button>
                  <button
                    type="button"
                    className={`btn-glass sm ${isPreviewPaused ? 'ju-dock-active' : ''}`}
                    aria-pressed={isPreviewPaused}
                    onClick={() => {
                      setIsPreviewPaused(true);
                      setInlineEditMode(true);
                      broadcastToPreviewIframes({ type: 'immajuju-playback', action: 'pause' });
                      if (activePoint) {
                        spotlightPointAtIndex(safePointIdx, true);
                      }
                    }}
                    title="หยุดแอนิเมชันและหน้าโหลดเดอร์ชั่วคราวเพื่อดูหรือแก้ไข"
                  >
                    ⏸ หยุด
                  </button>
                  <button
                    type="button"
                    className={`btn-glass sm ${!isPreviewPaused ? 'ju-dock-active' : ''}`}
                    aria-pressed={!isPreviewPaused}
                    onClick={() => {
                      setIsPreviewPaused(false);
                      setInlineEditMode(false);
                      broadcastToPreviewIframes({ type: 'immajuju-playback', action: 'play' });
                    }}
                    title="เล่นแอนิเมชันต่อจากจุดเดิมโดยไม่เริ่มใหม่"
                  >
                    ▶️ เล่นต่อ
                  </button>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() => {
                      if (allEditablePoints.length > 0) {
                        spotlightPointAtIndex(safePointIdx + 1, true);
                      }
                    }}
                    title="ขยับไปดูและแก้จุดถัดไปทีละจุด"
                  >
                    ⏭ จุดถัดไป
                  </button>
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={handleRestartPreviewAnimation}
                    title="เริ่มเล่นแอนิเมชันเปิดตัวการ์ดใหม่ตั้งแต่ต้น (ข้อมูลที่แก้ไว้ไม่หาย)"
                  >
                    🔄 เริ่มใหม่
                  </button>
                  {allEditablePoints.length > 0 && !(isPreviewPaused || inlineEditMode) && (
                    <button
                      type="button"
                      className="jelly sm"
                      onClick={() => spotlightPointAtIndex(safePointIdx, true)}
                      title="หยุดแอนิเมชันและเปิดแถบชี้จุดแก้ทีละข้อบนการ์ด"
                    >
                      🎯 ชี้จุดแก้ทีละข้อ ({allEditablePoints.length})
                    </button>
                  )}
                </div>

                <span className={`ju-transport-state-pill ${isPreviewPaused ? 'is-paused' : 'is-playing'}`}>
                  {isPreviewPaused
                    ? '⏸ หยุดอยู่ · แตะ 1 ทีเล่นลูกเล่น · แตะ 2 ทีแก้สดบนการ์ด หรือพิมพ์แก้ด้านล่าง'
                    : '▶️ กำลังเล่น · แตะ 1 ทีเล่นลูกเล่นการ์ด · แตะ 2 ทีเพื่อแก้ไขจุดนั้น'}
                </span>
              </div>

              {activePoint && (isPreviewPaused || inlineEditMode) && (
                <div className="ju-point-inspector-row">
                  <div className="ju-point-selector-bar">
                    <span className="ju-point-badge">
                      📍 จุดที่ {safePointIdx + 1} / {allEditablePoints.length}
                    </span>
                    <select
                      className="field sm ju-point-select"
                      aria-label="เลือกจุดที่ต้องการดูและแก้ไขบนการ์ด"
                      value={safePointIdx}
                      onChange={(e) => spotlightPointAtIndex(Number(e.target.value), true)}
                    >
                      {allEditablePoints.map((pt, idx) => (
                        <option key={`${pt.kind}-${pt.key}-${idx}`} value={idx}>
                          จุดที่ {idx + 1}/{allEditablePoints.length}: {pt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => spotlightPointAtIndex(safePointIdx, true)}
                      title="เปิดหน้า/สไลด์ของจุดนี้และชี้ตำแหน่งบนการ์ด"
                    >
                      🎯 ชี้จุดนี้บนการ์ด
                    </button>
                  </div>

                  <div className="ju-point-editor-input-row">
                    {activePoint.kind === 'image' && (
                      <img
                        src={activePoint.currentVal || activePoint.originalVal}
                        alt=""
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '8px',
                          objectFit: 'cover',
                          border: '1.5px solid #d8b4fe',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <input
                      className="field sm"
                      style={{ flex: '1 1 220px', minHeight: '36px' }}
                      value={activePoint.currentVal}
                      onChange={(e) => handleUpdatePointValue(activePoint, e.target.value)}
                      placeholder={
                        activePoint.kind === 'image'
                          ? 'วางลิงก์รูปใหม่ https://... (เปลี่ยนบนการ์ดทันที ไม่รีเซ็ตแอนิเมชัน)'
                          : `พิมพ์ข้อความใหม่แทน "${activePoint.originalVal}"`
                      }
                    />
                    <button
                      type="button"
                      className="jelly sm"
                      onClick={() => spotlightPointAtIndex(safePointIdx + 1, true)}
                    >
                      จุดถัดไป ⏭
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="device-stage">
              <div className={`device-bezel ${deviceFrame}`}>
                <div className="device-notch" aria-hidden="true">
                  <span>Rubii AI · {deviceFrame === 'mobile' ? '390px' : deviceFrame === 'ipad' ? '768px iPad' : 'Full'}</span>
                  <span className="device-pill" />
                  <span>100% ✦</span>
                </div>
                <div className={`pv-frame ${code.type === 'card' ? 'is-card' : ''}`} style={{ borderRadius: 0, border: 0 }}>
                  <iframe
                    ref={detailIframeRef}
                    srcDoc={stableSrcDoc}
                    sandbox="allow-scripts"
                    title={`พรีวิว ${code.title}`}
                  />
                </div>
              </div>
            </div>
          </section>

          {(() => {
            const prepSummary = buildCardPrepSummary(isBlueprint, code.vars || [], smartScan);

            inlineHandlerRef.current = (ev: MessageEvent) => {
              const d = ev.data;
              if (!d || typeof d !== 'object') return;
              if (d.type === 'immajuju-playback-state') {
                setIsPreviewPaused(!!d.paused);
                if (typeof d.editMode === 'boolean') {
                  setInlineEditMode(d.editMode);
                }
              } else if (d.type === 'immajuju-focus-point' && d.kind === 'text') {
                setIsPreviewPaused(true);
                setInlineEditMode(true);
                const seedVal = String(d.seedVal || '').trim();
                const currentVal = String(d.currentVal || '').trim();
                const foundIdx = allEditablePoints.findIndex(
                  (pt) =>
                    pt.kind === 'text' &&
                    (pt.seedVal.trim() === seedVal ||
                      pt.currentVal.trim() === currentVal ||
                      pt.originalVal.trim() === seedVal)
                );
                if (foundIdx !== -1) {
                  setActivePointIdx(foundIdx);
                }
              } else if (d.type === 'immajuju-inline-edit' && d.kind === 'text' && d.oldText && d.newText) {
                const seedText = String(d.seedText || '').trim();
                const oldText = String(d.oldText).trim();
                const newText = String(d.newText).trim();
                if (isBlueprint) {
                  const matchedVar = (code.vars || []).find(
                    (v) =>
                      v.type !== 'color' &&
                      v.type !== 'image' &&
                      ((customVars[code.slug]?.[v.key] || v.value).trim() === oldText ||
                        (currentSessionSeeds.texts[v.key] || '').trim() === seedText ||
                        v.value.trim() === oldText ||
                        (v.target || '').trim() === oldText)
                  );
                  if (matchedVar) {
                    setCustomVars((prev) => ({
                      ...prev,
                      [code.slug]: { ...(prev[code.slug] || {}), [matchedVar.key]: newText },
                    }));
                    addToast(`✨ แก้ "${matchedVar.label}" บนการ์ดแล้ว (แอนิเมชันไม่เริ่มใหม่)`, 'ok');
                    return;
                  }
                }
                const matchedToken = smartScan.texts.find(
                  (t) =>
                    t.original === oldText ||
                    t.original === seedText ||
                    (currentSessionSeeds.texts[t.original] || '').trim() === seedText ||
                    (currentOverrides.texts[t.original] || '').trim() === oldText
                );
                const chainedEntry = Object.entries(currentOverrides.texts).find(
                  ([, curVal]) => (curVal || '').trim() === oldText
                );
                const targetKey = matchedToken
                  ? matchedToken.original
                  : chainedEntry
                  ? chainedEntry[0]
                  : seedText || oldText;
                updateSmartOverride('texts', targetKey, newText);
                addToast('✨ บันทึกคำที่แก้บนการ์ดแล้ว (แอนิเมชันไม่เริ่มใหม่)', 'ok');
              } else if (d.type === 'immajuju-inline-pick-image' && d.oldUrl) {
                setIsPreviewPaused(true);
                setInlineEditMode(true);
                const seedUrl = String(d.seedUrl || d.oldUrl);
                const oldUrl = String(d.oldUrl);
                const foundImgIdx = allEditablePoints.findIndex(
                  (pt) =>
                    pt.kind === 'image' &&
                    (pt.seedVal === seedUrl ||
                      pt.currentVal === oldUrl ||
                      pt.originalVal === seedUrl ||
                      pt.imgIndex === d.index)
                );
                if (foundImgIdx !== -1) {
                  setActivePointIdx(foundImgIdx);
                }
                setInlineImageEdit({ oldUrl, draftUrl: '' });
                addToast('🖼 เลือกรูปจุดนี้แล้ว — วางลิงก์รูปใหม่ในช่องแก้ทีละจุดด้านบนได้เลย', 'info');
              }
            };

            return (
              <>
                <section className="paper lace ju-wardrobe-dock">
                  {/* Card Prep Summary Pill Row */}
                  <div className="ju-prep-summary-row">
                    <span className="ju-prep-chip">
                      🖼 {prepSummary.imageCount > 0 ? `ต้องเตรียมรูป ${prepSummary.imageCount} ใบ` : 'ไม่ต้องใช้รูป'}
                    </span>
                    <span className="ju-prep-chip">
                      📝 ข้อมูล {prepSummary.textCount} ช่อง
                      {prepSummary.essentialTopics.length > 0
                        ? ` (${prepSummary.essentialTopics.slice(0, 3).join(' · ')}${prepSummary.essentialTopics.length > 3 ? ' ...' : ''})`
                        : ''}
                    </span>
                  </div>

                  <div className="ju-wardrobe-dock-row">
                    <button
                      type="button"
                      className="jelly sm"
                      onClick={() => {
                        const allTxt = steps
                          .map(
                            (s, i) =>
                              `===== ${i + 1}) ${s.title} =====\n(${s.where})\n` +
                              s.boxes.map((b) => b.content).join('\n\n')
                          )
                          .join('\n\n');
                        handleCopyText(
                          allTxt,
                          activeEditCount > 0
                            ? '⧉ คัดลอกโค้ดที่ใส่ข้อมูลแล้วเรียบร้อย!'
                            : '⧉ คัดลอกโค้ดทั้งหมดเรียบร้อยแล้ว!'
                        );
                      }}
                    >
                      ⧉ Copy โค้ดของฉัน
                    </button>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() => {
                        const fullHtml = buildPreviewSrcDoc(effectiveCode, vals, pvBg, simUser, simChar, false, false);
                        downloadTextFile(`${code.slug}-custom.html`, fullHtml);
                      }}
                    >
                      ⤓ .html
                    </button>
                    {(code.type === 'tag_regex' ||
                      (effectiveCode.tags && effectiveCode.tags.length > 0) ||
                      (effectiveCode.rules && effectiveCode.rules.length > 0)) && (
                      <button
                        type="button"
                        className="btn-glass sm"
                        onClick={() => {
                          const pack = buildRubiiStylePackFromCodeEntry(effectiveCode);
                          const fname = downloadRubiiStylePackJson(
                            pack,
                            activeEditCount > 0 ? `${code.slug}-custom.json` : `${code.slug}.json`
                          );
                          addToast(`📦 ดาวน์โหลดไฟล์ ${fname} (rubii-style-pack) เรียบร้อย!`, 'ok');
                        }}
                        title="ดาวน์โหลดไฟล์ .json ฉบับที่แต่งแล้วเพื่ออัปโหลดเข้า Rubii ทีเดียว"
                      >
                        📦 .json
                      </button>
                    )}
                    <button
                      type="button"
                      className={`btn-glass sm ${inlineEditMode ? 'ju-dock-active' : ''}`}
                      aria-pressed={inlineEditMode}
                      onClick={() => {
                        if (!inlineEditMode) {
                          setInlineEditMode(true);
                          setIsPreviewPaused(true);
                          broadcastToPreviewIframes({
                            type: 'immajuju-playback',
                            action: 'pause',
                          });
                          if (activePoint) {
                            spotlightPointAtIndex(safePointIdx, true);
                          }
                          addToast('✨ หยุดแอนิเมชันชั่วคราวแล้ว — จิ้มบนการ์ดหรือกด ⏮ ย้อนหลัง / ⏭ ถัดไป เพื่อดูทีละจุดได้เลย', 'info');
                        } else {
                          setInlineEditMode(false);
                          setIsPreviewPaused(false);
                          setInlineImageEdit(null);
                          broadcastToPreviewIframes({
                            type: 'immajuju-playback',
                            action: 'play',
                          });
                          addToast('▶️ เล่นแอนิเมชันต่อจากจุดเดิมแล้ว (ไม่รีเซ็ตกลับไปเริ่มใหม่)', 'ok');
                        }
                      }}
                    >
                      {inlineEditMode ? '▶️ เล่นแอนิเมชันต่อ (ออกจากโหมดหยุดแก้)' : '✨ จิ้มแก้สดบนการ์ด'}
                    </button>
                    <button
                      type="button"
                      className="btn-glass sm ju-dock-highlight"
                      onClick={() => {
                        setWizardOpen(true);
                      }}
                    >
                      🪄 ผู้ช่วยกรอกทีละขั้น
                    </button>
                    {activeEditCount > 0 && (
                      <button
                        type="button"
                        className="btn-glass sm"
                        onClick={() => {
                          const revertTexts: Array<{ seedText: string; oldText: string; newText: string }> = [];
                          const revertImages: Array<{ seedUrl: string; oldUrl: string; newUrl: string }> = [];
                          allEditablePoints.forEach((pt) => {
                            if (pt.kind === 'image') {
                              revertImages.push({
                                seedUrl: pt.seedVal,
                                oldUrl: pt.currentVal,
                                newUrl: pt.originalVal,
                              });
                            } else {
                              revertTexts.push({
                                seedText: pt.seedVal,
                                oldText: pt.currentVal,
                                newText: pt.originalVal,
                              });
                            }
                          });
                          broadcastToPreviewIframes({
                            type: 'immajuju-apply-batch',
                            texts: revertTexts,
                            images: revertImages,
                          });
                          broadcastToPreviewIframes({
                            type: 'immajuju-apply-filter',
                            hue: 0,
                            sat: 0,
                          });
                          clearSmartOverridesLocal(code.slug);
                          setSmartOverrides((prev) => ({
                            ...prev,
                            [code.slug]: EMPTY_SMART_OVERRIDES,
                          }));
                          setCustomVars((prev) => {
                            const next = { ...prev };
                            delete next[code.slug];
                            return next;
                          });
                          setHueShift(0);
                          setSatShift(0);
                          setFontPairId('original');
                          broadcastToPreviewIframes({ type: 'immajuju-apply-font', pairId: 'original', googleFontsUrl: '', cssRules: '' });
                          setInlineImageEdit(null);
                          addToast('↺ คืนค่ากลับเป็นต้นฉบับแล้ว (โดยไม่รีโหลดพรีวิว)', 'info');
                        }}
                      >
                        ↺ คืนค่าเดิม
                      </button>
                    )}
                  </div>

                  {(isBlueprint ? (code.vars || []).some((v) => v.type === 'color') : smartScan.colors.length > 0) && (
                    <div className="ju-inline-strip" style={{ marginTop: '8px' }}>
                      <label className="ju-slider-row">
                        <span>🎨 วงล้อเปลี่ยนโทนสีการ์ด ({hueShift > 0 ? `+${hueShift}` : hueShift}°)</span>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          value={hueShift}
                          className="ju-hue-range"
                          onChange={(e) => {
                            const nextHue = Number(e.target.value);
                            setHueShift(nextHue);
                            broadcastToPreviewIframes({
                              type: 'immajuju-apply-filter',
                              hue: nextHue,
                              sat: satShift,
                            });
                            if (isBlueprint) {
                              const patch: Record<string, string> = {};
                              (code.vars || []).filter((v) => v.type === 'color').forEach((cv) => {
                                patch[cv.key] = shiftHexHsl(cv.value, nextHue, satShift);
                              });
                              setCustomVars((prev) => ({
                                ...prev,
                                [code.slug]: { ...(prev[code.slug] || {}), ...patch },
                              }));
                            } else {
                              applySmartColorBatch(buildHueShiftColorPatch(smartScan.colors, nextHue, satShift));
                            }
                          }}
                        />
                      </label>
                    </div>
                  )}

                  {/* Live Thai–English Font Pair Switcher (v44 — Rubii Font Support) */}
                  <div className="ju-inline-strip ju-font-strip" style={{ marginTop: '8px' }}>
                    <div className="ju-font-strip-head">
                      <span>🔤 สลับคู่ฟอนต์ไทย–อังกฤษสด</span>
                      <span className="ju-font-strip-sub">
                        {fontPairId === 'original'
                          ? 'แตะเลือกสไตล์ · ฝังโค้ดฟอนต์ให้ตอนกด Copy อัตโนมัติ'
                          : `กำลังใช้: ${getFontPairPreset(fontPairId).icon} ${getFontPairPreset(fontPairId).label}`}
                      </span>
                    </div>
                    <div className="ju-font-pills" role="group" aria-label="เลือกชุดฟอนต์ไทย-อังกฤษ">
                      {FONT_PAIR_PRESETS.map((fp) => {
                        const isActive = fontPairId === fp.id;
                        return (
                          <button
                            key={fp.id}
                            type="button"
                            className={`ju-font-pill ${isActive ? 'is-active' : ''}`}
                            aria-pressed={isActive}
                            title={fp.vibe}
                            onClick={() => {
                              setFontPairId(fp.id);
                              broadcastToPreviewIframes({
                                type: 'immajuju-apply-font',
                                pairId: fp.id,
                                googleFontsUrl: fp.googleFontsUrl,
                                cssRules: buildFontRulesOnlyCss(fp.id),
                              });
                              if (fp.id === 'original') {
                                addToast('✨ กลับไปใช้ฟอนต์เดิมของการ์ดแล้ว', 'info');
                              } else {
                                addToast(`🔤 เปลี่ยนเป็นฟอนต์ "${fp.label}" สดบนการ์ด + ฝังในโค้ดคัดลอกแล้ว!`, 'ok');
                              }
                            }}
                          >
                            <span>{fp.icon}</span>
                            <span>{fp.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activeEditCount > 0 && (
                    <div className="ju-dock-status">
                      🪄 ใส่ข้อมูลลงการ์ดแล้ว {activeEditCount} จุด — กด Copy โค้ดของฉันเพื่อนำไปวางใน Rubii ได้เลย
                    </div>
                  )}
                </section>

                {wizardOpen && (
                  <CardWizardModal
                    codeTitle={code.title}
                    prepSummary={prepSummary}
                    isBlueprint={isBlueprint}
                    blueprintVars={code.vars || []}
                    blueprintValues={customVars[code.slug] || {}}
                    smartScan={smartScan}
                    smartOverrides={currentOverrides}
                    hueShift={hueShift}
                    satShift={satShift}
                    onClose={() => setWizardOpen(false)}
                    onSetBlueprintVal={(key, val) => {
                      const matchedPt = allEditablePoints.find((pt) => pt.key === key);
                      if (matchedPt) {
                        if (matchedPt.kind === 'image') {
                          broadcastToPreviewIframes({
                            type: 'immajuju-apply-image',
                            seedUrl: matchedPt.seedVal,
                            oldUrl: matchedPt.currentVal,
                            newUrl: val,
                          });
                        } else {
                          broadcastToPreviewIframes({
                            type: 'immajuju-apply-text',
                            seedText: matchedPt.seedVal,
                            oldText: matchedPt.currentVal,
                            newText: val,
                          });
                        }
                      }
                      setCustomVars((prev) => ({
                        ...prev,
                        [code.slug]: { ...(prev[code.slug] || {}), [key]: val },
                      }));
                    }}
                    onApplyBlueprintPatch={(patch) => {
                      const batchTexts: Array<{ seedText: string; oldText: string; newText: string }> = [];
                      const batchImages: Array<{ seedUrl: string; oldUrl: string; newUrl: string }> = [];
                      Object.entries(patch).forEach(([k, v]) => {
                        const matchedPt = allEditablePoints.find((pt) => pt.key === k);
                        if (matchedPt) {
                          if (matchedPt.kind === 'image') {
                            batchImages.push({
                              seedUrl: matchedPt.seedVal,
                              oldUrl: matchedPt.currentVal,
                              newUrl: v,
                            });
                          } else {
                            batchTexts.push({
                              seedText: matchedPt.seedVal,
                              oldText: matchedPt.currentVal,
                              newText: v,
                            });
                          }
                        }
                      });
                      if (batchTexts.length > 0 || batchImages.length > 0) {
                        broadcastToPreviewIframes({
                          type: 'immajuju-apply-batch',
                          texts: batchTexts,
                          images: batchImages,
                        });
                      }
                      setCustomVars((prev) => ({
                        ...prev,
                        [code.slug]: { ...(prev[code.slug] || {}), ...patch },
                      }));
                    }}
                    onUpdateSmartOverride={updateSmartOverride}
                    onApplySmartColorBatch={applySmartColorBatch}
                    onApplyRawParsed={(textMatches, imageUrls) => {
                      let count = 0;
                      const batchTexts: Array<{ seedText: string; oldText: string; newText: string }> = [];
                      const batchImages: Array<{ seedUrl: string; oldUrl: string; newUrl: string }> = [];
                      if (isBlueprint) {
                        const patch: Record<string, string> = { ...textMatches };
                        Object.entries(textMatches).forEach(([k, v]) => {
                          const pt = allEditablePoints.find((p) => p.key === k);
                          if (pt) {
                            batchTexts.push({
                              seedText: pt.seedVal,
                              oldText: pt.currentVal,
                              newText: v,
                            });
                          }
                        });
                        count += Object.keys(textMatches).length;
                        const imgVars = (code.vars || []).filter((v) => v.type === 'image');
                        imageUrls.forEach((u, i) => {
                          if (imgVars[i]) {
                            patch[imgVars[i].key] = u;
                            const pt = allEditablePoints.find((p) => p.key === imgVars[i].key);
                            if (pt) {
                              batchImages.push({
                                seedUrl: pt.seedVal,
                                oldUrl: pt.currentVal,
                                newUrl: u,
                              });
                            }
                            count += 1;
                          }
                        });
                        if (count > 0) {
                          setCustomVars((prev) => ({
                            ...prev,
                            [code.slug]: { ...(prev[code.slug] || {}), ...patch },
                          }));
                        }
                      } else {
                        const imgPatch: Record<string, string> = {};
                        imageUrls.forEach((u, i) => {
                          if (smartScan.images[i]) {
                            const origU = smartScan.images[i].url;
                            imgPatch[origU] = u;
                            batchImages.push({
                              seedUrl: currentSessionSeeds.images[origU] ?? origU,
                              oldUrl: currentOverrides.images[origU] ?? origU,
                              newUrl: u,
                            });
                            count += 1;
                          }
                        });
                        Object.entries(textMatches).forEach(([origT, newT]) => {
                          batchTexts.push({
                            seedText: currentSessionSeeds.texts[origT] ?? origT,
                            oldText: currentOverrides.texts[origT] ?? origT,
                            newText: newT,
                          });
                        });
                        count += Object.keys(textMatches).length;
                        if (count > 0) {
                          setSmartOverrides((prev) => {
                            const nextForSlug: SmartOverrides = {
                              colors: prev[code.slug]?.colors || {},
                              images: { ...(prev[code.slug]?.images || {}), ...imgPatch },
                              texts: { ...(prev[code.slug]?.texts || {}), ...textMatches },
                            };
                            saveSmartOverridesLocal(code.slug, nextForSlug);
                            return { ...prev, [code.slug]: nextForSlug };
                          });
                        }
                      }
                      if (batchTexts.length > 0 || batchImages.length > 0) {
                        broadcastToPreviewIframes({
                          type: 'immajuju-apply-batch',
                          texts: batchTexts,
                          images: batchImages,
                        });
                      }
                      if (count > 0) {
                        addToast(`⚡ แยกข้อมูลดิบลงการ์ดให้อัตโนมัติ ${count} ช่องแล้ว (แอนิเมชันไม่รีเซ็ต)!`, 'ok');
                      }
                      return count;
                    }}
                    onSetHueSat={(h: number, s: number) => {
                      setHueShift(h);
                      setSatShift(s);
                      broadcastToPreviewIframes({
                        type: 'immajuju-apply-filter',
                        hue: h,
                        sat: s,
                      });
                    }}
                    onCopyPromptAndClose={(promptText: string) =>
                      handleCopyText(promptText, '📋 คัดลอกโพย Prompt เรียบร้อย!')
                    }
                    onFinishAndCopyCode={() => {
                      const allTxt = steps
                        .map(
                          (s, i) =>
                            `===== ${i + 1}) ${s.title} =====\n(${s.where})\n` +
                            s.boxes.map((b) => b.content).join('\n\n')
                        )
                        .join('\n\n');
                      handleCopyText(allTxt, '⧉ คัดลอกโค้ดที่ใส่ข้อมูลแล้วเรียบร้อย!');
                      setWizardOpen(false);
                    }}
                  />
                )}
              </>
            );
          })()}
        </div>

        {/* Ju Tested Guarantee Banner right above the Copy Boxes */}
        <section className="ju-tested-banner glass" aria-label="การันตีเทสในรูบี้แล้วโดยจู">
          <div className="ju-tested-copy">
            <b className="cute" style={{ fontSize: '16px', display: 'block', color: 'var(--ink)', lineHeight: 1.45 }}>
              ✅ โค้ดนี้จูเทสในรูบี้ (Rubii AI) มาให้แล้วคับ ก๊อปวางตามเลขช่องด้านล่างได้เลย!
            </b>
            <span className="muted small" style={{ display: 'block', marginTop: '4px', lineHeight: 1.6 }}>
              แยกช่องให้ตรงกับเมนูของรูบี้เป๊ะๆ แล้วคับ ถ้าเอาไปใส่แล้วมีปัญหาหรืองงตรงไหน ติดต่อตามช่องทางที่จูให้ไว้ได้เลยน้า 🫶🏻🧚🏻‍♀️
            </span>
          </div>
          <div className="ju-tested-actions">
            <a
              className="btn-glass sm"
              href="#/guide"
              onClick={(e) => navigateTo('#/guide', e)}
            >
              📖 ดูคู่มือวิธีวางโค้ด
            </a>
            <a
              className="btn-glass sm"
              href="#/contact"
              onClick={(e) => navigateTo('#/contact', e)}
            >
              💬 ติดต่อจู / ทักถามได้คับ
            </a>
          </div>
        </section>

        {/* Installation Steps (For Character Card: Strictly 2 Channels) */}
        <div className="sec-head">
          <h2 className="sec-title">
            {code.type === 'card'
              ? 'โค้ดการ์ดแนะนำตัวละคร (ป้ายบอกทาง 01 / 02 พร้อมวาง)'
              : 'วิธีติดตั้งทีละขั้น (แยกสีแต่ละพาร์ทให้ดูง่าย ไม่ตาลาย)'}
          </h2>
          <button
            type="button"
            className="jelly sm"
            onClick={() => {
              const allTxt = steps
                .map(
                  (s) =>
                    `===== [${s.stepNo}] ${s.title} =====\n(${s.where})\n` +
                    s.boxes
                      .map((b) => (b.copyable === false ? `[ตั้งค่าในเมนู] ${b.label}: ${b.content}` : b.content))
                      .join('\n\n')
                )
                .join('\n\n');
              handleCopyText(allTxt, '⧉ คัดลอกโค้ดทั้งหมดเรียบร้อยแล้ว!');
            }}
          >
            ⧉ คัดลอกโค้ดทั้งหมด
          </button>
        </div>

        {/* Quick 01 / 02 / 03 Step Roadmap Bar */}
        <nav className="step-roadmap" aria-label="แผนผังป้ายบอกทางขั้นตอนการวางโค้ด">
          <span className="step-roadmap-label">🧭 ลำดับการก๊อปวาง ({steps.length} ขั้น):</span>
          {steps.map((st, idx) => (
            <button
              key={st.stepNo}
              type="button"
              className={`step-road-chip step-kind-${st.kind}`}
              onClick={() => {
                const el = document.getElementById(`install-step-${st.stepNo}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              <span className="step-road-num">{st.stepNo}</span>
              <span>{st.shortNav}</span>
              {idx < steps.length - 1 && (
                <span style={{ opacity: 0.55, marginLeft: '2px' }} aria-hidden="true">
                  →
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="steps">
          {steps.map((st, idx) => (
            <article
              key={idx}
              id={`install-step-${st.stepNo}`}
              className={`step step-guided glass step-kind-${st.kind}`}
            >
              <div className="step-guided-head">
                <div className="step-guided-title-wrap">
                  <div className="step-num-pill" aria-label={`ขั้นตอนที่ ${st.stepNo}`}>
                    <small>STEP</small>
                    <b>{st.stepNo}</b>
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <span className="step-part-badge">{st.partBadge}</span>
                    </div>
                    <h3 className="cute" style={{ margin: '0 0 4px', fontSize: '17.5px', color: 'var(--ink)' }}>
                      {st.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink2)' }}>
                      📍 {st.where}
                    </p>
                    <div className="rubii-path-bar" aria-label="ป้ายบอกทางเมนูในแอป Rubii">
                      <span className="rubii-path-tag">🧭 กดตามนี้ในรูบี้:</span>
                      {st.pathCrumbs.map((crumb, cIdx) => (
                        <span key={cIdx} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {cIdx > 0 && (
                            <span className="rubii-arrow" aria-hidden="true">
                              →
                            </span>
                          )}
                          <span
                            className={`rubii-crumb ${
                              cIdx === st.pathCrumbs.length - 1 ? 'is-dest' : ''
                            }`}
                          >
                            {crumb}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                {st.boxes.map((b, bIdx) => {
                  const boxKey = `${code.slug}-${idx}-${bIdx}`;
                  const isCopied = copiedBoxKey === boxKey;
                  if (b.copyable === false) {
                    return (
                      <div key={bIdx} className="step-setting-pill">
                        <span className="step-setting-label">
                          ⚙️ {b.label}
                        </span>
                        <strong className="step-setting-val">{b.content}</strong>
                        <span className="step-setting-hint">(กดเลือกจากเมนูในแอป Rubii · ไม่ต้องก๊อป)</span>
                      </div>
                    );
                  }
                  return (
                    <div key={bIdx} className="step-box-card">
                      <div className="step-box-head">
                        <span className="step-box-label">
                          <span className="step-road-num">{st.stepNo}</span>
                          <span>{b.label}</span>
                        </span>
                        <button
                          type="button"
                          className={`jelly sm ${isCopied ? 'lav' : ''}`}
                          onClick={() =>
                            handleCopyText(
                              b.content,
                              `เย้! คัดลอกโค้ดเรียบร้อยแล้ว ♡ (${b.label})`,
                              boxKey
                            )
                          }
                        >
                          {isCopied ? '✦ คัดลอกแล้ว ♡' : `⧉ คัดลอกช่อง ${st.stepNo}`}
                        </button>
                      </div>
                      {(() => {
                        const isHuge = b.content.length > 3500;
                        const isExpanded = !!expandedCodeBoxes[boxKey];
                        const displayText =
                          isHuge && !isExpanded
                            ? `${b.content.slice(0, 2400)}\n\n/* ... ย่อการแสดงผลเพื่อให้ลื่นบน iPad/มือถือ (กด "⧉ คัดลอกช่องนี้" ด้านบนจะได้โค้ดครบทั้ง ${b.content.length.toLocaleString()} ตัวอักษร 100%) ... */`
                            : b.content;
                        return (
                          <>
                            <pre className="codebox" tabIndex={0}>
                              {displayText}
                            </pre>
                            {isHuge && (
                              <div className="codebox-expand-bar">
                                <span>
                                  📦 โค้ดขนาดใหญ่ ({b.content.length.toLocaleString()} ตัวอักษร) — กดปุ่มคัดลอกด้านบนได้โค้ดครบ 100%
                                </span>
                                <button
                                  type="button"
                                  className="btn-glass sm"
                                  onClick={() =>
                                    setExpandedCodeBoxes((prev) => ({
                                      ...prev,
                                      [boxKey]: !prev[boxKey],
                                    }))
                                  }
                                >
                                  {isExpanded ? '▲ ย่อโค้ด (เลื่อนลื่นกว่า)' : '👁 แสดงโค้ดทั้งหมด'}
                                </button>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>

        {/* Comments section */}
        <section className="paper" style={{ marginTop: '20px' }}>
          <h2 className="cute" style={{ fontSize: '18px' }}>
            💬 คอมเมนต์ ({codeComments.length})
          </h2>
          <div>
            {codeComments.map((cm) => {
              const cu = users[cm.u] || users.mochi;
              return (
                <div
                  key={cm.id}
                  style={{
                    display: 'flex',
                    gap: '10px',
                    padding: '12px 0',
                    borderTop: '1px dashed var(--paper-line)',
                  }}
                >
                  {renderAvatar(cu, 36)}
                  <div>
                    <b>{cu.name}</b> <span className="muted small">· {timeAgo(cm.t)}</span>
                    <p style={{ margin: '3px 0 0' }}>{cm.b}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            <input
              className="field sm"
              placeholder={
                currentUser ? 'เขียนคอมเมนต์ให้กำลังใจครีเอเตอร์...' : 'เข้าสู่ระบบก่อนคอมเมนต์'
              }
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
            />
            <button
              type="button"
              className="jelly sm"
              onClick={() => {
                if (!currentUser) {
                  addToast('เข้าสู่ระบบก่อนคอมเมนต์นะ', 'err');
                  return;
                }
                if (!commentInput.trim()) {
                  addToast('พิมพ์ข้อความคอมเมนต์ก่อนส่งนะ', 'err');
                  return;
                }
                const nextCm: CommentItem = {
                  id: 'cm-' + Date.now(),
                  u: currentUser.id,
                  b: commentInput.trim(),
                  t: Date.now(),
                };
                if (authUserId) void createCommentDb(codeIdBySlug[code.slug], authUserId, commentInput.trim());
                setComments((prev) => ({
                  ...prev,
                  [code.slug]: [...(prev[code.slug] || []), nextCm],
                }));
                setCommentInput('');
                addToast('💬 ส่งคอมเมนต์เรียบร้อยแล้ว', 'ok');
              }}
            >
              ส่ง
            </button>
          </div>
        </section>
      </>
    );
  };

  // 3. Submit / Create Code View (/submit)
  const renderSubmitView = () => {
    const previewDraftEntry: CodeEntry = {
      slug: submitSlug || 'draft-preview',
      title: submitTitle || 'ตัวอย่างโค้ดใหม่',
      type: submitType,
      author: currentUser?.id || 'ju',
      pinned: submitPinned,
      desc: submitDesc,
      helps: submitHelps,
      likes: 0,
      saves: 0,
      fires: 0,
      views: 1,
      created: Date.now(),
      updated: Date.now(),
      cover: { img: ASSETS.juStar, bg: 'linear-gradient(150deg,#3a1d4a,#7a4a92)' },
      vars: submitVars,
      html: submitType === 'card' ? submitHtmlJs : submitStatusHtml,
      css: submitType === 'tag_regex' ? submitTagRegexCss : submitGlobalCss,
      prompt: submitType === 'tag_regex' ? submitTagRegexPrompt : submitPrompt,
      tags: submitTags,
      rules: submitRules,
      sample: submitSample,
      fillers: {
        '[สถานที่]': 'ห้องสมุดเวทมนตร์',
        '[ความคิด]': 'แอบมองคุณอยู่เงียบ ๆ',
      },
    };

    const previewVarsObj: Record<string, string> = {};
    for (const v of submitVars) {
      previewVarsObj[v.key] = v.value;
    }

    const previewDirectUrl = buildDirectCodeShareLink(
      window.location.origin,
      submitSlug || 'new-code'
    );

    return (
      <>
        <div style={{ marginTop: '20px' }}>
          <div className="ribbon">
            <span>สร้างโค้ด / ลงผลงานใหม่</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginTop: '6px' }}>
          <p className="lead" style={{ margin: 0 }}>
            สลับเลือกได้ทั้ง 3 ประเภท · ทุกช่องเริ่มว่างพร้อมเงาตัวอย่าง วางโค้ดทับได้ทันที
          </p>
          <button
            type="button"
            className="btn-glass sm"
            onClick={() => {
              resetSubmitForm();
              addToast('🧹 ล้างช่องกรอกทั้งหมดเรียบร้อยแล้ว', 'info');
            }}
          >
            🧹 ล้างช่องทั้งหมด
          </button>
        </div>

        {/* Quick Auto-Import from HTML Helper File (Rubii_Header_Studio.html or any HTML) */}
        <section className="paper lace" style={{ marginTop: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
            <div>
              <h2 className="cute" style={{ fontSize: '18px', margin: '0 0 2px' }}>
                ⚡ โยนไฟล์ HTML ตัวช่วยกรอก (แตกเข้าทุกช่องอัตโนมัติ / ลงทีเดียวทั้งชุด)
              </h2>
              <p className="muted small" style={{ margin: 0 }}>
                รองรับไฟล์ <code>Rubii_Header_Studio.html</code> (ดึงได้ครบทุกแบบในไฟล์เดียว) และไฟล์การ์ด <code>.html</code> ทั่วไป ไม่ต้องก๊อปวางทีละช่อง
              </p>
            </div>
            <label className="jelly sm" style={{ cursor: 'pointer', margin: 0 }}>
              📥 เลือกไฟล์ .html จากเครื่อง
              <input
                type="file"
                accept=".html,.htm,.txt,.json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  void handleImportHtmlFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed var(--paper-line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <b style={{ fontSize: '13.5px', color: '#4a2160' }}>
                📋 หรือวางข้อความชุดโค้ด / โค้ดก้อนเดียวดิบๆ (วางทีละ 1 โค้ด หรือวางเรียงต่อกันหลายโค้ดเพื่อลงทีเดียวทั้งชุดได้เลย!)
              </b>
              {pasteAutoFillText.trim() && (
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => setPasteAutoFillText('')}
                >
                  ล้างช่องวาง
                </button>
              )}
            </div>
            <textarea
              className="field"
              rows={4}
              value={pasteAutoFillText}
              onChange={(e) => setPasteAutoFillText(e.target.value)}
              placeholder={"วางข้อความสรุปชุดโค้ดทั้งหมดที่นี่...\nเช่น:\nชื่อการ์ด\niOS Notification Bubble · G4\nชื่อลิงก์ (Slug)\nios-notification-g4\n1. แท็กตกแต่ง ...\n2. CSS ส่วนกลาง ...\n3. Regex ...\n4. คำสั่งหลังบ้าน ...\n5. ข้อความเทสต์ ..."}
              style={{ fontFamily: 'var(--mono)', fontSize: '12px', lineHeight: 1.5 }}
            />
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
              <button
                type="button"
                className="jelly sm"
                onClick={handleParsePastedText}
              >
                ✨ แยกและเติมข้อมูลลงทุกช่องอัตโนมัติ
              </button>
            </div>
          </div>

          {importedResult && (
            <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed var(--paper-line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                <b style={{ color: '#4a2160', fontSize: '14.5px' }}>
                  ✦ พบ {importedResult.items.length} โค้ดใน "{importedResult.sourceTitle}"
                </b>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {importedResult.items.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="btn-glass sm"
                        onClick={() =>
                          setSelectedImportIds(
                            selectedImportIds.size === importedResult.items.length
                              ? new Set()
                              : new Set(importedResult.items.map((x) => x.id))
                          )
                        }
                      >
                        {selectedImportIds.size === importedResult.items.length ? 'ยกเลิกเลือกทั้งหมด' : 'เลือกทั้งหมด'}
                      </button>
                      <button
                        type="button"
                        className="jelly sm"
                        disabled={isBulkPublishing || selectedImportIds.size === 0}
                        onClick={() => void handleBulkPublishImported()}
                      >
                        {isBulkPublishing
                          ? bulkProgress || 'กำลังเผยแพร่...'
                          : `🚀 ลงทีเดียว ${selectedImportIds.size} โค้ดที่เลือก`}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() => setImportedResult(null)}
                  >
                    ✕ ปิด
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
                  gap: '8px',
                  maxHeight: '260px',
                  overflowY: 'auto',
                  paddingRight: '2px',
                }}
              >
                {importedResult.items.map((item) => {
                  const checked = selectedImportIds.has(item.id);
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        padding: '8px 10px',
                        borderRadius: '14px',
                        background: checked ? '#fdf1f7' : '#fffdfb',
                        border: checked ? '1.5px solid #d88aa8' : '1px solid var(--paper-line)',
                      }}
                    >
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1, cursor: 'pointer', margin: 0 }}>
                        {importedResult.items.length > 1 && (
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setSelectedImportIds((prev) => {
                                const next = new Set(prev);
                                next.has(item.id) ? next.delete(item.id) : next.add(item.id);
                                return next;
                              });
                            }}
                          />
                        )}
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#4a2160', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.title}
                        </span>
                      </label>
                      <button
                        type="button"
                        className="btn-glass sm"
                        style={{ flex: 'none', padding: '4px 9px', minHeight: '30px', fontSize: '12px' }}
                        onClick={() => applyImportedDraft(item)}
                      >
                        เติมฟอร์ม
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Section 1: Pick 3 Code Types */}
        <section style={{ marginTop: '18px' }}>
          <h2 className="cute" style={{ fontSize: '19px', margin: '0 0 10px' }}>
            1. เลือกประเภทโค้ดที่ต้องการสร้าง
          </h2>
          <div className="type-pick" role="group" aria-label="เลือกประเภทโค้ด 3 ประเภท">
            {(Object.keys(CODE_TYPES) as CodeCategoryType[]).map((k) => {
              const t = CODE_TYPES[k];
              return (
                <button
                  key={k}
                  type="button"
                  className="type-card glass"
                  aria-pressed={submitType === k}
                  onClick={() => setSubmitType(k)}
                >
                  <span style={{ fontSize: '26px' }}>{t.icon}</span>
                  <b className="cute" style={{ fontSize: '16.5px' }}>
                    {t.label}
                  </b>
                  <small>{t.sub}</small>
                  <span className="tc-fit" style={{ fontSize: '12.5px' }}>
                    {t.fit}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Basic Code Metadata & Direct Share Slug */}
        <section className="paper lace" style={{ marginTop: '18px' }}>
          <h2 className="cute" style={{ fontSize: '18px', margin: '0 0 10px' }}>
            2. ตั้งชื่อโค้ด & ลิงก์แชร์เฉพาะโค้ดนี้
          </h2>
          <div className="split" style={{ marginTop: 0 }}>
            <div>
              <label className="lbl" htmlFor="subTitleInput">
                ชื่อผลงานโค้ด *
              </label>
              <input
                id="subTitleInput"
                className="field sm"
                value={submitTitle}
                onChange={(e) => setSubmitTitle(e.target.value)}
                placeholder="เช่น การ์ดแนะนำตัวละคร Kael Noctis"
              />
            </div>
            <div>
              <label className="lbl" htmlFor="subSlugInput">
                ตั้งชื่อลิงก์เฉพาะโค้ด (โพสต์ลิงก์แล้วเด้งมาทันที)
              </label>
              <div className="slug-input-row" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'stretch' }}>
                <input
                  id="subSlugInput"
                  className="field sm mono"
                  style={{ flex: '1 1 180px', minWidth: 0 }}
                  value={submitSlug}
                  onChange={(e) => setSubmitSlug(e.target.value)}
                  placeholder="kael-night-card"
                />
                <button
                  type="button"
                  className="jelly lav sm"
                  onClick={() =>
                    handleCopyText(
                      previewDirectUrl,
                      '🔗 คัดลอกลิงก์เฉพาะโค้ดนี้แล้ว! เวลาโพสต์ลิงก์คนกดจะเด้งมาโค้ดนี้ทันที'
                    )
                  }
                >
                  🔗 คัดลอกลิงก์ตรง
                </button>
              </div>
              <p className="hint" style={{ marginTop: '4px' }}>
                ลิงก์ตรง: <code>{previewDirectUrl}</code>
              </p>
            </div>
          </div>

          <label className="lbl" htmlFor="subDescInput">
            คำอธิบายสั้น ๆ
          </label>
          <input
            id="subDescInput"
            className="field sm"
            value={submitDesc}
            onChange={(e) => setSubmitDesc(e.target.value)}
            placeholder="อธิบายสั้น ๆ ว่าการ์ดหรือโค้ดชุดนี้มีลูกเล่นอะไรบ้าง..."
          />
        </section>

        {/* Section 3: Type-specific Builder */}
        <section style={{ marginTop: '18px' }}>
          <h2 className="cute" style={{ fontSize: '19px', margin: '0 0 10px' }}>
            3. {CODE_TYPES[submitType].icon} {CODE_TYPES[submitType].label}
          </h2>

          {submitType === 'card' && (
            <div style={{ display: 'grid', gap: '14px' }}>
              {/* Creator How-To Guide for Character Card Upload */}
              <div className="paper lace" style={{ padding: '14px 16px' }}>
                <div style={{ fontWeight: 700, fontSize: '15px', color: '#4a2160', marginBottom: '6px' }}>
                  📖 วิธีลงโค้ดการ์ดแนะนำตัวละคร (สำหรับครีเอเตอร์)
                </div>
                <ol
                  className="small"
                  style={{
                    margin: 0,
                    paddingLeft: '20px',
                    display: 'grid',
                    gap: '4px',
                    color: '#5a3b69',
                    lineHeight: 1.55,
                  }}
                >
                  <li>
                    เตรียมไฟล์ <code>.html</code> การ์ดตัวละครของคุณ (ที่มี HTML + <code>&lt;style&gt;</code> + <code>&lt;script&gt;</code> รวมอยู่ในไฟล์เดียวได้เลย)
                  </li>
                  <li>
                    แตะปุ่ม <b>📥 อัปโหลดไฟล์ .html การ์ดตัวละคร</b> ด้านล่าง — ระบบจะแยก <b>ช่อง 1 (HTML+JS คำโปรย)</b> และ <b>ช่อง 2 (CSS ส่วนกลาง ตัด &lt;style&gt; ออกอัตโนมัติ)</b> พร้อมดูดช่องสี รูปภาพ ภาพตกแต่ง และข้อมูลตัวละครลงกล่องจัดฟอร์มด้านล่างให้ทันที
                  </li>
                  <li>
                    ตรวจพรีวิวสด + แก้ชื่อช่องหรือจัดหมวดที่อยากให้คนอื่นปรับแก้ก่อนคัดลอก แล้วกด <b>🚀 เผยแพร่โค้ด</b> ได้เลยค่ะ
                  </li>
                </ol>
              </div>

              {/* Main .html Card Upload Box */}
              <div className="paper">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                  <div>
                    <h3 className="cute" style={{ fontSize: '17px', margin: '0 0 2px' }}>
                      📥 อัปโหลดไฟล์ .html การ์ดตัวละคร
                    </h3>
                    <p className="muted small" style={{ margin: 0 }}>
                      แยกไฟล์ HTML+JS และ CSS ส่วนกลาง (ไม่มี <code>&lt;style&gt;</code>) + ดึงช่องปรับแต่งให้อัตโนมัติในคลิกเดียว
                    </p>
                  </div>
                  <label className="jelly sm" style={{ cursor: 'pointer', margin: 0 }}>
                    📥 อัปโหลดไฟล์ .html การ์ดตัวละคร
                    <input
                      type="file"
                      accept=".html,.htm"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void file.text().then((rawText) => {
                            const parsed = parseRubiiHelperHtml(rawText, file.name);
                            const first = parsed.items[0];
                            if (!first) {
                              addToast('อ่านไฟล์ .html ไม่สำเร็จ ลองเช็กไฟล์อีกครั้งนะ', 'err');
                              return;
                            }
                            const cleanCss = (first.css || '').replace(/<\/?style[^>]*>/gi, '').trim();
                            setSubmitType('card');
                            if (!submitTitle.trim()) setSubmitTitle(first.title);
                            if (!submitSlug.trim()) setSubmitSlug(first.slug);
                            if (!submitDesc.trim()) setSubmitDesc(first.desc);
                            setSubmitHtmlJs(first.html);
                            setSubmitGlobalCss(cleanCss);
                            const autoFields = extractBlueprintFromRawCode({
                              html: first.html,
                              css: cleanCss,
                            });
                            setSubmitVars(autoFields);
                            setBlueprintFilterGroup('all');
                            addToast(
                              `✨ แยกไฟล์ HTML+JS / CSS ส่วนกลาง และดึงช่องปรับแต่ง ${autoFields.length} ช่องเรียบร้อย!`,
                              'ok'
                            );
                          });
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {/* Live Split Status Pills */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '12px' }}>
                  <span className="chip" style={{ fontSize: '12px', cursor: 'default' }}>
                    {submitHtmlJs.trim()
                      ? `✓ ช่อง 1 HTML+JS: ${submitHtmlJs.length.toLocaleString()} ตัวอักษร`
                      : '○ ช่อง 1 HTML+JS: รออัปโหลดไฟล์ .html'}
                  </span>
                  <span className="chip" style={{ fontSize: '12px', cursor: 'default' }}>
                    {submitGlobalCss.trim()
                      ? `✓ ช่อง 2 CSS ส่วนกลาง (ไม่มี &lt;style&gt;): ${submitGlobalCss.length.toLocaleString()} ตัวอักษร`
                      : '○ ช่อง 2 CSS ส่วนกลาง: รออัปโหลดไฟล์ .html'}
                  </span>
                  <span className="chip" style={{ fontSize: '12px', cursor: 'default' }}>
                    {submitVars.length > 0
                      ? `✨ ดึงช่องปรับแต่งแล้ว ${submitVars.length} ช่อง`
                      : '○ ยังไม่ได้ดึงช่องปรับแต่ง'}
                  </span>
                </div>

                {/* Separated 2-Channel Code Preview & Quick Copy / Edit */}
                {(submitHtmlJs.trim() || submitGlobalCss.trim()) && (
                  <div className="split" style={{ marginTop: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '4px' }}>
                        <label className="lbl" style={{ margin: 0 }}>
                          ช่องที่ 1 · HTML + JS (สำหรับวางในช่องคำโปรย)
                        </label>
                        <button
                          type="button"
                          className="btn-glass sm"
                          onClick={() =>
                            handleCopyText(submitHtmlJs, '✓ คัดลอกช่องที่ 1 (HTML + JS) แล้ว!')
                          }
                        >
                          ⧉ คัดลอก
                        </button>
                      </div>
                      <textarea
                        className="field mono"
                        rows={7}
                        value={submitHtmlJs}
                        onChange={(e) => setSubmitHtmlJs(e.target.value)}
                        placeholder="โค้ด HTML + JS ที่แยกออกมาจะแสดงที่นี่..."
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '4px' }}>
                        <label className="lbl" style={{ margin: 0 }}>
                          ช่องที่ 2 · CSS ส่วนกลาง (ตัด &lt;style&gt; ออกแล้ว)
                        </label>
                        <button
                          type="button"
                          className="btn-glass sm"
                          onClick={() =>
                            handleCopyText(
                              submitGlobalCss.replace(/<\/?style[^>]*>/gi, ''),
                              '✓ คัดลอกช่องที่ 2 (CSS ส่วนกลาง ไม่มี <style>) แล้ว!'
                            )
                          }
                        >
                          ⧉ คัดลอก
                        </button>
                      </div>
                      <textarea
                        className="field mono"
                        rows={7}
                        value={submitGlobalCss}
                        onChange={(e) =>
                          setSubmitGlobalCss(e.target.value.replace(/<\/?style[^>]*>/gi, ''))
                        }
                        placeholder="โค้ด CSS ส่วนกลาง (ไม่มีแท็ก <style>) จะแสดงที่นี่..."
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {submitType === 'status_single' && (
            <div className="split">
              <div className="paper">
                <h3 className="cute" style={{ fontSize: '17px' }}>
                  🌱 โค้ดสถานะก้อนเดียวสำหรับมือใหม่ (ไม่ต้องตั้ง Regex)
                </h3>
                <label className="lbl">โค้ด HTML สถานะก้อนเดียว *</label>
                <textarea
                  className="field mono"
                  rows={8}
                  value={submitStatusHtml}
                  onChange={(e) => setSubmitStatusHtml(e.target.value)}
                  placeholder={'วางโค้ด HTML สถานะก้อนเดียวที่นี่...\nตัวอย่าง:\n<div style="padding:12px;border-radius:16px;background:#2a1638;color:#fbeef6">\n  <b>{{char}} · Status</b><br>\n  📍 สถานที่: [สถานที่]\n</div>'}
                />
                <label className="lbl">คำสั่งหลังบ้าน (Prompt)</label>
                <textarea
                  className="field mono"
                  rows={6}
                  value={submitPrompt}
                  onChange={(e) => setSubmitPrompt(e.target.value)}
                  placeholder={'วางคำสั่งหลังบ้าน (Prompt) ที่นี่...\nตัวอย่าง:\nปิดท้ายทุกข้อความด้วยกล่องสถานะด้านล่าง เติม [ ] ให้ตรงเนื้อเรื่อง ห้ามใส่ ``` ครอบโค้ด'}
                />
              </div>
              <div className="glass" style={{ padding: '16px' }}>
                <h3 className="cute" style={{ marginTop: 0, fontSize: '17px' }}>
                  พรีวิวสดสถานะก้อนเดียว
                </h3>
                <div className="pv-frame">
                  <iframe
                    srcDoc={buildPreviewSrcDoc(previewDraftEntry, previewVarsObj, 'dark')}
                    sandbox="allow-scripts"
                    title="พรีวิวสถานะก้อนเดียว"
                  />
                </div>
              </div>
            </div>
          )}

          {submitType === 'tag_regex' && (
            <div style={{ display: 'grid', gap: '16px' }}>
              {/* 1. แท็กตกแต่ง เพิ่มได้ไม่จำกัด */}
              <div className="paper lace">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '10px',
                  }}
                >
                  <div>
                    <h3 className="cute" style={{ margin: 0, fontSize: '18px', color: '#4a2160' }}>
                      1. แท็กตกแต่ง (เพิ่มได้ไม่จำกัด · {submitTags.length} แท็ก)
                    </h3>
                    <p className="muted small" style={{ margin: '2px 0 0' }}>
                      กำหนดชื่อแท็ก, เลือกใช้กับข้อความตัวละคร/ผู้ใช้/ทั้งหมด และใส่ Template HTML ที่มี{' '}
                      <code>$1</code> อยู่ในเนื้อหาปกติ (ห้ามอยู่ในแอตทริบิวต์,{' '}
                      <code>&lt;pre&gt;/&lt;code&gt;</code>, <code>&lt;style&gt;/&lt;script&gt;</code>{' '}
                      หรือโครงสร้างตาราง)
                    </p>
                  </div>

                </div>

                <div style={{ display: 'grid', gap: '12px' }}>
                  {submitTags.map((tg, idx) => {
                    const validation = validateDecorativeTagHtml(tg.html);
                    return (
                      <div
                        key={idx}
                        style={{
                          padding: '14px',
                          borderRadius: '16px',
                          border: validation.valid
                            ? '1.5px solid var(--paper-line)'
                            : '1.5px solid #e0527b',
                          background: validation.valid
                            ? 'rgba(255,255,255,.55)'
                            : 'rgba(255,230,238,.75)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            marginBottom: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <b style={{ color: '#4a2160', fontSize: '14.5px' }}>
                            🏷️ แท็กตกแต่ง #{idx + 1}:{' '}
                            <code>&lt;{tg.name || 'ชื่อแท็ก'}&gt;...&lt;/{tg.name || 'ชื่อแท็ก'}&gt;</code>
                          </b>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <span
                              className="badge"
                              style={{
                                background: validation.valid ? '#dcf5e7' : '#ffd8e4',
                                color: validation.valid ? '#145a35' : '#8e1c3e',
                              }}
                            >
                              {validation.valid
                                ? '✓ Template HTML ($1) ถูกต้องตามกฎ Rubii'
                                : '⚠️ พบข้อผิดพลาดใน Template HTML'}
                            </span>
                            {submitTags.length > 1 && (
                              <button
                                type="button"
                                className="btn-glass sm"
                                onClick={() =>
                                  setSubmitTags((prev) => prev.filter((_, i) => i !== idx))
                                }
                              >
                                ✕ ลบแท็กนี้
                              </button>
                            )}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                            gap: '10px',
                          }}
                        >
                          <div>
                            <label className="lbl" style={{ marginTop: 0 }}>
                              ชื่อแท็ก *
                            </label>
                            <input
                              className="field sm mono"
                              value={tg.name}
                              onChange={(e) => {
                                const clean = e.target.value.replace(/[<>\s]/g, '');
                                const next = [...submitTags];
                                next[idx] = { ...tg, name: clean };
                                setSubmitTags(next);
                              }}
                              placeholder="เช่น ponyo, bubble, note"
                            />
                          </div>

                          <div>
                            <label className="lbl" style={{ marginTop: 0 }}>
                              ใช้กับ *
                            </label>
                            <select
                              className="field sm"
                              value={tg.target || 'char'}
                              onChange={(e) => {
                                const next = [...submitTags];
                                next[idx] = {
                                  ...tg,
                                  target: e.target.value as RubiiMessageTarget,
                                };
                                setSubmitTags(next);
                              }}
                            >
                              {(Object.keys(MESSAGE_TARGET_LABELS) as RubiiMessageTarget[]).map(
                                (k) => (
                                  <option key={k} value={k}>
                                    {MESSAGE_TARGET_LABELS[k]}
                                  </option>
                                )
                              )}
                            </select>
                          </div>
                        </div>

                        <label className="lbl" style={{ marginTop: '10px' }}>
                          Template HTML * (ต้องมี <code>$1</code> ในเนื้อหาปกติ ห้ามอยู่ในแอตทริบิวต์,{' '}
                          <code>&lt;pre&gt;/&lt;code&gt;</code>,{' '}
                          <code>&lt;style&gt;/&lt;script&gt;</code> หรือตาราง)
                        </label>
                        <textarea
                          className="field sm mono"
                          rows={3}
                          value={tg.html}
                          onChange={(e) => {
                            const next = [...submitTags];
                            next[idx] = { ...tg, html: e.target.value };
                            setSubmitTags(next);
                          }}
                          placeholder='<div class="my-tag"><span class="my-tag-body">$1</span></div>'
                        />

                        {!validation.valid && (
                          <div
                            style={{
                              marginTop: '8px',
                              padding: '8px 12px',
                              borderRadius: '10px',
                              background: '#ffe3ec',
                              color: '#8e1c3e',
                              fontSize: '12.5px',
                            }}
                          >
                            {validation.errors.map((err, eIdx) => (
                              <div key={eIdx}>⚠️ {err}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-start' }}>
                  <button
                    type="button"
                    className="jelly sm"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => {
                      setSubmitTags((prev) => [
                        ...prev,
                        { name: '', target: 'char', html: '' },
                      ]);
                      addToast('＋ เพิ่มช่องแท็กตกแต่งใหม่แล้ว', 'ok');
                    }}
                  >
                    ＋ เพิ่มแท็กตกแต่ง
                  </button>
                </div>
              </div>

              {/* 2. CSS ส่วนกลาง รวมทุกโค้ด มีคอมเมนต์แยกพาร์ทชัดเจน */}
              <div className="paper lace">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '8px',
                  }}
                >
                  <div>
                    <h3 className="cute" style={{ margin: 0, fontSize: '18px', color: '#4a2160' }}>
                      2. CSS ส่วนกลาง (รวมทุกโค้ด · มีคอมเมนต์แยกพาร์ทชัดเจน)
                    </h3>
                    <p className="muted small" style={{ margin: '2px 0 0' }}>
                      รวม CSS ของทุกแท็กตกแต่งและทุก Regex ไว้ในก้อนเดียว มีคอมเมนต์แยกแต่ละพาร์ทชัดเจน
                      (ระบบตัดแท็ก <code>&lt;style&gt;</code> ออกให้อัตโนมัติ)
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="jelly lav sm"
                      onClick={() => {
                        const formatted = formatPartCommentedGlobalCss(
                          submitTagRegexCss,
                          submitTags,
                          submitRules
                        );
                        setSubmitTagRegexCss(formatted);
                        addToast('✨ จัดระเบียบ CSS ส่วนกลางพร้อมคอมเมนต์แยกพาร์ทครบทุกแท็กและ Regex แล้ว!', 'ok');
                      }}
                    >
                      ✨ จัดระเบียบคอมเมนต์แยกพาร์ทอัตโนมัติ
                    </button>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() =>
                        handleCopyText(
                          submitTagRegexCss.replace(/<\/?style[^>]*>/gi, ''),
                          '✓ คัดลอก CSS ส่วนกลาง (แยกพาร์ทชัดเจน) แล้ว!'
                        )
                      }
                    >
                      ⧉ คัดลอก CSS ส่วนกลาง
                    </button>
                  </div>
                </div>

                <textarea
                  className="field mono"
                  rows={11}
                  value={submitTagRegexCss}
                  onChange={(e) =>
                    setSubmitTagRegexCss(e.target.value.replace(/<\/?style[^>]*>/gi, ''))
                  }
                  placeholder="/* ===== [พาร์ทที่ 1: ...] ===== */"
                />
              </div>

              {/* 3. Regex เพิ่มได้ไม่จำกัด */}
              <div className="paper lace">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '10px',
                  }}
                >
                  <div>
                    <h3 className="cute" style={{ margin: 0, fontSize: '18px', color: '#4a2160' }}>
                      3. Regex (เพิ่มได้ไม่จำกัด · {submitRules.length} รายการ)
                    </h3>
                    <p className="muted small" style={{ margin: '2px 0 0' }}>
                      กำหนดชื่อ, ใช้กับ, ค้นหาใน (เนื้อหาต้นฉบับรวมแท็ก HTML / ข้อความที่แสดงไม่แตะแท็ก
                      HTML), นิพจน์ <code>/pattern/flags</code> ช่องเดียว และข้อความแทนที่
                    </p>
                  </div>

                </div>

                <div style={{ display: 'grid', gap: '12px' }}>
                  {submitRules.map((r, idx) => {
                    const exprVal =
                      r.expression !== undefined
                        ? r.expression
                        : formatSingleBoxRegex(r.find, r.flags || 'g');
                    const parsedExpr = parseSingleBoxRegex(exprVal);
                    return (
                      <div
                        key={idx}
                        style={{
                          padding: '14px',
                          borderRadius: '16px',
                          border: parsedExpr.valid
                            ? '1.5px solid var(--paper-line)'
                            : '1.5px solid #e0527b',
                          background: parsedExpr.valid
                            ? 'rgba(255,255,255,.55)'
                            : 'rgba(255,230,238,.75)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            marginBottom: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <b style={{ color: '#4a2160', fontSize: '14.5px' }}>
                            ⟡ Regex #{idx + 1}: {r.name || 'ยังไม่ได้ตั้งชื่อ'}
                          </b>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <span
                              className="badge"
                              style={{
                                background: parsedExpr.valid ? '#dcf5e7' : '#ffd8e4',
                                color: parsedExpr.valid ? '#145a35' : '#8e1c3e',
                              }}
                            >
                              {parsedExpr.valid
                                ? `✓ /pattern/${parsedExpr.flags || 'g'} ถูกต้อง`
                                : `⚠️ ${parsedExpr.error}`}
                            </span>
                            {submitRules.length > 1 && (
                              <button
                                type="button"
                                className="btn-glass sm"
                                onClick={() =>
                                  setSubmitRules((prev) => prev.filter((_, i) => i !== idx))
                                }
                              >
                                ✕ ลบ Regex นี้
                              </button>
                            )}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                            gap: '10px',
                          }}
                        >
                          <div>
                            <label className="lbl" style={{ marginTop: 0 }}>
                              ชื่อ Regex *
                            </label>
                            <input
                              className="field sm"
                              value={r.name}
                              onChange={(e) => {
                                const next = [...submitRules];
                                next[idx] = { ...r, name: e.target.value };
                                setSubmitRules(next);
                              }}
                              placeholder="เช่น แปลงแท็ก <ponyo>"
                            />
                          </div>

                          <div>
                            <label className="lbl" style={{ marginTop: 0 }}>
                              ใช้กับ *
                            </label>
                            <select
                              className="field sm"
                              value={r.target || 'char'}
                              onChange={(e) => {
                                const next = [...submitRules];
                                next[idx] = {
                                  ...r,
                                  target: e.target.value as RubiiMessageTarget,
                                };
                                setSubmitRules(next);
                              }}
                            >
                              {(Object.keys(MESSAGE_TARGET_LABELS) as RubiiMessageTarget[]).map(
                                (k) => (
                                  <option key={k} value={k}>
                                    {MESSAGE_TARGET_LABELS[k]}
                                  </option>
                                )
                              )}
                            </select>
                          </div>

                          <div>
                            <label className="lbl" style={{ marginTop: 0 }}>
                              ค้นหาใน *
                            </label>
                            <select
                              className="field sm"
                              value={r.searchIn || 'raw_html'}
                              onChange={(e) => {
                                const next = [...submitRules];
                                next[idx] = {
                                  ...r,
                                  searchIn: e.target.value as RubiiRegexSearchScope,
                                };
                                setSubmitRules(next);
                              }}
                            >
                              {(
                                Object.keys(REGEX_SEARCH_SCOPE_LABELS) as RubiiRegexSearchScope[]
                              ).map((k) => (
                                <option key={k} value={k}>
                                  {REGEX_SEARCH_SCOPE_LABELS[k]}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <label className="lbl" style={{ marginTop: '10px' }}>
                          นิพจน์ <code>/pattern/flags</code> ช่องเดียว *
                        </label>
                        <input
                          className="field sm mono"
                          value={exprVal}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const parsed = parseSingleBoxRegex(raw);
                            const next = [...submitRules];
                            next[idx] = {
                              ...r,
                              expression: raw,
                              find: parsed.find || r.find,
                              flags: parsed.flags || r.flags,
                            };
                            setSubmitRules(next);
                          }}
                          placeholder="/<ponyo>([\s\S]*?)<\/ponyo>/g"
                        />

                        <label className="lbl" style={{ marginTop: '10px' }}>
                          ข้อความแทนที่ (Replacement HTML) *
                        </label>
                        <textarea
                          className="field sm mono"
                          rows={2}
                          value={r.replace}
                          onChange={(e) => {
                            const next = [...submitRules];
                            next[idx] = { ...r, replace: e.target.value };
                            setSubmitRules(next);
                          }}
                          placeholder='<div class="ponyo-wrap"><div class="ponyo-box"><span class="ponyo-body">$1</span></div></div>'
                        />
                      </div>
                    );
                  })}
                </div>
                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-start' }}>
                  <button
                    type="button"
                    className="jelly sm"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => {
                      setSubmitRules((prev) => [
                        ...prev,
                        {
                          name: '',
                          target: 'char',
                          searchIn: 'raw_html',
                          expression: '',
                          find: '',
                          flags: 'g',
                          replace: '',
                        },
                      ]);
                      addToast('＋ เพิ่มช่อง Regex ใหม่แล้ว', 'ok');
                    }}
                  >
                    ＋ เพิ่ม Regex
                  </button>
                </div>
              </div>

              {/* 4. คำสั่งหลังบ้านใช้คู่กับระบบแท็กตกแต่งและ Regex + พรีวิวสด */}
              <div className="split" style={{ marginTop: 0 }}>
                <div className="paper lace">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px',
                      marginBottom: '8px',
                    }}
                  >
                    <div>
                      <h3 className="cute" style={{ margin: 0, fontSize: '18px', color: '#4a2160' }}>
                        4. คำสั่งหลังบ้านใช้คู่กับระบบแท็กตกแต่งและ Regex
                      </h3>
                      <p className="muted small" style={{ margin: '2px 0 0' }}>
                        คำสั่งสำหรับวางในช่องตั้งค่าโมเมนต์/Prompt หลังบ้าน เพื่อให้ AI เรียกใช้แท็กตกแต่งและ
                        Regex ชุดนี้อย่างถูกต้อง
                      </p>
                    </div>
                    <button
                      type="button"
                      className="jelly lav sm"
                      onClick={() => {
                        const autoPrompt = generateTagRegexBackendPrompt(submitTags, submitRules);
                        setSubmitTagRegexPrompt(autoPrompt);
                        addToast('🪄 สร้างคำสั่งหลังบ้านอัตโนมัติตามแท็กและ Regex ที่ตั้งไว้แล้ว!', 'ok');
                      }}
                    >
                      🪄 สร้างคำสั่งหลังบ้านอัตโนมัติ
                    </button>
                  </div>

                  <textarea
                    className="field mono"
                    rows={7}
                    value={submitTagRegexPrompt}
                    onChange={(e) => setSubmitTagRegexPrompt(e.target.value)}
                    placeholder="ระบุคำสั่งหลังบ้านเพื่อให้บอทใช้แท็กตกแต่งและรูปแบบข้อความที่ตรงกับ Regex..."
                  />

                  <label className="lbl" style={{ marginTop: '12px' }}>
                    ข้อความจำลองแชท (สำหรับทดสอบพรีวิวสดและใช้เป็นภาพพรีวิวจริงบนการ์ดหน้ารวม)
                  </label>
                  <textarea
                    className="field mono"
                    rows={3}
                    value={submitSample}
                    onChange={(e) => setSubmitSample(e.target.value)}
                    placeholder={'ตัวอย่างข้อความจำลองแชทสำหรับพรีวิวสด...\nเช่น {{char}} ยิ้มมุมปาก “ยินดีต้อนรับ {{user}}” <ponyo>ข้อความในแท็ก</ponyo>'}
                  />
                </div>

                <div className="glass" style={{ padding: '16px' }}>
                  <h3 className="cute" style={{ marginTop: 0, fontSize: '17px' }}>
                    👁 พรีวิวสดผลลัพธ์ (ภาพนี้จะแสดงเป็นพรีวิวจริงบนการ์ดหน้ารวมทันที)
                  </h3>
                  <p className="muted small" style={{ marginTop: '-4px', marginBottom: '10px' }}>
                    แสดงผลรวมจากแท็กตกแต่ง ({submitTags.length} แท็ก) + CSS ส่วนกลาง + Regex (
                    {submitRules.length} กฎ)
                  </p>
                  <div className="pv-frame">
                    <iframe
                      srcDoc={buildPreviewSrcDoc(previewDraftEntry, previewVarsObj, 'dark')}
                      sandbox="allow-scripts"
                      title="พรีวิว Tag & Regex"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Live Sandbox Preview for Character Card */}
        {submitType === 'card' && (
          <section className="glass" style={{ padding: '18px', marginTop: '16px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
                marginBottom: '12px',
              }}
            >
              <div>
                <h3 className="cute" style={{ margin: 0, fontSize: '18px' }}>
                  👁 พรีวิวสดการ์ดแนะนำตัวละคร (รวมช่อง 1 HTML+JS คำโปรย + ช่อง 2 CSS ส่วนกลาง)
                </h3>
                <p className="muted small" style={{ margin: 0 }}>
                  ลองกดเลื่อนรูปแกลเลอรี กดปุ่มเปิดแฟ้มความลับ และเช็กปุ่มลิงก์ติดต่อครีเอเตอร์ได้เลย
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() =>
                    handleCopyText(
                      submitHtmlJs,
                      '✓ คัดลอกช่องที่ 1 (HTML+JS สำหรับวางในช่องคำโปรย) แล้ว!'
                    )
                  }
                >
                  ⧉ คัดลอกช่อง 1 (HTML+JS คำโปรย)
                </button>
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() =>
                    handleCopyText(
                      submitGlobalCss.replace(/<\/?style[^>]*>/gi, ''),
                      '✓ คัดลอกช่องที่ 2 (CSS ส่วนกลาง ไม่มี <style>) แล้ว!'
                    )
                  }
                >
                  ⧉ คัดลอกช่อง 2 (CSS ส่วนกลาง)
                </button>
              </div>
            </div>
            <div className="pv-frame">
              <iframe
                srcDoc={buildPreviewSrcDoc(previewDraftEntry, previewVarsObj, pvBg)}
                sandbox="allow-scripts"
                title="พรีวิวการ์ดตัวละครสด"
                style={{ height: '500px' }}
              />
            </div>
          </section>
        )}

        {/* Per-Card Blueprint Studio: Extract fields from pasted code, rename & categorize */}
        <section className="paper lace" style={{ marginTop: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
            <div>
              <h2 className="cute" style={{ fontSize: '18.5px', margin: '0 0 3px' }}>
                ✨ จัดฟอร์มปรับแต่งเฉพาะโค้ดนี้ (ดึงช่องจากโค้ดมาตั้งชื่อ/จัดหมวดเองได้)
              </h2>
              <p className="muted small" style={{ margin: 0 }}>
                กดปุ่มด้านขวาเพื่อดูดสี รูปภาพ ภาพตกแต่ง GIF และข้อมูลตัวละครจากการ์ดนี้มาจัดเป็นฟอร์มเป๊ะๆ · ถ้าไม่ตั้งค่า เว็บจะสแกนอัตโนมัติให้แทนค่ะ
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="jelly sm"
                onClick={() => {
                  const extracted = extractBlueprintFromRawCode({
                    html: submitType === 'card' ? submitHtmlJs : submitStatusHtml,
                    css: submitType === 'tag_regex' ? submitTagRegexCss : submitGlobalCss,
                    prompt: submitType === 'tag_regex' ? submitTagRegexPrompt : submitPrompt,
                    tags: submitTags,
                    rules: submitRules,
                    sample: submitSample,
                  });
                  if (extracted.length === 0) {
                    addToast('ยังไม่มีโค้ดให้ดึงช่อง ลองวางโค้ดหรือโยนไฟล์ .html ด้านบนก่อนนะ', 'err');
                    return;
                  }
                  setSubmitVars(extracted);
                  setBlueprintFilterGroup('all');
                  addToast(`✨ ดึงช่องจากโค้ดนี้สำเร็จ ${extracted.length} ช่อง! แก้ชื่อหรือจัดหมวดต่อได้เลย`, 'ok');
                }}
              >
                ✨ ดึงช่องจากโค้ดนี้อัตโนมัติ
              </button>
              {submitVars.length > 0 && (
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => {
                    setSubmitVars([]);
                    setBlueprintFilterGroup('all');
                    addToast('ล้างรายการช่องปรับแต่งแล้ว', 'info');
                  }}
                >
                  🗑 ล้างทั้งหมด
                </button>
              )}
            </div>
          </div>

          {submitVars.length > 0 && (
            <>
              {/* Group filter pills inside Studio */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '12px' }}>
                <button
                  type="button"
                  className="chip"
                  onClick={() => setBlueprintFilterGroup('all')}
                  style={{
                    fontSize: '12px',
                    background: blueprintFilterGroup === 'all' ? 'linear-gradient(135deg,#e9b8c3,#b9a5dc)' : undefined,
                    color: blueprintFilterGroup === 'all' ? '#2c172e' : undefined,
                  }}
                >
                  ทั้งหมด ({submitVars.length})
                </button>
                {BLUEPRINT_GROUPS.map((g) => {
                  const cnt = submitVars.filter((v) => (v.group || '⚙️ ตั้งค่าอื่นๆ') === g).length;
                  if (cnt === 0) return null;
                  return (
                    <button
                      key={g}
                      type="button"
                      className="chip"
                      onClick={() => setBlueprintFilterGroup(g)}
                      style={{
                        fontSize: '12px',
                        background: blueprintFilterGroup === g ? 'linear-gradient(135deg,#e9b8c3,#b9a5dc)' : undefined,
                        color: blueprintFilterGroup === g ? '#2c172e' : undefined,
                      }}
                    >
                      {g} ({cnt})
                    </button>
                  );
                })}
              </div>

              {/* Editable list of blueprint fields */}
              <div style={{ display: 'grid', gap: '10px', marginTop: '12px', maxHeight: '420px', overflowY: 'auto', paddingRight: '2px' }}>
                {submitVars.map((v, idx) => {
                  const g = v.group || '⚙️ ตั้งค่าอื่นๆ';
                  if (blueprintFilterGroup !== 'all' && g !== blueprintFilterGroup) return null;
                  const updateField = (patch: Partial<CodeVariable>) => {
                    setSubmitVars((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
                    );
                  };
                  return (
                    <div
                      key={`${v.key}-${idx}`}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '14px',
                        background: 'rgba(255,255,255,.55)',
                        border: '1px solid rgba(90,60,110,.15)',
                        display: 'grid',
                        gap: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        {(v.type === 'image' || v.type === 'gif') && (
                          <img
                            src={v.value}
                            alt={v.label}
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                              border: '1px solid rgba(90,60,110,.2)',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        {v.type === 'color' && (
                          <span
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '8px',
                              background: v.value,
                              border: '1px solid rgba(0,0,0,.2)',
                              display: 'inline-block',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <input
                          className="field"
                          style={{ flex: '1 1 160px', fontSize: '13px', padding: '6px 10px' }}
                          value={v.label}
                          onChange={(e) => updateField({ label: e.target.value })}
                          placeholder="ชื่อช่องที่คนใช้จะเห็น เช่น รูปปก, ชื่อเล่น"
                        />
                        <select
                          className="field"
                          style={{ flex: '0 1 165px', fontSize: '12.5px', padding: '6px 8px' }}
                          value={g}
                          onChange={(e) => updateField({ group: e.target.value })}
                        >
                          {BLUEPRINT_GROUPS.map((bg) => (
                            <option key={bg} value={bg}>
                              {bg}
                            </option>
                          ))}
                        </select>
                        <select
                          className="field"
                          style={{ flex: '0 1 130px', fontSize: '12.5px', padding: '6px 8px' }}
                          value={v.type}
                          onChange={(e) =>
                            updateField({
                              type: e.target.value as CodeVariable['type'],
                            })
                          }
                        >
                          <option value="text">ข้อความสั้น</option>
                          <option value="textarea">ข้อความยาว</option>
                          <option value="image">รูปภาพ</option>
                          <option value="gif">GIF / ตกแต่ง</option>
                          <option value="color">สีธีม</option>
                        </select>
                        <button
                          type="button"
                          className="btn-glass sm"
                          onClick={() =>
                            setSubmitVars((prev) => prev.filter((_, i) => i !== idx))
                          }
                          title="ลบช่องนี้"
                        >
                          ✕
                        </button>
                      </div>
                      <input
                        className="field"
                        style={{ fontSize: '12px', padding: '5px 9px', fontFamily: 'var(--mono)' }}
                        value={v.target ?? v.value}
                        onChange={(e) => updateField({ target: e.target.value, value: e.target.value })}
                        placeholder="คำหรือลิงก์เดิมในโค้ดที่จะถูกแทนที่เมื่อคนใช้กรอกค่าใหม่"
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* + Add Custom Field button placed below list */}
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-start' }}>
            <button
              type="button"
              className="btn-glass sm"
              onClick={() => {
                setSubmitVars((prev) => [
                  ...prev,
                  {
                    key: `custom_${Date.now().toString(36)}`,
                    label: `ช่องปรับแต่งใหม่ #${prev.length + 1}`,
                    type: 'text',
                    value: '',
                    target: '',
                    group: blueprintFilterGroup !== 'all' ? blueprintFilterGroup : '👤 ข้อมูลตัวละคร',
                  },
                ]);
              }}
            >
              + เพิ่มช่องปรับแต่งเอง
            </button>
          </div>
        </section>

        <div
          className="glass"
          style={{
            marginTop: '18px',
            padding: '12px 16px',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <a className="btn-glass" href="#/">
            ยกเลิก
          </a>
          <button type="button" className="jelly" onClick={handlePublishNewCode}>
            🚀 เผยแพร่โค้ด & สร้างลิงก์แชร์เฉพาะโค้ดนี้
          </button>
        </div>
      </>
    );
  };

  // 4. Requests Board (/requests)
  const renderRequestsView = () => {
    const SAMPLE_REQUESTS: (RequestBoardItem & { isSample?: boolean; sampleAuthorName?: string })[] = [
      {
        id: 'sample-req-1',
        title: 'การ์ดตัวละครสไตล์ไพ่ทาโรต์ขอบทอง (พลิกดูนิสัยลับได้)',
        detail: 'อยากได้การ์ดแนะนำตัวละครแนวแฟนตาซีโทนกรม-ทอง มีปุ่มกดสลับหน้าข้อมูลทั่วไปกับหน้าความลับตัวละครค่ะ',
        type: 'card',
        by: 'mochi',
        votes: 14,
        status: 'pending',
        link: '',
        created: Date.now() - 1000 * 60 * 60 * 5,
        isSample: true,
        sampleAuthorName: 'น้องโมจิ (ตัวอย่าง)',
      },
      {
        id: 'sample-req-2',
        title: 'กล่องสถานะสไตล์แจ้งเตือนแชท IG / Line โทนกระจกขุ่น',
        detail: 'ขอแท็กแสดงเวลา สถานที่ อารมณ์ กับจุดกำลังพิมพ์แบบมินิมอล อ่านง่ายบนมือถือทั้งโหมดสว่างและโหมดมืดคับ',
        type: 'tag_regex',
        by: 'mochi',
        votes: 22,
        status: 'doing',
        link: '',
        created: Date.now() - 1000 * 60 * 60 * 18,
        isSample: true,
        sampleAuthorName: 'สายโรลเพลย์ (ตัวอย่าง)',
      },
      {
        id: 'sample-req-3',
        title: 'แถบความสัมพันธ์แบบหลอดหัวใจเกมจีบหนุ่ม + ช่องความคิดในใจ',
        detail: 'อยากได้สถานะก้อนเดียวสำหรับมือใหม่ วางทีเดียวจบ มีแถบระดับความสนิท 0-100% กับช่องแอบอ่านใจตัวละครน่ารักๆ',
        type: 'status_single',
        by: 'mochi',
        votes: 9,
        status: 'pending',
        link: '',
        created: Date.now() - 1000 * 60 * 60 * 30,
        isSample: true,
        sampleAuthorName: 'มิลค์ที (ตัวอย่าง)',
      },
    ];
    const isShowingSamples = requests.length === 0;
    const sourceReqs: (RequestBoardItem & { isSample?: boolean; sampleAuthorName?: string })[] = isShowingSamples
      ? SAMPLE_REQUESTS
      : requests;
    const filteredReqs = sourceReqs
      .filter((r) => reqFilter === 'all' || r.status === reqFilter)
      .sort((a, b) => b.votes - a.votes);

    return (
      <>
        <div style={{ marginTop: '20px' }}>
          <div className="ribbon">
            <span>กระดานรีเควส</span>
          </div>
        </div>
        <p className="lead" style={{ marginTop: '6px' }}>
          อยากได้การ์ดตัวละครหรือ HUD แบบไหน ส่งรีเควสได้เลย · กด ▲ ช่วยดันคิวได้จริง
        </p>

        <section className="paper lace" style={{ marginTop: '14px' }}>
          <h2 className="cute" style={{ fontSize: '18px', margin: '0 0 8px' }}>
            ✍ ส่งรีเควสโค้ดใหม่
          </h2>
          <div className="split" style={{ marginTop: 0 }}>
            <div>
              <label className="lbl" htmlFor="reqTitleIn">
                หัวข้อรีเควส *
              </label>
              <input
                id="reqTitleIn"
                className="field sm"
                value={newReqTitle}
                onChange={(e) => setNewReqTitle(e.target.value)}
                placeholder="เช่น การ์ดตัวละครโทนสมุดเวทมนตร์สีม่วงพลัม"
              />
            </div>
            <div>
              <span className="lbl">ประเภทโค้ดที่อยากได้</span>
              <div className="helps" style={{ gap: '6px' }}>
                {(Object.keys(CODE_TYPES) as CodeCategoryType[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className="chip"
                    aria-pressed={newReqType === k}
                    onClick={() => setNewReqType(k)}
                  >
                    {CODE_TYPES[k].icon} {CODE_TYPES[k].label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <label className="lbl" htmlFor="reqDetailIn">
            รายละเอียดเพิ่มเติม
          </label>
          <textarea
            id="reqDetailIn"
            className="field sm"
            rows={2}
            value={newReqDetail}
            onChange={(e) => setNewReqDetail(e.target.value)}
            placeholder="อยากได้โทนสี ลูกเล่นปุ่มกด หรือช่องข้อมูลอะไรบ้าง..."
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button
              type="button"
              className="jelly sm"
              onClick={() => {
                if (!newReqTitle.trim()) {
                  addToast('กรุณาใส่หัวข้อรีเควสก่อนส่งนะ', 'err');
                  return;
                }
                const id = 'r-' + Date.now();
                const item: RequestBoardItem = {
                  id,
                  title: newReqTitle.trim(),
                  detail: newReqDetail.trim() || '—',
                  type: newReqType,
                  by: currentUser?.id || 'mochi',
                  votes: 1,
                  status: 'pending',
                  link: '',
                  created: Date.now(),
                };
                setRequests((prev) => [item, ...prev]);
                setVotedReqs((prev) => new Set(prev).add(id));
                if (authUserId) {
                  void createRequestDb({
                    title: newReqTitle.trim(),
                    detail: newReqDetail.trim(),
                    type: newReqType,
                    authorId: authUserId,
                  }).then((realId) => {
                    if (!realId) return;
                    setRequests((prev) => prev.map((x) => (x.id === id ? { ...x, id: realId } : x)));
                  });
                }
                setNewReqTitle('');
                setNewReqDetail('');
                addToast('🗳️ ส่งรีเควสขึ้นกระดานเรียบร้อยแล้ว!', 'ok');
              }}
            >
              🗳️ ส่งรีเควส
            </button>
          </div>
        </section>

        <div className="sec-head">
          <div className="chips" role="group" aria-label="กรองสถานะรีเควส">
            {(
              [
                ['all', 'ทั้งหมด'],
                ['pending', '⏳ รอพิจารณา'],
                ['doing', '🪄 กำลังทำ'],
                ['done', '✓ เสร็จแล้ว'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className="chip"
                aria-pressed={reqFilter === k}
                onClick={() => setReqFilter(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="muted small">{filteredReqs.length} รายการ · เรียงตามโหวต</span>
        </div>

        {isShowingSamples && (
          <div className="req-sample-note">
            ✨ ตัวอย่างแนวทางการรีเควสโค้ด — ยังไม่มีรีเควสจริงในตอนนี้ ลองพิมพ์ไอเดียที่อยากได้ด้านบนเพื่อเปิดกระดานคนแรกได้เลยน้า ♡
          </div>
        )}

        <div style={{ display: 'grid', gap: '12px' }}>
          {filteredReqs.map((r) => {
            const st = REQUEST_STATUS_MAP[r.status];
            const t = CODE_TYPES[r.type];
            const byUser = users[r.by] || users.mochi;
            const voted = votedReqs.has(r.id);

            return (
              <article key={r.id} className={`req glass ${r.isSample ? 'is-sample-req' : ''}`}>
                <button
                  type="button"
                  className="vote"
                  aria-pressed={voted}
                  onClick={() => {
                    if (r.isSample) {
                      setNewReqTitle(r.title);
                      setNewReqType(r.type);
                      setNewReqDetail(r.detail);
                      addToast('✨ ดึงไอเดียตัวอย่างไปใส่ช่องด้านบนให้แล้ว แก้แล้วกดส่งได้เลยน้า!', 'info');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      return;
                    }
                    const next = new Set(votedReqs);
                    voted ? next.delete(r.id) : next.add(r.id);
                    setVotedReqs(next);
                    if (authUserId) void toggleRequestVoteDb(r.id, authUserId, voted);
                    setRequests((prev) =>
                      prev.map((item) =>
                        item.id === r.id
                          ? { ...item, votes: item.votes + (voted ? -1 : 1) }
                          : item
                      )
                    );
                    addToast(!voted ? '▲ โหวตดันคิวแล้ว!' : 'ยกเลิกโหวตแล้ว', 'ok');
                  }}
                  aria-label={`โหวต ${r.title}`}
                >
                  <span style={{ fontSize: '18px' }}>▲</span>
                  <span>{r.votes}</span>
                </button>
                <div style={{ minWidth: 0 }}>
                  <div className="helps" style={{ marginBottom: '6px' }}>
                    {r.isSample && (
                      <span className="badge" style={{ background: 'linear-gradient(180deg,#fff,#f5ecff)', color: '#5b3982' }}>
                        ✦ ตัวอย่างรีเควส
                      </span>
                    )}
                    <span className="badge">
                      {st.i} {st.t}
                    </span>
                    <span className="help">
                      {t.icon} {t.label}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 4px', fontSize: '16px' }}>{r.title}</h3>
                  <p style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--ink2)' }}>
                    {r.detail}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px 12px',
                      alignItems: 'center',
                      fontSize: '12.5px',
                      color: 'var(--ink3)',
                    }}
                  >
                    {r.isSample ? (
                      <span className="author" style={{ cursor: 'default' }}>
                        {renderAvatar(byUser, 24)}
                        <span>{r.sampleAuthorName || byUser.name}</span>
                      </span>
                    ) : (
                      <a className="author" href={`#/u/${byUser.id}`}>
                        {renderAvatar(byUser, 24)}
                        <span>{byUser.name}</span>
                      </a>
                    )}
                    <span>· {timeAgo(r.created)}</span>
                    {r.status === 'done' && r.link && (
                      <a className="jelly sm" href={r.link}>
                        ✦ ดูโค้ดที่ทำเสร็จ →
                      </a>
                    )}
                  </div>
                  {isAdmin && !r.isSample && (
                    <div
                      style={{
                        marginTop: '10px',
                        paddingTop: '8px',
                        borderTop: '1px dashed var(--edge)',
                        display: 'flex',
                        gap: '6px',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                      }}
                    >
                      <span className="small muted">เปลี่ยนสถานะ:</span>
                      {(['pending', 'doing', 'done'] as RequestStatusType[]).map((stKey) => (
                        <button
                          key={stKey}
                          type="button"
                          className="chip"
                          style={{ minHeight: '32px', padding: '0 10px', fontSize: '12px' }}
                          aria-pressed={r.status === stKey}
                          onClick={() => {
                            void updateRequestStatusDb(r.id, stKey);
                            setRequests((prev) =>
                              prev.map((item) =>
                                item.id === r.id ? { ...item, status: stKey } : item
                              )
                            );
                            addToast(`เปลี่ยนสถานะเป็น ${REQUEST_STATUS_MAP[stKey].t}`, 'ok');
                          }}
                        >
                          {REQUEST_STATUS_MAP[stKey].i} {REQUEST_STATUS_MAP[stKey].t}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </>
    );
  };

  // 5A. Creator Profile (/u/[id]) — Separate from Developer (Ju) Main Hub!
  // Allows logged-in creators to post codes, decorate profile, edit nickname, and set their own Terms of Use
  const renderCreatorProfileView = (uid: string) => {
    const u = users[uid] || users.mochi;
    const isEditingThis = editingProfileId === u.id;
    const userCodes = codes.filter((c) => c.author === u.id);
    const [a1, a2] = ACCENT_THEMES[u.accent] || ACCENT_THEMES.pearl;
    const totalLikes = userCodes.reduce((sum, c) => sum + c.likes, 0);
    const totalSaves = userCodes.reduce((sum, c) => sum + c.saves, 0);

    return (
      <>
        {/* Profile Type Switcher Banner showing clear separation between 1. Creator Profile and 2. Developer (Ju) Main Hub */}
        <div
          className="glass"
          style={{
            marginTop: '16px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge">1. หน้าโปรไฟล์ครีเอเตอร์</span>
            <span className="small muted">
              แก้ไขชื่อเล่น ตกแต่งโปรไฟล์ ลงโพสต์โค้ด และตั้งกติกาการใช้งานของตัวเองได้
            </span>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <a
              className={`chip ${u.id === 'mochi' ? 'active' : ''}`}
              aria-pressed={u.id === 'mochi'}
              href="#/u/mochi"
              style={{ minHeight: '36px' }}
            >
              🦋 ครีเอเตอร์ Mochi
            </a>
            <a
              className={`chip ${u.id === 'ju' ? 'active' : ''}`}
              aria-pressed={u.id === 'ju'}
              href="#/u/ju"
              style={{ minHeight: '36px' }}
            >
              🧚 โปรไฟล์จู
            </a>
            <a className="jelly lav sm" href="#/ju">
              🏰 ไปหน้าหลักผู้พัฒนา (จู) →
            </a>
          </div>
        </div>

        <section className="glass pearl" style={{ marginTop: '14px', overflow: 'hidden' }}>
          <div
            className="prof-cover"
            style={{ '--a1': a1, '--a2': a2 } as React.CSSProperties}
          >
            <span className="spark" style={{ left: '10%', top: '20%', fontSize: '18px' }}>
              ✦
            </span>
            <span
              className="spark"
              style={{ right: '28%', top: '18%', fontSize: '16px', animationDelay: '0.5s' }}
            >
              ★
            </span>
            <img
              src={ASSETS.goat}
              alt=""
              className="float"
              style={{
                position: 'absolute',
                right: '16px',
                bottom: '6px',
                width: 'clamp(76px, 13vw, 120px)',
              }}
            />
          </div>

          <div className="prof-main">
            {renderAvatar(u, 102)}
            <h1 className="cute" style={{ fontSize: 'clamp(22px, 4vw, 30px)', margin: '8px 0 2px' }}>
              {u.name}
            </h1>
            <div className="helps" style={{ alignItems: 'center' }}>
              <span className="muted small">{u.handle}</span>
              <span className={`badge ${u.role === 'admin' ? 'admin' : ''}`}>{u.badge}</span>
            </div>
            <p style={{ margin: '10px 0 0', color: 'var(--ink2)' }}>{u.bio}</p>

            {/* Creator Contact Links */}
            {u.contacts && u.contacts.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                {u.contacts.map((ct) => (
                  <a
                    key={ct.id}
                    href={ct.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass sm"
                  >
                    ♡ {ct.label} ↗
                  </a>
                ))}
              </div>
            )}

            <div
              className="cta-row"
              style={{ justifyContent: 'flex-start', marginTop: '14px' }}
            >
              <button
                type="button"
                className="jelly sm"
                onClick={() => openProfileEditor(u)}
              >
                ✎ แก้ไขชื่อเล่น / ตกแต่งโปรไฟล์ & กติกาของตัวเอง
              </button>
              <a className="btn-glass sm" href="#/submit">
                ✦ ลงโพสต์โค้ดใหม่
              </a>
              <a className="btn-glass sm" href="#/ju">
                🏰 หน้าหลักของผู้พัฒนา (จู)
              </a>
            </div>

            <div className="kpis">
              <div className="kpi">
                <b>{userCodes.length}</b>
                <span>ผลงานโค้ด</span>
              </div>
              <div className="kpi">
                <b>{totalLikes}</b>
                <span>ถูกใจรวม</span>
              </div>
              <div className="kpi">
                <b>{totalSaves}</b>
                <span>ถูกเซฟรวม</span>
              </div>
            </div>
          </div>
        </section>

        {/* Inline Creator Profile & Rules Editor */}
        {isEditingThis && (
          <section className="paper lace" style={{ marginTop: '18px' }}>
            <h2 className="cute" style={{ fontSize: '19px', marginBottom: '6px' }}>
              ✎ แก้ไขชื่อเล่น ตกแต่งโปรไฟล์ & ตั้งกติกาการใช้งานของ {u.name}
            </h2>
            <div className="split" style={{ marginTop: 0 }}>
              <div>
                <label className="lbl" htmlFor="editNicknameInput">
                  ชื่อเล่นครีเอเตอร์ *
                </label>
                <input
                  id="editNicknameInput"
                  className="field sm"
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  placeholder="ตั้งชื่อเล่นของคุณ..."
                />
              </div>
              <div>
                <span className="lbl">สีธีมเฮดเดอร์โปรไฟล์</span>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {Object.entries(ACCENT_THEMES).map(([k, [c1, c2]]) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={profAccent === k}
                      onClick={() => setProfAccent(k)}
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        border: profAccent === k ? '3px solid #4a2160' : '2px solid #fff',
                        background: `linear-gradient(135deg, ${c1}, ${c2})`,
                      }}
                      title={`ธีม ${k}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {!u.avatar && (
              <>
                <span className="lbl">ไอคอนประจำตัวครีเอเตอร์</span>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {['🦋', '🐚', '🕷️', '🌙', '🎀', '🐑', '🍓', '🕯️'].map((emo) => (
                    <button
                      key={emo}
                      type="button"
                      className="chip"
                      aria-pressed={profEmoji === emo}
                      onClick={() => setProfEmoji(emo)}
                    >
                      {emo}
                    </button>
                  ))}
                </div>
              </>
            )}

            <label className="lbl" htmlFor="editBioInput">
              คำแนะนำตัว (Bio)
            </label>
            <textarea
              id="editBioInput"
              className="field sm"
              rows={2}
              value={profBio}
              onChange={(e) => setProfBio(e.target.value)}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '14px',
                marginBottom: '6px',
              }}
            >
              <span className="lbl" style={{ margin: 0 }}>
                📜 กติกาการใช้งานโค้ดของตัวเอง (เพิ่ม/แก้ไขได้อิสระ)
              </span>

            </div>
            <div style={{ display: 'grid', gap: '8px' }}>
              {profRules.map((rule, idx) => (
                <div
                  key={idx}
                  style={{ display: 'grid', gridTemplateColumns: '28px 1fr auto', gap: '8px', alignItems: 'center' }}
                >
                  <b>{idx + 1}.</b>
                  <input
                    className="field sm"
                    value={rule}
                    onChange={(e) => {
                      const next = [...profRules];
                      next[idx] = e.target.value;
                      setProfRules(next);
                    }}
                    aria-label={`กติกาข้อที่ ${idx + 1}`}
                  />
                  <button
                    type="button"
                    className="icon-btn sm"
                    onClick={() => setProfRules((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`ลบกติกาข้อที่ ${idx + 1}`}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '10px' }}>
              <button
                type="button"
                className="btn-glass sm"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => setProfRules((prev) => [...prev, ''])}
              >
                ＋ เพิ่มข้อกติกา
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '16px',
              }}
            >
              <button
                type="button"
                className="btn-glass sm"
                onClick={() => setEditingProfileId(null)}
              >
                ยกเลิก
              </button>
              <button type="button" className="jelly sm" onClick={saveProfileEdits}>
                ✓ บันทึกชื่อเล่น & กติกาโปรไฟล์
              </button>
            </div>
          </section>
        )}

        {/* Creator's Custom Terms of Use Card */}
        <section className="paper lace" style={{ marginTop: '18px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <h2 className="cute" style={{ fontSize: '19px', margin: 0 }}>
              📜 กติกาการใช้งานโค้ดของ {u.name}
            </h2>
            <button
              type="button"
              className="btn-glass sm"
              onClick={() => openProfileEditor(u)}
            >
              ✎ แก้ไขกติกา
            </button>
          </div>
          {u.rules.length > 0 ? (
            <ol style={{ margin: '10px 0 0', paddingLeft: '22px', lineHeight: 1.8 }}>
              {u.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ol>
          ) : (
            <p className="muted" style={{ marginTop: '8px' }}>
              ครีเอเตอร์ยังไม่ได้ระบุกติกาเพิ่มเติม
            </p>
          )}
        </section>

        <div className="sec-head">
          <h2 className="sec-title">
            ผลงานโค้ดของ {u.name} ({userCodes.length})
          </h2>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {currentUser?.id === u.id && userCodes.length > 0 && (
              <button
                type="button"
                className={`btn-glass sm ${bulkManageOpen ? 'active' : ''}`}
                onClick={() => {
                  setBulkManageOpen((v) => !v);
                  setBulkConfirming(false);
                }}
              >
                {bulkManageOpen ? '✕ ปิดโหมดลบหลายชิ้น' : '🧹 ลบโค้ดหลายชิ้น'}
              </button>
            )}
            <a className="jelly sm" href="#/submit" onClick={(e) => navigateTo('#/submit', e)}>
              ＋ ลงโค้ดใหม่
            </a>
          </div>
        </div>

        {currentUser?.id === u.id && bulkManageOpen && userCodes.length > 0 && (() => {
          const q = bulkSearch.trim().toLowerCase();
          const filteredOwn = userCodes.filter((c) => {
            if (bulkFilterType !== 'all' && c.type !== bulkFilterType) return false;
            if (q && !c.title.toLowerCase().includes(q) && !c.slug.toLowerCase().includes(q)) return false;
            return true;
          });
          const filteredSlugs = filteredOwn.map((c) => c.slug);
          const allFilteredSelected =
            filteredSlugs.length > 0 && filteredSlugs.every((s) => bulkSelectedSlugs.includes(s));

          return (
            <section className="paper lace" style={{ marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                <div>
                  <h3 className="cute" style={{ margin: 0, fontSize: '18px' }}>
                    🧹 ตัวจัดการ & ลบโค้ดหลายชิ้น (เฉพาะโค้ดของบัญชีคุณ)
                  </h3>
                  <p className="muted small" style={{ margin: '2px 0 0' }}>
                    แตะที่รายการเพื่อติ๊กเลือกหลายชิ้นพร้อมกัน แล้วกดลบทีเดียวจากฐานข้อมูลจริงได้เลย
                  </p>
                </div>
                <span className="chip" style={{ cursor: 'default', fontSize: '12px' }}>
                  เลือกแล้ว {bulkSelectedSlugs.length} / {userCodes.length} ชิ้น
                </span>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                <input
                  className="field sm"
                  style={{ flex: '1 1 200px', minHeight: '38px' }}
                  value={bulkSearch}
                  onChange={(e) => setBulkSearch(e.target.value)}
                  placeholder="🔍 ค้นหาชื่อโค้ดที่ต้องการลบ..."
                />
                {([
                  ['all', `ทั้งหมด (${userCodes.length})`],
                  ['card', 'การ์ดตัวละคร'],
                  ['tag_regex', 'แท็ก+Regex'],
                  ['status_single', 'กล่องสถานะ'],
                ] as const).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`chip ${bulkFilterType === val ? 'active' : ''}`}
                    aria-pressed={bulkFilterType === val}
                    onClick={() => setBulkFilterType(val)}
                    style={{ minHeight: '36px' }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => {
                    setBulkConfirming(false);
                    if (allFilteredSelected) {
                      setBulkSelectedSlugs((prev) => prev.filter((s) => !filteredSlugs.includes(s)));
                    } else {
                      setBulkSelectedSlugs((prev) => Array.from(new Set([...prev, ...filteredSlugs])));
                    }
                  }}
                >
                  {allFilteredSelected
                    ? `☐ ยกเลิกเลือกชุดนี้ (${filteredSlugs.length})`
                    : `☑ เลือกทั้งหมดในรายการนี้ (${filteredSlugs.length})`}
                </button>
                {bulkSelectedSlugs.length > 0 && (
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() => {
                      setBulkSelectedSlugs([]);
                      setBulkConfirming(false);
                    }}
                  >
                    ล้างที่เลือกทั้งหมด
                  </button>
                )}
              </div>

              <div className="bulk-clean-list">
                {filteredOwn.length === 0 ? (
                  <p className="muted small" style={{ textAlign: 'center', padding: '14px 0' }}>
                    ไม่พบโค้ดที่ตรงกับตัวกรอง
                  </p>
                ) : (
                  filteredOwn.map((c) => {
                    const checked = bulkSelectedSlugs.includes(c.slug);
                    const t = CODE_TYPES[c.type];
                    return (
                      <div
                        key={c.slug}
                        role="checkbox"
                        aria-checked={checked}
                        tabIndex={0}
                        className={`bulk-clean-row ${checked ? 'is-selected' : ''}`}
                        onClick={() => toggleBulkSelectSlug(c.slug)}
                        onKeyDown={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault();
                            toggleBulkSelectSlug(c.slug);
                          }
                        }}
                      >
                        <span className="bulk-clean-check" aria-hidden="true">
                          {checked ? '✓' : ''}
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '14px', wordBreak: 'break-word' }}>
                            {t.icon} {c.title}
                          </div>
                          <div className="muted small" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                            <span>{t.label}</span>
                            {c.pinned && <span>📌 ปักหมุด</span>}
                            <span>อัปเดต {fmtDate(c.updated)}</span>
                          </div>
                        </div>
                        <a
                          className="btn-glass sm"
                          href={`#/code/${c.slug}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateTo(`#/code/${c.slug}`, e);
                          }}
                        >
                          เปิดดู
                        </a>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="bulk-clean-bar">
                {!bulkConfirming ? (
                  <button
                    type="button"
                    className="jelly sm"
                    disabled={bulkSelectedSlugs.length === 0 || bulkDeleting}
                    style={{
                      background:
                        bulkSelectedSlugs.length > 0
                          ? 'linear-gradient(180deg,#ff8fa3,#d9385a)'
                          : undefined,
                      color: bulkSelectedSlugs.length > 0 ? '#fff' : undefined,
                      opacity: bulkSelectedSlugs.length === 0 ? 0.5 : 1,
                    }}
                    onClick={() => setBulkConfirming(true)}
                  >
                    🗑 ลบโค้ดที่เลือก ({bulkSelectedSlugs.length} ชิ้น)
                  </button>
                ) : (
                  <>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#b4233d' }}>
                      ⚠️ ยืนยันลบถาวร {bulkSelectedSlugs.length} ชิ้นออกจากฐานข้อมูล?
                    </span>
                    <button
                      type="button"
                      className="jelly sm"
                      disabled={bulkDeleting}
                      style={{
                        background: 'linear-gradient(180deg,#ff5c7a,#b81d3d)',
                        color: '#fff',
                      }}
                      onClick={() => void handleBulkDeleteCodes(bulkSelectedSlugs)}
                    >
                      {bulkDeleting ? 'กำลังลบ...' : `✓ ยืนยันลบจริง (${bulkSelectedSlugs.length} ชิ้น)`}
                    </button>
                    <button
                      type="button"
                      className="btn-glass sm"
                      disabled={bulkDeleting}
                      onClick={() => setBulkConfirming(false)}
                    >
                      ยกเลิก
                    </button>
                  </>
                )}
              </div>
            </section>
          );
        })()}

        {userCodes.length > 0 ? (
          <div className="grid-cards">{userCodes.map((c) => renderCodeCard(c, false))}</div>
        ) : (
          <div className="glass" style={{ padding: '24px', textAlign: 'center' }}>
            <p className="muted">ยังไม่มีโค้ดที่ลงไว้</p>
          </div>
        )}
      </>
    );
  };

  // 5B. Developer (Ju) Main Hub (/ju) — Distinct from Creator Profile!
  const renderDeveloperJuHubView = () => {
    const juCodes = codes.filter((c) => c.author === 'ju');
    const pinnedCodes = codes.filter((c) => c.pinned);

    return (
      <>
        {/* Top indicator showing clear separation between Developer Main Hub and Creator Profile */}
        <div
          className="glass"
          style={{
            marginTop: '16px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge admin">2. หน้าหลักของผู้พัฒนา (จูเล · immajuju)</span>
            <span className="small muted">
              ห้องทำงานของจู รวมประกาศอัปเดต แท็กบ้าน #immajuju ช่องทางเมคเฟรน และกติกากลางของเว็บคับ
            </span>
          </div>
          <a
            className="btn-glass sm"
            href="#/u/mochi"
            onClick={(e) => navigateTo('#/u/mochi', e)}
          >
            🧚 สลับไปดูหน้าโปรไฟล์ครีเอเตอร์ →
          </a>
        </div>

        <section
          className="glass pearl"
          style={{
            marginTop: '14px',
            padding: '24px',
            display: 'grid',
            gap: '20px',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            alignItems: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <img
              src={ASSETS.juBook}
              alt="จิบิจูกอดหนังสือ"
              className="float"
              loading="eager"
              style={{
                width: 'min(220px, 58vw)',
                margin: '0 auto',
                filter: 'drop-shadow(0 16px 24px rgba(0,0,0,.4))',
              }}
            />
          </div>
          <div>
            <p
              style={{
                fontSize: '12.5px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#8a3e6b',
                margin: 0,
              }}
            >
              THE FAIRY&apos;S LIBRARY · JULE (16 Y/O ROLEPLAY BOT CREATOR)
            </p>
            <h1 className="cute" style={{ fontSize: 'clamp(26px, 5vw, 36px)', margin: '4px 0' }}>
              หวัดดีคับ จูเลเอง (จู · immajuju) 🫶🏻🧚🏻‍♀️
            </h1>
            <p
              style={{
                fontSize: '15px',
                lineHeight: 1.75,
                margin: '8px 0 10px',
                color: 'var(--ink2)',
              }}
            >
              จูเป็นครีเอเตอร์แชทบอทโรลเพลย์อายุ 16 ปีคับ! จูทำเว็บนี้มาให้เป็นตัวช่วยในการออกแบบและศึกษาระบบ <b>Tag & Regex</b> การ์ดตัวละคร และกล่องสถานะสำหรับเหล่าครี หรือผู้เล่นที่อยากผันตัวเป็นครี ใครไม่มีพื้นฐานหรืองง ติดขัดตรงไหนถามได้คับ มาเมคเฟรนกับจูได้น้า ฝากเด็กๆ บ้านจูด้วยคับ 🫶🏻🧚🏻‍♀️
            </p>
            <p
              style={{
                fontFamily: 'var(--serif)',
                fontStyle: 'italic',
                fontSize: '16.5px',
                lineHeight: 1.55,
                whiteSpace: 'pre-line',
                margin: '0 0 14px',
                color: 'var(--ink3)',
              }}
            >
              {CONTACT_INFO.homeLines.join('\n')}
            </p>
            <div className="cta-row" style={{ justifyContent: 'flex-start' }}>
              <a className="jelly" href="#/" onClick={(e) => navigateTo('#/', e)}>
                📚 ไปคลังโค้ด (เทสในรูบี้แล้ว)
              </a>
              <a className="btn-glass" href="#/u/ju" onClick={(e) => navigateTo('#/u/ju', e)}>
                👤 ดูหน้าโปรไฟล์ครีเอเตอร์ของจู
              </a>
              <a className="btn-glass" href="#/contact" onClick={(e) => navigateTo('#/contact', e)}>
                📜 ช่องทางติดต่อ & กติกากลาง
              </a>
            </div>
          </div>
        </section>

        <div className="kpis" style={{ marginTop: '16px' }}>
          <div className="kpi glass">
            <b>{codes.length}</b>
            <span>โค้ดทั้งหมดในคลัง</span>
          </div>
          <div className="kpi glass">
            <b>{juCodes.reduce((s, c) => s + c.likes, 0)}</b>
            <span>ยอดถูกใจโค้ดของจู</span>
          </div>
          <div className="kpi glass">
            <b>{requests.filter((r) => r.status === 'done').length}</b>
            <span>รีเควสที่เสกเสร็จแล้ว</span>
          </div>
          <div className="kpi glass">
            <b>{Object.keys(users).length}</b>
            <span>ครีเอเตอร์ในหอสมุด</span>
          </div>
        </div>

        <div className="sec-head">
          <h2 className="sec-title">📌 ผลงานปักหมุดของจู (เทสในรูบี้แล้วทุกชิ้น)</h2>
          <a className="btn-glass sm" href="#/" onClick={(e) => navigateTo('#/', e)}>
            ดูคลังทั้งหมด →
          </a>
        </div>
        <div className="rail">{pinnedCodes.map((c) => renderCodeCard(c, true))}</div>

        <div className="split">
          <section className="paper lace">
            <h2 className="cute" style={{ fontSize: '19px' }}>
              🕯️ บันทึกจากจูเล (จูทำอะไรไว้ให้ในเว็บนี้บ้าง)
            </h2>
            <ul style={{ margin: '10px 0 0', paddingLeft: '20px', lineHeight: 1.8 }}>
              <li>
                <b>เทสในรูบี้มาให้ครบทุกโค้ดแล้ว:</b> โค้ดทุกชิ้นในเว็บ จูเอาไปเทสใน Rubii AI มาให้เรียบร้อยแล้วคับ ก๊อปวางตามเลขช่องได้เลย ไม่ต้องกลัวโค้ดพัง
              </li>
              <li>
                <b>ระบบสร้างการ์ดแนะนำตัวละคร 2 ช่อง:</b> โยนไฟล์ <code>.html</code> หรือกรอกข้อมูล ระบบจะแยกโค้ดเป็น 1. HTML+JS (คำโปรย) และ 2. CSS ส่วนกลาง (ตัด &lt;style&gt; ออกให้อัตโนมัติ)
              </li>
              <li>
                <b>ลิงก์แชร์เฉพาะโค้ด:</b> กดปุ่ม 🔗 เพื่อคัดลอกลิงก์ตรงของโค้ด เวลาอัปเดตโค้ดใหม่แล้วโพสต์ลิงก์ คนกดจะเด้งมาหน้าโค้ดนั้นทันทีไม่ต้องเลื่อนหาคับ
              </li>
            </ul>
          </section>

          <section className="paper">
            <h2 className="cute" style={{ fontSize: '19px' }}>
              ✉ ช่องทางติดต่อ & เมคเฟรนกับจู
            </h2>
            <p className="muted small" style={{ margin: '4px 0 10px' }}>
              ถ้าก๊อปโค้ดไปใส่แล้วมีปัญหา งงตรงไหน หรืออยากมาเมคเฟรน คุยเรื่องทำบอทโรลเพลย์ ทักจูตามช่องทางด้านล่างได้เลยคับ 🫶🏻🧚🏻‍♀️
            </p>
            <div style={{ display: 'grid', gap: '10px', marginTop: '10px' }}>
              <a
                className="btn-glass"
                href={CONTACT_INFO.fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ justifyContent: 'space-between' }}
              >
                <span>📘 Facebook : {CONTACT_INFO.fbLabel}</span>
                <span>↗</span>
              </a>
              <button
                type="button"
                className="btn-glass"
                onClick={() =>
                  handleCopyText(
                    CONTACT_INFO.discordId,
                    `คัดลอกไอดี Discord "${CONTACT_INFO.discordId}" ของจูแล้ว ทักมาได้เลยคับ! 🫶🏻`
                  )
                }
                style={{ justifyContent: 'space-between' }}
              >
                <span>💬 Discord ID : {CONTACT_INFO.discordId} (กดก๊อป)</span>
                <span>⧉</span>
              </button>
              <a
                className="btn-glass"
                href={CONTACT_INFO.rubiiHome}
                target="_blank"
                rel="noopener noreferrer"
                style={{ justifyContent: 'space-between' }}
              >
                <span>♱ แท็กบ้าน Rubii : #immajuju (ฝากเด็กๆ บ้านจูด้วยคับ)</span>
                <span>↗</span>
              </a>
              <a
                className="btn-glass"
                href={CONTACT_INFO.discordServer}
                target="_blank"
                rel="noopener noreferrer"
                style={{ justifyContent: 'space-between' }}
              >
                <span>✦ เข้าร่วมเซิร์ฟเวอร์ Discord ของจู</span>
                <span>↗</span>
              </a>
            </div>
          </section>
        </div>
      </>
    );
  };

  // 6. Guide View (/guide) — The Little Book of Magic
  const renderGuideView = () => (
    <>
      <div style={{ marginTop: '20px' }}>
        <div className="ribbon">
          <span>The Little Book of Magic</span>
        </div>
      </div>
      <p className="lead" style={{ marginTop: '6px' }}>
        คู่มือสำหรับมือใหม่โดยจูเล · วิธีนำโค้ดที่จูเทสในรูบี้แล้วไปก๊อปวางใน Rubii AI ทีละขั้นแบบไม่งง
      </p>

      {/* Mascot Helper Banner with ASSET 02 */}
      <section
        className="welcome-letter lace"
        style={{ marginTop: '14px', gridTemplateColumns: 'auto 1fr' }}
      >
        <img
          src={ASSETS.goat}
          alt="น้องแพะผู้ช่วยสอนตั้งค่า"
          className="float"
          style={{ width: '96px', height: '96px', objectFit: 'contain' }}
        />
        <div>
          <span className="cinzel-kicker">LIBRARY ASSISTANT · JULE & LITTLE BLACK GOAT</span>
          <h2 className="cute" style={{ margin: '2px 0 6px', fontSize: '21px', color: '#40343F' }}>
            ไม่มีพื้นฐานก็ทำตามได้ใน 3 นาทีคับ! 🫶🏻🧚🏻‍♀️
          </h2>
          <p style={{ margin: 0, lineHeight: 1.75, color: '#594B5B', fontSize: '14.5px' }}>
            ไม่ต้องกลัวโค้ดพังเลยน้า! โค้ดทุกชิ้นในเว็บจูเทสในรูบี้มาให้แล้ว และแยกช่องโค้ดไว้ให้ตรงกับเมนูของ Rubii AI ทุกจุด แค่กดคัดลอกตามหมายเลขช่องแล้วนำไปวางตามตำแหน่งด้านล่างได้เลยคับ ถ้าติดขัดตรงไหนทักถามจูได้ตลอดเลยน้า
          </p>
        </div>
      </section>

      <div className="steps" style={{ marginTop: '16px' }}>
        <article className="step glass">
          <div className="step-n">1</div>
          <div>
            <h3 className="cute" style={{ margin: '2px 0 6px', fontSize: '18.5px' }}>
              การวางโค้ด “การ์ดแนะนำตัวละคร” (แยก 2 ช่องชัดเจน)
            </h3>
            <p style={{ margin: '0 0 8px', color: 'var(--ink2)', lineHeight: 1.75 }}>
              โค้ดการ์ดตัวละครทุกชิ้นในเว็บนี้ถูกแยกออกเป็น 2 ช่องเพื่อป้องกันบั๊กของ Rubii:
            </p>
            <ol style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.85 }}>
              <li>
                <b>ช่องที่ 1 · HTML + JS (สำหรับวางในช่องคำโปรย):</b> กดคัดลอกช่องที่ 1 แล้วนำไปวางใน{' '}
                <b>ช่องคำโปรย (Character Bio / Blurb)</b> ของตัวละคร
              </li>
              <li>
                <b>ช่องที่ 2 · CSS ส่วนกลาง (ไม่มี &lt;style&gt;):</b> กดคัดลอกช่องที่ 2 แล้วนำไปวางในเมนู{' '}
                <b>สไตล์และ Regex → CSS ส่วนกลาง</b>
              </li>
            </ol>
            <div className="caution-box">
              ⚠️ <b>ข้อควรระวังสำคัญ:</b> ในช่อง “CSS ส่วนกลาง” ของ Rubii ห้ามมีแท็ก{' '}
              <code><style>...</style></code> ครอบเด็ดขาด (ระบบของจูตัดออกให้อัตโนมัติแล้ว
              กดคัดลอกไปวางได้เลยคับ!)
            </div>
          </div>
        </article>

        <article className="step glass">
          <div className="step-n">2</div>
          <div>
            <h3 className="cute" style={{ margin: '2px 0 6px', fontSize: '18.5px' }}>
              การวาง “โค้ดสถานะก้อนเดียวสำหรับมือใหม่” (ไม่ต้องตั้ง Regex)
            </h3>
            <p style={{ margin: '0 0 8px', color: 'var(--ink2)', lineHeight: 1.75 }}>
              เหมาะสำหรับมือใหม่ที่ไม่อยากตั้งค่าหลายเมนู เพียงคัดลอก <b>คำสั่งหลังบ้าน (Prompt)</b>{' '}
              และ <b>โค้ด HTML สถานะก้อนเดียว</b> ไปวางต่อท้ายในช่องการตั้งค่าโมเมนต์ / Prompt
              ของบอท บอทจะแสดงกล่องสถานะท้ายข้อความให้อัตโนมัติทุกเทิร์นเลยคับ
            </p>
          </div>
        </article>

        <article className="step glass">
          <div className="step-n">3</div>
          <div>
            <h3 className="cute" style={{ margin: '2px 0 6px', fontSize: '18.5px' }}>
              การตั้งค่า “แท็กตกแต่ง & Regex” (ครบทั้ง 4 ส่วน)
            </h3>
            <ol style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.85 }}>
              <li>
                <b>ส่วนที่ 1 · แท็กตกแต่ง:</b> ตั้งชื่อแท็ก เลือกใช้กับ (ข้อความตัวละคร / ผู้ใช้ / ทั้งหมด)
                และวาง Template HTML ที่มี <code>$1</code> อยู่ในเนื้อหาปกติ
              </li>
              <li>
                <b>ส่วนที่ 2 · CSS ส่วนกลาง:</b> วางโค้ด CSS ที่แยกพาร์ทชัดเจนลงในเมนู CSS ส่วนกลาง
              </li>
              <li>
                <b>ส่วนที่ 3 · Regex:</b> ตั้งชื่อ เลือกใช้กับ เลือกค้นหาใน (เนื้อหาต้นฉบับรวมแท็ก HTML /
                ข้อความที่แสดงไม่แตะแท็ก HTML) วางนิพจน์ <code>/pattern/flags</code> ช่องเดียว และข้อความแทนที่
              </li>
              <li>
                <b>ส่วนที่ 4 · คำสั่งหลังบ้าน:</b> วาง Prompt เพื่อให้ AI เรียกใช้แท็กตกแต่งและรูปแบบข้อความอย่างสม่ำเสมอ
              </li>
            </ol>
          </div>
        </article>
      </div>
    </>
  );

  // 7. Contact & Terms View (/contact) — Meet the Dollmaker
  const renderContactView = () => (
    <>
      <div style={{ marginTop: '20px' }}>
        <div className="ribbon">
          <span>Meet the Dollmaker</span>
        </div>
      </div>
      <p className="lead" style={{ marginTop: '6px' }}>
        ช่องทางติดต่อจูเล (จู · immajuju) · แท็กบ้าน #immajuju · และกติกาการใช้งานโค้ดทั้งหมด 5 หมวด
      </p>

      {/* Dollmaker Hero Card with Full-Body ASSET 03 */}
      <section className="welcome-letter lace" style={{ marginTop: '14px' }}>
        <div>
          <span className="cinzel-kicker">{CONTACT_INFO.termsEyebrow}</span>
          <h1 className="cute" style={{ margin: '4px 0 8px', fontSize: 'clamp(24px, 4vw, 32px)', color: '#40343F' }}>
            หวัดดีคับ จูเลเองน้า (immajuju) · มาเมคเฟรนกันได้คับ! 🫶🏻🧚🏻‍♀️
          </h1>
          <p style={{ margin: '0 0 10px', color: '#594B5B', lineHeight: 1.75, fontSize: '15px' }}>
            จูเป็นครีเอเตอร์แชทบอทโรลเพลย์อายุ 16 ปีคับ ตั้งใจทำเว็บนี้มาแจกโค้ดที่จูเทสในรูบี้มาให้แล้ว และเป็นตัวช่วยในการออกแบบและศึกษาระบบ Tag & Regex ใครไม่มีพื้นฐานหรืองง ติดขัดตรงไหนทักถามจูได้ตามช่องทางด้านล่างเลยคับ มาเมคเฟรนกับจูได้น้า ฝากเด็กๆ บ้านจู (<code>#immajuju</code>) ด้วยคับ 🫶🏻🧚🏻‍♀️
          </p>
          <p
            style={{
              fontFamily: 'var(--serif)',
              fontStyle: 'italic',
              fontSize: '16.5px',
              lineHeight: 1.6,
              whiteSpace: 'pre-line',
              margin: '0 0 14px',
              color: '#594B5B',
            }}
          >
            {CONTACT_INFO.homeLines.join('\n')}
          </p>

          {/* 4 Contact Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              gap: '10px',
            }}
          >
            <a
              className="btn-glass"
              href={CONTACT_INFO.fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ justifyContent: 'space-between', color: '#40343F', background: 'rgba(255,255,255,0.75)' }}
            >
              <span>📘 Facebook · {CONTACT_INFO.fbLabel}</span>
              <span>↗</span>
            </a>

            <button
              type="button"
              className="btn-glass"
              onClick={() =>
                handleCopyText(
                  CONTACT_INFO.discordId,
                  `คัดลอก Discord "${CONTACT_INFO.discordId}" ของจูแล้ว ทักมาได้เลยคับ! 🫶🏻`
                )
              }
              style={{ justifyContent: 'space-between', color: '#40343F', background: 'rgba(255,255,255,0.75)' }}
            >
              <span>💬 Discord · {CONTACT_INFO.discordId}</span>
              <span>⧉</span>
            </button>

            <a
              className="btn-glass"
              href={CONTACT_INFO.discordServer}
              target="_blank"
              rel="noopener noreferrer"
              style={{ justifyContent: 'space-between', color: '#40343F', background: 'rgba(255,255,255,0.75)' }}
            >
              <span>🏰 Discord Server ของจู</span>
              <span>↗</span>
            </a>

            <a
              className="btn-glass"
              href={CONTACT_INFO.rubiiHome}
              target="_blank"
              rel="noopener noreferrer"
              style={{ justifyContent: 'space-between', color: '#40343F', background: 'rgba(255,255,255,0.75)' }}
            >
              <span>♱ แท็กบ้าน Rubii · #immajuju</span>
              <span>↗</span>
            </a>
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <img
            src={ASSETS.juBook}
            alt="จิบิจูเต็มตัวกอดหนังสือ"
            className="welcome-ju-img float"
            loading="eager"
          />
        </div>
      </section>

      {/* Characters Showcase / Empty State with ASSET 02 */}
      <section className="paper" style={{ marginTop: '16px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '10px',
          }}
        >
          <div>
            <span className="cinzel-kicker">DOLL ARCHIVE · #IMMAJUJU</span>
            <h2 className="cute" style={{ margin: '2px 0 0', fontSize: '20px' }}>
              ทำเนียบตัวละครบ้าน #immajuju
            </h2>
          </div>
          <a
            className="jelly sm"
            href={CONTACT_INFO.rubiiHome}
            target="_blank"
            rel="noopener noreferrer"
          >
            ไปส่องแท็กบ้าน #immajuju บน Rubii ↗
          </a>
        </div>

        {CONTACT_INFO.characters && CONTACT_INFO.characters.length > 0 ? (
          <div className="grid-cards">
            {CONTACT_INFO.characters.map((ch, idx) => (
              <div key={idx} className="paper">
                <b>{ch.name}</b>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: '20px 16px',
              borderRadius: '18px',
              border: '1px dashed var(--paper-line)',
              background: 'rgba(255, 255, 255, 0.55)',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              flexWrap: 'wrap',
            }}
          >
            <img
              src={ASSETS.goat}
              alt="น้องแพะเฝ้าชั้นหนังสือตัวละคร"
              className="float"
              style={{ width: '84px', height: '84px', objectFit: 'contain' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <b className="cute" style={{ fontSize: '17px', color: '#40343F', display: 'block' }}>
                น้องแพะกำลังจัดชั้นวางตุ๊กตาตัวละครเซ็ตใหม่อยู่น้า ♡
              </b>
              <p className="muted small" style={{ margin: '4px 0 0', lineHeight: 1.65 }}>
                ระหว่างนี้สามารถกดเข้าไปส่องบอททั้งหมดของจูผ่านแท็กบ้าน <b>#immajuju</b> บน Rubii
                หรือลองใช้เทมเพลตการ์ดแนะนำตัวละครในคลังโค้ดได้เลย!
              </p>
            </div>
          </div>
        )}
      </section>

      {/* TERMS OF USE — Complete 5 Sections */}
      <section className="paper lace" style={{ marginTop: '16px' }}>
        <span className="cinzel-kicker">{CONTACT_INFO.termsEyebrow}</span>
        <h2 className="cute" style={{ fontSize: '22px', margin: '2px 0 6px' }}>
          {CONTACT_INFO.termsTitle}
        </h2>
        <p style={{ margin: '0 0 14px', color: '#594B5B', lineHeight: 1.75 }}>
          {CONTACT_INFO.termsIntro}
        </p>

        <div className="split">
          <div
            style={{
              padding: '14px 16px',
              borderRadius: '18px',
              background: 'rgba(220, 245, 232, 0.45)',
              border: '1px solid rgba(53, 122, 90, 0.25)',
            }}
          >
            <h3 style={{ color: '#276749', fontSize: '17px', margin: '0 0 8px' }}>
              1. ✓ สิ่งที่อนุญาต (Allowed)
            </h3>
            <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.8 }}>
              {CONTACT_INFO.rulesOk.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: '18px',
              background: 'rgba(255, 228, 235, 0.5)',
              border: '1px solid rgba(176, 48, 79, 0.25)',
            }}
          >
            <h3 style={{ color: '#9B2C47', fontSize: '17px', margin: '0 0 8px' }}>
              2. ✕ สิ่งที่ไม่อนุญาต (Forbidden)
            </h3>
            <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.8 }}>
              {CONTACT_INFO.rulesNo.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 3. Credits */}
        <div
          style={{
            marginTop: '16px',
            paddingTop: '14px',
            borderTop: '1px dashed var(--paper-line)',
          }}
        >
          <h3 className="cute" style={{ fontSize: '18px', margin: '0 0 4px' }}>
            3. ♱ การให้เครดิต (Credits · กดคัดลอกได้เลย)
          </h3>
          <p className="muted small" style={{ margin: '0 0 10px' }}>
            {CONTACT_INFO.creditIntro}
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {CONTACT_INFO.credits.map((cr, idx) => {
              const key = `credit-${idx}`;
              const isCopied = copiedBoxKey === key;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`jelly sm ${isCopied ? 'lav' : ''}`}
                  onClick={() =>
                    handleCopyText(cr, `เย้! คัดลอกเครดิต "${cr}" เรียบร้อยแล้ว ♡`, key)
                  }
                >
                  <code>{cr}</code> · {isCopied ? '✦ คัดลอกแล้ว ♡' : '⧉ คัดลอก'}
                </button>
              );
            })}
          </div>
          <p className="muted small" style={{ margin: '8px 0 0' }}>
            {CONTACT_INFO.creditOutro}
          </p>
        </div>

        {/* 4. Notes & 5. Rights */}
        <div className="split" style={{ marginTop: '16px' }}>
          <div
            style={{
              padding: '14px 16px',
              borderRadius: '18px',
              background: 'rgba(255, 255, 255, 0.55)',
              border: '1px solid var(--paper-line)',
            }}
          >
            <h3 className="cute" style={{ fontSize: '17.5px', margin: '0 0 6px' }}>
              4. 📌 หมายเหตุเพิ่มเติม (Notes)
            </h3>
            <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.75, fontSize: '14px' }}>
              {CONTACT_INFO.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: '18px',
              background: 'rgba(255, 255, 255, 0.55)',
              border: '1px solid var(--paper-line)',
            }}
          >
            <h3 className="cute" style={{ fontSize: '17.5px', margin: '0 0 6px' }}>
              5. ⚖️ สิทธิ์ของเจ้าของผลงาน (Rights)
            </h3>
            <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.75, fontSize: '14px' }}>
              {CONTACT_INFO.rights.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* A LITTLE NOTE FROM JU */}
      <section className="welcome-letter lace" style={{ marginTop: '16px' }}>
        <div>
          <span className="cinzel-kicker">HEARTFELT MESSAGE</span>
          <h2 className="cute" style={{ fontSize: '21px', margin: '4px 0 10px' }}>
            💌 {CONTACT_INFO.noteTitle}
          </h2>
          {CONTACT_INFO.noteFromJu.map((p, i) => (
            <p key={i} style={{ margin: '0 0 8px', lineHeight: 1.8 }}>
              {p}
            </p>
          ))}
          <div style={{ marginTop: '12px' }}>
            <span className="signature-script">{CONTACT_INFO.signOff}</span>
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <img
            src={ASSETS.juBook}
            alt="จิบิจูกอดหนังสือ"
            className="welcome-ju-img float"
            style={{ width: '165px' }}
          />
        </div>
      </section>
    </>
  );

  // 8A. Login View (/login) — The Library Entrance (Arched Vintage Window)
  const renderLoginView = () => (
    <>
      <div style={{ marginTop: '20px' }}>
        <div className="ribbon">
          <span>The Library Entrance</span>
        </div>
      </div>
      <p className="lead" style={{ marginTop: '6px' }}>
        ประตูทางเข้าห้องสมุดตุ๊กตาใต้แสงจันทร์ · เลือกเข้าสู่ระบบเพื่อลงโค้ด กดถูกใจ และเก็บโค้ดเข้าชั้นหนังสือ
      </p>

      <section className="arch-window glass pearl" aria-label="หน้าต่างโค้งทางเข้าห้องสมุด">
        {/* Hanging Moon, Lantern, Bow & Vine Ornaments (Instant WebP Stickers) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '18px',
            marginBottom: '12px',
          }}
          aria-hidden="true"
        >
          <img
            src={ASSETS.crescentMoon}
            alt=""
            loading="eager"
            decoding="sync"
            className="float"
            style={{ width: '48px', height: '48px', objectFit: 'contain' }}
          />
          <img
            src={ASSETS.satinBow}
            alt=""
            loading="eager"
            decoding="sync"
            style={{ width: '54px', height: '54px', objectFit: 'contain' }}
          />
          <img
            src={ASSETS.lantern}
            alt=""
            loading="eager"
            decoding="sync"
            className="floatB"
            style={{ width: '48px', height: '48px', objectFit: 'contain' }}
          />
        </div>

        <div className="heart-frame-wrap" style={{ width: '172px', marginBottom: '8px' }}>
          <img
            className="heart-frame-bg"
            src={ASSETS.heartFrame}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="sync"
          />
          <img
            src={ASSETS.juBook}
            alt="จิบิจูต้อนรับหน้าประตูห้องสมุด"
            className="welcome-ju-img float"
            loading="eager"
            decoding="sync"
          />
        </div>

        <span className="cinzel-kicker">MOONLIT DOLL ATELIER · GOOGLE AUTH</span>
        <h1 className="cute" style={{ fontSize: '26px', margin: '4px 0 8px' }}>
          เข้าสู่ระบบครีเอเตอร์ ♡
        </h1>
        <p className="muted small" style={{ margin: '0 0 18px', lineHeight: 1.7 }}>
          ล็อกอินด้วย Google เพื่อลงโค้ด กดถูกใจ เซฟเก็บเข้าชั้นหนังสือ และคอมเมนต์พูดคุยในห้องสมุด
        </p>

        <div style={{ display: 'grid', gap: '12px', textAlign: 'left' }}>
          <button
            id="google"
            type="button"
            className="btn-google tap"
            onClick={() => {
              void signInWithGoogle('/me');
            }}
          >
            <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true" style={{ flexShrink: 0 }}>
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            <span>เข้าสู่ระบบด้วย Google</span>
          </button>



          <a
            className="btn-glass"
            href="#/"
            style={{ width: '100%', justifyContent: 'center', textAlign: 'center' }}
          >
            📚 เดินชมห้องสมุดต่อในฐานะผู้เยี่ยมชม
          </a>
        </div>

        <div style={{ marginTop: '18px' }}>
          <span className="signature-script">immajuju</span>
        </div>
      </section>
    </>
  );

  // 8B. My Collection View (/me) — My Little Collection
  const renderAccountView = () => {
    const createdList = codes.filter((c) => c.author === (currentUser?.id || 'ju'));
    const savedList = codes.filter((c) => savedSlugs.has(c.slug));
    const likedList = codes.filter((c) => likedSlugs.has(c.slug));
    const activeList =
      meTab === 'created' ? createdList : meTab === 'saved' ? savedList : likedList;

    return (
      <>
        <div style={{ marginTop: '20px' }}>
          <div className="ribbon">
            <span>My Little Collection</span>
          </div>
        </div>
        <p className="lead" style={{ marginTop: '6px' }}>
          ชั้นหนังสือส่วนตัวของคุณ · จัดการโค้ดที่สร้างไว้ โค้ดที่น้องแพะเก็บเข้าชั้น และโค้ดที่กดหัวใจ
        </p>

        <section
          className="glass pearl"
          style={{
            marginTop: '16px',
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {currentUser ? renderAvatar(currentUser, 68) : <span style={{ fontSize: '40px' }}>🔑</span>}
            <div>
              <span className="cinzel-kicker">PERSONAL ATELIER SHELF</span>
              <h1 className="cute" style={{ margin: '2px 0', fontSize: '23px' }}>
                {currentUser ? currentUser.name : 'ผู้เยี่ยมชม (ยังไม่ได้ล็อกอิน)'}
              </h1>
              <p className="muted small" style={{ margin: 0 }}>
                {currentUser
                  ? `${currentUser.handle} · ${currentUser.badge}`
                  : 'เข้าสู่ระบบเพื่อบันทึกโค้ดลงชั้นหนังสือส่วนตัว'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <a className="jelly sm" href={`#/u/${currentUser?.id || 'mochi'}`}>
              🧚 โปรไฟล์ครีเอเตอร์ & แก้ไขกติกา
            </a>
            <a className="btn-glass sm" href="#/ju">
              🏰 หน้าหลักผู้พัฒนา (จู)
            </a>
            {currentUser ? (
              <form
                method="POST"
                action="/auth/logout"
                style={{ margin: 0 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  void signOutAccount();
                }}
              >
                <button type="submit" className="btn-glass sm">
                  🚪 ออกจากระบบ
                </button>
              </form>
            ) : (
              <a className="jelly lav sm" href="#/login">
                🔑 เข้าสู่ระบบ
              </a>
            )}
          </div>
        </section>

        {/* Bookmark Tabs for Created / Saved / Liked */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            marginTop: '18px',
          }}
        >
          <div className="chips" role="tablist" aria-label="หมวดชั้นหนังสือของฉัน">
            <button
              type="button"
              className="chip"
              aria-pressed={meTab === 'saved'}
              onClick={() => setMeTab('saved')}
            >
              🔖 โค้ดที่เซฟเก็บไว้ ({savedList.length})
            </button>
            <button
              type="button"
              className="chip"
              aria-pressed={meTab === 'liked'}
              onClick={() => setMeTab('liked')}
            >
              ♡ โค้ดที่กดถูกใจ ({likedList.length})
            </button>
            <button
              type="button"
              className="chip"
              aria-pressed={meTab === 'created'}
              onClick={() => setMeTab('created')}
            >
              🪄 โค้ดที่สร้างโดยฉัน ({createdList.length})
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <a className="jelly sm" href="#/submit" onClick={(e) => navigateTo('#/submit', e)}>
              ＋ ลงโค้ดใหม่
            </a>
            {createdList.length > 0 && (
              <button
                type="button"
                className={`btn-glass sm ${bulkManageOpen ? 'active' : ''}`}
                onClick={() => {
                  setMeTab('created');
                  setBulkManageOpen((v) => !v);
                  setBulkConfirming(false);
                }}
              >
                {bulkManageOpen ? '✕ ปิดโหมดลบหลายชิ้น' : '🧹 ลบโค้ดหลายชิ้น'}
              </button>
            )}
          </div>
        </div>

        {meTab === 'created' && renderBulkCleanerPanel(createdList)}

        <div style={{ marginTop: '14px' }}>
          {activeList.length > 0 ? (
            <div className="grid-cards">{activeList.map((c) => renderCodeCard(c, false))}</div>
          ) : (
            <div className="glass pearl" style={{ padding: '28px 18px', textAlign: 'center' }}>
              <img
                src={ASSETS.goat}
                alt="น้องแพะเฝ้าชั้นหนังสือ"
                className="float"
                style={{ width: '100px', margin: '0 auto 10px', objectFit: 'contain' }}
              />
              <p className="cute" style={{ fontSize: '18px', margin: '0 0 6px' }}>
                ยังไม่มีโค้ดในชั้นหนังสือหมวดนี้เลยน้า
              </p>
              <a className="jelly sm" href="#/">
                📚 ไปเลือกโค้ดจากห้องสมุด
              </a>
            </div>
          )}
        </div>

        <section className="paper" style={{ marginTop: '20px' }}>
          <h2 className="cute" style={{ fontSize: '18px' }}>
            ⚙ ตั้งค่าโหมดห้องสมุด & สลับบัญชีทดสอบ
          </h2>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
              padding: '10px 0',
              borderBottom: '1px dashed var(--paper-line)',
            }}
          >
            <div>
              <b>บัญชี Google & สถานะการเข้าสู่ระบบ</b>
              <div className="muted small">
                {authUserId && currentUser
                  ? `เข้าสู่ระบบแล้วในชื่อ ${currentUser.name} (${isAdmin ? 'ผู้พัฒนา/แอดมิน' : 'ครีเอเตอร์'})`
                  : 'เข้าสู่ระบบด้วย Google เพื่อโพสต์โค้ด กดถูกใจ เซฟโค้ด และรับแจ้งเตือนจริง'}
              </div>
            </div>
            <div className="row" style={{ gap: '8px' }}>
              {authUserId ? (
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => {
                    void signOutAccount();
                  }}
                >
                  ออกจากระบบ
                </button>
              ) : (
                <button
                  type="button"
                  className="jelly sm"
                  onClick={() => {
                    void signInWithGoogle('/me');
                  }}
                >
                  ✦ เข้าสู่ระบบด้วย Google
                </button>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
              padding: '10px 0',
              borderBottom: '1px dashed var(--paper-line)',
            }}
          >
            <div>
              <b>โหมดสีห้องสมุด (Pearly White / Opal Fairy)</b>
              <div className="muted small">Pearly Cottagecore Coquette · White Pearl / Opaline Fairy Glass</div>
            </div>
            <div className="seg">
              <button
                type="button"
                aria-pressed={theme === 'day'}
                onClick={() => setTheme('day')}
              >
                ☀ เพิร์ลไวท์ (White)
              </button>
              <button
                type="button"
                aria-pressed={theme === 'night'}
                onClick={() => setTheme('night')}
              >
                ✧ โอปอลแฟรี่ (Opal)
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
              paddingTop: '10px',
            }}
          >
            <div>
              <b>โหมดลดการเคลื่อนไหว (prefers-reduced-motion)</b>
              <div className="muted small">พักแอนิเมชันลอยตัวสำหรับเวลาอ่านโค้ดยาว ๆ</div>
            </div>
            <button
              type="button"
              className="chip"
              aria-pressed={calm}
              onClick={() => {
                setCalm(!calm);
                addToast(!calm ? 'เปิดโหมดสงบ (พักแอนิเมชัน)' : 'เปิดแอนิเมชันปกติ', 'info');
              }}
            >
              {calm ? 'เปิดโหมดสงบอยู่' : 'แอนิเมชันปกติ'}
            </button>
          </div>
        </section>
      </>
    );
  };

  // 9. Rubii Code Doctor & Auto-Fixer View (#/doctor)
  const renderCodeDoctorView = () => {
    const diag = diagnoseAndFixRubiiCode(docHtmlInput, docCssInput);
    return (
      <>
        <div style={{ marginTop: '20px' }}>
          <div className="ribbon">
            <span>หมอตรวจ & ซ่อมโค้ด Rubii</span>
          </div>
        </div>
        <p className="lead" style={{ marginTop: '6px' }}>
          วางโค้ดที่เพี้ยนหรือได้มาจาก AI เพื่อตรวจหาแท็ก <code>&lt;style&gt;</code> เกิน, ลบ{' '}
          <code>```</code>, เช็กลิงก์รูป Pinterest/Tenor และอัปเกรดลิงก์ ImageKit เป็น WebP โหลดไวในคลิกเดียว
        </p>

        <section className={`doc-box ${diag.isHealthy ? '' : 'warn'}`} style={{ marginTop: '14px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '26px' }}>{diag.isHealthy ? '🩺✨' : '🩺⚠️'}</span>
              <div>
                <b className="cute" style={{ fontSize: '17.5px', display: 'block' }}>
                  {diag.isHealthy
                    ? 'ผลตรวจสุขภาพโค้ด: สะอาด 100% พร้อมวางใน Rubii AI ได้เลย!'
                    : `ผลตรวจสุขภาพโค้ด: พบจุดที่ควรซ่อม ${diag.issues.length} รายการ`}
                </b>
                <span className="small muted">
                  กดปุ่มซ่อมอัตโนมัติเพื่อให้ระบบแยกช่องคำโปรย (HTML+JS) และ CSS ส่วนกลาง (ไม่มี &lt;style&gt;) ให้ทันที
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-glass sm"
                onClick={() => {
                  setDocHtmlInput(
                    '```html\n<style>\n.fairy-box { color: #f4b8d4; border: 1px solid #fff; }\n</style>\n<div class="fairy-box">ทดสอบการ์ด <img src="https://ik.imagekit.io/q3xhbnnn4/2AF7979E-8843-41F1-B088-F47CE7ECA323.png" /></div>\n```'
                  );
                  setDocCssInput('<style>\n.global-bub { background: #261235; padding: 12px; }\n</style>');
                  addToast('โหลดตัวอย่างโค้ดที่มีปัญหาเพื่อทดสอบซ่อมแล้ว', 'info');
                }}
              >
                🧪 โหลดตัวอย่างโค้ดที่มีปัญหา
              </button>
              <button
                type="button"
                className="jelly sm"
                onClick={() => {
                  setDocHtmlInput(diag.fixedHtml);
                  setDocCssInput(diag.fixedCss);
                  addToast(
                    '✨ ซ่อมโค้ด แยก <style> ไปไว้ใน CSS ส่วนกลาง และแปลงลิงก์ WebP ให้เรียบร้อยแล้ว!',
                    'ok'
                  );
                }}
              >
                🪄 ซ่อมโค้ดทั้งหมดอัตโนมัติใน 1 คลิก
              </button>
            </div>
          </div>

          {diag.issues.length > 0 && (
            <div style={{ display: 'grid', gap: '8px', marginTop: '8px' }}>
              {diag.issues.map((iss) => (
                <div
                  key={iss.id}
                  className="paper"
                  style={{
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <b style={{ color: iss.severity === 'warn' ? '#9e3b18' : '#4a2160' }}>
                      {iss.severity === 'warn' ? '⚠️ ' : '💡 '}
                      {iss.title}
                    </b>
                    <div className="muted small">{iss.detail}</div>
                  </div>
                  {iss.autoFixable && (
                    <span className="badge" style={{ color: '#215c42', background: '#dcf7ea' }}>
                      ✓ ซ่อมอัตโนมัติได้
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="split" style={{ marginTop: '16px' }}>
          <section className="paper lace">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '6px',
              }}
            >
              <label className="lbl" htmlFor="docHtmlTextarea" style={{ margin: 0 }}>
                ช่องที่ 1: HTML + JS (สำหรับวางในช่องคำโปรย / แท็ก)
              </label>
              <button
                type="button"
                className="jelly sm"
                onClick={() => handleCopyText(docHtmlInput, '✓ คัดลอก HTML+JS ที่ซ่อมแล้ว!')}
              >
                ⧉ คัดลอกช่อง 1
              </button>
            </div>
            <textarea
              id="docHtmlTextarea"
              className="field mono"
              rows={11}
              spellCheck={false}
              value={docHtmlInput}
              onChange={(e) => setDocHtmlInput(e.target.value)}
            />
          </section>

          <section className="paper">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '6px',
              }}
            >
              <label className="lbl" htmlFor="docCssTextarea" style={{ margin: 0 }}>
                ช่องที่ 2: CSS ส่วนกลาง (ไม่มี &lt;style&gt;&lt;/style&gt;)
              </label>
              <button
                type="button"
                className="jelly sm"
                onClick={() => handleCopyText(docCssInput, '✓ คัดลอก CSS ส่วนกลางที่ซ่อมแล้ว!')}
              >
                ⧉ คัดลอกช่อง 2
              </button>
            </div>
            <textarea
              id="docCssTextarea"
              className="field mono"
              rows={11}
              spellCheck={false}
              value={docCssInput}
              onChange={(e) => setDocCssInput(e.target.value)}
            />
          </section>
        </div>
      </>
    );
  };

  // Main router switch
  const renderMainRoute = () => {
    const p0 = routeParts[0];
    const p1 = routeParts[1];
    if (!p0) return renderCatalogView();
    if (p0 === 'code' && p1) return renderCodeDetailView(p1);
    if (p0 === 'submit') return renderSubmitView();
    if (p0 === 'doctor') return renderCodeDoctorView();
    if (p0 === 'sticker-box') return <StickerBoxBuilder onBackHome={() => navigateTo('#/')} onNotify={addToast} />;
    if (p0 === 'requests') return renderRequestsView();
    if (p0 === 'u') return renderCreatorProfileView(p1 || currentUser?.id || 'mochi');
    if (p0 === 'ju') return renderDeveloperJuHubView();
    if (p0 === 'guide') return renderGuideView();
    if (p0 === 'contact') return renderContactView();
    if (p0 === 'login') return renderLoginView();
    if (p0 === 'me') return renderAccountView();
    return renderCatalogView();
  };

  const quickPreviewCode = useMemo(
    () => (quickPreviewSlug ? codes.find((c) => c.slug === quickPreviewSlug) || null : null),
    [quickPreviewSlug, codes]
  );

  const shareModalCode = useMemo(
    () => (shareModalSlug ? codes.find((c) => c.slug === shareModalSlug) || null : null),
    [shareModalSlug, codes]
  );

  // Build combined bundle for all codes currently in the Magic Basket
  const basketCodesList = useMemo(
    () => codes.filter((c) => basketSlugs.has(c.slug)),
    [codes, basketSlugs]
  );

  const combinedBasketBundle = useMemo(() => {
    return buildCombinedCodeBundle(
      basketCodesList.map((c) => {
        const vals = getCodeVars(c);
        return {
          slug: c.slug,
          title: c.title,
          typeLabel: CODE_TYPES[c.type].label,
          html: fillVars(c.html || '', vals),
          css: fillVars(c.css || '', vals),
          prompt: fillVars(c.prompt || '', vals),
        };
      })
    );
  }, [basketCodesList, customVars]);

  return (
    <>
      {/* Twinkling Starfield Background */}
      <div className="sky" aria-hidden="true">
        {stars.map((s) => (
          <i
            key={s.id}
            style={
              {
                left: s.left,
                top: s.top,
                fontSize: s.size,
                '--d': s.d,
                '--dl': s.dl,
              } as React.CSSProperties
            }
          >
            {s.char}
          </i>
        ))}
      </div>

      {/* Sticky Top Header */}
      <div className="wrap">
        <header className="topbar">
          <a
            className="brand tap"
            href="#/"
            onClick={(e) => navigateTo('#/', e)}
            aria-label="immajuju หน้าแรก"
          >
            <img src={ASSETS.goat} alt="" loading="eager" />
            <span>
              <b>immajuju</b>
              <small>Rubii Code Hub</small>
            </span>
          </a>

          <nav className="topnav" aria-label="เมนูหลัก">
            <a
              href="#/"
              onClick={(e) => navigateTo('#/', e)}
              aria-current={activeNavKey === 'lib' ? 'page' : undefined}
            >
              คลังโค้ด
            </a>
            <a
              href="#/submit"
              onClick={(e) => navigateTo('#/submit', e)}
              aria-current={routeParts[0] === 'submit' ? 'page' : undefined}
            >
              สร้างโค้ด
            </a>
            <a
              href="#/sticker-box"
              className="nav-sticker-featured"
              onClick={(e) => navigateTo('#/sticker-box', e)}
              aria-current={routeParts[0] === 'sticker-box' ? 'page' : undefined}
              title="ตู้สติ๊กเกอร์ DIY โค้ดสถานะสายแท็ก (จุดขายของจู)"
            >
              🎀 ตู้สติ๊กเกอร์
            </a>
            <a
              href="#/requests"
              onClick={(e) => navigateTo('#/requests', e)}
              aria-current={activeNavKey === 'req' ? 'page' : undefined}
            >
              รีเควส
            </a>
            <a
              href={`#/u/${currentUser?.id || 'mochi'}`}
              onClick={(e) => navigateTo(`#/u/${currentUser?.id || 'mochi'}`, e)}
              aria-current={routeParts[0] === 'u' ? 'page' : undefined}
              title="โปรไฟล์ครีเอเตอร์"
            >
              โปรไฟล์
            </a>
            <a
              href="#/ju"
              onClick={(e) => navigateTo('#/ju', e)}
              aria-current={activeNavKey === 'ju' ? 'page' : undefined}
              title="หน้าหลักจู (ผู้พัฒนา)"
            >
              หน้าหลักจู
            </a>
          </nav>

          <div className="top-actions">
            <button
              type="button"
              className="btn-glass sm top-cta"
              onClick={() => setBasketOpen(true)}
              aria-label="เปิดตะกร้าเวทมนตร์รวมโค้ด"
            >
              🧺 ตะกร้า ({basketSlugs.size})
            </button>
            <a
              className="jelly sm top-cta"
              href="#/submit"
              onClick={(e) => navigateTo('#/submit', e)}
            >
              ✦ ลงโค้ด
            </a>
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                const next = theme === 'night' ? 'day' : 'night';
                setTheme(next);
                addToast(next === 'day' ? '☀ โหมดเพิร์ลไวท์ (Pearly White Glass)' : '✧ โหมดโอปอลแฟรี่ (Opaline Fairy Glass)', 'info');
              }}
              aria-label="สลับโหมดสีเพิร์ลไวท์/โอปอลแฟรี่"
              title="สลับโหมดสีเพิร์ลไวท์/โอปอลแฟรี่"
            >
              {theme === 'night' ? '✧' : '☀'}
            </button>
            <button
              type="button"
              className={`icon-btn bell ${unreadNotifCount > 0 ? 'ring' : ''}`}
              onClick={() => {
                setNotifOpen(!notifOpen);
                setAcctOpen(false);
              }}
              aria-label="กระดิ่งแจ้งเตือน"
              aria-expanded={notifOpen}
            >
              <span className="ic">🔔</span>
              {unreadNotifCount > 0 && <span className="dot">{unreadNotifCount}</span>}
            </button>

            {currentUser ? (
              <button
                type="button"
                className="acct tap"
                onClick={() => {
                  setAcctOpen(!acctOpen);
                  setNotifOpen(false);
                }}
                aria-label="เมนูบัญชีผู้ใช้"
                aria-expanded={acctOpen}
              >
                {renderAvatar(currentUser, 32)}
                <span className="acct-name">{currentUser.name.split(' ')[0]}</span>
              </button>
            ) : (
              <a
                className="top-login-btn tap"
                href="#/login"
                onClick={(e) => navigateTo('#/login', e)}
              >
                <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>เข้าสู่ระบบ</span>
              </a>
            )}
          </div>
        </header>
      </div>

      {/* Account Dropdown Popover (when logged in) */}
      {acctOpen && currentUser && (
        <div className="notif" role="dialog" aria-label="เมนูบัญชีครีเอเตอร์" style={{ width: 'min(320px, calc(100vw - 24px))' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 10px 12px',
              borderBottom: '1px solid var(--edge)',
              marginBottom: '6px',
            }}
          >
            {renderAvatar(currentUser, 42)}
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <b className="cute" style={{ fontSize: '16px' }}>
                  {currentUser.name}
                </b>
                {currentUser.role === 'admin' && <span className="badge admin">แอดมิน</span>}
              </div>
              <span className="muted small">เข้าสู่ระบบผ่าน Google แล้ว</span>
            </div>
          </div>

          <a
            className="n-item"
            href="#/submit"
            onClick={(e) => navigateTo('#/submit', e)}
          >
            <span>➕</span>
            <b>ลงโค้ดใหม่</b>
          </a>
          <a
            className="n-item"
            href="#/me"
            onClick={(e) => navigateTo('#/me', e)}
          >
            <span>📚</span>
            <b>โค้ดของฉัน / ที่เซฟไว้</b>
          </a>
          <a
            className="n-item"
            href={`#/u/${currentUser.id}`}
            onClick={(e) => navigateTo(`#/u/${currentUser.id}`, e)}
          >
            <span>🧚</span>
            <b>หน้าโปรไฟล์ครีเอเตอร์</b>
          </a>
          <a
            className="n-item"
            href="#/login"
            onClick={(e) => navigateTo('#/login', e)}
          >
            <span>🔑</span>
            <span>สลับบัญชี Google</span>
          </a>
          <button
            type="button"
            className="n-item"
            style={{ color: '#b83256', borderTop: '1px solid var(--edge)', marginTop: '4px', paddingTop: '10px' }}
            onClick={() => {
              setAcctOpen(false);
              void signOutAccount();
            }}
          >
            <span>🚪</span>
            <b>ออกจากระบบ</b>
          </button>
        </div>
      )}

      {/* Notification Bell Popover */}
      {notifOpen && (
        <div className="notif" role="dialog" aria-label="การแจ้งเตือนล่าสุด">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '4px 6px 10px',
            }}
          >
            <b className="cute" style={{ fontSize: '17px' }}>
              🔔 แจ้งเตือนล่าสุด
            </b>
            <button
              type="button"
              className="btn-glass sm"
              onClick={() => {
                if (authUserId) void markAllNotifsReadDb(authUserId);
                setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
                addToast('อ่านแจ้งเตือนทั้งหมดแล้ว', 'ok');
              }}
            >
              อ่านทั้งหมดแล้ว
            </button>
          </div>
          {notifs.map((n) => {
            const fromU = users[n.from] || users.mochi;
            const targetCode = codes.find((c) => c.slug === n.code);
            return (
              <button
                key={n.id}
                type="button"
                className={`n-item ${n.read ? '' : 'unread'}`}
                onClick={() => {
                  void markNotifReadDb(n.id);
                  setNotifs((prev) =>
                    prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
                  );
                  setNotifOpen(false);
                  navigateTo(`#/code/${n.code}`);
                }}
              >
                {renderAvatar(fromU, 36)}
                <span>
                  <b>{fromU.name}</b>{' '}
                  {n.kind === 'like' ? 'กดถูกใจ ♡' : 'แสดงความคิดเห็นใน'}{' '}
                  <b>{targetCode?.title || 'โค้ดของคุณ'}</b>
                  {n.text ? <div className="muted small">“{n.text}”</div> : null}
                  <small className="muted">{timeAgo(n.t)}</small>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content Container */}
      <main className="wrap enter" tabIndex={-1}>
        {renderMainRoute()}
      </main>

      {/* SECTION E — FOOTER (with ASSET 02 Little Black Goat, lace divider, Pinyon Script signature) */}
      <footer
        className="wrap"
        style={{
          padding: '28px 16px 44px',
          textAlign: 'center',
          color: 'var(--ink3)',
          fontSize: '13.5px',
        }}
      >
        <div
          className="glass pearl lace"
          style={{
            position: 'relative',
            padding: '26px 18px 22px',
            borderRadius: '26px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
            }}
          >
            <img
              src={ASSETS.lily}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="sync"
              style={{ width: '46px', height: '46px', objectFit: 'contain' }}
            />
            <img
              src={ASSETS.goat}
              alt="มาสคอตน้องแพะดำประจำห้องสมุด"
              className="float"
              loading="eager"
              decoding="sync"
              style={{ width: '74px', height: '74px', objectFit: 'contain' }}
            />
            <img
              src={ASSETS.hydrangea}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="sync"
              style={{ width: '46px', height: '46px', objectFit: 'contain' }}
            />
          </div>
          <span className="signature-script" style={{ fontSize: '30px' }}>
            immajuju
          </span>
          <p className="tagline" style={{ fontSize: '16px', margin: 0 }}>
            {CONTACT_INFO.footerEn}
          </p>
          <p className="muted small" style={{ margin: '0 0 6px' }}>
            {CONTACT_INFO.footerTh}
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href="#/" onClick={(e) => navigateTo('#/', e)} style={{ textDecoration: 'underline' }}>
              คลังโค้ด
            </a>
            <span>·</span>
            <a href="#/guide" onClick={(e) => navigateTo('#/guide', e)} style={{ textDecoration: 'underline' }}>
              คู่มือเวทมนตร์
            </a>
            <span>·</span>
            <a href="#/contact" onClick={(e) => navigateTo('#/contact', e)} style={{ textDecoration: 'underline' }}>
              ติดต่อ & กติกาของจู
            </a>
            <span>·</span>
            <a href="#/ju" onClick={(e) => navigateTo('#/ju', e)} style={{ textDecoration: 'underline' }}>
              หน้าหลักผู้พัฒนา
            </a>
            <span>·</span>
            <a href="#/me" onClick={(e) => navigateTo('#/me', e)} style={{ textDecoration: 'underline' }}>
              ชั้นหนังสือของฉัน
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Magic Combo Basket Pill */}
      <button
        type="button"
        className="basket-fab"
        onClick={() => setBasketOpen(true)}
        aria-label="เปิดตะกร้าเวทมนตร์รวมโค้ดหลายชิ้น"
      >
        <span style={{ fontSize: '20px' }}>🧺</span>
        <span>ตะกร้ารวมโค้ด</span>
        <span className="basket-count">{basketSlugs.size}</span>
      </button>

      {/* Mobile Bottom Dock (5 Buttons — Featured Center ตู้สติ๊กเกอร์) */}
      <nav className="dock" aria-label="แถบเมนูด้านล่างบนมือถือ 5 ปุ่ม">
        <a
          href="#/"
          onClick={(e) => navigateTo('#/', e)}
          aria-current={activeNavKey === 'lib' ? 'page' : undefined}
        >
          <span className="ic">📚</span>
          คลังโค้ด
        </a>
        <a
          href="#/submit"
          onClick={(e) => navigateTo('#/submit', e)}
          aria-current={routeParts[0] === 'submit' ? 'page' : undefined}
        >
          <span className="ic">✦</span>
          สร้างโค้ด
        </a>
        <a
          href="#/sticker-box"
          className="dock-sticker-featured"
          onClick={(e) => navigateTo('#/sticker-box', e)}
          aria-current={routeParts[0] === 'sticker-box' ? 'page' : undefined}
        >
          <span className="ic">🎀</span>
          ตู้สติ๊กเกอร์
        </a>
        <a
          href="#/requests"
          onClick={(e) => navigateTo('#/requests', e)}
          aria-current={activeNavKey === 'req' ? 'page' : undefined}
        >
          <span className="ic">🗳️</span>
          รีเควส
        </a>
        <a
          href={currentUser ? '#/me' : '#/login'}
          onClick={(e) => navigateTo(currentUser ? '#/me' : '#/login', e)}
          aria-current={
            routeParts[0] === 'login' || routeParts[0] === 'u' || routeParts[0] === 'ju' || activeNavKey === 'me'
              ? 'page'
              : undefined
          }
        >
          <span className="ic">{currentUser ? '🧚' : '🔑'}</span>
          {currentUser ? 'โปรไฟล์' : 'เข้าสู่ระบบ'}
        </a>
      </nav>

      {/* Magic Combo Basket Modal (Multi-Code CSS & Prompt Merger) */}
      {basketOpen && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="ตะกร้าเวทมนตร์รวมโค้ด">
          <div className="modal-bg" onClick={() => setBasketOpen(false)} />
          <div className="modal-dlg" style={{ maxWidth: '680px' }}>
            <div className="grab" aria-hidden="true" />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                marginBottom: '8px',
              }}
            >
              <div>
                <h2 className="cute" style={{ margin: 0, fontSize: '21px' }}>
                  🧺 ตะกร้าเวทมนตร์รวมโค้ด ({basketCodesList.length} ชิ้น)
                </h2>
                <p className="muted small" style={{ margin: '2px 0 0' }}>
                  รวม CSS ส่วนกลาง (ไม่มี &lt;style&gt;), คำโปรย HTML และ Prompt ของหลายโค้ดเข้าด้วยกันในคลิกเดียว
                </p>
              </div>
              <button
                type="button"
                className="icon-btn sm"
                onClick={() => setBasketOpen(false)}
                aria-label="ปิดตะกร้าเวทมนตร์"
              >
                ✕
              </button>
            </div>

            {basketCodesList.length > 0 ? (
              <div style={{ display: 'grid', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {basketCodesList.map((bc) => (
                    <span
                      key={bc.slug}
                      className="chip"
                      style={{ minHeight: '34px', padding: '0 12px', fontSize: '13px' }}
                    >
                      {CODE_TYPES[bc.type].icon} {bc.title}
                      <button
                        type="button"
                        onClick={() => toggleBasketCode(bc.slug)}
                        style={{ marginLeft: '6px', fontWeight: 700 }}
                        aria-label={`นำ ${bc.title} ออกจากตะกร้า`}
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>

                {combinedBasketBundle.mergedCss && (
                  <div className="paper" style={{ padding: '12px 14px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        marginBottom: '6px',
                      }}
                    >
                      <b style={{ fontSize: '14px', color: '#4a2160' }}>
                        1. CSS ส่วนกลางรวมทุกชิ้น (ไม่มี &lt;style&gt; วางครั้งเดียวจบ)
                      </b>
                      <button
                        type="button"
                        className="jelly sm"
                        onClick={() =>
                          handleCopyText(
                            combinedBasketBundle.mergedCss,
                            '✓ คัดลอก CSS ส่วนกลางรวมทุกชิ้นแล้ว!'
                          )
                        }
                      >
                        ⧉ คัดลอก CSS รวม
                      </button>
                    </div>
                    <pre className="codebox" style={{ maxHeight: '150px' }}>
                      {combinedBasketBundle.mergedCss}
                    </pre>
                  </div>
                )}

                {combinedBasketBundle.mergedHtml && (
                  <div className="paper" style={{ padding: '12px 14px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        marginBottom: '6px',
                      }}
                    >
                      <b style={{ fontSize: '14px', color: '#4a2160' }}>
                        2. HTML + JS รวม (คำโปรยตัวละคร / โค้ดสถานะ)
                      </b>
                      <button
                        type="button"
                        className="jelly sm"
                        onClick={() =>
                          handleCopyText(
                            combinedBasketBundle.mergedHtml,
                            '✓ คัดลอก HTML+JS รวมแล้ว!'
                          )
                        }
                      >
                        ⧉ คัดลอก HTML รวม
                      </button>
                    </div>
                    <pre className="codebox" style={{ maxHeight: '140px' }}>
                      {combinedBasketBundle.mergedHtml}
                    </pre>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '8px',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    className="btn-glass sm"
                    onClick={() => {
                      setBasketSlugs(new Set());
                      addToast('ล้างตะกร้ารวมโค้ดแล้ว', 'info');
                    }}
                  >
                    ล้างตะกร้า
                  </button>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-glass sm"
                      onClick={() =>
                        downloadTextFile('immajuju-rubii-bundle.txt', combinedBasketBundle.fullTextReport)
                      }
                    >
                      ⤓ ดาวน์โหลดไฟล์รวมโค้ด (.txt)
                    </button>
                    <button
                      type="button"
                      className="jelly sm"
                      onClick={() =>
                        handleCopyText(
                          combinedBasketBundle.fullTextReport,
                          '✨ คัดลอกแพ็กรวมโค้ดทั้งหมดแล้ว!'
                        )
                      }
                    >
                      ⧉ คัดลอกแพ็กรวมทั้งหมด
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="paper" style={{ textAlign: 'center', padding: '24px' }}>
                <p style={{ margin: '0 0 10px' }}>
                  ยังไม่มีโค้ดในตะกร้าเวทมนตร์ กดปุ่ม <b>🧺</b> บนการ์ดโค้ดที่ชอบเพื่อนำมารวมกันได้เลย!
                </p>
                <button
                  type="button"
                  className="jelly sm"
                  onClick={() => {
                    setBasketSlugs(new Set(['moonlit-profile-card', 'ponyo-bubble']));
                    addToast('✨ ใส่ชุดโค้ดแนะนำ (การ์ดตัวละคร + บับเบิล) ลงตะกร้าให้แล้ว!', 'ok');
                  }}
                >
                  ✨ ใส่ชุดโค้ดแนะนำ 2 ชิ้นทันที
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Preview Modal (magnifying glass 🔍) */}
      {quickPreviewCode && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Quick Preview Modal">
          <div className="modal-bg" onClick={() => setQuickPreviewSlug(null)} />
          <div className="modal-dlg">
            <div className="grab" aria-hidden="true" />
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '10px',
                marginBottom: '12px',
              }}
            >
              <div>
                <span className="type-pill static">
                  {CODE_TYPES[quickPreviewCode.type].icon}{' '}
                  {CODE_TYPES[quickPreviewCode.type].label}
                </span>
                <h2 className="cute" style={{ margin: '6px 0 4px', fontSize: '20px' }}>
                  {quickPreviewCode.title}
                </h2>
                <a
                  className="author"
                  href={`#/u/${quickPreviewCode.author}`}
                  onClick={(e) => navigateTo(`#/u/${quickPreviewCode.author}`, e)}
                >
                  {renderAvatar(users[quickPreviewCode.author], 26)}
                  <span>{users[quickPreviewCode.author]?.name}</span>
                </a>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setQuickPreviewSlug(null)}
                aria-label="ปิดหน้าต่างพรีวิว"
              >
                ✕
              </button>
            </div>

            <div className="pv-frame">
              <iframe
                srcDoc={buildPreviewSrcDoc(
                  quickPreviewCode,
                  getCodeVars(quickPreviewCode),
                  'dark',
                  simUser,
                  simChar
                )}
                sandbox="allow-scripts"
                title={`Quick Preview ${quickPreviewCode.title}`}
              />
            </div>

            <div className="helps" style={{ marginTop: '12px' }}>
              {quickPreviewCode.helps.map((h) =>
                HELP_BADGES[h] ? (
                  <span key={h} className={`help ${h}`}>
                    {HELP_BADGES[h].i} {HELP_BADGES[h].t}
                  </span>
                ) : null
              )}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '14px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn-glass sm"
                onClick={() => toggleBasketCode(quickPreviewCode.slug)}
              >
                🧺 {basketSlugs.has(quickPreviewCode.slug) ? 'นำออกจากตะกร้า' : 'ใส่ตะกร้ารวมโค้ด'}
              </button>
              <button
                type="button"
                className="btn-glass sm"
                onClick={() => handleShareDirectLink(quickPreviewCode)}
              >
                🔗 คัดลอกลิงก์เฉพาะโค้ดนี้
              </button>
              <a
                className="jelly sm"
                href={`#/code/${quickPreviewCode.slug}`}
                onClick={(e) => navigateTo(`#/code/${quickPreviewCode.slug}`, e)}
              >
                เปิดหน้าปรับแต่ง & คัดลอกโค้ด →
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Share Direct Code Link & Magic Share Card Modal */}
      {shareModalCode && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="ลิงก์แชร์เฉพาะโค้ด">
          <div className="modal-bg" onClick={() => setShareModalSlug(null)} />
          <div className="modal-dlg">
            <div className="grab" aria-hidden="true" />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '10px',
              }}
            >
              <h2 className="cute" style={{ margin: 0, fontSize: '20px' }}>
                🔗 การ์ดแชร์ผลงาน & ลิงก์ตรงเฉพาะโค้ด
              </h2>
              <button
                type="button"
                className="icon-btn sm"
                onClick={() => setShareModalSlug(null)}
                aria-label="ปิดหน้าต่างแชร์ลิงก์"
              >
                ✕
              </button>
            </div>

            {/* Ornate Visual Share Card Preview */}
            <div className="share-card-preview" style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {shareModalCode.cover.img ? (
                  <img
                    src={toFastWebp(shareModalCode.cover.img)}
                    alt=""
                    style={{
                      width: '64px',
                      height: '64px',
                      objectFit: 'contain',
                      borderRadius: '16px',
                      background: 'rgba(255,255,255,0.12)',
                      padding: '4px',
                    }}
                  />
                ) : null}
                <div>
                  <span className="badge admin">
                    {CODE_TYPES[shareModalCode.type].icon} {CODE_TYPES[shareModalCode.type].label}
                  </span>
                  <h3 className="cute" style={{ margin: '4px 0 2px', fontSize: '19px' }}>
                    {shareModalCode.title}
                  </h3>
                  <div style={{ fontSize: '12.5px', opacity: 0.88 }}>
                    โดย {users[shareModalCode.author]?.name || 'จู (immajuju)'} · Soft wings. Sharp teeth. ♱
                  </div>
                </div>
              </div>
            </div>

            <p className="muted small" style={{ marginTop: 0 }}>
              เวลาอัปเดตโค้ดใหม่ นำลิงก์นี้ไปโพสต์ใน Facebook / Discord ได้เลย คนกดลิงก์จะเด้งเข้าหน้าโค้ดชุดนี้ทันทีโดยไม่ต้องเลื่อนหาในคลัง
            </p>
            <div className="paper" style={{ padding: '12px' }}>
              <label className="lbl" style={{ marginTop: 0 }}>
                1. ลิงก์ตรงเด้งเข้าหน้าโค้ดทันที
              </label>
              <input
                className="field sm mono"
                readOnly
                value={buildDirectCodeShareLink(window.location.origin, shareModalCode.slug)}
                onFocus={(e) => e.currentTarget.select()}
              />

              <label className="lbl">2. ข้อความโพสต์โปรโมตพร้อมป้ายเครดิต</label>
              <input
                className="field sm"
                readOnly
                value={`✦ แจกโค้ด Rubii "${shareModalCode.title}" (${CODE_TYPES[shareModalCode.type].label}) กดลิงก์ตรงไปคัดลอกได้เลย: ${buildDirectCodeShareLink(window.location.origin, shareModalCode.slug)} · code by @immajuju`}
              />

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '8px',
                  marginTop: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() =>
                    handleCopyText(
                      `✦ แจกโค้ด Rubii "${shareModalCode.title}" (${CODE_TYPES[shareModalCode.type].label}) กดลิงก์ตรงไปคัดลอกได้เลย: ${buildDirectCodeShareLink(window.location.origin, shareModalCode.slug)} · code by @immajuju`,
                      '✨ คัดลอกแคปชันโพสต์แจกโค้ดพร้อมลิงก์ตรงและเครดิตแล้ว!'
                    )
                  }
                >
                  📋 คัดลอกแคปชันโพสต์ + เครดิต
                </button>
                <button
                  type="button"
                  className="btn-glass sm"
                  onClick={() => {
                    setJumpHighlightSlug(shareModalCode.slug);
                    setShareModalSlug(null);
                    navigateTo(`#/code/${shareModalCode.slug}`);
                    addToast('⚡ ทดสอบเด้งเข้าหน้าโค้ดโดยตรงทันที!', 'ok');
                  }}
                >
                  ⚡ ทดสอบกดลิงก์เด้งไปโค้ดนี้ทันที
                </button>
                <button
                  type="button"
                  className="jelly sm"
                  onClick={() =>
                    handleCopyText(
                      buildDirectCodeShareLink(window.location.origin, shareModalCode.slug),
                      '🔗 คัดลอกลิงก์เฉพาะโค้ดนี้เรียบร้อยแล้ว!'
                    )
                  }
                >
                  ⧉ คัดลอกลิงก์ตรง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ASSET 05 — Goat Kiss FX on Like */}
      {showKissFx && (
        <div className="fx-kiss" aria-hidden="true">
          <img src={ASSETS.goatKiss} alt="" />
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="heart"
              style={
                {
                  '--x': `${(i - 4.5) * 32}px`,
                  fontSize: `${18 + (i % 3) * 7}px`,
                  color: i % 2 === 0 ? '#E9B8C3' : '#C8B5D1',
                  animationDelay: `${i * 55}ms`,
                } as React.CSSProperties
              }
            >
              {i % 2 === 0 ? '♥' : '♡'}
            </span>
          ))}
        </div>
      )}

      {/* ASSET 04 — Upload Success Celebration FX (Chibi Ju Holding Star) */}
      {showUploadFx && (
        <div
          className="fx-upload"
          role="status"
          aria-live="polite"
          onClick={() => setShowUploadFx(false)}
        >
          <div className="fx-upload-card">
            {Array.from({ length: 10 }, (_, i) => (
              <span
                key={i}
                className="fx-star"
                style={{
                  left: `${10 + ((i * 19) % 80)}%`,
                  top: `${8 + ((i * 23) % 75)}%`,
                  animationDelay: `${i * 90}ms`,
                  color: i % 2 === 0 ? '#D88AA8' : '#9B7DB8',
                }}
              >
                {i % 2 === 0 ? '✦' : '★'}
              </span>
            ))}
            <img src={ASSETS.juStar} alt="จิบิจูถือดาวฉลองลงโค้ดสำเร็จ" />
            <span className="cinzel-kicker" style={{ color: '#9A637C', fontWeight: 700 }}>
              SPELLBOOK UPDATED · NEW CODE ADDED
            </span>
            <h3 className="cute" style={{ margin: '4px 0 6px', fontSize: '21px', color: '#3A1F3E' }}>
              เย้! โค้ดใหม่ถูกเก็บเข้าห้องสมุดแล้ว ♡
            </h3>
            <p style={{ margin: 0, fontSize: '14px', color: '#6B526E', fontWeight: 500 }}>
              เติมเวทมนตร์ให้ห้องสมุดอีกหนึ่งชิ้น!
            </p>
          </div>
        </div>
      )}

      {/* Toast Container */}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            <span className="ti">{t.kind === 'ok' ? '✓' : t.kind === 'err' ? '!' : '✦'}</span>
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </>
  );
}

