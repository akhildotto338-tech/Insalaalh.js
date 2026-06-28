// ==UserScript==
// @name         FT SYSTEM AUTH - Ad Bypass Bookmarklet (Combined)
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  A combined script for Tarviral 5-Step Ad Bypass with password and timer.
// @author       Manus AI
// @match        *://*/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    const SCRIPT_NAME = "FT SYSTEM AUTH";
    const PASSWORD = "95"; // User-defined password
    const BYPASS_DURATION = 30; // seconds

    // --- UI Elements ---
    let overlay, passwordInput, startButton, countdownDisplay, statusMessage;

    function createUI() {
        // Remove existing UI if any
        if (document.getElementById('ft-system-auth-overlay')) {
            document.getElementById('ft-system-auth-overlay').remove();
        }

        overlay = document.createElement('div');
        overlay.id = 'ft-system-auth-overlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.85); z-index: 99999999;
            display: flex; justify-content: center; align-items: center;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #fff;
            backdrop-filter: blur(5px);
        `;

        const panel = document.createElement('div');
        panel.style.cssText = `
            background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
            padding: 30px 40px; border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            text-align: center; max-width: 400px; width: 90%;
            border: 1px solid #4a617c;
        `;

        const title = document.createElement('h2');
        title.textContent = SCRIPT_NAME;
        title.style.cssText = `
            color: #ecf0f1; margin-bottom: 25px; font-size: 2em;
            border-bottom: 2px solid #3498db; padding-bottom: 10px;
        `;

        passwordInput = document.createElement('input');
        passwordInput.type = 'password';
        passwordInput.placeholder = 'Enter Password';
        passwordInput.style.cssText = `
            width: calc(100% - 20px); padding: 12px 10px; margin-bottom: 20px;
            border: 1px solid #5a7d9a; border-radius: 8px; background: #2a3b4c;
            color: #ecf0f1; font-size: 1.1em; outline: none;
            transition: border-color 0.3s ease;
        `;
        passwordInput.onfocus = () => passwordInput.style.borderColor = '#3498db';
        passwordInput.onblur = () => passwordInput.style.borderColor = '#5a7d9a';

        startButton = document.createElement('button');
        startButton.textContent = 'Start Bypass';
        startButton.style.cssText = `
            background: linear-gradient(45deg, #2ecc71 0%, #27ae60 100%);
            color: white; padding: 14px 25px; border: none; border-radius: 8px;
            font-size: 1.2em; cursor: pointer; transition: all 0.3s ease;
            width: 100%; font-weight: bold;
        `;
        startButton.onmouseover = () => startButton.style.transform = 'translateY(-2px)';
        startButton.onmouseout = () => startButton.style.transform = 'translateY(0)';
        startButton.onactive = () => startButton.style.background = 'linear-gradient(45deg, #27ae60 0%, #2ecc71 100%)';

        countdownDisplay = document.createElement('div');
        countdownDisplay.style.cssText = `
            margin-top: 20px; font-size: 1.5em; font-weight: bold; color: #3498db;
            display: none;
        `;

        statusMessage = document.createElement('p');
        statusMessage.style.cssText = `
            margin-top: 15px; font-size: 0.9em; color: #bdc3c7;
        `;

        panel.appendChild(title);
        panel.appendChild(passwordInput);
        panel.appendChild(startButton);
        panel.appendChild(countdownDisplay);
        panel.appendChild(statusMessage);
        overlay.appendChild(panel);
        document.body.appendChild(overlay);

        startButton.addEventListener('click', handleStart);
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleStart();
        });
    }

    function handleStart() {
        if (passwordInput.value === PASSWORD) {
            statusMessage.textContent = '';
            startButton.disabled = true;
            passwordInput.disabled = true;
            countdownDisplay.style.display = 'block';
            startCountdown();
            executeBypassScript(); // Directly execute the bypass logic
        } else {
            statusMessage.textContent = 'Incorrect Password!';
            statusMessage.style.color = '#e74c3c';
        }
    }

    function startCountdown() {
        let timeLeft = BYPASS_DURATION;
        countdownDisplay.textContent = `Bypass Active: ${timeLeft}s`;

        const timer = setInterval(() => {
            timeLeft--;
            if (timeLeft <= 0) {
                clearInterval(timer);
                countdownDisplay.textContent = 'Bypass Complete!';
                countdownDisplay.style.color = '#2ecc71';
                setTimeout(() => {
                    overlay.remove(); // Remove UI after completion
                }, 2000);
            } else {
                countdownDisplay.textContent = `Bypass Active: ${timeLeft}s`;
            }
        }, 1000);
    }

    // --- Original Ad Bypass Logic (integrated here) ---
    console.log('[Tarviral Bypass] Starting...');

    let finalUrl = null;
    let stepCount = 0;
    let capturedRedirects = [];

    const adDomains = [
        'doubleclick.net', 'googleadservices.com', 'googlesyndication.com',
        'popads.net', 'exoclick.com', 'propellerads.com', 'adsterra.com',
        'adservice.google.com', 'adsrvr.org', 'adzerk.net',
        'outbrain.com', 'taboola.com', 'cpmstar.com'
    ];

    function isAd(url) {
        if (!url) return false;
        return adDomains.some(d => url.includes(d));
    }

    function extractFinalUrl(url) {
        if (!url) return null;
        const patterns = [
            /[?&]url=([^&]+)/, /[?&]to=([^&]+)/, /[?&]redirect=([^&]+)/,
            /[?&]dest=([^&]+)/, /[?&]target=([^&]+)/, /[?&]link=([^&]+)/,
            /[?&]go=([^&]+)/, /[?&]next=([^&]+)/, /[?&]destination=([^&]+)/
        ];
        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) {
                try { return decodeURIComponent(match[1]); }
                catch(e) { return match[1]; }
            }
        }
        const base64Match = url.match(/[?&]data=([A-Za-z0-9+/=]+)/);
        if (base64Match) {
            try { return atob(base64Match[1]); } catch(e) {}
        }
        return null;
    }

    // Show result button
    function showResult() {
        if (finalUrl || capturedRedirects.length > 0) {
            const bestUrl = finalUrl || capturedRedirects[capturedRedirects.length - 1];
            if (!isAd(bestUrl) && bestUrl && bestUrl.startsWith('http')) {
                console.log('%c[Tarviral Bypass] ✅ Success!', 'color: green; font-size: 16px; font-weight: bold');
                console.log('%c[Tarviral Bypass] Destination URL:', 'color: blue; font-size: 14px', bestUrl);

                if (document.getElementById('tarviral-bypass-btn')) return;
                const btn = document.createElement('div');
                btn.id = 'tarviral-bypass-btn';
                btn.innerHTML = `
                    <div style="
                        position: fixed; top: 10px; right: 10px; z-index: 9999999;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        padding: 15px 25px; border-radius: 12px;
                        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                        font-family: Arial, sans-serif;
                        animation: tbSlideIn 0.5s ease;
                    ">
                        <div style="color: white; font-size: 14px; margin-bottom: 8px; font-weight: bold;">
                            ✅ Ad Steps Bypassed!
                        </div>
                        <a href="${bestUrl}" target="_self" style="
                            display: inline-block; background: white; color: #667eea;
                            padding: 10px 20px; border-radius: 8px;
                            text-decoration: none; font-weight: bold; font-size: 14px;
                        ">🚀 Go to Destination</a>
                        <div style="color: rgba(255,255,255,0.8); font-size: 11px; margin-top: 8px;">
                            Auto-redirect in 5s...
                        </div>
                    </div>
                    <style>
                        @keyframes tbSlideIn {
                            from { transform: translateY(-100px); opacity: 0; }
                            to { transform: translateY(0); opacity: 1; }
                        }
                    </style>
                `;
                document.body.appendChild(btn);

                setTimeout(() => {
                    console.log('[Tarviral Bypass] Auto-redirecting to:', bestUrl);
                    window.location.href = bestUrl;
                }, 5000);
            }
        }
    }

    // ===== INTERCEPTORS =====

    // Fetch interceptor
    const originalFetch = window.fetch;
    window.fetch = function(input, init) {
        return originalFetch.call(this, input, init).then(async response => {
            try {
                const text = await response.clone().text();
                try {
                    const json = JSON.parse(text);
                    if (json.url) finalUrl = json.url;
                    if (json.redirect) finalUrl = json.redirect;
                    if (json.link) finalUrl = json.link;
                    if (json.destination) finalUrl = json.destination;
                } catch(e) {}
                const redirectMatch = text.match(/window\.location\s*=\s*['"]([^'"]+)['"]/) ||
                                      text.match(/location\.href\s*=\s*['"]([^'"]+)['"]/) ||
                                      text.match(/top\.location\s*=\s*['"]([^'"]+)['"]/) ||
                                      text.match(/<meta[^>]*url=([^"'\s>]+)/i);
                if (redirectMatch) finalUrl = redirectMatch[1];
                if (finalUrl) showResult();
            } catch(e) {}
            return response;
        });
    };

    // XHR interceptor
    const originalXHROpen = XMLHttpRequest.prototype.open;
    const originalXHRSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function(method, url) {
        this._url = url;
        return originalXHROpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function(body) {
        this.addEventListener('load', function() {
            try {
                const text = this.responseText;
                try {
                    const json = JSON.parse(text);
                    if (json.url) finalUrl = json.url;
                    if (json.redirect) finalUrl = json.redirect;
                    if (json.link) finalUrl = json.link;
                    if (json.destination) finalUrl = json.destination;
                } catch(e) {}
                const redirectMatch = text.match(/window\.location\s*=\s*['"]([^'"]+)['"]/) ||
                                      text.match(/location\.href\s*=\s*['"]([^'"]+)['"]/);
                if (redirectMatch) finalUrl = redirectMatch[1];
                if (this._url) {
                    const extracted = extractFinalUrl(this._url);
                    if (extracted) finalUrl = extracted;
                }
                if (finalUrl) showResult();
            } catch(e) {}
        });
        return originalXHRSend.apply(this, arguments);
    };

    // Location interceptor
    const locationDescriptor = Object.getOwnPropertyDescriptor(Window.prototype, 'location');
    Object.defineProperty(window, 'location', {
        set: function(url) {
            if (typeof url === 'string') {
                capturedRedirects.push(url);
                const extracted = extractFinalUrl(url);
                if (extracted && !isAd(extracted)) finalUrl = extracted;
                else if (url.startsWith('http') && !isAd(url) && !url.includes('tarviral.com')) finalUrl = url;
                if (finalUrl) showResult();
                if (!isAd(url)) return locationDescriptor.set.call(this, url);
                return;
            }
            return locationDescriptor.set.call(this, url);
        },
        get: function() { return locationDescriptor.get.call(this); },
        configurable: true
    });

    // window.open interceptor
    window.open = function(url, name, specs, replace) {
        if (url) {
            capturedRedirects.push(url);
            const extracted = extractFinalUrl(url);
            if (extracted && !isAd(extracted)) finalUrl = extracted;
            else if (url.startsWith('http') && !isAd(url) && !url.includes('tarviral.com')) finalUrl = url;
            if (finalUrl) showResult();
        }
        return null;
    };

    // Click interceptor for ad links
    document.addEventListener('click', function(e) {
        let target = e.target;
        while (target && target !== document) {
            if (target.tagName === 'A' && target.href && isAd(target.href)) {
                e.preventDefault();
                e.stopPropagation();
                return false;
            }
            target = target.parentElement;
        }
    }, true);

    // Auto-click continue/skip buttons
    function autoClickButtons() {
        const selectors = [
            'a[href*="continue"]', 'a[href*="skip"]', 'a[href*="next"]',
            'a[href*="goto"]', 'a[href*="redirect"]',
            'button:contains("Continue")', 'button:contains("Skip")',
            'button:contains("Next")', 'button:contains("Ir")',
            'button:contains("Continuar")', 'button:contains("Pular")',
            'a:contains("Continue")', 'a:contains("Skip")',
            '.skip-btn', '.continue-btn', '.next-step',
            '[onclick*="skip"]', '[onclick*="continue"]', '[onclick*="next"]',
            '#continue', '#skip', '#next'
        ];
        for (const selector of selectors) {
            document.querySelectorAll(selector).forEach(el => {
                if (el.offsetParent !== null) {
                    console.log('[Tarviral Bypass] Auto-click:', selector);
                    el.click();
                    stepCount++;
                }
            });
        }
    }

    // Timer bypass
    const originalSetTimeout = window.setTimeout;
    window.setTimeout = function(callback, delay, ...args) {
        if (delay > 5000 && delay < 60000) {
            console.log('[Tarviral Bypass] Timer skip:', delay, 'ms -> 1ms');
            return originalSetTimeout.call(window, callback, 1, ...args);
        }
        return originalSetTimeout.call(window, callback, delay, ...args);
    };
    const originalSetInterval = window.setInterval;
    window.setInterval = function(callback, delay, ...args) {
        if (delay > 5000 && delay < 60000) {
            console.log('[Tarviral Bypass] Interval skip:', delay, 'ms -> 1ms');
            return originalSetInterval.call(window, callback, 1, ...args);
        }
        return originalSetInterval.call(window, callback, delay, ...args);
    };

    // Check storage for URLs
    function checkStorage() {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            const value = localStorage.getItem(key);
            if (typeof value === 'string' && (value.startsWith('http') || value.includes('url=') || value.includes('redirect='))) {
                const extracted = extractFinalUrl(value) || value;
                if (extracted && extracted.startsWith('http') && !extracted.includes('tarviral.com') && !isAd(extracted)) {
                    finalUrl = extracted;
                }
            }
        }
        for (let i = 0; i < sessionStorage.length; i++) {
            const key = sessionStorage.key(i);
            const value = sessionStorage.getItem(key);
            if (typeof value === 'string' && (value.startsWith('http') || value.includes('url=') || value.includes('redirect='))) {
                const extracted = extractFinalUrl(value) || value;
                if (extracted && extracted.startsWith('http') && !extracted.includes('tarviral.com') && !isAd(extracted)) {
                    finalUrl = extracted;
                }
            }
        }
    }

    // Check current URL
    function checkCurrentUrl() {
        const currentUrl = window.location.href;
        const extracted = extractFinalUrl(currentUrl);
        if (extracted) finalUrl = extracted;
        if (window.location.hash) {
            const hashContent = window.location.hash.substring(1);
            if (hashContent.startsWith('http')) finalUrl = hashContent;
        }
    }

    // Remove ad containers
    function removeAdElements() {
        const selectors = [
            'div[id*="ad"]', 'div[class*="ad"]', 'div[id*="ads"]', 'div[class*="ads"]',
            'div[id*="banner"]', 'div[class*="banner"]', 'div[id*="popup"]', 'div[class*="popup"]',
            'div[id*="overlay"]', 'div[class*="overlay"]', 'div[class*="interstitial"]',
            'div[id*="Publicidade"]', 'div[class*="Publicidade"]', 'div[id*="publicidade"]',
            'iframe[src*="doubleclick"]', 'iframe[src*="googlead"]', 'iframe[src*="adservice"]',
            '.adblock-wall', '.adblock-detected', '.anti-adblock', '#adblock-modal'
        ];
        selectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(el => el.remove());
        });
        document.querySelectorAll('p, div, span').forEach(el => {
            if (el.children.length === 0 && el.textContent.trim() === 'Publicidade') {
                el.remove();
            }
        });
    }

    // ===== INIT BYPASS LOGIC =====
    function executeBypassScript() {
        console.log('[Tarviral Bypass] Initializing...');

        // Run all checks
        checkCurrentUrl();
        checkStorage();
        removeAdElements();
        autoClickButtons();

        // Mutation observer for dynamic elements
        if (document.body) {
            const observer = new MutationObserver(function() {
                autoClickButtons();
                removeAdElements();
            });
            observer.observe(document.body, { childList: true, subtree: true });

            // Also watch for script additions
            observer.observe(document.head || document.documentElement, {
                childList: true, subtree: true
            });
        }

        // Periodic checks
        const intervalId = setInterval(function() {
            autoClickButtons();
            removeAdElements();
            if (finalUrl) {
                clearInterval(intervalId);
                showResult();
            }
        }, 800);

        // Show result after timeout
        setTimeout(function() {
            if (capturedRedirects.length > 0) {
                const nonAdUrls = capturedRedirects.filter(function(url) {
                    return url.startsWith('http') && !isAd(url) && !url.includes('tarviral.com');
                });
                if (nonAdUrls.length > 0 && !finalUrl) {
                    finalUrl = nonAdUrls[nonAdUrls.length - 1];
                }
            }
            if (finalUrl || capturedRedirects.length > 0) {
                showResult();
            }
        }, 8000);

        // Final attempt at 12 seconds
        setTimeout(function() {
            if (!finalUrl) {
                console.log('[Tarviral Bypass] No final URL found after 12 seconds. Attempting to redirect to last captured non-ad URL.');
                if (capturedRedirects.length > 0) {
                    const lastNonAdUrl = capturedRedirects.reverse().find(url => url.startsWith('http') && !isAd(url) && !url.includes('tarviral.com'));
                    if (lastNonAdUrl) {
                        console.log('[Tarviral Bypass] Redirecting to last non-ad URL:', lastNonAdUrl);
                        window.location.href = lastNonAdUrl;
                    }
                }
            }
        }, 12000);
    }

    // Initialize UI when the script is loaded
    createUI();

})();
