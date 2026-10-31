import type { UIMessage } from 'ai';
import type { NaatSource, NaatPerspective } from './naat/types';

export type ResearchMetadata = { sources: NaatSource[]; perspectives: NaatPerspective[] };
export type ResearchMessage = UIMessage<ResearchMetadata>;