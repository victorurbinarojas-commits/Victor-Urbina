# Guía de Publicación en Apple App Store y Google Play — Fondo Claro

Este proyecto ya cuenta con **Capacitor** configurado (`capacitor.config.ts`) bajo el identificador **`cl.fondoclaro.app`**, además de la estructura de cuentas y suscripciones (`src/services/accountService.ts` y `src/services/billingService.ts`) con botón obligatorio de **Restaurar compras** y acceso gratuito para el creador (`victorurbinarojas@gmail.com`).

## 1. Requisitos previos en tu computador
- **Node.js 20+**
- **Para Android:** Android Studio instalado (Windows, macOS o Linux) + cuenta en **Google Play Console**.
- **Para iPhone / iPad:** Mac con **Xcode** + CocoaPods + cuenta en **Apple Developer Program**.

## 2. Generar los proyectos nativos (una sola vez tras exportar el código)
```bash
npm install
npm run cap:add
```
Esto compila la app en `dist/` y crea las carpetas nativas `ios/` y `android/`.

Cada vez que actualices el código web y quieras pasarlo a las apps móviles:
```bash
npm run cap:sync
```

Para abrir directamente en Xcode o Android Studio:
```bash
npm run cap:ios
npm run cap:android
```

## 3. Suscripciones nativas en App Store y Google Play
Los identificadores de producto definidos en `src/services/billingService.ts` son:
- **Mensual ($6.990 CLP):** `cl.fondoclaro.pro.monthly`
- **Anual ($59.900 CLP):** `cl.fondoclaro.pro.annual`
- **Entitlement:** `pro_gestion_cultural`

Para procesar cobros reales dentro de las tiendas:
1. Crea ambos productos de suscripción en **App Store Connect** y **Google Play Console**.
2. Crea un proyecto gratuito en **RevenueCat**, vincula ambas tiendas e instala `@revenuecat/purchases-capacitor`.
3. Agrega tus llaves públicas en `.env`:
   - `VITE_REVENUECAT_APPLE_KEY`
   - `VITE_REVENUECAT_GOOGLE_KEY`

## 4. Mantener tu Acceso Creador gratuito
- Al guardar tu ficha de cuenta con `victorurbinarojas@gmail.com` (o ingresarlo en **Acceso gratuito de creador** dentro de **Plan**), la app activa automáticamente la modalidad **`creator`** sin costo.
- Si conectas RevenueCat antes de publicar, también puedes otorgar el entitlement **`pro_gestion_cultural`** de forma vitalicia directamente desde el panel de RevenueCat (o generar un código promocional en App Store Connect / Google Play Console) para que funcione automáticamente en cualquier dispositivo nuevo.
