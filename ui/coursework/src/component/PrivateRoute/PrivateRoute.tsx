import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { JSX } from "react";

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
    const { token, isLoading } = useAuth();

    if (isLoading) return <p>Завантаження...</p>;

    // Якщо немає токена — редіректимо на логін
    return token ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;