import { Link, useParams } from 'react-router-dom';

const articles = [
  { slug: 'autonomia-y-bateria', title: 'Autonomía y capacidad de batería',
    preview: 'Qué significan los kilómetros y los kWh de una ficha.',
    paragraphs: ['La autonomía expresa la distancia que puede recorrer el vehículo con una carga. Úsala como referencia para comparar modelos medidos con el mismo método.', 'La capacidad de la batería se expresa en kilovatios-hora (kWh). La distancia que obtienes con esa energía también depende del consumo, el recorrido, la velocidad y la temperatura.'] },
  { slug: 'potencia-de-carga', title: 'Cómo leer la potencia de carga',
    preview: 'Qué indican los kW y por qué importa el cargador disponible.',
    paragraphs: ['Los kilovatios (kW) indican la potencia. El valor máximo anunciado en una ficha sirve como referencia de la capacidad del vehículo en condiciones compatibles.', 'El tiempo de una parada también depende de la potencia del cargador, del estado de carga y de la curva de carga del vehículo. Antes de viajar, comprueba la compatibilidad del conector y los puntos disponibles en la ruta.'] },
];

export function NotFound() {
  return <div className="shell page"><h1>Página no encontrada</h1><Link className="text-link mt-4" to="/">Volver al inicio</Link></div>;
}

export function Blog() {
  const { slug } = useParams();
  const article = articles.find(item => item.slug === slug);
  if (slug && !article) return <NotFound />;
  if (article) return <article className="shell page">
    <Link className="text-link mb-3" to="/blog">Volver a la guía</Link>
    <h1>{article.title}</h1>
    <div className="reading mt-5">{article.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
    <Link className="button solid mt-5" to="/inventario">Comparar fichas</Link>
  </article>;
  return <section className="shell page">
    <h1>Guía eléctrica</h1>
    <p className="intro">Conceptos para aprovechar las fichas del inventario.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">{articles.map(item => <article className="panel" key={item.slug}>
      <h2 className="text-2xl!">{item.title}</h2><p className="mt-2 text-muted">{item.preview}</p>
      <Link className="text-link mt-2" to={'/blog/' + item.slug}>Leer artículo<span className="sr-only"> sobre {item.title}</span></Link>
    </article>)}</div>
  </section>;
}

export function About() {
  return <section className="shell page"><h1>Sobre Volta EV</h1>
    <div className="reading mt-5">
      <p>Volta EV es un concesionario ficticio creado para el Laboratorio 2 de Diseño Web del SENA. El catálogo sirve para comparar vehículos eléctricos y practicar el flujo de una cotización y una prueba de manejo.</p>
      <p>Las imágenes ilustran los modelos. Precios, especificaciones, disponibilidad y solicitudes corresponden a la demostración académica.</p>
    </div>
    <Link className="button solid mt-5" to="/inventario">Explorar inventario</Link>
  </section>;
}
