import React from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import { LanguageProvider } from "./context/LanguageContext";

import Login from "./components/Login";
import Register from "./components/Register";
import Home from "./components/Home";
import Stores from "./components/Stores";
import SecurityQuestions from "./components/SecurityQuestions";
import CropSuggestion from "./components/crop-suggestion";
import CropSuggestionByValues from "./components/cropsuggestionbyvalues";
import SuggestionResult from "./components/suggestion-result";
import CropSuggestionBySoil from "./components/cropsuggestionbysoil";
import CropUpload from "./components/crop-upload";
import FarmingResources from "./components/farming-resources";
import GovtSchemes from "./components/govt-schemes";
import DiseasesDiagnosis from "./components/diseases-diagnosis";
import RiceDisease from "./components/ricedisease";
import PearlMilletDisease from "./components/pearlmilletdisease";
import FingerMilletDisease from "./components/fingermilletdisease";
import MaizeDisease from "./components/maizedisease";
import PulsesDisease from "./components/pulsesdisease";
import CottonDisease from "./components/cottondisease";
import OilSeedDisease from "./components/oilseedsdisease";
import SugarCaneDisease from "./components/sugarcanedisease";
import AppleDisease from "./components/appledisease";
import BananaDisease from "./components/bananadisease";
import GuavaDisease from "./components/guavadisease";
import OrangeDisease from "./components/orangedisease";
import PomogranateDisease from "./components/pomagranate-disease";
import LemonDisease from "./components/lemondisease";
import MangoDisease from "./components/mangodisease";
import PotatoDisease from "./components/potatodisease";
import TomatoDisease from "./components/tomatodisease";
import WatermelonDisease from "./components/watermelondisease";
import StrawberryDisease from "./components/strawberrydisease";
import GrapesDisease from "./components/grapesdisease";
import Profile from "./components/profile";
import LearnFarming from "./components/learn-farming";
import Result from "./components/result";
import PredictionHistory from "./components/prediction_history";
import Header from "./components/Header";
import DiseaseMap from "./components/DiseaseMap";

// Placeholder
const Weather = () => <div>Weather Page</div>;

