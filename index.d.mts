declare function naturalSort(a: unknown, b: unknown): number;

declare namespace naturalSort {
  let insensitive: boolean | undefined;
}

export default naturalSort;
