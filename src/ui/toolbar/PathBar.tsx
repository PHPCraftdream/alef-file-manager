import { bind } from '@react-carburetor/core';
import { createRef, type ReactNode } from 'react';
import { crumbs, type Crumb } from '#src/logic/files/paths/crumbs.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';
import { CrumbButton } from './CrumbButton.tsx';
import { PathField } from './PathField.tsx';

/** Where a pane is: a trail of folders, or a field to type a path into. */
export class PathBar extends AppComponent<{ pane: number }> {
  private readonly trail = createRef<HTMLElement>();

  /** Draws the trail or the field. */
  render(): ReactNode {
    const { pane } = this.props;
    const { editing } = this.useCarburetor(this.resolve(appToken));
    const state = this.useCarburetor(this.resolve(tabsToken));
    const path = paneOf(state, pane)?.history.current.path ?? '';
    // Read so that the bar is drawn again when the tab splits and its width changes.
    const panes = state.tabs[state.active]?.panes.length ?? 1;
    if (editing === pane) return <PathField pane={pane} path={path} />;
    return (
      <>
        <nav ref={this.trail} aria-label={this.translate('location')} dir="ltr" className="path-trail"
          data-panes={panes}>
          {crumbs(path).map(this.renderCrumb)}
        </nav>
        <IconButton icon="pencil" label={this.translate('editPath')} onClick={this.edit} />
      </>
    );
  }

  /**
   * A click beside the folders of the trail types over the path. The pencil does the same from the
   * keyboard, so the trail takes the pointer only and listens to the element itself.
   */
  @bind
  private typeOver(event: Event): void {
    if (!(event.target as Element).closest('button')) this.edit();
  }

  /** One folder of the trail. */
  @bind
  private renderCrumb({ name, path }: Crumb, index: number, all: readonly Crumb[]) {
    return (
      <CrumbButton key={path} name={name} path={path} pane={this.props.pane} first={index === 0}
        last={index === all.length - 1} />
    );
  }

  /** Turns the trail into a field. */
  @bind
  private edit(): void {
    this.resolve(appToken).edit(this.props.pane);
  }

  /** A long path shows its end. */
  componentDidMount(): void {
    super.componentDidMount();
    window.addEventListener('resize', this.scrollToEnd);
    this.scrollToEnd();
  }

  /** Stops following the window. */
  componentWillUnmount(): void {
    super.componentWillUnmount();
    window.removeEventListener('resize', this.scrollToEnd);
  }

  /** A changed path shows its end too. */
  componentDidUpdate(previous: { pane: number }): void {
    super.componentDidUpdate(previous);
    this.scrollToEnd();
  }

  /** Scrolls the trail to the shown folder and takes its clicks. */
  @bind
  private scrollToEnd(): void {
    const element = this.trail.current;
    if (!element) return;
    // The field replaces the trail, so a new element may stand here; adding twice does nothing.
    element.addEventListener('click', this.typeOver);
    element.scrollLeft = element.scrollWidth;
  }
}
