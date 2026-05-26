import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, Switch } from 'react-native';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth.store';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { UserProfile } from '@/types';

export default function ProfileScreen() {
  const { user, signOut } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notificationsOn, setNotificationsOn] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setProfile(data);
          setNotificationsOn(data.notifications_on);
        }
      });
  }, [user]);

  const toggleNotifications = async (val: boolean) => {
    setNotificationsOn(val);
    if (!user) return;
    await supabase
      .from('user_profiles')
      .upsert({ user_id: user.id, notifications_on: val });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>🇮🇹</Text>
          </View>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statNum}>{profile?.streak_days ?? 0}</Text>
            <Text style={styles.statLabel}>🔥 Sequência</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statNum}>{profile?.total_words ?? 0}</Text>
            <Text style={styles.statLabel}>📚 Palavras</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statNum}>{profile?.daily_goal_min ?? 10}</Text>
            <Text style={styles.statLabel}>⏱ Min/dia</Text>
          </Card>
        </View>

        <Card style={styles.settingsCard}>
          <Text style={styles.settingsTitle}>Configurações</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Notificações diárias</Text>
            <Switch
              value={notificationsOn}
              onValueChange={toggleNotifications}
              trackColor={{ true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>
        </Card>

        <Button label="Sair da conta" onPress={signOut} variant="outline" size="lg" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.xxl, alignItems: 'stretch' },
  avatarContainer: { alignItems: 'center', gap: Spacing.sm },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 40 },
  email: { fontSize: FontSize.md, color: Colors.textSecondary },
  statsRow: { flexDirection: 'row', gap: Spacing.sm },
  statCard: { flex: 1, alignItems: 'center', gap: 4 },
  statNum: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center' },
  settingsCard: { gap: Spacing.md },
  settingsTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { fontSize: FontSize.md, color: Colors.text },
});
