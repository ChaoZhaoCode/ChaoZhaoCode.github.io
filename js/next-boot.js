/* global NexT, CONFIG */

NexT.boot = {};

NexT.boot.registerEvents = function() {

  NexT.utils.registerScrollPercent();
  NexT.utils.registerCanIUseTag();
  NexT.utils.updateFooterPosition();

  // Mobile top menu bar.
  document.querySelector('.site-nav-toggle .toggle').addEventListener('click', event => {
    event.currentTarget.classList.toggle('toggle-close');
    const siteNav = document.querySelector('.site-nav');
    if (!siteNav) return;
    siteNav.style.setProperty('--scroll-height', siteNav.scrollHeight + 'px');
    document.body.classList.toggle('site-nav-on');
  });

  document.querySelectorAll('.sidebar-nav li').forEach((element, index) => {
    element.addEventListener('click', () => {
      NexT.utils.activateSidebarPanel(index);
    });
  });

  window.addEventListener('hashchange', () => {
    const tHash = location.hash;
    if (tHash !== '' && !tHash.match(/%\S{2}/)) {
      const target = document.querySelector(`.tabs ul.nav-tabs li a[href="${tHash}"]`);
      target?.click();
    }
  });

  window.addEventListener('tabs:click', e => {
    NexT.utils.registerCodeblock(e.target);
  });
};

NexT.boot.refresh = function() {

  /**
   * Register JS handlers by condition option.
   * Need to add config option in Front-End at 'scripts/helpers/next-config.js' file.
   */
  CONFIG.prism && window.Prism.highlightAll();
  CONFIG.mediumzoom && window.mediumZoom('.post-body :not(a) > img, .post-body > img', {
    background: 'var(--content-bg-color)'
  });
  CONFIG.lazyload && window.lozad('.post-body img').observe();
  if (CONFIG.pangu) {
    // Polyfill for requestIdleCallback if not supported
    if (!window.requestIdleCallback) {
      window.requestIdleCallback = function(cb) {
        cb({
          didTimeout   : false,
          timeRemaining: () => 100
        });
      };
    }
    [...document.getElementsByTagName('main')].forEach(e => window.pangu.spacingNode(e));
  }

  CONFIG.exturl && NexT.utils.registerExtURL();
  NexT.utils.wrapTableWithBox();
  NexT.utils.registerCodeblock();
  NexT.utils.registerTabsTag();
  NexT.utils.registerActiveMenuItem();
  NexT.utils.registerLangSelect();
  NexT.utils.registerSidebarTOC();
  NexT.utils.registerPostReward();
  NexT.utils.registerVideoIframe();
};

NexT.boot.motion = function() {
  // Define Motion Sequence & Bootstrap Motion.
  if (CONFIG.motion.enable) {
    NexT.motion.integrator
      .add(NexT.motion.middleWares.header)
      .add(NexT.motion.middleWares.sidebar)
      .add(NexT.motion.middleWares.postList)
      .add(NexT.motion.middleWares.footer)
      .bootstrap();
  }
  NexT.utils.updateSidebarPosition();
};

document.addEventListener('DOMContentLoaded', () => {
  NexT.boot.registerEvents();
  NexT.boot.refresh();
  NexT.boot.motion();
});


// Warm reading theme: build an excerpt index without editing any article.
(function () {
  function enhanceReadingIndex() {
    const index = document.querySelector('.main-inner.index');
    if (!index || index.classList.contains('reading-index') || location.hash) return;
    const posts = Array.from(index.querySelectorAll('.post-block'));
    if (!posts.length || posts.some(post => !post.querySelector('.post-title-link') || !post.querySelector('.post-body'))) return;

    const heading = document.createElement('div');
    heading.className = 'reading-index-heading';
    const title = document.createElement('h2');
    title.textContent = '最新文章';
    const archive = document.createElement('a');
    archive.href = document.querySelector('.menu-item-archives a')?.href || '/archives/';
    archive.textContent = '全部归档 →';
    heading.append(title, archive);
    index.prepend(heading);

    posts.forEach(post => {
      const article = post.querySelector('.post-content') || post;
      const link = post.querySelector('.post-title-link');
      const body = post.querySelector('.post-body');
      const paragraphs = Array.from(body.querySelectorAll('p'))
        .map(p => p.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
      const source = paragraphs.slice(0, 2).join(' ') || body.textContent.replace(/\s+/g, ' ').trim();
      const chars = Array.from(source);
      const summary = document.createElement('p');
      summary.className = 'reading-summary';
      summary.textContent = chars.slice(0, 155).join('') + (chars.length > 155 ? '…' : '');
      if (source) article.insertBefore(summary, body);
      const more = document.createElement('a');
      more.href = link.href;
      more.className = 'reading-more';
      more.textContent = '阅读全文 →';
      more.setAttribute('aria-label', '阅读全文：' + link.textContent.trim());
      article.insertBefore(more, body);
    });
    index.classList.add('reading-index');
    if (typeof NexT !== 'undefined') {
      requestAnimationFrame(() => NexT.utils.updateFooterPosition());
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceReadingIndex, { once: true });
  } else {
    enhanceReadingIndex();
  }
  document.addEventListener('pjax:success', enhanceReadingIndex);
})();

;(()=>{if(document.querySelector('script[src="/blog-catalog.js"]'))return;const s=document.createElement('script');s.src='/blog-catalog.js';s.defer=true;document.head.appendChild(s)})();
