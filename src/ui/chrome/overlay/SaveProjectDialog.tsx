import { bind } from '@react-carburetor/core';
import { createRef, type ChangeEvent, type FormEvent } from 'react';
import { fileName } from '#src/logic/project/fileName.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { saveProject } from '#src/stores/app/project/save.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

/** Asks the name to save the open tabs under. */
export class SaveProjectDialog extends AppComponent<object, { name: string | null }> {
  private readonly input = createRef<HTMLInputElement>();
  /** `null` until something is typed: the stores are not there at construction. */
  state: { name: string | null } = { name: null };

  /** Draws the field, a warning for a taken name and the two ways out. */
  render() {
    const { project } = this.useCarburetor(this.resolve(appToken));
    const { projects } = this.useCarburetor(this.resolve(placesToken));
    const name = this.named();
    let replaces = false;
    for (const one of projects) replaces ||= one.name === name && name !== project;
    return (
      <div className="dialog-layer">
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- Servo lays a `dialog` out by its own rules */}
        <form role="dialog" aria-label={this.translate('saveProject')} className="dialog-box" onSubmit={this.save}>
          <p className="dialog-title">{this.translate('saveProject')}</p>
          <p className="dialog-note">{this.translate('projectWhere')}</p>
          <input ref={this.input} type="text" dir="auto" aria-label={this.translate('name')} value={name}
            className="dialog-field" onChange={this.change} />
          {replaces && <p className="error-text">{this.translate('projectReplaces')}</p>}
          <div className="dialog-actions">
            <button type="button" className="action-button" onClick={this.resolve(appToken).uncover}>
              {this.translate('cancel')}
            </button>
            <button type="submit" className="main-button" disabled={!fileName(name)}>{this.translate('save')}</button>
          </div>
        </form>
      </div>
    );
  }

  /** Selects the proposed name to be typed over. */
  componentDidMount(): void {
    super.componentDidMount();
    this.input.current?.select();
  }

  /** The typed name, else the one of the open project. */
  private named(): string {
    return this.state.name ?? (this.resolve(appToken).getData().project || this.translate('projectName'));
  }

  /** Takes what is typed. */
  @bind
  private change(event: ChangeEvent<HTMLInputElement>): void {
    this.setState({ name: event.target.value });
  }

  /** Saves and closes. */
  @bind
  private save(event: FormEvent): void {
    event.preventDefault();
    const name = fileName(this.named());
    if (!name) return;
    const app = this.resolve(appToken);
    app.uncover();
    void saveProject(name, {
      app, places: this.resolve(placesToken), settings: this.resolve(settingsToken), tabs: this.resolve(tabsToken),
    });
  }
}
