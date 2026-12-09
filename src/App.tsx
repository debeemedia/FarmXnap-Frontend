import { BrowserRouter, Routes, Route, useLocation } from "react-router";
import { Home } from "./pages/Home";
import { RoleSelection } from "./pages/RoleSelection";
import { APP_ROUTES } from "./routes";
import { Login } from "./pages/Login";
import { FarmerRegistration } from "./pages/FarmerRegistration";
import { UserRole } from "./constants/auth";
import { Construction } from "./components/Construction";
import { AgroDealerRegistration } from "./pages/AgroDealerRegistration";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./hooks/useAuth";
import { AuthProvider } from "./context/AuthProvider";
import { FarmerDashboardLayout } from "./components/layouts/FarmerDashboardLayout";
import { CropDiagnosis } from "./pages/farmer/CropDiagnosis";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WalletTopup } from "./pages/WalletTopup";
import { FarmerProfile } from "./pages/farmer/FarmerProfile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Landing screen */}
            <Route path={APP_ROUTES.HOME} element={<Home />} />
            {/* Role selection screen */}
            <Route path={APP_ROUTES.SELECT_ROLE} element={<RoleSelection />} />
            {/* Farmer signup form */}
            <Route
              path={APP_ROUTES.SIGNUP_FARMER}
              element={<FarmerRegistration />}
            />
            {/* Agrodealer signup form */}
            <Route
              path={APP_ROUTES.SIGNUP_AGRODEALER}
              element={<AgroDealerRegistration />}
            />
            {/* Login screen */}
            <Route path={APP_ROUTES.LOGIN} element={<Login />} />
            {/* PROTECTED ROUTES */}
            <Route
              element={<ProtectedRoute allowedRoles={[UserRole.FARMER]} />}
            >
              {/* Farmer protected routes */}
              <Route
                path={APP_ROUTES.FARMER_DASHBOARD.ROOT}
                element={<FarmerDashboardLayout />}
              >
                {/* Crop Diagnosis is dashboard default */}
                <Route index element={<CropDiagnosis />} />
                <Route
                  path={APP_ROUTES.FARMER_DASHBOARD.WALLET}
                  element={<WalletTopup />}
                />
                <Route
                  path={APP_ROUTES.FARMER_DASHBOARD.TRANSACTIONS}
                  element={<Construction title="Transaction History Page" />}
                />
                <Route
                  path={APP_ROUTES.FARMER_DASHBOARD.PROFILE}
                  element={<FarmerProfile />}
                />
              </Route>
            </Route>
            <Route
              element={<ProtectedRoute allowedRoles={[UserRole.AGRODEALER]} />}
            >
              {/* Agrodealer protected routes */}
              <Route
                path={APP_ROUTES.AGRODEALER_DASHBOARD.ROOT}
                element={
                  <ProfileDashboardPlaceholder role={UserRole.AGRODEALER} />
                }
              />
            </Route>
            {/* Any general protected route (accessible by any logged-in user) */}
            <Route element={<ProtectedRoute />}></Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

// Simple temporary component for the placeholder dashboard
function ProfileDashboardPlaceholder({ role }: { role: UserRole }) {
  const location = useLocation();
  const { logout } = useAuth();

  // Extract the success message if it exists in location.state
  const successMessage = location.state?.successMessage;

  return (
    <div>
      <Construction
        title={
          (role === UserRole.FARMER ? "Farmer" : "AgroDealer") + " Dashboard"
        }
        successMessage={
          /* If a success message was passed during navigation, display it */
          successMessage
        }
        // Logout button
        onLogout={logout}
      />
    </div>
  );
}
