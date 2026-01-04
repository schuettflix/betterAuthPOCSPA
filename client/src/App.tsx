import { BrowserRouter, Routes, Route } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div className="flex min-h-screen items-center justify-center"><h1 className="text-2xl font-bold">Better Auth POC</h1></div>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
