const fs = require('fs');
const path = require('path');

// Configuración
const NUM_USERS = 1000;
const OUTPUT_DIR = path.join(__dirname, '..', 'data');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'users.json');

// Arrays de nombres y apellidos españoles para combinación algorítmica
// Genera datos realistas usando selección aleatoria determinística
const firstNames = [
    'María', 'José', 'Carlos', 'Ana', 'Luis', 'Carmen', 'Francisco', 'Antonio', 'Isabel', 'Manuel',
    'Dolores', 'Fernando', 'Cristina', 'Miguel', 'Pilar', 'David', 'Elena', 'Jesús', 'Patricia', 'Daniel',
    'Mercedes', 'Rafael', 'Lucía', 'Alejandro', 'Teresa', 'Juan', 'Rosa', 'Pedro', 'Sonia', 'Ángel',
    'Silvia', 'Diego', 'Beatriz', 'Pablo', 'Nuria', 'Sergio', 'Montserrat', 'Javier', 'Irene', 'Rubén',
    'Mónica', 'Iván', 'Alicia', 'Óscar', 'Eva', 'Adrián', 'Celia', 'Raúl', 'Natalia', 'Roberto'
];

const lastNames = [
    'García', 'Rodríguez', 'González', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Martín', 'Ruiz',
    'Hernández', 'Jiménez', 'Díaz', 'Moreno', 'Muñoz', 'Álvarez', 'Romero', 'Navarro', 'Torres', 'Ramírez',
    'Lozano', 'Gil', 'Serrano', 'Morales', 'Blanco', 'Suárez', 'Ortega', 'Domínguez', 'Rubio', 'Delgado',
    'Castro', 'Ortiz', 'Marín', 'Sanz', 'Iglesias', 'Cortés', 'Gutiérrez', 'Vargas', 'Guerrero', 'Cano',
    'Mendoza', 'Santos', 'Medina', 'Cabrera', 'Ferrer', 'Herrera', 'Flores', 'Campos', 'Vega', 'Ramos'
];

// Función para generar contraseña segura
function generatePassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 8; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

// Función para generar email único
function generateEmail(firstName, lastName, id) {
    const domain = 'testuser.com';
    const normalizedFirst = firstName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const normalizedLast = lastName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return `${normalizedFirst}.${normalizedLast}${id}@${domain}`;
}

// Función principal: Algoritmo combinatorio para generar usuarios únicos
function generateUsers() {
    const users = [];
    const usedEmails = new Set();

    console.log(`🚀 Generando ${NUM_USERS} usuarios únicos...`);

    for (let i = 1; i <= NUM_USERS; i++) {
        let email;
        let attempts = 0;

        // Generar email único
        do {
            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            email = generateEmail(firstName, lastName, i);
            attempts++;
        } while (usedEmails.has(email) && attempts < 10);

        usedEmails.add(email);

        const user = {
            id: i,
            firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
            lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
            email: email,
            password: generatePassword(),
            createdAt: new Date().toISOString(),
            registered: false // Para marcar si ya fue registrado
        };

        users.push(user);

        if (i % 10 === 0) {
            console.log(`✅ Generados ${i}/${NUM_USERS} usuarios...`);
        }
    }

    // Crear directorio si no existe
    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    // Guardar usuarios en archivo JSON
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(users, null, 2), 'utf8');

    console.log(`\n🎉 ¡Generación completada!`);
    console.log(`📁 Archivo guardado: ${OUTPUT_FILE}`);
    console.log(`📊 Total de usuarios: ${users.length}`);
    console.log(`\n📋 Primeros 5 usuarios de ejemplo:`);

    users.slice(0, 5).forEach(user => {
        console.log(`   ${user.id}. ${user.firstName} ${user.lastName} - ${user.email}`);
    });

    return users;
}

// Ejecutar si se llama directamente
if (require.main === module) {
    generateUsers();
}

module.exports = { generateUsers, generatePassword, generateEmail };
