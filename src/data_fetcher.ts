/**
 * CyberShield — Data Fetcher (TypeScript)
 * 
 * Fuente de verdad: Se encarga exclusivamente de obtener los datos
 * del backend PHP y renderizar el DOM con las cards de logs.
 * Usa async/await + fetch. Sin promesas .then().
 */

// ---- Interfaces ----

interface LogEntry {
    id: number;
    agente: string;
    nivel_riesgo: string;
    ip: string;
    timestamp: string;
    tipo: string;
    paquetes: number;
}

interface ApiResponse {
    status: string;
    total: number;
    generated: string;
    logs: LogEntry[];
}

// ---- Configuración ----

const API_URL = './php/get_logs.php';
const FALLBACK_URL = './data/logs.json';

// ---- Utilidades ----

/**
 * Normaliza el nivel de riesgo a una clave BEM-safe (sin tildes, minúsculas).
 */
function normalizarRiesgo(nivel: string): string {
    const mapa: Record<string, string> = {
        'CRÍTICO': 'critico',
        'ALTO': 'alto',
        'MEDIO': 'medio',
        'BAJO': 'bajo'
    };
    return mapa[nivel.toUpperCase()] || 'bajo';
}

/**
 * Formatea un número con separador de miles.
 */
function formatearPaquetes(n: number): string {
    return n.toLocaleString('es-ES');
}

// ---- Renderizado ----

/**
 * Construye el HTML de una card BEM a partir de un LogEntry.
 */
function crearCardHTML(log: LogEntry, index: number): string {
    const riesgoKey = normalizarRiesgo(log.nivel_riesgo);
    const delay = index * 120; // ms de delay para animación escalonada

    return `
        <article 
            class="monitor-grid__card monitor-grid__card--alert-${riesgoKey}" 
            data-log-id="${log.id}" 
            data-risk="${riesgoKey}"
            style="animation-delay: ${delay}ms;"
        >
            <div class="monitor-grid__card-header">
                <span class="monitor-grid__card-id">#${String(log.id).padStart(3, '0')}</span>
                <span class="monitor-grid__card-risk monitor-grid__card-risk--${riesgoKey}">
                    ${log.nivel_riesgo}
                </span>
            </div>

            <h3 class="monitor-grid__card-type">${log.tipo}</h3>

            <dl class="monitor-grid__card-details">
                <div class="monitor-grid__card-field">
                    <dt>Agente</dt>
                    <dd>${log.agente}</dd>
                </div>
                <div class="monitor-grid__card-field">
                    <dt>IP</dt>
                    <dd class="monitor-grid__card-ip">${log.ip}</dd>
                </div>
            </dl>

            <footer class="monitor-grid__card-footer">
                <time datetime="${log.timestamp}">${log.timestamp}</time>
                <span class="monitor-grid__card-packets">${formatearPaquetes(log.paquetes)} pkts</span>
            </footer>
        </article>
    `;
}

/**
 * Renderiza todas las cards en el grid y actualiza las estadísticas.
 */
function renderizarLogs(logs: LogEntry[]): void {
    const grid = document.getElementById('logGrid');
    if (!grid) return;

    // Generar HTML de todas las cards
    const html = logs.map((log, i) => crearCardHTML(log, i)).join('');
    grid.innerHTML = html;

    // Contadores para stats
    const conteo: Record<string, number> = {
        critico: 0,
        alto: 0,
        medio: 0,
        bajo: 0
    };

    logs.forEach(log => {
        const key = normalizarRiesgo(log.nivel_riesgo);
        if (conteo[key] !== undefined) {
            conteo[key]++;
        }
    });

    // Actualizar stats en el DOM
    const setStatText = (id: string, value: number): void => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(value);
    };

    setStatText('statCritico', conteo.critico);
    setStatText('statAlto', conteo.alto);
    setStatText('statMedio', conteo.medio);
    setStatText('statBajo', conteo.bajo);
    setStatText('statTotal', logs.length);
}

// ---- Fetch principal ----

/**
 * Obtiene los logs del backend usando async/await.
 * Intenta primero el PHP; si falla, usa el JSON estático como fallback.
 * Manejo de errores con try/catch.
 */
async function fetchLogs(): Promise<LogEntry[]> {
    // Intentar fuente primaria (PHP)
    try {
        const response: Response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
        }

        // Verificar que la respuesta sea JSON válido (no HTML de error)
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            throw new Error('La respuesta no es JSON válido (posible bloqueo del hosting).');
        }

        const data: ApiResponse = await response.json();

        if (data.status !== 'success') {
            throw new Error('La API devolvió un estado no exitoso.');
        }

        console.log('[CyberShield] Datos cargados desde PHP backend.');
        return data.logs;

    } catch (error: unknown) {
        if (error instanceof Error) {
            console.warn(`[CyberShield] PHP falló: ${error.message}. Intentando fallback JSON...`);
        }

        // Fallback: JSON estático
        try {
            const fallbackResponse: Response = await fetch(FALLBACK_URL);

            if (!fallbackResponse.ok) {
                throw new Error(`Fallback HTTP: ${fallbackResponse.status}`);
            }

            const fallbackData: ApiResponse = await fallbackResponse.json();
            console.log('[CyberShield] Datos cargados desde JSON estático (fallback).');
            return fallbackData.logs;

        } catch (fallbackError: unknown) {
            if (fallbackError instanceof Error) {
                console.error(`[CyberShield] Fallback también falló: ${fallbackError.message}`);
            }
            return [];
        }
    }
}

// ---- Inicialización ----

/**
 * Punto de entrada: Carga los datos y los renderiza.
 * Dispara un evento custom 'logsRendered' que jQuery escuchará.
 */
async function inicializarDashboard(): Promise<void> {
    try {
        // Obtener datos del backend
        const logs = await fetchLogs();

        if (logs.length === 0) {
            const grid = document.getElementById('logGrid');
            if (grid) {
                grid.innerHTML = `
                    <div class="monitor-grid__empty" style="
                        grid-column: 1 / -1;
                        text-align: center;
                        padding: 3rem;
                        color: var(--cy-text-dim);
                        font-size: 0.9rem;
                    ">
                        ⚠ No se pudieron cargar los logs de intrusión.<br>
                        Verifica que el servidor PHP esté activo.
                    </div>
                `;
            }
        } else {
            // Renderizar las cards en el grid
            renderizarLogs(logs);
        }

        // Disparar evento custom para que jQuery tome el control visual
        const event = new CustomEvent('logsRendered', { detail: { total: logs.length } });
        document.dispatchEvent(event);

    } catch (error: unknown) {
        console.error('[CyberShield] Error crítico en la inicialización:', error);
    }
}

// Ejecutar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    inicializarDashboard();
});
