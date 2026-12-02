import { createRegion } from 'region-react';
import { logout as logoutUser, userRegion } from '@/regions/user';

const authModalOpenedRegion = createRegion<boolean>(false);

export const getUser = userRegion.getValue;
export const useUser = userRegion.useValue;
export const useUserIsAdmin = () => userRegion.useValue(user => user?.role === 'admin');
export const useAuthModalOpened = authModalOpenedRegion.useValue;
export const openLogin = () => authModalOpenedRegion.set(true);
export const closeAuthModal = () => authModalOpenedRegion.set(false);

export const logout = () => logoutUser();
