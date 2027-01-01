import { useEffect, useRef } from 'react';

const LENGTH = 3.8;
// Final logo SVG viewBox and the artwork bounds it contains (matches #all at frame(LENGTH)).
const LOGO_VIEWBOX = { x: -38, y: -20, w: 836, h: 1380 };
const ARTWORK_BOX = { x: -18, y: 0, w: 796, h: 1340 };

const clamp = (x) => Math.min(1, Math.max(0, x));
const part = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);

export default function Loader({ logoRef }) {
  const loaderRef = useRef(null);
  const svgRef = useRef(null);
  const allRef = useRef(null);
  const camRef = useRef(null);
  const fiveRef = useRef(null);
  const takeRef = useRef(null);
  const discRef = useRef(null);
  const shineRef = useRef(null);
  const ringRefs = useRef([]);

  useEffect(() => {
    const loader = loaderRef.current;
    const source = svgRef.current;
    const siteLogo = logoRef?.current;
    if (!loader || !source || !siteLogo) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rings = ringRefs.current.filter(Boolean);
    const { current: take } = takeRef;
    const { current: disc } = discRef;
    const { current: cam } = camRef;
    const { current: five } = fiveRef;
    const { current: all } = allRef;
    const { current: shine } = shineRef;
    const content = all;

    let cancelled = false;
    let raf = 0;
    let timer = 0;
    const animations = [];

    function frame(t) {
      rings.forEach((ring, i) => {
        ring.style.transform = `scale(${back(part(t, i * 0.07, 0.5 + i * 0.07))})`;
      });
      disc.style.transform = `scale(${out(part(t, 0, 0.45))})`;
      shine.style.transform = `rotate(${t * 260}deg)`;

      const z = inOut(part(t, 0.8, 1.5));
      const s = 1.8 - 0.8 * z;
      const x = 389 + (329 - 389) * z;
      const y = 670 + (864 - 670) * z;
      cam.setAttribute('transform', `translate(${x} ${y}) scale(${s}) translate(-329 -864)`);

      const grow = out(part(t, 0.8, 1.4));
      const turn = inOut(part(t, 1.35, 2.55));
      five.setAttribute('transform', `translate(329 864) rotate(${360 * turn}) scale(${grow}) translate(-329 -864)`);
      five.style.opacity = t < 0.8 ? 0 : 1;

      take.setAttribute('transform', `translate(0 ${230 * (1 - back(part(t, 2.5, 3.05)))})`);
      all.style.opacity = 1;
    }

    function revealSite() {
      // Reveal content behind the loader. Keep the real header logo hidden until landing.
      siteLogo.style.opacity = '0';
      document.body.classList.add('site-revealed');
    }

    function moveLogoToHeader() {
      return new Promise((resolve) => {
        const targetRect = siteLogo.getBoundingClientRect();
        const sourceRect = source.getBoundingClientRect();
        const contentRect = content ? content.getBoundingClientRect() : sourceRect;

        if (!contentRect.width || !contentRect.height || !targetRect.width || !targetRect.height) {
          siteLogo.style.opacity = '1';
          loader.classList.add('loader-hidden');
          resolve();
          return;
        }

        // Aim at the artwork inside the header <img>, not the padded image box,
        // so the animated logo lands in exactly the same place and size as the real one.
        const artLeft = targetRect.left + ((ARTWORK_BOX.x - LOGO_VIEWBOX.x) / LOGO_VIEWBOX.w) * targetRect.width;
        const artTop = targetRect.top + ((ARTWORK_BOX.y - LOGO_VIEWBOX.y) / LOGO_VIEWBOX.h) * targetRect.height;
        const artWidth = (ARTWORK_BOX.w / LOGO_VIEWBOX.w) * targetRect.width;
        const artHeight = (ARTWORK_BOX.h / LOGO_VIEWBOX.h) * targetRect.height;

        const sCx = sourceRect.left + sourceRect.width / 2;
        const sCy = sourceRect.top + sourceRect.height / 2;
        const cCx = contentRect.left + contentRect.width / 2;
        const cCy = contentRect.top + contentRect.height / 2;
        const tCx = artLeft + artWidth / 2;
        const tCy = artTop + artHeight / 2;
        const scale = artWidth / contentRect.width;
        const dx = tCx - sCx - (cCx - sCx) * scale;
        const dy = tCy - sCy - (cCy - sCy) * scale;

        // Fade only the loader backdrop away while the logo travels.
        loader.classList.add('loader-bg-fade');

        const move = source.animate(
          [
            { transform: 'translate3d(0px, 0px, 0) scale(1)', opacity: 1 },
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`, opacity: 1 },
          ],
          {
            duration: 980,
            easing: 'cubic-bezier(0.2, 0.9, 0.2, 1)',
            fill: 'forwards',
          }
        );
        animations.push(move);

        const finish = () => {
          if (cancelled) return;
          // Crossfade the landed SVG into the real header logo at the same position.
          siteLogo.style.opacity = '1';
          const fade = source.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 240,
            easing: 'linear',
            fill: 'forwards',
          });
          animations.push(fade);
          fade.onfinish = () => {
            if (cancelled) return;
            loader.style.transition = 'none';
            loader.classList.add('loader-hidden');
            resolve();
          };
        };

        move.onfinish = finish;
        move.oncancel = finish;
      });
    }

    async function play() {
      if (reduce.matches) {
        frame(LENGTH);
        revealSite();
        siteLogo.style.opacity = '1';
        loader.classList.add('loader-hidden');
        return;
      }

      const start = performance.now();
      await new Promise((resolve) => {
        function tick(now) {
          if (cancelled) return;
          const t = Math.min((now - start) / 1000, LENGTH);
          frame(t);
          if (t >= LENGTH) {
            resolve();
            return;
          }
          raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);
      });

      if (cancelled) return;

      // Logo finished its intro animation; reveal the page, then move the logo into place.
      revealSite();
      await new Promise((resolve) => {
        timer = window.setTimeout(resolve, 120);
      });
      if (cancelled) return;
      await moveLogoToHeader();
    }

    if (document.readyState === 'complete') {
      play();
    } else {
      window.addEventListener('load', play, { once: true });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      animations.forEach((animation) => animation.cancel());
      window.removeEventListener('load', play);
      document.body.classList.remove('site-revealed');
    };
  }, [logoRef]);

  return (
    <div id="loader" className="loader" ref={loaderRef} role="status" aria-label="Loading Take Five">
      <div className="loader-stage">
        <svg
          className="loader-svg"
          ref={svgRef}
          viewBox="-311 -230 1400 1800"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <clipPath id="above">
              <rect x="-20" y="-20" width="820" height="212" />
            </clipPath>
          </defs>
          <g id="all" ref={allRef}>
            <g id="cam" ref={camRef}>
              <g id="five" ref={fiveRef}>
                <path fill="#211B26" d="M0 210H778V1340H0Z" />
                <path fill="#F2EBDD" d="M143 353H779V393H143Z" />
              </g>
              <g clipPath="url(#above)">
                <path
                  id="take"
                  ref={takeRef}
                  fill="#211B26"
                  fillRule="evenodd"
                  d="M0 0H179V47H119V190H60V47H0Z M169 190L238 0H307L376 190H314L305 159H238L229 190Z M251 118H293L272 49Z M395 0H455V72L520 0H594L525 72L598 190H525L485 112L455 144V190H395Z M617 0H775V41H676V71H768V110H676V148H778V190H617Z"
                />
              </g>
              <g transform="translate(329 864)">
                <g id="disc" ref={discRef}>
                  <circle r="347" fill="#F2EBDD" />
                  <circle className="ring" ref={(el) => { ringRefs.current[0] = el; }} r="324.5" fill="#392682" />
                  <circle className="ring" ref={(el) => { ringRefs.current[1] = el; }} r="276.5" fill="#7A3A9A" />
                  <circle className="ring" ref={(el) => { ringRefs.current[2] = el; }} r="225.5" fill="#28ADA8" />
                  <circle className="ring" ref={(el) => { ringRefs.current[3] = el; }} r="171" fill="#83DDE0" />
                  <circle className="ring" ref={(el) => { ringRefs.current[4] = el; }} r="89.5" fill="#211B26" />
                  <g
                    id="shine"
                    ref={shineRef}
                    fill="none"
                    stroke="#F2EBDD"
                    strokeWidth="10"
                    strokeLinecap="round"
                    opacity=".55"
                  >
                    <path d="M0-300A300 300 0 0 1 212-212" />
                    <path d="M0 250A250 250 0 0 1-177 177" />
                  </g>
                  <circle r="13" fill="#F2EBDD" />
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
