import './App.css';

import { BrowserRouter as Router, Routes, Route} from "react-router-dom";
import MainPage from './pages/Main Page/MainPage';
import NotFound from './pages/Not Found/NotFound';
import Calculator from './pages/Calculator/Calculator';
import Diary from './pages/Diary/Diary';
import StatisticsPage from './pages/Statistics/Statistics';
import RelaxZone from './pages/RelaxZone/RelaxZone';

// const router = createBrowserRouter([{
//   path: '/', 
//   element: <MainPage />,
//   errorElement: <NotFound />
// }]);


function App() {
  return (
    <div className="App">
      <Router>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/calculator" element={<Calculator/>} />
          <Route path="/diary" element={<Diary/>} />
          <Route path="/statistics" element={<StatisticsPage/>} />
          <Route path="/relax" element={<RelaxZone/>} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
