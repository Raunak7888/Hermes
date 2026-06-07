import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth.store";
import { forgetSchema, type ForgetFormData } from "@/utils/validation";
import { ROUTES } from "@/constants/routes";
import { s } from "./auth.styles";
import {
    containerVariants,
    itemVariants,
    errorVariants,
} from "@/animations/variants";
import { shakeError } from "@/animations/gsap.utils";

export function ForgotPasswordForm() {
    const forget = useAuthStore((state) => state.forget);
    const isLoading = useAuthStore((state) => state.isLoading);
    const error = useAuthStore((state) => state.error);
    const clearError = useAuthStore((state) => state.clearError);
    const navigate = useNavigate();

    const errorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (error && errorRef.current) {
            shakeError(errorRef.current);
        }
    }, [error]);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgetFormData>({ resolver: zodResolver(forgetSchema) });

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        clearError();
    }, [clearError]);

    const onSubmit = async (data: ForgetFormData) => {
        try {
            await forget(data);
            // Backend always returns 200 (anti-enumeration). Navigate to reset regardless.
            navigate(ROUTES.RESET);
        } catch {
            /* handled in store */
        }
    };

    return (
        <motion.div
            className={s.card}
            variants={containerVariants}
            initial="hidden"
            animate="show"
        >
            <motion.div variants={itemVariants}>
                <h1 className={s.title}>Reset password</h1>

                <p className={s.subtitle}>
                    Enter your email and we&apos;ll send a reset code.
                </p>
            </motion.div>

            <AnimatePresence mode="wait">
                {error && (
                    <motion.div
                        className={s.errorBox}
                        ref={errorRef}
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
                    <label className={s.label}>Email</label>

                    <motion.input
                        whileFocus={{
                            scale: 1.015,
                            borderColor: "#3b82f6",
                        }}
                        transition={{
                            duration: 0.15,
                        }}
                        className={`
            ${s.input}
            ${errors.email ? s.inputError : ""}
          `}
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        autoFocus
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
                    className={`
          ${s.btnPrimary}
          mt-1
        `}
                >
                    {isLoading ? "Sending…" : "Send reset code"}
                </motion.button>
            </motion.form>
              
            <motion.div variants={itemVariants} className={s.footer}>
              {"Back to "}
                <Link to={ROUTES.LOGIN} className={s.footerLink}>
                     sign in
                </Link>
            </motion.div>
        </motion.div>
    );
}
