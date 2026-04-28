import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { CryptoProvider } from "@/contexts/CryptoContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/layouts/AppLayout";
import MarketingLayout from "@/components/layouts/MarketingLayout";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Vault from "./pages/Vault";
import VaultCategory from "./pages/VaultCategory";
import People from "./pages/People";
import Messages from "./pages/Messages";
import Assets from "./pages/Assets";
import SecuritySettings from "./pages/SecuritySettings";
import CheckinSettings from "./pages/CheckinSettings";
import Pricing from "./pages/Pricing";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import PublicMessage from "./pages/PublicMessage";
import RecoveryKit from "./pages/RecoveryKit";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CryptoProvider>
        <TooltipProvider>
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Marketing */}
              <Route element={<MarketingLayout />}>
                <Route path="/" element={<Index />} />
              </Route>
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/sign-in" element={<SignIn />} />
              <Route path="/sign-up" element={<SignUp />} />
              
              {/* Public Recipient Route */}
              <Route path="/message/:id" element={<PublicMessage />} />

              {/* App (protected) */}
              <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/vault" element={<Vault />} />
                <Route path="/vault/:category" element={<VaultCategory />} />
                <Route path="/people" element={<People />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/assets" element={<Assets />} />
                <Route path="/settings/security" element={<SecuritySettings />} />
                <Route path="/settings/checkin" element={<CheckinSettings />} />
                <Route path="/recovery-kit" element={<RecoveryKit />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </CryptoProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
