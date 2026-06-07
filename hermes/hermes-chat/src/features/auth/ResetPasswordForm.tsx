import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth.store";
import { resetSchema, type ResetFormData } from "@/utils/validation";
import { ROUTES } from "@/constants/routes";
import { s } from "./auth.styles";
import { containerVariants, itemVariants, errorVariants } from "@/animations/variants";

export function ResetPasswordForm() {
    const reset = useAuthStore((state) => state.reset);
    const isLoading = useAuthStore((state) => state.isLoading);
    const error = useAuthStore((state) => state.error);
    const clearError = useAuthStore((state) => state.clearError);
    const pendingVerifyEmail = useAuthStore((state) => state.pendingVerifyEmail);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<ResetFormData>({ resolver: zodResolver(resetSchema) });

    useEffect(() => {
        clearError();
        // Guard: must have come through the forgot-password flow
        if (pendingVerifyEmail) {
            setValue("email", pendingVerifyEmail);
        } else {
            navigate(ROUTES.FORGOT, { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onSubmit = async (data: ResetFormData) => {
        try {
            await reset({
                email: data.email,
                passwordResetCode: data.passwordResetCode,
                newPassword: data.newPassword,
            });
            navigate(ROUTES.LOGIN, { replace: true });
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
                <h1 className={s.title}>New password</h1>

                <p className={s.subtitle}>
                    Enter the code sent to{" "}
                    <span className="text-white">{pendingVerifyEmail}</span> and
                    your new password.
                </p>
            </motion.div>

            <AnimatePresence mode="wait">
                {error && (
                    <motion.div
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
                    <label className={s.label}>Reset Code</label>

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
            tracking-[0.25em]
            ${errors.passwordResetCode ? s.inputError : ""}
          `}
                        type="text"
                        placeholder="000000"
                        inputMode="numeric"
                        maxLength={6}
                        autoFocus
                        {...register("passwordResetCode")}
                    />

                    <AnimatePresence>
                        {errors.passwordResetCode && (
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
                                {errors.passwordResetCode.message}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </motion.div>

                <motion.div variants={itemVariants} className={s.fieldWrap}>
                    <label className={s.label}>New Password</label>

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
            ${errors.newPassword ? s.inputError : ""}
          `}
                        type="password"
                        placeholder="••••••••"
                        autoComplete="new-password"
                        {...register("newPassword")}
                    />

                    <AnimatePresence>
                        {errors.newPassword && (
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
                                {errors.newPassword.message}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </motion.div>

                <motion.div variants={itemVariants} className={s.fieldWrap}>
                    <label className={s.label}>Confirm Password</label>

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
            ${errors.confirmPassword ? s.inputError : ""}
          `}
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
                    className={`
          ${s.btnPrimary}
          mt-1
        `}
                >
                    {isLoading ? "Resetting…" : "Reset password"}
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
