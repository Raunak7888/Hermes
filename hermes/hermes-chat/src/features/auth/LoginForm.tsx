import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth.store";
import { loginSchema, type LoginFormData } from "@/utils/validation";
import { ROUTES } from "@/constants/routes";
import { API_BASE, ENDPOINTS } from "@/constants/api";
import { shakeError } from "@/animations/gsap.utils";
import { s } from "./auth.styles";
import { containerVariants, itemVariants, errorVariants } from "@/animations/variants";

const GOOGLE_SVG = (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 48 48"
    >
        <path
            fill="#FFC107"
            d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
        />
        <path
            fill="#FF3D00"
            d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
        />
        <path
            fill="#4CAF50"
            d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
        />
        <path
            fill="#1976D2"
            d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
        />
    </svg>
);


export function LoginForm() {
    const login = useAuthStore((state) => state.login);
    const isLoading = useAuthStore((state) => state.isLoading);
    const error = useAuthStore((state) => state.error);
    const clearError = useAuthStore((state) => state.clearError);
    const sessionExpired = useAuthStore((state) => state.sessionExpired);
    const setSessionExpired = useAuthStore((state) => state.setSessionExpired);
    const navigate = useNavigate();
    const errorRef = useRef<HTMLDivElement>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        clearError();
        return () => {
            setSessionExpired(false);
        };
    }, []);
    useEffect(() => {
        if (error && errorRef.current) shakeError(errorRef.current);
    }, [error]);

    const onSubmit = async (data: LoginFormData) => {
        try {
            await login(data);
            navigate(ROUTES.CHAT, { replace: true });
        } catch {
            /* handled in store */
        }
    };

    const handleGoogleLogin = () => {
        window.location.href = `${API_BASE}${ENDPOINTS.OAUTH_GOOGLE_AUTHORIZE}`;
    };

    return (
        <motion.div
            className={s.card}
            variants={containerVariants}
            initial="hidden"
            animate="show"
        >
            <motion.div variants={itemVariants}>
                <h1 className={s.title}>Welcome back</h1>
                <p className={s.subtitle}>Sign in to your Hermes account.</p>
            </motion.div>

            <AnimatePresence mode="wait">
                {sessionExpired && (
                    <motion.div
                        className="flex items-start justify-between gap-2.5 px-3 py-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-200 text-xs leading-relaxed mt-4"
                        variants={errorVariants}
                        initial="hidden"
                        animate="show"
                        exit="hidden"
                    >
                        <div className="flex items-start gap-2 text-left">
                            <span className="text-sm mt-0.5">⚠️</span>
                            <div>
                                <strong className="font-semibold block text-[13px] text-amber-300">Session Expired</strong>
                                <span className="text-neutral-400">Please sign in again to continue your session.</span>
                            </div>
                        </div>
                        <button 
                            type="button"
                            onClick={() => setSessionExpired(false)} 
                            className="text-neutral-500 hover:text-white transition-colors p-0.5 mt-0.5"
                            aria-label="Dismiss"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </motion.div>
                )}

                {error && (
                    <motion.div
                        ref={errorRef}
                        className={s.errorBox}
                        variants={errorVariants}
                        initial="hidden"
                        animate="show"
                        exit="hidden"
                    >
                        <span>⚠</span>
                        <span>{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.form
                variants={containerVariants}
                className={s.form}
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <motion.div variants={itemVariants} className={s.fieldWrap}>
                    <label className={s.label}>Email</label>

                      <motion.input
                          whileFocus={{
                              scale: 1.015,
                              borderColor: "#3b82f6",
                          }}
                          transition={{ duration: 0.15 }}
                          className={`${s.input} ${
                              errors.email ? s.inputError : ""
                          }`}
                          type="email"
                          placeholder="you@example.com"
                          autoComplete="none"
                          autoFocus
                          {...register("email")}
                      />

                    {errors.email && (
                        <motion.span
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={s.fieldErr}
                        >
                            {errors.email.message}
                        </motion.span>
                    )}
                </motion.div>

                <motion.div variants={itemVariants} className={s.fieldWrap}>
                    <div className="flex items-center justify-between mb-1.5">
                        <label className={s.label}>Password</label>

                        <Link
                            to={ROUTES.FORGOT}
                            className="text-[11px] text-blue-400 hover:text-white transition-colors"
                        >
                            Forgot password?
                        </Link>
                    </div>

                    <motion.input
                        whileFocus={{
                            scale: 1.015,
                            borderColor: "#3b82f6",
                        }}
                        transition={{ duration: 0.15 }}
                        className={`${s.input} ${
                            errors.password ? s.inputError : ""
                        }`}
                        type="password"
                        placeholder="••••••••"
                        autoComplete="none"
                        {...register("password")}
                    />

                    {errors.password && (
                        <motion.span
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={s.fieldErr}
                        >
                            {errors.password.message}
                        </motion.span>
                    )}
                </motion.div>

                <motion.button
                    variants={itemVariants}
                    whileHover={{
                        scale: 1.02,
                    }}
                    whileTap={{
                        scale: 0.98,
                    }}
                    disabled={isLoading}
                    type="submit"
                    className={`${s.btnPrimary} mt-1`}
                >
                    {isLoading ? "Signing in…" : "Sign in"}
                </motion.button>
            </motion.form>

            <motion.div variants={itemVariants} className={`${s.divider} mt-5`}>
                <span className={s.dividerLine} />
                <span className={s.dividerText}>or</span>
                <span className={s.dividerLine} />
            </motion.div>

            <motion.button
                variants={itemVariants}
                whileHover={{
                    scale: 1.02,
                    y: -2,
                }}
                whileTap={{
                    scale: 0.98,
                }}
                onClick={handleGoogleLogin}
                className={`${s.btnSecondary} mt-3`}
            >
                {GOOGLE_SVG}
                Continue with Google
            </motion.button>

            <motion.div variants={itemVariants} className={s.footer}>
                Don&apos;t have an account?{" "}
                <Link to={ROUTES.SIGNUP} className={s.footerLink}>
                    Sign up
                </Link>
            </motion.div>
        </motion.div>
    );
}
