#!/bin/bash

# Script para generar reportes ejecutivos consolidados
# Compatible con GitLab CI/CD Pipeline

set -e

echo "📊 Generando reporte ejecutivo para Artillery Load Testing..."

# Configuración
REPORTS_DIR="${REPORTS_DIR:-test-results}"
OUTPUT_DIR="${OUTPUT_DIR:-reports}"
CI_PIPELINE_ID="${CI_PIPELINE_ID:-local}"
CI_COMMIT_SHORT_SHA="${CI_COMMIT_SHORT_SHA:-$(git rev-parse --short HEAD 2>/dev/null || echo 'unknown')}"
CI_COMMIT_REF_NAME="${CI_COMMIT_REF_NAME:-$(git branch --show-current 2>/dev/null || echo 'unknown')}"

# Crear directorio de reportes
mkdir -p "${OUTPUT_DIR}"

# Función para extraer métricas de archivos JSON de Artillery
extract_metrics() {
    local file="$1"
    local test_type="$2"

    if [ ! -f "$file" ]; then
        echo "⚠️  Archivo $file no encontrado"
        return 1
    fi

    echo "📈 Extrayendo métricas de $file..."

    # Usar jq para extraer métricas clave
    local total_requests=$(jq -r '.aggregate.counters["http.requests"] // 0' "$file" 2>/dev/null || echo "0")
    local successful_requests=$(jq -r '.aggregate.counters["http.codes.200"] // 0' "$file" 2>/dev/null || echo "0")
    local failed_requests=$(jq -r '.aggregate.counters["http.codes.500"] // 0' "$file" 2>/dev/null || echo "0")
    local avg_response_time=$(jq -r '.aggregate.latency.mean // 0' "$file" 2>/dev/null || echo "0")
    local p95_response_time=$(jq -r '.aggregate.latency.p95 // 0' "$file" 2>/dev/null || echo "0")
    local max_response_time=$(jq -r '.aggregate.latency.max // 0' "$file" 2>/dev/null || echo "0")
    local vusers_created=$(jq -r '.aggregate.counters["vusers.created"] // 0' "$file" 2>/dev/null || echo "0")
    local vusers_completed=$(jq -r '.aggregate.counters["vusers.completed"] // 0' "$file" 2>/dev/null || echo "0")

    # Calcular tasa de éxito
    local success_rate=0
    if [ "$total_requests" -gt 0 ]; then
        success_rate=$(echo "scale=2; $successful_requests * 100 / $total_requests" | bc -l 2>/dev/null || echo "0")
    fi

    # Guardar métricas en formato JSON
    cat > "${OUTPUT_DIR}/${test_type}_metrics.json" << EOF
{
    "test_type": "$test_type",
    "total_requests": $total_requests,
    "successful_requests": $successful_requests,
    "failed_requests": $failed_requests,
    "success_rate": $success_rate,
    "avg_response_time": $avg_response_time,
    "p95_response_time": $p95_response_time,
    "max_response_time": $max_response_time,
    "vusers_created": $vusers_created,
    "vusers_completed": $vusers_completed,
    "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF

    echo "✅ Métricas de $test_type extraídas"
}

# Extraer métricas de todos los archivos de resultados
echo "🔍 Buscando archivos de resultados en $REPORTS_DIR..."

if [ -f "$REPORTS_DIR/registration-results.json" ] || [ -f "$REPORTS_DIR/registration.json" ]; then
    extract_metrics "$REPORTS_DIR/registration-results.json" "registration" || \
    extract_metrics "$REPORTS_DIR/registration.json" "registration"
fi

if [ -f "$REPORTS_DIR/login-results.json" ] || [ -f "$REPORTS_DIR/login.json" ]; then
    extract_metrics "$REPORTS_DIR/login-results.json" "login" || \
    extract_metrics "$REPORTS_DIR/login.json" "login"
fi

if [ -f "$REPORTS_DIR/stress-results.json" ] || [ -f "$REPORTS_DIR/stress.json" ]; then
    extract_metrics "$REPORTS_DIR/stress-results.json" "stress" || \
    extract_metrics "$REPORTS_DIR/stress.json" "stress"
fi

# Generar reporte HTML consolidado
echo "📄 Generando reporte HTML ejecutivo..."

cat > "${OUTPUT_DIR}/executive-report.html" << 'EOF'
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Artillery Load Testing - Reporte Ejecutivo</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6; color: #333; background: #f8f9fa;
        }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .header .meta { opacity: 0.9; font-size: 1.1em; }
        .metrics-grid {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px; margin-bottom: 30px;
        }
        .metric-card {
            background: white; padding: 25px; border-radius: 10px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1); transition: transform 0.2s;
        }
        .metric-card:hover { transform: translateY(-2px); }
        .metric-card h3 {
            color: #667eea; font-size: 1.3em; margin-bottom: 15px;
            border-bottom: 2px solid #eee; padding-bottom: 10px;
        }
        .metric-row {
            display: flex; justify-content: space-between; align-items: center;
            padding: 8px 0; border-bottom: 1px solid #f0f0f0;
        }
        .metric-row:last-child { border-bottom: none; }
        .metric-label { font-weight: 500; color: #666; }
        .metric-value {
            font-weight: bold; font-size: 1.1em;
            padding: 4px 8px; border-radius: 4px;
        }
        .success { background: #d4edda; color: #155724; }
        .warning { background: #fff3cd; color: #856404; }
        .danger { background: #f8d7da; color: #721c24; }
        .info { background: #d1ecf1; color: #0c5460; }
        .summary {
            background: white; padding: 30px; border-radius: 10px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 30px;
        }
        .summary h2 { color: #667eea; margin-bottom: 20px; }
        .status-indicator {
            display: inline-block; width: 12px; height: 12px;
            border-radius: 50%; margin-right: 8px;
        }
        .status-success { background: #28a745; }
        .status-warning { background: #ffc107; }
        .status-danger { background: #dc3545; }
        .footer {
            text-align: center; color: #666; margin-top: 40px;
            padding: 20px; border-top: 1px solid #eee;
        }
        @media (max-width: 768px) {
            .metrics-grid { grid-template-columns: 1fr; }
            .header h1 { font-size: 2em; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎯 Artillery Load Testing</h1>
            <div class="meta">
                <strong>Reporte Ejecutivo</strong><br>
EOF

# Agregar metadatos del pipeline
cat >> "${OUTPUT_DIR}/executive-report.html" << EOF
                Pipeline: ${CI_PIPELINE_ID} |
                Commit: ${CI_COMMIT_SHORT_SHA} |
                Branch: ${CI_COMMIT_REF_NAME} |
                Fecha: $(date)
EOF

cat >> "${OUTPUT_DIR}/executive-report.html" << 'EOF'
            </div>
        </div>

        <div class="summary">
            <h2>📊 Resumen Ejecutivo</h2>
            <div id="summary-content">
                <p>Cargando métricas...</p>
            </div>
        </div>

        <div class="metrics-grid" id="metrics-container">
            <p>Procesando resultados de pruebas...</p>
        </div>

        <div class="footer">
            <p>🚀 Generado por Artillery Demo CI/CD Pipeline</p>
            <p>Para más detalles técnicos, consulte los reportes HTML individuales</p>
        </div>
    </div>

    <script>
        // Función para cargar y mostrar métricas
        async function loadMetrics() {
            const testTypes = ['registration', 'login', 'stress'];
            const metricsContainer = document.getElementById('metrics-container');
            const summaryContent = document.getElementById('summary-content');

            let allMetrics = [];
            let totalRequests = 0;
            let totalSuccess = 0;
            let avgResponseTime = 0;

            metricsContainer.innerHTML = '';

            for (const testType of testTypes) {
                try {
                    const response = await fetch(`${testType}_metrics.json`);
                    if (response.ok) {
                        const metrics = await response.json();
                        allMetrics.push(metrics);

                        totalRequests += parseInt(metrics.total_requests);
                        totalSuccess += parseInt(metrics.successful_requests);
                        avgResponseTime += parseFloat(metrics.avg_response_time);

                        createMetricCard(metrics, metricsContainer);
                    }
                } catch (error) {
                    console.warn(`No se pudieron cargar métricas para ${testType}:`, error);
                }
            }

            // Generar resumen
            if (allMetrics.length > 0) {
                const overallSuccessRate = totalRequests > 0 ? (totalSuccess / totalRequests * 100).toFixed(2) : 0;
                const avgAvgResponseTime = (avgResponseTime / allMetrics.length).toFixed(2);

                let status = 'success';
                let statusText = 'Excelente';
                if (overallSuccessRate < 95) status = 'warning', statusText = 'Atención requerida';
                if (overallSuccessRate < 90) status = 'danger', statusText = 'Crítico';

                summaryContent.innerHTML = `
                    <div class="metric-row">
                        <span class="metric-label">Estado General</span>
                        <span class="metric-value ${status}">
                            <span class="status-indicator status-${status}"></span>
                            ${statusText}
                        </span>
                    </div>
                    <div class="metric-row">
                        <span class="metric-label">Requests Totales</span>
                        <span class="metric-value info">${totalRequests.toLocaleString()}</span>
                    </div>
                    <div class="metric-row">
                        <span class="metric-label">Tasa de Éxito Global</span>
                        <span class="metric-value ${status}">${overallSuccessRate}%</span>
                    </div>
                    <div class="metric-row">
                        <span class="metric-label">Tiempo de Respuesta Promedio</span>
                        <span class="metric-value info">${avgAvgResponseTime} ms</span>
                    </div>
                    <div class="metric-row">
                        <span class="metric-label">Pruebas Ejecutadas</span>
                        <span class="metric-value info">${allMetrics.length}</span>
                    </div>
                `;
            } else {
                summaryContent.innerHTML = '<p>⚠️ No se encontraron métricas de pruebas</p>';
            }
        }

        function createMetricCard(metrics, container) {
            const card = document.createElement('div');
            card.className = 'metric-card';

            const successRate = parseFloat(metrics.success_rate);
            let statusClass = 'success';
            if (successRate < 95) statusClass = 'warning';
            if (successRate < 90) statusClass = 'danger';

            card.innerHTML = `
                <h3>📈 ${metrics.test_type.charAt(0).toUpperCase() + metrics.test_type.slice(1)} Test</h3>
                <div class="metric-row">
                    <span class="metric-label">Total Requests</span>
                    <span class="metric-value info">${parseInt(metrics.total_requests).toLocaleString()}</span>
                </div>
                <div class="metric-row">
                    <span class="metric-label">Tasa de Éxito</span>
                    <span class="metric-value ${statusClass}">${metrics.success_rate}%</span>
                </div>
                <div class="metric-row">
                    <span class="metric-label">Tiempo Respuesta Avg</span>
                    <span class="metric-value info">${parseFloat(metrics.avg_response_time).toFixed(2)} ms</span>
                </div>
                <div class="metric-row">
                    <span class="metric-label">P95 Response Time</span>
                    <span class="metric-value info">${parseFloat(metrics.p95_response_time).toFixed(2)} ms</span>
                </div>
                <div class="metric-row">
                    <span class="metric-label">Virtual Users</span>
                    <span class="metric-value info">${metrics.vusers_created}</span>
                </div>
                <div class="metric-row">
                    <span class="metric-label">Completados</span>
                    <span class="metric-value info">${metrics.vusers_completed}</span>
                </div>
            `;

            container.appendChild(card);
        }

        // Cargar métricas al cargar la página
        document.addEventListener('DOMContentLoaded', loadMetrics);
    </script>
</body>
</html>
EOF

echo "✅ Reporte HTML ejecutivo generado en ${OUTPUT_DIR}/executive-report.html"

# Copiar reportes HTML existentes
echo "📁 Copiando reportes existentes..."
find "$REPORTS_DIR" -name "*.html" -exec cp {} "$OUTPUT_DIR/" \; 2>/dev/null || true

# Generar índice de reportes
echo "📋 Generando índice de reportes..."
cat > "${OUTPUT_DIR}/index.html" << EOF
<!DOCTYPE html>
<html>
<head>
    <title>Artillery Load Testing - Todos los Reportes</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .header { background: #f5f5f5; padding: 20px; border-radius: 8px; }
        .reports { margin-top: 30px; }
        .report-item { margin: 15px 0; padding: 15px; border: 1px solid #ddd; border-radius: 4px; }
        .report-item h3 { margin-top: 0; color: #333; }
        .meta { color: #666; font-size: 0.9em; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🎯 Artillery Load Testing - Reportes</h1>
        <div class="meta">
            Pipeline: ${CI_PIPELINE_ID} |
            Commit: ${CI_COMMIT_SHORT_SHA} |
            Branch: ${CI_COMMIT_REF_NAME} |
            Fecha: $(date)
        </div>
    </div>
    <div class="reports">
        <div class="report-item">
            <h3><a href="executive-report.html">📊 Reporte Ejecutivo</a></h3>
            <div class="meta">Dashboard consolidado con métricas clave</div>
        </div>
EOF

# Agregar enlaces a otros reportes
for report in "$OUTPUT_DIR"/*.html; do
    if [ "$(basename "$report")" != "index.html" ] && [ "$(basename "$report")" != "executive-report.html" ]; then
        echo "        <div class=\"report-item\">" >> "$OUTPUT_DIR/index.html"
        echo "            <h3><a href=\"$(basename "$report")\">📈 $(basename "$report" .html)</a></h3>" >> "$OUTPUT_DIR/index.html"
        echo "            <div class=\"meta\">Reporte detallado de Artillery</div>" >> "$OUTPUT_DIR/index.html"
        echo "        </div>" >> "$OUTPUT_DIR/index.html"
    fi
done

echo "    </div></body></html>" >> "$OUTPUT_DIR/index.html"

# Resumen final
echo ""
echo "📊 REPORTE EJECUTIVO GENERADO"
echo "=================================="
echo "📁 Directorio: $OUTPUT_DIR"
echo "📄 Reporte principal: executive-report.html"
echo "📋 Índice: index.html"
echo ""

# Listar archivos generados
echo "📋 Archivos generados:"
ls -la "$OUTPUT_DIR/"

echo ""
echo "✅ Generación de reporte ejecutivo completada exitosamente"
