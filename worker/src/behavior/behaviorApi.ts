/** How many numbers describe one try. The site and the server must agree. */
export const VECTOR_LENGTH = 50;

/** Every number is between -MAX_VALUE and MAX_VALUE. */
export const MAX_VALUE = 3;

/** A request has no more IDs than this. */
export const MAX_OWN_IDS = 100;

/** Body of `POST /api/behavior`. */
export interface BehaviorRequest {
  /**
   * New random ID of the record. The browser makes it and remembers it before
   * sending, so it can delete the record even if the answer gets lost.
   */
  id: string;
  /** 0 means "not measured". */
  vector: number[];
  /** IDs of earlier tries that this browser remembers. */
  ownIds: string[];
}

/**
 * Answer of `POST /api/behavior`. Similarity is from -1 to 1, `null` if there
 * was nothing to compare with.
 */
export interface BehaviorResult {
  /** The most similar earlier try of this browser. */
  own: number | null;
  /** The most similar record of anyone else. */
  others: number | null;
}
