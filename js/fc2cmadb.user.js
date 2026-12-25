// ==UserScript==
// @name         FC2CMADB Tools
// @namespace    https://cdn.jsdelivr.net/gh/choosiowseng/Userscripts/js/fc2cmadb.user.js
// @version      1.3.0
// @description  FC2CMADB
// @author       FC2CMADB
// @icon         https://fc2cmadb.com/favicon.ico
// @match        *://fc2cmadb.com/*
// @match        https://missav.ws/*
// @match        https://missav.com/*
// @match        https://missav.live/*
// @match        https://missav.ai/*
// @match        https://missav123.com/*
// @match        https://thisav.com/*
// @match        *://missav.fans/*
// @match        *://missav.media/*
// @match        https://supjav.com/*
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      sukebei.nyaa.si
// @connect      baihuse.com
// @connect      paipancon.com
// @connect      shavedjav.com
// @license      MIT
// @run-at       document-idle
// @downloadURL  https://cdn.jsdelivr.net/gh/choosiowseng/Userscripts/js/fc2cmadb.user.js
// @updateURL    https://cdn.jsdelivr.net/gh/choosiowseng/Userscripts/js/fc2cmadb.user.js
// ==/UserScript==

(function () {
    'use strict';

    // =========================================================================
    // 0. 站点判断与通用工具
    // =========================================================================
    const host = location.hostname.replace(/^www\./, '');
    const isFC2CMADB = host === 'fc2cmadb.com' || host.endsWith('.fc2cmadb.com');
    const isMissAV = /missav|thisav/.test(host);
    const isSupjav = host === 'supjav.com' || host.endsWith('.supjav.com');

    const STORAGE_KEY_BAIHUSE = 'fc2_enable_baihuse_cover';
    const STORAGE_KEY_COVER_DOMAIN = 'fc2_cover_domain';

    // 同一站点的三个域名，可手动切换以应对无法访问
    const COVER_DOMAINS = ['baihuse.com', 'paipancon.com', 'shavedjav.com'];
    const COVER_DOMAIN_REGEX = /baihuse\.com|paipancon\.com|shavedjav\.com/;

    // 内存态，避免反复读存储导致抖动
    let baihuseEnabled = false;
    let coverDomain = COVER_DOMAINS[0];

    try {
        if (typeof GM_getValue !== 'undefined') {
            baihuseEnabled = !!GM_getValue(STORAGE_KEY_BAIHUSE, false);
            const savedDomain = GM_getValue(STORAGE_KEY_COVER_DOMAIN, COVER_DOMAINS[0]);
            if (COVER_DOMAINS.includes(savedDomain)) {
                coverDomain = savedDomain;
            }
        } else {
            baihuseEnabled = localStorage.getItem(STORAGE_KEY_BAIHUSE) === '1';
            const savedDomain = localStorage.getItem(STORAGE_KEY_COVER_DOMAIN);
            if (savedDomain && COVER_DOMAINS.includes(savedDomain)) {
                coverDomain = savedDomain;
            }
        }
    } catch (e) {
        baihuseEnabled = false;
        coverDomain = COVER_DOMAINS[0];
    }

    function getBaihuseEnabled() {
        return baihuseEnabled;
    }

    function setBaihuseEnabled(val) {
        baihuseEnabled = !!val;
        try {
            if (typeof GM_setValue !== 'undefined') {
                GM_setValue(STORAGE_KEY_BAIHUSE, baihuseEnabled);
            }
        } catch (e) {}
        try {
            localStorage.setItem(STORAGE_KEY_BAIHUSE, baihuseEnabled ? '1' : '0');
        } catch (e) {}
    }

    function getCoverDomain() {
        return coverDomain;
    }

    function setCoverDomain(domain) {
        if (!COVER_DOMAINS.includes(domain)) return;
        coverDomain = domain;
        try {
            if (typeof GM_setValue !== 'undefined') {
                GM_setValue(STORAGE_KEY_COVER_DOMAIN, coverDomain);
            }
        } catch (e) {}
        try {
            localStorage.setItem(STORAGE_KEY_COVER_DOMAIN, coverDomain);
        } catch (e) {}
    }

    function cycleCoverDomain() {
        const idx = COVER_DOMAINS.indexOf(coverDomain);
        const next = COVER_DOMAINS[(idx + 1) % COVER_DOMAINS.length];
        setCoverDomain(next);
        return next;
    }

    function extractPureNumber(str) {
        if (!str) return '';
        const matches = String(str).match(/\d+/g);
        if (!matches || matches.length === 0) return '';
        return matches.reduce((a, b) => (a.length >= b.length ? a : b));
    }

    function extractFC2CodeFromText(text) {
        if (!text) return null;
        const fc2Match = text.match(/FC2\s*[-]?\s*PPV\s*[-]?\s*(\d{6,})/i);
        if (fc2Match) return fc2Match[1];
        const pure = extractPureNumber(text);
        if (pure && pure.length >= 6) return pure;
        const fallback = text.match(/\b(\d{3,})\b/);
        return fallback ? fallback[1] : null;
    }

    function openInNewTab(url) {
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        a.remove();
    }

    // 与 Enhanced 版一致：编号左补零到 7 位
    // 统一使用当前选中的 coverDomain 生成封面 URL
    function coverUrlForDomain(code, domain) {
        const id = String(code).replace(/^0+/, '') || code;
        const padded = id.padStart(7, '0');
        return `https://${domain}/fc2daily/data/FC2-PPV-${padded}/cover.jpg`;
    }

    function primaryCoverUrl(code) {
        return coverUrlForDomain(code, getCoverDomain());
    }

    // 回退顺序：当前域名优先，再依次尝试其余两个
    function coverFallbackChain(code) {
        const primary = getCoverDomain();
        const others = COVER_DOMAINS.filter(d => d !== primary);
        return [primary, ...others].map(d => coverUrlForDomain(code, d));
    }

    /**
     * 替换封面：当前域名 → 其余域名 → 原图
     * 用 dataset 标记避免重复处理与 observer 循环
     */
    function applyBaihuseCover(img, code) {
        if (!img || !code) return;
        // 已按当前开关+域名状态处理过同一番号则跳过
        const stateKey = `on:${code}:${getCoverDomain()}`;
        if (img.dataset.fc2CoverState === stateKey) return;

        const originalSrc =
            img.dataset.fc2OriginalSrc ||
            img.getAttribute('data-src') ||
            img.getAttribute('data-original') ||
            img.getAttribute('data-lazy-src') ||
            img.currentSrc ||
            img.src ||
            '';

        if (!img.dataset.fc2OriginalSrc && originalSrc && !COVER_DOMAIN_REGEX.test(originalSrc)) {
            img.dataset.fc2OriginalSrc = originalSrc;
        }

        img.dataset.fc2CoverState = stateKey;

        const chain = coverFallbackChain(code);
        const restore = img.dataset.fc2OriginalSrc || '';

        // 已是链中任一地址则不再改
        if (chain.includes(img.src)) return;

        let idx = 0;
        const tryNext = () => {
            if (idx >= chain.length) {
                if (restore && img.src !== restore) {
                    img.src = restore;
                }
                return;
            }
            const url = chain[idx++];
            const onError = () => {
                img.removeEventListener('error', onError);
                tryNext();
            };
            img.addEventListener('error', onError, { once: true });
            img.removeAttribute('data-src');
            img.removeAttribute('data-original');
            img.removeAttribute('data-lazy-src');
            if (img.src !== url) {
                img.src = url;
            }
        };

        tryNext();
    }

    function restoreOriginalCover(img) {
        if (!img) return;
        if (img.dataset.fc2CoverState && img.dataset.fc2CoverState.startsWith('off')) return;
        img.dataset.fc2CoverState = 'off';
        if (img.dataset.fc2OriginalSrc && img.src !== img.dataset.fc2OriginalSrc) {
            img.src = img.dataset.fc2OriginalSrc;
        }
    }

    // =========================================================================
    // 1. 悬浮按钮样式
    // =========================================================================
    const floatingCSS = `
        @import url("https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css");

        #fc2-float-tools {
            position: fixed;
            left: 16px;
            bottom: 24px;
            top: auto;
            transform: none;
            z-index: 999999;
            display: flex;
            flex-direction: column;
            gap: 10px;
            align-items: flex-start;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }
        .fc2-float-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            min-width: 44px;
            padding: 10px 16px;
            border: 1px solid rgba(255, 255, 255, 0.12);
            border-radius: 12px;
            background: rgba(17, 25, 40, 0.82);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            color: #fff;
            font-size: 13px;
            font-weight: 600;
            text-decoration: none !important;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
            cursor: pointer;
            transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
            white-space: nowrap;
            user-select: none;
        }
        .fc2-float-btn:hover {
            transform: scale(1.05);
            background: rgba(30, 41, 59, 0.95);
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
            color: #fff;
        }
        .fc2-float-btn-fc2 { color: #9eecff; border-color: rgba(158, 236, 255, 0.25); }
        .fc2-float-btn-missav { color: #ff9e9e; border-color: rgba(255, 158, 158, 0.25); }
        .fc2-float-btn-supjav { color: #a78bfa; border-color: rgba(167, 139, 250, 0.25); }
        .fc2-float-btn-baihuse { color: #86efac; border-color: rgba(134, 239, 172, 0.25); }
        .fc2-float-btn-baihuse.is-on {
            background: rgba(22, 101, 52, 0.55);
            border-color: rgba(134, 239, 172, 0.55);
            color: #bbf7d0;
        }
        .fc2-float-btn-baihuse.is-off {
            opacity: 0.75;
        }
        .fc2-float-btn-domain {
            color: #fcd34d;
            border-color: rgba(252, 211, 77, 0.3);
        }
        .fc2-float-btn i { font-size: 14px; }
        .fc2-float-code {
            font-size: 11px;
            opacity: 0.75;
            font-weight: 500;
            letter-spacing: 0.02em;
        }
    `;

    // =========================================================================
    // 2. MissAV
    // =========================================================================
    function runMissAV() {
        GM_addStyle(floatingCSS);

        function extractCodeFromPath() {
            const lastPart = location.pathname.split('/').filter(Boolean).pop() || '';
            return lastPart.toUpperCase();
        }

        function insertButtons() {
            if (document.getElementById('fc2-float-tools')) return;

            const fanhao = extractCodeFromPath();
            if (!fanhao) return;

            let code = extractFC2CodeFromText(fanhao);
            if (!code) {
                const titleEl = document.querySelector('h1') || document.querySelector('title');
                if (titleEl) code = extractFC2CodeFromText(titleEl.textContent);
            }
            if (!code) code = extractPureNumber(fanhao);
            if (!code) return;

            const pureNumber = code;
            const container = document.createElement('div');
            container.id = 'fc2-float-tools';

            const btnFC2 = document.createElement('a');
            btnFC2.className = 'fc2-float-btn fc2-float-btn-fc2';
            btnFC2.href = `https://fc2cmadb.com/articles/${encodeURIComponent(pureNumber)}`;
            btnFC2.target = '_blank';
            btnFC2.rel = 'noopener noreferrer';
            btnFC2.title = `FC2CMADB 详情 ${pureNumber}`;
            btnFC2.innerHTML = `<i class="fa-solid fa-database"></i> FC2CMADB <span class="fc2-float-code">${pureNumber}</span>`;

            const btnSup = document.createElement('a');
            btnSup.className = 'fc2-float-btn fc2-float-btn-supjav';
            btnSup.href = `https://supjav.com/zh/?s=${encodeURIComponent(pureNumber)}`;
            btnSup.target = '_blank';
            btnSup.rel = 'noopener noreferrer';
            btnSup.title = `Supjav 搜索 ${pureNumber}`;
            btnSup.innerHTML = `<i class="fa-solid fa-globe"></i> Supjav <span class="fc2-float-code">${pureNumber}</span>`;

            container.appendChild(btnFC2);
            container.appendChild(btnSup);
            document.body.appendChild(container);
        }

        const observer = new MutationObserver(() => insertButtons());
        observer.observe(document.body, { childList: true, subtree: true });
        insertButtons();
    }

    // =========================================================================
    // 3. Supjav
    // =========================================================================
    function runSupjav() {
        GM_addStyle(floatingCSS);

        function extractFromTitle() {
            const titleElement = document.querySelector('.archive-title h1') ||
                                 document.querySelector('h1') ||
                                 document.querySelector('title');
            if (!titleElement) return null;
            return extractFC2CodeFromText(titleElement.textContent.trim());
        }

        function insertButtons() {
            if (document.getElementById('fc2-float-tools')) return;

            const code = extractFromTitle();
            if (!code) return;

            const pureNumber = code;
            const container = document.createElement('div');
            container.id = 'fc2-float-tools';

            const btnFC2 = document.createElement('a');
            btnFC2.className = 'fc2-float-btn fc2-float-btn-fc2';
            btnFC2.href = `https://fc2cmadb.com/articles/${encodeURIComponent(pureNumber)}`;
            btnFC2.target = '_blank';
            btnFC2.rel = 'noopener noreferrer';
            btnFC2.title = `FC2CMADB 详情 ${pureNumber}`;
            btnFC2.innerHTML = `<i class="fa-solid fa-database"></i> FC2CMADB <span class="fc2-float-code">${pureNumber}</span>`;

            const btnMiss = document.createElement('a');
            btnMiss.className = 'fc2-float-btn fc2-float-btn-missav';
            btnMiss.href = `https://missav.ai/cn/fc2-ppv-${encodeURIComponent(pureNumber)}`;
            btnMiss.target = '_blank';
            btnMiss.rel = 'noopener noreferrer';
            btnMiss.title = `MissAV ${pureNumber}`;
            btnMiss.innerHTML = `<i class="fa-solid fa-globe"></i> MissAV <span class="fc2-float-code">${pureNumber}</span>`;

            container.appendChild(btnFC2);
            container.appendChild(btnMiss);
            document.body.appendChild(container);
        }

        function tryInsert() { insertButtons(); }

        if (document.readyState === 'complete') {
            tryInsert();
        } else {
            window.addEventListener('load', tryInsert);
        }

        const observer = new MutationObserver(() => {
            if (!document.getElementById('fc2-float-tools')) tryInsert();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(tryInsert, 300);
    }

    // =========================================================================
    // 4. FC2CMADB
    // =========================================================================
    function runFC2CMADB() {
        const customCSS = `
            @import url("https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css");

            #fc2-custom-panel {
                background: rgba(17, 25, 40, 0.75);
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 255, 255, 0.1);
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                border-radius: 12px;
                padding: 20px;
                margin: 20px 0 30px 0;
                width: 100%;
                color: #fff;
            }
            .fc2-btn-row {
                display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px;
                padding-bottom: 15px; border-bottom: 1px solid rgba(255,255,255,0.1);
            }
            .fc2-btn {
                display: inline-flex; align-items: center; justify-content: center; gap: 6px;
                padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 600;
                text-decoration: none !important; transition: all 0.2s ease;
                background: rgba(255,255,255,0.1); color: #fff;
            }
            .fc2-btn:hover { transform: translateY(-2px); background: rgba(255,255,255,0.25); color: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
            .fc2-btn-missav { color: #ff9e9e; }
            .fc2-btn-njav { color: #a78bfa; }
            .fc2-btn-sukebei { color: #ffda9e; }
            .fc2-btn-magnet { color: #9eecff; background: rgba(59, 130, 246, 0.2); }

            .fc2-preview-grid {
                display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;
            }
            .fc2-media {
                width: 100%; height: auto; border-radius: 8px; object-fit: cover;
                box-shadow: 0 4px 10px rgba(0,0,0,0.2); background-color: #1a1a2e;
            }

            .fc2-custom-card-wrapper {
                display: flex;
                flex-direction: column;
                background: rgba(30, 41, 59, 0.5);
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-radius: 12px;
                overflow: hidden;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
            }
            .fc2-custom-card-wrapper:hover {
                transform: translateY(-4px);
                box-shadow: 0 12px 24px rgba(0, 0, 0, 0.4);
            }

            .fc2-original-card-override {
                background: transparent !important;
                border: none !important;
                box-shadow: none !important;
                border-radius: 12px 12px 0 0 !important;
                flex-grow: 1;
            }

            .fc2-card-btn-row {
                display: flex; gap: 8px; flex-wrap: wrap;
                padding: 12px; width: 100%;
                background: rgba(15, 23, 42, 0.7);
                border-top: 1px solid rgba(255, 255, 255, 0.05);
                margin-top: auto;
                justify-content: center;
                position: relative; z-index: 20;
            }
            .fc2-card-btn {
                display: inline-flex; align-items: center; justify-content: center; gap: 4px;
                padding: 5px 10px; border-radius: 6px; font-size: 11px; font-weight: 600;
                text-decoration: none !important; transition: all 0.2s ease;
            }
            .fc2-card-btn:hover { transform: translateY(-2px); filter: brightness(1.2); }
            .fc2-card-btn-missav { color: #ff9e9e; background: rgba(255, 158, 158, 0.15); }
            .fc2-card-btn-njav { color: #a78bfa; background: rgba(167, 139, 250, 0.15); }
            .fc2-card-btn-sukebei { color: #ffda9e; background: rgba(255, 218, 158, 0.15); }
            .fc2-card-btn-magnet { color: #9eecff; background: rgba(158, 236, 255, 0.15); }
        `;
        GM_addStyle(customCSS);
        GM_addStyle(floatingCSS);

        const seedCache = new Map();
        const pendingRequests = new Map();

        // 开关 UI：只在状态变化时更新，避免闪烁
        let lastToggleRenderedState = null;
        let lastDomainRendered = null;

        function ensureBaihuseToggle() {
            let container = document.getElementById('fc2-float-tools');
            if (!container) {
                container = document.createElement('div');
                container.id = 'fc2-float-tools';
                document.body.appendChild(container);
            }

            // --- 高清封面开关 ---
            let btn = document.getElementById('fc2-baihuse-toggle');
            if (!btn) {
                btn = document.createElement('button');
                btn.id = 'fc2-baihuse-toggle';
                btn.type = 'button';
                btn.className = 'fc2-float-btn fc2-float-btn-baihuse';
                btn.title = '自动补全高清封面（点击开关）';
                container.appendChild(btn);

                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setBaihuseEnabled(!getBaihuseEnabled());
                    lastToggleRenderedState = null;
                    updateBaihuseToggleUI(true);
                    App.applyBaihuseToAllVisible(true);
                });
                lastToggleRenderedState = null;
            }

            // --- 域名切换按钮 ---
            let domainBtn = document.getElementById('fc2-domain-toggle');
            if (!domainBtn) {
                domainBtn = document.createElement('button');
                domainBtn.id = 'fc2-domain-toggle';
                domainBtn.type = 'button';
                domainBtn.className = 'fc2-float-btn fc2-float-btn-domain';
                domainBtn.title = '切换封面/预览数据源域名（baihuse / paipancon / shavedjav）';
                container.appendChild(domainBtn);

                domainBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    cycleCoverDomain();
                    lastDomainRendered = null;
                    updateDomainToggleUI(true);
                    // 强制按新域名重新拉取封面
                    App.applyBaihuseToAllVisible(true);
                    // 详情页预览也需要按新域名刷新（若已打开）
                    if (location.href.includes('/articles/')) {
                        const oldPanel = document.getElementById('fc2-custom-panel');
                        if (oldPanel) {
                            oldPanel.remove();
                            setTimeout(() => App.renderDetail(), 200);
                        }
                    }
                });
                lastDomainRendered = null;
            }

            updateBaihuseToggleUI(false);
            updateDomainToggleUI(false);
        }

        function updateBaihuseToggleUI(force) {
            const btn = document.getElementById('fc2-baihuse-toggle');
            if (!btn) return;
            const on = getBaihuseEnabled();
            if (!force && lastToggleRenderedState === on) return;
            lastToggleRenderedState = on;
            btn.classList.toggle('is-on', on);
            btn.classList.toggle('is-off', !on);
            btn.innerHTML = on
                ? `<i class="fa-solid fa-image"></i> 高清封面 <span class="fc2-float-code">ON</span>`
                : `<i class="fa-regular fa-image"></i> 高清封面 <span class="fc2-float-code">OFF</span>`;
        }

        function updateDomainToggleUI(force) {
            const btn = document.getElementById('fc2-domain-toggle');
            if (!btn) return;
            const domain = getCoverDomain();
            if (!force && lastDomainRendered === domain) return;
            lastDomainRendered = domain;
            // 显示简短域名名，方便识别
            const shortName = domain.replace('.com', '');
            btn.innerHTML = `<i class="fa-solid fa-server"></i> 数据源 <span class="fc2-float-code">${shortName}</span>`;
            btn.title = `当前数据源: ${domain}\n点击切换: ${COVER_DOMAINS.join(' → ')}`;
        }

        const API = {
            async getSukebeiBatch(codes) {
                const codesToFetch = codes.filter(code => !seedCache.has(code) && !pendingRequests.has(code));
                let batchPromise = Promise.resolve();

                if (codesToFetch.length > 0) {
                    batchPromise = new Promise(resolve => {
                        const query = encodeURIComponent(codesToFetch.join('|'));
                        GM_xmlhttpRequest({
                            method: "GET",
                            url: `https://sukebei.nyaa.si/?f=0&c=0_0&q=${query}&s=seeders&o=desc`,
                            onload: (res) => {
                                codesToFetch.forEach(code => pendingRequests.delete(code));

                                if (res.status !== 200) {
                                    codesToFetch.forEach(code => seedCache.set(code, null));
                                    return resolve();
                                }

                                const parser = new DOMParser();
                                const doc = parser.parseFromString(res.responseText, "text/html");
                                const rows = doc.querySelectorAll("tbody > tr");

                                codesToFetch.forEach(code => seedCache.set(code, null));

                                rows.forEach(row => {
                                    const titleText = Array.from(row.querySelectorAll("td a:not(.comments)")).map(a => a.textContent).join(" ");
                                    const matchedCode = codesToFetch.find(code => titleText.includes(code));

                                    if (matchedCode && !seedCache.get(matchedCode)) {
                                        const dlLink = row.querySelector("td a i.fa-download")?.parentElement?.href || "";
                                        const magLink = row.querySelector("td a i.fa-magnet")?.parentElement?.href || "";
                                        const seeds = row.querySelector("td:nth-last-child(3)")?.textContent.replace(/[^0-9]/g, "") || "0";

                                        seedCache.set(matchedCode, {
                                            torrent: dlLink ? new URL(dlLink, "https://sukebei.nyaa.si").href : "",
                                            magnet: magLink,
                                            seed: seeds
                                        });
                                    }
                                });
                                resolve();
                            },
                            onerror: () => {
                                codesToFetch.forEach(code => {
                                    pendingRequests.delete(code);
                                    seedCache.set(code, null);
                                });
                                resolve();
                            }
                        });
                    });
                    codesToFetch.forEach(code => pendingRequests.set(code, batchPromise));
                }

                const allPromises = codes.map(code => pendingRequests.get(code)).filter(Boolean);
                await Promise.all([batchPromise, ...allPromises]);
            },

            async getBaihuse(fc2code) {
                const domain = getCoverDomain();
                const url = `https://${domain}/fc2daily/detail/FC2-PPV-${fc2code}`;
                return new Promise(resolve => {
                    GM_xmlhttpRequest({
                        method: "GET",
                        url: url,
                        onload: (res) => {
                            if (res.status !== 200) return resolve({ images: [], videos: [] });
                            const parser = new DOMParser();
                            const doc = parser.parseFromString(res.responseText, "text/html");
                            const expectedPath = `/fc2daily/data/FC2-PPV-${fc2code}/`;

                            const images = Array.from(doc.querySelectorAll('img'))
                                .map(img => img.getAttribute('src'))
                                .filter(src => src && src.includes(expectedPath))
                                .map(src => {
                                    if (src.startsWith('http')) return src;
                                    if (src.startsWith('/')) return `https://${domain}${src}`;
                                    return `https://${domain}/${src}`;
                                });

                            const videos = Array.from(doc.querySelectorAll('video'))
                                .map(v => {
                                    let src = v.getAttribute('src');
                                    if (!src) {
                                        const source = v.querySelector('source');
                                        if (source) src = source.getAttribute('src');
                                    }
                                    return src;
                                })
                                .filter(src => src && src.includes(expectedPath))
                                .map(src => {
                                    if (src.startsWith('http')) return src;
                                    if (src.startsWith('/')) return `https://${domain}${src}`;
                                    return `https://${domain}/${src}`;
                                });

                            resolve({ images, videos });
                        },
                        onerror: () => resolve({ images: [], videos: [] })
                    });
                });
            }
        };

        const App = {
            // force=true 时忽略 dataset 标记，用于手动开关 / 域名切换
            applyBaihuseToAllVisible(force) {
                const enabled = getBaihuseEnabled();
                const links = document.querySelectorAll('a[href*="/articles/"]');
                links.forEach((link) => {
                    const match = link.href.match(/\/articles\/(\d{6,8})/);
                    if (!match) return;
                    const code = match[1];
                    const img = link.querySelector('img');
                    if (!img) return;

                    if (force) {
                        delete img.dataset.fc2CoverState;
                    }

                    if (enabled) {
                        applyBaihuseCover(img, code);
                    } else {
                        restoreOriginalCover(img);
                    }
                });

                if (location.href.includes('/articles/')) {
                    const detailMatch = location.href.match(/articles\/(\d+)/);
                    if (detailMatch) {
                        const code = detailMatch[1];
                        const candidates = document.querySelectorAll(
                            '.container img, main img, article img'
                        );
                        candidates.forEach((img) => {
                            if (img.closest('#fc2-custom-panel')) return;
                            if (img.naturalWidth > 0 && img.naturalWidth < 80) return;
                            if (img.width > 0 && img.width < 80) return;
                            if (force) delete img.dataset.fc2CoverState;
                            if (enabled) {
                                applyBaihuseCover(img, code);
                            } else {
                                restoreOriginalCover(img);
                            }
                        });
                    }
                }
            },

            async renderList() {
                ensureBaihuseToggle();

                const links = document.querySelectorAll('a[href*="/articles/"]');
                const newCodes = [];
                const elementMap = new Map();

                links.forEach((link) => {
                    const match = link.href.match(/\/articles\/(\d{6,8})/);
                    if (!match) return;
                    const code = match[1];

                    const img = link.querySelector('img');
                    if (!img) return;

                    // 封面：仅对新图 / 未标记图处理，避免 observer 循环
                    if (getBaihuseEnabled()) {
                        applyBaihuseCover(img, code);
                    }

                    const imgContainer = img.parentElement;
                    if (!imgContainer || imgContainer.dataset.fc2Processed === code) return;

                    imgContainer.dataset.fc2Processed = code;

                    const cardContainer = link.closest('.rounded-lg') || link.closest('.bg-gray-800') || link.parentElement;
                    let btnRow = null;

                    if (cardContainer && cardContainer.parentElement && !cardContainer.parentElement.classList.contains('fc2-custom-card-wrapper')) {
                        const wrapper = document.createElement('div');
                        wrapper.className = 'fc2-custom-card-wrapper';

                        if (cardContainer.classList.contains('h-full')) {
                            cardContainer.classList.remove('h-full');
                            wrapper.classList.add('h-full');
                        }

                        cardContainer.parentNode.insertBefore(wrapper, cardContainer);
                        wrapper.appendChild(cardContainer);
                        cardContainer.classList.add('fc2-original-card-override');

                        btnRow = document.createElement('div');
                        btnRow.className = 'fc2-card-btn-row';
                        btnRow.addEventListener('click', (e) => e.stopPropagation());

                        btnRow.innerHTML = `
                            <a href="https://missav.ai/cn/fc2-ppv-${code}" target="_blank" class="fc2-card-btn fc2-card-btn-missav" title="MissAV">
                                MissAV
                            </a>
                            <a href="https://supjav.com/zh/?s=${code}" target="_blank" class="fc2-card-btn fc2-card-btn-njav" title="SupJav">
                                SupJav
                            </a>
                            <a href="https://sukebei.nyaa.si/?f=0&c=0_0&q=${code}&s=seeders&o=desc" target="_blank" class="fc2-card-btn fc2-card-btn-sukebei fc2-sukebei-btn-${code}" title="Sukebei 搜尋">
                                <i class="fa-solid fa-magnifying-glass"></i> 搜尋
                            </a>
                        `;

                        wrapper.appendChild(btnRow);
                    } else if (cardContainer && cardContainer.parentElement.classList.contains('fc2-custom-card-wrapper')) {
                        btnRow = cardContainer.parentElement.querySelector('.fc2-card-btn-row');
                    }

                    newCodes.push(code);
                    if (!elementMap.has(code)) elementMap.set(code, []);
                    elementMap.get(code).push({ btnRow: btnRow });
                });

                if (newCodes.length > 0) {
                    const uniqueCodes = [...new Set(newCodes)];
                    await API.getSukebeiBatch(uniqueCodes);

                    uniqueCodes.forEach(code => {
                        const sukebei = seedCache.get(code);
                        if (sukebei) {
                            const containersData = elementMap.get(code) || [];
                            containersData.forEach(data => {
                                if (data.btnRow) {
                                    const sukebeiBtn = data.btnRow.querySelector(`.fc2-sukebei-btn-${code}`);
                                    if (sukebeiBtn) {
                                        sukebeiBtn.innerHTML = `<i class="fa-solid fa-seedling"></i> ${sukebei.seed}`;
                                    }

                                    if (!data.btnRow.querySelector('.fc2-card-btn-magnet') && sukebei.magnet) {
                                        data.btnRow.insertAdjacentHTML('beforeend', `
                                            <a href="${sukebei.magnet}" class="fc2-card-btn fc2-card-btn-magnet" title="Magnet (${sukebei.seed})">
                                                <i class="fa-solid fa-magnet"></i> 磁力
                                            </a>
                                        `);
                                    }
                                }
                            });
                        }
                    });
                }
            },

            async renderDetail() {
                if (document.getElementById('fc2-custom-panel')) return;

                const match = location.href.match(/articles\/(\d+)/);
                if (!match) return;
                const fc2code = match[1];

                if (getBaihuseEnabled()) {
                    setTimeout(() => this.applyBaihuseToAllVisible(false), 300);
                }

                let container = document.querySelector('.container') || document.querySelector('main');
                let h1 = document.querySelector('h1');
                let insertTarget = h1 ? h1.parentElement : container;

                if (!insertTarget || !insertTarget.parentNode) return;

                const panel = document.createElement('div');
                panel.id = 'fc2-custom-panel';
                panel.innerHTML = `
                    <div class="fc2-btn-row" id="fc2-btn-row">
                        <span style="color: #a5a5b5; font-size: 14px; display: flex; align-items: center;">
                            <i class="fa-solid fa-spinner fa-spin" style="margin-right: 8px;"></i> 正在撈取資料...
                        </span>
                    </div>
                    <div class="fc2-preview-grid" id="fc2-preview-grid"></div>
                `;
                insertTarget.parentNode.insertBefore(panel, insertTarget.nextSibling);

                await Promise.all([
                    API.getSukebeiBatch([fc2code]),
                    API.getBaihuse(fc2code)
                ]);

                const sukebei = seedCache.get(fc2code);

                const btnRow = document.getElementById('fc2-btn-row');
                btnRow.innerHTML = `
                    <a href="https://missav.ws/cn/fc2-ppv-${fc2code}" target="_blank" class="fc2-btn fc2-btn-missav">
                        <i class="fa-solid fa-globe"></i> MissAV
                    </a>
                    <a href="https://supjav.com/zh/?s=${fc2code}" target="_blank" class="fc2-btn fc2-btn-njav">
                        <i class="fa-solid fa-globe"></i> SupJav
                    </a>
                    <a href="https://sukebei.nyaa.si/?f=0&c=0_0&q=${fc2code}&s=seeders&o=desc" target="_blank" class="fc2-btn fc2-btn-sukebei">
                        <i class="fa-solid fa-magnifying-glass"></i> Sukebei
                    </a>
                `;

                if (sukebei) {
                    btnRow.innerHTML += `
                        <a href="${sukebei.magnet}" class="fc2-btn fc2-btn-magnet" title="Magnet">
                            <i class="fa-solid fa-magnet"></i> Magnet (${sukebei.seed})
                        </a>
                    `;
                }

                const grid = document.getElementById('fc2-preview-grid');
                let mediaHtml = '';

                // 使用当前选中域名再拉一次（上面 Promise.all 已按当前域名请求）
                const baihuse = await API.getBaihuse(fc2code);

                baihuse.videos.forEach(src => {
                    mediaHtml += `<video src="${src}" class="fc2-media" autoplay loop muted playsinline controls></video>`;
                });

                baihuse.images.forEach(src => {
                    mediaHtml += `<img src="${src}" class="fc2-media" loading="lazy" />`;
                });

                if (!mediaHtml) {
                    grid.innerHTML = `<div style="color: gray; padding: 20px; text-align: center; grid-column: 1 / -1;">暫無可用的預覽圖片或影片（当前数据源: ${getCoverDomain()}）</div>`;
                } else {
                    grid.innerHTML = mediaHtml;
                }
            },

            init() {
                ensureBaihuseToggle();
                this.renderList();
                if (location.href.includes('/articles/')) {
                    this.renderDetail();
                }
            }
        };

        let lastUrl = location.href;
        let renderTimeout;
        let isRendering = false;

        const observer = new MutationObserver(() => {
            if (location.href !== lastUrl) {
                lastUrl = location.href;
                const oldPanel = document.getElementById('fc2-custom-panel');
                if (oldPanel) oldPanel.remove();
                lastToggleRenderedState = null;
                lastDomainRendered = null;
                setTimeout(() => App.init(), 300);
            } else {
                clearTimeout(renderTimeout);
                renderTimeout = setTimeout(() => {
                    if (isRendering) return;
                    isRendering = true;
                    try {
                        App.renderList();
                    } finally {
                        isRendering = false;
                    }
                }, 300);
            }
        });

        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(() => App.init(), 500);
    }

    // =========================================================================
    // 5. 入口
    // =========================================================================
    if (isFC2CMADB) {
        runFC2CMADB();
    } else if (isMissAV) {
        runMissAV();
    } else if (isSupjav) {
        runSupjav();
    }
})();
