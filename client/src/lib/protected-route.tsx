import { useAuth } from "@/lib/auth-context";
import { Redirect, Route, RouteProps } from "wouter";

export function ProtectedRoute({ component: Component, children, ...rest }: any) {
    const { user, loading } = useAuth();

    return (
        <Route
            {...rest}
            component={(props) => {
                if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
                if (!user) return <Redirect to="/auth" />;
                
                if (Component) return <Component {...props} />;
                return children;
            }}
        />
    );
}
