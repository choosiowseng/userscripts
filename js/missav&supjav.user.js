// ==UserScript==
// @name         MissAV&SupJav Tools
// @namespace    https://raw.githubusercontent.com/choosiowseng/userscripts/main/js/missav&supjav.user.js
// @version      2.2.24
// @description  MissAV&SupJav — 右上面板置顶压过站点菜单
// @author       MissAV&SupJav
// @license      MIT
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @match        https://missav.ws/*
// @match        https://missav.com/*
// @match        https://missav.live/*
// @match        https://missav.ai/*
// @match        https://missav123.com/*
// @match        https://thisav.com/*
// @match        *://missav.fans/*
// @match        *://missav.media/*
// @match        *://supjav.com/*
// @match        *://*.supjav.com/*
// @match        *://*.supremejav.com/*
// @match        *://lk1.supremejav.com/*
// @match        *://emturbovid.com/*
// @match        *://*.emturbovid.com/*
// @match        *://turbovidhls.com/*
// @match        *://*.turbovidhls.com/*
// @match        *://turboviplay.com/*
// @match        *://*.turboviplay.com/*
// @match        *://*.turbosplayer.com/*
// @match        *://streamtape.com/*
// @match        *://*.streamtape.com/*
// @match        *://streamtape.to/*
// @match        *://*.streamtape.to/*
// @match        *://streamtape.site/*
// @match        *://*.streamtape.site/*
// @match        *://*.tapecontent.net/*
// @match        *://voe.sx/*
// @match        *://*.voe.sx/*
// @match        *://*.voe-network.net/*
// @match        *://*.voeunblock.com/*
// @match        *://*.voeunbl0ck.com/*
// @match        *://*.evsishere.xyz/*
// @match        *://evsishere.xyz/*
// @match        *://*.vvaassjjav.xyz/*
// @match        *://vvaassjjav.xyz/*
// @match        *://dood.wf/*
// @match        *://*.dood.wf/*
// @match        *://doodstream.com/*
// @match        *://*.doodstream.com/*
// @match        *://vidoza.net/*
// @match        *://*.vidoza.net/*
// @match        *://*.streamsb.net/*
// @match        *://streamsb.net/*
// @match        *://fc2stream.tv/*
// @match        *://*.fc2stream.tv/*
// @grant        unsafeWindow
// @grant        GM_xmlhttpRequest
// @grant        GM_addStyle
// @grant        GM_openInTab
// @connect      javzimu.com
// @connect      xunlei.com
// @connect      subtitlecat.com
// @connect      geilijiasu.com
// @connect      v.geilijiasu.com
// @connect      cdn.jsdelivr.net
// @connect      *.jsdelivr.net
// @connect      api-shoulei-ssl.xunlei.com
// @connect      *
// @run-at       document-end
// @downloadURL  https://raw.githubusercontent.com/choosiowseng/userscripts/main/js/missav&supjav.user.js
// @updateURL    https://raw.githubusercontent.com/choosiowseng/userscripts/main/js/missav&supjav.user.js
// ==/UserScript==

