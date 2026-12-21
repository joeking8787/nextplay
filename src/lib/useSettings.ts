import { loadSettings, type Settings } from './settings';
import { useAsync } from './useAsync';

export function useSettings(): Settings | undefined {
  return useAsync(loadSettings)[0];
}
