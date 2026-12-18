import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';

import { Button } from '@/components/shared/ui/button';
import { TextField } from '@/components/shared/ui/text-field';
import { authClient } from '@/lib/shared/auth-client';
import { AuthShell } from '@/components/shared/auth/auth-shell';
import { MIN_PASSWORD } from '@/components/shared/auth/validation';

/** Opened from the reset email: odynowpartner://reset-password?token=… */
export default function ResetPasswordScreen() {
  const { token, error: linkError } = useLocalSearchParams<{ token?: string; error?: string }>();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const mismatch = confirm.length > 0 && confirm !== password;
  const valid = !!token && password.length >= MIN_PASSWORD && confirm === password;

  const submit = async () => {
    if (!token) return;
    setLoading(true);
    const { error } = await authClient.resetPassword({ newPassword: password, token });
    setLoading(false);
    if (error) return toast.error(error.message ?? 'Could not reset your password');
    toast.success('Password changed', { description: 'Log in with your new password.' });
    router.replace('/login');
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle={token && !linkError ? 'Choose a password you don’t use elsewhere.' : 'This link has expired. Ask for a new one.'}
      footer={
        token && !linkError ? (
          <Button label="Save password" onPress={submit} disabled={!valid} loading={loading} />
        ) : (
          <Button label="Send a new link" onPress={() => router.replace('/forgot-password')} />
        )
      }
    >
      {token && !linkError ? (
        <>
          <TextField
            label="New password"
            placeholder={`At least ${MIN_PASSWORD} characters`}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType="newPassword"
            autoComplete="new-password"
            autoFocus
          />
          <TextField label="Confirm password" value={confirm} onChangeText={setConfirm} secureTextEntry error={mismatch ? 'Passwords don’t match' : undefined} />
        </>
      ) : null}
    </AuthShell>
  );
}
