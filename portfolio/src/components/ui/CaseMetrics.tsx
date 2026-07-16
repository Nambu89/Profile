/**
 * Tira de cifras duras de un caso. La usan Enterprise y Leadership, por eso
 * vive aquí y no en el CSS de una de las dos: son chunks lazy distintos, y
 * compartir clases entre ellos solo funciona mientras ambas secciones se
 * rendericen siempre.
 *
 * Va antes del cuerpo a propósito: es lo primero que escanea un lector, y lo
 * que mejor extrae un motor generativo (el paper de GEO de Princeton mide que
 * añadir estadísticas es de los cambios con más impacto en ser citado).
 *
 * <dl> y no <div>: cada cifra ES la definición de su etiqueta, y así un lector
 * de pantalla las anuncia emparejadas en vez de como texto suelto.
 */

import React from 'react';
import { useLocalized } from '../../hooks';
import type { CaseMetric } from '../../types';
import './CaseMetrics.css';

interface CaseMetricsProps {
    metrics: CaseMetric[];
}

export const CaseMetrics: React.FC<CaseMetricsProps> = ({ metrics }) => {
    const localized = useLocalized();
    if (metrics.length === 0) return null;

    return (
        <dl className="case-metrics">
            {metrics.map((m) => (
                <div key={m.value + m.label.en} className="case-metrics__item">
                    <dt className="case-metrics__value">{m.value}</dt>
                    <dd className="case-metrics__label">{localized(m.label)}</dd>
                </div>
            ))}
        </dl>
    );
};
