import { useRef, useState, useEffect, KeyboardEvent, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth.store";
import { ROUTES } from "@/constants/routes";
import { shakeError } from "@/animations/gsap.utils";
import { s } from "./auth.styles";
import { containerVariants, itemVariants, errorVariants } from "@/animations/variants";

const CODE_LENGTH = 6;

export function OTPForm() {
    const verify = useAuthStore((state) => state.verify);
    const resend = useAuthStore((state) => state.resend);
    const isLoading = useAuthStore((state) => state.isLoading);
    const error = useAuthStore((state) => state.error);
    const clearError = useAuthStore((state) => state.clearError);
    const pendingVerifyEmail = useAuthStore((state) => state.pendingVerifyEmail);
    const navigate = useNavigate();
    const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(""));
    const [resendTimer, setResendTimer] = useState(60);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const errorRef = useRef<HTMLDivElement>(null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        clearError();
    }, []);
    useEffect(() => {
        if (error && errorRef.current) shakeError(errorRef.current);
    }, [error]);

    useEffect(() => {
        if (!pendingVerifyEmail) navigate(ROUTES.SIGNUP, { replace: true });
        inputRefs.current[0]?.focus();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pendingVerifyEmail]);

    useEffect(() => {
        if (resendTimer <= 0) return;
        const t = setInterval(() => setResendTimer((p) => p - 1), 1000);
        return () => clearInterval(t);
    }, [resendTimer]);

    const handleChange = (idx: number, e: ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\D/g, "").slice(-1);
        const next = [...digits];
        next[idx] = val;
        setDigits(next);
        if (val && idx < CODE_LENGTH - 1) inputRefs.current[idx + 1]?.focus();
    };

    const handleKey = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !digits[idx] && idx > 0)
            inputRefs.current[idx - 1]?.focus();
        if (e.key === "ArrowLeft" && idx > 0)
            inputRefs.current[idx - 1]?.focus();
        if (e.key === "ArrowRight" && idx < CODE_LENGTH - 1)
            inputRefs.current[idx + 1]?.focus();
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pasted = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, CODE_LENGTH);
        const next = [...digits];
        pasted.split("").forEach((ch, i) => {
            if (i < CODE_LENGTH) next[i] = ch;
        });
        setDigits(next);
        inputRefs.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
    };

    const onSubmit = async () => {
        const code = digits.join("");
        if (code.length !== CODE_LENGTH || !pendingVerifyEmail) return;
        try {
            await verify({ email: pendingVerifyEmail, verificationCode: code });
            navigate(ROUTES.LOGIN, { replace: true });
        } catch {
            /* handled in store */
        }
    };

    const onResend = async () => {
        if (!pendingVerifyEmail || resendTimer > 0) return;
        try {
            await resend(pendingVerifyEmail);
        } catch {
            /* handled in store */
        }
        setResendTimer(60);
        setDigits(Array(CODE_LENGTH).fill(""));
        inputRefs.current[0]?.focus();
    };

    const codeComplete = digits.join("").length === CODE_LENGTH;

    return (
        <motion.div
            className={s.card}
            variants={containerVariants}
            initial="hidden"
            animate="show"
        >
            <motion.div variants={itemVariants}>
                <h1 className={s.title}>Verify email</h1>

                <p className={s.subtitle}>
                    Enter the 6-digit code sent to{" "}
                    <span className="text-white">{pendingVerifyEmail}</span>
                </p>
            </motion.div>

            <AnimatePresence mode="wait">
                {error && (
                    <motion.div
                        ref={errorRef}
                        className={`${s.errorBox} mt-4`}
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

            <motion.div
                variants={containerVariants}
                className="flex gap-2.5 justify-center mt-6"
                onPaste={handlePaste}
            >
                {digits.map((d, i) => (
                    <motion.input
                        key={i}
                        ref={(el) => {
                            inputRefs.current[i] = el;
                        }}
                        variants={itemVariants}
                        whileFocus={{
                            scale: 1.08,
                            borderColor: "#3b82f6",
                            boxShadow: "0 0 0 1px rgba(59,130,246,.5)",
                        }}
                        animate={
                            d
                                ? {
                                      scale: [1, 1.08, 1],
                                  }
                                : {}
                        }
                        transition={{
                            duration: 0.18,
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={d}
                        onChange={(e) => handleChange(i, e)}
                        onKeyDown={(e) => handleKey(i, e)}
                        aria-label={`Digit ${i + 1}`}
                        className={[
                            "w-11 h-13",
                            "text-center text-xl",
                            "font-semibold",
                            "bg-black",
                            "border",
                            "rounded-xl",
                            "text-white",
                            "outline-none",
                            "transition-all",
                            d
                                ? "border-[#555]"
                                : `
                 border-[#2a2a2a]
                 focus:border-[#555]
               `,
                        ].join(" ")}
                        style={{
                            height: "3.25rem",
                        }}
                    />
                ))}
            </motion.div>

            <motion.button
                variants={itemVariants}
                whileHover={{
                    scale: 1.02,
                }}
                whileTap={{
                    scale: 0.98,
                }}
                onClick={onSubmit}
                disabled={!codeComplete || isLoading}
                className={`${s.btnPrimary} mt-6`}
            >
                {isLoading ? "Verifying…" : "Verify account"}
            </motion.button>

            <motion.div
                variants={itemVariants}
                className="
        mt-5!
        text-center
        text-sm
        text-neutral-500
      "
            >
                {resendTimer > 0 ? (
                    <motion.span
                        key={resendTimer}
                        initial={{
                            opacity: 0.6,
                        }}
                        animate={{
                            opacity: 1,
                        }}
                    >
                        Resend code in {resendTimer}s
                    </motion.span>
                ) : (
                    <>
                        Didn&apos;t receive it?{" "}
                        <motion.button
                            whileHover={{
                                scale: 1.04,
                            }}
                            whileTap={{
                                scale: 0.96,
                            }}
                            onClick={onResend}
                            disabled={isLoading}
                            className="
              text-white
              font-medium
              hover:text-neutral-300
              transition-colors
              disabled:opacity-40
            "
                        >
                            Resend code
                        </motion.button>
                    </>
                )}
            </motion.div>
        </motion.div>
    );
}
