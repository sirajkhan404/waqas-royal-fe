import { createContext, useContext } from "react";

const noop = () => {};

export const NotificationContext = createContext({
    notifications: [],
    unreadCount: 0,
    soundEnabled: true,
    browserPermission: "default",
    toggleSound: noop,
    markAllRead: noop,
    clearNotifications: noop,
    testSound: noop,
    requestBrowserPermission: async () => "default",
    notifyUserLogin: noop,
    notifyUserRegistered: noop,
    notifyOrderCreated: noop,
});

export const useNotifications = () => useContext(NotificationContext);
