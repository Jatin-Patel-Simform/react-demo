import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from '../components/layout/Layout'
import { ProtectedRoute } from '../components/layout/ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeContext'
import { CustomerDetailPage } from '../pages/Customers/CustomerDetailPage'
import { CustomerListPage } from '../pages/Customers/CustomerListPage'
import { DashboardPage } from '../pages/Dashboard/DashboardPage'
import { LoginPage } from '../pages/Login/LoginPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { OrderDetailPage } from '../pages/ServiceOrders/OrderDetailPage'
import { OrderListPage } from '../pages/ServiceOrders/OrderListPage'

// The root component. Providers share state (theme, signed-in user); <Routes> maps URLs to pages.
export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            {/* Everything inside needs a signed-in user */}
            <Route element={<ProtectedRoute />}>
              {/* Everything inside shows the sidebar layout */}
              <Route element={<Layout />}>
                <Route index element={<DashboardPage />} />
                <Route path="customers" element={<CustomerListPage />} />
                <Route path="customers/:id" element={<CustomerDetailPage />} />
                <Route path="orders" element={<OrderListPage />} />
                <Route path="orders/:id" element={<OrderDetailPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
