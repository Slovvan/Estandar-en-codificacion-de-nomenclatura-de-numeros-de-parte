import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import './index.css'
import App from './App.jsx'
import Dashboard from './pages/dashboard.tsx'
import Login from './pages/login.tsx'
import CreateType from './pages/createType.tsx'
import Edit from './pages/edit.tsx'
import Registers from "./pages/registers.tsx"
import Logs from "./pages/logs.tsx"
import ImportExport from "./pages/importsExports.tsx"

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/login",
    element: <Login />,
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
    path: "/create-type",
    element: <CreateType />,
  },
  {
    path: "/edit/:id",
    element: <Edit />,
  },
  {
    path: "/import-export",
    element: <ImportExport />,
  },
  {
    path: "/logs",
    element: <Logs />,
  }
]);

createRoot(document.getElementById('root')).render(
  <RouterProvider router={router} />,
)