(function () {
    'use strict';

    // ======================== 域名跳转（MissAV Ultimate Pro） ========================
    try {
        const _u = window.location.href;
        if (/^https:\/\/(missav|thisav)\.com/.test(_u)) {
            window.location.href = _u.replace('missav.com', 'missav.live').replace('thisav.com', 'missav.live');
            return;
        }
    } catch (_) {}

    // ======================== 站点 / 帧类型判断 ========================
    const MSG_NS = 'missav-supjav-sub-v1';
    const HOST_RE = /(^|\.)missav\.(ws|com|live|ai|123\.com|fans|media)$|(^|\.)thisav\.com$|(^|\.)supjav\.com$|(^|\.)supremejav\.com$/i;
    const PLAYER_HOST_RE = /(emturbovid|turbovidhls|turboviplay|turbovid|turbosplayer|turbo\.cr|streamtape|tapecontent|voe|evsishere|vvaassjjav|dood|doodstream|doodapi|ds2play|d0000d|d000d|vidoza|streamsb|fc2stream|mpsh\.ru|voe-network|voeunblock|voeunbl0ck|filemoon|mixdrop|luluvdo|lulustream|upstream|vidhide|streamwish)\./i;

    function isTopWindowSafe() {
        try { return window.self === window.top; } catch (_) { return false; }
    }
    function isTopWindow() {
        return isTopWindowSafe();
    }

    const INSTANCE_ID = (isTopWindowSafe() ? 'h-' : 'f-') + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36);
    let boundHostInstanceId = null;

    function isSupjavHost() {
        return /(^|\.)supjav\.com$|(^|\.)supremejav\.com$/i.test(location.hostname);
    }
    function isMissavHost() {
        return /(missav|thisav)/i.test(location.hostname);
    }
    function isPlayerHost() {
        return PLAYER_HOST_RE.test(location.hostname);
    }
    function isHostPage() {
        return isTopWindow() && HOST_RE.test(location.hostname);
    }

    function referrerLooksLikeHost() {
        try {
            return /supjav\.com|supremejav\.com|missav\.|thisav\.com/i.test(document.referrer || '');
        } catch (_) {
            return false;
        }
    }

    function pathLooksLikeEmbed() {
        const path = location.pathname || '';
        return /^\/[evfd]\/[a-z0-9_-]+\/?$/i.test(path) || /\/(embed|player|v|video)\//i.test(path);
    }

    function isTinyAdFrame() {
        try {
            const w = window.innerWidth || document.documentElement?.clientWidth || 0;
            const h = window.innerHeight || document.documentElement?.clientHeight || 0;
            if (w > 0 && h > 0 && (w < 150 || h < 100)) return true;
        } catch (_) {}
        return false;
    }

    function pageHasMainVideo() {
        try {
            const videos = document.querySelectorAll('video');
            for (const v of videos) {
                const cls = ((v.className && String(v.className)) || '') + ' ' + (v.id || '');
                if (/preview|thumb|poster|ad-/i.test(cls)) continue;
                const w = v.clientWidth || v.videoWidth || 0;
                const h = v.clientHeight || v.videoHeight || 0;
                if (w >= 120 || h >= 80 || (!w && !h && !isTinyAdFrame())) return true;
            }
        } catch (_) {}
        return false;
    }

    function shouldInitPlayerFrame() {
        if (isTopWindow()) return false;
        if (isTinyAdFrame()) return false;
        if (isPlayerHost()) return true;
        if (pathLooksLikeEmbed()) return true;
        if (pageHasMainVideo()) return true;
        try {
            if (window.top && window.top !== window && HOST_RE.test(window.top.location.hostname)) {
                return true;
            }
        } catch (_) {}
        return false;
    }

    function shouldInitRelayFrame() {
        if (isTopWindow()) return false;
        if (isTinyAdFrame()) return false;
        return true;
    }

    // ======================== 选服配置（仅 SupJav） ========================
    const SERVER_CONFIG = {
        defaultServerPriority: ['EVS', 'FST', 'DS', 'ST', 'VOE', 'VAS', 'LUC', 'STREAMTAPE', 'TV'],
        defaultServerPriorityVersion: 3,
        serverRetryInterval: 400,
        serverRetryMaxMs: 15000
    };

    const STORE = {
        subtitleOffset: 'subtitleOffset',
        subtitleStyle: 'subtitleStyle',
        serverPriority: 'supjavServerPriority',
        serverPriorityVersion: 'supjavServerPriorityVersion'
    };

    function persistServerPriority(list) {
        try {
            localStorage.setItem(STORE.serverPriority, JSON.stringify(list));
            localStorage.setItem(STORE.serverPriorityVersion, String(SERVER_CONFIG.defaultServerPriorityVersion));
        } catch (_) {}
    }

    function loadServerPriority() {
        try {
            const ver = parseInt(localStorage.getItem(STORE.serverPriorityVersion) || '0', 10);
            const raw = localStorage.getItem(STORE.serverPriority);
            if (raw && ver >= SERVER_CONFIG.defaultServerPriorityVersion) {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr) && arr.length) {
                    return arr.map(s => String(s).trim().toUpperCase()).filter(Boolean);
                }
            }
        } catch (_) {}
        const next = SERVER_CONFIG.defaultServerPriority.slice();
        persistServerPriority(next);
        return next;
    }

    let serverPriority = loadServerPriority();
    let serverSelectDone = false;

    // ======================== MissAV Ultimate Pro 增强配置 ========================
    const MV_STORE = {
        accelerationRate: 'missavAccelerationRate',
        skipTime: 'missavSkipTime',
        accelerateKey: 'missavAccelerateKey',
        forwardKey: 'missavForwardKey',
        backwardKey: 'missavBackwardKey',
        basePlaybackRate: 'missavBasePlaybackRate',
        volumePreset: 'missavVolumePreset',
        openVideoInNewTab: 'missavOpenVideoInNewTab'
    };
    let accelerationRate = parseFloat(localStorage.getItem(MV_STORE.accelerationRate)) || 3;
    let skipTime = parseFloat(localStorage.getItem(MV_STORE.skipTime)) || 5;
    let basePlaybackRate = parseFloat(localStorage.getItem(MV_STORE.basePlaybackRate)) || 1;
    let volumePresetRaw = localStorage.getItem(MV_STORE.volumePreset);
    let volumePreset = volumePresetRaw === null || Number.isNaN(parseFloat(volumePresetRaw)) ? null : Math.min(1, Math.max(0, parseFloat(volumePresetRaw)));
    let openVideoInNewTab = localStorage.getItem(MV_STORE.openVideoInNewTab) !== '0';
    let shortcutKeys = {
        accelerate: (localStorage.getItem(MV_STORE.accelerateKey) || 'z').toLowerCase(),
        forward: (localStorage.getItem(MV_STORE.forwardKey) || 'x').toLowerCase(),
        backward: (localStorage.getItem(MV_STORE.backwardKey) || 'c').toLowerCase()
    };
    let isAcceleratePressed = false;
    let missavPlayerEnhanced = false;
    let missavShortcutsBound = false;
    let missavAdObserverStarted = false;

    const RATE_PRESETS = [
        { value: 0.75, label: '0.75×' }, { value: 1, label: '1×' }, { value: 1.25, label: '1.25×' },
        { value: 1.5, label: '1.5×' }, { value: 1.75, label: '1.75×' }, { value: 2, label: '2×' }, { value: 3, label: '3×' }
    ];
    const VOLUME_PRESETS = [
        { value: 0, label: '静音' }, { value: 0.05, label: '5%' }, { value: 0.1, label: '10%' },
        { value: 0.25, label: '25%' }, { value: 0.5, label: '50%' }, { value: 0.75, label: '75%' }, { value: 1, label: '100%' }
    ];

    // ======================== MissAV Enhanced Assistant 整合配置 ========================
    const ENHANCED_CONFIG = {
        // 后台播放：1 = 切换标签不暂停（推荐）；0 = 浏览器默认
        autoPauseDisable: 1,
        // 自动播放
        autoPlay: true,
        // 自动播放是否静音（部分浏览器要求静音才能自动播放）
        autoMute: false,
        // 完整显示标题（取消省略号）
        fullTitle: true,
        // 女优名字悬停显示大图 + 资料
        actressHoverPreview: true,
        // 类型文字转成可点击链接
        genreToLink: true,
        // 自动点击「显示更多」
        autoClickShowMore: true,
        // 禁止页面强制 window.open
        blockWindowOpen: true,
        // 沉浸式主题色
        themeColor: true,
        // iPhone 横屏覆盖刘海
        viewportFitCover: false
    };

    // ======================== 字幕状态 ========================
    let subtitles = [];
    let originalSubtitleText = '';
    let currentSubtitle = null;
    let videoElement = null;
    let subtitleElement = null;
    let subtitlesEnabled = true;
    let subtitleOffset = 0;
    let activeSubtitleIndex = -1;

    const defaultSubtitleStyle = {
        size: 20,
        position: 60,
        color: '#ffffff',
        bgColor: '#000000',
        bgOpacity: 70,
        encoding: 'utf-8',
        minimized: false,
        panelOpacity: 80,
        listVisibleCount: 5,
        listDelayCues: 3
    };
    let subtitleStyle = { ...defaultSubtitleStyle };

    let searchCache = { keyword: '', source: '', results: [] };

    const MOVIE_ID_PATTERN = /[a-z0-9]+-[a-z0-9]+(-[a-z0-9]+)?/i;
    const MOVIE_PAGE_PATTERN = /^[a-z0-9]+-[a-z0-9]+(-[a-z0-9]+)*$/i;

    // 播放器命令相关
    let playerCommandSeq = 0;
    let lastHandledPlayerCommandId = '';
    let pendingPlayerCommands = [];
    const MAX_PENDING_CMDS = 8;
    let lastRateApplied = 1;
    let rateGuardTimer = null;
    let playPauseGuardTimer = null;
    let autoPlayDone = false;
    let gotInitialSubtitle = false;
    // SupJav：用户是否主动暂停（阻止选服/自动播放再次拉起）
    let supjavUserPaused = false;
    // 播放器帧内：用户希望暂停
    let playerUserWantsPaused = false;

    // ======================== 辅助函数 ========================
    function hexToRgba(hex, opacity) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }

    function clamp(v, min, max) {
        return Math.min(max, Math.max(min, v));
    }

    function gmFetch(url, options = {}) {
        const timeoutMs = options.timeout != null ? options.timeout : 15000;
        return new Promise((resolve, reject) => {
            let settled = false;
            const timer = setTimeout(() => {
                if (settled) return;
                settled = true;
                try { if (typeof req.abort === 'function') req.abort(); } catch (e) { /* ignore */ }
                reject(new Error(`请求超时 (${timeoutMs / 1000}s): ${url.split('?')[0]}`));
            }, timeoutMs);

            const done = (fn) => (arg) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                fn(arg);
            };

            const req = {
                method: options.method || 'GET',
                url: url,
                headers: options.headers || {},
                responseType: options.responseType || 'text',
                onload: done(resolve),
                onerror: done((err) => reject(err || new Error('网络请求失败'))),
                ontimeout: done(() => reject(new Error('请求超时')))
            };
            if (options.anonymous === false) {
                req.anonymous = false;
            }
            if (options.data) {
                req.data = options.data;
            }
            if (timeoutMs) {
                req.timeout = timeoutMs;
            }
            GM_xmlhttpRequest(req);
        });
    }

    async function gmFetchWithRetry(url, options = {}, maxRetries = 3) {
        let lastError = null;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            const response = await gmFetch(url, options);
            if (response.status === 429) {
                const waitSec = Math.min(2 ** attempt + 1, 10);
                console.warn(`HTTP 429，${waitSec}s 后重试 (${attempt + 1}/${maxRetries})...`);
                showStatus('subtitle-status', `请求过快(429)，${waitSec}s 后重试...`, 'warning');
                await new Promise(r => setTimeout(r, waitSec * 1000));
                lastError = new Error('HTTP 429');
                continue;
            }
            return response;
        }
        throw lastError || new Error('HTTP 429');
    }

    async function gmFetchText(url, encoding = 'utf-8') {
        const isJavzimu = url.includes('javzimu.com');
        const options = {
            responseType: 'arraybuffer',
            anonymous: isJavzimu ? false : undefined,
            headers: isJavzimu ? {
                'Accept': '*/*',
                'Referer': 'https://javzimu.com/',
                'Origin': 'https://javzimu.com',
                'User-Agent': navigator.userAgent
            } : {}
        };

        const response = isJavzimu
            ? await gmFetchWithRetry(url, options, 3)
            : await gmFetch(url, options);

        if (response.status !== 200) {
            if (response.status === 429) {
                throw new Error('HTTP 429（请求过于频繁，请稍等几秒再点加载）');
            }
            throw new Error(`HTTP ${response.status}`);
        }

        const buffer = response.response;
        let text = '';
        const decoderOpts = { fatal: false };

        if (encoding !== 'auto') {
            try {
                text = new TextDecoder(encoding, decoderOpts).decode(buffer);
                return text;
            } catch (e) {
                console.warn(`指定编码 ${encoding} 解码失败，回退到自动检测:`, e);
            }
        }

        const utf8Decoder = new TextDecoder('utf-8', decoderOpts);
        text = utf8Decoder.decode(buffer);

        if (text.includes('\uFFFD')) {
            console.log('检测到 UTF-8 解码异常，尝试 GBK...');
            try {
                const gbkDecoder = new TextDecoder('gbk', decoderOpts);
                text = gbkDecoder.decode(buffer);
            } catch (e) {
                console.error('GBK 解码也失败了:', e);
            }
        }
        return text;
    }

    const statusColors = {
        success: '#4CAF50',
        error: '#f44336',
        warning: '#ff9800',
        info: '#2196F3',
        loading: '#FFC107'
    };

    function showStatus(elementId, message, type = 'info') {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.textContent = message;
        el.style.color = statusColors[type] || '#aaa';
    }

    function positionToastWrap(wrap) {
        if (!wrap) return;
        // 优先贴在快进快退栏上方（播放器与控制栏之间）
        const bar = document.getElementById('sj-seek-bar') || document.getElementById('mv-seek-bar');
        if (bar && bar.getBoundingClientRect) {
            const r = bar.getBoundingClientRect();
            if (r.width > 40 && r.top > 20) {
                const left = r.left + r.width / 2;
                const top = Math.max(8, r.top - 6);
                wrap.style.left = left + 'px';
                wrap.style.top = top + 'px';
                wrap.style.right = 'auto';
                wrap.style.bottom = 'auto';
                wrap.style.transform = 'translate(-50%, -100%)';
                return;
            }
        }
        // 找不到控制栏时：屏幕水平居中、偏上
        wrap.style.left = '50%';
        wrap.style.top = '18%';
        wrap.style.right = 'auto';
        wrap.style.bottom = 'auto';
        wrap.style.transform = 'translate(-50%, 0)';
    }

    function toast(message) {
        if (!isHostPage()) return;
        let wrap = document.querySelector('.sj-toast-wrap');
        if (!wrap) {
            wrap = document.createElement('div');
            wrap.className = 'sj-toast-wrap';
            wrap.style.cssText = 'position:fixed;z-index:2147483647;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;';
            document.body.appendChild(wrap);
        }
        positionToastWrap(wrap);
        const el = document.createElement('div');
        el.className = 'sj-toast';
        el.style.cssText = 'max-width:min(280px,80vw);padding:6px 12px;border-radius:8px;background:rgba(13,17,24,.88);border:1px solid rgba(255,255,255,.1);color:#eee;font-size:12px;line-height:1.35;box-shadow:0 2px 10px rgba(0,0,0,.25);';
        el.textContent = message;
        wrap.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(-4px)';
            el.style.transition = '.15s ease';
            setTimeout(() => el.remove(), 180);
        }, 1800);
    }

    // ======================== 宿主页样式（仅顶层） ========================
    if (isHostPage()) {
        GM_addStyle(`
            #subtitle-loader-panel {
                position: fixed;
                top: 8px;
                right: 12px;
                background: rgba(0, 0, 0, 0.9);
                padding: 12px;
                border-radius: 10px;
                z-index: 2147483647;
                color: white;
                font-family: Arial, sans-serif;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
                min-width: 280px;
                max-width: 320px;
                /* 小分辨率：整面板不超过视口，内容区可滚动 */
                max-height: calc(100vh - 24px);
                display: flex;
                flex-direction: column;
                overflow: hidden;
                backdrop-filter: blur(10px);
                box-sizing: border-box;
                pointer-events: auto;
            }
            #subtitle-loader-panel h3,
            #subtitle-loader-header {
                margin: 0 0 8px 0;
                font-size: 16px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                flex-shrink: 0;
                cursor: move;
                user-select: none;
                -webkit-user-select: none;
                pointer-events: auto;
                gap: 8px;
            }
            #subtitle-loader-header .loader-title {
                flex: 1;
                font-weight: bold;
            }
            #subtitle-loader-panel .panel-content {
                flex: 1 1 auto;
                min-height: 0;
                overflow-x: hidden;
                overflow-y: auto;
                padding-right: 2px;
                scrollbar-width: thin;
                scrollbar-color: #555 #222;
            }
            #subtitle-loader-panel .panel-content::-webkit-scrollbar { width: 6px; }
            #subtitle-loader-panel .panel-content::-webkit-scrollbar-thumb {
                background: #555; border-radius: 3px;
            }
            /* 设置区块展开时内部也可滚，避免单块撑爆 */
            #subtitle-loader-panel details[open] > div {
                max-height: min(42vh, 320px);
                overflow-y: auto;
                overflow-x: hidden;
                scrollbar-width: thin;
                scrollbar-color: #555 #222;
            }
            #subtitle-loader-panel input {
                width: 100%;
                padding: 8px;
                margin-bottom: 10px;
                border: 1px solid #555;
                border-radius: 5px;
                background: #222;
                color: white;
                box-sizing: border-box;
            }
            #subtitle-loader-panel button {
                padding: 8px 15px;
                margin-right: 5px;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-weight: bold;
                transition: all 0.3s;
            }
            #subtitle-load-btn { background: #4CAF50; color: white; }
            #subtitle-load-btn:hover { background: #45a049; }
            #subtitle-clear-btn { background: #f44336; color: white; }
            #subtitle-clear-btn:hover { background: #da190b; }
            #subtitle-toggle-btn { background: #2196F3; color: white; padding: 5px 10px; font-size: 12px; }
            #subtitle-toggle-btn:hover { background: #0b7dda; }
            #subtitle-minimize-btn {
                background: none !important; border: none !important; color: white !important;
                font-size: 20px !important; font-weight: bold !important;
                cursor: pointer !important; padding: 0 !important; margin: 0 !important;
                width: 28px !important; height: 28px !important; line-height: 28px !important;
                pointer-events: auto !important; flex-shrink: 0;
            }
            #subtitle-loader-panel.minimized {
                min-width: auto;
                max-height: none;
                width: auto;
                padding: 8px 10px;
            }
            #subtitle-loader-panel.minimized .panel-content {
                display: none !important;
                height: 0 !important;
                overflow: hidden !important;
            }
            #subtitle-loader-panel.minimized h3,
            #subtitle-loader-panel.minimized #subtitle-loader-header { margin: 0; }
            .subtitle-overlay {
                position: absolute;
                bottom: 60px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(0, 0, 0, 0.7);
                color: white;
                padding: 8px 20px;
                border-radius: 5px;
                font-size: 20px;
                font-weight: bold;
                text-align: center;
                max-width: 80%;
                line-height: 1.4;
                z-index: 9999;
                pointer-events: none;
                text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
                white-space: pre-wrap;
            }
            #subtitle-status { font-size: 12px; color: #aaa; margin-top: 5px; }
            #subtitle-settings { margin-top: 10px; padding-top: 10px; border-top: 1px solid #555; }
            #subtitle-settings label { display: block; margin-bottom: 5px; font-size: 12px; }
            #subtitle-settings input[type="number"],
            #subtitle-settings input[type="range"] { width: 100%; margin-bottom: 5px; }

            /* 右下角独立字幕列表面板 */
            #subtitle-list-panel {
                position: fixed;
                right: 16px;
                bottom: 16px;
                width: 340px;
                max-width: calc(100vw - 24px);
                max-height: min(70vh, 560px);
                display: flex;
                flex-direction: column;
                background: rgba(10, 12, 18, 0.94);
                border: 1px solid rgba(255,255,255,0.12);
                border-radius: 14px;
                box-shadow: 0 12px 36px rgba(0,0,0,.45);
                z-index: 99998;
                color: #fff;
                font-family: Arial, sans-serif;
                overflow: hidden;
                backdrop-filter: blur(12px);
                --sub-list-row-h: 40px;
                --sub-list-visible: 5;
            }
            #subtitle-list-panel.minimized {
                max-height: none;
            }
            #subtitle-list-panel.minimized .sub-list-body {
                display: none;
            }
            #subtitle-list-panel.hidden-empty {
                display: none;
            }
            #subtitle-list-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 10px 12px;
                background: rgba(255,255,255,0.04);
                border-bottom: 1px solid rgba(255,255,255,0.08);
                cursor: move;
                user-select: none;
                flex-shrink: 0;
            }
            #subtitle-list-header .sub-list-title {
                font-size: 13px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            #subtitle-list-count {
                font-size: 11px;
                color: #7c9cff;
                font-weight: 700;
                background: rgba(124,156,255,0.15);
                padding: 2px 8px;
                border-radius: 999px;
            }
            #subtitle-list-header-actions {
                display: flex;
                align-items: center;
                gap: 4px;
            }
            #subtitle-list-header-actions button {
                height: 26px;
                min-width: 26px;
                padding: 0 8px;
                border: none;
                border-radius: 6px;
                background: rgba(255,255,255,0.08);
                color: #fff;
                font-size: 12px;
                cursor: pointer;
            }
            #subtitle-list-header-actions button:hover {
                background: rgba(124,156,255,0.28);
            }
            .sub-list-body {
                display: flex;
                flex-direction: column;
                min-height: 0;
                flex: 1;
                padding: 8px 10px 10px;
            }
            #subtitle-list-toolbar {
                display: flex;
                gap: 6px;
                margin-bottom: 8px;
                align-items: center;
                flex-shrink: 0;
            }
            #subtitle-list-filter {
                flex: 1;
                height: 28px;
                padding: 0 8px;
                box-sizing: border-box;
                background: #222;
                color: #fff;
                border: 1px solid #333;
                border-radius: 6px;
                font-size: 11px;
            }
            #subtitle-list-follow-btn {
                height: 28px;
                padding: 0 10px;
                border: none;
                border-radius: 6px;
                background: rgba(76, 175, 80, 0.35);
                color: #fff;
                font-size: 11px;
                cursor: pointer;
                white-space: nowrap;
            }
            #subtitle-list-follow-btn:hover {
                background: rgba(76, 175, 80, 0.55);
            }
            #subtitle-list-follow-btn.paused {
                background: #555;
            }
            #subtitle-list-follow-btn.paused:hover {
                background: rgba(124,156,255,0.35);
            }
            #subtitle-list-delay-wrap {
                display: inline-flex;
                align-items: center;
                gap: 2px;
                height: 28px;
                flex-shrink: 0;
            }
            #subtitle-list-delay-wrap span {
                font-size: 10px;
                color: #888;
                white-space: nowrap;
            }
            #subtitle-list-delay-wrap button {
                width: 24px;
                height: 24px;
                padding: 0;
                border: none;
                border-radius: 4px;
                background: #444;
                color: #fff;
                font-size: 14px;
                cursor: pointer;
                line-height: 1;
            }
            #subtitle-list-delay-wrap button:hover {
                background: rgba(124,156,255,0.35);
            }
            #subtitle-list-delay-val {
                min-width: 16px;
                text-align: center;
                font-size: 12px;
                font-weight: 700;
                color: #7c9cff;
            }
            #subtitle-list {
                flex: 0 0 auto;
                /* 高度由 applyListVisibleCount 按可见条数写成 px，默认约 5 行 */
                height: 200px;
                max-height: none;
                overflow-y: auto;
                overflow-x: hidden;
                background: rgba(0,0,0,0.35);
                border-radius: 8px;
                border: 1px solid #2a2a2a;
                scrollbar-width: thin;
                scrollbar-color: #555 #222;
            }
            #subtitle-list::-webkit-scrollbar { width: 6px; }
            #subtitle-list::-webkit-scrollbar-thumb { background: #555; border-radius: 3px; }
            .sub-list-item {
                display: grid;
                grid-template-columns: 72px 1fr;
                gap: 8px;
                padding: 7px 10px;
                font-size: 11px;
                line-height: 1.35;
                border-bottom: 1px solid #2a2a2a;
                cursor: pointer;
                color: #ccc;
            }
            .sub-list-item:hover { background: rgba(124, 156, 255, 0.12); color: #fff; }
            /* 延迟跟随焦点：只用于滚动定位，不显示颜色 */
            /* 播放器真实当前句 */
            .sub-list-item.playing {
                background: rgba(255, 193, 7, 0.18);
                color: #fff;
                box-shadow: inset 0 0 0 1px rgba(255, 193, 7, 0.35);
            }
            .sub-list-item.selected {
                background: rgba(124, 156, 255, 0.28);
                color: #fff;
                border-left: 3px solid #7c9cff;
                padding-left: 7px;
            }
            .sub-list-time {
                color: #7c9cff;
                font-variant-numeric: tabular-nums;
                font-weight: 700;
                white-space: nowrap;
            }
            .sub-list-item.playing .sub-list-time { color: #ffc107; }
            .sub-list-text {
                overflow: hidden;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                word-break: break-word;
            }
            .sub-list-empty {
                padding: 20px 10px;
                text-align: center;
                color: #666;
                font-size: 11px;
            }
            .sub-list-hint {
                margin-top: 6px;
                font-size: 10px;
                color: #666;
                text-align: center;
                flex-shrink: 0;
            }

            /* Seek Bar (SupJav + MissAV) */
            #sj-seek-bar, #mv-seek-bar {
                width: 100%; margin: 8px 0 12px; box-sizing: border-box;
                position: relative; z-index: 50;
            }
            #sj-seek-bar .sj-seek-inner, #mv-seek-bar .sj-seek-inner {
                display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
                padding: 10px 12px; border-radius: 14px;
                background: rgba(12, 14, 18, 0.92); border: 1px solid rgba(255,255,255,0.08);
            }
            #sj-seek-bar .sj-seek-group, #mv-seek-bar .sj-seek-group {
                display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
            }
            #sj-seek-bar .sj-seek-mid, #mv-seek-bar .sj-seek-mid {
                justify-content: center; flex: 1; min-width: 140px;
            }
            #sj-seek-bar .sj-seek-btn, #mv-seek-bar .sj-seek-btn {
                height: 34px; min-width: 56px; padding: 0 12px; border-radius: 999px;
                border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.06);
                color: rgba(255,255,255,0.95); font-size: 13px; font-weight: 700; cursor: pointer; white-space: nowrap;
            }
            #sj-seek-bar .sj-seek-btn:hover, #mv-seek-bar .sj-seek-btn:hover {
                background: rgba(124, 156, 255, 0.22); border-color: rgba(124, 156, 255, 0.35);
            }
            #sj-seek-bar .sj-rate-wrap, #mv-seek-bar .sj-rate-wrap {
                position: relative; display: inline-flex; align-items: center;
            }
            #sj-seek-bar .sj-rate-btn, #mv-seek-bar .sj-rate-btn {
                height: 34px; min-width: 72px; padding: 0 12px; border-radius: 999px;
                border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.06);
                color: rgba(255,255,255,0.95); font-size: 13px; font-weight: 700; cursor: pointer;
            }
            #sj-seek-bar .sj-rate-btn:hover, #mv-seek-bar .sj-rate-btn:hover {
                background: rgba(124, 156, 255, 0.22); border-color: rgba(124, 156, 255, 0.35);
            }
            #sj-seek-bar .sj-rate-menu, #mv-seek-bar .sj-rate-menu {
                display: none; position: absolute; left: 50%; bottom: calc(100% + 8px); transform: translateX(-50%);
                min-width: 100px; padding: 6px; border-radius: 14px;
                background: rgba(18, 20, 28, 0.96); border: 1px solid rgba(255,255,255,0.12);
                box-shadow: 0 12px 32px rgba(0,0,0,.45); z-index: 20;
            }
            #sj-seek-bar .sj-rate-menu.open, #mv-seek-bar .sj-rate-menu.open { display: block; }
            #sj-seek-bar .sj-rate-item, #mv-seek-bar .sj-rate-item {
                display: flex; align-items: center; justify-content: space-between; width: 100%; height: 34px;
                padding: 0 12px; border: none; border-radius: 10px; background: transparent;
                color: #fff; font-size: 13px; font-weight: 600; cursor: pointer;
            }
            #sj-seek-bar .sj-rate-item:hover, #mv-seek-bar .sj-rate-item:hover { background: rgba(255,255,255,0.08); }
            #sj-seek-bar .sj-rate-item.active, #mv-seek-bar .sj-rate-item.active { background: rgba(90, 110, 200, 0.55); }

            .sj-toast-wrap {
                position: fixed;
                z-index: 2147483647;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 6px;
                pointer-events: none;
            }
            .sj-toast {
                max-width: min(280px, 80vw); padding: 6px 12px; border-radius: 8px;
                background: rgba(13,17,24,.88); border: 1px solid rgba(255,255,255,.1);
                color: #eee; font-size: 12px; line-height: 1.35;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
            }

            /* MissAV Ultimate Pro 去广告 */
            .ads, .ad, .advertisement, .banner, .popup, .popunder, .floating-ad, .video-ad,
            .sticky-ad, .right-bottom-ad, .bottom-ad, .top-ad, .ts-outstream-video,
            [id*="ad_"], [id^="ad-"], [class*=" ad-"], [class^="ad-"], [class~="ads"],
            [class^="ads-"], [class*=" ads-"], [id^="ads-"], [id*="_ads"],
            [class^="popup"], [class*=" popup"], [class^="banner"], [class*=" banner"],
            [class^="sponsor"], [class*=" sponsor"] {
                display: none !important; visibility: hidden !important; opacity: 0 !important; pointer-events: none !important;
            }
            iframe[src*="myavlive" i], iframe[src*="wy2026" i], iframe[src*="mavrtracktor" i],
            iframe[src*="snaptrckr" i], iframe[src*="mayzaent" i], iframe[src*="smartpop" i],
            iframe[src*="exoclick" i], iframe[src*="juicyads" i], iframe[src*="trafficjunky" i],
            iframe[src*="popads" i], iframe[src*="doubleclick" i], iframe[src*="googlesyndication" i] {
                display: none !important; visibility: hidden !important; opacity: 0 !important; pointer-events: none !important;
            }
            div:has(> .mx-auto > iframe[src*="myavlive" i]),
            div:has(> .mx-auto > iframe[src*="wy2026" i]),
            div:has(> .mx-auto > iframe[src*="mavrtracktor" i]),
            div.mx-auto:has(> iframe[src*="myavlive" i]),
            div.mx-auto:has(> iframe[src*="wy2026" i]) {
                display: none !important; height: 0 !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important;
            }
            #video, #video video, #video iframe, #video .plyr, #video .plyr__video-wrapper, .plyr, .plyr__video-wrapper, video.player {
                visibility: visible !important; opacity: 1 !important;
            }

            /* MissAV 播放器控制条增强 */
            .mv-ios-cluster {
                display: inline-flex; align-items: center; gap: 4px; height: 36px; padding: 2px; margin: 0 6px;
                border-radius: 999px; background: rgba(12, 14, 18, .36); border: 1px solid rgba(255,255,255,.08);
                backdrop-filter: blur(10px) saturate(120%);
            }
            .mv-quick-control { position: relative; display: inline-block; --mv-control-accent: 124, 156, 255; }
            .mv-quick-control[data-kind="volume"] { --mv-control-accent: 61, 220, 151; }
            .mv-quick-trigger {
                display: inline-flex; align-items: center; justify-content: center; gap: 6px;
                height: 32px; min-width: 74px; padding: 0 10px; border-radius: 999px;
                border: 1px solid rgba(var(--mv-control-accent), .32); color: #fff;
                background: rgba(255,255,255,.075); cursor: pointer; font-size: 12px; white-space: nowrap;
            }
            .mv-quick-trigger:hover, .mv-quick-control.open .mv-quick-trigger {
                border-color: rgba(var(--mv-control-accent), .62); background: rgba(var(--mv-control-accent), .18);
            }
            .mv-quick-label { color: rgba(255,255,255,.68); font-weight: 700; }
            .mv-quick-value { color: #fff; font-weight: 850; }
            .mv-quick-menu {
                display: none; position: absolute; left: 50%; bottom: calc(100% + 8px); transform: translateX(-50%);
                z-index: 2147483200; min-width: 112px; padding: 6px; border-radius: 12px;
                border: 1px solid rgba(255,255,255,.10); background: rgba(13, 15, 20, .96);
                box-shadow: 0 18px 36px rgba(0,0,0,.42);
            }
            .mv-quick-control.open .mv-quick-menu { display: block; }
            .mv-quick-option {
                width: 100%; height: 28px; display: flex; align-items: center; justify-content: space-between;
                padding: 0 9px; border: 0; border-radius: 8px; color: rgba(255,255,255,.82);
                background: transparent; font-size: 12px; font-weight: 760; cursor: pointer;
            }
            .mv-quick-option:hover { background: rgba(255,255,255,.08); color: #fff; }
            .mv-quick-option.active { background: rgba(var(--mv-control-accent), .22); color: #fff; }
            #btnControl {
                position: fixed; top: 50%; right: 12px; transform: translateY(-50%); z-index: 1000;
                width: 52px; height: 52px; border-radius: 18px; border: 1px solid rgba(255,255,255,.12);
                background: linear-gradient(180deg, rgba(255,255,255,.15), rgba(255,255,255,.06));
                backdrop-filter: blur(18px); color: #fff; font-size: 22px; cursor: pointer;
            }
            #btnControl:hover { transform: translateY(-50%) scale(1.05); }
        `);
    }

    // ======================== 字幕面板 ========================
    /** 右上面板置顶：压过 MissAV/SupJav 站点菜单与搜索栏 */
    function placeControlPanelOnTop(panel) {
        if (!panel) panel = document.getElementById('subtitle-loader-panel');
        if (!panel) return;
        try {
            // 挪到 body 末尾，减少被同级元素盖住的概率
            if (panel.parentElement === document.body) {
                document.body.appendChild(panel);
            }
        } catch (_) {}
        panel.style.setProperty('position', 'fixed', 'important');
        panel.style.setProperty('z-index', '2147483647', 'important');
        panel.style.setProperty('pointer-events', 'auto', 'important');
        // 未手动拖过时贴在最上方
        if (!panel.dataset.userMoved) {
            panel.style.setProperty('top', '8px', 'important');
            panel.style.setProperty('right', '12px', 'important');
            panel.style.setProperty('left', 'auto', 'important');
            panel.style.setProperty('bottom', 'auto', 'important');
        }
        // 探测站点 fixed 顶栏，尽量让面板 z-index 更高（数值已近上限）
        try {
            let maxZ = 2147483647;
            document.querySelectorAll('header, nav, [class*="header" i], [class*="navbar" i], [class*="nav-bar" i]').forEach((el) => {
                if (!(el instanceof HTMLElement)) return;
                const st = getComputedStyle(el);
                if (st.position !== 'fixed' && st.position !== 'sticky') return;
                const z = parseInt(st.zIndex, 10);
                if (Number.isFinite(z) && z >= maxZ) {
                    // 无法再升高 z-index 时，保持置顶坐标即可
                }
            });
        } catch (_) {}
    }

    /**
     * 右上角面板拖动/收缩 —— 完全仿照右下角列表面板的绑定方式。
     * 每次调用都会 clone 按钮/标题以清掉失效监听，再重新绑定。
     */
    function bindControlPanelChrome(panel) {
        if (!panel) panel = document.getElementById('subtitle-loader-panel');
        if (!panel || !document.contains(panel)) return;

        placeControlPanelOnTop(panel);

        // 确保 header 结构存在
        let header = panel.querySelector('#subtitle-loader-header');
        if (!header) {
            const oldH3 = panel.querySelector('h3');
            header = document.createElement('div');
            header.id = 'subtitle-loader-header';
            header.innerHTML =
                '<span class="loader-title">🎬 字幕</span>' +
                '<button type="button" id="subtitle-minimize-btn" title="最小化">−</button>';
            if (oldH3) oldH3.replaceWith(header);
            else panel.insertBefore(header, panel.firstChild);
        }

        // 重建 header，清掉所有旧监听
        const freshHeader = document.createElement('div');
        freshHeader.id = 'subtitle-loader-header';
        freshHeader.innerHTML =
            '<span class="loader-title">🎬 字幕</span>' +
            '<button type="button" id="subtitle-minimize-btn" title="最小化">−</button>';
        header.replaceWith(freshHeader);
        header = freshHeader;
        header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;' +
            'cursor:move;user-select:none;-webkit-user-select:none;pointer-events:auto;margin:0 0 8px 0;flex-shrink:0;';

        const minBtn = header.querySelector('#subtitle-minimize-btn');
        minBtn.style.cssText = 'pointer-events:auto!important;cursor:pointer;z-index:10;position:relative;' +
            'background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);color:#fff;' +
            'font-size:18px;font-weight:bold;width:30px;height:30px;line-height:28px;padding:0;' +
            'margin:0;border-radius:6px;flex-shrink:0;';
        minBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleMinimize();
        });

        const startPanelDrag = (e) => {
            if (e.button !== 0) return;
            if (e.target && e.target.closest && e.target.closest('button, input, select, textarea, a, #subtitle-minimize-btn')) return;
            const rect = panel.getBoundingClientRect();
            panel.dataset.userMoved = '1';
            panel._mvDrag = {
                startX: e.clientX,
                startY: e.clientY,
                initLeft: rect.left,
                initTop: rect.top
            };
            panel.style.setProperty('right', 'auto', 'important');
            panel.style.setProperty('bottom', 'auto', 'important');
            panel.style.setProperty('left', rect.left + 'px', 'important');
            panel.style.setProperty('top', rect.top + 'px', 'important');
            e.preventDefault();
        };
        header.addEventListener('mousedown', startPanelDrag);

        // 左下角拖动手柄（顶栏被盖住时仍可拖）
        let grip = panel.querySelector('#subtitle-loader-drag-grip');
        if (!grip) {
            grip = document.createElement('div');
            grip.id = 'subtitle-loader-drag-grip';
            panel.appendChild(grip);
        }
        grip.title = '拖动面板';
        grip.style.cssText = [
            'position:absolute',
            'left:2px',
            'bottom:2px',
            'width:12px',
            'height:12px',
            'border-radius:3px',
            'cursor:move',
            'z-index:20',
            'pointer-events:auto',
            'background:rgba(255,255,255,.12)',
            'border:1px solid rgba(255,255,255,.18)',
            'display:flex',
            'align-items:center',
            'justify-content:center',
            'font-size:8px',
            'line-height:1',
            'color:rgba(255,255,255,.7)',
            'user-select:none',
            'opacity:0.75'
        ].join(';');
        grip.textContent = '⋮';
        grip.onmousedown = startPanelDrag;

        if (!panel._mvDragDocBound) {
            panel._mvDragDocBound = true;
            document.addEventListener('mousemove', (e) => {
                const d = panel._mvDrag;
                if (!d) return;
                const nx = d.initLeft + (e.clientX - d.startX);
                const ny = d.initTop + (e.clientY - d.startY);
                panel.style.setProperty('left', Math.max(0, Math.min(window.innerWidth - 80, nx)) + 'px', 'important');
                panel.style.setProperty('top', Math.max(0, Math.min(window.innerHeight - 40, ny)) + 'px', 'important');
            });
            document.addEventListener('mouseup', () => { panel._mvDrag = null; });
        }

        // 面板需要 relative，左下角手柄才能贴边
        if (getComputedStyle(panel).position === 'fixed') {
            /* fixed 下 absolute 相对面板即可 */
        }
        panel.style.setProperty('position', 'fixed', 'important');

        applyMinimizedState(panel, !!(subtitleStyle && subtitleStyle.minimized));
    }

    function applyMinimizedState(panel, isMinimized) {
        if (!panel) return;
        const content = panel.querySelector('.panel-content');
        const btn = panel.querySelector('#subtitle-minimize-btn');
        if (isMinimized) {
            panel.classList.add('minimized');
            if (content) {
                content.style.setProperty('display', 'none', 'important');
                content.style.setProperty('height', '0', 'important');
                content.style.setProperty('overflow', 'hidden', 'important');
            }
            panel.style.setProperty('max-height', 'none', 'important');
            if (btn) {
                btn.textContent = '+';
                btn.title = '展开';
            }
        } else {
            panel.classList.remove('minimized');
            if (content) {
                content.style.removeProperty('display');
                content.style.removeProperty('height');
                content.style.removeProperty('overflow');
            }
            panel.style.removeProperty('max-height');
            if (btn) {
                btn.textContent = '−';
                btn.title = '最小化';
            }
        }
    }

    function createControlPanel() {
        let panel = document.getElementById('subtitle-loader-panel');
        if (panel) {
            // 已存在时仍确保拖动/收缩可用（SPA 重入或中途绑定失败）
            bindControlPanelChrome(panel);
            return;
        }

        panel = document.createElement('div');
        panel.id = 'subtitle-loader-panel';
        panel.innerHTML = `
            <div id="subtitle-loader-header">
                <span class="loader-title">🎬 字幕</span>
                <button type="button" id="subtitle-minimize-btn" title="最小化">−</button>
            </div>
            <div class="panel-content">
                <div style="display: flex; gap: 5px; margin-bottom: 8px; align-items: stretch;">
                    <select id="subtitle-source" style="padding: 0 8px; background: #333; color: #aaa; border: none; border-radius: 4px; font-size: 11px; height: 32px; -webkit-appearance: none; appearance: none;">
                        <option value="subtitlecat" selected>subtitlecat</option>
                        <option value="xunlei">迅雷</option>
                        <option value="javzimu">javzimu</option>
                    </select>
                    <input type="text" id="auto-search-keyword" placeholder="番号 (如 MIAA-723)" style="flex: 1; padding: 0 10px; background: #333; color: white; border: none; border-radius: 4px; height: 32px; box-sizing: border-box;" />
                    <button id="auto-search-btn" style="padding: 0 12px; background: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; height: 32px;">搜索</button>
                </div>
                <div id="search-status" style="font-size: 11px; color: #888; margin-bottom: 8px;">自动识别中...</div>
                <div id="search-results" style="display: none; max-height: 150px; overflow-y: auto; overflow-x: hidden; margin-bottom: 8px; background: #222; border-radius: 4px; padding: 4px; max-width: 100%; box-sizing: border-box;"></div>
                <div id="javzimu-captcha-box" style="display: none; margin-bottom: 8px; padding: 8px; background: #222; border-radius: 4px; border: 1px solid #555;">
                    <div style="font-size: 11px; color: #ff9800; margin-bottom: 6px;">javzimu 需要验证码 <span id="javzimu-ocr-status" style="color:#888;"></span></div>
                    <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 6px;">
                        <img id="javzimu-captcha-img" alt="验证码" style="height: 40px; background: #fff; border-radius: 3px; cursor: pointer;" title="点击刷新" />
                        <button id="javzimu-captcha-refresh" style="padding: 4px 8px; background: #555; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 11px;">刷新</button>
                        <button id="javzimu-captcha-ocr" style="padding: 4px 8px; background: #9C27B0; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 11px;">OCR识别</button>
                    </div>
                    <div style="display: flex; gap: 5px;">
                        <input type="text" id="javzimu-captcha-input" placeholder="输入验证码" style="flex: 1; padding: 6px; background: #333; color: white; border: none; border-radius: 4px; height: 28px; box-sizing: border-box;" />
                        <button id="javzimu-captcha-submit" style="padding: 0 12px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; height: 28px;">提交</button>
                    </div>
                    <label style="display:flex;align-items:center;gap:4px;margin-top:6px;font-size:11px;color:#aaa;cursor:pointer;">
                        <input type="checkbox" id="javzimu-ocr-auto" checked style="margin:0;" />
                        自动 OCR 并提交
                    </label>
                </div>

                <div style="display: flex; gap: 5px; margin-bottom: 10px;">
                    <button id="subtitle-toggle-btn" style="flex: 1; padding: 6px; background: #444; color: white; border: none; border-radius: 4px; cursor: pointer;">👁 显示/隐藏</button>
                    <button id="subtitle-clear-btn" style="flex: 1; padding: 6px; background: #444; color: white; border: none; border-radius: 4px; cursor: pointer;">🗑 清除</button>
                </div>

                <div style="display: flex; gap: 5px; margin-bottom: 10px;">
                    <button id="subtitle-local-btn" style="flex: 1; padding: 6px; background: #673AB7; color: white; border: none; border-radius: 4px; cursor: pointer;">📂 本地SRT</button>
                    ${isSupjavHost() ? `<button id="subtitle-reselect-server" style="flex: 1; padding: 6px; background: #FF9800; color: white; border: none; border-radius: 4px; cursor: pointer;">🔄 重新选服</button>` : ''}
                </div>
                <input type="file" id="subtitle-file-input" accept=".srt,.vtt" style="display:none;" />

                ${isSupjavHost() ? `
                <details style="margin-bottom: 8px;">
                    <summary style="cursor: pointer; font-size: 12px; color: #aaa;">🖧 服务器优先级</summary>
                    <div style="margin-top: 8px; padding: 8px; background: #222; border-radius: 4px;">
                        <div style="font-size: 11px; color: #888; margin-bottom: 6px;">逗号分隔，靠前优先</div>
                        <input type="text" id="server-priority-input" placeholder="EVS,FST,DS,ST,VOE,VAS,LUC..." style="width:100%;padding:6px;background:#333;color:white;border:none;border-radius:4px;box-sizing:border-box;margin-bottom:6px;" />
                        <div style="display:flex;gap:5px;">
                            <button id="server-priority-save" style="flex:1;padding:6px;background:#4CAF50;color:white;border:none;border-radius:4px;cursor:pointer;font-size:11px;">💾 保存优先级</button>
                            <button id="server-priority-reset" style="flex:1;padding:6px;background:#666;color:white;border:none;border-radius:4px;cursor:pointer;font-size:11px;">↺ 恢复默认</button>
                        </div>
                    </div>
                </details>
                ` : ''}

                <details style="margin-bottom: 8px;">
                    <summary style="cursor: pointer; font-size: 12px; color: #aaa;">⚙️ 字幕设置</summary>
                    <div style="margin-top: 8px; padding: 8px; background: #222; border-radius: 4px;">
                        <label style="display: block; font-size: 11px; margin-bottom: 8px;">
                            时间偏移: <span id="offset-value">0</span>s
                            <input type="range" id="subtitle-offset" min="-300" max="60" step="1" value="0" style="width: 100%;" />
                        </label>
                        <label style="display: block; font-size: 11px; margin-bottom: 8px;">
                            字幕大小: <span id="size-value">20</span>px
                            <input type="range" id="subtitle-size" min="12" max="40" step="1" value="20" style="width: 100%;" />
                        </label>
                        <label style="display: block; font-size: 11px; margin-bottom: 8px;">
                            字幕位置: <span id="position-value">60</span>px
                            <input type="range" id="subtitle-position" min="20" max="200" step="5" value="60" style="width: 100%;" />
                        </label>
                        <div style="display: flex; gap: 10px; margin-bottom: 8px;">
                            <label style="font-size: 11px; flex: 1;">
                                文字颜色
                                <input type="color" id="subtitle-color" value="#ffffff" style="width: 100%; height: 24px; border: none; border-radius: 3px; cursor: pointer;" />
                            </label>
                            <label style="font-size: 11px; flex: 1;">
                                背景颜色
                                <input type="color" id="subtitle-bg-color" value="#000000" style="width: 100%; height: 24px; border: none; border-radius: 3px; cursor: pointer;" />
                            </label>
                        </div>
                        <label style="display: block; font-size: 11px; margin-bottom: 8px;">
                            背景透明度: <span id="bg-opacity-value">70</span>%
                            <input type="range" id="subtitle-bg-opacity" min="0" max="100" step="5" value="70" style="width: 100%;" />
                        </label>
                        <label style="display: block; font-size: 11px; margin-bottom: 8px;">
                            面板透明度: <span id="panel-opacity-value">80</span>%
                            <input type="range" id="panel-opacity" min="30" max="100" step="1" value="80" style="width: 100%;" />
                        </label>
                        <label style="display: block; font-size: 11px; margin-bottom: 8px;">
                            列表可见条数: <span id="list-visible-count-value">5</span>
                            <input type="range" id="list-visible-count" min="3" max="20" step="1" value="5" style="width: 100%;" />
                        </label>
                        <label style="display: block; font-size: 11px; margin-bottom: 8px;">
                            列表延迟句数: <span id="list-delay-cues-value">3</span>
                            <input type="range" id="list-delay-cues" min="0" max="15" step="1" value="3" style="width: 100%;" />
                        </label>
                        <button id="save-subtitle-style" style="width: 100%; padding: 6px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 11px;">💾 保存设置</button>
                    </div>
                </details>

                <details>
                    <summary style="cursor: pointer; font-size: 12px; color: #aaa;">📎 手动加载</summary>
                    <div style="margin-top: 8px; padding: 8px; background: #222; border-radius: 4px;">
                        <input type="text" id="subtitle-url-input" placeholder="字幕 URL (.srt/.vtt)" style="width: 100%; padding: 6px; background: #333; color: white; border: none; border-radius: 4px; margin-bottom: 5px; box-sizing: border-box;" />
                        <div style="display: flex; gap: 5px; margin-bottom: 5px;">
                            <select id="subtitle-encoding" style="flex: 1; padding: 6px; background: #333; color: white; border: none; border-radius: 4px;">
                                <option value="auto">自动编码</option>
                                <option value="utf-8" selected>UTF-8</option>
                                <option value="gbk">GBK/GB18030</option>
                                <option value="big5">Big5</option>
                                <option value="utf-16">UTF-16</option>
                            </select>
                            <button id="subtitle-load-btn" style="flex: 1; padding: 6px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer;">加载</button>
                        </div>
                    </div>
                </details>

                <div id="subtitle-status" style="font-size: 11px; color: #4CAF50; margin-top: 10px; text-align: center;"></div>
            </div>
        `;
        document.body.appendChild(panel);
        placeControlPanelOnTop(panel);
        console.log('字幕加载器面板已创建');
        // 立即绑定拖动/收缩，避免后续逻辑抛错导致不可用
        bindControlPanelChrome(panel);

        loadSubtitleStyle();
        applySubtitleStyle();

        if (isSupjavHost()) {
            const priInput = document.getElementById('server-priority-input');
            if (priInput) priInput.value = (serverPriority && serverPriority.length ? serverPriority : SERVER_CONFIG.defaultServerPriority).join(',');
        }

        loadSearchCache();
        if (searchCache.results && searchCache.results.length > 0) {
            displaySearchResults(searchCache.results);
            showStatus('search-status', `加载缓存结果 (${searchCache.results.length} 条)`, 'info');
        }

        // 右下角独立字幕列表
        subtitleListBound = false;
        createSubtitleListPanel();
        applyPanelOpacity();
        applyListVisibleCount();
        renderSubtitleList();
        bindHostProgressListener();
        startHostListSync();

        const detectedID = getMovieID();
        if (detectedID) {
            document.getElementById('auto-search-keyword').value = detectedID;
            showStatus('search-status', `已自动识别番号: ${detectedID}，正在搜索...`, 'info');
            setTimeout(() => {
                performAutoSearch();
            }, 300);
        }

        // 事件绑定（收缩/拖动已在 append 后绑定）
        document.getElementById('subtitle-load-btn').addEventListener('click', loadSubtitle);
        document.getElementById('subtitle-clear-btn').addEventListener('click', clearSubtitle);
        document.getElementById('subtitle-toggle-btn').addEventListener('click', toggleSubtitle);
        document.getElementById('subtitle-local-btn').addEventListener('click', () => {
            document.getElementById('subtitle-file-input').click();
        });
        document.getElementById('subtitle-file-input').addEventListener('change', handleLocalFile);

        if (isSupjavHost()) {
            const reselectBtn = document.getElementById('subtitle-reselect-server');
            if (reselectBtn) {
                reselectBtn.addEventListener('click', () => startServerAutoSelect(true));
            }
            const savePriBtn = document.getElementById('server-priority-save');
            if (savePriBtn) {
                savePriBtn.addEventListener('click', () => {
                    const priInput = document.getElementById('server-priority-input');
                    if (priInput) {
                        const raw = (priInput.value || '').trim();
                        if (raw) {
                            const arr = raw.split(/[,，\s]+/).map(s => s.trim().toUpperCase()).filter(Boolean);
                            if (arr.length) {
                                serverPriority = arr;
                                persistServerPriority(serverPriority);
                                showStatus('subtitle-status', '服务器优先级已保存', 'success');
                                toast('服务器优先级已保存');
                            }
                        }
                    }
                });
            }
            const resetPriBtn = document.getElementById('server-priority-reset');
            if (resetPriBtn) {
                resetPriBtn.addEventListener('click', () => {
                    serverPriority = SERVER_CONFIG.defaultServerPriority.slice();
                    persistServerPriority(serverPriority);
                    const priInput = document.getElementById('server-priority-input');
                    if (priInput) priInput.value = serverPriority.join(',');
                    showStatus('subtitle-status', '已恢复默认优先级', 'success');
                    toast('已恢复默认优先级');
                });
            }
        }

        bindInput('subtitle-offset', 'offset', (val) => {
            subtitleOffset = val;
            if (isSupjavHost() && (originalSubtitleText || subtitles.length)) {
                publishSubtitleToPlayers({ force: true });
            }
        });
        bindInput('subtitle-size', 'size', () => {
            if (isSupjavHost() && (originalSubtitleText || subtitles.length)) publishSubtitleToPlayers();
        });
        bindInput('subtitle-position', 'position', () => {
            if (isSupjavHost() && (originalSubtitleText || subtitles.length)) publishSubtitleToPlayers();
        });
        bindInput('subtitle-color', 'color', () => {
            if (isSupjavHost() && (originalSubtitleText || subtitles.length)) publishSubtitleToPlayers();
        });
        bindInput('subtitle-bg-color', 'bgColor', () => {
            if (isSupjavHost() && (originalSubtitleText || subtitles.length)) publishSubtitleToPlayers();
        });
        bindInput('subtitle-bg-opacity', 'bgOpacity', () => {
            if (isSupjavHost() && (originalSubtitleText || subtitles.length)) publishSubtitleToPlayers();
        });

        const panelOpacityInput = document.getElementById('panel-opacity');
        if (panelOpacityInput) {
            panelOpacityInput.addEventListener('input', (e) => {
                const val = clamp(parseFloat(e.target.value) || 80, 30, 100);
                subtitleStyle.panelOpacity = val;
                const disp = document.getElementById('panel-opacity-value');
                if (disp) disp.textContent = String(Math.round(val));
                applyPanelOpacity();
            });
        }

        const listVisibleInput = document.getElementById('list-visible-count');
        if (listVisibleInput) {
            listVisibleInput.addEventListener('input', (e) => {
                const val = clamp(parseInt(e.target.value, 10) || 5, 3, 20);
                subtitleStyle.listVisibleCount = val;
                const disp = document.getElementById('list-visible-count-value');
                if (disp) disp.textContent = String(val);
                applyListVisibleCount();
            });
        }

        const listDelayInput = document.getElementById('list-delay-cues');
        if (listDelayInput) {
            listDelayInput.addEventListener('input', (e) => {
                const val = clamp(parseInt(e.target.value, 10) || 0, 0, 15);
                subtitleStyle.listDelayCues = val;
                const disp = document.getElementById('list-delay-cues-value');
                if (disp) disp.textContent = String(val);
                syncListDelayUI();
                try { saveSubtitleStyle(); } catch (_) {}
                updateSubtitleListHighlight();
            });
        }

        document.getElementById('subtitle-encoding').addEventListener('change', (e) => {
            subtitleStyle.encoding = e.target.value;
            saveSubtitleStyle();
        });

        document.getElementById('save-subtitle-style').addEventListener('click', () => {
            saveSubtitleStyle();
            applyPanelOpacity();
            showStatus('subtitle-status', '字幕设置已保存', 'success');
            if (isSupjavHost() && (originalSubtitleText || subtitles.length)) {
                publishSubtitleToPlayers({ force: true });
            }
        });

        document.getElementById('auto-search-btn').addEventListener('click', performAutoSearch);
        document.getElementById('auto-search-keyword').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performAutoSearch();
        });

        document.getElementById('subtitle-source').addEventListener('change', () => {
            searchRequestId++;
            javzimuCaptchaPending = false;
            hideJavzimuCaptcha();
            const keyword = document.getElementById('auto-search-keyword').value.trim();
            if (keyword) {
                performAutoSearch();
            } else {
                showStatus('search-status', '请输入关键词', 'info');
            }
        });

        document.getElementById('javzimu-captcha-refresh').addEventListener('click', loadJavzimuCaptcha);
        document.getElementById('javzimu-captcha-img').addEventListener('click', loadJavzimuCaptcha);
        document.getElementById('javzimu-captcha-submit').addEventListener('click', submitJavzimuCaptcha);
        document.getElementById('javzimu-captcha-ocr').addEventListener('click', () => runCaptchaOCR(false));
        document.getElementById('javzimu-captcha-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') submitJavzimuCaptcha();
        });

        document.getElementById('subtitle-url-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') loadSubtitle();
        });

        // 再确保一次拖动/收缩（幂等）
        bindControlPanelChrome(panel);
    }

    function bindInput(id, styleKey, extraAction = null) {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', (e) => {
            let val = e.target.value;
            if (el.type === 'range' || el.type === 'number') {
                val = parseFloat(val);
                const displayEl = document.getElementById(id.replace('subtitle-', '') + '-value') ||
                    document.getElementById(id.split('-').pop() + '-value');
                if (displayEl) displayEl.textContent = val.toFixed(id === 'subtitle-offset' ? 1 : 0);
            }
            subtitleStyle[styleKey] = val;
            if (extraAction) extraAction(val);
            if (subtitleElement && styleKey !== 'minimized') {
                applySubtitleStyleToElement();
            }
        });
    }

    function applySubtitleStyleToElement() {
        if (!subtitleElement) return;
        subtitleElement.style.fontSize = subtitleStyle.size + 'px';
        subtitleElement.style.bottom = subtitleStyle.position + 'px';
        subtitleElement.style.color = subtitleStyle.color;
        subtitleElement.style.background = hexToRgba(subtitleStyle.bgColor, subtitleStyle.bgOpacity / 100);
    }

    function toggleMinimize() {
        const panel = document.getElementById('subtitle-loader-panel');
        if (!panel) return;
        const next = !panel.classList.contains('minimized');
        subtitleStyle.minimized = next;
        applyMinimizedState(panel, next);
        try { saveSubtitleStyle(); } catch (_) {}
        try { toast(next ? '面板已收缩' : '面板已展开'); } catch (_) {}
    }

    function handleLocalFile(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const text = String(reader.result || '');
                let parsedSubs = [];
                if (text.includes('WEBVTT')) {
                    parsedSubs = parseVTT(text);
                } else {
                    parsedSubs = parseSRT(text);
                }
                if (!parsedSubs.length) {
                    showStatus('subtitle-status', '本地字幕解析失败', 'error');
                    return;
                }
                originalSubtitleText = text;
                subtitles = parsedSubs;
                activeSubtitleIndex = -1;
                subtitleListSelectedIndex = -1;
                subtitleListMinimized = false;
                renderSubtitleList();
                showStatus('subtitle-status', `本地字幕加载成功！共 ${parsedSubs.length} 条`, 'success');
                if (isSupjavHost()) {
                    publishSubtitleToPlayers({ force: true });
                    setTimeout(() => publishSubtitleToPlayers({ force: true }), 600);
                } else {
                    attachToVideo();
                }
            } catch (err) {
                showStatus('subtitle-status', '读取本地文件失败: ' + err.message, 'error');
            } finally {
                e.target.value = '';
            }
        };
        reader.readAsText(file);
    }

    // ======================== 字幕解析与加载 ========================
    async function loadSubtitle() {
        const url = document.getElementById('subtitle-url-input').value.trim();
        if (!url) {
            showStatus('subtitle-status', '请输入字幕 URL', 'error');
            return;
        }

        showStatus('subtitle-status', '正在加载字幕...', 'loading');

        try {
            const encoding = subtitleStyle.encoding || 'utf-8';
            const text = await gmFetchText(url, encoding);

            let parsedSubs = [];
            if (url.endsWith('.srt')) {
                parsedSubs = parseSRT(text);
            } else if (url.endsWith('.vtt')) {
                parsedSubs = parseVTT(text);
            } else {
                if (text.includes('WEBVTT')) {
                    parsedSubs = parseVTT(text);
                } else {
                    parsedSubs = parseSRT(text);
                }
            }

            showStatus('subtitle-status', `字幕加载成功！共 ${parsedSubs.length} 条字幕`, 'success');
            originalSubtitleText = text;
            subtitles = parsedSubs;
            activeSubtitleIndex = -1;
            subtitleListSelectedIndex = -1;
            subtitleListMinimized = false;
            renderSubtitleList();

            if (isSupjavHost()) {
                publishSubtitleToPlayers({ force: true });
                setTimeout(() => publishSubtitleToPlayers({ force: true }), 600);
                setTimeout(() => publishSubtitleToPlayers({ force: true }), 2000);
                showStatus('subtitle-status', `已同步到播放器（共 ${parsedSubs.length} 条）`, 'success');
            } else {
                attachToVideo();
            }
        } catch (error) {
            console.error('加载字幕出错:', error);
            showStatus('subtitle-status', '加载失败: ' + error.message, 'error');
        }
    }

    function parseSRT(text) {
        const lines = text.trim().split('\n');
        const subs = [];
        let i = 0;

        while (i < lines.length) {
            while (i < lines.length && !lines[i].trim()) i++;
            if (i >= lines.length) break;

            i++; // skip index

            if (i >= lines.length) break;
            const timeLine = lines[i];
            const timeMatch = timeLine.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*--+>\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);
            if (!timeMatch) {
                i++;
                continue;
            }

            const startTime = parseTime(timeMatch[1], timeMatch[2], timeMatch[3], timeMatch[4]);
            const endTime = parseTime(timeMatch[5], timeMatch[6], timeMatch[7], timeMatch[8]);
            i++;

            let text = '';
            while (i < lines.length && lines[i].trim() && !/^\d+$/.test(lines[i].trim())) {
                text += lines[i] + '\n';
                i++;
            }

            subs.push({ start: startTime, end: endTime, text: text.trim() });
        }
        return subs;
    }

    function parseVTT(text) {
        const lines = text.trim().split('\n');
        const subs = [];
        let i = 0;

        while (i < lines.length && !lines[i].includes('-->')) i++;

        while (i < lines.length) {
            while (i < lines.length && !lines[i].trim()) i++;
            if (i >= lines.length) break;

            const timeLine = lines[i];
            const timeMatch = timeLine.match(/(\d{2}):(\d{2}):(\d{2})\.(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})\.(\d{3})/);
            if (!timeMatch) {
                i++;
                continue;
            }

            const startTime = parseTime(timeMatch[1], timeMatch[2], timeMatch[3], timeMatch[4]);
            const endTime = parseTime(timeMatch[5], timeMatch[6], timeMatch[7], timeMatch[8]);
            i++;

            let text = '';
            while (i < lines.length && lines[i].trim() && !lines[i].includes('-->')) {
                text += lines[i] + '\n';
                i++;
            }

            subs.push({ start: startTime, end: endTime, text: text.trim() });
        }
        return subs;
    }

    function parseTime(h, m, s, ms) {
        return parseInt(h) * 3600 + parseInt(m) * 60 + parseInt(s) + parseInt(ms) / 1000;
    }

    // ======================== 视频绑定与字幕显示 ========================
    function findVideoElement() {
        function isPreviewVideo(video) {
            if (!video) return false;
            const className = (video.className && String(video.className)) || '';
            const id = video.id || '';
            return /preview|thumb|poster/i.test(className + ' ' + id);
        }

        const preferred = document.querySelector('#mainvideo, video#video, video.jw-video, video.vjs-tech');
        if (preferred && !isPreviewVideo(preferred)) return preferred;

        const videos = Array.from(document.querySelectorAll('video')).filter(v => !isPreviewVideo(v));
        if (videos.length === 1) return videos[0];
        if (videos.length > 1) {
            videos.sort((a, b) => {
                const areaA = (a.clientWidth || a.videoWidth || 0) * (a.clientHeight || a.videoHeight || 0);
                const areaB = (b.clientWidth || b.videoWidth || 0) * (b.clientHeight || b.videoHeight || 0);
                return areaB - areaA;
            });
            return videos[0];
        }

        const iframes = document.querySelectorAll('iframe');
        for (const iframe of iframes) {
            try {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
                if (!iframeDoc) continue;
                const pref = iframeDoc.querySelector('#mainvideo, video#video, video.jw-video, video.vjs-tech');
                if (pref && !isPreviewVideo(pref)) return pref;
                const iframeVideos = Array.from(iframeDoc.querySelectorAll('video')).filter(v => !isPreviewVideo(v));
                if (iframeVideos.length) return iframeVideos[0];
            } catch (_) { /* 跨域忽略 */ }
        }

        return document.querySelector('video') || null;
    }

    function attachToVideo() {
        const found = findVideoElement();
        if (!found) {
            if (isTopWindow()) {
                showStatus('subtitle-status', '未找到视频元素，等待视频加载...', 'warning');
            }
            const observer = new MutationObserver(() => {
                const v = findVideoElement();
                if (v) {
                    observer.disconnect();
                    attachToVideo();
                }
            });
            if (document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
            return;
        }

        if (videoElement && videoElement !== found) {
            try { videoElement.removeEventListener('timeupdate', updateSubtitle); } catch (_) {}
        }
        videoElement = found;
        autoPlayDone = false;

        if (!subtitleElement || !document.contains(subtitleElement)) {
            let videoContainer = videoElement.parentElement;
            let container = videoContainer;
            let best = videoContainer;
            while (container && container !== document.body) {
                const style = window.getComputedStyle(container);
                if (style.position === 'relative' || style.position === 'absolute' || style.position === 'fixed') {
                    best = container;
                    if (/player|video|jw|vjs|plyr|media/i.test(container.className + ' ' + (container.id || ''))) {
                        best = container;
                        break;
                    }
                }
                container = container.parentElement;
            }
            videoContainer = best || videoContainer;

            if (subtitleElement && subtitleElement.parentNode) {
                subtitleElement.parentNode.removeChild(subtitleElement);
            }
            subtitleElement = document.createElement('div');
            subtitleElement.className = 'subtitle-overlay';
            applySubtitleStyleToElement();

            if (videoContainer && window.getComputedStyle(videoContainer).position === 'static') {
                videoContainer.style.position = 'relative';
            }

            if (videoContainer) {
                videoContainer.appendChild(subtitleElement);
            } else if (document.body) {
                subtitleElement.classList.add('subtitle-fixed-fallback');
                document.body.appendChild(subtitleElement);
            }
        }

        try { videoElement.removeEventListener('timeupdate', updateSubtitle); } catch (_) {}
        videoElement.addEventListener('timeupdate', updateSubtitle);
        try { videoElement.removeEventListener('seeked', updateSubtitle); } catch (_) {}
        try { videoElement.removeEventListener('play', updateSubtitle); } catch (_) {}
        videoElement.addEventListener('seeked', updateSubtitle);
        videoElement.addEventListener('play', updateSubtitle);

        document.removeEventListener('fullscreenchange', handleFullscreenChange);
        document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

        // 尝试自动播放（播放器帧）
        tryAutoPlay(videoElement);

        if (isTopWindow()) {
            showStatus('subtitle-status', `字幕已附加到视频（共 ${subtitles.length} 条）`, 'success');
        }
    }

    function tryAutoPlay(video) {
        if (!(video instanceof HTMLVideoElement)) return;
        if (playerUserWantsPaused || supjavUserPaused) return;
        if (autoPlayDone && !video.paused) return;
        const attempt = () => {
            if (!document.contains(video)) return;
            if (playerUserWantsPaused || supjavUserPaused) return;
            if (!video.paused && video.currentTime > 0.05) {
                autoPlayDone = true;
                return;
            }
            try {
                const p = video.play();
                if (p && typeof p.then === 'function') {
                    p.then(() => { autoPlayDone = true; }).catch(() => {});
                } else {
                    autoPlayDone = true;
                }
            } catch (_) {}
        };
        attempt();
        [300, 800, 1600, 3000].forEach(ms => setTimeout(attempt, ms));
    }

    function handleFullscreenChange() {
        if (!subtitleElement) return;
        const fsElement = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsElement) {
            fsElement.appendChild(subtitleElement);
            subtitleElement.style.zIndex = '2147483647';
        } else {
            if (videoElement && videoElement.parentElement) {
                videoElement.parentElement.appendChild(subtitleElement);
            }
        }
    }

    function findSubtitleIndexAtTime(t) {
        if (!subtitles.length) return -1;
        if (activeSubtitleIndex >= 0 && activeSubtitleIndex < subtitles.length) {
            const cur = subtitles[activeSubtitleIndex];
            if (t >= cur.start && t <= cur.end) return activeSubtitleIndex;
            if (t > cur.end) {
                for (let i = activeSubtitleIndex + 1; i < subtitles.length; i++) {
                    if (t >= subtitles[i].start && t <= subtitles[i].end) return i;
                    if (subtitles[i].start > t) break;
                }
            } else if (t < cur.start) {
                for (let i = activeSubtitleIndex - 1; i >= 0; i--) {
                    if (t >= subtitles[i].start && t <= subtitles[i].end) return i;
                    if (subtitles[i].end < t) break;
                }
            }
        }
        for (let i = 0; i < subtitles.length; i++) {
            if (t >= subtitles[i].start && t <= subtitles[i].end) return i;
        }
        return -1;
    }

    function updateSubtitleOverlayText(foundIndex) {
        if (!subtitleElement) return;
        if (!subtitlesEnabled || foundIndex < 0) {
            if (subtitleElement.style.display !== 'none') {
                subtitleElement.textContent = '';
                subtitleElement.style.display = 'none';
            }
            return;
        }
        const sub = subtitles[foundIndex];
        if (subtitleElement.textContent !== sub.text) {
            subtitleElement.textContent = sub.text;
            subtitleElement.style.display = 'block';
        }
    }

    /** 根据视频时间同步列表高亮/滚动（宿主页列表用） */
    function syncSubtitleListToTime(mediaTime) {
        if (!isTopWindow() || !subtitles.length) return;
        const t = (Number(mediaTime) || 0) + (Number(subtitleOffset) || 0);
        const foundIndex = findSubtitleIndexAtTime(t);

        // 只在真正命中某句 [start, end] 时切换；句间空隙保持上一句，绝不提前跳到下一句
        if (foundIndex < 0) {
            if (subtitleListFollowEnabled && activeSubtitleIndex >= 0) {
                scrollSubtitleListToIndex(getListFollowIndex(), false);
            }
            return;
        }

        const prevIndex = activeSubtitleIndex;
        activeSubtitleIndex = foundIndex;
        if (foundIndex !== prevIndex || subtitleListFollowEnabled) {
            try { updateSubtitleListHighlight(); } catch (_) {}
        }
    }

    function updateSubtitle() {
        if (!videoElement || subtitles.length === 0) {
            if (subtitleElement && subtitleElement.style.display !== 'none') {
                subtitleElement.textContent = '';
                subtitleElement.style.display = 'none';
            }
            return;
        }

        const mediaTime = videoElement.currentTime || 0;
        const currentTime = mediaTime + subtitleOffset;
        const foundIndex = findSubtitleIndexAtTime(currentTime);

        // 画面字幕：严格按时间，间隙清空
        updateSubtitleOverlayText(foundIndex);

        if (isTopWindow()) {
            // 宿主列表：只在命中时间轴时换句，间隙保持上一句（不提前跳）
            syncSubtitleListToTime(mediaTime);
        } else {
            activeSubtitleIndex = foundIndex;
            try { reportPlaybackProgress(mediaTime); } catch (_) {}
        }
    }

    let lastProgressPostAt = 0;
    function reportPlaybackProgress(mediaTime) {
        if (isTopWindowSafe()) return;
        const now = Date.now();
        if (now - lastProgressPostAt < 100) return;
        lastProgressPostAt = now;
        const t = typeof mediaTime === 'number' ? mediaTime : (videoElement && videoElement.currentTime) || 0;
        const msg = {
            ns: MSG_NS,
            type: 'playback-progress',
            payload: {
                currentTime: t,
                paused: !!(videoElement && videoElement.paused),
                playerInstanceId: INSTANCE_ID
            }
        };
        try {
            if (window.parent && window.parent !== window) window.parent.postMessage(msg, '*');
        } catch (_) {}
        try {
            if (window.top && window.top !== window && window.top !== window.parent) {
                window.top.postMessage(msg, '*');
            }
        } catch (_) {}
    }

    function saveSubtitleStyle() {
        localStorage.setItem(STORE.subtitleStyle, JSON.stringify(subtitleStyle));
    }

    function loadSubtitleStyle() {
        try {
            const saved = localStorage.getItem(STORE.subtitleStyle);
            if (saved) {
                subtitleStyle = { ...defaultSubtitleStyle, ...JSON.parse(saved) };
            }
        } catch (e) {
            console.error('加载字幕样式失败:', e);
        }
    }

    function applySubtitleStyle() {
        const controls = {
            'subtitle-size': 'size',
            'subtitle-position': 'position',
            'subtitle-color': 'color',
            'subtitle-bg-color': 'bgColor',
            'subtitle-bg-opacity': 'bgOpacity',
            'subtitle-offset': 'offset',
            'subtitle-encoding': 'encoding'
        };

        for (const [id, key] of Object.entries(controls)) {
            const el = document.getElementById(id);
            if (!el) continue;
            const val = subtitleStyle[key] ?? (key === 'offset' ? 0 : '');
            el.value = val;
            const displayEl = document.getElementById(id.replace('subtitle-', '') + '-value') ||
                document.getElementById(id.split('-').pop() + '-value');
            if (displayEl) displayEl.textContent = typeof val === 'number' ? val.toFixed(key === 'offset' ? 1 : 0) : val;
        }

        const panelOpacityInput = document.getElementById('panel-opacity');
        const panelOpacityVal = subtitleStyle.panelOpacity ?? defaultSubtitleStyle.panelOpacity;
        if (panelOpacityInput) panelOpacityInput.value = panelOpacityVal;
        const panelOpacityDisp = document.getElementById('panel-opacity-value');
        if (panelOpacityDisp) panelOpacityDisp.textContent = String(Math.round(panelOpacityVal));

        const listVisibleInput = document.getElementById('list-visible-count');
        const listVisibleVal = subtitleStyle.listVisibleCount ?? defaultSubtitleStyle.listVisibleCount;
        if (listVisibleInput) listVisibleInput.value = listVisibleVal;
        const listVisibleDisp = document.getElementById('list-visible-count-value');
        if (listVisibleDisp) listVisibleDisp.textContent = String(listVisibleVal);

        const listDelayInput = document.getElementById('list-delay-cues');
        const listDelayVal = subtitleStyle.listDelayCues ?? defaultSubtitleStyle.listDelayCues;
        if (listDelayInput) listDelayInput.value = listDelayVal;
        const listDelayDisp = document.getElementById('list-delay-cues-value');
        if (listDelayDisp) listDelayDisp.textContent = String(listDelayVal);

        const panel = document.getElementById('subtitle-loader-panel');
        if (panel) applyMinimizedState(panel, !!subtitleStyle.minimized);
        applySubtitleStyleToElement();
        applyPanelOpacity();
        applyListVisibleCount();
    }

    function applyPanelOpacity() {
        const op = clamp((Number(subtitleStyle.panelOpacity) || 80) / 100, 0.3, 1);
        const main = document.getElementById('subtitle-loader-panel');
        const list = document.getElementById('subtitle-list-panel');
        if (main) main.style.opacity = String(op);
        if (list) list.style.opacity = String(op);
    }

    function applyListVisibleCount() {
        const n = clamp(parseInt(subtitleStyle.listVisibleCount, 10) || 5, 3, 20);
        subtitleStyle.listVisibleCount = n;
        const listPanel = document.getElementById('subtitle-list-panel');
        const list = document.getElementById('subtitle-list');
        if (!list) return;

        let rowH = 40;
        const sample = list.querySelector('.sub-list-item');
        if (sample) {
            const h = sample.offsetHeight || sample.getBoundingClientRect().height;
            if (h > 12) rowH = Math.ceil(h);
        }
        // 无样本时用样式估算：padding 14 + 两行字约 30
        const heightPx = Math.max(80, Math.round(rowH * n));
        list.style.flex = '0 0 auto';
        list.style.boxSizing = 'border-box';
        list.style.height = heightPx + 'px';
        list.style.minHeight = heightPx + 'px';
        list.style.maxHeight = heightPx + 'px';
        if (listPanel) {
            listPanel.style.setProperty('--sub-list-visible', String(n));
            listPanel.style.setProperty('--sub-list-row-h', rowH + 'px');
        }
        if (subtitleListFollowEnabled && activeSubtitleIndex >= 0) {
            scrollSubtitleListToIndex(getListFollowIndex(), false);
        }
    }

    function clearSubtitle() {
        subtitles = [];
        originalSubtitleText = '';
        currentSubtitle = null;
        activeSubtitleIndex = -1;
        if (subtitleElement) {
            subtitleElement.textContent = '';
            subtitleElement.style.display = 'none';
        }
        const urlInput = document.getElementById('subtitle-url-input');
        if (urlInput) urlInput.value = '';
        if (isSupjavHost()) {
            publishSubtitleToPlayers({ cleared: true });
        }
        renderSubtitleList();
        showStatus('subtitle-status', '字幕已清除', 'info');
    }

    function toggleSubtitle() {
        subtitlesEnabled = !subtitlesEnabled;
        const btn = document.getElementById('subtitle-toggle-btn');
        if (btn) btn.textContent = subtitlesEnabled ? '隐藏字幕' : '显示字幕';
        if (!subtitlesEnabled && subtitleElement) {
            subtitleElement.style.display = 'none';
        }
        if (isSupjavHost()) {
            publishSubtitleToPlayers({ enabled: subtitlesEnabled, force: true });
        }
    }

    // ======================== 右下角独立字幕列表 ========================
    let subtitleListFilter = '';
    let subtitleListSelectedIndex = -1;
    let subtitleListBound = false;
    let subtitleListMinimized = false;
    let subtitleListFollowEnabled = true; // 跟随 / 暂停跟随
    let subtitleListFrozenIndex = -1; // 暂停跟随时冻结的绿色焦点
    let subtitleListIgnoreScrollEvent = false; // 程序滚动时忽略 scroll 事件

    function formatSubTime(sec) {
        const t = Math.max(0, Number(sec) || 0);
        const h = Math.floor(t / 3600);
        const m = Math.floor((t % 3600) / 60);
        const s = Math.floor(t % 60);
        const ms = Math.round((t - Math.floor(t)) * 1000);
        const mm = String(m).padStart(2, '0');
        const ss = String(s).padStart(2, '0');
        const mss = String(ms).padStart(3, '0');
        if (h > 0) return `${h}:${mm}:${ss}.${mss}`;
        return `${mm}:${ss}.${mss}`;
    }

    function createSubtitleListPanel() {
        if (document.getElementById('subtitle-list-panel')) {
            bindSubtitleListUI();
            return;
        }
        const panel = document.createElement('div');
        panel.id = 'subtitle-list-panel';
        panel.className = 'hidden-empty';
        panel.innerHTML = `
            <div id="subtitle-list-header">
                <div class="sub-list-title">
                    <span>📜 字幕列表</span>
                    <span id="subtitle-list-count">0</span>
                </div>
                <div id="subtitle-list-header-actions">
                    <button type="button" id="subtitle-list-min-btn" title="最小化">−</button>
                </div>
            </div>
            <div class="sub-list-body">
                <div id="subtitle-list-toolbar">
                    <input type="text" id="subtitle-list-filter" placeholder="筛选字幕文字..." />
                    <div id="subtitle-list-delay-wrap" title="列表相对播放器延迟几句">
                        <span>延迟</span>
                        <button type="button" id="subtitle-list-delay-minus">−</button>
                        <span id="subtitle-list-delay-val">3</span>
                        <button type="button" id="subtitle-list-delay-plus">+</button>
                    </div>
                    <button type="button" id="subtitle-list-follow-btn" title="开启/暂停自动跟随">跟随中</button>
                </div>
                <div id="subtitle-list">
                    <div class="sub-list-empty">加载字幕后显示</div>
                </div>
                <div class="sub-list-hint">黄=正在播放 · 蓝=已点选 · 手动滚动暂停跟随，点「跟随中」恢复</div>
            </div>
        `;
        document.body.appendChild(panel);
        subtitleListBound = false;
        bindSubtitleListUI();
        applyPanelOpacity();
        applyListVisibleCount();
    }

    function getListDelayCues() {
        return clamp(parseInt(subtitleStyle.listDelayCues, 10) || 0, 0, 15);
    }

    /** 播放器当前句再往回延迟 N 句（仅跟随开启时用于自动定位） */
    function getListFollowIndex() {
        if (activeSubtitleIndex < 0) return -1;
        return Math.max(0, activeSubtitleIndex - getListDelayCues());
    }

    /** 列表绿色焦点：跟随中用延迟索引；暂停后冻结，不再跟着播放器跑 */
    function getListFocusIndex() {
        if (!subtitleListFollowEnabled) {
            if (subtitleListFrozenIndex >= 0) return subtitleListFrozenIndex;
            if (subtitleListSelectedIndex >= 0) return subtitleListSelectedIndex;
            return getListFollowIndex();
        }
        return getListFollowIndex();
    }

    function setListFollowEnabled(on, silent) {
        if (on) {
            subtitleListFollowEnabled = true;
            subtitleListFrozenIndex = -1;
            subtitleListSelectedIndex = -1;
            updateListFollowBtn();
            updateSubtitleListHighlight();
            if (!silent) toast('已开启跟随');
        } else {
            // 冻结当前绿色焦点，之后只更新黄色「正在播放」
            if (subtitleListFrozenIndex < 0) {
                subtitleListFrozenIndex = getListFollowIndex();
            }
            subtitleListFollowEnabled = false;
            updateListFollowBtn();
            updateSubtitleListHighlight();
            if (!silent) toast('已暂停跟随，可自由滚动选择');
        }
    }

    function updateListFollowBtn() {
        const btn = document.getElementById('subtitle-list-follow-btn');
        if (!btn) return;
        if (subtitleListFollowEnabled) {
            btn.textContent = '跟随中';
            btn.classList.remove('paused');
            btn.title = '点击暂停跟随';
        } else {
            btn.textContent = '已暂停';
            btn.classList.add('paused');
            btn.title = '点击恢复跟随';
        }
    }

    function syncListDelayUI() {
        const n = getListDelayCues();
        subtitleStyle.listDelayCues = n;
        const valEl = document.getElementById('subtitle-list-delay-val');
        if (valEl) valEl.textContent = String(n);
        const range = document.getElementById('list-delay-cues');
        if (range) range.value = String(n);
        const rangeDisp = document.getElementById('list-delay-cues-value');
        if (rangeDisp) rangeDisp.textContent = String(n);
    }

    function bindSubtitleListUI() {
        if (subtitleListBound) return;
        const panel = document.getElementById('subtitle-list-panel');
        const list = document.getElementById('subtitle-list');
        if (!panel || !list) return;
        subtitleListBound = true;

        list.addEventListener('click', (e) => {
            const item = e.target.closest('.sub-list-item');
            if (!item) return;
            const idx = parseInt(item.dataset.index, 10);
            if (!Number.isFinite(idx) || idx < 0 || idx >= subtitles.length) return;
            // 点选跳转后恢复跟随，继续按延迟自动滚动
            seekToSubtitleIndex(idx);
        });

        // 滚轮 / 触控 / 拖动滚动条 → 自动暂停跟随
        const pauseFollowByUserScroll = () => {
            if (!subtitleListFollowEnabled || subtitleListIgnoreScrollEvent) return;
            subtitleListFrozenIndex = getListFocusIndex();
            setListFollowEnabled(false, true);
            toast('已暂停跟随');
        };
        list.addEventListener('wheel', pauseFollowByUserScroll, { passive: true });
        list.addEventListener('touchmove', pauseFollowByUserScroll, { passive: true });
        list.addEventListener('scroll', pauseFollowByUserScroll, { passive: true });

        const filter = document.getElementById('subtitle-list-filter');
        if (filter) {
            filter.addEventListener('input', () => {
                subtitleListFilter = (filter.value || '').trim().toLowerCase();
                renderSubtitleList();
            });
        }

        const followBtn = document.getElementById('subtitle-list-follow-btn');
        if (followBtn) {
            followBtn.addEventListener('click', () => {
                setListFollowEnabled(!subtitleListFollowEnabled, false);
            });
            updateListFollowBtn();
        }

        const delayMinus = document.getElementById('subtitle-list-delay-minus');
        const delayPlus = document.getElementById('subtitle-list-delay-plus');
        if (delayMinus) {
            delayMinus.addEventListener('click', () => {
                subtitleStyle.listDelayCues = clamp(getListDelayCues() - 1, 0, 15);
                syncListDelayUI();
                try { saveSubtitleStyle(); } catch (_) {}
                updateSubtitleListHighlight();
            });
        }
        if (delayPlus) {
            delayPlus.addEventListener('click', () => {
                subtitleStyle.listDelayCues = clamp(getListDelayCues() + 1, 0, 15);
                syncListDelayUI();
                try { saveSubtitleStyle(); } catch (_) {}
                updateSubtitleListHighlight();
            });
        }
        syncListDelayUI();

        const minBtn = document.getElementById('subtitle-list-min-btn');
        if (minBtn) {
            minBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                subtitleListMinimized = !subtitleListMinimized;
                panel.classList.toggle('minimized', subtitleListMinimized);
                minBtn.textContent = subtitleListMinimized ? '+' : '−';
            });
        }

        // 拖拽右下角列表
        const header = document.getElementById('subtitle-list-header');
        if (header) {
            let dragging = false;
            let startX = 0, startY = 0, initLeft = 0, initTop = 0;
            header.addEventListener('mousedown', (e) => {
                if (e.target.closest('button')) return;
                dragging = true;
                startX = e.clientX;
                startY = e.clientY;
                const rect = panel.getBoundingClientRect();
                initLeft = rect.left;
                initTop = rect.top;
                panel.style.right = 'auto';
                panel.style.bottom = 'auto';
                panel.style.left = initLeft + 'px';
                panel.style.top = initTop + 'px';
                e.preventDefault();
            });
            document.addEventListener('mousemove', (e) => {
                if (!dragging) return;
                const nx = initLeft + (e.clientX - startX);
                const ny = initTop + (e.clientY - startY);
                panel.style.left = Math.max(0, Math.min(window.innerWidth - 80, nx)) + 'px';
                panel.style.top = Math.max(0, Math.min(window.innerHeight - 40, ny)) + 'px';
            });
            document.addEventListener('mouseup', () => { dragging = false; });
        }
    }

    function renderSubtitleList() {
        createSubtitleListPanel();
        const panel = document.getElementById('subtitle-list-panel');
        const list = document.getElementById('subtitle-list');
        const countEl = document.getElementById('subtitle-list-count');
        if (!panel || !list) return;
        bindSubtitleListUI();

        if (countEl) countEl.textContent = String(subtitles.length || 0);

        if (!subtitles.length) {
            panel.classList.add('hidden-empty');
            list.innerHTML = '<div class="sub-list-empty">加载字幕后显示</div>';
            subtitleListSelectedIndex = -1;
            return;
        }

        panel.classList.remove('hidden-empty');
        if (subtitleListMinimized) {
            panel.classList.add('minimized');
            const minBtn = document.getElementById('subtitle-list-min-btn');
            if (minBtn) minBtn.textContent = '+';
        } else {
            panel.classList.remove('minimized');
        }

        const filter = subtitleListFilter;
        const frag = document.createDocumentFragment();
        let visible = 0;
        const focusIdx = getListFocusIndex();

        for (let i = 0; i < subtitles.length; i++) {
            const sub = subtitles[i];
            const text = String(sub.text || '').replace(/\s+/g, ' ').trim();
            if (filter && !text.toLowerCase().includes(filter) && !formatSubTime(sub.start).includes(filter)) {
                continue;
            }
            visible++;
            const row = document.createElement('div');
            row.className = 'sub-list-item';
            if (i === focusIdx) row.classList.add('active');
            if (i === activeSubtitleIndex) row.classList.add('playing');
            if (i === subtitleListSelectedIndex) row.classList.add('selected');
            row.dataset.index = String(i);
            row.title = `点击跳转到 ${formatSubTime(sub.start)}\n${text}`;
            row.innerHTML =
                `<span class="sub-list-time">${formatSubTime(sub.start)}</span>` +
                `<span class="sub-list-text">${text.replace(/</g, '&lt;').replace(/>/g, '&gt;') || '（空）'}</span>`;
            frag.appendChild(row);
        }

        if (!visible) {
            list.innerHTML = '<div class="sub-list-empty">没有匹配的字幕</div>';
            return;
        }
        list.innerHTML = '';
        list.appendChild(frag);
        applyListVisibleCount();
        syncListDelayUI();
        updateListFollowBtn();

        if (subtitleListFollowEnabled && focusIdx >= 0) {
            scrollSubtitleListToIndex(focusIdx, false);
        }
    }

    function scrollSubtitleListToIndex(index, smooth) {
        const list = document.getElementById('subtitle-list');
        const panel = document.getElementById('subtitle-list-panel');
        if (!list || !panel || panel.classList.contains('minimized') || panel.classList.contains('hidden-empty')) return;
        if (!Number.isFinite(index) || index < 0) return;
        const item = list.querySelector(`.sub-list-item[data-index="${index}"]`);
        if (!item) return;

        const target = item.offsetTop - (list.clientHeight / 2) + (item.offsetHeight / 2);
        const top = Math.max(0, Math.min(target, Math.max(0, list.scrollHeight - list.clientHeight)));
        subtitleListIgnoreScrollEvent = true;
        try {
            if (smooth && typeof list.scrollTo === 'function') {
                list.scrollTo({ top, behavior: 'smooth' });
            } else {
                list.scrollTop = top;
            }
        } catch (_) {
            list.scrollTop = top;
        }
        // 程序滚动结束后再响应用户滚动
        clearTimeout(scrollSubtitleListToIndex._t);
        scrollSubtitleListToIndex._t = setTimeout(() => {
            subtitleListIgnoreScrollEvent = false;
        }, smooth ? 320 : 80);
    }

    function updateSubtitleListHighlight() {
        if (!isTopWindow()) return;
        const list = document.getElementById('subtitle-list');
        if (!list || !subtitles.length) return;

        const focusIdx = getListFocusIndex();
        const playIdx = activeSubtitleIndex;

        const items = list.querySelectorAll('.sub-list-item');
        items.forEach((el) => {
            const idx = parseInt(el.dataset.index, 10);
            el.classList.toggle('active', idx === focusIdx);
            el.classList.toggle('playing', idx === playIdx);
            el.classList.toggle('selected', idx === subtitleListSelectedIndex);
        });

        // 仅「跟随中」才自动滚动；暂停后列表位置与绿色焦点都冻结
        if (subtitleListFollowEnabled && focusIdx >= 0) {
            scrollSubtitleListToIndex(focusIdx, false);
        }
    }

    function seekVideoToTime(targetTime) {
        const t = Math.max(0, Number(targetTime) || 0);

        // MissAV / 顶层有直接 video 时直接跳转
        const localVideo =
            (typeof missavGetMainVideo === 'function' ? missavGetMainVideo() : null) ||
            (videoElement && document.contains(videoElement) ? videoElement : null) ||
            findVideoElement();

        if (localVideo instanceof HTMLVideoElement) {
            try {
                const dur = isFinite(localVideo.duration) && localVideo.duration > 0 ? localVideo.duration : 1e9;
                const next = clamp(t, 0, dur);
                const wasPlaying = !localVideo.paused;
                try { localVideo.pause(); } catch (_) {}
                localVideo.currentTime = next;
                if (wasPlaying) {
                    const p = localVideo.play();
                    if (p && typeof p.then === 'function') p.catch(() => {});
                }
            } catch (_) {}
        }

        // SupJav 播放器帧：绝对时间跳转
        if (isSupjavHost() && isTopWindow()) {
            sendPlayerCommand({ type: 'seekTo', time: t });
        }
    }

    function seekToSubtitleIndex(index) {
        if (!Number.isFinite(index) || index < 0 || index >= subtitles.length) return;
        const sub = subtitles[index];
        if (!sub) return;

        // 列表时间是字幕原始时间；视频显示时间 = currentTime + subtitleOffset
        // 要让「当前显示时间」落在字幕 start，需要 currentTime = start - offset
        const target = Math.max(0, (Number(sub.start) || 0) - (Number(subtitleOffset) || 0));
        subtitleListSelectedIndex = index;
        subtitleListFrozenIndex = -1;
        subtitleListFollowEnabled = true;
        updateListFollowBtn();
        activeSubtitleIndex = index;

        seekVideoToTime(target);
        // 忽略程序滚动，避免刚跳转就被 scroll 事件再次暂停跟随
        subtitleListIgnoreScrollEvent = true;
        updateSubtitleListHighlight();
        scrollSubtitleListToIndex(getListFollowIndex() >= 0 ? getListFollowIndex() : index, true);
        clearTimeout(seekToSubtitleIndex._followT);
        seekToSubtitleIndex._followT = setTimeout(() => {
            subtitleListIgnoreScrollEvent = false;
        }, 400);

        // 同步画面字幕
        if (subtitleElement && subtitlesEnabled) {
            subtitleElement.textContent = sub.text || '';
            subtitleElement.style.display = 'block';
        }

        const preview = String(sub.text || '').replace(/\s+/g, ' ').trim().slice(0, 36);
        toast(`跳转 ${formatSubTime(sub.start)}${preview ? ' · ' + preview : ''}`);
        showStatus('subtitle-status', `已跳转到第 ${index + 1} 条 · ${formatSubTime(sub.start)}`, 'success');
    }

    // ======================== 番号识别 ========================
    function getMovieID() {
        try {
            const blobs = [];
            if (document.title) blobs.push(document.title);
            document.querySelectorAll('h1, h1.entry-title, .archive-title h1, .post-title h1, .post-meta, .dz_view').forEach(el => {
                const t = (el.textContent || '').trim();
                if (t) blobs.push(t);
            });
            const og = document.querySelector('meta[property="og:title"]')?.content;
            if (og) blobs.push(og);
            const text = blobs.join(' | ');

            let m = text.match(/FC2\s*[-_]?\s*PPV\s*[-_]?\s*(\d{5,})/i)
                || text.match(/FC2PPV\s*[-_]?\s*(\d{5,})/i)
                || text.match(/FC2[-_\s]+(\d{6,})/i);
            if (m) return `FC2-PPV-${m[1]}`;

            m = text.match(/\b([A-Z]{2,12})[-_\s]?(\d{2,5})(?:[-_](\d{1,3}))?\b/i);
            if (m) {
                const core = `${m[1].toUpperCase()}-${m[2]}`;
                return m[3] ? `${core}-${m[3]}` : core;
            }

            const h1 = document.querySelector('h1')?.textContent || '';
            const h1Match = h1.match(MOVIE_ID_PATTERN);
            if (h1Match) return h1Match[0].toUpperCase();

            const urlMatch = window.location.href.match(MOVIE_ID_PATTERN);
            if (urlMatch) return urlMatch[0].toUpperCase();
        } catch (e) {
            console.error('提取番号失败:', e);
        }
        return '';
    }

    // ======================== postMessage 通信 ========================
    function broadcastToDescendants(win, message, depth) {
        if (!win || depth > 12) return;
        let len = 0;
        try { len = win.frames ? win.frames.length : 0; } catch (_) { len = 0; }
        for (let i = 0; i < len; i++) {
            let child = null;
            try { child = win.frames[i]; } catch (_) { child = null; }
            if (!child) continue;
            try { child.postMessage(message, '*'); } catch (_) {}
            try { broadcastToDescendants(child, message, depth + 1); } catch (_) {}
        }
    }

    function buildSubtitlePayload(extra = {}) {
        const cleared = !!extra.cleared;
        return {
            ns: MSG_NS,
            type: 'subtitle-payload',
            payload: {
                hostInstanceId: INSTANCE_ID,
                pageKey: (location.pathname || '/'),
                originalText: cleared ? '' : (originalSubtitleText || ''),
                subtitles: cleared ? [] : (subtitles.length <= 1500 ? subtitles : []),
                offset: subtitleOffset,
                enabled: extra.enabled != null ? extra.enabled : subtitlesEnabled,
                style: {
                    size: subtitleStyle.size,
                    position: subtitleStyle.position,
                    color: subtitleStyle.color,
                    bgColor: subtitleStyle.bgColor,
                    bgOpacity: subtitleStyle.bgOpacity
                },
                cleared,
                updatedAt: Date.now()
            }
        };
    }

    let lastPublishAt = 0;
    function publishSubtitleToPlayers(extra = {}) {
        if (!isSupjavHost() || !isTopWindow()) return;
        const now = Date.now();
        if (!extra.cleared && !extra.force && (now - lastPublishAt) < 800) return;
        lastPublishAt = now;
        const payload = buildSubtitlePayload(extra);
        broadcastToDescendants(window, payload, 0);
        try {
            document.querySelectorAll('iframe').forEach((iframe) => {
                try {
                    if (iframe.contentWindow) iframe.contentWindow.postMessage(payload, '*');
                } catch (_) {}
            });
        } catch (_) {}
    }

    // 发送播放器控制命令（广播 + 直接 post 到所有 iframe，提高到达率）
    function postToAllFrames(message) {
        broadcastToDescendants(window, message, 0);
        try {
            document.querySelectorAll('iframe').forEach((iframe) => {
                try {
                    if (iframe.contentWindow) iframe.contentWindow.postMessage(message, '*');
                } catch (_) {}
            });
        } catch (_) {}
    }

    function sendPlayerCommand(cmd) {
        if (!isSupjavHost() || !isTopWindow()) return;
        if (cmd && cmd.type === 'pause') {
            supjavUserPaused = true;
        } else if (cmd && cmd.type === 'play') {
            supjavUserPaused = false;
        }
        // 用户已暂停时，忽略自动触发的 play（无 force 标记）
        if (cmd && cmd.type === 'play' && supjavUserPaused && !cmd.force) {
            return;
        }
        const payload = {
            ...cmd,
            ts: Date.now(),
            id: `${Date.now()}-${++playerCommandSeq}`
        };
        const message = { ns: MSG_NS, type: 'player-cmd', payload };
        postToAllFrames(message);
        // pause 多补几次确保压过残留的 play；play 少重试，避免盖住后续 pause
        const retries = (cmd && cmd.type === 'pause')
            ? [80, 200, 450, 900, 1600]
            : (cmd && cmd.type === 'play')
                ? [120, 400]
                : [80, 200, 450, 900, 1600];
        retries.forEach(ms => {
            setTimeout(() => {
                if (cmd && cmd.type === 'play' && supjavUserPaused && !cmd.force) return;
                postToAllFrames(message);
            }, ms);
        });
    }

    let hostPlayerBridgeReady = false;
    let hostPublishTimer = null;
    let hostIframeObserver = null;
    let hostMessageHandler = null;

    let hostListSyncTimer = null;
    let hostProgressListenerBound = false;

    function startHostListSync() {
        if (!isTopWindow() || !isHostPage()) return;
        if (hostListSyncTimer) return;
        hostListSyncTimer = setInterval(() => {
            if (!subtitles.length) return;
            try {
                const v =
                    (typeof missavGetMainVideo === 'function' ? missavGetMainVideo() : null) ||
                    (videoElement && document.contains(videoElement) ? videoElement : null) ||
                    findVideoElement();
                if (v instanceof HTMLVideoElement && Number.isFinite(v.currentTime)) {
                    syncSubtitleListToTime(v.currentTime);
                }
            } catch (_) {}
        }, 250);
    }

    function bindHostProgressListener() {
        if (!isTopWindow() || hostProgressListenerBound) return;
        hostProgressListenerBound = true;
        window.addEventListener('message', (e) => {
            const data = e.data;
            if (!data || data.ns !== MSG_NS) return;
            if (data.type === 'playback-progress') {
                const t = data.payload && data.payload.currentTime;
                if (typeof t === 'number' && Number.isFinite(t)) {
                    syncSubtitleListToTime(t);
                }
            }
        });
    }

    function listenPlayerReadyOnHost() {
        if (!isSupjavHost() || !isTopWindow()) return;
        if (hostPlayerBridgeReady) return;
        hostPlayerBridgeReady = true;
        bindHostProgressListener();
        startHostListSync();

        hostMessageHandler = (e) => {
            const data = e.data;
            if (!data || data.ns !== MSG_NS) return;
            if (data.type === 'player-ready') {
                try {
                    const msg = buildSubtitlePayload();
                    if (e.source && e.source.postMessage) {
                        e.source.postMessage(msg, '*');
                    }
                } catch (_) {}
                if (originalSubtitleText || subtitles.length > 0) {
                    publishSubtitleToPlayers({ force: true });
                }
                return;
            }
            if (data.type === 'playback-progress') {
                const t = data.payload && data.payload.currentTime;
                if (typeof t === 'number' && Number.isFinite(t)) {
                    syncSubtitleListToTime(t);
                }
            }
        };
        window.addEventListener('message', hostMessageHandler);

        hostPublishTimer = setInterval(() => {
            if (originalSubtitleText || subtitles.length > 0) publishSubtitleToPlayers();
        }, 4000);

        try {
            hostIframeObserver = new MutationObserver(() => {
                if (originalSubtitleText || subtitles.length > 0) {
                    setTimeout(() => publishSubtitleToPlayers({ force: true }), 300);
                }
            });
            const startObs = () => {
                if (document.body && hostIframeObserver) {
                    hostIframeObserver.observe(document.body, { childList: true, subtree: true });
                }
            };
            if (document.body) startObs();
            else document.addEventListener('DOMContentLoaded', startObs, { once: true });
        } catch (_) {}
    }

    // 中继帧
    let relayFrameInited = false;
    function initRelayFrame() {
        if (relayFrameInited) return;
        relayFrameInited = true;
        window.addEventListener('message', (e) => {
            const data = e.data;
            if (!data || data.ns !== MSG_NS) return;
            if (data.type === 'subtitle-payload' || data.type === 'player-cmd') {
                broadcastToDescendants(window, data, 0);
                try {
                    document.querySelectorAll('iframe').forEach((iframe) => {
                        try {
                            if (iframe.contentWindow && iframe.contentWindow !== e.source) {
                                iframe.contentWindow.postMessage(data, '*');
                            }
                        } catch (_) {}
                    });
                } catch (_) {}
            } else if (data.type === 'player-ready' || data.type === 'playback-progress') {
                if (e.source === window) return;
                try {
                    if (window.parent && window.parent !== window) {
                        window.parent.postMessage(data, '*');
                    }
                } catch (_) {}
            }
        });
    }

    // ======================== 选服逻辑（SupJav） ========================
    function normalizeServerName(text) {
        return String(text || '').replace(/\s+/g, '').toUpperCase();
    }

    function findServerButtons() {
        const candidates = [
            ...document.querySelectorAll('.btn-server'),
            ...document.querySelectorAll('a.btn-server, button.btn-server, [class*="btn-server"]'),
            ...document.querySelectorAll('[data-link]')
        ];
        return Array.from(new Set(candidates)).filter(el => {
            if (!(el instanceof HTMLElement)) return false;
            const t = normalizeServerName(el.textContent);
            return t.length > 0 && t.length < 48;
        });
    }

    function isServerActive(btn) {
        const cls = String(btn.className || '').toLowerCase();
        const aria = (btn.getAttribute('aria-pressed') || '').toLowerCase();
        return /\b(active|selected|current|on)\b/.test(cls) || aria === 'true';
    }

    function buttonMatchesPref(btnText, pref) {
        const name = normalizeServerName(btnText);
        const target = normalizeServerName(pref);
        if (!name || !target) return false;
        if (target === 'STREAMTAPE') {
            return name.includes('STREAMTAPE') || name.includes('STAPE') ||
                (name.includes('STREAM') && name.includes('TAPE'));
        }
        if (target === 'ST') {
            if (name.includes('FST')) return false;
            if (name.includes('STREAMTAPE') || name.includes('STAPE')) return false;
            return name === 'ST' || /^ST[-_#]/.test(name) || /^ST\d/.test(name);
        }
        if (target === 'TV') return name === 'TV' || /^TV[-_#]/.test(name) || /^TV\d/.test(name);
        if (target === 'FST') {
            return name === 'FST' || name.includes('FST') || name.includes('EMTURBO') ||
                (name.includes('TURBO') && !name.includes('STREAM'));
        }
        if (target === 'VOE') return name === 'VOE' || name.includes('VOE');
        if (target === 'EVS') return name === 'EVS' || name.includes('EVS');
        if (target === 'VAS') return name === 'VAS' || name.includes('VAS');
        if (target === 'LUC') return name === 'LUC' || name.includes('LUC');
        if (target === 'DS') return name === 'DS' || name.includes('DS') || name.includes('DOOD');
        return name === target || name.startsWith(target + '-') || name.startsWith(target + '_') ||
            name.startsWith(target + '#');
    }

    function pickServerButton() {
        const buttons = findServerButtons();
        if (!buttons.length) return null;
        const list = (serverPriority && serverPriority.length) ? serverPriority : SERVER_CONFIG.defaultServerPriority;
        for (const pref of list) {
            const hit = buttons.find(b => buttonMatchesPref(b.textContent, pref));
            if (hit) return hit;
        }
        return null;
    }

    function clickServerButton(btn) {
        if (!btn) return;
        try {
            btn.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        } catch (_) {}
        try {
            btn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
            btn.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window }));
            btn.click();
        } catch (_) {
            try { btn.click(); } catch (__) {}
        }
    }

    function autoSelectServer(force = false) {
        if (!force && serverSelectDone) return true;
        if (!isSupjavHost() || !isTopWindow()) return true;
        const btn = pickServerButton();
        if (!btn) return false;

        if (!force && isServerActive(btn)) {
            serverSelectDone = true;
            return true;
        }

        clickServerButton(btn);

        const needSecondClick = force || !isServerActive(btn);
        if (needSecondClick) {
            setTimeout(() => {
                const again = pickServerButton();
                if (again) clickServerButton(again);
            }, 450);
        }

        serverSelectDone = true;
        const name = (btn.textContent || '').trim() || '默认';
        setTimeout(() => toast(`已切换：${name}`), 300);
        return true;
    }

    function startServerAutoSelect(force = false) {
        if (!isSupjavHost() || !isTopWindow() || !isVideoPage()) return;
        if (force) serverSelectDone = false;
        const started = Date.now();
        const tick = () => {
            if (serverSelectDone || Date.now() - started > SERVER_CONFIG.serverRetryMaxMs) return;
            autoSelectServer(force);
            if (!serverSelectDone) setTimeout(tick, SERVER_CONFIG.serverRetryInterval);
        };
        tick();
        // 选服后仅尝试有限次自动播放；用户暂停后不再拉起
        [800, 2000].forEach(ms => {
            setTimeout(() => {
                if (supjavUserPaused) return;
                sendPlayerCommand({ type: 'play' });
            }, ms);
        });
    }


    let seekBarStylesInjected = false;
    function ensureSeekBarStyles() {
        if (seekBarStylesInjected) return;
        seekBarStylesInjected = true;
        try {
            GM_addStyle(`
                #sj-seek-bar, #mv-seek-bar {
                    width: 100% !important; margin: 8px 0 12px !important; box-sizing: border-box !important;
                    position: relative !important; z-index: 50 !important; display: block !important;
                    visibility: visible !important; opacity: 1 !important;
                }
                #sj-seek-bar .sj-seek-inner, #mv-seek-bar .sj-seek-inner {
                    display: flex !important; align-items: center !important; justify-content: space-between !important;
                    gap: 10px !important; flex-wrap: wrap !important;
                    padding: 10px 12px !important; border-radius: 14px !important;
                    background: rgba(12, 14, 18, 0.92) !important; border: 1px solid rgba(255,255,255,0.08) !important;
                }
                #sj-seek-bar .sj-seek-group, #mv-seek-bar .sj-seek-group {
                    display: flex !important; align-items: center !important; gap: 8px !important; flex-wrap: wrap !important;
                }
                #sj-seek-bar .sj-seek-mid, #mv-seek-bar .sj-seek-mid {
                    justify-content: center !important; flex: 1 !important; min-width: 140px !important;
                }
                #sj-seek-bar .sj-seek-btn, #mv-seek-bar .sj-seek-btn,
                #sj-seek-bar .sj-rate-btn, #mv-seek-bar .sj-rate-btn {
                    height: 34px !important; min-width: 56px !important; padding: 0 12px !important; border-radius: 999px !important;
                    border: 1px solid rgba(255,255,255,0.12) !important; background: rgba(255,255,255,0.06) !important;
                    color: rgba(255,255,255,0.95) !important; font-size: 13px !important; font-weight: 700 !important;
                    cursor: pointer !important; white-space: nowrap !important;
                }
                #sj-seek-bar .sj-rate-btn, #mv-seek-bar .sj-rate-btn { min-width: 72px !important; }
                #sj-seek-bar .sj-seek-btn:hover, #mv-seek-bar .sj-seek-btn:hover,
                #sj-seek-bar .sj-rate-btn:hover, #mv-seek-bar .sj-rate-btn:hover {
                    background: rgba(124, 156, 255, 0.22) !important; border-color: rgba(124, 156, 255, 0.35) !important;
                }
                #sj-seek-bar .sj-rate-wrap, #mv-seek-bar .sj-rate-wrap {
                    position: relative !important; display: inline-flex !important; align-items: center !important;
                }
                #sj-seek-bar .sj-rate-menu, #mv-seek-bar .sj-rate-menu {
                    display: none !important; position: absolute !important; left: 50% !important;
                    bottom: calc(100% + 8px) !important; transform: translateX(-50%) !important;
                    min-width: 100px !important; padding: 6px !important; border-radius: 14px !important;
                    background: rgba(18, 20, 28, 0.96) !important; border: 1px solid rgba(255,255,255,0.12) !important;
                    box-shadow: 0 12px 32px rgba(0,0,0,.45) !important; z-index: 2147483000 !important;
                }
                #sj-seek-bar .sj-rate-menu.open, #mv-seek-bar .sj-rate-menu.open { display: block !important; }
                #sj-seek-bar .sj-rate-item, #mv-seek-bar .sj-rate-item {
                    display: flex !important; align-items: center !important; justify-content: space-between !important;
                    width: 100% !important; height: 34px !important; padding: 0 12px !important;
                    border: none !important; border-radius: 10px !important; background: transparent !important;
                    color: #fff !important; font-size: 13px !important; font-weight: 600 !important; cursor: pointer !important;
                }
                #sj-seek-bar .sj-rate-item:hover, #mv-seek-bar .sj-rate-item:hover { background: rgba(255,255,255,0.08) !important; }
                #sj-seek-bar .sj-rate-item.active, #mv-seek-bar .sj-rate-item.active { background: rgba(90, 110, 200, 0.55) !important; }
            `);
        } catch (_) {}
    }

    // ======================== Seek Bar（仅 SupJav .html 详情页） ========================
    let seekBarEl = null;

    function isHtmlDetailPage() {
        return /\.html$/i.test(location.pathname);
    }

    function buildSeekBar() {
        if (!isSupjavHost() || !isTopWindow() || !isHtmlDetailPage() || seekBarEl) return;
        ensureSeekBarStyles();

        const mount =
            document.querySelector('#player-wrap') ||
            document.querySelector('.player-wrap') ||
            document.querySelector('.video-container') ||
            document.querySelector('#dz_video') ||
            document.querySelector('iframe')?.parentElement ||
            document.querySelector('.entry-content') ||
            document.querySelector('main');

        if (!mount || !mount.parentNode) return;

        const rates = [0.75, 1, 1.25, 1.5, 1.75, 2, 3];

        seekBarEl = document.createElement('div');
        seekBarEl.id = 'sj-seek-bar';
        seekBarEl.innerHTML = `
            <div class="sj-seek-inner">
                <div class="sj-seek-group">
                    <button type="button" class="sj-seek-btn" data-delta="-180">« 3m</button>
                    <button type="button" class="sj-seek-btn" data-delta="-60">‹ 1m</button>
                    <button type="button" class="sj-seek-btn" data-delta="-30">‹ 30s</button>
                    <button type="button" class="sj-seek-btn" data-delta="-10">‹ 10s</button>
                    <button type="button" class="sj-seek-btn" data-delta="-3">‹ 3s</button>
                </div>
                <div class="sj-seek-group sj-seek-mid">
                    <button type="button" class="sj-seek-btn" data-cmd="toggle" id="sj-play-toggle" title="播放/暂停">▶</button>
                    <div class="sj-rate-wrap">
                        <button type="button" class="sj-rate-btn" id="sj-rate-toggle">倍速 1×</button>
                        <div class="sj-rate-menu" id="sj-rate-menu">
                            ${rates.map(r => `
                                <button type="button" class="sj-rate-item${r === 1 ? ' active' : ''}" data-rate="${r}">
                                    <span>${r}×</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <div class="sj-seek-group">
                    <button type="button" class="sj-seek-btn" data-delta="3">3s ›</button>
                    <button type="button" class="sj-seek-btn" data-delta="10">10s ›</button>
                    <button type="button" class="sj-seek-btn" data-delta="30">30s ›</button>
                    <button type="button" class="sj-seek-btn" data-delta="60">1m ›</button>
                    <button type="button" class="sj-seek-btn" data-delta="180">3m »</button>
                </div>
            </div>
        `;

        if (mount.nextSibling) mount.parentNode.insertBefore(seekBarEl, mount.nextSibling);
        else mount.parentNode.appendChild(seekBarEl);

        const rateToggle = seekBarEl.querySelector('#sj-rate-toggle');
        const rateMenu = seekBarEl.querySelector('#sj-rate-menu');

        const setRateUI = (rate) => {
            if (rateToggle) rateToggle.textContent = `倍速 ${rate}×`;
            seekBarEl.querySelectorAll('.sj-rate-item').forEach(item => {
                item.classList.toggle('active', parseFloat(item.dataset.rate) === rate);
            });
        };

        rateToggle?.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            rateMenu?.classList.toggle('open');
        });

        rateMenu?.addEventListener('click', (e) => {
            const item = e.target.closest('.sj-rate-item');
            if (!item) return;
            e.preventDefault();
            e.stopPropagation();
            const rate = parseFloat(item.dataset.rate);
            if (!Number.isFinite(rate)) return;
            setRateUI(rate);
            rateMenu.classList.remove('open');
            sendPlayerCommand({ type: 'rate', value: rate });
            toast(`倍速 ${rate}×`);
        });

        document.addEventListener('click', (e) => {
            if (!seekBarEl?.contains(e.target)) rateMenu?.classList.remove('open');
        });

        seekBarEl.addEventListener('click', (e) => {
            const btn = e.target.closest('.sj-seek-btn');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            if (btn.dataset.cmd === 'toggle') {
                const isPauseIcon = (btn.dataset.playing === '1') || /❚|暂停|pause/i.test(btn.textContent || '');
                if (isPauseIcon) {
                    sendPlayerCommand({ type: 'pause' });
                    btn.textContent = '▶';
                    btn.dataset.playing = '0';
                    toast('已暂停');
                } else {
                    sendPlayerCommand({ type: 'play' });
                    btn.textContent = '❚❚';
                    btn.dataset.playing = '1';
                    toast('播放中');
                }
                return;
            }
            const delta = parseFloat(btn.dataset.delta);
            if (!Number.isFinite(delta)) return;
            sendPlayerCommand({ type: 'seek', delta });
            toast(`跳转 ${delta > 0 ? '+' : ''}${delta}s`);
        });

        setRateUI(1);
        setTimeout(() => sendPlayerCommand({ type: 'rate', value: 1 }), 500);
    }

    // ======================== 自动搜索 ========================
    let searchRequestId = 0;
    let javzimuCaptchaId = '';
    let javzimuPendingKeyword = '';
    let javzimuCaptchaPending = false;
    let javzimuOcrAutoRetry = 0;
    const JAVZIMU_OCR_MAX_RETRY = 2;

    function searchCacheStorageKey() {
        return 'subtitleSearchCache:' + (location.pathname || '/');
    }

    function saveSearchCache() {
        try {
            sessionStorage.setItem(searchCacheStorageKey(), JSON.stringify(searchCache));
        } catch (_) {}
    }

    function loadSearchCache() {
        try {
            const saved = sessionStorage.getItem(searchCacheStorageKey());
            if (saved) {
                searchCache = JSON.parse(saved);
            } else {
                searchCache = { keyword: '', source: '', results: [] };
            }
        } catch (e) {
            searchCache = { keyword: '', source: '', results: [] };
        }
    }

    async function performAutoSearch() {
        const keyword = document.getElementById('auto-search-keyword').value.trim();
        const source = document.getElementById('subtitle-source').value;
        const resultsContainer = document.getElementById('search-results');

        if (!keyword) {
            showStatus('search-status', '请输入关键词', 'error');
            return;
        }

        if (searchCache.keyword === keyword && searchCache.source === source && searchCache.results.length > 0) {
            hideJavzimuCaptcha();
            javzimuCaptchaPending = false;
            showStatus('search-status', `显示缓存结果 (${searchCache.results.length} 条)`, 'info');
            displaySearchResults(searchCache.results);
            return;
        }

        const reqId = ++searchRequestId;
        javzimuCaptchaPending = false;
        showStatus('search-status', `正在从 ${source} 搜索...`, 'info');
        resultsContainer.style.display = 'none';

        try {
            const searchMap = {
                'xunlei': searchXunleiList,
                'subtitlecat': searchSubtitleCatList,
                'javzimu': searchJavZimuList
            };

            const searchFn = searchMap[source];
            if (!searchFn) throw new Error(`不受支持的搜索源: ${source}`);

            const results = await searchFn(keyword);

            if (reqId !== searchRequestId) return;
            if (javzimuCaptchaPending) return;

            searchCache = { keyword, source, results };
            saveSearchCache();

            if (results.length === 0) {
                showStatus('search-status', '未找到相关字幕', 'warning');
                return;
            }

            showStatus('search-status', `找到 ${results.length} 个字幕`, 'success');
            displaySearchResults(results);
        } catch (error) {
            if (reqId !== searchRequestId) return;
            console.error('自动搜索出错:', error);
            showStatus('search-status', `执行出错: ${error.message}`, 'error');
        }
    }

    function displaySearchResults(results) {
        const container = document.getElementById('search-results');
        container.innerHTML = '';
        container.style.display = 'block';

        results.forEach((item) => {
            const div = document.createElement('div');
            div.style.cssText = 'padding: 6px 8px; cursor: pointer; border-radius: 3px; margin-bottom: 2px; font-size: 11px; color: #ddd; background: #333; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;';
            div.textContent = item.name;
            div.title = item.name;
            div.addEventListener('mouseenter', () => div.style.background = '#444');
            div.addEventListener('mouseleave', () => div.style.background = '#333');
            div.addEventListener('click', () => loadSubtitleFromResult(item));
            container.appendChild(div);
        });
    }

    async function loadSubtitleFromResult(item) {
        showStatus('search-status', `正在加载: ${item.name}`, 'info');

        let finalUrl = item.url;

        if (item.isJavzimu || (finalUrl && finalUrl.includes('javzimu.com'))) {
            showStatus('search-status', `正在加载: ${item.name}（防限流延迟中...）`, 'info');
            await new Promise(r => setTimeout(r, 800));
        }

        if (item.needsExtract) {
            try {
                const landingResponse = await gmFetch(item.url);
                if (landingResponse.status !== 200) {
                    throw new Error(`访问详情页失败: ${landingResponse.status}`);
                }

                const parser = new DOMParser();
                const landingDoc = parser.parseFromString(landingResponse.responseText, 'text/html');

                const langPriorities = ['download_zh-CN', 'download_zh-TW', 'download_zh', 'download_en'];
                let downloadHref = '';

                for (const langId of langPriorities) {
                    const dlLink = landingDoc.getElementById(langId) || landingDoc.querySelector(`a.green-link[id*="${langId}"]`);
                    if (dlLink && dlLink.getAttribute('href')) {
                        downloadHref = dlLink.getAttribute('href');
                        break;
                    }
                }

                if (!downloadHref) {
                    const anyGreenLink = landingDoc.querySelector('a.green-link');
                    if (anyGreenLink) downloadHref = anyGreenLink.getAttribute('href');
                }

                if (!downloadHref) {
                    showStatus('search-status', '未找到下载链接', 'warning');
                    return;
                }

                finalUrl = new URL(downloadHref, 'https://www.subtitlecat.com').href;
            } catch (e) {
                showStatus('search-status', `提取下载链接失败: ${e.message}`, 'error');
                return;
            }
        }

        document.getElementById('subtitle-url-input').value = finalUrl;
        loadSubtitle();
    }

    // ---------- javzimu 验证码 ----------
    function hideJavzimuCaptcha() {
        const box = document.getElementById('javzimu-captcha-box');
        if (box) box.style.display = 'none';
        javzimuCaptchaId = '';
        const input = document.getElementById('javzimu-captcha-input');
        if (input) input.value = '';
    }

    function showJavzimuCaptcha() {
        const box = document.getElementById('javzimu-captcha-box');
        if (box) box.style.display = 'block';
    }

    async function loadJavzimuCaptcha() {
        showStatus('search-status', '正在获取验证码...', 'loading');
        try {
            const res = await gmFetch('https://javzimu.com/api/captcha/challenge', {
                anonymous: false,
                headers: {
                    'Accept': 'application/json',
                    'Referer': 'https://javzimu.com/',
                    'Origin': 'https://javzimu.com',
                    'User-Agent': navigator.userAgent
                }
            });

            let data;
            try {
                data = JSON.parse(res.responseText);
            } catch (e) {
                if (res.responseText && res.responseText.includes('Just a moment')) {
                    throw new Error('被 Cloudflare 拦截，请先在浏览器打开 javzimu.com 完成人机验证');
                }
                throw new Error(`获取验证码失败: HTTP ${res.status}`);
            }

            if (!res.status || res.status !== 200 || !data.captchaId || !data.image) {
                if (data && data.captcha_blocked) {
                    throw new Error('验证码被暂时封锁，请稍后再试');
                }
                throw new Error((data && data.error) || `获取验证码失败: HTTP ${res.status}`);
            }

            javzimuCaptchaId = data.captchaId;
            const img = document.getElementById('javzimu-captcha-img');
            img.src = data.image;
            showJavzimuCaptcha();
            const input = document.getElementById('javzimu-captcha-input');
            input.value = '';
            input.focus();
            showStatus('search-status', '请输入验证码后提交', 'warning');

            const autoOcr = document.getElementById('javzimu-ocr-auto');
            if ((!autoOcr || autoOcr.checked) && javzimuOcrAutoRetry < JAVZIMU_OCR_MAX_RETRY) {
                setTimeout(() => runCaptchaOCR(true), 200);
            } else if (javzimuOcrAutoRetry >= JAVZIMU_OCR_MAX_RETRY) {
                setOcrStatus('请手动输入', '#ff9800');
                showStatus('search-status', 'OCR 已尝试 2 次失败，请手动输入验证码', 'warning');
            }
        } catch (e) {
            console.error('加载验证码失败:', e);
            showStatus('search-status', e.message || '获取验证码失败', 'error');
        }
    }

    let tesseractLoading = null;
    let tesseractWorker = null;

    function setOcrStatus(text, color) {
        const el = document.getElementById('javzimu-ocr-status');
        if (!el) return;
        el.textContent = text ? `· ${text}` : '';
        el.style.color = color || '#888';
    }

    async function ensureTesseractWorker() {
        if (tesseractWorker) return tesseractWorker;
        if (!tesseractLoading) {
            tesseractLoading = (async () => {
                if (typeof Tesseract === 'undefined') {
                    await new Promise((resolve, reject) => {
                        const s = document.createElement('script');
                        s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
                        s.onload = resolve;
                        s.onerror = () => reject(new Error('Tesseract.js 加载失败'));
                        document.head.appendChild(s);
                    });
                }
                setOcrStatus('初始化 OCR...', '#FFC107');
                const worker = await Tesseract.createWorker('eng', 1, { logger: () => {} });
                await worker.setParameters({
                    tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
                    tessedit_pageseg_mode: '7'
                });
                tesseractWorker = worker;
                return worker;
            })().catch((e) => {
                tesseractLoading = null;
                throw e;
            });
        }
        return tesseractLoading;
    }

    function preprocessCaptchaImage(imgEl) {
        return new Promise((resolve, reject) => {
            const src = imgEl.src;
            if (!src) return reject(new Error('无验证码图片'));

            const image = new Image();
            image.crossOrigin = 'anonymous';
            image.onload = () => {
                const scale = 3;
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(image.width * scale, 150);
                canvas.height = Math.max(image.height * scale, 50);
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

                try {
                    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const d = imgData.data;
                    for (let i = 0; i < d.length; i += 4) {
                        const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
                        const v = gray < 140 ? 0 : 255;
                        d[i] = d[i + 1] = d[i + 2] = v;
                    }
                    ctx.putImageData(imgData, 0, 0);
                } catch (e) {}

                resolve(canvas.toDataURL('image/png'));
            };
            image.onerror = () => reject(new Error('验证码图片加载失败'));
            image.src = src;
        });
    }

    async function runCaptchaOCR(autoSubmit) {
        const img = document.getElementById('javzimu-captcha-img');
        const input = document.getElementById('javzimu-captcha-input');
        if (!img || !img.src) {
            showStatus('search-status', '请先获取验证码', 'error');
            return;
        }

        try {
            setOcrStatus('识别中...', '#FFC107');
            showStatus('search-status', 'OCR 识别验证码中...', 'loading');

            const worker = await ensureTesseractWorker();
            const processed = await preprocessCaptchaImage(img);
            const result = await worker.recognize(processed);
            let text = (result && result.data && result.data.text) ? result.data.text : '';
            text = text.replace(/[^0-9a-zA-Z]/g, '').trim();

            if (!text) {
                setOcrStatus('识别失败', '#f44336');
                showStatus('search-status', 'OCR 未识别出内容，请手动输入或刷新', 'warning');
                return;
            }

            input.value = text;
            setOcrStatus(`识别: ${text}`, '#4CAF50');
            showStatus('search-status', `OCR 结果: ${text}`, 'success');

            if (autoSubmit) {
                const autoOcr = document.getElementById('javzimu-ocr-auto');
                if (!autoOcr || autoOcr.checked) {
                    setTimeout(() => submitJavzimuCaptcha(), 150);
                }
            }
        } catch (e) {
            console.error('OCR 失败:', e);
            setOcrStatus('OCR 失败', '#f44336');
            showStatus('search-status', `OCR 失败: ${e.message || e}，请手动输入`, 'error');
        }
    }

    async function submitJavzimuCaptcha() {
        const answer = document.getElementById('javzimu-captcha-input').value.trim();
        if (!answer) {
            showStatus('search-status', '请输入验证码', 'error');
            return;
        }
        if (!javzimuCaptchaId) {
            showStatus('search-status', '验证码已失效，请刷新', 'error');
            await loadJavzimuCaptcha();
            return;
        }

        showStatus('search-status', '正在验证...', 'loading');
        try {
            const res = await gmFetch('https://javzimu.com/api/captcha/verify', {
                method: 'POST',
                anonymous: false,
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Referer': 'https://javzimu.com/',
                    'Origin': 'https://javzimu.com',
                    'User-Agent': navigator.userAgent
                },
                data: JSON.stringify({ captchaId: javzimuCaptchaId, answer })
            });

            let data = {};
            try { data = JSON.parse(res.responseText); } catch (e) {}

            if (res.status !== 200) {
                if (data.refresh || data.captcha_required) {
                    javzimuOcrAutoRetry++;
                    showStatus('search-status', '验证码错误，请重新输入', 'error');
                    await loadJavzimuCaptcha();
                    return;
                }
                throw new Error(data.error || `验证失败: HTTP ${res.status}`);
            }

            if (data.captcha_required || data.success === false) {
                javzimuOcrAutoRetry++;
                showStatus('search-status', data.error || '验证未通过，请重试', 'error');
                await loadJavzimuCaptcha();
                return;
            }

            javzimuOcrAutoRetry = 0;
            hideJavzimuCaptcha();
            javzimuCaptchaPending = false;
            if (searchCache.source === 'javzimu') {
                searchCache = { keyword: '', source: '', results: [] };
                saveSearchCache();
            }
            showStatus('search-status', '验证成功，正在搜索...', 'success');
            const keyword = javzimuPendingKeyword || document.getElementById('auto-search-keyword').value.trim();
            if (keyword) {
                setTimeout(() => performAutoSearch(), 400);
            } else {
                showStatus('search-status', '验证成功，请输入番号后搜索', 'success');
            }
        } catch (e) {
            console.error('提交验证码失败:', e);
            showStatus('search-status', e.message || '验证失败', 'error');
            javzimuCaptchaPending = true;
            await loadJavzimuCaptcha();
        }
    }

    async function searchJavZimuList(keyword) {
        javzimuPendingKeyword = keyword;
        const searchUrl = `https://javzimu.com/api/search?name=${encodeURIComponent(keyword)}`;
        const searchResponse = await gmFetch(searchUrl, {
            anonymous: false,
            headers: {
                'Accept': 'application/json, text/plain, */*',
                'Referer': 'https://javzimu.com/',
                'Origin': 'https://javzimu.com',
                'User-Agent': navigator.userAgent
            }
        });

        let data = null;
        try {
            data = JSON.parse(searchResponse.responseText);
        } catch (e) {
            if (searchResponse.status === 403 || searchResponse.status === 503 ||
                (searchResponse.responseText && searchResponse.responseText.includes('Just a moment'))) {
                throw new Error('javzimu 被 Cloudflare 拦截，请先在浏览器打开 javzimu.com 完成人机验证后再试');
            }
            if (searchResponse.status !== 200) {
                throw new Error(`javzimu 搜索失败: HTTP ${searchResponse.status}`);
            }
            throw new Error('javzimu 响应解析失败');
        }

        if (data && (data.captcha_required || data.turnstile_required)) {
            javzimuCaptchaPending = true;
            await loadJavzimuCaptcha();
            return [];
        }
        if (data && data.captcha_blocked) {
            throw new Error('javzimu 验证码被暂时封锁，请稍后再试');
        }
        if (data && data.error && !data.data) {
            throw new Error(`javzimu: ${data.error}`);
        }

        if (searchResponse.status !== 200) {
            throw new Error(`javzimu 搜索失败: HTTP ${searchResponse.status}`);
        }

        hideJavzimuCaptcha();

        if (!data.data || data.data.length === 0) return [];

        return data.data.map(item => {
            const params = new URLSearchParams();
            params.append('cid', item.cid);
            params.append('ext', item.ext || 'srt');
            params.append('name', item.name || '');
            if (item._ts != null) params.append('_ts', String(item._ts));
            if (item._sig) params.append('_sig', item._sig);
            return {
                name: item.name + (item.extra_name || ''),
                url: `https://javzimu.com/api/download?${params.toString()}`,
                isJavzimu: true
            };
        });
    }

    async function searchXunleiList(keyword) {
        const searchUrl = `https://api-shoulei-ssl.xunlei.com/oracle/subtitle?name=${encodeURIComponent(keyword)}`;
        const searchResponse = await gmFetch(searchUrl, {
            headers: {
                'Accept': 'application/json',
                'User-Agent': navigator.userAgent
            }
        });

        if (searchResponse.status !== 200) {
            throw new Error(`迅雷搜索失败: ${searchResponse.status}`);
        }

        let data;
        try {
            data = JSON.parse(searchResponse.responseText);
        } catch (e) {
            throw new Error('迅雷响应解析失败');
        }

        if (data.code !== 0 || !data.data || data.data.length === 0) return [];

        const filtered = data.data.filter(item =>
            item.url && item.url.includes('.srt') &&
            item.name && item.name.toUpperCase().includes(keyword.toUpperCase())
        );

        return filtered.map(item => ({
            name: `${item.name}${item.extra_name ? ' (' + item.extra_name + ')' : ''}`,
            url: item.url
        }));
    }

    async function searchSubtitleCatList(keyword) {
        const searchUrl = `https://www.subtitlecat.com/index.php?search=${encodeURIComponent(keyword)}`;
        const searchResponse = await gmFetch(searchUrl);

        if (searchResponse.status !== 200) {
            throw new Error(`SubtitleCat 搜索失败: ${searchResponse.status}`);
        }

        const parser = new DOMParser();
        const searchDoc = parser.parseFromString(searchResponse.responseText, 'text/html');
        const resultLinks = searchDoc.querySelectorAll('table.table tbody tr td a');

        if (resultLinks.length === 0) return [];

        const keywordLower = keyword.toLowerCase();
        const results = [];
        const seen = new Set();
        for (const link of resultLinks) {
            const href = link.getAttribute('href');
            const name = link.textContent.trim();

            if (!name.toLowerCase().includes(keywordLower)) continue;

            if (href && !seen.has(href)) {
                seen.add(href);
                results.push({
                    name: name || `字幕 ${results.length + 1}`,
                    url: new URL(href, 'https://www.subtitlecat.com').href,
                    needsExtract: true
                });
                if (results.length >= 10) break;
            }
        }
        return results;
    }


    // ======================== MissAV Ultimate Pro：去广告 / 快捷键 / 播放器增强 ========================
    const AD_SELECTOR_TEXT = [
        '.ads', '.ad', '.advertisement', '.banner', '.popup', '.popunder', '.floating-ad', '.video-ad',
        '.sticky-ad', '.right-bottom-ad', '.bottom-ad', '.top-ad', '.ts-outstream-video',
        'iframe[src*="exoclick" i]', 'iframe[src*="juicyads" i]', 'iframe[src*="trafficjunky" i]',
        'iframe[src*="myavlive" i]', 'iframe[src*="wy2026" i]', 'iframe[src*="mavrtracktor" i]',
        'iframe[src*="snaptrckr" i]', 'iframe[src*="mayzaent" i]', 'iframe[src*="smartpop" i]',
        'iframe[src*="popads" i]', 'iframe[src*="doubleclick" i]', 'iframe[src*="googlesyndication" i]',
        '[id^="ads-"]', '[id*="_ads"]', '[id*="ad_"]', '[id^="ad-"]', '[class~="ads"]',
        '[class^="ads-"]', '[class*=" ads-"]', '[class^="popup"]', '[class*=" popup"]',
        '[class^="banner"]', '[class*=" banner"]', '[class^="sponsor"]', '[class*=" sponsor"]'
    ].join(',');

    function isOurUI(el) {
        if (!(el instanceof HTMLElement)) return false;
        return !!(el.closest('#subtitle-loader-panel, #subtitle-list-panel, #sj-seek-bar, #mv-seek-bar, .sj-toast-wrap, #mv-play-cluster, #btnControl, .mv-ios-cluster, .mv-quick-control'));
    }

    function isPlayerProtectedElement(el) {
        if (!(el instanceof HTMLElement)) return false;
        if (isOurUI(el)) return true;
        if (el instanceof HTMLVideoElement) return true;
        if (el.matches?.('#video, video, .plyr, .plyr__video-wrapper, video.player')) return true;
        if (el.querySelector?.('video, .plyr, .plyr__video-wrapper')) {
            const r = el.getBoundingClientRect();
            if (r.width >= 280 && r.height >= 140) return true;
        }
        return false;
    }

    function missavRemoveAds(root) {
        if (!isMissavHost() || !isTopWindow()) return;
        const scope = root instanceof HTMLElement ? root : document;
        try {
            const nodes = [];
            if (root instanceof HTMLElement && root.matches?.(AD_SELECTOR_TEXT)) nodes.push(root);
            nodes.push(...scope.querySelectorAll(AD_SELECTOR_TEXT));
            nodes.forEach(el => {
                if (!(el instanceof HTMLElement)) return;
                if (isPlayerProtectedElement(el) || isOurUI(el)) return;
                try { el.remove(); } catch (_) {}
            });
            // 右下角固定浮窗
            scope.querySelectorAll('div, section, aside').forEach(el => {
                if (!(el instanceof HTMLElement) || isOurUI(el) || isPlayerProtectedElement(el)) return;
                const st = getComputedStyle(el);
                if (st.position !== 'fixed' && st.position !== 'sticky') return;
                const r = el.getBoundingClientRect();
                if (r.width < 100 || r.height < 60) return;
                if (r.right >= window.innerWidth - 60 && r.bottom >= window.innerHeight - 60 && r.width <= 520) {
                    try { el.remove(); } catch (_) {}
                }
            });
        } catch (_) {}
    }

    function missavApplyPlaybackRate(rate) {
        const r = clamp(parseFloat(rate) || 1, 0.25, 4);
        basePlaybackRate = r;
        localStorage.setItem(MV_STORE.basePlaybackRate, String(r));
        const v = (typeof missavGetMainVideo === 'function' ? missavGetMainVideo() : null)
            || videoElement
            || document.querySelector('#video video, video.player, .plyr video, video:not(.preview)');
        if (v instanceof HTMLVideoElement) {
            try { v.playbackRate = r; } catch (_) {}
            // 防止站点脚本把倍速打回 1
            if (v.dataset.mvRateGuard !== '1') {
                v.dataset.mvRateGuard = '1';
                let guardCount = 0;
                const guard = setInterval(() => {
                    if (!document.contains(v) || ++guardCount > 20) { clearInterval(guard); return; }
                    if (Math.abs(v.playbackRate - basePlaybackRate) > 0.01) {
                        try { v.playbackRate = basePlaybackRate; } catch (_) {}
                    }
                }, 200);
            }
        }
        try {
            const uw = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
            if (uw.player && 'speed' in uw.player) uw.player.speed = r;
        } catch (_) {}
        const rateBtn = document.getElementById('mv-rate-toggle');
        if (rateBtn) rateBtn.textContent = `倍速 ${r}×`;
        document.querySelectorAll('#mv-rate-menu .sj-rate-item').forEach(item => {
            item.classList.toggle('active', Math.abs(parseFloat(item.dataset.rate) - r) < 0.01);
        });
        return r;
    }

    function missavApplyVolume(val) {
        const vol = clamp(parseFloat(val) || 0, 0, 1);
        volumePreset = vol;
        localStorage.setItem(MV_STORE.volumePreset, String(vol));
        const v = (typeof missavGetMainVideo === 'function' ? missavGetMainVideo() : null)
            || videoElement
            || document.querySelector('#video video, video.player, .plyr video, video:not(.preview)');
        if (v instanceof HTMLVideoElement) {
            try {
                v.muted = vol === 0;
                v.volume = vol;
            } catch (_) {}
        }
        const volBtn = document.getElementById('mv-vol-toggle');
        if (volBtn) volBtn.textContent = `音量 ${Math.round(vol * 100)}%`;
        return vol;
    }

    function missavGetMainVideo() {
        return (
            (videoElement && document.contains(videoElement) && videoElement) ||
            document.querySelector('#video video, video.player, .plyr video, #mainvideo') ||
            document.querySelector('video:not(.preview):not([class*="thumb"])')
        );
    }

    function missavSeekBy(delta) {
        const v = missavGetMainVideo();
        if (!(v instanceof HTMLVideoElement)) return false;
        try {
            const dur = isFinite(v.duration) && v.duration > 0 ? v.duration : 1e9;
            const next = clamp((v.currentTime || 0) + delta, 0, dur);
            const wasPlaying = !v.paused;
            try { v.pause(); } catch (_) {}
            v.currentTime = next;
            if (wasPlaying) v.play().catch(() => {});
            return true;
        } catch (_) {
            return false;
        }
    }

    function missavPlayPause(play) {
        const v = missavGetMainVideo();
        if (!(v instanceof HTMLVideoElement)) return;
        try {
            if (play) {
                const p = v.play();
                if (p && typeof p.then === 'function') p.catch(() => {});
            } else {
                v.pause();
            }
        } catch (_) {}
    }

    function missavEnhancePlayerUI() {
        if (!isMissavHost() || !isTopWindow() || !isVideoPage()) return false;
        const player = missavGetMainVideo();
        if (!(player instanceof HTMLVideoElement)) return false;
        ensureSeekBarStyles();
        videoElement = player;

        // 回到视频按钮
        if (!document.getElementById('btnControl')) {
            const btn = document.createElement('button');
            btn.id = 'btnControl';
            btn.type = 'button';
            btn.setAttribute('aria-label', '回到视频位置');
            btn.textContent = '⤴';
            btn.addEventListener('click', () => {
                (document.querySelector('#video') || player)?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
            });
            document.body.appendChild(btn);
        }

        // 已存在完整控制条则只同步倍速
        let seekBar = document.getElementById('mv-seek-bar');
        if (seekBar) {
            missavApplyPlaybackRate(basePlaybackRate);
            if (volumePreset !== null) missavApplyVolume(volumePreset);
            missavPlayerEnhanced = true;
            return true;
        }

        // 挂载点：播放器容器下方（尽量对齐站点 #video 结构）
        let mount =
            document.querySelector('#video') ||
            player.closest('#video, .plyr, .plyr__video-wrapper, [class*="player"], .relative') ||
            player.parentElement;
        if (mount && !document.querySelector('#video')) {
            try {
                // 便于后续选择器与回到视频按钮定位
                if (mount.id !== 'video' && mount.contains(player)) {
                    const wrapper = mount.closest('div.relative, div[class*="relative"]') || mount;
                    if (!wrapper.id) wrapper.id = 'video';
                    mount = wrapper;
                }
            } catch (_) {}
        }
        if (!mount || !mount.parentNode) {
            // 最后回退：插到 video 后面
            mount = player;
            if (!mount.parentNode) return false;
        }

        const rates = [0.75, 1, 1.25, 1.5, 1.75, 2, 3];
        seekBar = document.createElement('div');
        seekBar.id = 'mv-seek-bar';
        seekBar.innerHTML = `
            <div class="sj-seek-inner">
                <div class="sj-seek-group">
                    <button type="button" class="sj-seek-btn" data-delta="-180">« 3m</button>
                    <button type="button" class="sj-seek-btn" data-delta="-60">‹ 1m</button>
                    <button type="button" class="sj-seek-btn" data-delta="-30">‹ 30s</button>
                    <button type="button" class="sj-seek-btn" data-delta="-10">‹ 10s</button>
                    <button type="button" class="sj-seek-btn" data-delta="-3">‹ 3s</button>
                </div>
                <div class="sj-seek-group sj-seek-mid">
                    <button type="button" class="sj-seek-btn" data-cmd="toggle" id="mv-play-toggle" title="播放/暂停">▶</button>
                    <div class="sj-rate-wrap">
                        <button type="button" class="sj-rate-btn" id="mv-rate-toggle">倍速 ${basePlaybackRate}×</button>
                        <div class="sj-rate-menu" id="mv-rate-menu">
                            ${rates.map(r => `
                                <button type="button" class="sj-rate-item${Math.abs(r - basePlaybackRate) < 0.01 ? ' active' : ''}" data-rate="${r}">
                                    <span>${r}×</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    <div class="sj-rate-wrap" style="margin-left:6px;">
                        <button type="button" class="sj-rate-btn" id="mv-vol-toggle">音量 ${volumePreset === null ? '自动' : Math.round(volumePreset * 100) + '%'}</button>
                        <div class="sj-rate-menu" id="mv-vol-menu">
                            ${VOLUME_PRESETS.map(i => `
                                <button type="button" class="sj-rate-item" data-vol="${i.value}">
                                    <span>${i.label}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <div class="sj-seek-group">
                    <button type="button" class="sj-seek-btn" data-delta="3">3s ›</button>
                    <button type="button" class="sj-seek-btn" data-delta="10">10s ›</button>
                    <button type="button" class="sj-seek-btn" data-delta="30">30s ›</button>
                    <button type="button" class="sj-seek-btn" data-delta="60">1m ›</button>
                    <button type="button" class="sj-seek-btn" data-delta="180">3m »</button>
                </div>
            </div>
        `;
        // 复用 SupJav seek-bar 样式
        seekBar.style.cssText = 'width:100%;margin:8px 0 12px;box-sizing:border-box;';

        if (mount.nextSibling) mount.parentNode.insertBefore(seekBar, mount.nextSibling);
        else mount.parentNode.appendChild(seekBar);

        const rateToggle = seekBar.querySelector('#mv-rate-toggle');
        const rateMenu = seekBar.querySelector('#mv-rate-menu');
        const volToggle = seekBar.querySelector('#mv-vol-toggle');
        const volMenu = seekBar.querySelector('#mv-vol-menu');

        const setRateUI = (rate) => {
            if (rateToggle) rateToggle.textContent = `倍速 ${rate}×`;
            seekBar.querySelectorAll('#mv-rate-menu .sj-rate-item').forEach(item => {
                item.classList.toggle('active', Math.abs(parseFloat(item.dataset.rate) - rate) < 0.01);
            });
        };
        const setVolUI = (vol) => {
            if (volToggle) volToggle.textContent = `音量 ${Math.round(vol * 100)}%`;
        };

        rateToggle?.addEventListener('click', (e) => {
            e.preventDefault(); e.stopPropagation();
            rateMenu?.classList.toggle('open');
            volMenu?.classList.remove('open');
        });
        volToggle?.addEventListener('click', (e) => {
            e.preventDefault(); e.stopPropagation();
            volMenu?.classList.toggle('open');
            rateMenu?.classList.remove('open');
        });

        rateMenu?.addEventListener('click', (e) => {
            const item = e.target.closest('.sj-rate-item');
            if (!item) return;
            e.preventDefault(); e.stopPropagation();
            const rate = parseFloat(item.dataset.rate);
            if (!Number.isFinite(rate)) return;
            missavApplyPlaybackRate(rate);
            setRateUI(rate);
            rateMenu.classList.remove('open');
            toast(`倍速 ${rate}×`);
        });
        volMenu?.addEventListener('click', (e) => {
            const item = e.target.closest('.sj-rate-item');
            if (!item) return;
            e.preventDefault(); e.stopPropagation();
            const vol = parseFloat(item.dataset.vol);
            if (!Number.isFinite(vol)) return;
            missavApplyVolume(vol);
            setVolUI(vol);
            volMenu.classList.remove('open');
            toast(`音量 ${Math.round(vol * 100)}%`);
        });

        document.addEventListener('click', (e) => {
            if (!seekBar.contains(e.target)) {
                rateMenu?.classList.remove('open');
                volMenu?.classList.remove('open');
            }
        });

        seekBar.addEventListener('click', (e) => {
            const btn = e.target.closest('.sj-seek-btn');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            if (btn.dataset.cmd === 'toggle') {
                const v = missavGetMainVideo();
                const isPlaying = v instanceof HTMLVideoElement && !v.paused && !v.ended;
                if (isPlaying) {
                    missavPlayPause(false);
                    btn.textContent = '▶';
                    btn.dataset.playing = '0';
                    toast('已暂停');
                } else {
                    missavPlayPause(true);
                    btn.textContent = '❚❚';
                    btn.dataset.playing = '1';
                    toast('播放中');
                }
                return;
            }
            const delta = parseFloat(btn.dataset.delta);
            if (!Number.isFinite(delta)) return;
            if (missavSeekBy(delta)) {
                toast(`跳转 ${delta > 0 ? '+' : ''}${delta}s`);
            }
        });

        missavApplyPlaybackRate(basePlaybackRate);
        setRateUI(basePlaybackRate);
        if (volumePreset !== null) {
            missavApplyVolume(volumePreset);
            setVolUI(volumePreset);
        }

        // 自动播放（尊重 Enhanced 配置；失败时回退静音）
        if (player.dataset.mvAutoPlayTried !== '1' && ENHANCED_CONFIG.autoPlay) {
            player.dataset.mvAutoPlayTried = '1';
            try {
                if (ENHANCED_CONFIG.autoMute) player.muted = true;
                const p = player.play();
                if (p && typeof p.then === 'function') {
                    p.catch(() => {
                        try {
                            player.muted = true;
                            player.play().catch(() => {});
                        } catch (_) {}
                    });
                }
            } catch (_) {}
        }

        missavPlayerEnhanced = true;
        return true;
    }

    function missavSetupShortcuts() {
        if (!isMissavHost() || !isTopWindow() || missavShortcutsBound) return;
        missavShortcutsBound = true;
        document.addEventListener('keydown', (e) => {
            const tag = e.target?.tagName?.toLowerCase();
            if (e.target?.isContentEditable || tag === 'input' || tag === 'textarea' || tag === 'select') return;
            const key = (e.key || '').toLowerCase();
            const v = missavGetMainVideo();
            if (!(v instanceof HTMLVideoElement)) return;
            if (key === shortcutKeys.accelerate) {
                try { v.playbackRate = accelerationRate; isAcceleratePressed = true; } catch (_) {}
            } else if (key === shortcutKeys.forward) {
                missavSeekBy(skipTime);
            } else if (key === shortcutKeys.backward) {
                missavSeekBy(-skipTime);
            }
        });
        document.addEventListener('keyup', (e) => {
            const key = (e.key || '').toLowerCase();
            if (key === shortcutKeys.accelerate && isAcceleratePressed) {
                const v = missavGetMainVideo();
                if (v instanceof HTMLVideoElement) {
                    try { v.playbackRate = basePlaybackRate; } catch (_) {}
                }
                isAcceleratePressed = false;
            }
        });
    }

    function missavOpenVideoInNewTab() {
        if (!isMissavHost() || !isTopWindow() || !openVideoInNewTab) return;
        document.addEventListener('click', (e) => {
            const a = e.target?.closest?.('a[href]');
            if (!a) return;
            try {
                const url = new URL(a.href, location.href);
                if (url.origin !== location.origin) return;
                const seg = (url.pathname || '').split('/').filter(Boolean);
                if (seg.length !== 1) return;
                if (!MOVIE_PAGE_PATTERN.test(seg[0])) return;
                if (url.pathname === location.pathname) return;
                e.preventDefault();
                e.stopPropagation();
                window.open(url.href, '_blank', 'noopener');
            } catch (_) {}
        }, true);
    }

    function missavStartAdObserver() {
        if (!isMissavHost() || !isTopWindow() || missavAdObserverStarted) return;
        missavAdObserverStarted = true;
        missavRemoveAds(document);
        [800, 2500, 6000].forEach(ms => setTimeout(() => missavRemoveAds(document), ms));
        try {
            const obs = new MutationObserver((muts) => {
                for (const m of muts) {
                    for (const n of m.addedNodes) {
                        if (n instanceof HTMLElement) missavRemoveAds(n);
                    }
                }
            });
            if (document.body) obs.observe(document.body, { childList: true, subtree: true });
        } catch (_) {}
    }

    // ---------- Enhanced Assistant 功能 ----------
    function missavApplyThemeAndViewport() {
        if (!isMissavHost() || !isTopWindow()) return;
        if (ENHANCED_CONFIG.themeColor && !document.querySelector('meta[name="theme-color"][data-mv-enhanced]')) {
            const meta = document.createElement('meta');
            meta.name = 'theme-color';
            meta.content = '#090811';
            meta.setAttribute('data-mv-enhanced', '1');
            document.head?.appendChild(meta);
        }
        if (ENHANCED_CONFIG.viewportFitCover) {
            const viewport = document.querySelector('head > meta[name=viewport]');
            if (viewport && !viewport.dataset.mvEnhanced) {
                viewport.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
                viewport.dataset.mvEnhanced = '1';
            }
        }
        if (ENHANCED_CONFIG.fullTitle) {
            GM_addStyle('div.my-2.text-sm.text-nord4.truncate { white-space: normal !important; }');
        }
    }

    function missavBlockWindowOpen() {
        if (!isMissavHost() || !isTopWindow() || !ENHANCED_CONFIG.blockWindowOpen) return;
        try {
            const uw = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
            if (uw.__mvBlockOpen) return;
            uw.__mvBlockOpen = true;
            uw.open = () => null;
        } catch (_) {}
    }

    function missavSetupBackgroundPlay() {
        if (!isMissavHost() || !isTopWindow() || ENHANCED_CONFIG.autoPauseDisable !== 1) return;
        let windowIsBlurred = false;
        window.addEventListener('blur', () => { windowIsBlurred = true; });
        window.addEventListener('focus', () => { windowIsBlurred = false; });

        const attach = (v) => {
            if (!(v instanceof HTMLVideoElement) || v.dataset.mvBgPlay === '1') return;
            v.dataset.mvBgPlay = '1';
            v.addEventListener('pause', () => {
                if (!windowIsBlurred) return;
                if (ENHANCED_CONFIG.autoPauseDisable !== 1) return;
                try {
                    const p = v.play();
                    if (p && typeof p.then === 'function') p.catch(() => {});
                } catch (_) {}
            });
        };

        const scan = () => {
            const v = missavGetMainVideo();
            if (v) attach(v);
        };
        scan();
        [1000, 3000, 6000].forEach(ms => setTimeout(scan, ms));
        try {
            const obs = new MutationObserver(() => scan());
            if (document.body) obs.observe(document.body, { childList: true, subtree: true });
        } catch (_) {}
    }

    function missavDoAutoPlay() {
        if (!isMissavHost() || !isTopWindow() || !ENHANCED_CONFIG.autoPlay) return;
        const v = missavGetMainVideo();
        if (!(v instanceof HTMLVideoElement) || v.dataset.mvEnhancedAutoPlay === '1') return;
        v.dataset.mvEnhancedAutoPlay = '1';
        try {
            if (ENHANCED_CONFIG.autoMute) v.muted = true;
            const p = v.play();
            if (p && typeof p.then === 'function') {
                p.catch(() => {
                    try {
                        v.muted = true;
                        v.play().catch(() => {});
                    } catch (_) {}
                });
            }
        } catch (_) {}
        // 同步切换按钮状态
        const toggleBtn = document.querySelector('#mv-seek-bar [data-cmd="toggle"], #mv-play-toggle, #sj-play-toggle');
        if (toggleBtn) {
            toggleBtn.textContent = '❚❚';
            toggleBtn.dataset.playing = '1';
        }
    }

    function missavGenreToLink() {
        if (!isMissavHost() || !isTopWindow() || !ENHANCED_CONFIG.genreToLink) return;
        const origin = location.origin;
        document.querySelectorAll('div.my-2.text-sm.text-nord4.truncate, div.flex-1.min-w-0').forEach(div => {
            if (!div.matches('div.flex-1.min-w-0')) return;
            const h2 = div.querySelector('h2');
            if (!h2 || h2.querySelector('a')) return;
            const text = (h2.textContent || '').trim();
            if (!text) return;
            const link = document.createElement('a');
            link.href = `${origin}/genres/${encodeURIComponent(text)}`;
            link.textContent = text;
            h2.textContent = '';
            h2.appendChild(link);
        });
    }

    function missavAutoClickShowMore() {
        if (!isMissavHost() || !isTopWindow() || !ENHANCED_CONFIG.autoClickShowMore) return;
        const showMore = document.querySelector('a.text-nord13.font-medium.flex.items-center');
        if (showMore && !showMore.dataset.mvClicked) {
            showMore.dataset.mvClicked = '1';
            try { showMore.click(); } catch (_) {}
        }
    }

    function missavActressHoverPreview() {
        if (!isMissavHost() || !isTopWindow() || !ENHANCED_CONFIG.actressHoverPreview) return;
        if (document.documentElement.dataset.mvActressPreview === '1') return;
        document.documentElement.dataset.mvActressPreview = '1';

        const links = document.querySelectorAll('.space-y-2 > div:nth-child(4) a');
        links.forEach(link => {
            if (link.dataset.mvPreviewBound === '1') return;
            link.dataset.mvPreviewBound = '1';
            const actressesLink = link.href;
            if (!actressesLink) return;

            fetch(actressesLink)
                .then(r => r.text())
                .then(html => {
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(html, 'text/html');
                    const imgElement = doc.querySelector('.bg-norddark img');
                    const profile = doc.querySelector('.font-medium.text-lg.leading-6');
                    if (!profile) return;

                    const saveBtn = profile.querySelector('div.hero-pattern button');
                    if (saveBtn) saveBtn.remove();

                    const h4 = profile.querySelector('h4');
                    if (h4) {
                        const title = (h4.textContent || link.textContent || '女优').trim();
                        h4.textContent = '';
                        const a = document.createElement('a');
                        a.href = actressesLink;
                        a.textContent = title;
                        a.style.color = '#fff';
                        h4.appendChild(a);
                    }

                    const profileDiv = document.createElement('div');
                    profileDiv.className = 'font-medium text-lg leading-6 mv-actress-preview';
                    profileDiv.style.cssText = 'display:none;position:absolute;background-color:rgba(0,0,0,0.85);color:#fff;padding:10px;border-radius:8px;z-index:2147483000;max-width:320px;';

                    if (imgElement) {
                        const img = document.createElement('img');
                        img.src = (imgElement.src || '').replace('-t', '');
                        img.alt = 'preview';
                        img.className = 'object-cover object-top w-full';
                        img.style.cssText = 'max-width:280px;border-radius:6px;margin-bottom:8px;';
                        profileDiv.appendChild(img);
                        // 小头像
                        if (!link.querySelector('img.mv-actress-thumb')) {
                            const thumb = document.createElement('img');
                            thumb.className = 'mv-actress-thumb';
                            thumb.src = imgElement.src;
                            thumb.width = 20;
                            thumb.height = 20;
                            thumb.style.cssText = 'display:inline-block;vertical-align:middle;margin-right:4px;border-radius:50%;';
                            link.insertBefore(thumb, link.firstChild);
                        }
                    }

                    profileDiv.appendChild(profile);
                    (link.parentElement || document.body).appendChild(profileDiv);

                    link.addEventListener('mouseenter', () => {
                        document.querySelectorAll('.mv-actress-preview').forEach(el => { el.style.display = 'none'; });
                        profileDiv.style.display = 'block';
                        const rect = link.getBoundingClientRect();
                        profileDiv.style.top = `${rect.top + window.scrollY + rect.height + 4}px`;
                        profileDiv.style.left = `${rect.left + window.scrollX}px`;
                    });
                    profileDiv.addEventListener('mouseleave', () => {
                        profileDiv.style.display = 'none';
                    });
                })
                .catch(() => {});
        });
    }

    function missavSyncPlayToggleState() {
        const v = missavGetMainVideo();
        const btn = document.querySelector('#mv-seek-bar [data-cmd="toggle"]');
        if (!(v instanceof HTMLVideoElement) || !btn) return;
        if (v.dataset.mvToggleSync === '1') return;
        v.dataset.mvToggleSync = '1';
        const sync = () => {
            const playing = !v.paused && !v.ended;
            btn.textContent = playing ? '❚❚' : '▶';
            btn.dataset.playing = playing ? '1' : '0';
        };
        v.addEventListener('play', sync);
        v.addEventListener('pause', sync);
        v.addEventListener('ended', sync);
        sync();
    }

    function missavBootEnhancements() {
        if (!isMissavHost() || !isTopWindow()) return;
        missavApplyThemeAndViewport();
        missavBlockWindowOpen();
        missavStartAdObserver();
        missavSetupShortcuts();
        missavOpenVideoInNewTab();
        missavSetupBackgroundPlay();

        const tryEnhance = () => {
            const barExists = !!document.getElementById('mv-seek-bar');
            if (!missavPlayerEnhanced || !barExists) {
                if (!barExists) missavPlayerEnhanced = false;
                missavEnhancePlayerUI();
            }
            missavDoAutoPlay();
            missavSyncPlayToggleState();
            missavGenreToLink();
            missavAutoClickShowMore();
            missavActressHoverPreview();
        };
        tryEnhance();
        [500, 1200, 2500, 4500, 8000, 12000].forEach(ms => setTimeout(tryEnhance, ms));

        // 轻量观察：类型链接 / 显示更多
        try {
            const obs = new MutationObserver(() => {
                missavGenreToLink();
                missavAutoClickShowMore();
            });
            if (document.body) obs.observe(document.body, { childList: true, subtree: true });
        } catch (_) {}
    }

    // ======================== 初始化与导航 ========================

    let pendingInit = null;
    let lastHostHref = '';
    let navigationHooked = false;
    let hostUrlPollTimer = null;

    function isVideoPage() {
        const path = window.location.pathname;
        if (path.includes('/search/')) return false;
        if (isSupjavHost()) return /\.html$/i.test(path);
        const segments = path.split('/').filter(s => s.length > 0);
        if (segments.length === 0) return false;
        // MissAV: 番号通常在最后一段，也可能是倒数第二段（后面跟语言等）
        for (let i = segments.length - 1; i >= Math.max(0, segments.length - 3); i--) {
            const seg = segments[i];
            if (MOVIE_PAGE_PATTERN.test(seg)) return true;
            // 宽松：SSIS001 / ssni-001-uncensored 等
            if (/^[a-z]{2,10}[-_]?\d{2,5}/i.test(seg)) return true;
        }
        // 页面上已有主视频也视为详情页
        try {
            if (document.querySelector('video.player, #video video, video.vjs-tech, .plyr video')) return true;
        } catch (_) {}
        return false;
    }

    function cleanup() {
        if (isSupjavHost() && isTopWindow() && (originalSubtitleText || subtitles.length)) {
            try {
                originalSubtitleText = '';
                subtitles = [];
                publishSubtitleToPlayers({ cleared: true });
            } catch (_) {}
        }

        subtitles = [];
        originalSubtitleText = '';
        currentSubtitle = null;
        activeSubtitleIndex = -1;
        subtitlesEnabled = true;
        subtitleListSelectedIndex = -1;
        subtitleListFilter = '';
        subtitleListBound = false;
        if (hostListSyncTimer) {
            try { clearInterval(hostListSyncTimer); } catch (_) {}
            hostListSyncTimer = null;
        }
        searchCache = { keyword: '', source: '', results: [] };
        try { sessionStorage.removeItem(searchCacheStorageKey()); } catch (_) {}
        searchRequestId++;
        javzimuCaptchaPending = false;
        javzimuCaptchaId = '';
        javzimuPendingKeyword = '';
        javzimuOcrAutoRetry = 0;
        serverSelectDone = false;
        autoPlayDone = false;

        if (videoElement) {
            try { videoElement.removeEventListener('timeupdate', updateSubtitle); } catch (_) {}
            try { videoElement.removeEventListener('seeked', updateSubtitle); } catch (_) {}
            try { videoElement.removeEventListener('play', updateSubtitle); } catch (_) {}
            videoElement = null;
        }
        if (subtitleElement) {
            try { subtitleElement.remove(); } catch (_) {}
            subtitleElement = null;
        }
        const panel = document.getElementById('subtitle-loader-panel');
        if (panel) {
            try { panel.remove(); } catch (_) {}
        }
        try {
            document.querySelectorAll('#subtitle-loader-panel').forEach(el => el.remove());
        } catch (_) {}
        try {
            document.getElementById('subtitle-list-panel')?.remove();
        } catch (_) {}
        subtitleListMinimized = false;
        if (seekBarEl) {
            try { seekBarEl.remove(); } catch (_) {}
            seekBarEl = null;
        }
        try {
            document.getElementById('mv-seek-bar')?.remove();
        } catch (_) {}
        missavPlayerEnhanced = false;
    }

    function getPageKey() {
        try {
            return location.pathname.replace(/\/+$/, '') || '/';
        } catch (_) {
            return location.href;
        }
    }

    function init() {
        if (!isHostPage()) return;

        if (!isVideoPage()) {
            if (document.getElementById('subtitle-loader-panel') || document.getElementById('subtitle-list-panel')) cleanup();
            lastHostHref = getPageKey();
            return;
        }

        const existing = document.getElementById('subtitle-loader-panel');
        if (existing && lastHostHref && lastHostHref === getPageKey()) {
            // 同页复入时仍确保拖动/收缩可用
            bindControlPanelChrome(existing);
            return;
        }

        if (existing || subtitles.length || originalSubtitleText) {
            cleanup();
        }

        lastHostHref = getPageKey();
        createControlPanel();
        if (isSupjavHost()) {
            listenPlayerReadyOnHost();
            startServerAutoSelect(true);
            if (isHtmlDetailPage()) {
                setTimeout(() => buildSeekBar(), 800);
                setTimeout(() => buildSeekBar(), 2000);
            }
        }
        if (isMissavHost()) {
            missavBootEnhancements();
        }
    }

    function debounceInit() {
        if (pendingInit) clearTimeout(pendingInit);
        pendingInit = setTimeout(() => {
            pendingInit = null;
            const key = getPageKey();
            if (key === lastHostHref) {
                if (isVideoPage() && !document.getElementById('subtitle-loader-panel')) {
                    createControlPanel();
                    if (isSupjavHost()) {
                        listenPlayerReadyOnHost();
                        if (originalSubtitleText || subtitles.length) {
                            publishSubtitleToPlayers({ force: true });
                        }
                        if (isHtmlDetailPage() && !seekBarEl) buildSeekBar();
                    }
                }
                return;
            }
            cleanup();
            setTimeout(() => init(), isSupjavHost() ? 400 : 50);
        }, 300);
    }

    function setupNavigationListener() {
        if (navigationHooked) return;
        navigationHooked = true;

        window.addEventListener('popstate', () => debounceInit());
        window.addEventListener('hashchange', () => debounceInit());

        const originalPushState = history.pushState;
        const originalReplaceState = history.replaceState;

        history.pushState = function (...args) {
            const before = getPageKey();
            originalPushState.apply(this, args);
            if (getPageKey() !== before) debounceInit();
        };

        history.replaceState = function (...args) {
            const before = getPageKey();
            originalReplaceState.apply(this, args);
            if (getPageKey() !== before) debounceInit();
        };

        document.addEventListener('click', (e) => {
            const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (!a) return;
            try {
                const url = new URL(a.href, location.href);
                if (url.origin !== location.origin) return;
                const targetKey = url.pathname.replace(/\/+$/, '') || '/';
                if (targetKey === getPageKey()) return;
                if (/\.html$/i.test(url.pathname) || MOVIE_PAGE_PATTERN.test(url.pathname.split('/').pop() || '')) {
                    setTimeout(() => debounceInit(), 400);
                    setTimeout(() => debounceInit(), 1500);
                }
            } catch (_) {}
        }, true);

        if (hostUrlPollTimer) clearInterval(hostUrlPollTimer);
        hostUrlPollTimer = setInterval(() => {
            if (!isTopWindow()) return;
            if (getPageKey() !== lastHostHref) {
                debounceInit();
            }
        }, 1000);
    }

    // ======================== 播放器帧模式 ========================
    let playerFrameInited = false;

    function applyPlayerStyle(style) {
        if (!style || !subtitleElement) return;
        if (style.size) subtitleStyle.size = style.size;
        if (style.position != null) subtitleStyle.position = style.position;
        if (style.color) subtitleStyle.color = style.color;
        if (style.bgColor) subtitleStyle.bgColor = style.bgColor;
        if (style.bgOpacity != null) subtitleStyle.bgOpacity = style.bgOpacity;
        applySubtitleStyleToElement();
    }

    // 尝试点击播放器自带的播放/暂停按钮（部分站禁用直接 video.play）
    function clickPlayerUiControl(wantPlay) {
        const selectors = wantPlay
            ? [
                'button.vjs-big-play-button',
                '.vjs-big-play-button',
                'button.plyr__control--overlaid',
                '.plyr__control--overlaid',
                '.jw-display-icon-container .jw-icon-display',
                '.jw-icon-playback',
                'button[aria-label*="Play" i]',
                'button[title*="Play" i]',
                'button[aria-label*="播放"]',
                'button[title*="播放"]',
                '.play-button',
                '.btn-play',
                '[class*="big-play"]',
                '[class*="play-btn"]',
                'div.play'
            ]
            : [
                'button.vjs-play-control.vjs-playing',
                '.vjs-play-control.vjs-playing',
                'button.plyr__control[data-plyr="play"][aria-pressed="true"]',
                '.jw-icon-playback',
                'button[aria-label*="Pause" i]',
                'button[title*="Pause" i]',
                'button[aria-label*="暂停"]',
                'button[title*="暂停"]',
                '.btn-pause',
                '[class*="pause-btn"]'
            ];
        for (const sel of selectors) {
            let el = null;
            try { el = document.querySelector(sel); } catch (_) { el = null; }
            if (!el) continue;
            try {
                const r = el.getBoundingClientRect?.();
                if (r && (r.width < 2 || r.height < 2)) continue;
            } catch (_) {}
            try {
                el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
                el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window }));
                el.click();
                return true;
            } catch (_) {
                try { el.click(); return true; } catch (__) {}
            }
        }
        try {
            const v = findVideoElement();
            if (v) {
                v.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
                return true;
            }
        } catch (_) {}
        return false;
    }

    function applyPlayerCommandToVideo(video, cmd) {
        if (!(video instanceof HTMLVideoElement) || !cmd) return false;
        try {
            if (cmd.type === 'seek') {
                const dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 1e9;
                const next = clamp((video.currentTime || 0) + Number(cmd.delta || 0), 0, dur);
                const wasPlaying = !video.paused;
                try { video.pause(); } catch (_) {}
                try { video.currentTime = next; } catch (_) {}
                if (wasPlaying) {
                    const p = video.play();
                    if (p && typeof p.then === 'function') {
                        p.catch(() => { clickPlayerUiControl(true); });
                    }
                }
                return true;
            }
            if (cmd.type === 'play') {
                // 用户已要求暂停时，忽略后续自动 play
                if (playerUserWantsPaused && !cmd.force) {
                    return true;
                }
                playerUserWantsPaused = false;
                if (playPauseGuardTimer) {
                    clearInterval(playPauseGuardTimer);
                    playPauseGuardTimer = null;
                }
                const doPlay = () => {
                    if (playerUserWantsPaused) return;
                    try {
                        const p = video.play();
                        if (p && typeof p.then === 'function') {
                            p.then(() => {
                                if (video.muted && video.dataset.mvTempMute === '1') {
                                    try {
                                        video.muted = false;
                                        delete video.dataset.mvTempMute;
                                    } catch (_) {}
                                }
                            }).catch(() => {
                                if (playerUserWantsPaused) return;
                                try {
                                    if (!video.muted) {
                                        video.muted = true;
                                        video.dataset.mvTempMute = '1';
                                    }
                                    const p2 = video.play();
                                    if (p2 && typeof p2.then === 'function') {
                                        p2.catch(() => {
                                            if (!playerUserWantsPaused) clickPlayerUiControl(true);
                                        });
                                    }
                                } catch (_) {
                                    if (!playerUserWantsPaused) clickPlayerUiControl(true);
                                }
                            });
                        }
                    } catch (_) {
                        if (!playerUserWantsPaused) clickPlayerUiControl(true);
                    }
                };
                if (video.paused || video.ended) doPlay();
                else return true;

                // 短守卫：仅几次，且用户暂停后立即停止
                let guardCount = 0;
                playPauseGuardTimer = setInterval(() => {
                    if (playerUserWantsPaused || !document.contains(video) || ++guardCount > 6) {
                        clearInterval(playPauseGuardTimer);
                        playPauseGuardTimer = null;
                        return;
                    }
                    if (video.paused) {
                        doPlay();
                        if (guardCount === 2) clickPlayerUiControl(true);
                    }
                }, 300);
                return true;
            }
            if (cmd.type === 'pause') {
                playerUserWantsPaused = true;
                if (playPauseGuardTimer) {
                    clearInterval(playPauseGuardTimer);
                    playPauseGuardTimer = null;
                }
                const doPause = () => {
                    try { video.pause(); } catch (_) {}
                    if (!video.paused) clickPlayerUiControl(false);
                };
                doPause();
                // 短守卫：压住站点脚本的自动恢复播放
                let guardCount = 0;
                playPauseGuardTimer = setInterval(() => {
                    if (!playerUserWantsPaused || !document.contains(video) || ++guardCount > 12) {
                        clearInterval(playPauseGuardTimer);
                        playPauseGuardTimer = null;
                        return;
                    }
                    if (!video.paused) {
                        doPause();
                        if (guardCount === 2 || guardCount === 5) clickPlayerUiControl(false);
                    }
                }, 200);
                return true;
            }
            if (cmd.type === 'rate') {
                const rate = clamp(Number(cmd.value) || 1, 0.25, 3);
                try { video.playbackRate = rate; } catch (_) {}
                lastRateApplied = rate;
                if (rateGuardTimer) clearInterval(rateGuardTimer);
                let guardCount = 0;
                rateGuardTimer = setInterval(() => {
                    if (!document.contains(video) || ++guardCount > 12) {
                        clearInterval(rateGuardTimer);
                        rateGuardTimer = null;
                        return;
                    }
                    if (Math.abs(video.playbackRate - rate) > 0.01) {
                        try { video.playbackRate = rate; } catch (_) {}
                    }
                }, 180);
                return true;
            }
            if (cmd.type === 'seekTo') {
                const dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 1e9;
                const next = clamp(Number(cmd.time) || 0, 0, dur);
                const wasPlaying = !video.paused;
                try { video.pause(); } catch (_) {}
                try { video.currentTime = next; } catch (_) {}
                if (wasPlaying) {
                    const p = video.play();
                    if (p && typeof p.then === 'function') {
                        p.catch(() => { clickPlayerUiControl(true); });
                    }
                }
                return true;
            }
        } catch (_) {}
        return false;
    }

    function handlePlayerCommand(cmd) {
        try {
            if (!cmd || !cmd.ts) return;
            if (cmd.type === 'pause') {
                playerUserWantsPaused = true;
            } else if (cmd.type === 'play') {
                // 收到明确的 play 指令即恢复（宿主已过滤自动 play）
                playerUserWantsPaused = false;
            }

            const commandId = String(cmd.id || cmd.ts);
            let video = videoElement && document.contains(videoElement) ? videoElement : findVideoElement();
            if (!video) {
                if (cmd.type === 'play' && !playerUserWantsPaused) clickPlayerUiControl(true);
                if (cmd.type === 'pause') clickPlayerUiControl(false);
                const exists = pendingPlayerCommands.some(c => String(c.id || c.ts) === commandId);
                if (!exists) {
                    pendingPlayerCommands.push(cmd);
                    if (pendingPlayerCommands.length > MAX_PENDING_CMDS) {
                        pendingPlayerCommands.shift();
                    }
                }
                return;
            }

            if (commandId === lastHandledPlayerCommandId) return;
            lastHandledPlayerCommandId = commandId;
            const ok = applyPlayerCommandToVideo(video, cmd);
            if (!ok) {
                pendingPlayerCommands.push(cmd);
                if (pendingPlayerCommands.length > MAX_PENDING_CMDS) {
                    pendingPlayerCommands.shift();
                }
            }
        } catch (_) {}
    }

    function flushPendingCommands() {
        if (!pendingPlayerCommands.length) return;
        const video = videoElement && document.contains(videoElement) ? videoElement : findVideoElement();
        if (!video) return;

        const list = pendingPlayerCommands.slice();
        pendingPlayerCommands = [];
        for (const cmd of list) {
            if (cmd.type === 'play' && playerUserWantsPaused && !cmd.force) continue;
            const commandId = String(cmd.id || cmd.ts);
            if (commandId === lastHandledPlayerCommandId) continue;
            lastHandledPlayerCommandId = commandId;
            applyPlayerCommandToVideo(video, cmd);
        }
    }

    function initPlayerFrame() {
        if (playerFrameInited) return;
        playerFrameInited = true;
        console.log('[字幕助手] 播放器帧模式已激活:', location.hostname, location.pathname, 'playerInstance=', INSTANCE_ID);

        GM_addStyle(`
            .subtitle-overlay {
                position: absolute;
                bottom: 60px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(0, 0, 0, 0.7);
                color: white;
                padding: 8px 20px;
                border-radius: 5px;
                font-size: 20px;
                font-weight: bold;
                text-align: center;
                max-width: 80%;
                line-height: 1.4;
                z-index: 2147483647;
                pointer-events: none;
                text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
                white-space: pre-wrap;
            }
            .subtitle-overlay.subtitle-fixed-fallback {
                position: fixed !important;
                left: 50% !important;
                transform: translateX(-50%) !important;
                bottom: 80px !important;
            }
        `);

        let gotInitial = false;
        let lastPayloadAt = 0;

        window.addEventListener('message', (e) => {
            const data = e.data;
            if (!data || data.ns !== MSG_NS) return;

            if (data.type === 'player-cmd') {
                handlePlayerCommand(data.payload);
                return;
            }

            if (data.type !== 'subtitle-payload') return;

            const p = data.payload || {};
            if (p.hostInstanceId) {
                if (!boundHostInstanceId) {
                    boundHostInstanceId = p.hostInstanceId;
                } else if (boundHostInstanceId !== p.hostInstanceId) {
                    return;
                }
            }

            gotInitial = true;
            gotInitialSubtitle = true;
            lastPayloadAt = Date.now();

            if (typeof p.offset === 'number') subtitleOffset = p.offset;
            if (typeof p.enabled === 'boolean') subtitlesEnabled = p.enabled;
            if (p.style) applyPlayerStyle(p.style);

            if (p.cleared || (!p.originalText && !(p.subtitles && p.subtitles.length))) {
                subtitles = [];
                originalSubtitleText = '';
                if (subtitleElement) {
                    subtitleElement.textContent = '';
                    subtitleElement.style.display = 'none';
                }
                return;
            }

            if (p.originalText && String(p.originalText).trim()) {
                originalSubtitleText = String(p.originalText);
                try {
                    if (originalSubtitleText.includes('WEBVTT')) {
                        subtitles = parseVTT(originalSubtitleText);
                    } else {
                        subtitles = parseSRT(originalSubtitleText);
                    }
                } catch (err) {
                    console.error('[字幕助手] 播放器解析字幕失败', err);
                    subtitles = Array.isArray(p.subtitles) ? p.subtitles : [];
                }
            } else if (Array.isArray(p.subtitles) && p.subtitles.length) {
                subtitles = p.subtitles;
                originalSubtitleText = '';
            }

            activeSubtitleIndex = -1;
            attachToVideo();
            try { updateSubtitle(); } catch (_) {}
            flushPendingCommands();
        });

        const requestHost = () => {
            const msg = { ns: MSG_NS, type: 'player-ready', playerInstanceId: INSTANCE_ID };
            try {
                if (window.parent && window.parent !== window) {
                    window.parent.postMessage(msg, '*');
                }
            } catch (_) {}
            try {
                if (window.top && window.top !== window && window.top !== window.parent) {
                    window.top.postMessage(msg, '*');
                }
            } catch (_) {}
        };
        requestHost();
        setTimeout(requestHost, 500);
        setTimeout(requestHost, 1500);

        const poll = setInterval(() => {
            if (!document.body) return;
            if (!videoElement || !document.contains(videoElement)) {
                const v = findVideoElement();
                if (v) {
                    videoElement = v;
                    attachToVideo();
                    flushPendingCommands();
                }
            } else if (subtitles.length && subtitleElement && !document.contains(subtitleElement)) {
                attachToVideo();
            }
            if (subtitles.length) {
                try { updateSubtitle(); } catch (_) {}
            }
            if (!gotInitial || (subtitles.length === 0 && Date.now() - lastPayloadAt > 3500)) {
                requestHost();
            }
        }, 350);

        window.addEventListener('beforeunload', () => clearInterval(poll));
    }

    // ======================== 启动分支 ========================
    if (!isTopWindow()) {
        let playerObserver = null;
        const startPlayer = () => {
            if (shouldInitPlayerFrame()) {
                if (playerObserver) {
                    try { playerObserver.disconnect(); } catch (_) {}
                    playerObserver = null;
                }
                try { initRelayFrame(); } catch (_) {}
                initPlayerFrame();
                return;
            }
            if (shouldInitRelayFrame()) {
                try { initRelayFrame(); } catch (_) {}
            }
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startPlayer, { once: true });
        } else {
            startPlayer();
        }
        setTimeout(startPlayer, 600);
        setTimeout(startPlayer, 1500);
        setTimeout(startPlayer, 3500);

        try {
            const setupVideoWatcher = () => {
                if (playerFrameInited || !document.body) return;
                playerObserver = new MutationObserver(() => {
                    if (playerFrameInited) {
                        if (playerObserver) playerObserver.disconnect();
                        return;
                    }
                    if (shouldInitPlayerFrame()) {
                        if (playerObserver) playerObserver.disconnect();
                        try { initRelayFrame(); } catch (_) {}
                        initPlayerFrame();
                    }
                });
                playerObserver.observe(document.body, { childList: true, subtree: true });
            };
            if (document.body) setupVideoWatcher();
            else document.addEventListener('DOMContentLoaded', setupVideoWatcher, { once: true });
        } catch (_) {}
        return;
    }

    // 宿主顶层页
    setTimeout(() => {
        init();
        setupNavigationListener();
        if (isMissavHost() && isTopWindow()) {
            missavStartAdObserver();
            missavOpenVideoInNewTab();
            if (isVideoPage()) missavBootEnhancements();
        }
        // 再补一次，防止首屏时序问题
        setTimeout(() => {
            const p = document.getElementById('subtitle-loader-panel');
            if (p) bindControlPanelChrome(p);
        }, 800);
    }, 1000);

})();
