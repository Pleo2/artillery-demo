# 🚀 GitLab CI/CD Setup para Artillery Load Testing

## 📋 Guía Completa de Implementación

Esta guía te ayudará a implementar completamente el sistema Artillery en GitLab CI/CD para automatizar las pruebas de carga en tu organización.

## 🎯 Arquitectura de la Pipeline

```mermaid
graph LR
    A[Git Push] --> B[Setup & Validation]
    B --> C[Generate Test Data]
    C --> D[Registration Tests]
    C --> E[Login Load Tests]
    D --> F[Consolidate Reports]
    E --> F
    F --> G[Executive Dashboard]
    G --> H[Notifications]
```

## ⚙️ Configuración Inicial

### **1. Clonar y Configurar el Repositorio**

```bash
# Clonar el proyecto
git clone <tu-repo-artillery-demo>
cd artillery-demo

# Verificar que .gitlab-ci.yml está presente
ls -la .gitlab-ci.yml

# Verificar estructura del proyecto
tree -I node_modules
```

### **2. Configurar Variables en GitLab**

**Ir a: Project → Settings → CI/CD → Variables**

| Variable            | Valor                         | Protegida | Enmascarada | Descripción                 |
| ------------------- | ----------------------------- | --------- | ----------- | --------------------------- |
| `NODE_VERSION`      | `18`                          | ❌        | ❌          | Versión de Node.js          |
| `ARTILLERY_VERSION` | `latest`                      | ❌        | ❌          | Versión de Artillery        |
| `APP_HOST_STAGING`  | `https://staging.empresa.com` | ❌        | ❌          | URL de staging              |
| `APP_HOST_PROD`     | `https://api.empresa.com`     | ✅        | ❌          | URL de producción           |
| `SLACK_WEBHOOK`     | `https://hooks.slack.com/...` | ✅        | ✅          | Webhook para notificaciones |
| `USERS_COUNT_PROD`  | `5000`                        | ❌        | ❌          | Usuarios para producción    |
| `DOCKER_REGISTRY`   | `registry.gitlab.com/...`     | ❌        | ❌          | Registry para imágenes      |

### **3. Configurar GitLab Runner**

**Para runners compartidos (más fácil):**

```yaml
# En .gitlab-ci.yml - ya configurado
image: node:18-alpine
```

**Para runners específicos (más control):**

```bash
# Instalar GitLab Runner
sudo gitlab-runner register

# Configurar tags
tags: [artillery, load-testing, performance]
```

## 🔧 Personalización por Entorno

### **Staging Environment**

```yaml
# Configuración automática en develop branch
staging-tests:
    extends: .node_template
    variables:
        APP_HOST: $APP_HOST_STAGING
        DEFAULT_USERS_COUNT: 500
    only: [develop]
    environment:
        name: staging
        url: $APP_HOST_STAGING
```

### **Production Environment**

```yaml
# Ejecución manual solo con tags
production-tests:
    extends: .node_template
    variables:
        APP_HOST: $APP_HOST_PROD
        DEFAULT_USERS_COUNT: 2000
    only: [tags]
    when: manual
    environment:
        name: production
        url: $APP_HOST_PROD
```

## 📊 Reportes y Monitoreo

### **GitLab Pages para Reportes**

Agregar al `.gitlab-ci.yml`:

```yaml
pages:
    image: alpine:latest
    stage: reports
    script:
        - mkdir public
        - cp -r reports/* public/ 2>/dev/null || true
        - cp -r consolidated-reports/* public/ 2>/dev/null || true
    artifacts:
        paths: [public]
    only: [main]
    dependencies:
        - consolidate-reports
```

**Acceso:** `https://<username>.gitlab.io/<project-name>`

### **Integración con Slack**

```yaml
notify-slack:
    image: alpine:latest
    stage: cleanup
    before_script:
        - apk add --no-cache curl jq
    script:
        - |
            # Calcular métricas finales
            SUCCESS_RATE=$(cat reports/*_metrics.json | jq -s 'map(.success_rate) | add / length' 2>/dev/null || echo "0")

            # Determinar estado
            if (( $(echo "$SUCCESS_RATE > 95" | bc -l) )); then
              STATUS="✅ EXITOSO"
              COLOR="good"
            elif (( $(echo "$SUCCESS_RATE > 90" | bc -l) )); then
              STATUS="⚠️ ADVERTENCIA"
              COLOR="warning"
            else
              STATUS="❌ CRÍTICO"
              COLOR="danger"
            fi

            # Enviar notificación
            curl -X POST $SLACK_WEBHOOK \
              -H 'Content-type: application/json' \
              --data "{
                \"attachments\": [{
                  \"color\": \"$COLOR\",
                  \"title\": \"Artillery Load Testing - $STATUS\",
                  \"fields\": [
                    {\"title\": \"Pipeline\", \"value\": \"$CI_PIPELINE_ID\", \"short\": true},
                    {\"title\": \"Branch\", \"value\": \"$CI_COMMIT_REF_NAME\", \"short\": true},
                    {\"title\": \"Success Rate\", \"value\": \"${SUCCESS_RATE}%\", \"short\": true},
                    {\"title\": \"Commit\", \"value\": \"$CI_COMMIT_SHORT_SHA\", \"short\": true}
                  ],
                  \"actions\": [{
                    \"type\": \"button\",
                    \"text\": \"Ver Reportes\",
                    \"url\": \"$CI_PIPELINE_URL\"
                  }]
                }]
              }"
    only: [main, develop]
    when: always
```

