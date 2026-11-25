'use client';
// Client: elegir una capa del sondeo abre su ficha de muestra.
import { useState } from 'react';

const LAYERS = [
  { cota: '000.0', title: 'Adquisición de datos', input: 'Registros clínicos, genómicos y de imagen', output: 'Lote crudo versionado', note: 'Todo entra tal como llega: nada se corrige antes de quedar registrado.' },
  { cota: '012.5', title: 'Limpieza y normalización', input: 'Lote crudo versionado', output: 'Señal limpia y comparable', note: 'Se retiran duplicados y ruido, y cada fuente se lleva a la misma escala.' },
  { cota: '027.0', title: 'Extracción de características', input: 'Señal limpia', output: 'Matriz de características', note: 'Se separa lo que describe al caso de lo que solo acompaña al dato.' },
  { cota: '041.8', title: 'Modelos e inferencia', input: 'Matriz de características', output: 'Predicciones con su probabilidad', note: 'El modelo propone; cada resultado conserva su nivel de confianza.' },
  { cota: '063.2', title: 'Validación clínica', input: 'Predicciones', output: 'Resultados contrastados', note: 'Las reglas clínicas revisan cada salida antes de que llegue a alguien.' },
  { cota: '080.0', title: 'Reporte y visualización', input: 'Resultados contrastados', output: 'Informe y tablero de lectura', note: 'La evidencia se entrega en un formato que se puede leer y auditar.' },
];

export function ExcavationLog() {
  const [active, setActive] = useState(3);
  const layer = LAYERS[active];

  return (
    <div className="fade-up excavation-log">
      <header className="excavation-head">
        <div>
          <p className="excavation-serial">Sondeo SC-01 &middot; Registro de campo</p>
          <h3 className="excavation-title">Pipeline de datos clínico-genéticos</h3>
        </div>
        <p className="excavation-stamp" aria-label="Estado: en producción">
          <span>En producción</span>
          <small>WHS &middot; Estrato I</small>
        </p>
      </header>

      <div className="excavation-body">
        <ol className="excavation-column" aria-label="Capas del pipeline, de la superficie al fondo">
          {LAYERS.map((l, i) => (
            <li key={l.cota}>
              <button type="button" className="excavation-layer" data-layer={i}
                aria-pressed={i === active} aria-controls="excavation-sample" onClick={() => setActive(i)}>
                <span className="excavation-cota">&minus;{l.cota} m</span>
                <span className="excavation-band" aria-hidden="true" />
                <span className="excavation-name">
                  <span className="excavation-index">{String(i + 1).padStart(2, '0')}</span> {l.title}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <article id="excavation-sample" className="excavation-sample" aria-live="polite">
          <p className="excavation-serial">Muestra {String(active + 1).padStart(2, '0')} &middot; &minus;{layer.cota} m</p>
          <h4>{layer.title}</h4>
          <p className="excavation-note">{layer.note}</p>
          <dl>
            <div><dt>Entra</dt><dd>{layer.input}</dd></div>
            <div><dt>Sale</dt><dd>{layer.output}</dd></div>
          </dl>
          <div className="excavation-core" aria-hidden="true">
            {LAYERS.map((l, i) => <span key={l.cota} data-layer={i} data-reached={i <= active || undefined} />)}
          </div>
          <p className="excavation-legend">Cada capa alimenta a la siguiente: el dato baja hasta convertirse en evidencia.</p>
        </article>
      </div>
    </div>
  );
}
