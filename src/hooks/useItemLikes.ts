import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LikeTargetType, PostItem } from '../types/portfolio';
import {
  fetchItemLikesMap,
  makeLikeKey,
  toggleItemLikeInDb,
} from '../lib/firestoreService';
import { isFirebaseConfigured } from '../lib/firebase';
import { safeLoadJson, safeSaveJson } from '../utils/portfolioLogic';

const LOVED_KEYS_STORAGE = 'fs_portfolio_loved_items';
const LOCAL_COUNTS_STORAGE = 'fs_portfolio_local_like_counts';

export interface ItemLikesApi {
  isLoved: (targetType: LikeTargetType, targetId: string) => boolean;
  getCount: (targetType: LikeTargetType, targetId: string, baseCount?: number) => number;
  toggleLike: (targetType: LikeTargetType, targetId: string, baseCount?: number) => Promise<void>;
}

export function useItemLikes(posts: PostItem[]): ItemLikesApi {
  const [lovedMap, setLovedMap] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    return safeLoadJson<Record<string, boolean>>(window.localStorage, LOVED_KEYS_STORAGE, {});
  });

  const [dbCounts, setDbCounts] = useState<Record<string, number>>(() => {
    if (typeof window === 'undefined' || isFirebaseConfigured) return {};
    return safeLoadJson<Record<string, number>>(window.localStorage, LOCAL_COUNTS_STORAGE, {});
  });

  const [pendingKeys, setPendingKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let cancelled = false;
    fetchItemLikesMap()
      .then((map) => {
        if (!cancelled) setDbCounts(map);
      })
      .catch(() => {
        // Restore graceful local fallback counts if item_likes rules are not yet deployed or offline
        if (!cancelled && typeof window !== 'undefined') {
          const fallback = safeLoadJson<Record<string, number>>(
            window.localStorage,
            LOCAL_COUNTS_STORAGE,
            {}
          );
          if (Object.keys(fallback).length > 0) {
            setDbCounts((prev) => ({ ...fallback, ...prev }));
          }
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistLoved = useCallback((next: Record<string, boolean>) => {
    if (typeof window !== 'undefined') {
      safeSaveJson(window.localStorage, LOVED_KEYS_STORAGE, next);
    }
  }, []);

  const persistLocalCounts = useCallback((next: Record<string, number>) => {
    if (typeof window !== 'undefined' && !isFirebaseConfigured) {
      safeSaveJson(window.localStorage, LOCAL_COUNTS_STORAGE, next);
    }
  }, []);

  const getBaseFromPost = useCallback(
    (targetType: LikeTargetType, targetId: string, explicitBase?: number) => {
      if (typeof explicitBase === 'number' && Number.isFinite(explicitBase)) {
        return Math.max(0, Math.floor(explicitBase));
      }
      if (targetType === 'post') {
        const post = posts.find((p) => p.id === targetId);
        if (post && typeof post.likes === 'number' && Number.isFinite(post.likes)) {
          return Math.max(0, Math.floor(post.likes));
        }
      }
      return 0;
    },
    [posts]
  );

  const isLoved = useCallback(
    (targetType: LikeTargetType, targetId: string) =>
      Boolean(lovedMap[makeLikeKey(targetType, targetId)]),
    [lovedMap]
  );

  const getCount = useCallback(
    (targetType: LikeTargetType, targetId: string, explicitBase?: number) => {
      const key = makeLikeKey(targetType, targetId);
      const base = getBaseFromPost(targetType, targetId, explicitBase);
      if (typeof dbCounts[key] === 'number') {
        return Math.max(0, dbCounts[key]);
      }
      return base;
    },
    [dbCounts, getBaseFromPost]
  );

  const toggleLike = useCallback(
    async (targetType: LikeTargetType, targetId: string, explicitBase?: number) => {
      const key = makeLikeKey(targetType, targetId);
      if (pendingKeys[key]) return;

      const prevLoved = Boolean(lovedMap[key]);
      const nextLoved = !prevLoved;
      const prevCount = getCount(targetType, targetId, explicitBase);
      const optimisticCount = nextLoved ? prevCount + 1 : Math.max(0, prevCount - 1);

      const nextLovedMap = { ...lovedMap };
      if (nextLoved) {
        nextLovedMap[key] = true;
      } else {
        delete nextLovedMap[key];
      }
      setLovedMap(nextLovedMap);
      persistLoved(nextLovedMap);

      setDbCounts((prev) => {
        const next = { ...prev, [key]: optimisticCount };
        persistLocalCounts(next);
        return next;
      });

      if (!isFirebaseConfigured) return;

      setPendingKeys((prev) => ({ ...prev, [key]: true }));
      try {
        const serverCount = await toggleItemLikeInDb(targetType, targetId, nextLoved);
        setDbCounts((prev) => ({ ...prev, [key]: serverCount }));
      } catch {
        // Persist optimistic state locally if offline or rules aren't deployed yet
        if (typeof window !== 'undefined') {
          safeSaveJson(window.localStorage, LOCAL_COUNTS_STORAGE, {
            ...safeLoadJson<Record<string, number>>(window.localStorage, LOCAL_COUNTS_STORAGE, {}),
            [key]: optimisticCount,
          });
        }
      } finally {
        setPendingKeys((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    },
    [lovedMap, pendingKeys, getCount, persistLoved, persistLocalCounts]
  );

  return useMemo(
    () => ({ isLoved, getCount, toggleLike }),
    [isLoved, getCount, toggleLike]
  );
}
