import React from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { RoundButton } from '@/components/design/Buttons';
import { Pressable, Text, View } from '@/components/design/native';
import { Sticker } from '@/components/design/Pieces';
import { t } from '@/i18n';
import type { Post } from '@/services/cloud/fans';
import { PostPicture } from './PostPicture';

const BORDER = 3;
/** A very long picture must not push the others out of the screen. */
const SHAPE = { min: 1, max: 1.4 };

interface FanTileProps {
  post: Post;
  width: number;
  /** Adds the star to the wishes, or removes it. */
  onWish?: (post: Post) => void;
  onPress?: (post: Post) => void;
}

const stickerOf = ({ is_mine, status }: Post) => {
  if (!is_mine) {
    return null;
  }
  return {
    pending: t('fans.checking'),
    visible: t('fans.me'),
    hidden: t('fans.removed'),
  }[status];
};

/** A selfie of the feed: who, where, and with which star. */
export const FanTile = ({ post, width, onWish, onPress }: FanTileProps) => {
  const router = useRouter();
  const inside = width - BORDER * 2;
  const shape = Math.min(
    SHAPE.max,
    Math.max(SHAPE.min, post.image_height / post.image_width)
  );
  const sticker = stickerOf(post);
  const { username, city } = post.fan;
  return (
    <View style={{ width }}>
      <Pressable
        onPress={() =>
          onPress
            ? onPress(post)
            : router.push({ pathname: '/fans/post', params: { id: post.id } })
        }
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={t('fans.open', {
          name: username,
          star: post.star_name,
        })}
      >
        <View
          style={[styles.picture, post.status === 'hidden' && styles.hidden]}
        >
          <PostPicture post={post} width={inside} height={inside * shape} />
        </View>
        <View style={styles.texts}>
          <Text style={styles.name} numberOfLines={1}>
            {username}
            {(post.city ?? city) && `, ${post.city ?? city}`}
          </Text>
          <Text style={styles.star} numberOfLines={2}>
            {t('fans.with', { star: post.star_name })}
          </Text>
        </View>
      </Pressable>
      {sticker && (
        <Sticker
          size={14}
          background={palette.jaune}
          tilt={-5}
          style={styles.sticker}
        >
          {sticker}
        </Sticker>
      )}
      {onWish && !post.is_mine && (
        <RoundButton
          icon={post.is_wished ? 'check' : 'plus'}
          label={`${t(post.is_wished ? 'fans.wanted' : 'fans.want')}, ${post.star_name}`}
          color={post.is_wished ? palette.ink : palette.blanc}
          background={post.is_wished ? palette.jaune : palette.rose}
          onPress={() => onWish(post)}
          style={styles.wish}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 22,
    borderWidth: BORDER,
    overflow: 'hidden',
  },
  hidden: {
    opacity: 0.35,
  },
  name: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  picture: {
    backgroundColor: palette.sauge100,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  star: {
    color: palette.sauge800,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 19,
  },
  sticker: {
    left: -6,
    position: 'absolute',
    top: -10,
  },
  texts: {
    paddingBottom: 10,
    paddingHorizontal: 11,
    paddingTop: 8,
  },
  wish: {
    borderColor: palette.ink,
    borderWidth: 3,
    position: 'absolute',
    right: 5,
    top: 5,
  },
});
