import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useRef, useState } from 'react';
import {
  I18nManager,
  NativeModules,
  Platform,
  Pressable,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

import gameHtml from './assets/gameHtml';

const SOLDE_CUBA_BG = '#101E27';
const SAND = '#F2E3C2';
const CORAL = '#E8503A';

// Hold the splash until the game has actually parsed. Without this the splash
// hides as soon as the view mounts and the player sees a dark flash while the
// WebView is still coming up.
SplashScreen.preventAutoHideAsync().catch(() => {});

type SupportedLang = 'en' | 'tr' | 'de';

function normalizeLang(raw: unknown): SupportedLang | null {
  if (!raw) return null;
  const code = String(raw).trim().slice(0, 2).toLowerCase();
  if (code === 'en' || code === 'tr' || code === 'de') return code;
  return null;
}

// Reads the OS language across both New Architecture (TurboModules via
// getConstants()) and Legacy Bridge, with Hermes Intl as a final fallback.
function deviceLanguage(): SupportedLang {
  try {
    if (Platform.OS === 'ios') {
      const settings =
        NativeModules.SettingsManager?.getConstants?.()?.settings ??
        NativeModules.SettingsManager?.settings;
      const candidates: unknown[] = [
        ...(Array.isArray(settings?.AppleLanguages) ? settings.AppleLanguages : []),
        settings?.AppleLocale,
      ];
      for (const item of candidates) {
        const lang = normalizeLang(item);
        if (lang) return lang;
      }
    } else {
      const i18nConsts =
        I18nManager.getConstants?.() ??
        NativeModules.I18nManager?.getConstants?.() ??
        NativeModules.I18nManager;
      const lang = normalizeLang(i18nConsts?.localeIdentifier);
      if (lang) return lang;
    }
  } catch {
    // fall through to Intl
  }
  try {
    const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
    const lang = normalizeLang(intlLocale);
    if (lang) return lang;
  } catch {
    // fall through to default
  }
  return 'en';
}

const FALLBACK_COPY: Record<SupportedLang, { title: string; body: string; retry: string }> = {
  en: {
    title: "Sol de Cuba didn't start",
    body: 'Tap below to reload the island. Your progress is saved.',
    retry: 'Reload',
  },
  tr: {
    title: 'Sol de Cuba başlatılamadı',
    body: 'Adayı yeniden yüklemek için aşağıya dokun. İlerlemen güvende.',
    retry: 'Yeniden Yükle',
  },
  de: {
    title: 'Sol de Cuba konnte nicht starten',
    body: 'Tippe unten, um die Insel neu zu laden. Dein Fortschritt ist gespeichert.',
    retry: 'Neu laden',
  },
};

const LANG = deviceLanguage();
const ANDROID_SAFE_TOP = Platform.OS === 'android' ? Math.ceil(RNStatusBar.currentHeight ?? 0) : 0;
// Runs before the page's own script, which is when the game reads it.
const INJECT_ENV = `window.__LANG__=${JSON.stringify(LANG)};window.__SAFE_TOP__=${ANDROID_SAFE_TOP};true;`;

export default function App() {
  const webViewRef = useRef<WebView<{}>>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const revealApp = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const handleFailure = useCallback(() => {
    setFailed(true);
    revealApp();
  }, [revealApp]);

  const handleTerminate = useCallback(() => {
    // iOS terminates background WKWebView content processes under memory pressure;
    // reload seamlessly since progress lives in localStorage.
    if (webViewRef.current) {
      webViewRef.current.reload();
    } else {
      setReloadKey((k) => k + 1);
    }
  }, []);

  const handleRetry = useCallback(() => {
    setFailed(false);
    setReloadKey((k) => k + 1);
  }, []);

  const copy = FALLBACK_COPY[LANG];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {failed ? (
        <View style={styles.fallback}>
          <Text style={styles.fallbackTitle}>{copy.title}</Text>
          <Text style={styles.fallbackBody}>{copy.body}</Text>
          <Pressable style={styles.retryBtn} onPress={handleRetry}>
            <Text style={styles.retryText}>{copy.retry}</Text>
          </Pressable>
        </View>
      ) : (
        <WebView<{}>
          key={reloadKey}
          ref={webViewRef}
          source={{ html: gameHtml, baseUrl: 'https://soldecuba.app/' }}
          injectedJavaScriptBeforeContentLoaded={INJECT_ENV}
          style={styles.webview}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          allowsBackForwardNavigationGestures={false}
          scrollEnabled={false}
          bounces={false}
          overScrollMode="never"
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          mediaPlaybackRequiresUserAction={false}
          keyboardDisplayRequiresUserAction={false}
          textInteractionEnabled={false}
          decelerationRate="normal"
          pointerEvents="auto"
          onLoadEnd={revealApp}
          onError={handleFailure}
          onRenderProcessGone={handleFailure}
          onContentProcessDidTerminate={handleTerminate}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SOLDE_CUBA_BG,
  },
  webview: {
    flex: 1,
    backgroundColor: SOLDE_CUBA_BG,
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  fallbackTitle: {
    color: SAND,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  fallbackBody: {
    color: SAND,
    opacity: 0.72,
    fontSize: 14,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 8,
    backgroundColor: CORAL,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
