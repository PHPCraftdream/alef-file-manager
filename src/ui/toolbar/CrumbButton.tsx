import { bind } from '@react-carburetor/core';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

export interface CrumbButtonProps {
  name: string;
  path: string;
  first: boolean;
  last: boolean;
}

/** One folder of the trail; a click goes there. */
export class CrumbButton extends AppComponent<CrumbButtonProps> {
  /** Draws the separator and the name. */
  render() {
    const { name, first, last } = this.props;
    return (
      <span className="crumb-item">
        {!first && <span aria-hidden="true" className="crumb-separator">›</span>}
        <button type="button" aria-current={last ? 'location' : undefined} className="crumb-button"
          onClick={this.open}>
          <bdi className="crumb-name">{name}</bdi>
        </button>
      </span>
    );
  }

  /** Goes to the folder. */
  @bind
  private open(): void {
    this.resolve(tabsToken).visit(this.props.path);
  }
}
