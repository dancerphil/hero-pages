import { createRegion } from 'region-react';

interface Preferences {
    province?: string;
}

const preferencesRegion = createRegion<Preferences>(
    {},
    { withLocalStorageKey: 'chat-preferences' },
);

export const getPreferences = preferencesRegion.getValue;

export const setPreferences = (preferences: Partial<Preferences>) =>
    preferencesRegion.set(current => ({ ...current, ...preferences }));
