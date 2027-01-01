import React from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { Pressable, Text, View } from '@/components/design/native';
import { OutlinedText } from '@/components/design/OutlinedText';
import { useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { Icon, type IconName } from '@/components/ui/Icon';
import { SUPPORT_EMAIL } from '@/constants/app';
import { useFanAction, useFanData } from '@/hooks/useFans';
import { getLanguage, t } from '@/i18n';
import { type CellKey, type Challenge, fansApi } from '@/services/cloud/fans';
import { Loading } from './Message';
import { PlusOnly } from './PlusOnly';
import { PostPicture } from './PostPicture';
import { CardRow } from './Rows';

const ICONS: Record<CellKey, IconName> = {
  singer: 'microphone',
  cyclist: 'bicycle',
  actor: 'film',
  local: 'map-pin',
  any: 'star',
  duo: 'duo',
  comedian: 'wink',
  footballer: 'soccer',
  creator: 'video',
};
const GAP = 8;
const MAX_WIDTH = 400;
const BORDER = 3;

/** The contest texts come from the server, one for each language. */
export const inMyLanguage = (texts: Record<string, string>): string =>
  texts[getLanguage()] ?? texts.en ?? Object.values(texts)[0] ?? '';

/** The bingo of an event: nine cells to fill with one's own selfies. */
export const ChallengeBoard = ({
  id,
  show,
}: {
  id: string;
  show: (text: string) => void;
}) => {
  const { data, error, refetch } = useFanData<Challenge>(`/challenges/${id}`);
  return data ? (
    <Board challenge={data} show={show} />
  ) : (
    <Loading error={error} onRetry={() => void refetch()} />
  );
};

const messageOf = ({ state, prize, is_open }: Challenge): string => {
  if (state === 'won') {
    return prize && SUPPORT_EMAIL
      ? t('fans.wonPrize', { email: SUPPORT_EMAIL })
      : t('fans.wonText');
  }
  if (state === 'checking') {
    return t('fans.lineChecking');
  }
  if (!is_open) {
    return t('fans.ended');
  }
  return state === 'refused' ? t('fans.lineRefused') : t('fans.lineWait');
};

const Board = ({
  challenge,
  show,
}: {
  challenge: Challenge;
  show: (text: string) => void;
}) => {
  const router = useRouter();
  const { textWidth, width, isLying } = useStage();
  const { act, isRunning } = useFanAction(show);
  const { id, prize, state, line, cells } = challenge;
  const canPlay = challenge.is_open && state !== null && state !== 'won';
  const board = Math.min(MAX_WIDTH, (isLying ? textWidth : width) - 40);
  const cell = (board - GAP * 2) / 3;

  const play = () =>
    prize
      ? router.push({ pathname: '/fans/contest', params: { id } })
      : void act(() => fansApi.play(id));

  return (
    <View style={styles.board}>
      {prize && (
        <CardRow
          icon="ticket"
          tint={palette.jaune}
          title={inMyLanguage(prize)}
          text={challenge.group_name}
          onPress={() =>
            router.push({ pathname: '/fans/contest', params: { id } })
          }
        />
      )}
      <OutlinedText
        width={board}
        size={state === 'won' ? 56 : 30}
        outline={state === 'won' ? 8 : 6}
        lines={[
          state === 'won'
            ? { text: t('fans.won'), color: palette.jaune }
            : t('fans.line'),
        ]}
        style={styles.title}
      />
      <View style={[styles.cells, { width: board }]}>
        {cells.map(({ key, post }, position) => (
          <Pressable
            key={key}
            disabled={!canPlay}
            onPress={() =>
              router.push({
                pathname: '/fans/pick',
                params: { id, position: String(position) },
              })
            }
            style={({ pressed }) => [
              styles.cell,
              { height: cell, width: cell },
              state === null && styles.cellOff,
              line?.includes(position) && styles.cellInLine,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canPlay, selected: !!post }}
            accessibilityLabel={
              post ? `${t(`fans.${key}`)}, ${post.star_name}` : t(`fans.${key}`)
            }
          >
            {post ? (
              <>
                <PostPicture
                  post={post}
                  width={cell - BORDER * 2}
                  height={cell - BORDER * 2}
                />
                <View
                  style={[
                    styles.check,
                    post.status !== 'visible' && styles.checkWaiting,
                  ]}
                >
                  <Icon
                    name={post.status === 'visible' ? 'check' : 'eye'}
                    size={16}
                    weight="bold"
                    color={palette.ink}
                  />
                </View>
              </>
            ) : (
              <>
                <Icon
                  name={ICONS[key]}
                  size={30}
                  weight="bold"
                  color={palette.ink}
                />
                <Text
                  style={styles.cellText}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                >
                  {t(`fans.${key}`)}
                </Text>
              </>
            )}
          </Pressable>
        ))}
      </View>
      {state !== null || !challenge.is_open ? (
        <Text style={[text.label, styles.message]}>{messageOf(challenge)}</Text>
      ) : !challenge.is_allowed ? (
        <Text style={[text.label, styles.message]}>{t('fans.adults')}</Text>
      ) : challenge.needs_plus ? (
        <PlusOnly />
      ) : (
        <PillButton
          title={t('fans.play')}
          onPress={play}
          loading={isRunning}
          style={styles.play}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  board: {
    gap: 14,
  },
  cell: {
    alignItems: 'center',
    backgroundColor: palette.creme,
    borderColor: palette.ink,
    borderRadius: 18,
    borderWidth: BORDER,
    gap: 6,
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 0,
  },
  cellInLine: {
    borderColor: palette.rose,
  },
  cellOff: {
    opacity: 0.55,
  },
  cellText: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 14,
    paddingHorizontal: 4,
    textAlign: 'center',
  },
  cells: {
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  check: {
    alignItems: 'center',
    backgroundColor: palette.jaune,
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 3,
    height: 30,
    justifyContent: 'center',
    position: 'absolute',
    right: 4,
    top: 4,
    width: 30,
  },
  checkWaiting: {
    backgroundColor: palette.blanc,
  },
  message: {
    textAlign: 'center',
  },
  play: {
    alignSelf: 'center',
    minWidth: 220,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  title: {
    alignSelf: 'center',
  },
});
