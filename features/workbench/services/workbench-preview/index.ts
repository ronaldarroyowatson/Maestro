import { ContextSerializer } from '../../../context-engine/services/serializer/index.js';
import type { ContextLibraryStore } from '../../../context-engine/services/context-library-store/index.js';
import type { PromptLibraryStore } from '../../../prompt-engine/services/prompt-library-store/index.js';
import type {
  WorkbenchPreview
} from '../../models/types.js';

export class WorkbenchPreviewService {
  private readonly contextSerializer = new ContextSerializer();

  constructor(
    private readonly promptStore: PromptLibraryStore,
    private readonly contextStore: ContextLibraryStore
  ) {}

  compose(
    promptId: string,
    promptVersion: string,
    contextId: string,
    contextVersion: string,
    values: Record<string, string>
  ): WorkbenchPreview {
    const prompt = this.promptStore.get(promptId, promptVersion);
    const context = this.contextStore.get(contextId, contextVersion);
    let renderedPrompt = prompt.template;
    const placeholders = new Set(
      Array.from(prompt.template.matchAll(/{{\s*([a-zA-Z][a-zA-Z0-9_.-]*)\s*}}/g), (match) => match[1])
    );
    const missingVariables = [...placeholders].filter((variable) =>
      typeof values[variable] !== 'string' || values[variable].length === 0
    );
    for (const [variable, value] of Object.entries(values)) {
      renderedPrompt = renderedPrompt.replaceAll(`{{${variable}}}`, value);
    }

    const serializedContext = this.contextSerializer.serialize({
      document: context.document,
      vocabulary: context.vocabulary,
      hints: context.layoutHints,
      history: context.historicalContext.map((entry) => ({
        runId: entry.runId,
        summary: entry.summary,
        timestamp: new Date(entry.timestamp)
      }))
    });
    const freshness = Date.parse(context.freshnessTimestamp);
    const staleContext = Number.isNaN(freshness) || freshness < Date.now();
    const missingAssets = !prompt.promptId || !context.contextId;
    const validationState = missingAssets
      ? 'missing-assets'
      : missingVariables.length > 0
        ? 'missing-variables'
        : staleContext
          ? 'stale-context'
          : 'valid';

    return {
      prompt: renderedPrompt,
      context: serializedContext.context,
      missingVariables,
      staleContext,
      validationState,
      promptId,
      promptVersion,
      contextId,
      contextVersion,
      metadata: {
        promptLifecycle: prompt.lifecycle,
        contextLifecycle: context.lifecycle,
        contextClassification: context.classification,
        contextFreshnessTimestamp: context.freshnessTimestamp,
        ...serializedContext.metadata
      }
    };
  }
}
