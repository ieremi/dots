// ==UserScript==
// @name         bakusai: hide menu frame on thread
// @namespace    https://github.com/ieremi/dots
// @version      1.0
// @description  爆サイのフレーム表示で、メインにスレッドを表示している間は左の掲示板一覧 (menu フレーム) を隠す
// @match        https://bakusai.com/areatop/*
// @updateURL    https://raw.githubusercontent.com/ieremi/dots/master/Userscript/bakusai-hide-menu.user.js
// @downloadURL  https://raw.githubusercontent.com/ieremi/dots/master/Userscript/bakusai-hide-menu.user.js
// @grant        none
// ==/UserScript==

// frameset rows="31,*" > (frame header) + frameset cols="176,*" > (frame menu) + (frame#main_frame main)
// 列幅は frameset の cols 属性なので CSS では変えられない。
(function () {
    'use strict';

    const HIDDEN = '0,*';

    const main = document.getElementById('main_frame');
    const frameset = main && main.parentElement;
    if (!frameset || frameset.tagName !== 'FRAMESET') {
        return;
    }

    let shownCols = frameset.getAttribute('cols') || '176,*';

    function isThread() {
        try {
            return /^\/thr_res\//.test(main.contentWindow.location.pathname);
        } catch (e) {
            return false;
        }
    }

    function apply() {
        const cols = frameset.getAttribute('cols');
        if (isThread()) {
            if (cols !== HIDDEN) {
                frameset.setAttribute('cols', HIDDEN);
            }
        } else if (cols === HIDDEN) {
            frameset.setAttribute('cols', shownCols);
        }
    }

    // サイトはウィンドウ幅に合わせて cols を書き換えるので、隠す以外の値は覚えておき、
    // スレッド表示中に書き換えられたらまた隠す
    new MutationObserver(function () {
        const cols = frameset.getAttribute('cols');
        if (cols !== HIDDEN) {
            shownCols = cols;
        }
        apply();
    }).observe(frameset, { attributes: true, attributeFilter: ['cols'] });

    main.addEventListener('load', apply);
    apply();
})();
