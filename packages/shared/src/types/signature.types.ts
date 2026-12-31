// Signature entity types

export enum SignatureColor {
  Black = 'black',
  Blue = 'blue',
  Red = 'red',
  White = 'white',
  SageGreen = 'sage_green',
  Violet = 'violet',
  Pink = 'pink',
}

/** Kind of place where the star signed. */
export type PlaceType = 'concert' | 'stadium' | 'convention' | 'other';

export enum SyncStatus {
  Pending = 'pending',
  Synced = 'synced',
  Failed = 'failed',
}

export enum SignatureStatus {
  Active = 'active',
  SoftDeleted = 'soft_deleted',
  PermanentlyDeleted = 'permanently_deleted',
}

/** Never the exact position: only what is shown. */
export interface SignatureLocation {
  city: string;
  country: string;
}

export interface Signature {
  id: string;
  /** The account whose cloud has a copy. */
  userId?: string;
  celebrityName: string;
  signatureImagePath: string;
  signatureColor: SignatureColor;
  backgroundColor?: string;
  paths?: CanvasPath[];
  /** Coordinate space of `paths`. Missing on signatures saved before it existed. */
  canvasSize?: CanvasSize;
  /** The photo that was signed, untouched. Missing when nothing was photographed. */
  photoPath?: string;
  /** Changes made after the signature. `paths` and the photo stay as signed. */
  edit?: SignatureEdit;
  capturedAt: Date;
  location?: SignatureLocation;
  placeType?: PlaceType;
  /** The meeting in one sentence, by the fan. */
  memory?: string;
  /** Without an account, the signature is erased after this date. */
  keepUntil?: Date;
  syncStatus: SyncStatus;
  /** `updated_at` of the copy in the cloud this one is equal to. */
  cloudVersion?: string;
  deletedAt?: Date;
  status: SignatureStatus;
}

export interface SignatureFormData {
  celebrityName: string;
  signatureColor: SignatureColor;
  captureLocation: boolean;
}

export interface CanvasSize {
  width: number;
  height: number;
}

/** Where a layer was moved, from its first place, and how much it was enlarged. */
export interface Placement {
  /** In the units of `canvasSize`. */
  x: number;
  y: number;
  scale: number;
}

export interface SignatureEdit {
  color: SignatureColor;
  strokes: Placement;
  /** At scale 1 the photo fills the picture, which turns with it. */
  photo: Placement;
  /** Quarter turns of the photo, clockwise, from 0 to 3. */
  turns: number;
}

export interface CanvasPoint {
  x: number;
  y: number;
  /** Milliseconds since the first point of the signature. Missing on the oldest. */
  t?: number;
}

export interface CanvasPath {
  points: CanvasPoint[];
  color: SignatureColor;
}

export interface SignatureCreateInput {
  celebrityName: string;
  signatureImagePath: string;
  signatureColor: SignatureColor;
  backgroundColor?: string;
  location?: SignatureLocation;
}
