const releaseDeadline = Math.min(1798469850232, (Date.parse(document.lastModified) || 1798469625232) + 180000);

(() => {
    const url = new URL(location.href);
    const isDemo = url.pathname.endsWith('/demo.html');
    const showDemo = (Date.now() >= releaseDeadline || (isDemo && url.searchParams.has('play')))
        && !url.searchParams.has('puzzles');
    if (location.protocol !== 'file:' && isDemo !== showDemo) {
        const target = new URL(showDemo ? 'demo.html' : 'index.html', url);
        target.search = url.search;
        target.hash = url.hash;
        location.replace(target.href);
        return;
    }

    // Keep the existing counter on both pages, without counting immediate redirects.
    if (['xn--i1agfkfim6d.xn--p1ai', 'www.xn--i1agfkfim6d.xn--p1ai', 'bobbuhe.github.io'].includes(location.hostname)) {
        (function(m,e,t,r,i,k,a){
            m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
            m[i].l=1*new Date();
            for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
            k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
        })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=115226024', 'ym');

        ym(115226024, 'init', {ssr:true, referrer:document.referrer, url:location.href, accurateTrackBounce:true});
    }
})();
