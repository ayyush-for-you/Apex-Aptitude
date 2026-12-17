import rawMockSets from './mockSets.json';
import type { FlattenedQuestion, MockSet, MockSetsFile } from '../types/exam';

const mockSetsData = rawMockSets as MockSetsFile;

export const MOCK_SETS: MockSet[] = mockSetsData.sets;

export function getMockSetById(setId: string): MockSet | undefined {
  return MOCK_SETS.find((s) => s.id === setId);
}

export function flattenMockSet(mockSet: MockSet): FlattenedQuestion[] {
  const items: FlattenedQuestion[] = [];
  mockSet.sectionA.forEach((question, idx) => {
    items.push({
      index: idx,
      question,
      section: 'A',
    });
  });

  mockSet.sectionB.forEach((caselet, cIdx) => {
    caselet.questions.forEach((question, subIdx) => {
      items.push({
        index: items.length,
        question,
        section: 'B',
        caselet,
        caseletIndex: cIdx,
        subQuestionIndex: subIdx,
      });
    });
  });

  return items;
}
