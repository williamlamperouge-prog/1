import { useEffect, useState } from 'react';
import { loadCardOrder, subscribeCardOrder } from '../utils/cardOrder';

/**
 * Subscribes to persisted section/category ordering for a given orderKey.
 * Eliminates duplicate loadCardOrder + subscribeCardOrder effects across views.
 */
export function usePersistedSectionOrder(orderKey: string): [
  string[],
  React.Dispatch<React.SetStateAction<string[]>>,
] {
  const [order, setOrder] = useState<string[]>(() => loadCardOrder(orderKey));

  useEffect(() => {
    setOrder(loadCardOrder(orderKey));
    return subscribeCardOrder((changedKey) => {
      if (changedKey === orderKey) {
        setOrder(loadCardOrder(orderKey));
      }
    });
  }, [orderKey]);

  return [order, setOrder];
}
