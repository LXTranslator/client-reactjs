import type { AccountKey } from '../../lib/types.ts';

/** Props for {@link CredentialList}. */
interface CredentialListProps {
  /** Credentials, highest priority first. */
  keys: AccountKey[];
  /** Moves the credential at `index` up (-1) or down (1). */
  onMove: (index: number, direction: -1 | 1) => void;
  onToggleActive: (key: AccountKey) => void;
  onRemove: (key: AccountKey) => void;
}

/**
 * The credential chain, one row per key in the order the server walks it.
 *
 * It only shows the keys. The page that owns them makes every request.
 *
 * @param props Component props.
 * @returns The list.
 */
export function CredentialList({ keys, onMove, onToggleActive, onRemove }: CredentialListProps) {
  return (
    <div className="keylist">
      {keys.map((key, index) => (
        <div className="keylist__item" key={key.id}>
          <span className="keylist__order" aria-hidden="true">
            {index + 1}
          </span>

          <div className="keylist__body">
            <div className="keylist__label">
              {key.label || 'Unlabelled credential'}{' '}
              <span className="mono muted">{key.masked_key}</span>
              {key.is_active ? null : (
                <span className="badge" style={{ marginLeft: '0.4rem' }}>
                  disabled
                </span>
              )}
            </div>
            <div className="keylist__meta">
              <span className="mono">{key.provider}</span> · chat{' '}
              <span className="mono">{key.chat_model}</span>
              {key.embedding_model ? (
                <>
                  {' '}
                  · embeddings <span className="mono">{key.embedding_model}</span>
                </>
              ) : null}
            </div>
            <div className="keylist__meta">
              {key.last_error_at ? (
                <span className="field__error">
                  Last failure: {key.last_error_reason}
                </span>
              ) : key.last_used_at ? (
                <>Last used {new Date(key.last_used_at).toLocaleString()}</>
              ) : (
                'Not used yet'
              )}
            </div>
          </div>

          <div className="keylist__actions">
            <button
              type="button"
              className="btn btn--small"
              onClick={() => onMove(index, -1)}
              disabled={index === 0}
              aria-label={`Move ${key.label || 'credential'} up in priority`}
            >
              ↑
            </button>
            <button
              type="button"
              className="btn btn--small"
              onClick={() => onMove(index, 1)}
              disabled={index === keys.length - 1}
              aria-label={`Move ${key.label || 'credential'} down in priority`}
            >
              ↓
            </button>
            <button
              type="button"
              className="btn btn--small"
              onClick={() => onToggleActive(key)}
            >
              {key.is_active ? 'Disable' : 'Enable'}
            </button>
            <button
              type="button"
              className="btn btn--small btn--danger"
              onClick={() => onRemove(key)}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
