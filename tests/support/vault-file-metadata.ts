export interface MutableVaultFile {
  path: string;
  stat: {
    mtime: number;
    ctime: number;
    size: number;
  };
}

export function makeVaultFile(path: string, mtime = 1): MutableVaultFile {
  return {
    path,
    stat: {
      mtime,
      ctime: mtime,
      size: 0
    }
  };
}
