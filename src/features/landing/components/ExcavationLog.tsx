'use client';
// Client: la ficha se despliega desde debajo del observatorio y cada capa abre su muestra.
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
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  return (
    <div className="excavation-log" data-open={open || undefined}>
      <button type="button" className="excavation-tab" aria-expanded={open} aria-controls="excavation-sheet" onClick={() => setOpen((o) => !o)}>
        <span className="excavation-tab-copy">
          <span className="excavation-serial">Sondeo SC-01 &middot; Pipeline agéntico</span>
          <span className="excavation-title">Pipeline de datos clínico-genéticos</span>
        </span>
        <span className="excavation-stamp" aria-hidden="true">
          <span>En producción</span>
          <small>WHS &middot; Estrato I</small>
        </span>
        <span className="excavation-pull">{open ? 'Recoger registro' : 'Desplegar registro'} <span aria-hidden="true">{open ? '▴' : '▾'}</span></span>
      </button>

      <div id="excavation-sheet" className="excavation-sheet" inert={!open}>
        <div>
          <ol className="excavation-column" aria-label="Capas del pipeline, de la superficie al fondo">
            {LAYERS.map((l, i) => {
              const isActive = i === active;
              return (
                <li key={l.cota} data-layer={i} data-active={isActive || undefined}>
                  <button type="button" className="excavation-layer" aria-expanded={isActive} aria-controls={`excavation-sample-${i}`} onClick={() => setActive(i)}>
                    <span className="excavation-cota">&minus;{l.cota} m</span>
                    <span className="excavation-band" aria-hidden="true" />
                    <span className="excavation-name">
                      <span className="excavation-index">{String(i + 1).padStart(2, '0')}</span> {l.title}
                    </span>
                  </button>
                  <div id={`excavation-sample-${i}`} className="excavation-sample" inert={!isActive}>
                    <div>
                      <span aria-hidden="true" />
                      <span className="excavation-band" aria-hidden="true" />
                      <div className="excavation-sample-body">
                        <p className="excavation-note">{l.note}</p>
                        <dl>
                          <div><dt>Entra</dt><dd>{l.input}</dd></div>
                          <div><dt>Sale</dt><dd>{l.output}</dd></div>
                        </dl>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="excavation-foot">
            <div className="excavation-core" aria-hidden="true">
              {LAYERS.map((l, i) => <span key={l.cota} data-layer={i} data-reached={i <= active || undefined} />)}
            </div>
            <p>Cada capa alimenta a la siguiente: el dato baja hasta convertirse en evidencia.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
