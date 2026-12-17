import React from 'react'
import { Toaster } from 'react-hot-toast'
import Layout from './Layout'
import { RouterProvider } from 'react-router-dom'
import router from './Router'

export default function App() {
  return (
    <div>
      <RouterProvider router={router}/>
      <Toaster/>
    </div>
  )
}
