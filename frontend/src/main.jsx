import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import './index.css'
import Dashboard from './pages/dashboard.tsx'
import Create from './pages/create.tsx'
import Login from './pages/login.tsx'
import CreateType from './pages/createType.tsx'
import Edit from './components/edit.tsx'
import Registers from "./pages/registers.tsx"
import Logs from "./pages/logs.tsx"
import ImportExport from "./pages/importsExports.tsx"
import RequireAuth from './components/RequireAuth.tsx'

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: "/",
        element: <Navigate to="/Dashboard" replace />,
      },
      {
        path: "/dashboard",
        element: <Dashboard />,
      },
      {
        path: "/registers",
        element: <Registers />,
      },
      {
        path: "/create",
        element: <Create />,
      },
      {
        path: "/create-Type",
        element: <CreateType />,
      },
      {
        path: "/edit/:id",
        element: <Edit />,
      },
      {
        path: "/import/Export",
        element: <ImportExport />,
      },
      {
        path: "/logs",
        element: <Logs />,
      },
    ],
  }
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
