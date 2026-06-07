import { useSettingsStore } from "@/stores/settings.store";
import { useAuthStore } from "@/stores/auth.store";
import { useToast } from "@/hooks/useToast";
import { Avatar } from "@/ui/Avatar/Avatar";
import { Button } from "@/ui/Button/Button";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import styles from "./Settings.module.css";

type ToggleProps = {
    checked: boolean;
    onChange: (v: boolean) => void;
    label: string;
    description?: string;
};

function Toggle({ checked, onChange, label, description }: ToggleProps) {
    return (
        <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
                <span className={styles.settingLabel}>{label}</span>
                {description && (
                    <span className={styles.settingDesc}>{description}</span>
                )}
            </div>
            <button
                type="button"
                className={`${styles.toggle} ${checked ? styles.toggleOn : ""}`}
                onClick={() => onChange(!checked)}
                role="switch"
                aria-checked={checked}
                aria-label={label}
            >
                <span className={styles.toggleThumb} />
            </button>
        </div>
    );
}

export function Settings() {
    const update = useSettingsStore((state) => state.update);
    const sendOnEnter = useSettingsStore((state) => state.sendOnEnter);
    const showTimestamps = useSettingsStore((state) => state.showTimestamps);
    const showAvatars = useSettingsStore((state) => state.showAvatars);
    const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
    const compactMode = useSettingsStore((state) => state.compactMode);
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const toast = useToast();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate(ROUTES.LOGIN, { replace: true });
        toast.info("Signed out.");
    };

    return (
        <div className={styles.root}>
            {/* Profile */}
            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Profile</h2>
                <div className={styles.profileCard}>
                    <Avatar
                        name={user?.username || "?"}
                        size="lg"
                        online={true}
                    />
                    <div>
                        <div className={styles.profileName}>
                            {user?.username}
                        </div>
                        <div className={styles.profileEmail}>{user?.email}</div>
                    </div>
                </div>
            </section>

            {/* Chat */}
            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Chat</h2>
                <div className={styles.settingGroup}>
                    <Toggle
                        checked={sendOnEnter}
                        onChange={(v) => update("sendOnEnter", v)}
                        label="Send on Enter"
                        description="Press Enter to send. Use Shift+Enter for new line."
                    />
                    <Toggle
                        checked={showTimestamps}
                        onChange={(v) => update("showTimestamps", v)}
                        label="Show timestamps"
                    />
                    <Toggle
                        checked={showAvatars}
                        onChange={(v) => update("showAvatars", v)}
                        label="Show avatars"
                    />
                    <Toggle
                        checked={compactMode}
                        onChange={(v) => update("compactMode", v)}
                        label="Compact mode"
                        description="Reduce spacing between messages."
                    />
                </div>
            </section>

            {/* Notifications */}
            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Notifications</h2>
                <div className={styles.settingGroup}>
                    <Toggle
                        checked={notificationsEnabled}
                        onChange={(v) => update("notificationsEnabled", v)}
                        label="Desktop notifications"
                    />
                </div>
            </section>

            {/* Account */}
            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Account</h2>
                <div className={styles.settingGroup}>
                    <div className={styles.settingRow}>
                        <div className={styles.settingInfo}>
                            <span className={styles.settingLabel}>
                                Sign out
                            </span>
                            <span className={styles.settingDesc}>
                                Log out of your account.
                            </span>
                        </div>
                        <Button
                            variant="danger"
                            size="sm"
                            onClick={handleLogout}
                        >
                            Sign out
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}
