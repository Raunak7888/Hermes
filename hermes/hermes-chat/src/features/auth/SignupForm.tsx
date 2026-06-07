import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth.store";
import { signupSchema, type SignupFormData } from "@/utils/validation";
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

export function SignupForm() {
    const signup = useAuthStore((state) => state.signup);
    const isLoading = useAuthStore((state) => state.isLoading);
    const error = useAuthStore((state) => state.error);
    const clearError = useAuthStore((state) => state.clearError);
    const navigate = useNavigate();
    const errorRef = useRef<HTMLDivElement>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<SignupFormData>({ resolver: zodResolver(signupSchema) });

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        clearError();
    }, []);
    useEffect(() => {
        if (error && errorRef.current) shakeError(errorRef.current);
    }, [error]);

    const onSubmit = async (data: SignupFormData) => {
        try {
            await signup({
                email: data.email,
                password: data.password,
                username: data.username,
            });
            navigate(ROUTES.VERIFY);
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
                <h1 className={s.title}>Create account</h1>
                <p className={s.subtitle}>Join Hermes and start messaging.</p>
            </motion.div>

            <AnimatePresence mode="wait">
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
                className={s.form}
                variants={containerVariants}
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <motion.div className={s.fieldWrap} variants={itemVariants}>
                    <label className={s.label}>Username</label>

                    <motion.input
                        whileFocus={{
                            scale: 1.015,
                            borderColor: "#3b82f6",
                        }}
                        transition={{ duration: 0.15 }}
                        className={`${s.input} ${
                            errors.username ? s.inputError : ""
                        }`}
                        type="text"
                        placeholder="yourname"
                        autoComplete="username"
                        autoFocus
                        {...register("username")}
                    />

                    <AnimatePresence>
                        {errors.username && (
                            <motion.span
                                className={s.fieldErr}
                                initial={{
                                    opacity: 0,
                                    y: -5,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -5,
                                }}
                            >
                                {errors.username.message}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </motion.div>

                <motion.div className={s.fieldWrap} variants={itemVariants}>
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
                        autoComplete="email"
                        {...register("email")}
                    />

                    <AnimatePresence>
                        {errors.email && (
                            <motion.span
                                className={s.fieldErr}
                                initial={{
                                    opacity: 0,
                                    y: -5,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -5,
                                }}
                            >
                                {errors.email.message}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </motion.div>

                <motion.div className={s.fieldWrap} variants={itemVariants}>
                    <label className={s.label}>Password</label>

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
                        autoComplete="new-password"
                        {...register("password")}
                    />

                    <AnimatePresence>
                        {errors.password && (
                            <motion.span
                                className={s.fieldErr}
                                initial={{
                                    opacity: 0,
                                    y: -5,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -5,
                                }}
                            >
                                {errors.password.message}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </motion.div>

                <motion.div className={s.fieldWrap} variants={itemVariants}>
                    <label className={s.label}>Confirm Password</label>

                    <motion.input
                        whileFocus={{
                            scale: 1.015,
                            borderColor: "#3b82f6",
                        }}
                        transition={{ duration: 0.15 }}
                        className={`${s.input} ${
                            errors.confirmPassword ? s.inputError : ""
                        }`}
                        type="password"
                        placeholder="••••••••"
                        autoComplete="new-password"
                        {...register("confirmPassword")}
                    />

                    <AnimatePresence>
                        {errors.confirmPassword && (
                            <motion.span
                                className={s.fieldErr}
                                initial={{
                                    opacity: 0,
                                    y: -5,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -5,
                                }}
                            >
                                {errors.confirmPassword.message}
                            </motion.span>
                        )}
                    </AnimatePresence>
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
                    {isLoading ? "Creating account…" : "Create account"}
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
                type="button"
                onClick={handleGoogleLogin}
                className={`${s.btnSecondary} mt-3`}
            >
                {GOOGLE_SVG}
                Continue with Google
            </motion.button>

            <motion.div variants={itemVariants} className={s.footer}>
                Already have an account{" "}
                <Link to={ROUTES.LOGIN} className={s.footerLink}>
                    Sign in
                </Link>
            </motion.div>
        </motion.div>
    );
}
