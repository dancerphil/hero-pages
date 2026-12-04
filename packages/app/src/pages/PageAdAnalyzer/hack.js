/* eslint-disable hero-u/no-javascript-source */
// ==UserScript==
// @name         Auto M/D/G/R/C
// @namespace    https://tampermonkey.net/
// @version      2026-11-16
// @description  自动依次按 C→G→R→D→M，五个方形按钮右对齐、垂直错开固定在右上角，共用一个 1000ms 定时器；【C9】【IC4】【IC5】互斥开关，开启后按 9 派发对应 chain
// @author       You
// @match        https://g1tyx.github.io/antimatter-dimensions/new/
// @icon         https://www.google.com/s2/favicons?sz=64&domain=github.io
// @grant        none
// ==/UserScript==

/* eslint-disable func-names, unicorn/prefer-module, unicorn/no-global-object-property-assignment, max-lines -- 浏览器用户脚本，需保持 .js 且为非模块 IIFE */

(function () {
    'use strict';

    // 重复执行先清理旧实例
    if (window.__mAuto) window.__mAuto.destroy();

    const INTERVAL = 100; // 共用的自动按键间隔，单位毫秒

    // 按钮尺寸 / 间距
    const SIZE = 20; // 正方形边长
    const GAP_Y = 4; // 垂直 gap
    const TOP0 = 22; // 第一个按钮的 top

    // 按钮从上到下的摆放顺序：M / D / G / R / C（全部 right: 0，仅 top 不同）
    const KEYS = [
        { key: 'm', code: 'KeyM', keyCode: 77 },
        { key: 'd', code: 'KeyD', keyCode: 68 },
        { key: 'g', code: 'KeyG', keyCode: 71 },
        { key: 'r', code: 'KeyR', keyCode: 82 },
        { key: 'c', code: 'KeyC', keyCode: 67 },
    ].map((k, i) => ({
        ...k,
        top: TOP0 + i * (SIZE + GAP_Y), // 22 / 46 / 70 / 94 / 118
    }));

    // 每个 tick 内的触发顺序：反过来 → C, G, R, D, M
    const PRESS_ORDER = ['c', 'g', 'r', 'd', 'm'];

    const PLANNER_TOP = TOP0 + KEYS.length * (SIZE + GAP_Y); // C9 按钮位于 C 之下
    const PLANNER_INTERVAL = 200; // 规划标记的界面刷新间隔，单位毫秒
    // 八个维度（每次买 10 份）与计数频率（每次买 1 份）购买后的指数增量
    const PLANNER_STEPS = [3, 4, 5, 6, 8, 10, 12, 15, 1];
    const SEQUENCE = '1-2-3-4-5-T-T-T-6-3-2-1-1-1-T-T-T-T-T-5-7-4-T-T-6-8-4-2-2-2-T-T-7-4-4-3-3-3-2-1-1-T-T-T-T-T-T-6-5-5-1-1-1-T-T-T-T-T-T-T-T-8-3-3-2-2-1-1-1-T-T-T-T-T-T-5-6-1-1-5-3-6-8-7-7-4-4-4-4-3-3-2-1-2-2-2-2-1-1-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-5-2-1-1-T-T-T-T-3-T-6-7-4-4-2-2-T-8-3-3-1-1-T-T-T-T-6-5-5-T-T-3-2-1-1-1-T-T-T-T-T-7-4-T-T-5-6-8-4-2-2-2-T-T-5-7-4-4-3-3-3-2-1-1-1-1-1-T-T-T-T-T-T-T-T-T-T-T-T-T-T-6-5-8-3-3-2-2-1-1-1-T-T-T-T-T-T-6-1-1-3-6-5-5-8-7-7-4-4-4-4-3-3-2-1-2-2-2-2-1-1-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-2-1-T-T-T-3-6-7-4-4-2-2-8-5-5-3-3-1-1-1-T-T-T-T-T-T-T-T-T-6-3-2-1-1-1-T-T-T-T-T-5-7-4-T-T-6-8-4-2-2-2-T-T-7-4-4-3-3-3-2-1-1-T-T-T-T-T-T-6-5-5-1-1-1-T-T-T-T-T-T-T-T-8-3-3-2-2-1-1-1-T-T-T-T-T-T-5-6-1-1-5-3-6-8-7-7-4-4-4-4-3-3-2-1-2-2-2-2-1-1-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-5-2-1-1-T-T-T-T-3-T-6-7-4-4-2-2-T-8-3-3-1-1-T-T-T-T-6-5-5-T-T-3-2-1-1-1-T-T-T-T-T-7-4-T-T-5-6-8-4-2-2-2-T-T-5-7-4-4-3-3-3-2-1-1-1-1-1-T-T-T-T-T-T-T-T-T-T-T-T-T-T-6-5-8-3-3-2-2-1-1-1-T-T-T-T-T-T-6-1-1-3-6-5-5-8-7-7-4-4-4-4-3-3-2-1-2-2-2-2-1-1-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-2-1-T-T-T-3-6-7-4-4-2-2-8-5-5-3-3-1-1-1-T-T-T-T-T-T-T-T-T-6-3-2-1-1-1-T-T-T-T-T-5-7-4-T-T-6-8-4-2-2-2-T-T-7-4-4-3-3-3-2-1-1-T-T-T-T-T-T-6-5-5-1-1-1-T-T-T-T-T-T-T-T-8-3-3-2-2-1-1-1-T-T-T-T-T-T-5-6-1-1-5-3-6-8-7-7-4-4-4-4-3-3-2-1-2-2-2-2-1-1-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-T-5-2-1-1-T-T-T-T-3-T';

    /* ---------- 焦点记录（五个键共用） ---------- */
    let lastFocused = null;
    function onFocusIn(e) {
        lastFocused = e.target;
    }
    document.addEventListener('focusin', onFocusIn, { capture: true });

    function targetEl() {
        return (lastFocused && document.contains(lastFocused)) ? lastFocused : document;
    }

    function makeEvent(type, k) {
        const e = new KeyboardEvent(type, {
            key: k.key,
            code: k.code,
            shiftKey: !!k.shiftKey,
            bubbles: true,
            cancelable: true,
            composed: true,
        });
        Object.defineProperties(e, {
            keyCode: { get: () => k.keyCode },
            which: { get: () => k.keyCode },
        });
        return e;
    }

    /* ---------- 共享状态与唯一定时器 ---------- */
    const enabled = { m: false, d: false, g: false, r: false, c: false };
    const byKey = {}; // key -> 实例
    let timer = null; // 全局唯一的 interval

    function anyEnabled() {
        return PRESS_ORDER.some(k => enabled[k]);
    }

    // 每次 tick：按 C → G → R → D → M 的顺序，触发当前开启的键
    function tick() {
        const seq = PRESS_ORDER.filter(k => enabled[k]);
        if (!seq.length) return;
        seq.forEach(k => byKey[k].press());
        console.log(`pressed ${seq.map(k => k.toUpperCase()).join(' → ')}`, new Date().toLocaleTimeString());
    }

    function startTimer() {
        if (timer) return;
        timer = setInterval(tick, INTERVAL);
        tick(); // 开启后立刻触发一次
    }

    function stopTimerIfIdle() {
        if (timer && !anyEnabled()) {
            clearInterval(timer);
            timer = null;
        }
    }

    /* ---------- 创建方形按钮 ---------- */
    function createSquare(text, top) {
        const btn = document.createElement('div');
        btn.textContent = text;

        // 完全内联样式：小方形、右对齐、垂直错开
        Object.assign(btn.style, {
            position: 'fixed',
            top: `${top}px`,
            right: '0px', // 所有按钮统一贴右边缘
            width: `${SIZE}px`,
            height: `${SIZE}px`,
            zIndex: '2147483647',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
            margin: '0',
            padding: '0',
            backgroundColor: '#ffffff',
            border: '1px solid #888888',
            borderRadius: '3px',
            color: '#222222',
            fontSize: '10px',
            fontWeight: 'bold',
            fontFamily: 'Arial, sans-serif',
            lineHeight: '1',
            cursor: 'pointer',
            userSelect: 'none',
            boxShadow: '0 1px 2px rgba(0,0,0,0.18)',
        });

        // 阻止抢焦点 / 冒泡
        btn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
        });
        btn.addEventListener('pointerdown', e => e.stopPropagation(), { capture: true });

        document.documentElement.append(btn);
        return btn;
    }

    /* ---------- 创建五个按键开关 ---------- */
    const instances = [];
    const api = {};

    KEYS.forEach((k) => {
        const btn = createSquare(k.key.toUpperCase(), k.top);
        btn.title = `自动按 ${k.key.toUpperCase()}（点击开关）`;

        // 只负责单个键的按键事件
        function press() {
            const el = targetEl();
            el.dispatchEvent(makeEvent('keydown', k));
            el.dispatchEvent(makeEvent('keypress', k));
            el.dispatchEvent(makeEvent('keyup', k));
        }

        function setActiveUI(on) {
            btn.style.backgroundColor = on ? '#d4f8e8' : '#ffffff';
            btn.style.borderColor = on ? '#22a06b' : '#888888';
            btn.style.boxShadow = on
                ? '0 0 0 2px #22a06b, 0 1px 2px rgba(0,0,0,0.18)'
                : '0 1px 2px rgba(0,0,0,0.18)';
            btn.title = on
                ? `正在自动按 ${k.key.toUpperCase()}（点击停止）`
                : `自动按 ${k.key.toUpperCase()}（点击开启）`;
        }

        function start() {
            if (enabled[k.key]) return;
            enabled[k.key] = true;
            setActiveUI(true);
            startTimer(); // 共用同一个 timer
            console.log(`▶ 自动按 ${k.key.toUpperCase()} 已开启`);
        }

        function stop() {
            if (!enabled[k.key]) return;
            enabled[k.key] = false;
            setActiveUI(false);
            stopTimerIfIdle();
            console.log(`⏸ 自动按 ${k.key.toUpperCase()} 已关闭`);
        }

        function toggle() {
            enabled[k.key] ? stop() : start();
        }

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggle();
        });

        const inst = {
            press,
            start,
            stop,
            toggle,
            setActiveUI,
            isRunning: () => !!enabled[k.key],
            el: btn,
        };
        instances.push(inst);
        byKey[k.key] = inst;
        api[k.key] = inst;
    });

    /* ---------- 购买规划（C9 模式） ---------- */

    // 八个维度每次买 10 份，disabled 时显示的是 1/10 价格，补回 1；计数频率每次买 1 份，价格无需修正
    function readPlannerItems() {
        const tick = document.querySelector('.tickspeed-btn');
        const rows = [...document.querySelectorAll('.c-antimatter-dim-row')];
        if (!tick || !rows.length) return null;
        const dimensions = rows.map(row => row.querySelector('button')).map((btn) => {
            const disabled = btn.classList.contains('o-primary-btn--disabled');
            const exp = Number(btn.textContent.match(/e(\d+)/)[1]);
            return { btn, disabled, exp: disabled ? exp + 1 : exp };
        });
        const tickspeed = {
            btn: tick,
            disabled: tick.classList.contains('o-primary-btn--disabled'),
            exp: Number(tick.textContent.match(/e(\d+)/)[1]),
        };
        return [...dimensions, tickspeed];
    }

    // 购买后价格与购买项相同的项目都会按各自步长升级；购买后产生的新重复价格即为冲突
    const duplicatePrices = prices => new Set(prices.filter((p, i) => prices.indexOf(p) !== i));

    const isSafeToBuy = (prices, item) => {
        const after = prices.map((p, i) => (p === prices[item] ? p + PLANNER_STEPS[i] : p));
        const before = duplicatePrices(prices);
        return [...duplicatePrices(after)].every(p => before.has(p));
    };

    function clearPlannerMarks() {
        document.querySelectorAll('.planner-mark').forEach(mark => mark.remove());
    }

    function renderPlanner() {
        if (mode !== 'c9') return;
        const items = readPlannerItems();
        if (!items) return;
        const prices = items.map(item => item.exp);
        items.forEach((item, i) => {
            let mark = item.btn.nextElementSibling;
            if (!mark || !mark.classList.contains('planner-mark')) {
                mark = document.createElement('span');
                mark.className = 'planner-mark';
                Object.assign(mark.style, { marginLeft: '4px', fontSize: '14px', alignSelf: 'center' });
                item.btn.after(mark);
            }
            mark.textContent = !isSafeToBuy(prices, i) ? '' : (item.disabled ? '❓' : '✅');
        });
    }

    const plannerTimer = setInterval(renderPlanner, PLANNER_INTERVAL);

    const SEQUENCE_ITEMS = SEQUENCE.split('-');

    // 数字 1–8 对应维度，T 对应 Shift+T（升级计数频率），按真实键盘顺序派发 Shift 按下 → T → Shift 松开
    const SHIFT_KEY = { key: 'Shift', code: 'ShiftLeft', keyCode: 16 };
    function pressToken(token) {
        const el = targetEl();
        const shift = token === 'T';
        let k = { key: token, code: `Digit${token}`, keyCode: 48 + Number(token) };
        if (shift) k = { key: 'T', code: 'KeyT', keyCode: 84, shiftKey: true };
        if (token === 'd') k = { key: 'd', code: 'KeyD', keyCode: 68 };
        if (token === 'm') k = { key: 'm', code: 'KeyM', keyCode: 77 };
        if (shift) el.dispatchEvent(makeEvent('keydown', { ...SHIFT_KEY, shiftKey: true }));
        el.dispatchEvent(makeEvent('keydown', k));
        el.dispatchEvent(makeEvent('keypress', k));
        el.dispatchEvent(makeEvent('keyup', k));
        if (shift) el.dispatchEvent(makeEvent('keyup', SHIFT_KEY));
    }

    // 依次派发 head 中的每个按键，之后循环派发 loop，每个之间用 setTimeout 衔接（间隔 gap 毫秒）；再次启动或切换模式时停止
    let chainId = 0;
    function startChain({ head, loop = [], gap = 0 }) {
        const id = ++chainId;
        let i = 0;
        (function step() {
            if (id !== chainId) return;
            if (i < head.length) pressToken(head[i]);
            else if (loop.length) pressToken(loop[(i - head.length) % loop.length]);
            else return;
            i++;
            setTimeout(step, gap);
        })();
    }
    function stopChain() {
        chainId++;
    }

    /* ---------- 【C9】与【IC4】：互斥开关，开启后按 9 派发对应 chain ---------- */
    const C9_ITEMS = ['d', ...SEQUENCE_ITEMS];
    const IC5_ITEMS = ['4', '5', '6', '7'];
    const NINE_CHAINS = {
        c9: { head: C9_ITEMS },
        ic4: { head: ['d', 'm', 'm', 'm', 'm'], loop: ['7', '6', '5', '4', '3', '2', '1', '8', '8', '8', '8'], gap: 10 },
        ic5: { head: IC5_ITEMS },
    };
    let mode = null; // 'c9' | 'ic4' | 'ic5' | null

    // 自动按键的合成事件不处理
    function onNineKey(e) {
        if (!e.isTrusted || e.key !== '9' || !mode) return;
        startChain(NINE_CHAINS[mode]);
    }
    window.addEventListener('keydown', onNineKey, { capture: true });

    const c9Btn = createSquare('C9', PLANNER_TOP);
    const ic4Btn = createSquare('IC4', PLANNER_TOP + SIZE + GAP_Y);
    const ic5Btn = createSquare('IC5', PLANNER_TOP + 2 * (SIZE + GAP_Y));
    c9Btn.title = '显示购买规划并按 9 派发 SEQUENCE（点击开关）';
    ic4Btn.title = '按 9 派发 dmmmm，然后循环 76543218888（点击开关）';
    ic5Btn.title = '按 9 派发 4567（点击开关）';

    function paintModeBtn(btn, on) {
        btn.style.backgroundColor = on ? '#d4f8e8' : '#ffffff';
        btn.style.borderColor = on ? '#22a06b' : '#888888';
    }

    function setMode(next) {
        mode = mode === next ? null : next;
        stopChain();
        clearPlannerMarks();
        paintModeBtn(c9Btn, mode === 'c9');
        paintModeBtn(ic4Btn, mode === 'ic4');
        paintModeBtn(ic5Btn, mode === 'ic5');
    }

    c9Btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        setMode('c9');
    });
    ic4Btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        setMode('ic4');
    });
    ic5Btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        setMode('ic5');
    });

    /* ---------- 全局控制 ---------- */
    api.startAll = () => {
        // 先全部置为开启，再启动 timer，这样第一次 tick 就是完整的 C→G→R→D→M
        PRESS_ORDER.forEach((k) => {
            if (enabled[k]) return;
            enabled[k] = true;
            byKey[k].setActiveUI(true);
        });
        startTimer();
        console.log('▶ 全部开启');
    };

    api.stopAll = () => {
        PRESS_ORDER.forEach((k) => {
            enabled[k] = false;
            byKey[k].setActiveUI(false);
        });
        stopTimerIfIdle();
        console.log('⏸ 全部关闭');
    };

    api.toggleAll = () => {
        anyEnabled() ? api.stopAll() : api.startAll();
    };

    api.destroy = () => {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
        clearInterval(plannerTimer);
        clearPlannerMarks();
        window.removeEventListener('keydown', onNineKey, true);
        stopChain();
        c9Btn.remove();
        ic4Btn.remove();
        ic5Btn.remove();
        PRESS_ORDER.forEach((k) => {
            enabled[k] = false;
        });
        document.removeEventListener('focusin', onFocusIn, true);
        instances.forEach(i => i.el.remove());
        delete window.__mAuto;
        console.log('已移除按钮和定时器');
    };

    window.__mAuto = api;

    console.log('右上角已注入八个方形按钮（M / D / G / R / C / C9 / IC4 / IC5），共用一个 1000ms 定时器，按 C → G → R → D → M 依次触发；C9 / IC4 / IC5 互斥开关，开启后按 9 派发对应 chain。');
    console.log('控制命令示例：__mAuto.m.start() / __mAuto.d.stop() / __mAuto.startAll() / __mAuto.destroy()');
})();
