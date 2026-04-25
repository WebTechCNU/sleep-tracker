import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "./Register.module.css";

const Register = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [name, setName]         = useState("");
    const [email, setEmail]       = useState("");
    const [password, setPassword] = useState("");
    const [error, setError]       = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        if (!name || !email || !password) {
            setError("Заповніть всі поля");
            return;
        }
        if (password.length < 6) {
            setError("Пароль має бути мінімум 6 символів");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("http://127.0.0.1:8000/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.detail || "Помилка реєстрації");
                return;
            }

            // Одразу логінимо після реєстрації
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
                <h1 className={styles.title}>Реєстрація 😴</h1>
                <p className={styles.subtitle}>Почни відстежувати свій сон!</p>

                {error && <p className={styles.error}>{error}</p>}

                <div className={styles.field}>
                    <label className={styles.label}>Імʼя</label>
                    <input
                        className={styles.input}
                        type="text"
                        placeholder="Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                    />
                </div>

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
                        placeholder="мінімум 6 символів"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                    />
                </div>

                <button
                    className={styles.button}
                    onClick={handleSubmit}
                    disabled={isLoading}
                >
                    {isLoading ? "Реєструємось..." : "Зареєструватись"}
                </button>

                <p className={styles.link}>
                    Вже є акаунт?{" "}
                    <Link to="/login" className={styles.linkText}>
                        Увійти
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;