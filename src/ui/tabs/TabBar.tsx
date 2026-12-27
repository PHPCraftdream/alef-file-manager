import { bind } from '@react-carburetor/core';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';
import { TabItem } from './TabItem.tsx';

/** The open tabs. */
export class TabBar extends AppComponent {
  /** Draws the tabs, the button for one more and the one that splits the shown tab. */
  render() {
    const { order, tabs, active } = this.useCarburetor(this.resolve(tabsToken));
    const split = (tabs[active]?.panes.length ?? 0) > 1;
    return (
      <div className="tab-bar">
        <div role="tablist" aria-label={this.translate('tabs')} className="tab-strip">
          {order.map(this.renderTab)}
        </div>
        <IconButton icon="plus" label={this.translate('newTab')} onClick={this.add} />
        <IconButton icon={split ? 'maximize' : 'split'} label={this.translate(split ? 'unsplit' : 'split')}
          onClick={this.resolve(tabsToken).split} />
      </div>
    );
  }

  /** One tab of the strip. */
  @bind
  private renderTab(id: string) {
    return <TabItem key={id} id={id} />;
  }

  /** Opens the shown folder once more. */
  @bind
  private add(): void {
    const tabs = this.resolve(tabsToken);
    const tab = tabs.current();
    if (tab) tabs.open(tab.history.current.path, tab);
  }
}
