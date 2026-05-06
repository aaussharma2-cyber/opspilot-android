import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView, WebViewNavigation } from 'react-native-webview';

const APP_URL = 'https://opspilot-pqwd.onrender.com/';
const BRAND_BLUE = '#0073ea';

export default function App() {
  const webViewRef = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  const handleBack = useCallback(() => {
    if (canGoBack && webViewRef.current) {
      webViewRef.current.goBack();
      return true;
    }
    return false;
  }, [canGoBack]);

  React.useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', handleBack);
    return () => sub.remove();
  }, [handleBack]);

  const handleNavChange = (state: WebViewNavigation) => {
    setCanGoBack(state.canGoBack);
  };

  const retry = () => {
    setOffline(false);
    setLoading(true);
    webViewRef.current?.reload();
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" backgroundColor={BRAND_BLUE} />

      {offline ? (
        <View style={styles.offlineBox}>
          <Text style={styles.offlineEmoji}>📡</Text>
          <Text style={styles.offlineTitle}>No connection</Text>
          <Text style={styles.offlineMsg}>
            Check your internet connection and try again.
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={retry}>
            <Text style={styles.retryTxt}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <WebView
            ref={webViewRef}
            source={{ uri: APP_URL }}
            style={styles.web}
            onNavigationStateChange={handleNavChange}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setOffline(true);
              setLoading(false);
            }}
            onHttpError={(e) => {
              if (e.nativeEvent.statusCode >= 500) {
                setOffline(true);
                setLoading(false);
              }
            }}
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            pullToRefreshEnabled
            userAgent="OpsPilot-Android/1.0"
          />
          {loading && (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color={BRAND_BLUE} />
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BRAND_BLUE,
  },
  web: {
    flex: 1,
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  offlineBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#ffffff',
  },
  offlineEmoji: {
    fontSize: 56,
    marginBottom: 20,
  },
  offlineTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 10,
  },
  offlineMsg: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },
  retryBtn: {
    backgroundColor: BRAND_BLUE,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
  retryTxt: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
