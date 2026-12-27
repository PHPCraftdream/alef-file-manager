import { bind } from '@react-carburetor/core';
import { createRef } from 'react';
import { nameOf } from '#src/logic/files/paths/nameOf.ts';
import { formatDate } from '#src/logic/view/format/formatDate.ts';
import { formatSize } from '#src/logic/view/format/formatSize.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { statPath, type Facts } from '#src/native/statPath.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

interface State {
  facts: Facts | null;
  failure: string;
}

/** What is known about a folder. */
export class PropertiesDialog extends AppComponent<{ path: string }, State> {
  private readonly done = createRef<HTMLButtonElement>();
  state: State = { facts: null, failure: '' };

  /** Draws the facts as they arrive. */
  render() {
    const { path } = this.props;
    const { facts, failure } = this.state;
    return (
      <div className="dialog-layer">
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- Servo lays a `dialog` out by its own rules */}
        <div role="dialog" aria-label={this.translate('menuProperties')} className="dialog-box">
          <p className="dialog-title">{nameOf(path)}</p>
          <bdi className="dialog-note">{path}</bdi>
          {failure && <p role="alert" className="error-text">{this.translate('errorOther', { code: failure })}</p>}
          {facts && this.renderFacts(facts)}
          <div className="dialog-actions">
            <button ref={this.done} type="button" className="main-button" onClick={this.resolve(appToken).uncover}>
              {this.translate('closeDialog')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /** Asks the system. */
  componentDidMount(): void {
    super.componentDidMount();
    this.done.current?.focus();
    void statPath(this.props.path).then(this.learned).catch(this.refused);
  }

  /** The list of what is known. */
  private renderFacts({ folder, size, entries, modified, created, readonly }: Facts) {
    return (
      <dl className="fact-list">
        {this.renderFact('type', this.translate(folder ? 'folder' : 'file'))}
        {!folder && this.renderFact('size', formatSize(size))}
        {entries !== null && this.renderFact('contains', this.translate('items', { count: entries }))}
        {modified !== undefined && this.renderFact('modified', formatDate(modified))}
        {created !== undefined && this.renderFact('created', formatDate(created))}
        {this.renderFact('readOnly', this.translate(readonly ? 'yes' : 'no'))}
      </dl>
    );
  }

  /** One name and its value. */
  private renderFact(name: string, value: string) {
    return (
      <div className="fact-row">
        <dt className="fact-name">{this.translate(name)}</dt>
        <dd className="fact-value">{value}</dd>
      </div>
    );
  }

  /** The system answered. */
  @bind
  private learned(facts: Facts): void {
    this.setState({ facts });
  }

  /** The system refused. */
  @bind
  private refused(failure: unknown): void {
    this.setState({ failure: errorCode(failure) });
  }
}