## 🔄 Workflows por Tipo de Branch

### **Feature Branches** (`feature/*`)

```yaml
feature-quick-test:
    extends: .node_template
    variables:
        USERS_COUNT: 50 # Testing ligero
    script:
        - sed -i "s/NUM_USERS = [0-9]*/NUM_USERS = $USERS_COUNT/" scripts/generate-users.js
        - node scripts/generate-users.js
        - artillery run quick-config.yml
    only: [/^feature\/.*$/]
```

### **Merge Requests**

```yaml
mr-validation:
    extends: .node_template
    script:
        - echo "🔍 Validando MR con testing completo..."
        - ./scripts/run-full-test.js --mr-mode
    only: [merge_requests]
    coverage: '/Coverage: \d+\.\d+%/'
```

### **Release Tags**

```yaml
release-validation:
    extends: .node_template
    variables:
        USERS_COUNT: 2000
        STRESS_TEST: true
    script:
        - echo "🚀 Validación completa para release..."
        - ./scripts/run-full-test.js --production-mode
    only: [/^v\d+\.\d+\.\d+$/]
    when: manual
```

## 📈 Métricas y Dashboards

### **GitLab Performance Monitoring**

```yaml
performance-metrics:
    script:
        - artillery run artillery.yml --output performance.json
    artifacts:
        reports:
            performance: performance.json # 📊 Métricas en GitLab UI
```

### **Custom Metrics Dashboard**

```yaml
custom-metrics:
    script:
        - |
            # Extraer métricas customizadas
            echo "artillery_requests_total $(jq '.aggregate.counters["http.requests"]' performance.json)" > metrics.txt
            echo "artillery_success_rate $(jq '.aggregate.counters["http.codes.200"] / .aggregate.counters["http.requests"] * 100' performance.json)" >> metrics.txt
    artifacts:
        reports:
            metrics: metrics.txt
```

## 🔒 Seguridad y Best Practices

### **Variables Sensibles**

```yaml
# ✅ CORRECTO - Variables protegidas
production-deploy:
    variables:
        API_KEY: $PROTECTED_API_KEY
    only: [main]

# ❌ INCORRECTO - Hardcoded
script:
    - artillery run --header "Authorization: Bearer abc123"
```

### **Secrets Management**

```yaml
# Usar GitLab Vault o external secrets
before_script:
    - export API_TOKEN=$(vault kv get -field=token secret/artillery)
    - export DB_PASSWORD=$(vault kv get -field=password secret/database)
```

### **Resource Limits**

```yaml
load-test:
    variables:
        KUBERNETES_CPU_REQUEST: "500m"
        KUBERNETES_CPU_LIMIT: "2000m"
        KUBERNETES_MEMORY_REQUEST: "1Gi"
        KUBERNETES_MEMORY_LIMIT: "4Gi"
```

## 🚨 Troubleshooting Común

### **Error: "Artillery command not found"**

```yaml
# Solución: Verificar instalación
before_script:
    - npm install -g artillery@latest
    - artillery --version # Verificar instalación
```

### **Error: "Cannot connect to application"**

```yaml
# Solución: Health check antes de testing
script:
    - |
        echo "🏥 Verificando health de la aplicación..."
        for i in {1..30}; do
          if curl -f $APP_HOST/health >/dev/null 2>&1; then
            echo "✅ Aplicación disponible"
            break
          fi
          echo "⏳ Esperando aplicación... ($i/30)"
          sleep 10
        done
```

### **Error: "Out of memory durante testing"**

```yaml
# Solución: Configurar límites
variables:
    NODE_OPTIONS: "--max-old-space-size=4096"
    ARTILLERY_MAX_MEMORY: "2GB"
```

## 📚 Recursos Adicionales

### **Links Útiles**

-   [GitLab CI/CD Documentation](https://docs.gitlab.com/ee/ci/)
-   [Artillery Documentation](https://artillery.io/docs/)
-   [GitLab Performance Testing](https://docs.gitlab.com/ee/ci/testing/load_performance_testing.html)

### **Templates Adicionales**

-   `templates/gitlab-ci-basic.yml` - Configuración mínima
-   `templates/gitlab-ci-enterprise.yml` - Configuración empresarial
-   `templates/gitlab-ci-multi-env.yml` - Multi-entorno

### **Scripts de Utilidad**

-   `scripts/setup-gitlab.sh` - Setup automático de GitLab
-   `scripts/validate-config.sh` - Validar configuración CI/CD
-   `scripts/migrate-from-jenkins.sh` - Migración desde Jenkins

---

## 🎯 Checklist de Implementación

-   [ ] **.gitlab-ci.yml** configurado y validado
-   [ ] **Variables de GitLab** configuradas correctamente
-   [ ] **GitLab Runner** disponible y funcionando
-   [ ] **Aplicación target** accessible desde runners
-   [ ] **Notificaciones Slack** configuradas
-   [ ] **GitLab Pages** habilitado para reportes
-   [ ] **Permisos y roles** asignados correctamente
-   [ ] **Testing en staging** funcionando
-   [ ] **Pipeline de producción** validada
-   [ ] **Documentación del equipo** actualizada

---

## 🚀 **¡GitLab CI/CD está listo para Artillery!**

Tu pipeline está configurada para ejecutar pruebas de carga automatizadas con cada push, merge request, y release. ¡El futuro del testing está aquí! 🎊
