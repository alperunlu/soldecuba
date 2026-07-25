import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

import gameHtml from './assets/gameHtml';

const SOLDE_CUBA_BG = '#101E27';

export default function App() {
  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <WebView
        source={{ html: gameHtml, baseUrl: 'https://soldecuba.app/' }}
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
});