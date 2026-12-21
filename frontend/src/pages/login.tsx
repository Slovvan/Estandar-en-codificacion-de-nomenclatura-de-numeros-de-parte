import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { login } from '../lib/auth.api';

type Auth = {
    email: string;
    password: string;
};

export default function Login() {
    const [data, setData] = useState<Auth>({ email: '', password: '' });
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            await login(data.email, data.password);
            const from = (location.state as { from?: { pathname?: string } } | null) ?.from?.pathname;
            navigate(from || '/Dashboard', { replace: true });
        } catch (loginError) {
            setError(
                loginError instanceof Error
                    ? loginError.message
                    : 'No se pudo iniciar sesión.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main>
            <h1>Yaskawa</h1>
            <form onSubmit={onSubmit}>
                <h2>Iniciar sesión</h2>
                <label htmlFor="email">Correo</label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={data.email}
                    onChange={(event) =>
                        setData((current) => ({ ...current, email: event.target.value }))
                    }
                />
                <label htmlFor="password">Contraseña</label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={data.password}
                    onChange={(event) =>
                        setData((current) => ({ ...current, password: event.target.value }))
                    }
                />
                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Ingresando…' : 'Ingresar'}
                </button>
                {/* <button type= "submit" onClick={()=> navigate("/Dashboard")}> Login In Dev </button> */}
            </form>
        </main>
    );
}