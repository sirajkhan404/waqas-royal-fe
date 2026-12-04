import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { App as AntdApp } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./Auth";
import { NotificationContext } from "./notificationStore";
import {
    broadcastAppEvent,
    initAudioUnlockListeners,
    isSoundMuted,
    playNotificationSound,
    setSoundMuted,
    subscribeAppEvents,
    unlockAudio,
} from "../utils/notificationSound";

const MAX_NOTIFICATIONS = 30;
const ORDER_POLL_MS = 10000;
const USER_POLL_MS = 15000;
const JUST_LOGGED_IN_KEY = "wr_just_logged_in";

const NotificationProvider = ({ children }) => {
    const { notification, message } = AntdApp.useApp();
    const { isAuth, user } = useAuth();
    const navigate = useNavigate();

    const isSuperAdmin = Boolean(isAuth && user?.role === "superAdmin");

    const [notifications, setNotifications] = useState([]);
    const [soundEnabled, setSoundEnabled] = useState(() => !isSoundMuted());
    const [browserPermission, setBrowserPermission] = useState(() =>
        typeof window !== "undefined" && "Notification" in window
            ? window.Notification.permission
            : "unsupported"
    );

    const triggeredIdsRef = useRef(new Set());
    const seenOrdersRef = useRef(null);
    const seenUsersRef = useRef(null);
    const navigateRef = useRef(navigate);
    const isSuperAdminRef = useRef(isSuperAdmin);

    useEffect(() => {
        navigateRef.current = navigate;
    }, [navigate]);

    useEffect(() => {
        isSuperAdminRef.current = isSuperAdmin;
    }, [isSuperAdmin]);

    const rememberId = useCallback((id) => {
        if (!id) return false;
        if (triggeredIdsRef.current.has(id)) return true;
        triggeredIdsRef.current.add(id);
        if (triggeredIdsRef.current.size > 250) {
            const first = triggeredIdsRef.current.values().next().value;
            triggeredIdsRef.current.delete(first);
        }
        return false;
    }, []);

    const pushNotification = useCallback(
        ({ id, type = "order", title, description, link = "/dashboard/orders", playSound = true }) => {
            // Only superAdmin sees notifications and hears alert sounds
            if (!isSuperAdminRef.current) return;
            if (id && rememberId(id)) return;

            const item = {
                id: id || `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                type,
                title,
                description,
                link,
                time: new Date().toISOString(),
                read: false,
            };

            setNotifications((prev) => [item, ...prev].slice(0, MAX_NOTIFICATIONS));

            if (playSound) {
                playNotificationSound(type);
            }

            try {
                const method = type === "order" ? "success" : "info";
                if (notification && typeof notification[method] === "function") {
                    notification[method]({
                        title,
                        description,
                        placement: "topRight",
                        duration: 6,
                        style: { cursor: link ? "pointer" : "default" },
                        onClick: () => {
                            if (link && navigateRef.current) {
                                navigateRef.current(link);
                            }
                        },
                    });
                }
                if (message && typeof message[method] === "function") {
                    message[method](`${title}: ${description}`, 4);
                }
            } catch {
                // Never break UI if Antd notification/message fails
            }

            try {
                if (
                    typeof window !== "undefined" &&
                    "Notification" in window &&
                    window.Notification.permission === "granted" &&
                    document.hidden
                ) {
                    const browserNotif = new window.Notification(title, {
                        body: description,
                        icon: "/images/waqas-royal-logo.jpg",
                    });
                    browserNotif.onclick = () => {
                        window.focus();
                        if (link && navigateRef.current) {
                            navigateRef.current(link);
                        }
                        browserNotif.close();
                    };
                }
            } catch {
                // Ignore browser notification errors
            }
        },
        [message, notification, rememberId]
    );

    const toggleSound = useCallback(() => {
        if (!isSuperAdminRef.current) return;
        unlockAudio();
        setSoundEnabled((prev) => {
            const next = !prev;
            setSoundMuted(!next);
            if (next) {
                playNotificationSound("login", { ignoreMute: true });
            }
            return next;
        });
    }, []);

    const testSound = useCallback(() => {
        if (!isSuperAdminRef.current) return;
        unlockAudio();
        playNotificationSound("order", { ignoreMute: true });
        try {
            if (notification && typeof notification.info === "function") {
                notification.info({
                    title: "Notification Sound Active",
                    description: "SuperAdmin will hear this alert sound on logins and new orders.",
                    placement: "topRight",
                    duration: 3,
                });
            }
        } catch {
            // Ignore
        }
    }, [notification]);

    const requestBrowserPermission = useCallback(async () => {
        if (typeof window === "undefined" || !("Notification" in window)) {
            return "unsupported";
        }
        try {
            const result = await window.Notification.requestPermission();
            setBrowserPermission(result);
            return result;
        } catch {
            return "denied";
        }
    }, []);

    const markAllRead = useCallback(() => {
        setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    }, []);

    const clearNotifications = useCallback(() => {
        setNotifications([]);
    }, []);

    const notifyUserLogin = useCallback(({ fullName, email } = {}) => {
        try {
            if (email) {
                sessionStorage.setItem(JUST_LOGGED_IN_KEY, email);
            }
        } catch {
            // Ignore storage errors
        }

        // Notify any open superAdmin tab (never triggers on customer's own tab)
        broadcastAppEvent({
            type: "USER_LOGIN",
            fullName,
            email,
        });
    }, []);

    const notifyUserRegistered = useCallback(
        ({ fullName, email } = {}) => {
            const eventId = `reg-local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            const who = fullName ? `${fullName} (${email || ""})` : email || "New user";

            if (isSuperAdminRef.current) {
                pushNotification({
                    id: eventId,
                    type: "register",
                    title: "New Account Created",
                    description: `${who} just registered on Waqas Royal.`,
                    link: "/dashboard/users",
                    playSound: true,
                });
            }

            broadcastAppEvent({
                eventId,
                type: "USER_REGISTER",
                fullName,
                email,
            });
        },
        [pushNotification]
    );

    const notifyOrderCreated = useCallback(
        ({ order, customerName, totalAmount, city } = {}) => {
            const orderId = order?.id;
            const eventId = orderId
                ? `order-${orderId}`
                : `order-local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

            if (orderId && seenOrdersRef.current) {
                seenOrdersRef.current.add(orderId);
            }

            const name = customerName || order?.shippingAddress?.fullName || "Customer";
            const amount = Number(totalAmount ?? order?.totalAmount ?? 0).toLocaleString();
            const locationPart = city || order?.shippingAddress?.city;
            const orderTag = orderId ? `#${orderId.substring(0, 8)} • ` : "";

            if (isSuperAdminRef.current) {
                pushNotification({
                    id: eventId,
                    type: "order",
                    title: "New Order Placed!",
                    description: `${orderTag}${name}${locationPart ? ` (${locationPart})` : ""} — Rs. ${amount}`,
                    link: "/dashboard/orders",
                    playSound: true,
                });
            }

            broadcastAppEvent({
                eventId,
                type: "NEW_ORDER",
                order,
                customerName: name,
                totalAmount: totalAmount ?? order?.totalAmount,
                city: locationPart,
            });
        },
        [pushNotification]
    );

    // Attach audio unlock listeners and cross-tab event listener (only superAdmin reacts)
    useEffect(() => {
        initAudioUnlockListeners();

        const unsubscribe = subscribeAppEvents((evt) => {
            if (!evt?.eventId || !isSuperAdminRef.current) return;

            if (evt.type === "USER_LOGIN") {
                const who = evt.fullName ? `${evt.fullName} (${evt.email || ""})` : evt.email || "A user";
                pushNotification({
                    id: evt.eventId,
                    type: "login",
                    title: "User Logged In",
                    description: `${who} just logged in.`,
                    link: "/dashboard/users",
                    playSound: true,
                });
            } else if (evt.type === "USER_REGISTER") {
                const who = evt.fullName ? `${evt.fullName} (${evt.email || ""})` : evt.email || "A user";
                pushNotification({
                    id: evt.eventId,
                    type: "register",
                    title: "New User Registered!",
                    description: `${who} just created an account.`,
                    link: "/dashboard/users",
                    playSound: true,
                });
            } else if (evt.type === "NEW_ORDER") {
                const orderId = evt.order?.id;
                if (orderId && seenOrdersRef.current) {
                    seenOrdersRef.current.add(orderId);
                }
                const name = evt.customerName || evt.order?.shippingAddress?.fullName || "Customer";
                const amount = Number(evt.totalAmount ?? evt.order?.totalAmount ?? 0).toLocaleString();
                const orderTag = orderId ? `#${orderId.substring(0, 8)} • ` : "";
                pushNotification({
                    id: evt.eventId,
                    type: "order",
                    title: "New Order Received!",
                    description: `${orderTag}${name}${evt.city ? ` (${evt.city})` : ""} — Rs. ${amount}`,
                    link: "/dashboard/orders",
                    playSound: true,
                });
            }
        });

        return unsubscribe;
    }, [pushNotification]);

    // When superAdmin logs in, show superAdmin welcome/active alert & sound
    useEffect(() => {
        if (!isSuperAdmin) return;

        let justLoggedInEmail = "";
        try {
            justLoggedInEmail = sessionStorage.getItem(JUST_LOGGED_IN_KEY) || "";
            if (justLoggedInEmail) {
                sessionStorage.removeItem(JUST_LOGGED_IN_KEY);
            }
        } catch {
            justLoggedInEmail = "";
        }

        if (!justLoggedInEmail) return;

        const timer = setTimeout(() => {
            if (!isSuperAdminRef.current) return;
            pushNotification({
                id: `superadmin-login-${Date.now()}`,
                type: "login",
                title: "SuperAdmin Logged In",
                description: `Welcome ${user?.fullName || justLoggedInEmail}! Live order & user alerts are active.`,
                link: "/dashboard/orders",
                playSound: true,
            });
        }, 150);

        return () => clearTimeout(timer);
    }, [isSuperAdmin, user?.fullName, pushNotification]);

    // Live polling for SuperAdmin to catch remote orders & registrations/logins across devices
    useEffect(() => {
        if (!isSuperAdmin) {
            seenOrdersRef.current = null;
            seenUsersRef.current = null;
            return;
        }

        let isMounted = true;

        const pollOrders = async () => {
            const jwt = localStorage.getItem("jwt");
            if (!jwt || !isMounted) return;

            try {
                const res = await axios.get(`${window.api}/api/orders/all`, {
                    headers: { Authorization: `Bearer ${jwt}` },
                });
                if (!isMounted || res.status !== 200) return;

                const orders = Array.isArray(res.data?.orders) ? res.data.orders : [];

                if (seenOrdersRef.current === null) {
                    seenOrdersRef.current = new Set(orders.map((o) => o.id).filter(Boolean));
                    return;
                }

                const newOrders = orders.filter((o) => o.id && !seenOrdersRef.current.has(o.id));
                newOrders.forEach((o) => seenOrdersRef.current.add(o.id));

                newOrders.slice(0, 3).forEach((o) => {
                    const name = o.shippingAddress?.fullName || "Customer";
                    const city = o.shippingAddress?.city;
                    const amount = Number(o.totalAmount || 0).toLocaleString();
                    pushNotification({
                        id: `order-${o.id}`,
                        type: "order",
                        title: "New Order Received!",
                        description: `#${o.id.substring(0, 8)} • ${name}${city ? ` (${city})` : ""} — Rs. ${amount}`,
                        link: "/dashboard/orders",
                        playSound: true,
                    });
                });
            } catch {
                // Fail silently on transient network/auth issues during background polling
            }
        };

        const pollUsers = async () => {
            const jwt = localStorage.getItem("jwt");
            if (!jwt || !isMounted) return;

            try {
                const res = await axios.get(`${window.api}/api/auth/users`, {
                    headers: { Authorization: `Bearer ${jwt}` },
                });
                if (!isMounted || res.status !== 200) return;

                const users = Array.isArray(res.data?.users) ? res.data.users : [];

                if (seenUsersRef.current === null) {
                    seenUsersRef.current = new Map(
                        users.filter((u) => u.uid).map((u) => [u.uid, u.lastLoginAt || ""])
                    );
                    return;
                }

                const newlyRegistered = [];
                const newlyLoggedIn = [];

                users.forEach((u) => {
                    if (!u.uid) return;
                    if (!seenUsersRef.current.has(u.uid)) {
                        seenUsersRef.current.set(u.uid, u.lastLoginAt || "");
                        newlyRegistered.push(u);
                    } else if (u.lastLoginAt && seenUsersRef.current.get(u.uid) !== u.lastLoginAt) {
                        seenUsersRef.current.set(u.uid, u.lastLoginAt);
                        newlyLoggedIn.push(u);
                    }
                });

                newlyRegistered.slice(0, 3).forEach((u) => {
                    pushNotification({
                        id: `reg-${u.uid}`,
                        type: "register",
                        title: "New User Registered!",
                        description: `${u.fullName || "User"} (${u.email || ""}) joined Waqas Royal.`,
                        link: "/dashboard/users",
                        playSound: true,
                    });
                });

                newlyLoggedIn.slice(0, 3).forEach((u) => {
                    pushNotification({
                        id: `login-${u.uid}-${u.lastLoginAt}`,
                        type: "login",
                        title: "User Logged In",
                        description: `${u.fullName || "User"} (${u.email || ""}) just signed in.`,
                        link: "/dashboard/users",
                        playSound: true,
                    });
                });
            } catch {
                // Fail silently during background polling
            }
        };

        pollOrders();
        pollUsers();

        const ordersTimer = setInterval(pollOrders, ORDER_POLL_MS);
        const usersTimer = setInterval(pollUsers, USER_POLL_MS);

        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                pollOrders();
                pollUsers();
            }
        };
        document.addEventListener("visibilitychange", handleVisibility);

        return () => {
            isMounted = false;
            clearInterval(ordersTimer);
            clearInterval(usersTimer);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, [isSuperAdmin, pushNotification]);

    const visibleNotifications = useMemo(
        () => (isSuperAdmin ? notifications : []),
        [isSuperAdmin, notifications]
    );

    const unreadCount = useMemo(
        () => visibleNotifications.filter((item) => !item.read).length,
        [visibleNotifications]
    );

    const value = useMemo(
        () => ({
            notifications: visibleNotifications,
            unreadCount,
            soundEnabled,
            browserPermission,
            toggleSound,
            markAllRead,
            clearNotifications,
            testSound,
            requestBrowserPermission,
            notifyUserLogin,
            notifyUserRegistered,
            notifyOrderCreated,
        }),
        [
            visibleNotifications,
            unreadCount,
            soundEnabled,
            browserPermission,
            toggleSound,
            markAllRead,
            clearNotifications,
            testSound,
            requestBrowserPermission,
            notifyUserLogin,
            notifyUserRegistered,
            notifyOrderCreated,
        ]
    );

    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export default NotificationProvider;
