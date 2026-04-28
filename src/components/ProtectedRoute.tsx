import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground text-[14px]">Loading...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/sign-in" replace />;

  return <>{children}</>;
};

export default ProtectedRoute;
