import {NATIVE_API_HOST, NATIVE_API_URL} from '@env';

export const API_URL = NATIVE_API_URL.replace(/\/+$/, '');
export const API_HOST = NATIVE_API_HOST;
