/** A place in the browser that can keep an ID. */
export interface IdStorage {
  id: string;
  label: string;
  /** Returns `null` if the place is empty. */
  read: () => Promise<StoredId | null>;
  /** Absent if the place fills itself and `read` never returns `null`. */
  save?: (id: string) => Promise<void>;
  clear: () => Promise<void>;
}

export interface StoredId {
  value: string;
  /** `false`: the place was empty and has got the ID only now. */
  isReturned: boolean;
}