function App() {
  const [loggedIn, setLoggedIn] = React.useState(false);

  const onLogout = () => {
    setLoggedIn(false);
    window.location.href = "/login";
  };

  return (
    <LanguageProvider>
      <Router>
        <Routes>

          {/* Default route → Login */}
          <Route path="/" element={<Navigate to="/login" />} />

          {/* Public routes */}
          <Route path="/login" element={<Login setLoggedIn={setLoggedIn} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/security-questions" element={<SecurityQuestions />} />
          <Route path="/suggestion-result" element={<SuggestionResult />} />
          <Route path="/result" element={<Result />} />

          {/* Protected routes */}
          <Route path="/home" element={loggedIn ? <Home onLogout={onLogout} /> : <Navigate to="/login" />} />
          <Route path="/stores" element={loggedIn ? <><Header onLogout={onLogout} /><Stores /></> : <Navigate to="/login" />} />
          <Route path="/crop-upload" element={loggedIn ? <><Header onLogout={onLogout} /><CropUpload onLogout={onLogout} /></> : <Navigate to="/login" />} />
          <Route path="/crop-suggestion" element={loggedIn ? <><Header onLogout={onLogout} /><CropSuggestion /></> : <Navigate to="/login" />} />
          <Route path="/crop-suggestion-by-values" element={loggedIn ? <><Header onLogout={onLogout} /><CropSuggestionByValues /></> : <Navigate to="/login" />} />
          <Route path="/crop-suggestion-by-soil" element={loggedIn ? <><Header onLogout={onLogout} /><CropSuggestionBySoil /></> : <Navigate to="/login" />} />
          <Route path="/farming-resources" element={loggedIn ? <><Header onLogout={onLogout} /><FarmingResources /></> : <Navigate to="/login" />} />
          <Route path="/govt-schemes" element={loggedIn ? <><Header onLogout={onLogout} /><GovtSchemes /></> : <Navigate to="/login" />} />
          <Route path="/diseases-diagnosis" element={loggedIn ? <><Header onLogout={onLogout} /><DiseasesDiagnosis /></> : <Navigate to="/login" />} />
          <Route path="/learn-farming" element={loggedIn ? <><Header onLogout={onLogout} /><LearnFarming /></> : <Navigate to="/login" />} />
          <Route path="/weather" element={loggedIn ? <><Header onLogout={onLogout} /><Weather /></> : <Navigate to="/login" />} />
          <Route path="/prediction-history" element={loggedIn ? <><Header onLogout={onLogout} /><PredictionHistory /></> : <Navigate to="/login" />} />
          <Route path="/profile" element={loggedIn ? <><Header onLogout={onLogout} /><Profile /></> : <Navigate to="/login" />} />
          <Route path="/disease-map" element={loggedIn ? <><DiseaseMap /></> : <Navigate to="/login" />} />

          {/* Disease routes */}
          <Route path="/ricedisease" element={loggedIn ? <><Header onLogout={onLogout} /><RiceDisease /></> : <Navigate to="/login" />} />
          <Route path="/pearlmilletdisease" element={loggedIn ? <><Header onLogout={onLogout} /><PearlMilletDisease /></> : <Navigate to="/login" />} />
          <Route path="/fingermilletdisease" element={loggedIn ? <><Header onLogout={onLogout} /><FingerMilletDisease /></> : <Navigate to="/login" />} />
          <Route path="/maizedisease" element={loggedIn ? <><Header onLogout={onLogout} /><MaizeDisease /></> : <Navigate to="/login" />} />
          <Route path="/pulsesdisease" element={loggedIn ? <><Header onLogout={onLogout} /><PulsesDisease /></> : <Navigate to="/login" />} />
          <Route path="/cottondisease" element={loggedIn ? <><Header onLogout={onLogout} /><CottonDisease /></> : <Navigate to="/login" />} />
          <Route path="/oilseedsdisease" element={loggedIn ? <><Header onLogout={onLogout} /><OilSeedDisease /></> : <Navigate to="/login" />} />
          <Route path="/sugarcanedisease" element={loggedIn ? <><Header onLogout={onLogout} /><SugarCaneDisease /></> : <Navigate to="/login" />} />
          <Route path="/appledisease" element={loggedIn ? <><Header onLogout={onLogout} /><AppleDisease /></> : <Navigate to="/login" />} />
          <Route path="/bananadisease" element={loggedIn ? <><Header onLogout={onLogout} /><BananaDisease /></> : <Navigate to="/login" />} />
          <Route path="/guavadisease" element={loggedIn ? <><Header onLogout={onLogout} /><GuavaDisease /></> : <Navigate to="/login" />} />
          <Route path="/orangedisease" element={loggedIn ? <><Header onLogout={onLogout} /><OrangeDisease /></> : <Navigate to="/login" />} />
          <Route path="/pomagranate-disease" element={loggedIn ? <><Header onLogout={onLogout} /><PomogranateDisease /></> : <Navigate to="/login" />} />
          <Route path="/lemondisease" element={loggedIn ? <><Header onLogout={onLogout} /><LemonDisease /></> : <Navigate to="/login" />} />
          <Route path="/mangodisease" element={loggedIn ? <><Header onLogout={onLogout} /><MangoDisease /></> : <Navigate to="/login" />} />
          <Route path="/potatodisease" element={loggedIn ? <><Header onLogout={onLogout} /><PotatoDisease /></> : <Navigate to="/login" />} />
          <Route path="/tomatodisease" element={loggedIn ? <><Header onLogout={onLogout} /><TomatoDisease /></> : <Navigate to="/login" />} />
          <Route path="/watermelondisease" element={loggedIn ? <><Header onLogout={onLogout} /><WatermelonDisease /></> : <Navigate to="/login" />} />
          <Route path="/strawberrydisease" element={loggedIn ? <><Header onLogout={onLogout} /><StrawberryDisease /></> : <Navigate to="/login" />} />
          <Route path="/grapesdisease" element={loggedIn ? <><Header onLogout={onLogout} /><GrapesDisease /></> : <Navigate to="/login" />} />

        </Routes>
      </Router>
    </LanguageProvider>
  );
}

export default App;