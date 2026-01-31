import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User as FirebaseUser, onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import { useQuery } from "@tanstack/react-query";

interface UserData {
    _id: string;
    email: string;
    name: string;
    role: 'ADMIN' | 'MANAGER' | 'MEMBER';
    teamId?: string;
    firebaseUid: string;
}

interface AuthContextType {
    user: UserData | null;
    loading: boolean;
    firebaseUser: FirebaseUser | null;
    loginAsDemo: () => void;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ 
    user: null, 
    loading: true, 
    firebaseUser: null,
    loginAsDemo: () => {},
    logout: async () => {} 
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [isDemo, setIsDemo] = useState(localStorage.getItem('isDemo') === 'true');

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setFirebaseUser(user);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const loginAsDemo = () => {
        setIsDemo(true);
        localStorage.setItem('isDemo', 'true');
    };

    const logout = async () => {
        setIsDemo(false);
        localStorage.removeItem('isDemo');
        await auth.signOut();
    };

    const { data: user, isLoading: isUserLoading } = useQuery({
        queryKey: ["/api/auth/me", isDemo],
        enabled: !!firebaseUser || isDemo,
        queryFn: async () => {
            const token = isDemo ? 'demo-token' : await firebaseUser?.getIdToken();
            const res = await fetch("/api/auth/me", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Failed to fetch user");
            return res.json();
        }
    });

    const derivedLoading = loading || ((!!firebaseUser || isDemo) && isUserLoading);

    return (
        <AuthContext.Provider value={{ 
            user: user || null, 
            loading: derivedLoading, 
            firebaseUser,
            loginAsDemo,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
