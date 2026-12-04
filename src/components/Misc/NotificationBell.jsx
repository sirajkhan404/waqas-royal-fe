import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BellOutlined,
    CheckOutlined,
    DeleteOutlined,
    MutedOutlined,
    ShoppingCartOutlined,
    SoundOutlined,
    UserAddOutlined,
    UserOutlined,
} from "@ant-design/icons";
import { useNotifications } from "@/context/notificationStore";

const formatRelativeTime = (iso) => {
    try {
        const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
        if (diffSec < 60) return "Just now";
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `${diffMin}m ago`;
        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return `${diffHr}h ago`;
        return new Date(iso).toLocaleDateString("en-PK", { day: "2-digit", month: "short" });
    } catch {
        return "";
    }
};

const TYPE_STYLE = {
    order: { icon: <ShoppingCartOutlined />, bg: "#dcfce7", color: "#16a34a" },
    login: { icon: <UserOutlined />, bg: "#e0f2fe", color: "#0284c7" },
    register: { icon: <UserAddOutlined />, bg: "#fef3c7", color: "#d97706" },
};

const NotificationBell = () => {
    const navigate = useNavigate();
    const {
        notifications,
        unreadCount,
        soundEnabled,
        browserPermission,
        toggleSound,
        markAllRead,
        clearNotifications,
        testSound,
        requestBrowserPermission,
    } = useNotifications();

    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const handleKey = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleKey);
        };
    }, []);

    const handleToggleOpen = () => {
        setOpen((prev) => {
            const next = !prev;
            if (next && unreadCount > 0) {
                markAllRead();
            }
            return next;
        });
    };

    const handleItemClick = (item) => {
        setOpen(false);
        if (item.link) {
            navigate(item.link);
        }
    };

    return (
        <div ref={containerRef} style={{ position: "relative", display: "flex", alignItems: "center", gap: "8px" }}>
            {/* Quick Sound Mute/Unmute Toggle */}
            <button
                type="button"
                onClick={toggleSound}
                title={soundEnabled ? "Sound Alerts On (Click to Mute)" : "Sound Alerts Muted (Click to Enable)"}
                aria-label={soundEnabled ? "Mute notification sounds" : "Enable notification sounds"}
                style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    border: `1px solid ${soundEnabled ? "#DCE3D5" : "#fecaca"}`,
                    background: soundEnabled ? "#F1F5E9" : "#fef2f2",
                    color: soundEnabled ? "#525E46" : "#ef4444",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "16px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                }}
            >
                {soundEnabled ? <SoundOutlined /> : <MutedOutlined />}
            </button>

            {/* Bell Button */}
            <button
                type="button"
                onClick={handleToggleOpen}
                title="Live Notifications"
                aria-label="Open notifications"
                style={{
                    position: "relative",
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    border: "1px solid #E5E5E0",
                    background: open ? "#EAEDE6" : "#ffffff",
                    color: "#141414",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "17px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                }}
            >
                <BellOutlined />
                {unreadCount > 0 && (
                    <span
                        style={{
                            position: "absolute",
                            top: "-5px",
                            right: "-5px",
                            minWidth: "18px",
                            height: "18px",
                            padding: "0 5px",
                            borderRadius: "999px",
                            background: "#ef4444",
                            color: "#ffffff",
                            fontSize: "10px",
                            fontWeight: 800,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 2px 6px rgba(239, 68, 68, 0.4)",
                        }}
                    >
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown Panel */}
            {open && (
                <div
                    style={{
                        position: "absolute",
                        top: "calc(100% + 10px)",
                        right: 0,
                        width: "min(340px, 88vw)",
                        background: "#ffffff",
                        borderRadius: "16px",
                        border: "1px solid #E5E5E0",
                        boxShadow: "0 18px 42px rgba(15, 23, 42, 0.14)",
                        zIndex: 1200,
                        overflow: "hidden",
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            padding: "12px 14px",
                            borderBottom: "1px solid #f1f5f9",
                            background: "#F7F7F5",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "8px",
                        }}
                    >
                        <div style={{ fontSize: "13px", fontWeight: 800, color: "#0f172a" }}>
                            Live Alerts ({notifications.length})
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <button
                                type="button"
                                onClick={testSound}
                                style={{
                                    border: "1px solid #DCE3D5",
                                    background: "#EAEDE6",
                                    color: "#525E46",
                                    borderRadius: "8px",
                                    padding: "4px 8px",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                }}
                            >
                                Test Sound
                            </button>
                            {notifications.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearNotifications}
                                    title="Clear all notifications"
                                    style={{
                                        border: "1px solid #fee2e2",
                                        background: "#fef2f2",
                                        color: "#ef4444",
                                        borderRadius: "8px",
                                        padding: "4px 7px",
                                        fontSize: "11px",
                                        fontWeight: 700,
                                        cursor: "pointer",
                                    }}
                                >
                                    <DeleteOutlined />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Desktop Notification Permission Prompt */}
                    {browserPermission === "default" && (
                        <div
                            style={{
                                padding: "8px 14px",
                                background: "#fffbeb",
                                borderBottom: "1px solid #fde68a",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                fontSize: "11.5px",
                                color: "#92400e",
                            }}
                        >
                            <span>Enable desktop popups?</span>
                            <button
                                type="button"
                                onClick={requestBrowserPermission}
                                style={{
                                    border: "none",
                                    background: "#f59e0b",
                                    color: "#ffffff",
                                    borderRadius: "6px",
                                    padding: "3px 8px",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                }}
                            >
                                Allow
                            </button>
                        </div>
                    )}

                    {/* List */}
                    <div style={{ maxHeight: "320px", overflowY: "auto" }}>
                        {notifications.length === 0 ? (
                            <div style={{ padding: "28px 16px", textAlign: "center", color: "#94a3b8", fontSize: "12.5px" }}>
                                <BellOutlined style={{ fontSize: "24px", marginBottom: "6px", display: "block" }} />
                                No alerts yet. You&apos;ll be notified with sound on logins &amp; new orders.
                            </div>
                        ) : (
                            notifications.map((item) => {
                                const style = TYPE_STYLE[item.type] || TYPE_STYLE.order;
                                return (
                                    <div
                                        key={item.id}
                                        onClick={() => handleItemClick(item)}
                                        style={{
                                            padding: "11px 14px",
                                            borderBottom: "1px solid #f1f5f9",
                                            display: "flex",
                                            alignItems: "flex-start",
                                            gap: "10px",
                                            cursor: item.link ? "pointer" : "default",
                                            background: item.read ? "#ffffff" : "#F8FAF6",
                                            transition: "background 0.15s ease",
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = "#F1F5E9";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = item.read ? "#ffffff" : "#F8FAF6";
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: "32px",
                                                height: "32px",
                                                borderRadius: "10px",
                                                background: style.bg,
                                                color: style.color,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontSize: "15px",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {style.icon}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "space-between",
                                                    gap: "6px",
                                                }}
                                            >
                                                <span style={{ fontSize: "12.5px", fontWeight: 700, color: "#0f172a" }}>
                                                    {item.title}
                                                </span>
                                                <span style={{ fontSize: "10.5px", color: "#94a3b8", flexShrink: 0 }}>
                                                    {formatRelativeTime(item.time)}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "2px", lineHeight: 1.4 }}>
                                                {item.description}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {notifications.length > 0 && (
                        <div
                            style={{
                                padding: "8px 14px",
                                borderTop: "1px solid #f1f5f9",
                                background: "#f8fafc",
                                textAlign: "center",
                            }}
                        >
                            <button
                                type="button"
                                onClick={markAllRead}
                                style={{
                                    border: "none",
                                    background: "transparent",
                                    color: "#525E46",
                                    fontSize: "11.5px",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px",
                                }}
                            >
                                <CheckOutlined /> Mark all as read
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
