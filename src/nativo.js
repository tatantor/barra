// Puente con las funciones del teléfono. Se empaqueta con: npm run nativo
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { SocialLogin } from '@capgo/capacitor-social-login';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { App } from '@capacitor/app';
if (Capacitor.isNativePlatform()) window.Nativo = { plataforma: Capacitor.getPlatform(), LocalNotifications, SocialLogin, Filesystem, Directory, Encoding, Share, App };
