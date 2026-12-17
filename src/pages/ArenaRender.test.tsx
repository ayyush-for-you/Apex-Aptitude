import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppStateProvider } from '../context/AppStateContext';
import { MOCK_SETS } from '../data/sets';
import { resetAllData } from '../lib/storage';
import { ArenaPage } from './ArenaPage';

describe('Rendered question count parity and simulator refresh persistence', () => {
  beforeEach(() => {
    resetAllData();
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
  });

  it('renders all 80 questions and makes every question reachable in the Arena for every set', async () => {
    for (const setObj of MOCK_SETS) {
      const jsonCount =
        setObj.sectionA.length +
        setObj.sectionB.reduce((sum, caselet) => sum + caselet.questions.length, 0);
      expect(jsonCount).toBe(setObj.totalQuestions);

      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);

      await act(async () => {
        root.render(
          <AppStateProvider>
            <MemoryRouter initialEntries={[`/arena/${setObj.id}?mode=simulator`]}>
              <Routes>
                <Route path="/arena/:setId" element={<ArenaPage />} />
              </Routes>
            </MemoryRouter>
          </AppStateProvider>
        );
      });

      const paletteBtn = Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Palette')
      );
      expect(paletteBtn).toBeTruthy();

      await act(async () => {
        paletteBtn?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });

      let renderedReachable = 0;
      for (let qId = 1; qId <= jsonCount; qId += 1) {
        const btn = container.querySelector(`button[aria-label="Jump to question ${qId}"]`);
        expect(btn).not.toBeNull();
        renderedReachable += 1;
      }
      expect(renderedReachable).toBe(jsonCount);

      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('restores simulator question, answer, and mark after page refresh without ?resume=1', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root1 = createRoot(container);

    await act(async () => {
      root1.render(
        <AppStateProvider>
          <MemoryRouter initialEntries={['/arena/set-1?mode=simulator']}>
            <Routes>
              <Route path="/arena/:setId" element={<ArenaPage />} />
            </Routes>
          </MemoryRouter>
        </AppStateProvider>
      );
    });

    // Jump to Q41 via palette, select option A, and press M to mark
    const paletteBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Palette')
    );
    await act(async () => {
      paletteBtn?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    const q41Btn = container.querySelector('button[aria-label="Jump to question 41"]');
    await act(async () => {
      q41Btn?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    // Select first option and mark via keyboard M
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true }));
    });

    expect(container.textContent).toContain('Q41/80');
    expect(container.textContent).toContain('Answered: 1 | Marked: 1 | Unanswered: 79');

    await act(async () => {
      root1.unmount();
    });

    // Simulate page refresh on /arena/set-1?mode=simulator
    const root2 = createRoot(container);
    await act(async () => {
      root2.render(
        <AppStateProvider>
          <MemoryRouter initialEntries={['/arena/set-1?mode=simulator']}>
            <Routes>
              <Route path="/arena/:setId" element={<ArenaPage />} />
            </Routes>
          </MemoryRouter>
        </AppStateProvider>
      );
    });

    expect(container.textContent).toContain('Q41/80');
    expect(container.textContent).toContain('Answered: 1 | Marked: 1 | Unanswered: 79');

    await act(async () => {
      root2.unmount();
    });
    container.remove();
  });
});
