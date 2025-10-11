import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Paradas from './components/Paradas';
import Rutas from './components/Rutas';
import Buses from './components/Buses';
import Vehiculos from './components/Vehiculos';
import Pasajeros from './components/Pasajeros';
import Viajes from './components/Viajes';
import Monitoreo from './components/Monitoreo';
import './index.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/paradas" element={<Paradas />} />
          <Route path="/rutas" element={<Rutas />} />
          <Route path="/buses" element={<Buses />} />
          <Route path="/vehiculos" element={<Vehiculos />} />
          <Route path="/pasajeros" element={<Pasajeros />} />
          <Route path="/viajes" element={<Viajes />} />
          <Route path="/monitoreo" element={<Monitoreo />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;