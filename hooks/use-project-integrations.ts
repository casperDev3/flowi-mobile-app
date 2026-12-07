/**
 * hooks/use-project-integrations.ts — projectId → `summary.integration`
 * (worksection-2way §M1) з кешу `workspace_projects` (`GET /projects/`), живо.
 *
 * Той самий патерн, що й `use-project-roles.ts`: читає сховище напряму, без
 * імпорту `store/project-sync` (там важкий граф і чимало тестів мокають його
 * частково). Офлайн — останнє відоме зведення, тож бейдж, опції
 * відображення й `wsEditors` працюють без мережі.
 */
import { useEffect, useState } from 'react';

import { loadData, subscribeToStorage } from '@/store/storage';
import { summariesByProject, type ProjectIntegrationSummary } from '@/utils/integrationDisplay';

const WORKSPACE_PROJECTS_KEY = 'workspace_projects';

export type ProjectIntegrationMap = Readonly<Record<string, ProjectIntegrationSummary>>;

let lastKnown: ProjectIntegrationMap = {};

export function useProjectIntegrations(): ProjectIntegrationMap {
  const [map, setMap] = useState<ProjectIntegrationMap>(lastKnown);
  useEffect(() => {
    let mounted = true;
    const read = () => {
      void Promise.resolve(loadData<{ id: string; integration?: ProjectIntegrationSummary | null }[]>(WORKSPACE_PROJECTS_KEY, []))
        .then(list => {
          lastKnown = summariesByProject(list);
          if (mounted) setMap(lastKnown);
        })
        .catch(e => { if (__DEV__) console.warn('[integrations] зведення проєктів не прочиталось:', e); });
    };
    read();
    // Частковий мок сховища в тестах екранів може не мати підписки — тоді
    // лише одноразове читання.
    const unsubscribe = typeof subscribeToStorage === 'function'
      ? subscribeToStorage(key => { if (key === WORKSPACE_PROJECTS_KEY) read(); })
      : () => {};
    return () => { mounted = false; unsubscribe(); };
  }, []);
  return map;
}
