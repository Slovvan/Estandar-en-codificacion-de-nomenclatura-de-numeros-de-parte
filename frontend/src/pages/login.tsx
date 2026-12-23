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
        <div style={styleSheet.layout}>
        <main style={styleSheet.main}>
            <p style={styleSheet.title}>Yaskawa</p>
            <p style={styleSheet.login}>Iniciar sesión</p>
            <form onSubmit={onSubmit} style={styleSheet.form}>
                <label htmlFor="email"  style={styleSheet.label}>Correo</label>
                <input style={styleSheet.input}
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
                <label htmlFor="password" style={styleSheet.label}>Contraseña</label>
                <input style={styleSheet.input}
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
                <button type="submit" disabled={isSubmitting} style={styleSheet.button}>
                    {isSubmitting ? 'Ingresando…' : 'Ingresar'}
                </button>
            </form>
        </main>
        </div>
    );
}

const styleSheet: {layout: React.CSSProperties; main: React.CSSProperties; title: React.CSSProperties; login: React.CSSProperties; form: React.CSSProperties; label: React.CSSProperties; input: React.CSSProperties; button: React.CSSProperties;} = {
    layout: {
        background: "#1c1ccb",
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        fontFamily: "Poppins"
    },
    main: {
        width: "min(20rem, 90vw)",
        textAlign: "center",
        color: "#ffffff"
    },

    title: {
        fontSize: "64px",
        
    },

    login: {
        fontSize: "24px",

    },

    form: {
        width:"100%"
    },

    label: {
        fontSize: "18px",
        width: "100%",
        display: "block",
        fontWeight: "bolder"
    },

    input: {
        fontSize: "16px",
        padding: "5px",
        width: "100%",
        boxSizing: "border-box",
        border: 0,
        borderRadius: "10px",
    },

    button: {
        
        fontSize: "20px",
        width: "100%",
        padding: "15px",
        color: "#ffffff",
        backgroundColor: "#003465",
        borderRadius: "10px",
        border: 0
    }
}