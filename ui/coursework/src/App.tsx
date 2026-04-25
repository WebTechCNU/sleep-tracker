import './App.css';

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import PrivateRoute from './component/PrivateRoute/PrivateRoute';

import MainPage from './pages/Main Page/MainPage';
import NotFound from './pages/Not Found/NotFound';
import Calculator from './pages/Calculator/Calculator';
import Diary from './pages/Diary/Diary';
import StatisticsPage from './pages/Statistics/Statistics';
import RelaxZone from './pages/RelaxZone/RelaxZone';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';

function App() {
    return (
        <div className="App">
            <ThemeProvider>
                <AuthProvider>
                    <Router>
                        <Routes>
                            <Route path="/"           element={<MainPage />} />
                            <Route path="/login"      element={<Login />} />
                            <Route path="/register"   element={<Register />} />
                            <Route path="/calculator" element={<Calculator />} />
                            <Route path="/relax"      element={<RelaxZone />} />
                            <Route path="*"           element={<NotFound />} />

                            <Route path="/diary" element={
                                <PrivateRoute><Diary /></PrivateRoute>
                            } />
                            <Route path="/statistics" element={
                                <PrivateRoute><StatisticsPage /></PrivateRoute>
                            } />
                        </Routes>
                    </Router>
                </AuthProvider>
            </ThemeProvider>
        </div>
    );
}

export default App;