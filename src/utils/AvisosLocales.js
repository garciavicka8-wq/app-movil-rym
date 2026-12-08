import notifee, {AndroidImportance, EventType} from '@notifee/react-native';
import {createNavigationContainerRef} from '@react-navigation/native';
import {APP_NAVIGATION} from '../constants';

/**
 * Notificación local para los avisos que llegan por Pusher (sesión 146).
 *
 * El aviso sigue igual que antes (fila en la campana + contador); además, se
 * muestra en la barra del teléfono y al tocarlo abre la pantalla que corresponde:
 * Soporte → Mis solicitudes con la solicitud (data.solicitudId), o la lista de
 * Notificaciones para los demás avisos.
 *
 * Solo funciona mientras la app está viva (Pusher es un WebSocket): con la app
 * cerrada no sale nada, pero el aviso queda en la campana como siempre.
 */

const CANAL = 'avisos';

export const navigationRef = createNavigationContainerRef();

// Toque que llegó antes de que la navegación estuviera lista (app abriéndose).
let pendiente = null;

export async function prepararAvisos() {
  await notifee.requestPermission(); // Android 13+: pide POST_NOTIFICATIONS una vez
  await notifee.createChannel({
    id: CANAL,
    name: 'Avisos',
    importance: AndroidImportance.HIGH,
  });
}

/** `aviso` = lo que manda el evento de Pusher: {title, message, data?}. */
export async function mostrarAviso(aviso) {
  const data = {};
  // notifee solo acepta strings en data
  Object.entries(aviso?.data || {}).forEach(([k, v]) => {
    if (v !== null && v !== undefined) {
      data[k] = String(v);
    }
  });

  try {
    await notifee.displayNotification({
      title: aviso?.title || 'Notificación',
      body: aviso?.message || '',
      data,
      android: {
        channelId: CANAL,
        smallIcon: 'ic_launcher',
        pressAction: {id: 'default', launchActivity: 'default'},
      },
    });
  } catch (e) {
    console.warn('[AvisosLocales] no se pudo mostrar:', e?.message);
  }
}

/** A dónde lleva un aviso según su data (del evento o de la fila de la campana). */
export function destinoDeAviso(data) {
  const solicitudId = Number(data?.solicitudId);
  if (solicitudId) {
    return {
      pantalla: APP_NAVIGATION.SCREENS.SOPORTE_HISTORIAL,
      params: {solicitudId, t: Date.now()},
    };
  }
  return {pantalla: APP_NAVIGATION.SCREENS.NOTIFICACIONES, params: undefined};
}

function navegar(data) {
  if (!navigationRef.isReady()) {
    pendiente = data;
    return;
  }
  const {pantalla, params} = destinoDeAviso(data);
  try {
    navigationRef.navigate(pantalla, params);
  } catch (e) {
    // Sin sesión la pantalla no existe en el stack: se ignora
    console.warn('[AvisosLocales] no se pudo navegar:', e?.message);
  }
}

/** Llamar cuando la navegación esté lista (NavigationContainer onReady) o al volver a la app. */
export function atenderPendiente() {
  if (pendiente && navigationRef.isReady()) {
    const data = pendiente;
    pendiente = null;
    navegar(data);
  }
}

/** index.js: toques con la app en segundo plano. */
export function registrarEventosSegundoPlano() {
  notifee.onBackgroundEvent(async ({type, detail}) => {
    if (type === EventType.PRESS) {
      pendiente = detail.notification?.data || {};
    }
  });
}

/** App.js: toques con la app en primer plano y la notificación que abrió la app. Devuelve el unsubscribe. */
export function escucharToques() {
  notifee.getInitialNotification().then(inicial => {
    if (inicial) {
      navegar(inicial.notification?.data || {});
    }
  });

  return notifee.onForegroundEvent(({type, detail}) => {
    if (type === EventType.PRESS) {
      navegar(detail.notification?.data || {});
    }
  });
}
