import { createRef, type ReactNode } from 'react';
import { crumbs, type Crumb } from '#src/logic/files/paths/crumbs.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';
import { CrumbButton } from './CrumbButton.tsx';
import { PathField } from './PathField.tsx';

/** Where the tab is: a trail of folders, or a field to type a path into. */
export class PathBar extends AppComponent {
  private readonly trail = createRef<HTMLElement>();

  /** Draws the trail or the field. */
  render(): ReactNode {
    const app = this.resolve(appToken);
    const { editing } = this.useCarburetor(app);
    const path = paneOf(this.useCarburetor(this.resolve(tabsToken)))?.history.current.path ?? '';
    if (editing) return <PathField path={path} />;
    return (
      <>
        <nav ref={this.trail} aria-label={this.translate('location')} dir="ltr" className="path-trail">
          {crumbs(path).map(renderCrumb)}
        </nav>
        <IconButton icon="pencil" label={this.translate('editPath')} onClick={app.edit} />
      </>
    );
  }

  /** A long path shows its end. */
  componentDidMount(): void {
    super.componentDidMount();
    this.scrollToEnd();
  }

  /** A changed path shows its end too. */
  componentDidUpdate(previous: object): void {
    super.componentDidUpdate(previous);
    this.scrollToEnd();
  }

  /** Scrolls the trail to the shown folder. */
  private scrollToEnd(): void {
    const element = this.trail.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }
}

/** One folder of the trail. */
function renderCrumb({ name, path }: Crumb, index: number, all: readonly Crumb[]) {
  return <CrumbButton key={path} name={name} path={path} first={index === 0} last={index === all.length - 1} />;
}
