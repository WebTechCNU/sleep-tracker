import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "./Login.module.css";

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail]       = useState("");
    const [password, setPassword] = useState("");
    const [error, setError]       = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        if (!email || !password) {
            setError("Заповніть всі поля");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("http://127.0.0.1:8000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.detail || "Помилка входу");
                return;
            }

            // Зберігаємо токен і юзера в контекст + localStorage
            login(data.token, { name: data.name, email: data.email });
            navigate("/diary");

        } catch {
            setError("Сервер недоступний");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <h1 className={styles.title}>Вхід 🌙</h1>
                <p className={styles.subtitle}>Раді бачити тебе знову!</p>

                {error && <p className={styles.error}>{error}</p>}

                <div className={styles.field}>
                    <label className={styles.label}>Email</label>
                    <input
                        className={styles.input}
                        type="email"
                        placeholder="example@email.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Пароль</label>
                    <input
                        className={styles.input}
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                    />
                </div>

                <button
                    className={styles.button}
                    onClick={handleSubmit}
                    disabled={isLoading}
                >
                    {isLoading ? "Входимо..." : "Увійти"}
                </button>

                <p className={styles.link}>
                    Ще немає акаунту?{" "}
                    <Link to="/register" className={styles.linkText}>
                        Зареєструватись
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;