#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Colores para la consola
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logHeader(message) {
    log(`\n${'='.repeat(60)}`, 'cyan');
    log(`🚀 ${message}`, 'bright');
    log(`${'='.repeat(60)}\n`, 'cyan');
}

function logStep(step, message) {
    log(`${step}. ${message}`, 'yellow');
}

function logSuccess(message) {
    log(`✅ ${message}`, 'green');
}

function logError(message) {
    log(`❌ ${message}`, 'red');
}

// Función para ejecutar comandos
function runCommand(command, args = [], options = {}) {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, {
            stdio: 'inherit',
            shell: true,
            ...options
        });

        child.on('close', (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(`Comando falló con código ${code}`));
            }
        });

        child.on('error', (error) => {
            reject(error);
        });
    });
}

// Función para verificar si el archivo existe
function fileExists(filePath) {
    return fs.existsSync(filePath);
}

// Función para verificar si la aplicación está corriendo
async function checkAppRunning() {
    try {
        const response = await fetch('http://localhost:3000');
        return response.ok;
    } catch (error) {
        return false;
    }
}

// Función principal
async function runFullTest() {
    logHeader('INICIANDO PRUEBAS COMPLETAS DE ARTILLERY');

    try {
        // Paso 1: Verificar que la aplicación esté corriendo
        logStep('1', 'Verificando que la aplicación esté ejecutándose...');
        const appRunning = await checkAppRunning();

        if (!appRunning) {
            logError('La aplicación no está corriendo en http://localhost:3000');
            log('💡 Ejecuta: cd app && npm run start:dev', 'blue');
            process.exit(1);
        }
        logSuccess('Aplicación está corriendo correctamente');

        // Paso 2: Generar usuarios
        logStep('2', 'Generando 1000 usuarios con algoritmos combinatorios...');
        if (!fileExists('./scripts/generate-users.js')) {
            logError('Script de generación de usuarios no encontrado');
            process.exit(1);
        }

        await runCommand('node', ['./scripts/generate-users.js']);
        logSuccess('Usuarios generados exitosamente');

        // Paso 3: Verificar que el archivo de usuarios se creó
        if (!fileExists('./data/users.json')) {
            logError('Archivo de usuarios no se creó correctamente');
            process.exit(1);
        }

        // Paso 4: Registrar usuarios masivamente
        logStep('3', 'Registrando usuarios masivamente...');
        if (!fileExists('./register-scenario.yml')) {
            logError('Archivo de configuración de registro no encontrado');
            process.exit(1);
        }

        log('⏳ Este proceso puede tomar varios minutos...', 'blue');
        await runCommand('artillery', ['run', 'register-scenario.yml']);
        logSuccess('Registro masivo completado');

        // Paso 5: Esperar un poco antes de las pruebas de login
        logStep('4', 'Preparando pruebas de login...');
        log('⏳ Esperando 5 segundos para estabilizar...', 'blue');
        await new Promise(resolve => setTimeout(resolve, 5000));

        // Paso 6: Ejecutar pruebas de login
        logStep('5', 'Ejecutando pruebas de carga de login...');
        if (!fileExists('./artillery.yml')) {
            logError('Archivo de configuración de Artillery no encontrado');
            process.exit(1);
        }

        await runCommand('artillery', ['run', 'artillery.yml']);
        logSuccess('Pruebas de login completadas');

        // Paso 7: Mostrar resumen final
        logHeader('RESUMEN FINAL');

        if (fileExists('./data/users.json')) {
            const usersData = JSON.parse(fs.readFileSync('./data/users.json', 'utf8'));
            const registered = usersData.filter(u => u.registered).length;
            const total = usersData.length;

            log(`📊 Usuarios totales: ${total}`, 'cyan');
            log(`✅ Usuarios registrados: ${registered}`, 'green');
            log(`⏳ Usuarios pendientes: ${total - registered}`, 'yellow');
            log(`📈 Progreso: ${Math.round((registered / total) * 100)}%`, 'magenta');
        }

        logSuccess('🎉 ¡Todas las pruebas se completaron exitosamente!');
        log('\n📁 Reportes disponibles en: ./test-results/', 'blue');
        log('📋 Ver logs detallados arriba para métricas completas', 'blue');

    } catch (error) {
        logError(`Error durante la ejecución: ${error.message}`);
        log('\n🔧 Solución de problemas:', 'yellow');
        log('1. Verifica que la aplicación esté corriendo', 'blue');
        log('2. Verifica que Artillery esté instalado', 'blue');
        log('3. Revisa los logs de error arriba', 'blue');
        process.exit(1);
    }
}

// Función para mostrar ayuda
function showHelp() {
    logHeader('AYUDA - Artillery Full Test Runner');

    log('Este script ejecuta automáticamente todo el flujo de pruebas:', 'bright');
    log('');
    log('1. ✅ Verifica que la aplicación esté corriendo', 'green');
    log('2. 🤖 Genera 100 usuarios únicos con IA simulada', 'green');
    log('3. 📝 Registra todos los usuarios masivamente', 'green');
    log('4. 🔐 Ejecuta pruebas de carga de login', 'green');
    log('5. 📊 Muestra estadísticas finales', 'green');
    log('');

    log('Uso:', 'yellow');
    log('  node scripts/run-full-test.js        # Ejecutar pruebas completas', 'cyan');
    log('  node scripts/run-full-test.js --help  # Mostrar esta ayuda', 'cyan');
    log('');

    log('Prerrequisitos:', 'yellow');
    log('• Aplicación corriendo en http://localhost:3000', 'blue');
    log('• Artillery CLI instalado', 'blue');
    log('• Node.js v14+', 'blue');
}

// Verificar argumentos de línea de comandos
if (process.argv.includes('--help') || process.argv.includes('-h')) {
    showHelp();
} else {
    // Ejecutar pruebas completas
    runFullTest();
}
