import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, Goal, MapPin } from 'lucide-react';
import { Viewer } from './ui/Viewer.tsx';
import './style.css';

const sources = {
  club: 'https://www.unionsanfelipe.com/splash-stadium/',
  sectors: 'https://www.tiendausf.cl/',
  photo: 'https://commons.wikimedia.org/wiki/File:Estadio_Municipal_de_San_Felipe.JPG',
  improvements: 'https://www.superandina.cl/categoria/actualidad/municipalidad-san-felipe-inspecciona-trabajos-estadio-municipal',
};

function App() {
  const [planOpen, setPlanOpen] = useState(false);
  return <>
    <a href="#explorador" className="skip">Ir al visor del estadio</a>
    <header className="header"><div className="shell nav">
      <a href="#inicio" className="brand"><Goal size={32} strokeWidth={1.55} aria-hidden="true"/>
        <span>MUNICIPAL DE SAN FELIPE <small>Seat View</small></span>
      </a>
      <nav aria-label="Navegación principal">
        <a href="#explorador">Explorador</a><a href="#guia">Guía</a><a href="#estadio">El recinto</a>
      </nav>
    </div></header>
    <main id="inicio" className="shell">
      <section className="hero" aria-labelledby="page-title">
        <div className="hero-content">
          <p className="location"><MapPin size={15} aria-hidden="true"/> San Felipe de Aconcagua · Chile</p>
          <h1 id="page-title">Estadio Municipal<br/><span>de San Felipe</span></h1>
          <p>Elige dónde sentarte y mira la cancha desde esa localidad en 3D.</p>
          <div className="hero-actions">
            <a className="button primary" href="#explorador" onClick={() => {
              setPlanOpen(true);
              requestAnimationFrame(() => document.getElementById('plano')?.focus({ preventScroll: true }));
            }}>Elegir localidad <ArrowDown size={16} aria-hidden="true"/></a>
            <a className="button secondary" href="#explorador">Explorar en 3D</a>
          </div>
        </div>
        <figure className="hero-photo">
          <img src="/estadio.webp" width="960" height="594" fetchPriority="high"
            alt="Cancha del Estadio Municipal de San Felipe vista desde la galería visitante"/>
          <figcaption><a href={sources.photo}>Manxuc, 2010</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></figcaption>
        </figure>
      </section>

      <Viewer planOpen={planOpen} setPlanOpen={setPlanOpen}/>

      <section className="guide" id="guia" aria-labelledby="guide-title">
        <h2 id="guide-title">De la tribuna a tu vista</h2>
        <ol>
          <li><strong>Elige una localidad</strong><p>Abre el plano y elige tribuna, sector y fila, o busca un código referencial.</p></li>
          <li><strong>Mira hacia la cancha</strong><p>Activa la vista 3D. Arrastra para mirar y usa la rueda o pellizca para acercar.</p></li>
          <li><strong>Compara dos puntos</strong><p>Prueba otra fila o tribuna y alterna entre las últimas dos ubicaciones para comparar.</p></li>
        </ol>
      </section>

      <section className="site" id="estadio" aria-labelledby="site-title">
        <div><p className="location">Unión San Felipe</p>
          <h2 id="site-title">El Municipal de avenida Maipú</h2>
          <p>El club juega en este recinto desde su ingreso a la División de Ascenso en 1958. Su tribuna roja y blanca y sus torres de iluminación sobresalen entre los barrios del valle de Aconcagua.</p>
          <div className="site-links">
            <a href={sources.club}>Historia del club <ArrowUpRight size={15} aria-hidden="true"/></a>
            <a href={sources.sectors}>Tribunas de referencia <ArrowUpRight size={15} aria-hidden="true"/></a>
            <a href={sources.improvements}>Obras de 2025 <ArrowUpRight size={15} aria-hidden="true"/></a>
          </div>
        </div>
        <dl>
          <div><dt>Campo de referencia</dt><dd>105 × 68 m</dd><p>Dimensiones publicadas por el club.</p></div>
          <div><dt>Plano y Seat View</dt><dd>5 zonas</dd><p>Pacífico, Preferencial, Andes y galerías Norte y Sur.</p></div>
          <div><dt>Precisión del modelo</dt><dd>Referencial</dd><p>Filas, códigos y obstrucciones aproximados. La vista de cada localidad proviene del modelo 3D.</p></div>
        </dl>
      </section>
    </main>
    <footer><div className="shell footer-row">
      <span>Visualización independiente · San Felipe, Chile</span>
      <a href={sources.club}>Unión San Felipe <ArrowUpRight size={14} aria-hidden="true"/></a>
    </div></footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<App/>);
