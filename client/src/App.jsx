
import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/home'
import ResumeBuilder from './pages/resumebuilder'
import Preview from './pages/preview'
import Layout from './pages/layout'
import Dashboard from './pages/dashboard'
import Login from './pages/login'
const App = () => {
  return (
    <>
    <Routes>
      <Route path='/' element={<Home/>} />
      <Route path='app' element={<Layout/>} >
                  <Route index element={<Dashboard/>} />
                  <Route path='builder/:resumeId' element={<ResumeBuilder/>} />
      </Route>
      <Route path='view/:resumeId' element={<Preview/>} />
      <Route path='login' element={<Login/>} />
    </Routes>
    </>
  )
}

export default App