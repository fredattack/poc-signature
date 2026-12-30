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

export interface SignatureLocation {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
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
  capturedAt: Date;
  location?: SignatureLocation;
  placeType?: PlaceType;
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

export interface CanvasPath {
  points: { x: number; y: number }[];
  color: SignatureColor;
}

export interface SignatureCreateInput {
  celebrityName: string;
  signatureImagePath: string;
  signatureColor: SignatureColor;
  backgroundColor?: string;
  location?: SignatureLocation;
}
