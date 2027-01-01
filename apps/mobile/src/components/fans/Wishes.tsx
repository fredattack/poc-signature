import React from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { Pressable, Text, View } from '@/components/design/native';
import { Icon } from '@/components/ui/Icon';
import { useFanData } from '@/hooks/useFans';
import { t } from '@/i18n';
import type { Wish } from '@/services/cloud/fans';

const SHOWN = 4;

/** On the wall: the empty places of the stars seen among the fans. */
export const Wishes = () => {
  const router = useRouter();
  const { data = [] } = useFanData<Wish[]>('/wishes');
  return (
    data.length > 0 && (
      <View style={styles.places}>
        {data.slice(0, SHOWN).map(({ id, star_name, city }, index) => (
          <Pressable
            key={id}
            onPress={() => router.push('/fans/profile')}
            style={[
              styles.place,
              { transform: [{ rotate: index % 2 ? '3deg' : '-3deg' }] },
            ]}
            accessibilityRole="button"
          >
            <Icon name="star" size={28} weight="bold" color={palette.jaune} />
            <Text style={styles.star} numberOfLines={2}>
              {star_name}
            </Text>
            {city && (
              <Text style={styles.city} numberOfLines={2}>
                {t('fans.seenIn', { city })}
              </Text>
            )}
          </Pressable>
        ))}
      </View>
    )
  );
};

const styles = StyleSheet.create({
  city: {
    color: palette.sauge200,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 19,
    textAlign: 'center',
  },
  place: {
    alignItems: 'center',
    borderColor: palette.indigoClair,
    borderRadius: 14,
    borderStyle: 'dashed',
    borderWidth: 3,
    gap: 6,
    justifyContent: 'center',
    minHeight: 150,
    padding: 10,
    width: 150,
  },
  places: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 22,
    justifyContent: 'center',
    marginBottom: 26,
    paddingHorizontal: 18,
  },
  star: {
    color: palette.blanc,
    fontFamily: fonts.displayBlack,
    fontSize: 20,
    letterSpacing: -0.6,
    lineHeight: 23,
    textAlign: 'center',
  },
});
