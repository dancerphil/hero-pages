const observer = new MutationObserver((mutations) => {
    const endDom = document.querySelector('#scroll-end');
    if (!endDom) {
        return;
    }
    let shouldScroll = false;

    mutations.forEach((mutation) => {
        // 检查是否有文本内容变化
        if (mutation.type === 'childList' || mutation.type === 'characterData') {
            shouldScroll = true;
        }
    });
    if (shouldScroll) {
        endDom.scrollIntoView({
            behavior: 'smooth',
            block: 'end',
        });
    }
});

const scrollState = { lastScrollTop: 0 };

const handleScroll = () => {
    const currentScrollTop = document.documentElement.scrollTop;
    const diff = currentScrollTop - scrollState.lastScrollTop;
    scrollState.lastScrollTop = currentScrollTop;

    if (diff < -1) {
        console.info('由于用户手动向上滚动，自动滚动已被禁用');
        observer.disconnect();
        document.removeEventListener('scroll', handleScroll);
    }
};

export const startAutoScroll = () => {
    const containerDom = document.querySelector('#scroll-container');
    if (!containerDom) {
        return;
    }
    document.addEventListener('scroll', handleScroll, { passive: true });
    observer.observe(containerDom, {
        childList: true,
        subtree: true,
        characterData: true,
    });
};
