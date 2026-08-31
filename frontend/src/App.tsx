import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import Clsitem01 from './pages/Basic/clsitem01'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div><h1>sHACCP</h1></div>} />
        <Route path="/basic/clsitem01" element={<Clsitem01 />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
