import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { LoginForm }          from "@/features/auth/LoginForm";
import { SignupForm }         from "@/features/auth/SignupForm";
import { OTPForm }            from "@/features/auth/OTPForm";
import { ForgotPasswordForm } from "@/features/auth/ForgotPasswordForm";
import { ResetPasswordForm }  from "@/features/auth/ResetPasswordForm";
import { useAuthStore }       from "@/stores/auth.store";
import { ROUTES }             from "@/constants/routes";
import { APP_NAME }           from "@/constants/app";

type AuthMode = "login" | "signup" | "verify" | "forgot" | "reset" | "oauth-callback";
interface Props { mode: AuthMode }

const FORM_MAP: Record<Exclude<AuthMode, "oauth-callback">, React.ReactNode> = {
  login:  <LoginForm />,
  signup: <SignupForm />,
  verify: <OTPForm />,
  forgot: <ForgotPasswordForm />,
  reset:  <ResetPasswordForm />,
};

export default function AuthPage({ mode }: Props) {
  const loginWithToken = useAuthStore((state) => state.loginWithToken);
  const setError = useAuthStore((state) => state.setError);
  const isLoading = useAuthStore((state) => state.isLoading);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (mode !== "oauth-callback") return;

    const token = searchParams.get("token");
    const error = searchParams.get("error");

    const complete = async () => {
      if (error || !token) {
        setError("Google login failed. Please try again.");
        navigate(ROUTES.LOGIN, { replace: true });
        return;
      }
      try {
        await loginWithToken(token);
        navigate(ROUTES.CHAT, { replace: true });
      } catch {
        navigate(ROUTES.LOGIN, { replace: true });
      }
    };

    void complete();
  }, [loginWithToken, mode, navigate, searchParams, setError]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 py-12">
      <motion.div
        className="w-full max-w-[400px] flex flex-col gap-7"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15 }}
      >
        {/* Brand */}
        <div className="flex items-center justify-center gap-2.5">
          <svg viewBox="0 0 32 32" fill="none" width={28} height={28}>
            <rect width="32" height="32" rx="6" fill="#111" />
            <path
              d="M8 10h13M14 16h10M8 22h13"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-white text-xl font-semibold tracking-tight">{APP_NAME}</span>
        </div>

        {/* Form or OAuth callback state */}
        {mode === "oauth-callback" ? (
          <div className="w-full bg-[#0a0a0a] border border-[#1f1f1f] rounded-2xl p-8 text-center">
            <h1 className="text-xl font-semibold text-white tracking-tight">
              Signing you in with Google
            </h1>
            <p className="mt-2 text-sm text-neutral-500">
              {isLoading ? "Finishing your secure login…" : "Redirecting you to Hermes…"}
            </p>
          </div>
        ) : (
          FORM_MAP[mode]
        )}
      </motion.div>
    </div>
  );
}
