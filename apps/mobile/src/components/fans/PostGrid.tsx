import React from 'react';
import { ActivityIndicator, RefreshControl, StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { palette } from '@signature/ui/theme';
import { useBarSpace } from '@/components/design/FloatingBar';
import { useUnit, View } from '@/components/design/native';
import { useStage } from '@/components/design/Screen';
import type { Post } from '@/services/cloud/fans';
import { FanTile } from './FanTile';

const TILE = 190;
const GAP = 14;
const SIDE = 20;

interface PostGridProps {
  posts: Post[];
  /** The page above the selfies; it scrolls with them. */
  header: React.ReactElement;
  /** Under the selfies: what to say when there is none, or a way on. */
  footer?: React.ReactElement | null;
  onEnd?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  isLoadingMore?: boolean;
  onWish?: (post: Post) => void;
  onPress?: (post: Post) => void;
  /** The bar covers the bottom of the main pages only. */
  hasBar?: boolean;
}

/** Selfies in columns, as many as the width allows. */
export const PostGrid = ({
  posts,
  header,
  footer,
  onEnd,
  onRefresh,
  isRefreshing = false,
  isLoadingMore = false,
  onWish,
  onPress,
  hasBar = false,
}: PostGridProps) => {
  const unit = useUnit();
  const { width, left, right, bottom, isLying } = useStage();
  const { height: barSpace } = useBarSpace();
  const start = isLying ? left : SIDE;
  const free = width - start - (isLying ? right : SIDE);
  const columns = Math.max(2, Math.floor((free + GAP) / (TILE + GAP)));
  const tile = (free - GAP * (columns - 1)) / columns;
  return (
    <FlashList
      key={columns}
      data={posts}
      masonry
      numColumns={columns}
      keyExtractor={({ id }) => id}
      extraData={onWish}
      onEndReached={onEnd}
      onEndReachedThreshold={0.6}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh && (
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={palette.ink}
          />
        )
      }
      contentContainerStyle={{
        paddingBottom: (hasBar ? barSpace + 30 : bottom + 20) * unit,
        paddingLeft: (start - GAP / 2) * unit,
        paddingRight: ((isLying ? right : SIDE) - GAP / 2) * unit,
      }}
      ListHeaderComponent={<View style={styles.edge}>{header}</View>}
      ListFooterComponent={
        <View style={styles.edge}>
          {isLoadingMore && <ActivityIndicator color={palette.ink} />}
          {footer}
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.place}>
          <FanTile post={item} width={tile} onWish={onWish} onPress={onPress} />
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  edge: {
    paddingHorizontal: GAP / 2,
  },
  place: {
    paddingBottom: GAP + 4,
    paddingHorizontal: GAP / 2,
  },
});
