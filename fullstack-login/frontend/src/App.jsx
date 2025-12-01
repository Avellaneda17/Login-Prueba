import React, { useState } from 'react';
import './App.css'; // Importa los estilos mejorados

// URL base de tu servidor Express
const API_BASE_URL = 'http://localhost:3000'; 

/**
 * Componente funcional para el formulario de Registro o Login.
 * @param {string} type - 'register' o 'login'
 */
function AuthForm({ type }) {
    const [email, setEmail] = useState(''); 
    const [password, setPassword] = useState(''); 
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text: '...' }

    const isRegister = type === 'register';
    const endpoint = isRegister ? '/register' : '/login';
    const title = isRegister ? 'Registrarse' : 'Iniciar Sesión';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null); 

        if (!email.trim() || !password.trim()) {
            setMessage({ type: 'error', text: 'Por favor, completa todos los campos.' });
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();
            
            // Verifica si la respuesta fue exitosa (código 2xx)
            if (response.ok) {
                setMessage({ type: 'success', text: data.message });
                setEmail('');
                setPassword('');
            } else {
                setMessage({ type: 'error', text: data.error || 'Ocurrió un error inesperado en el servidor.' });
            }

        } catch (error) {
            // Error de red (servidor Express caído)
            setMessage({ type: 'error', text: 'Error de conexión: El servidor Express podría estar inactivo o inaccesible.' });
        }
    };

    return (
        // Uso de la clase CSS 'auth-container' para el diseño de tarjeta
        <div className="auth-container">
            <h2>{title}</h2>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email-input">Email:</label>
                    <input 
                        id="email-input"
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        required 
                    /> 
                </div>
                <div>
                    <label htmlFor="password-input">Contraseña:</label>
                    <input 
                        id="password-input"
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                    /> 
                </div>
                <button type="submit" className="submit-button">{title}</button> 
            </form>
            
            {/* Mensaje de respuesta con estilos dinámicos */}
            {message && (
                <p className={`message-box ${message.type}`}>
                    {message.text}
                </p>
            )}
        </div>
    );
}

/**
 * Componente principal de la aplicación.
 */
function App() {
    const [view, setView] = useState('register'); // Estado para alternar entre 'register' y 'login'

    return (
        <div className="App">
            <h1> Login </h1>
            

            <div className="view-toggle-buttons" style={{ margin: '20px 0' }}>
                <button onClick={() => setView('register')}>Registro</button>
                <button onClick={() => setView('login')}>Login</button>
            </div>
            
            {/* Renderiza el formulario de Registro o Login según el estado 'view' */}
            {view === 'register' ? <AuthForm type="register" /> : <AuthForm type="login" />}
            
            <p style={{ marginTop: '20px', color: '#7f8c8d' }}>
                Hecha por Emmanuel Avellaneda😎
            </p>
        </div>
    );
}

export default App;