import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

const SOLDE_CUBA_BG = '#101E27';

export default function App() {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const asset = Asset.fromModule(require('./assets/game.html'));
        await asset.downloadAsync();
        if (!asset.localUri) {
          throw new Error('Asset not downloaded');
        }
        const content = await FileSystem.readAsStringAsync(asset.localUri);
        setHtml(content);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
  }, []);

  if (error) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#E8503A" />
      </SafeAreaView>
    );
  }

  if (!html) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#FFC847" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <WebView
        source={{ html, baseUrl: 'about:blank' }}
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
      />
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
  center: {
    flex: 1,
    backgroundColor: SOLDE_CUBA_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
});