import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, TouchableOpacity, Image, ScrollView, Alert } from 'react-native';
import { colors } from './src/theme';
import { supabase } from './src/lib/supabase';
import { get, post } from './src/lib/backend';
import missionsLocal from './src/data/missions.json';
import * as AdMob from 'expo-ads-admob';
import { requestPermissionsAsync, scheduleSample } from './src/lib/notifications';

type Mission = {
  id?: string;
  branch: string;
  title: string;
  description: string;
  rarity: 'common'|'uncommon'|'rare'|'legendary';
  premium?: boolean;
  unlock_predicate?: any;
};

const Stack = createNativeStackNavigator();

function Badge({ children }: any) {
  return <View style={{ backgroundColor: colors.sky, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}><Text>{children}</Text></View>
}

function Button({ title, onPress, style }: any) {
  return <TouchableOpacity onPress={onPress} style={[{ backgroundColor: colors.primary, padding: 12, borderRadius: 12, alignItems: 'center' }, style]}>
    <Text style={{ color: 'white', fontWeight: 'bold' }}>{title}</Text>
  </TouchableOpacity>;
}

function AvatarStrip() {
  const items = Array.from({ length: 10 }, (_, i) => i + 1);
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
    {items.map(i => (
      <Image key={i} source={require(`./assets/avatars/avatar_${i}.svg` as any)} style={{ width: 80, height: 80, marginRight: 8 }} />
    ))}
  </ScrollView>
}

function SkillTreeScreen({ navigation }: any) {
  const [profile, setProfile] = useState<any>(null);
  const [missions, setMissions] = useState<Mission[]>(missionsLocal as any);
  const [adsReady, setAdsReady] = useState(false);

  useEffect(() => {
    requestPermissionsAsync();
    AdMob.setAdUnitID(AdMob.TestIds.Banner);
    setAdsReady(true);
  }, []);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        const { data, error } = await supabase.auth.signInWithOtp({ email: `demo_${Date.now()}@charisma.local` });
        if (error) console.warn(error.message);
      }
      const u = (await supabase.auth.getUser()).data.user;
      if (!u) return;
      await post('/users/ensure-profile', { userId: u.id, email: u.email });
      const prof = await fetchProfile(u.id);
      setProfile(prof);
      try {
        const m = await get('/missions/list');
        setMissions(m.missions);
      } catch {}
    })();
  }, []);

  async function fetchProfile(id: string) {
    const res = await get(`/users/${id}`);
    return res.profile;
  }

  function MissionNode({ m }: { m: Mission }) {
    const locked = m.premium && !profile?.is_premium;
    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('Mission', { mission: m, isPremiumLocked: locked, isPremium: profile?.is_premium })}
        style={{
          padding: 12,
          borderRadius: 16,
          backgroundColor: locked ? '#E5E7EB' : 'white',
          borderWidth: 1,
          borderColor: '#D1D5DB',
          marginBottom: 10
        }}
      >
        <Text style={{ fontWeight: 'bold', color: colors.text }}>{m.title} {m.premium ? '👑' : ''}</Text>
        <Text style={{ color: '#475569' }}>{m.description}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          <Badge>{m.branch}</Badge>
          <Badge>{m.rarity}</Badge>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.sky }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text }}>Your Skill Tree</Text>
      <Text style={{ color: '#334155', marginBottom: 8 }}>Fast wins first. Unlock branches as you complete missions.</Text>

      <AvatarStrip />

      {missions.map((m, idx) => <MissionNode key={idx} m={m} />)}

      {!profile?.is_premium && adsReady ? (
        <AdMob.AdMobBanner bannerSize="smartBannerPortrait" servePersonalizedAds={false} />
      ) : null}

      <View style={{ height: 20 }} />
      <Button title={profile?.is_premium ? 'Premium Active' : 'Upgrade to Premium'} onPress={() => navigation.navigate('Premium')} />
      <View style={{ height: 12 }} />
      <Button title="Schedule sample notification" onPress={scheduleSample} style={{ backgroundColor: colors.secondary }} />
    </ScrollView>
  );
}

function MissionScreen({ route }: any) {
  const { mission, isPremiumLocked, isPremium } = route.params;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.white }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>{mission.title} {mission.premium ? '👑' : ''}</Text>
      <Text style={{ color: '#334155', marginVertical: 10 }}>{mission.description}</Text>
      {isPremiumLocked ? (
        <Text style={{ color: colors.gold, fontWeight: '600' }}>This is premium. Upgrade to unlock.</Text>
      ) : (
        <Text>Try this in real life, then log completion below.</Text>
      )}
    </ScrollView>
  );
}

function PremiumScreen() {
  const [state, setState] = useState<'idle'|'upgrading'|'done'>('idle');
  async function upgrade() {
    setState('upgrading');
    const u = (await supabase.auth.getUser()).data.user;
    if (!u) return;
    await post('/users/set-premium', { userId: u.id, isPremium: true });
    setState('done');
  }
  return (
    <View style={{ flex: 1, backgroundColor: colors.sky, padding: 16 }}>
      <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text }}>Go Premium 👑</Text>
      <Text style={{ marginVertical: 8 }}>€4.99 per month. Full access to all missions, avatars, and exclusive content.</Text>
      <View style={{ backgroundColor: 'white', padding: 16, borderRadius: 16, marginVertical: 12 }}>
        <Text>• All premium missions</Text>
        <Text>• Avatar evolutions</Text>
        <Text>• More gems rewards</Text>
      </View>
      <Button title={state==='idle' ? 'Activate Premium' : state==='upgrading' ? 'Activating...' : 'Premium Activated'} onPress={upgrade} />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Tree" component={SkillTreeScreen} options={{ title: 'Charisma' }} />
        <Stack.Screen name="Mission" component={MissionScreen} options={{ title: 'Mission' }} />
        <Stack.Screen name="Premium" component={PremiumScreen} options={{ title: 'Premium' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
