import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card, Input, Button } from '@/components/ui';
import { useTheme, Theme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { signIn, signUp, signInWithGoogle, googleStatusCodes } from '@/services/firebaseService';

export default function AuthScreen() {
  const colors = useTheme();
  const t = useT();
  const styles = createStyles(colors);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const handleAuth = async (mode: 'login' | 'register') => {
    if (!email.trim() || !password) {
      Alert.alert(t('error'), t('authFailed'));
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password);
      }
    } catch (error) {
      console.error('Auth failed:', error);
      Alert.alert(t('error'), t('authFailed'));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleAuth = async () => {
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } catch (error: unknown) {
      const err = error as { message?: string; code?: string };
      if (err?.message === 'CONFIG_MISSING') {
        Alert.alert(t('error'), t('googleConfigMissing'));
      } else if (err?.code === googleStatusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert(t('error'), t('googlePlayServicesMissing'));
      } else if (err?.code === googleStatusCodes.SIGN_IN_CANCELLED) {
        // User cancelled, do not display error
      } else if (err?.code === googleStatusCodes.IN_PROGRESS) {
        // Sign-in already in progress
      } else {
        console.error('Google sign-in error:', error);
        Alert.alert(t('error'), t('googleAuthFailed'));
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <Text style={styles.title}>Keuangan</Text>
        <Text style={styles.subtitle}>{t('loginSubtitle')}</Text>

        <Card style={styles.card}>
          <TouchableOpacity
            style={[
              styles.googleButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: googleBusy || busy ? 0.7 : 1,
              },
            ]}
            onPress={handleGoogleAuth}
            disabled={googleBusy || busy}
            accessibilityRole="button"
            accessibilityLabel={t('signInWithGoogle')}
          >
            {googleBusy ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <Ionicons name="logo-google" size={18} color="#EA4335" style={styles.googleIcon} />
                <Text style={[styles.googleButtonText, { color: colors.text }]}>
                  {t('signInWithGoogle')}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.textMuted }]}>{t('orDivider')}</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          </View>

          <Input
            label={t('emailLabel')}
            value={email}
            onChangeText={setEmail}
            placeholder="email@example.com"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
          />
          <Input
            label={t('passwordLabel')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Button
            title={busy ? t('cloudBusy') : t('login')}
            onPress={() => handleAuth('login')}
            disabled={busy || googleBusy}
            style={styles.button}
          />
          <Button
            title={busy ? t('cloudBusy') : t('register')}
            onPress={() => handleAuth('register')}
            disabled={busy || googleBusy}
            variant="secondary"
            style={styles.button}
          />
        </Card>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.screen,
      justifyContent: 'center',
    },
    center: {
      paddingHorizontal: 24,
    },
    title: {
      fontSize: 40,
      fontWeight: 'bold',
      color: colors.text,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 14,
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: 8,
      marginBottom: 16,
    },
    card: {
      marginTop: 8,
    },
    button: {
      marginTop: 8,
    },
    googleButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14,
      borderWidth: 1,
      minHeight: 48,
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    googleIcon: {
      marginRight: 10,
    },
    googleButtonText: {
      fontSize: 15,
      fontWeight: '600',
    },
    dividerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 16,
    },
    dividerLine: {
      flex: 1,
      height: 1,
    },
    dividerText: {
      paddingHorizontal: 12,
      fontSize: 13,
      fontWeight: '500',
    },
  });
