import { carburetorToken } from '@react-carburetor/core';
import { SettingsStore } from './SettingsStore.ts';

export const settingsToken = carburetorToken(() => new SettingsStore(), 'settings');
