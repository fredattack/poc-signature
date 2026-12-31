import React from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { Pressable, Text, View } from '@/components/design/native';
import { Icon, type IconName } from '@/components/ui/Icon';
import { t } from '@/i18n';
import type { Fan, Group, GroupKind } from '@/services/cloud/fans';

interface CardRowProps {
  icon: IconName;
  tint?: string;
  title: string;
  text?: string | null;
  onPress?: () => void;
  /** At the end of the row, in place of the arrow. */
  children?: React.ReactNode;
}

/** An outlined row: a coloured square, a title, a line of text. */
export const CardRow = ({
  icon,
  tint = palette.sauge100,
  title,
  text,
  onPress,
  children,
}: CardRowProps) => (
  <View style={styles.card}>
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.open, pressed && styles.pressed]}
      accessibilityRole={onPress && 'button'}
    >
      <View style={[styles.icon, { backgroundColor: tint }]}>
        <Icon name={icon} size={22} weight="bold" color={palette.ink} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {text && (
          <Text style={styles.text} numberOfLines={2}>
            {text}
          </Text>
        )}
      </View>
      {onPress && !children && (
        <Icon
          name="chevron-right"
          size={20}
          weight="bold"
          color={palette.ink}
        />
      )}
    </Pressable>
    {children}
  </View>
);

export const PersonRow = ({
  fan,
  text = fan.city,
  children,
}: {
  fan: Fan;
  text?: string | null;
  children?: React.ReactNode;
}) => {
  const router = useRouter();
  return (
    <CardRow
      icon="user"
      tint={palette.roseClair}
      title={fan.username}
      text={text}
      onPress={() =>
        router.push({ pathname: '/fans/person', params: { id: fan.id } })
      }
    >
      {children}
    </CardRow>
  );
};

export const GROUP_LOOKS: Record<
  GroupKind,
  { icon: IconName; tint: string; label: 'event' | 'star' | 'place' | 'tag' }
> = {
  event: { icon: 'ticket', tint: palette.roseClair, label: 'event' },
  star: { icon: 'star', tint: palette.indigoClair, label: 'star' },
  city: { icon: 'map-pin', tint: palette.menthe, label: 'place' },
  tag: { icon: 'hash', tint: palette.jaune, label: 'tag' },
};

export const groupName = ({ kind, name }: Pick<Group, 'kind' | 'name'>) =>
  kind === 'tag' ? `#${name}` : name;

export const GroupRow = ({ group }: { group: Group }) => {
  const router = useRouter();
  const { icon, tint, label } = GROUP_LOOKS[group.kind];
  return (
    <CardRow
      icon={icon}
      tint={tint}
      title={groupName(group)}
      text={`${t(`fans.${label}`)}. ${t('fans.selfies', { count: group.posts_count })}`}
      onPress={() =>
        router.push({ pathname: '/fans/group', params: { id: group.id } })
      }
    />
  );
};

/** Title of a part of a page. */
export const Heading = ({ children }: { children: string }) => (
  <Text style={styles.heading} accessibilityRole="header">
    {children}
  </Text>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 20,
    borderWidth: 3,
    gap: 10,
    padding: 10,
  },
  heading: {
    color: palette.ink,
    fontFamily: fonts.displayBlack,
    fontSize: 21,
    letterSpacing: -0.6,
    lineHeight: 25,
    marginTop: 6,
  },
  icon: {
    alignItems: 'center',
    borderColor: palette.ink,
    borderRadius: 13,
    borderWidth: 3,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  open: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: 46,
  },
  pressed: {
    opacity: 0.5,
  },
  text: {
    color: palette.sauge800,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 19,
  },
  texts: {
    flex: 1,
  },
  title: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
  },
});
