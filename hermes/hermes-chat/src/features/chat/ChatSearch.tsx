import { useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search01Icon,
    Cancel01Icon,
    UserGroupIcon,
    UserIcon,
} from "hugeicons-react";
import { useDebounce } from "@/hooks/useDebounce";
import { useSearchStore } from "@/stores/search.store";
import { useChatStore } from "@/stores/chat.store";
import { useAuthStore } from "@/stores/auth.store";
import { useUserStore } from "@/stores/user.store";
import { Input } from "@/ui/Input/Input";
import { Avatar } from "@/ui/Avatar/Avatar";
import { Spinner } from "@/ui/Spinner/Spinner";
import { makeConversationId } from "@/utils/format";
import { slideUp, fadeIn } from "@/animations/variants";
import type { SearchResult } from "@/types";
import styles from "./ChatSearch.module.css";

interface Props {
    onSelect?: () => void;
}

export function ChatSearch({ onSelect }: Props) {
    const query = useSearchStore((state) => state.query);
    const results = useSearchStore((state) => state.results);
    const isLoading = useSearchStore((state) => state.isLoading);
    const isOpen = useSearchStore((state) => state.isOpen);
    const setQuery = useSearchStore((state) => state.setQuery);
    const search = useSearchStore((state) => state.search);
    const currentUserId = useAuthStore((state) => state.user?.id);
    const close = useSearchStore((state) => state.close);
    const addOrUpdateConversation = useChatStore(
        (state) => state.addOrUpdateConversation,
    );
    const setActiveConv = useChatStore((state) => state.setActiveConv);
    const cacheUser = useUserStore((state) => state.cacheUser);
    const abortRef = useRef<AbortController | null>(null);
    const debouncedQuery = useDebounce(query, 400);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setQuery(e.target.value);
        },
        [setQuery],
    );

    useEffect(() => {
        abortRef.current?.abort();

        if (!debouncedQuery.trim()) {
            search("", undefined);
            return;
        }

        const ctrl = new AbortController();
        abortRef.current = ctrl;
        search(debouncedQuery, ctrl.signal);

        return () => ctrl.abort();
    }, [debouncedQuery, search]);

    const handleSelect = useCallback(
        (result: SearchResult) => {
            const convId = makeConversationId(result.id, result.isGroup);

            addOrUpdateConversation({
                id: convId,
                partnerId: result.id,
                partnerName: result.name,
                isGroup: result.isGroup,
                lastMessage: "",
                lastMessageTime: "",
                unreadCount: 0,
                isPinned: false,
                isArchived: false,
                partnerOnline: result.online ?? false,
                avatarUrl: result.avatarUrl,
            });

            if (!result.isGroup) {
                cacheUser({ id: result.id, name: result.name, isGroup: false });
            }

            setActiveConv(convId);
            close();
            onSelect?.();
        },
        [addOrUpdateConversation, cacheUser, close, onSelect, setActiveConv],
    );

    const visibleResults = results;

    return (
        <div className={styles.root}>
            <Input
                placeholder="Search users & groups..."
                icon={<Search01Icon size={16} />}
                iconRight={
                    query ? (
                        <button onClick={close} aria-label="Clear search">
                            <Cancel01Icon size={14} />
                        </button>
                    ) : undefined
                }
                value={query}
                onChange={handleChange}
                onFocus={useSearchStore.getState().open}
                autoComplete="off"
            />

            <AnimatePresence>
                {isOpen && query && (
                    <motion.div
                        className={styles.results}
                        variants={slideUp}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        {isLoading ? (
                            <div className={styles.loading}>
                                <Spinner size="sm" />
                                <span>Searching...</span>
                            </div>
                        ) : visibleResults.length === 0 ? (
                            <div className={styles.empty}>
                                No results for <strong>"{query}"</strong>
                            </div>
                        ) : (
                            <motion.ul
                                className={styles.list}
                                variants={fadeIn}
                            >
                                {visibleResults.map((r) => (
                                    <li
                                        key={`${r.isGroup ? "g" : "u"}_${r.id}`}
                                    >
                                        <button
                                            className={styles.resultItem}
                                            onClick={() => handleSelect(r)}
                                        >
                                            <Avatar name={r.name} size="sm" />
                                            <div className={styles.resultInfo}>
                                                <span
                                                    className={
                                                        styles.resultName
                                                    }
                                                >
                                                    {r.name}
                                                    {r.id === currentUserId && (
                                                        <span
                                                            className={
                                                                styles.resultName+
                                                                ` `
                                                            }
                                                        >
                                                            {" "}(You)
                                                        </span>
                                                    )}
                                                </span>

                                                <span
                                                    className={
                                                        styles.resultType
                                                    }
                                                >
                                                    {r.isGroup ? (
                                                        <>
                                                            <UserGroupIcon
                                                                size={11}
                                                            />{" "}
                                                            Group
                                                        </>
                                                    ) : (
                                                        <>
                                                            <UserIcon
                                                                size={11}
                                                            />{" "}
                                                            User
                                                        </>
                                                    )}
                                                </span>
                                            </div>
                                        </button>
                                    </li>
                                ))}
                            </motion.ul>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
