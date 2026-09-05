import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useState } from 'react';
import { NativeModules, Platform, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

import gameHtml from './assets/gameHtml';

const SOLDE_CUBA_BG = '#101E27';
const SAND = '#F2E3C2';

// Hold the splash until the game has actually parsed. Without this the splash
// hides as soon as the view mounts and the player sees a dark flash while the
// WebView is still coming up.
SplashScreen.preventAutoHideAsync().catch(() => {});

// The game reads window.__LANG__. It cannot work this out for itself: inside a
// WKWebView navigator.language reports the APP's resolved localisation, not the
// device language, so a Turkish phone would read as "en". Ask the OS instead.
function deviceLanguage(): string {
  try {
    if (Platform.OS === 'ios') {
      const s = NativeModules.SettingsManager?.settings;
      const raw = s?.AppleLocale || s?.AppleLanguages?.[0];
      if (raw) return String(raw).slice(0, 2).toLowerCase();
    } else {
      const raw = NativeModules.I18nManager?.localeIdentifier;
      if (raw) return String(raw).slice(0, 2).toLowerCase();
    }
  } catch {
    // fall through to the default
  }
  return 'en';
}

const LANG = deviceLanguage();
// Runs before the page's own script, which is when the game reads it.
const INJECT_LANG = `window.__LANG__=${JSON.stringify(LANG)};true;`;

export default function App() {
  const [failed, setFailed] = useState(false);

  const revealApp = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const handleFailure = useCallback(() => {
    setFailed(true);
    revealApp();
  }, [revealApp]);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      {failed ? (
        <View style={styles.fallback}>
          <Text style={styles.fallbackTitle}>Sol de Cuba didn't start</Text>
          <Text style={styles.fallbackBody}>
            Close the app and open it again. Your progress is saved.
          </Text>
        </View>
      ) : (
        <WebView
          source={{ html: gameHtml, baseUrl: 'https://soldecuba.app/' }}
          injectedJavaScriptBeforeContentLoaded={INJECT_LANG}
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
        />
      )}
    </SafeAreaView>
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
    gap: 10,
  },
  fallbackTitle: {
    color: SAND,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  fallbackBody: {
    color: SAND,
    opacity: 0.7,
    fontSize: 14,
    textAlign: 'center',
  },
});
