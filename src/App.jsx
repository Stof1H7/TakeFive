import { useRef, useState } from 'react';
import Grainient from '@components/Grainient';
import Loader from '@components/Loader';
import logoUrl from '../media/TakeFive_logo.svg';

const ROOMS = [1, 2, 3, 4];

export default function App() {
  const logoRef = useRef(null);
  const [activeRoom, setActiveRoom] = useState(0);

  return (
    <>
      <Grainient
        className="site-bg"
        aria-hidden="true"
        colors={['#392682', '#7a399a', '#26ada8', '#83dde0', '#f2ebdd']}
        angle={20}
        flow={0.9}
        silk={0.35}
        grainAmount={0.03}
        grainSize={1.1}
        saturation={1.11}
      />
      <div className="poster-grain" aria-hidden="true" />

      <Loader logoRef={logoRef} />

      <div className="site">
        <header className="site-header">
          <div className="brand-mark" aria-label="Take Five">
            <img
              className="brand-logo"
              id="site-logo"
              ref={logoRef}
              src={logoUrl}
              alt="Take Five"
              width="160"
              height="264"
            />
            <p className="brand-tagline">Jazz-like timer</p>
          </div>

          <nav className="room-nav" aria-label="Rooms">
            <ul className="room-nav__list">
              {ROOMS.map((room, index) => (
                <li key={room}>
                  <button
                    className={`room-tab${activeRoom === index ? ' is-active' : ''}`}
                    type="button"
                    aria-current={activeRoom === index ? 'true' : undefined}
                    aria-label={`Room ${room}`}
                    onClick={() => setActiveRoom(index)}
                  />
                </li>
              ))}
            </ul>
          </nav>
        </header>

        <main className="stage" aria-label="Timer room">
          <div className="room-layout">
            {/* LEFT: records area */}
            <section className="panel panel--records" aria-label="Records area">
              <div className="panel-slot panel-slot--records" aria-hidden="true" />
            </section>

            {/* RIGHT: timer area */}
            <section className="panel panel--timer" aria-label="Timer area">
              <div className="panel-slot panel-slot--timer" aria-hidden="true" />
            </section>
          </div>
        </main>
      </div>
    </>
  );
}
