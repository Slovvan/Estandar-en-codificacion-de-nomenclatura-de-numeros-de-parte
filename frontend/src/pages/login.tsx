import React from 'react'
import { useState } from 'react'
import { useNavigate } from "react-router-dom"

export default function Login() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const navigate = useNavigate()

    return (
        <div>
            <h1>Yaskawa</h1>
            <form>
                <p>Login</p>
                <p>Correo</p>
                <input type="text" placeholder="Username"/>
                <p>Contraseña</p>
                <input type="password" placeholder="Password"/>
                <button type="submit" onClick={() => navigate("/dashboard")}>
                    Login
                </button>
                <p>¿Olvidaste tu contraseña?</p>
            </form>
        </div>
    )
}