// What the other fans publish: their selfies, walls, groups and challenges

import { api } from './api';

export interface Fan {
  id: string;
  username: string;
  city: string | null;
}

export interface MyFan extends Fan {
  instagram: string | null;
  tiktok: string | null;
  facebook: string | null;
  is_minor: boolean;
  is_searchable: boolean;
  audience: 'everyone' | 'accepted';
  invite_code: string;
  has_accepted_rules: boolean;
  rules_version: number;
  is_suspended: boolean;
  pending_requests: number;
  unread_notices: number;
}

/** Another fan, and where the requests between both walls are. */
export interface Person extends Fan {
  instagram: string | null;
  tiktok: string | null;
  facebook: string | null;
  access: 'none' | 'asked' | 'accepted';
  asks_me: boolean;
  sees_me: boolean;
  posts_count: number;
  stars_count: number;
}

export interface Post {
  id: string;
  fan: Fan;
  is_mine: boolean;
  status: 'pending' | 'visible' | 'hidden';
  star_name: string;
  city: string | null;
  groups: { id: string; kind: GroupKind; name: string }[];
  star_group_id: string | null;
  phrase: string | null;
  image_width: number;
  image_height: number;
  claps_count: number;
  is_clapped: boolean;
  is_wished: boolean;
  published_at: string | null;
}

export interface Page<T> {
  data: T[];
  meta?: { next_cursor?: string | null };
}

export interface Wish {
  id: string;
  star_name: string;
  city: string | null;
}

export type GroupKind = 'event' | 'star' | 'city' | 'tag';

export interface Group {
  id: string;
  kind: GroupKind;
  name: string;
  city: string | null;
  starts_on: string | null;
  ends_on: string | null;
  posts_count: number;
  members_count: number;
  is_member: boolean;
  /** An event takes selfies around its days only. */
  takes_posts: boolean;
  challenge_id: string | null;
}

export interface GroupDetail extends Group {
  signing_now: { star_name: string; posts_count: number }[];
  cities: { name: string; posts_count: number }[];
  top_fans: { fan: Fan; is_me: boolean; stars_count: number }[];
}

export interface GroupLists {
  events: Group[];
  mine: Group[];
  popular: Group[];
}

export interface Access {
  requests: Fan[];
  viewers: Fan[];
  walls: Fan[];
  asked: Fan[];
}

export const CELL_KEYS = [
  'singer',
  'cyclist',
  'actor',
  'local',
  'any',
  'duo',
  'comedian',
  'footballer',
  'creator',
] as const;
export type CellKey = (typeof CELL_KEYS)[number];

export interface Challenge {
  id: string;
  group_id: string;
  group_name: string;
  ends_on: string | null;
  is_open: boolean;
  prize: Record<string, string> | null;
  rules: Record<string, string> | null;
  is_allowed: boolean;
  state: 'playing' | 'checking' | 'won' | 'refused' | null;
  line: number[] | null;
  cells: { key: CellKey; post: Post | null }[];
}

export const REPORT_REASONS = [
  'its_me',
  'fake',
  'insult',
  'sexual',
  'danger',
  'impersonation',
  'other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export interface FanNotice {
  id: string;
  kind:
    | 'approved'
    | 'hidden'
    | 'removed'
    | 'restored'
    | 'suspended'
    | 'reinstated'
    | 'report_followed'
    | 'report_closed'
    | 'challenge_won'
    | 'challenge_refused'
    | 'group_closed';
  reason: ReportReason | 'appeal' | null;
  subject: string | null;
  is_read: boolean;
  can_be_contested: boolean;
  is_contested: boolean;
  created_at: string;
}

export type ReportTarget = 'post_id' | 'profile_id' | 'group_id';

type Method = 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const get = async <T>(path: string): Promise<T> =>
  (await api.request<{ data: T }>(`/fans${path}`)).data;

const send = async <T>(
  method: Method,
  path: string,
  body?: object
): Promise<T> =>
  (await api.request<{ data: T }>(`/fans${path}`, { method, body })).data;

/** For the answers without a content, which are not JSON. */
const run = (method: Method, path: string): Promise<void> =>
  api.run(`/fans${path}`, method);

export const fansApi = {
  get,
  page: <T>(path: string, cursor: string | null): Promise<Page<T>> =>
    api.request<Page<T>>(
      `/fans${path}${cursor ? `${path.includes('?') ? '&' : '?'}cursor=${encodeURIComponent(cursor)}` : ''}`
    ),
  pictureOf: (postId: string) => api.imageSource(`/fans/posts/${postId}/image`),

  me: () => get<MyFan>('/profile'),
  join: (body: { username: string; birth_date: string; city?: string }) =>
    send<MyFan>('POST', '/profile', body),
  updateMe: (
    body: Partial<
      Pick<
        MyFan,
        | 'city'
        | 'instagram'
        | 'tiktok'
        | 'facebook'
        | 'is_searchable'
        | 'audience'
      >
    >
  ) => send<MyFan>('PATCH', '/profile', body),
  /** The profile and the posts; the selfies stay on the wall. */
  erase: () => run('DELETE', '/profile'),
  acceptRules: (version: number) => send<MyFan>('POST', '/rules', { version }),
  renewCode: () => send<MyFan>('POST', '/profile/invite-code'),

  publish: (body: {
    signature_id: string;
    star_name: string;
    city?: string;
    phrase?: string;
    group_ids?: string[];
  }) => send<Post>('POST', '/posts', body),
  withdraw: (id: string) => run('DELETE', `/posts/${id}`),
  clap: (id: string, isClapped: boolean) =>
    run(isClapped ? 'PUT' : 'DELETE', `/posts/${id}/clap`),
  wish: (postId: string) => send<Wish>('POST', `/posts/${postId}/wish`),
  forgetWish: (id: string) => run('DELETE', `/wishes/${id}`),

  report: (
    body: Partial<Record<ReportTarget, string>> & {
      reason: ReportReason;
      details?: string;
    }
  ) => send<{ is_hidden: boolean }>('POST', '/reports', body),
  block: (id: string) => run('PUT', `/blocks/${id}`),
  unblock: (id: string) => run('DELETE', `/blocks/${id}`),
  contest: (id: string, details: string) =>
    send<FanNotice>('POST', `/notices/${id}/contest`, { details }),

  askAccess: (id: string) => send<Person>('PUT', `/people/${id}/access`),
  leaveWall: (id: string) => run('DELETE', `/people/${id}/access`),
  acceptFan: (id: string) => run('PUT', `/access/${id}`),
  refuseFan: (id: string) => run('DELETE', `/access/${id}`),

  createTag: (name: string) => send<Group>('POST', '/groups', { name }),
  follow: (id: string, isFollowed: boolean) =>
    run(isFollowed ? 'PUT' : 'DELETE', `/groups/${id}/membership`),

  play: (id: string) =>
    send<Challenge>('PUT', `/challenges/${id}/entry`, { accepts_rules: true }),
  fillCell: (id: string, position: number, postId: string) =>
    send<Challenge>('PUT', `/challenges/${id}/cells/${position}`, {
      post_id: postId,
    }),
  clearCell: (id: string, position: number) =>
    send<Challenge>('DELETE', `/challenges/${id}/cells/${position}`),
};
