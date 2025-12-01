const express = require('express');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const cors = require('cors');

// --- Inicialización de Prisma ---
// Nota: Prisma se conecta a la BD usando la cadena de DATABASE_URL en el archivo .env
const prisma = new PrismaClient(); 

const app = express();
const PORT = 3000;

// Middleware para permitir CORS (Comunicación con el Frontend)
// Permite que localhost:5173 envíe peticiones a localhost:3000
app.use(cors({
    origin: 'http://localhost:5173', 
    methods: ['GET', 'POST'],
}));

// Middleware para parsear el cuerpo de las peticiones JSON
app.use(express.json());

// --- RUTA DE REGISTRO (/register) ---
app.post('/register', async (req, res) => {
    // Extraer datos del cuerpo de la petición
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Faltan campos obligatorios.' });
    }

    try {
        // 1. Verificar si el usuario ya existe
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(409).json({ error: 'El email ya está registrado.' });
        }

        // 2. Encriptar la contraseña (hash)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Crear el nuevo usuario en la BD
        const newUser = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
            },
        });

        // Respuesta exitosa
        res.status(201).json({ message: 'Usuario registrado correctamente', userId: newUser.id });

    } catch (error) {
        console.error('Error al registrar usuario:', error);
        // Error 500 para fallos internos o de BD
        res.status(500).json({ error: 'Fallo al registrar el usuario. El servidor o la BD no responden.' });
    }
});

// --- RUTA DE LOGIN (/login) ---
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Faltan campos obligatorios.' });
    }

    try {
        // 1. Buscar el usuario
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return res.status(401).json({ error: 'Credenciales incorrectas (Usuario no encontrado).' });
        }

        // 2. Comparar la contraseña encriptada (hash)
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ error: 'Credenciales incorrectas (Contraseña inválida).' });
        }

        // Respuesta exitosa
        res.status(200).json({ message: 'Login exitoso', userId: user.id });

    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        res.status(500).json({ error: 'Fallo al iniciar sesión. El servidor o la BD no responden.' });
    }
});

// --- Inicialización del servidor y conexión a la BD ---
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});