import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { catalog } from '@/lib/catalog';
import { expandAlbum } from '@/lib/expandAlbum';

const STORAGE_KEY = '@fwc_tracking/inventory_v1';
const MAX_QTY = 99;

type CountMap = Record<string, number>;

interface StoredPayload {
  catalogVersion: number;
  counts: CountMap;
}

interface InventoryContextValue {
  /** true cuando ya se leyó AsyncStorage al menos una vez (persistencia activa) */
  storageReady: boolean;
  /** alias de storageReady para pantallas que ya usaban el nombre */
  hydrated: boolean;
  counts: CountMap;
  getQuantity: (globalId: string) => number;
  setQuantity: (globalId: string, quantity: number) => void;
  bumpQuantity: (globalId: string, delta: number) => void;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

function buildValidIdSet(): Set<string> {
  return new Set(expandAlbum(catalog).map((r) => r.globalId));
}

const validIds = buildValidIdSet();

function mergeStoredCounts(stored: CountMap | undefined): CountMap {
  const next: CountMap = {};
  for (const id of validIds) {
    const v = stored?.[id];
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
      next[id] = Math.min(MAX_QTY, Math.max(0, Math.floor(v)));
    } else {
      next[id] = 0;
    }
  }
  return next;
}

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const [counts, setCounts] = useState<CountMap>(() => mergeStoredCounts(undefined));
  const [storageReady, setStorageReady] = useState(false);
  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;

    const safety = setTimeout(() => {
      if (!cancelledRef.current) {
        setStorageReady(true);
      }
    }, 2000);

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const merged = raw
          ? mergeStoredCounts((JSON.parse(raw) as Partial<StoredPayload>).counts)
          : mergeStoredCounts(undefined);
        if (!cancelledRef.current) {
          setCounts(merged);
        }
      } catch {
        if (!cancelledRef.current) {
          setCounts(mergeStoredCounts(undefined));
        }
      } finally {
        clearTimeout(safety);
        if (!cancelledRef.current) {
          setStorageReady(true);
        }
      }
    })();

    return () => {
      cancelledRef.current = true;
      clearTimeout(safety);
    };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    const t = setTimeout(() => {
      const slim: CountMap = {};
      for (const id of validIds) {
        const v = counts[id] ?? 0;
        if (v > 0) slim[id] = v;
      }
      const payload: StoredPayload = {
        catalogVersion: catalog.version,
        counts: slim,
      };
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }, 450);
    return () => clearTimeout(t);
  }, [counts, storageReady]);

  const getQuantity = useCallback(
    (globalId: string) => {
      if (!validIds.has(globalId)) return 0;
      return counts[globalId] ?? 0;
    },
    [counts],
  );

  const setQuantity = useCallback((globalId: string, quantity: number) => {
    if (!validIds.has(globalId)) return;
    const q = Math.min(MAX_QTY, Math.max(0, Math.floor(quantity)));
    setCounts((prev) => {
      if ((prev[globalId] ?? 0) === q) return prev;
      return { ...prev, [globalId]: q };
    });
  }, []);

  const bumpQuantity = useCallback((globalId: string, delta: number) => {
    if (!validIds.has(globalId) || delta === 0) return;
    setCounts((prev) => {
      const cur = prev[globalId] ?? 0;
      const q = Math.min(MAX_QTY, Math.max(0, cur + delta));
      if (q === cur) return prev;
      return { ...prev, [globalId]: q };
    });
  }, []);

  const value = useMemo(
    () => ({
      storageReady,
      hydrated: storageReady,
      counts,
      getQuantity,
      setQuantity,
      bumpQuantity,
    }),
    [storageReady, counts, getQuantity, setQuantity, bumpQuantity],
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory(): InventoryContextValue {
  const ctx = useContext(InventoryContext);
  if (!ctx) {
    throw new Error('useInventory debe usarse dentro de InventoryProvider');
  }
  return ctx;
}
