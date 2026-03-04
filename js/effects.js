/**
 * CyberShield — Effects (jQuery)
 *
 * Capa de experiencia: Se encarga exclusivamente de la interactividad
 * visual, animaciones post-carga, manipulación del DOM con BEM dinámico
 * y eventos de usuario. NO maneja datos ni fetch.
 *
 * Funcionalidades:
 *   - Reloj en vivo
 *   - Escucha del evento custom "logsRendered" (disparado por TS)
 *   - Animación de entrada escalonada (teletipo)
 *   - Contadores animados
 *   - Focus / Blur en cards al hacer clic
 *   - Panel lateral de análisis detallado (DOM dinámico con .append())
 *   - Cierre de panel con delegación de eventos
 *   - Animaciones CSS-jQuery (fadeIn, slideDown, opacity)
 *   - Hover 3D + clip-path abierto
 *   - Scan-line por card
 *   - Parpadeo de tarjetas críticas
 *   - Recarga con tecla R
 */

$(function () {

    /* ==========================================================
       DATOS SIMULADOS DE ANÁLISIS — Enriquecimiento por ID
       (No modifica el TS; jQuery genera esta info extra)
       ========================================================== */
    var analisisDetallado = {
        1:  { puertos: '22 (SSH)',           contramedida: 'Implementar fail2ban y limitar intentos de login. Usar claves RSA en vez de contraseñas.',                             vector: 'Red externa → Puerto SSH expuesto',       severidad: 9.2 },
        2:  { puertos: '80, 443 (HTTP/S)',   contramedida: 'Activar WAF con reglas OWASP. Sanitizar inputs con prepared statements.',                                              vector: 'Formulario público → Backend DB',          severidad: 8.7 },
        3:  { puertos: '443 (HTTPS)',        contramedida: 'Escapar salida HTML con Content-Security-Policy. Activar HttpOnly en cookies.',                                        vector: 'Parámetros GET → Render cliente',          severidad: 6.4 },
        4:  { puertos: '443, 8443',          contramedida: 'Aislar segmento infectado. Bloquear dominio C2 en firewall DNS. Restaurar desde backup limpio.',                       vector: 'Phishing → Payload → C2 callback',        severidad: 9.8 },
        5:  { puertos: '1-65535 (Full)',      contramedida: 'Rate-limit en firewall perimetral. Configurar IDS con firma Nmap. Activar port-knocking.',                             vector: 'Escaneo externo → Reconocimiento',         severidad: 7.5 },
        6:  { puertos: '3389 (RDP)',         contramedida: 'Deshabilitar RDP externo. Usar VPN + MFA para acceso remoto.',                                                         vector: 'Credenciales filtradas → RDP',             severidad: 5.1 },
        7:  { puertos: '53 (DNS)',           contramedida: 'Monitorizar queries DNS anómalas (longitud/frecuencia). Bloquear resolvers externos no autorizados.',                   vector: 'Malware interno → Exfiltración DNS',      severidad: 9.5 },
        8:  { puertos: '80, 443',            contramedida: 'Activar SYN cookies en kernel. Escalar a mitigación DDoS en el ISP/CDN.',                                              vector: 'Botnet distribuida → SYN Flood',           severidad: 6.8 },
        9:  { puertos: '4444, 5555',         contramedida: 'Kill process y aislar host comprometido. Auditoría forense completa. Parchear vulnerabilidad explotada.',               vector: 'Exploit RCE → Reverse Shell',              severidad: 8.9 },
        10: { puertos: '9001, 9050 (TOR)',   contramedida: 'Bloquear nodos TOR en firewall. DLP en endpoint. Investigación forense del usuario.',                                  vector: 'Insider/Malware → TOR exit node',          severidad: 9.9 },
        11: { puertos: '80, 8080',           contramedida: 'Validar y sanitizar rutas de archivos. Limitar acceso a directorios con chroot.',                                      vector: 'URL manipulada → Filesystem',              severidad: 4.6 },
        12: { puertos: '443, 8080',          contramedida: 'Parchear inmediatamente. Activar virtual patching en WAF. Escalar a equipo de respuesta a incidentes.',                 vector: 'Exploit desconocido → Ejecución remota',  severidad: 9.7 }
    };

    /* ==========================================================
       1. RELOJ EN VIVO (Header)
       ========================================================== */
    function actualizarReloj() {
        var ahora = new Date();
        var hh = String(ahora.getHours()).padStart(2, '0');
        var mm = String(ahora.getMinutes()).padStart(2, '0');
        var ss = String(ahora.getSeconds()).padStart(2, '0');
        $('#headerClock').text(hh + ':' + mm + ':' + ss);
    }

    actualizarReloj();
    setInterval(actualizarReloj, 1000);

    /* ==========================================================
       2. ESCUCHAR EVENTO CUSTOM 'logsRendered' (disparado por TS)
       ========================================================== */
    $(document).on('logsRendered', function () {
        // Ocultar loader
        $('#globalLoader').addClass('monitor-loader--hidden');

        // Activar animación de entrada escalonada en las cards
        activarEntradaCards();

        // Animar contadores (stats)
        animarContadores();

        // Activar teletipo en los campos de datos
        activarTeletipo();
    });

    /* ==========================================================
       3. ANIMACIÓN DE ENTRADA — Cards (clase BEM dinámica)
       ========================================================== */
    function activarEntradaCards() {
        var $cards = $('.monitor-grid__card');

        $cards.each(function (index) {
            var $card = $(this);
            setTimeout(function () {
                $card.addClass('monitor-grid__card--visible');
            }, index * 120);
        });
    }

    /* ==========================================================
       4. ANIMAR CONTADORES (efecto counting-up)
       ========================================================== */
    function animarContadores() {
        $('.monitor-stats__number').each(function () {
            var $el = $(this);
            var destino = parseInt($el.text(), 10) || 0;

            if (destino === 0) return;

            $el.text('0');

            $({ valor: 0 }).animate({ valor: destino }, {
                duration: 1200,
                easing: 'swing',
                step: function () {
                    $el.text(Math.floor(this.valor));
                },
                complete: function () {
                    $el.text(destino);
                }
            });
        });
    }

    /* ==========================================================
       5. EFECTO TELETIPO / GLITCH en campos de datos
       ========================================================== */
    function activarTeletipo() {
        $('.monitor-grid__card-field').each(function (i) {
            var $field = $(this);
            setTimeout(function () {
                $field.addClass('monitor-grid__card-field--animate');
            }, 300 + (i * 60));
        });
    }

    /* ==========================================================
       6. HOVER 3D + CLIP-PATH ABIERTO (jQuery — cards)
       ========================================================== */
    $(document).on('mouseenter', '.monitor-grid__card', function () {
        // No aplicar hover si hay una card focused (modo análisis activo)
        if ($('.monitor-grid__card--focused').length) return;
        $(this).addClass('monitor-grid__card--hovered');
    });

    $(document).on('mouseleave', '.monitor-grid__card', function () {
        $(this).removeClass('monitor-grid__card--hovered');
    });

    /* ==========================================================
       7. HOVER EN STATS — Clip-path abierto
       ========================================================== */
    $(document).on('mouseenter', '.monitor-stats__card', function () {
        $(this).css({
            'clip-path': 'polygon(0% 0%, 100% 0%, 100% 0%, 100% 100%, 100% 100%, 0% 100%, 0% 100%, 0% 0%)',
            'transform': 'scale(1.08)'
        });
    });

    $(document).on('mouseleave', '.monitor-stats__card', function () {
        $(this).css({
            'clip-path': '',
            'transform': ''
        });
    });

    /* ==========================================================
       8. CLICK — Focus / Blur + Panel de Análisis Detallado
       ========================================================== */
    $(document).on('click', '.monitor-grid__card', function (e) {
        // Ignorar si se clicó dentro del panel de análisis
        if ($(e.target).closest('.monitor-analysis').length) return;

        var $card = $(this);
        var yaFocused = $card.hasClass('monitor-grid__card--focused');

        // --- Si ya estaba focused → restaurar todo ---
        if (yaFocused) {
            restaurarEstado();
            return;
        }

        // --- Limpiar cualquier estado previo ---
        restaurarEstado(true); // silencioso (sin animación de salida)

        // 8a. Focus / Blur — Añadir clases BEM dinámicamente
        var $allCards = $('.monitor-grid__card');
        $allCards.not($card).addClass('monitor-grid__card--blurred');
        $card.addClass('monitor-grid__card--focused');
        $card.removeClass('monitor-grid__card--hovered');

        // Transición suave de opacidad con jQuery .animate()
        $allCards.not($card).stop(true).animate({ opacity: 0.35 }, 350);
        $card.stop(true).animate({ opacity: 1 }, 200);

        // Efecto "glitch flash" al seleccionar
        $card.css('filter', 'brightness(1.8) hue-rotate(30deg)');
        setTimeout(function () { $card.css('filter', 'brightness(1) hue-rotate(0deg)'); }, 100);
        setTimeout(function () { $card.css('filter', 'brightness(1.5) hue-rotate(-15deg)'); }, 180);
        setTimeout(function () { $card.css('filter', ''); }, 280);

        // 8b. Obtener datos de la card para construir el panel
        var logId   = parseInt($card.attr('data-log-id'), 10);
        var riesgo  = $card.attr('data-risk');
        var tipo    = $card.find('.monitor-grid__card-type').text();
        var agente  = $card.find('.monitor-grid__card-field dd').first().text();
        var ip      = $card.find('.monitor-grid__card-ip').text();
        var tiempo  = $card.find('.monitor-grid__card-footer time').text();
        var pkts    = $card.find('.monitor-grid__card-packets').text();
        var info    = analisisDetallado[logId] || {
            puertos: 'N/A',
            contramedida: 'Sin datos disponibles para este evento.',
            vector: 'Desconocido',
            severidad: 0
        };

        // 8c. Construir panel de análisis detallado (inyección DOM)
        var severidadColor = info.severidad >= 9 ? 'var(--risk-critico)'
                           : info.severidad >= 7 ? 'var(--risk-alto)'
                           : info.severidad >= 5 ? 'var(--risk-medio)'
                           : 'var(--risk-bajo)';

        var barWidth = Math.min(info.severidad * 10, 100);

        var panelHTML = ''
            + '<aside class="monitor-analysis" id="analysisPanel">'
            + '  <div class="monitor-analysis__backdrop"></div>'
            + '  <div class="monitor-analysis__content">'

            // Header del panel
            + '    <header class="monitor-analysis__header">'
            + '      <div class="monitor-analysis__header-info">'
            + '        <span class="monitor-analysis__tag monitor-analysis__tag--' + riesgo + '">' + riesgo.toUpperCase() + '</span>'
            + '        <h2 class="monitor-analysis__title">' + tipo + '</h2>'
            + '        <p class="monitor-analysis__subtitle">Análisis de Intrusión #' + String(logId).padStart(3, '0') + '</p>'
            + '      </div>'
            + '      <button class="monitor-analysis__close" id="closeAnalysis" title="Cerrar panel (ESC)">'
            + '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">'
            + '          <path d="M18 6L6 18M6 6l12 12"/>'
            + '        </svg>'
            + '      </button>'
            + '    </header>'

            // Body del panel
            + '    <div class="monitor-analysis__body">'

            // — Barra de severidad
            + '      <div class="monitor-analysis__severity">'
            + '        <span class="monitor-analysis__severity-label">Índice de Severidad CVSS</span>'
            + '        <div class="monitor-analysis__severity-bar">'
            + '          <div class="monitor-analysis__severity-fill" style="width:0%;background:' + severidadColor + ';" data-target-width="' + barWidth + '"></div>'
            + '        </div>'
            + '        <span class="monitor-analysis__severity-value" style="color:' + severidadColor + ';">' + info.severidad.toFixed(1) + ' / 10</span>'
            + '      </div>'

            // — Grid de campos
            + '      <div class="monitor-analysis__grid">'
            + '        <div class="monitor-analysis__field">'
            + '          <span class="monitor-analysis__field-label">Agente Detector</span>'
            + '          <span class="monitor-analysis__field-value">' + agente + '</span>'
            + '        </div>'
            + '        <div class="monitor-analysis__field">'
            + '          <span class="monitor-analysis__field-label">IP Origen</span>'
            + '          <span class="monitor-analysis__field-value monitor-analysis__field-value--accent">' + ip + '</span>'
            + '        </div>'
            + '        <div class="monitor-analysis__field">'
            + '          <span class="monitor-analysis__field-label">Puertos Afectados</span>'
            + '          <span class="monitor-analysis__field-value monitor-analysis__field-value--warn">' + info.puertos + '</span>'
            + '        </div>'
            + '        <div class="monitor-analysis__field">'
            + '          <span class="monitor-analysis__field-label">Paquetes Capturados</span>'
            + '          <span class="monitor-analysis__field-value">' + pkts + '</span>'
            + '        </div>'
            + '        <div class="monitor-analysis__field">'
            + '          <span class="monitor-analysis__field-label">Timestamp</span>'
            + '          <span class="monitor-analysis__field-value">' + tiempo + '</span>'
            + '        </div>'
            + '        <div class="monitor-analysis__field">'
            + '          <span class="monitor-analysis__field-label">Vector de Ataque</span>'
            + '          <span class="monitor-analysis__field-value">' + info.vector + '</span>'
            + '        </div>'
            + '      </div>'

            // — Contramedida recomendada
            + '      <div class="monitor-analysis__counter">'
            + '        <h3 class="monitor-analysis__counter-title">'
            + '          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="18" height="18">'
            + '            <path d="M12 2L3 7v6c0 5.25 3.83 10.16 9 11.25C17.17 23.16 21 18.25 21 13V7l-9-5z"/>'
            + '            <path d="M9 12l2 2 4-4"/>'
            + '          </svg>'
            + '          Contramedida Recomendada'
            + '        </h3>'
            + '        <p class="monitor-analysis__counter-text">' + info.contramedida + '</p>'
            + '      </div>'

            + '    </div>' // .body
            + '  </div>'   // .content
            + '</aside>';

        // 8d. Inyectar panel en el DOM usando jQuery .append()
        $('body').append(panelHTML);

        // 8e. Animación de entrada: fadeIn() sobre el panel
        var $panel    = $('#analysisPanel');
        var $content  = $panel.find('.monitor-analysis__content');
        var $backdrop = $panel.find('.monitor-analysis__backdrop');

        // Ocultar inicialmente, luego fadeIn
        $panel.hide().fadeIn(300);

        // Backdrop: fadeIn suave
        $backdrop.css('opacity', 0).animate({ opacity: 1 }, 300);

        // Content: slideIn desde la derecha usando jQuery animate
        $content.css({ 'opacity': 0, 'margin-right': '-60px' });
        $content.animate({ opacity: 1, 'margin-right': '0px' }, 450, 'swing');

        // Barra de severidad: animarla tras el slideIn
        setTimeout(function () {
            var $fill = $panel.find('.monitor-analysis__severity-fill');
            var target = $fill.attr('data-target-width');
            $fill.animate({ width: target + '%' }, 800, 'swing');
        }, 400);
    });

    /* ==========================================================
       9. CIERRE DEL PANEL — Delegación de eventos con .on()
       ========================================================== */

    // 9a. Botón cerrar (delegado — el panel se crea dinámicamente)
    $(document).on('click', '#closeAnalysis', function (e) {
        e.stopPropagation();
        restaurarEstado();
    });

    // 9b. Click en el backdrop (fondo oscuro)
    $(document).on('click', '.monitor-analysis__backdrop', function () {
        restaurarEstado();
    });

    // 9c. Tecla ESC
    $(document).on('keydown', function (e) {
        if (e.key === 'Escape' && $('#analysisPanel').length) {
            restaurarEstado();
        }
    });

    /* ==========================================================
       FUNCIÓN: Restaurar estado original de la interfaz
       Quita focus/blur, restaura opacidades, elimina panel.
       ========================================================== */
    function restaurarEstado(silencioso) {
        var $panel = $('#analysisPanel');
        var $allCards = $('.monitor-grid__card');

        // Quitar clases BEM de focus/blur
        $allCards.removeClass(
            'monitor-grid__card--focused monitor-grid__card--blurred monitor-grid__card--hovered'
        ).css({ 'filter': '', 'transform': '', 'box-shadow': '' });

        // Restaurar opacidad con animación suave
        $allCards.stop(true).animate({ opacity: 1 }, 300);

        // Retirar panel del DOM
        if ($panel.length) {
            if (silencioso) {
                $panel.remove();
            } else {
                // Animación de salida: fadeOut
                var $content = $panel.find('.monitor-analysis__content');
                $content.animate({ opacity: 0, 'margin-right': '-60px' }, 250, 'swing');
                $panel.fadeOut(350, function () {
                    $(this).remove();
                });
            }
        }
    }

    /* ==========================================================
       10. SCAN-LINE individual al hover de cada card
       ========================================================== */
    $(document).on('mouseenter', '.monitor-grid__card', function () {
        var $card = $(this);

        // No aplicar si el panel de análisis está abierto o ya hay scan
        if ($card.find('.monitor-grid__card-scan').length) return;
        if ($('.monitor-grid__card--focused').length) return;

        var $scanLine = $('<div class="monitor-grid__card-scan"></div>');
        $scanLine.css({
            'position': 'absolute',
            'top': '0',
            'left': '0',
            'width': '100%',
            'height': '2px',
            'background': 'linear-gradient(90deg, transparent, var(--cy-accent), transparent)',
            'box-shadow': '0 0 8px var(--cy-accent)',
            'z-index': '10',
            'pointer-events': 'none',
            'opacity': '0.8'
        });

        $card.append($scanLine);

        $scanLine.animate({ top: '100%' }, 600, 'swing', function () {
            $scanLine.remove();
        });
    });

    /* ==========================================================
       11. INDICADOR DE RIESGO — Parpadeo en tarjetas críticas
       ========================================================== */
    function parpadearCriticos() {
        if ($('.monitor-grid__card--focused').length) return;

        $('.monitor-grid__card--alert-critico').each(function () {
            $(this).find('.monitor-grid__card-risk--critico').fadeTo(300, 0.3).fadeTo(300, 1);
        });
    }

    setInterval(parpadearCriticos, 3000);

    /* ==========================================================
       12. KEYBOARD — Tecla 'R' para recargar datos
       ========================================================== */
    $(document).on('keydown', function (e) {
        if (e.key === 'r' || e.key === 'R') {
            if ($(e.target).is('input, textarea, select')) return;
            if ($('#analysisPanel').length) return;

            $('#globalLoader').removeClass('monitor-loader--hidden');
            $('.monitor-grid__card').removeClass('monitor-grid__card--visible');

            setTimeout(function () {
                if (typeof inicializarDashboard === 'function') {
                    inicializarDashboard();
                }
            }, 400);
        }
    });

});
