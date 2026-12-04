export { CanonicalRegistryStore } from './services/canonical-registry-store/index.js';
export { CanonicalRegistryEventBus } from './services/canonical-registry-event-bus/index.js';
export {
  CanonicalRegistryService,
  DuplicateCanonicalResourceError
} from './services/canonical-registry-service/index.js';
export {
  CanonicalRegistryValidator,
  CanonicalRegistryValidationError
} from './models/validation.js';
export type {
  CanonicalOwnerLayer,
  CanonicalRegistryEvent,
  CanonicalRegistryEventType,
  CanonicalRegistryFilter,
  CanonicalRegistryResource,
  CanonicalResourceHealth,
  CanonicalResourceKind,
  CanonicalResourceLifecycle,
  RegisterCanonicalResourceInput
} from './models/types.js';
